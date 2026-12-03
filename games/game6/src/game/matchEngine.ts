import confetti from 'canvas-confetti';
import {
  GameStats,
  HandTrackingState,
  MatchItemVisual,
  MatchLevel,
  MatchPair,
  Point2D,
} from '../types/game';
import { SoundManager } from '../audio/soundManager';
import { saveLevelProgress } from './storage';

interface CardSlot {
  pairId: string;
  side: 'left' | 'right';
  visual: MatchItemVisual;
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
  pinX: number;
  pinY: number;
  matched: boolean;
  shakeTimer: number;
}

interface MatchEngineCallbacks {
  onStatsUpdate: (stats: GameStats) => void;
  onFeedbackChange: (fb: { type: 'correct' | 'wrong'; text: string } | null) => void;
  onLevelComplete: (stats: GameStats) => void;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export class MatchEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: MatchEngineCallbacks;
  private sound: SoundManager = SoundManager.getInstance();

  private animId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;
  private levelStartTime = 0;
  private isPaused = false;

  private level: MatchLevel | null = null;
  private leftCards: CardSlot[] = [];
  private rightCards: CardSlot[] = [];
  private matchedPairIds: Set<string> = new Set();

  private draggingCard: CardSlot | null = null;
  private selectedCard: CardSlot | null = null;
  private hoveredCard: CardSlot | null = null;
  private prevPinch = false;

  private score = 0;
  private mistakes = 0;
  private streak = 0;
  private isCompleted = false;
  private particles: Spark[] = [];

  private handState: HandTrackingState = {
    isDetected: false,
    cursor: { x: 0.5, y: 0.5 },
    smoothedCursor: { x: 0.5, y: 0.5 },
    isPinching: false,
    pinchDistance: 1,
    pinchThreshold: 0.4,
    pinchStrength: 0,
    hasActivePinch: false,
    landmarks: null,
    handSize: 0.2,
    source: 'webcam',
  };

  constructor(canvas: HTMLCanvasElement, callbacks: MatchEngineCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('2D context unavailable');
    this.ctx = context;
    this.callbacks = callbacks;
    this.installTestBridge();
  }

  private installTestBridge() {
    const win = window as unknown as { __AGIMO_TEST_STATE__?: unknown };
    win.__AGIMO_TEST_STATE__ = {
      getPairsScreenCoords: () => {
        const rect = this.canvas.getBoundingClientRect();
        const toScreen = (cx: number, cy: number) => ({
          x: rect.left + (cx / this.canvas.width) * rect.width,
          y: rect.top + (cy / this.canvas.height) * rect.height,
        });
        return this.leftCards
          .filter((l) => !l.matched)
          .map((l) => {
            const r = this.rightCards.find((x) => x.pairId === l.pairId)!;
            return {
              pairId: l.pairId,
              from: toScreen(l.pinX, l.pinY),
              to: toScreen(r.pinX, r.pinY),
            };
          });
      },
      getSummary: () => ({
        score: this.score,
        matchedCount: this.matchedPairIds.size,
        totalPairs: this.level?.pairs.length ?? 0,
        isCompleted: this.isCompleted,
      }),
    };
  }

  public setPaused(p: boolean) {
    this.isPaused = p;
  }

  public loadLevel(level: MatchLevel) {
    this.level = level;
    this.matchedPairIds.clear();
    this.draggingCard = null;
    this.selectedCard = null;
    this.hoveredCard = null;
    this.prevPinch = false;
    this.score = 0;
    this.mistakes = 0;
    this.streak = 0;
    this.isCompleted = false;
    this.particles = [];
    this.levelStartTime = performance.now();
    this.callbacks.onFeedbackChange(null);

    const cardW = 290;
    const cardH = 112;
    const startY = 138;
    const gapY = 24;

    this.leftCards = level.pairs.map((pair, i) => {
      const x = 135;
      const y = startY + i * (cardH + gapY);
      return {
        pairId: pair.id,
        side: 'left',
        visual: pair.left,
        color: pair.color,
        x,
        y,
        w: cardW,
        h: cardH,
        pinX: x + cardW,
        pinY: y + cardH / 2,
        matched: false,
        shakeTimer: 0,
      };
    });

    // Deterministic visible shuffle for right side so matches aren't purely straight horizontal
    const shuffledRight: MatchPair[] = [
      level.pairs[2],
      level.pairs[0],
      level.pairs[3],
      level.pairs[1],
    ].filter(Boolean);

    this.rightCards = shuffledRight.map((pair, i) => {
      const x = 855;
      const y = startY + i * (cardH + gapY);
      return {
        pairId: pair.id,
        side: 'right',
        visual: pair.right,
        color: pair.color,
        x,
        y,
        w: cardW,
        h: cardH,
        pinX: x,
        pinY: y + cardH / 2,
        matched: false,
        shakeTimer: 0,
      };
    });

    this.emitStats();
  }

  public updateHandState(state: HandTrackingState) {
    this.handState = state;
    if (!state.isDetected) {
      this.draggingCard = null;
      this.hoveredCard = null;
      this.prevPinch = false;
      return;
    }
    if (this.isPaused || !this.level || this.isCompleted) return;

    const cx = state.smoothedCursor.x * this.canvas.width;
    const cy = state.smoothedCursor.y * this.canvas.height;
    this.hoveredCard = this.findCardAt(cx, cy);

    const pinchDown = !this.prevPinch && state.isPinching;
    const pinchUp = this.prevPinch && !state.isPinching;
    this.prevPinch = state.isPinching;

    if (pinchDown && this.hoveredCard) {
      this.sound.playPinch();
      if (this.selectedCard && this.selectedCard.side !== this.hoveredCard.side) {
        this.tryConnect(this.selectedCard, this.hoveredCard);
        this.selectedCard = null;
        this.draggingCard = null;
      } else {
        this.draggingCard = this.hoveredCard;
        this.selectedCard = this.hoveredCard;
      }
    } else if (pinchUp && this.draggingCard) {
      const target = this.findCardAt(cx, cy, 34);
      if (target && target.side !== this.draggingCard.side) {
        this.tryConnect(this.draggingCard, target);
        this.selectedCard = null;
      }
      this.draggingCard = null;
    }
  }

  public start() {
    if (this.animId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      if (!this.isPaused) {
        this.elapsed += dt;
        this.update(dt);
      }
      this.render();
      this.animId = requestAnimationFrame(tick);
    };
    this.animId = requestAnimationFrame(tick);
  }

  public destroy() {
    if (this.animId !== null) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
  }

  private findCardAt(px: number, py: number, pad: number = 22): CardSlot | null {
    const all = [...this.leftCards, ...this.rightCards];
    for (const c of all) {
      if (c.matched) continue;
      if (px >= c.x - pad && px <= c.x + c.w + pad && py >= c.y - 10 && py <= c.y + c.h + 10) {
        return c;
      }
    }
    return null;
  }

  private update(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 200 * dt;
    }

    for (const c of [...this.leftCards, ...this.rightCards]) {
      if (c.shakeTimer > 0) c.shakeTimer = Math.max(0, c.shakeTimer - dt * 3.5);
    }
  }

  private tryConnect(a: CardSlot, b: CardSlot) {
    if (!this.level) return;
    if (a.pairId === b.pairId) {
      a.matched = true;
      b.matched = true;
      this.matchedPairIds.add(a.pairId);
      this.streak++;
      this.score += 120 + Math.min(40, (this.streak - 1) * 15);
      this.sound.playCorrect();
      const pair = this.level.pairs.find((p) => p.id === a.pairId);
      if (pair) {
        this.callbacks.onFeedbackChange({ type: 'correct', text: pair.speechConfirm });
        this.sound.speakInstruction(pair.speechConfirm);
      }
      this.emitBurst(a.pinX, a.pinY, a.color, 12);
      this.emitBurst(b.pinX, b.pinY, b.color, 12);
      this.emitStats();

      if (this.matchedPairIds.size === this.level.pairs.length) {
        this.finishLevel();
      }
    } else {
      a.shakeTimer = 1;
      b.shakeTimer = 1;
      this.mistakes++;
      this.streak = 0;
      this.sound.playWrong();
      this.callbacks.onFeedbackChange({ type: 'wrong', text: 'Belum cocok, coba pasangan lain ya!' });
      this.emitStats();
    }
  }

  private finishLevel() {
    if (!this.level) return;
    this.isCompleted = true;
    this.sound.playLevelComplete();
    const stars = this.mistakes === 0 ? 3 : this.mistakes <= 2 ? 2 : 1;
    saveLevelProgress(this.level.id, this.score, stars);
    try {
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
    } catch {
      // ignore
    }
    const finalStats: GameStats = {
      score: this.score,
      matchedCount: this.level.pairs.length,
      totalPairs: this.level.pairs.length,
      mistakes: this.mistakes,
      streak: this.streak,
      stars,
      timeElapsedSec: Math.max(1, Math.round((performance.now() - this.levelStartTime) / 1000)),
    };
    window.setTimeout(() => {
      this.callbacks.onLevelComplete(finalStats);
    }, 600);
  }

  private emitStats() {
    if (!this.level) return;
    const stars = this.mistakes === 0 ? 3 : this.mistakes <= 2 ? 2 : 1;
    this.callbacks.onStatsUpdate({
      score: this.score,
      matchedCount: this.matchedPairIds.size,
      totalPairs: this.level.pairs.length,
      mistakes: this.mistakes,
      streak: this.streak,
      stars,
      timeElapsedSec: Math.max(1, Math.round((performance.now() - this.levelStartTime) / 1000)),
    });
  }

  private emitBurst(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count;
      const spd = 80 + Math.random() * 140;
      const life = 0.45 + Math.random() * 0.3;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color,
        size: 4 + Math.random() * 4,
        life,
        maxLife: life,
      });
    }
  }

  private render() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.drawSkyWorkshop(ctx);
    this.drawMatchedCables(ctx);
    this.drawActiveCable(ctx);
    this.drawCards(ctx);

    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    this.drawHandCursor(ctx);
  }

  private drawSkyWorkshop(ctx: CanvasRenderingContext2D) {
    const grad = ctx.createLinearGradient(0, 0, 0, 720);
    grad.addColorStop(0, '#bae6fd');
    grad.addColorStop(0.55, '#eff6ff');
    grad.addColorStop(1, '#dbeafe');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);

    // Floating pastel clouds
    this.drawCloud(ctx, ((this.elapsed * 14) % 1480) - 100, 110, 1.0);
    this.drawCloud(ctx, (((this.elapsed * 9) + 650) % 1480) - 100, 175, 0.78);

    // Soft floating rainbow arch in background
    const rainbowColors = ['rgba(244,63,94,0.14)', 'rgba(245,158,11,0.14)', 'rgba(34,197,94,0.14)', 'rgba(59,130,246,0.14)'];
    rainbowColors.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(640, 730, 520 - i * 18, Math.PI, 0);
      ctx.stroke();
    });
  }

  private drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.arc(34, -10, 40, 0, Math.PI * 2);
    ctx.arc(72, 0, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawBezierCable(ctx: CanvasRenderingContext2D, p1: Point2D, p2: Point2D, color: string, animated: boolean) {
    const dx = Math.abs(p2.x - p1.x) * 0.45;
    const cp1 = { x: p1.x + (p1.x < p2.x ? dx : -dx), y: p1.y };
    const cp2 = { x: p2.x + (p1.x < p2.x ? -dx : dx), y: p2.y };

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.18)';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y + 4);
    ctx.bezierCurveTo(cp1.x, cp1.y + 4, cp2.x, cp2.y + 4, p2.x, p2.y + 4);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.bezierCurveTo(cp1.x, cp1.y, cp2.x, cp2.y, p2.x, p2.y);
    ctx.stroke();

    if (animated) {
      const t = (this.elapsed * 0.8) % 1;
      const omt = 1 - t;
      const bx = omt ** 3 * p1.x + 3 * omt ** 2 * t * cp1.x + 3 * omt * t ** 2 * cp2.x + t ** 3 * p2.x;
      const by = omt ** 3 * p1.y + 3 * omt ** 2 * t * cp1.y + 3 * omt * t ** 2 * cp2.y + t ** 3 * p2.y;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(bx, by, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawMatchedCables(ctx: CanvasRenderingContext2D) {
    for (const pairId of this.matchedPairIds) {
      const l = this.leftCards.find((c) => c.pairId === pairId);
      const r = this.rightCards.find((c) => c.pairId === pairId);
      if (l && r) {
        this.drawBezierCable(ctx, { x: l.pinX, y: l.pinY }, { x: r.pinX, y: r.pinY }, l.color, true);
      }
    }
  }

  private drawActiveCable(ctx: CanvasRenderingContext2D) {
    const active = this.draggingCard;
    if (!active || !this.handState.isDetected) return;
    const cx = this.handState.smoothedCursor.x * this.canvas.width;
    const cy = this.handState.smoothedCursor.y * this.canvas.height;
    this.drawBezierCable(ctx, { x: active.pinX, y: active.pinY }, { x: cx, y: cy }, active.color, false);
  }

  private drawCards(ctx: CanvasRenderingContext2D) {
    const all = [...this.leftCards, ...this.rightCards];
    for (const c of all) {
      const isHovered = this.hoveredCard === c;
      const isSelected = this.selectedCard === c || this.draggingCard === c;
      const shakeX = c.shakeTimer > 0 ? Math.sin(c.shakeTimer * Math.PI * 6) * 8 : 0;

      ctx.save();
      ctx.translate(shakeX, 0);

      // Card shadow + container
      ctx.fillStyle = c.matched ? '#dcfce7' : isSelected ? '#fef9c3' : '#ffffff';
      this.roundRect(ctx, c.x, c.y, c.w, c.h, 22);
      ctx.fill();

      ctx.lineWidth = isSelected || isHovered ? 5 : 3.5;
      ctx.strokeStyle = c.matched ? '#16a34a' : isSelected ? c.color : '#1e3a8a';
      ctx.stroke();

      // Draw card content
      this.drawCardVisual(ctx, c);

      // Socket pin on inner edge
      ctx.beginPath();
      ctx.arc(c.pinX, c.pinY, 13, 0, Math.PI * 2);
      ctx.fillStyle = c.matched || isSelected ? c.color : '#fde047';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#1e3a8a';
      ctx.stroke();

      ctx.restore();
    }
  }

  private drawCardVisual(ctx: CanvasRenderingContext2D, c: CardSlot) {
    const v = c.visual;
    const centerY = c.y + c.h / 2;

    if (v.kind === 'clock') {
      const clockX = c.x + 56;
      const clockY = centerY;
      const r = 38;
      ctx.fillStyle = '#fefce8';
      ctx.beginPath();
      ctx.arc(clockX, clockY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#1e3a8a';
      ctx.stroke();

      // 12 tick dots
      for (let h = 0; h < 12; h++) {
        const ang = (h * Math.PI) / 6 - Math.PI / 2;
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.arc(clockX + Math.cos(ang) * (r - 7), clockY + Math.sin(ang) * (r - 7), 2, 0, Math.PI * 2);
        ctx.fill();
      }

      const hour = v.hour ?? 12;
      const minute = v.minute ?? 0;
      const minAng = (minute / 60) * Math.PI * 2 - Math.PI / 2;
      const hrAng = (((hour % 12) + minute / 60) / 12) * Math.PI * 2 - Math.PI / 2;

      // Hour hand
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(clockX, clockY);
      ctx.lineTo(clockX + Math.cos(hrAng) * 20, clockY + Math.sin(hrAng) * 20);
      ctx.stroke();

      // Minute hand
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(clockX, clockY);
      ctx.lineTo(clockX + Math.cos(minAng) * 28, clockY + Math.sin(minAng) * 28);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 22px Fredoka, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(v.label, c.x + 112, centerY);
    } else if (v.kind === 'emoji') {
      ctx.font = '46px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(v.emoji ?? '⭐', c.x + 56, centerY + 2);

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 26px Fredoka, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(v.label, c.x + 104, centerY);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 32px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(v.label, c.x + c.w / 2, v.sublabel ? centerY - 12 : centerY);

      if (v.sublabel) {
        ctx.fillStyle = '#64748b';
        ctx.font = '700 17px Nunito, sans-serif';
        ctx.fillText(v.sublabel, c.x + c.w / 2, centerY + 18);
      }
    }
  }

  private drawHandCursor(ctx: CanvasRenderingContext2D) {
    if (!this.handState.isDetected) return;
    const cx = this.handState.smoothedCursor.x * this.canvas.width;
    const cy = this.handState.smoothedCursor.y * this.canvas.height;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.arc(0, 0, this.handState.isPinching ? 16 : 13, 0, Math.PI * 2);
    ctx.fillStyle = this.handState.isPinching ? '#f59e0b' : '#ffffff';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#1e3a8a';
    ctx.stroke();
    ctx.restore();
  }

  private roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
