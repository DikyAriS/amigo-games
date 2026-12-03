import confetti from 'canvas-confetti';
import {
  FingerLevel,
  FingerRound,
  FingerTrackingState,
  GameStats,
  OrchardItemKind,
} from '../types/game';
import { SoundManager } from '../audio/soundManager';
import { saveLevelProgress } from './storage';

interface EngineCallbacks {
  onStatsUpdate: (stats: GameStats) => void;
  onRoundChange: (round: FingerRound, index: number) => void;
  onFeedbackChange: (fb: { type: 'correct' | 'wrong'; text: string } | null) => void;
  onHoldProgress: (fingerCount: number, progress: number) => void;
  onLevelComplete: (stats: GameStats) => void;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export class OrchardEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;
  private sound: SoundManager = SoundManager.getInstance();

  private animId: number | null = null;
  private lastTime: number = 0;
  private elapsed: number = 0;
  private levelStartTime: number = 0;
  private isPaused: boolean = false;

  private level: FingerLevel | null = null;
  private roundIndex: number = 0;
  private score: number = 0;
  private correctCount: number = 0;
  private mistakes: number = 0;
  private streak: number = 0;
  private isCompleted: boolean = false;
  private roundLocked: boolean = false;

  private fingerState: FingerTrackingState = {
    isDetected: false,
    handsCount: 0,
    totalFingers: 0,
    rawFingers: 0,
    hands: [],
    source: 'webcam',
  };

  private holdCount: number = -1;
  private holdTime: number = 0;
  private readonly holdDuration: number = 0.85;
  private lastSubmittedWrongCount: number = -1;
  private particles: BurstParticle[] = [];

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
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
      getSummary: () => ({
        score: this.score,
        roundIndex: this.roundIndex,
        targetAnswer: this.getCurrentRound()?.answer ?? 0,
        isCompleted: this.isCompleted,
      }),
    };
  }

  public getCurrentRound(): FingerRound | null {
    if (!this.level) return null;
    return this.level.rounds[this.roundIndex] ?? null;
  }

  public setPaused(paused: boolean) {
    this.isPaused = paused;
  }

  public loadLevel(level: FingerLevel) {
    this.level = level;
    this.roundIndex = 0;
    this.score = 0;
    this.correctCount = 0;
    this.mistakes = 0;
    this.streak = 0;
    this.isCompleted = false;
    this.roundLocked = false;
    this.holdCount = -1;
    this.holdTime = 0;
    this.lastSubmittedWrongCount = -1;
    this.particles = [];
    this.levelStartTime = performance.now();
    this.callbacks.onFeedbackChange(null);
    this.callbacks.onHoldProgress(0, 0);
    const r = this.getCurrentRound();
    if (r) this.callbacks.onRoundChange(r, 0);
    this.emitStats();
  }

  public updateFingerState(state: FingerTrackingState) {
    this.fingerState = state;
  }

  public submitAnswer(value: number) {
    if (this.isCompleted || this.roundLocked || !this.level) return;
    const round = this.getCurrentRound();
    if (!round) return;

    if (value === round.answer) {
      this.roundLocked = true;
      this.correctCount++;
      this.streak++;
      this.score += 100 + Math.min(50, (this.streak - 1) * 15);
      this.sound.playCorrect();
      this.emitBurst(640, 360, '#fbbf24', 26);
      this.callbacks.onFeedbackChange({ type: 'correct', text: `Benar! Jawabannya ${round.answer} 🎉` });
      this.callbacks.onHoldProgress(value, 1);
      this.emitStats();

      window.setTimeout(() => {
        if (this.isCompleted || !this.level) return;
        this.callbacks.onFeedbackChange(null);
        this.holdCount = -1;
        this.holdTime = 0;
        this.lastSubmittedWrongCount = -1;
        this.callbacks.onHoldProgress(0, 0);

        if (this.roundIndex + 1 < this.level.rounds.length) {
          this.roundIndex++;
          this.roundLocked = false;
          const nextRound = this.getCurrentRound();
          if (nextRound) this.callbacks.onRoundChange(nextRound, this.roundIndex);
          this.emitStats();
        } else {
          this.finishLevel();
        }
      }, 650);
    } else {
      this.mistakes++;
      this.streak = 0;
      this.lastSubmittedWrongCount = value;
      this.sound.playWrong();
      this.callbacks.onFeedbackChange({
        type: 'wrong',
        text: `Masih ${value}, coba hitung lagi ya!`,
      });
      this.emitStats();
    }
  }

  private finishLevel() {
    if (!this.level) return;
    this.isCompleted = true;
    this.sound.playLevelComplete();
    const total = this.level.rounds.length;
    const stars = this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1;
    saveLevelProgress(this.level.id, this.score, stars);
    try {
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
    } catch {
      // ignore
    }
    const finalStats: GameStats = {
      score: this.score,
      roundIndex: total,
      totalRounds: total,
      correctCount: this.correctCount,
      mistakes: this.mistakes,
      streak: this.streak,
      stars,
      timeElapsedSec: Math.max(1, Math.round((performance.now() - this.levelStartTime) / 1000)),
    };
    this.callbacks.onLevelComplete(finalStats);
  }

  private emitStats() {
    if (!this.level) return;
    const stars = this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1;
    this.callbacks.onStatsUpdate({
      score: this.score,
      roundIndex: this.roundIndex,
      totalRounds: this.level.rounds.length,
      correctCount: this.correctCount,
      mistakes: this.mistakes,
      streak: this.streak,
      stars,
      timeElapsedSec: Math.max(1, Math.round((performance.now() - this.levelStartTime) / 1000)),
    });
  }

  public start() {
    if (this.animId !== null) return;
    this.lastTime = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      if (!this.isPaused) {
        this.elapsed += dt;
        this.update(dt);
      }
      this.render();
      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  public destroy() {
    if (this.animId !== null) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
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
      p.vy += 280 * dt;
    }

    if (this.isCompleted || this.roundLocked || this.fingerState.source !== 'webcam') return;

    if (!this.fingerState.isDetected || this.fingerState.totalFingers <= 0) {
      this.holdCount = -1;
      this.holdTime = 0;
      this.lastSubmittedWrongCount = -1;
      this.callbacks.onHoldProgress(0, 0);
      return;
    }

    const currentCount = this.fingerState.totalFingers;
    if (currentCount !== this.holdCount) {
      this.holdCount = currentCount;
      this.holdTime = 0;
      this.lastSubmittedWrongCount = -1;
    } else if (this.lastSubmittedWrongCount !== currentCount) {
      this.holdTime += dt;
      const ratio = Math.min(1, this.holdTime / this.holdDuration);
      this.callbacks.onHoldProgress(currentCount, ratio);
      if (this.holdTime >= this.holdDuration) {
        this.submitAnswer(currentCount);
      }
    }
  }

  private emitBurst(x: number, y: number, color: string, count: number) {
    const palette = [color, '#34d399', '#fb7185', '#38bdf8'];
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count;
      const sp = 120 + Math.random() * 190;
      const life = 0.55 + Math.random() * 0.35;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 90,
        color: palette[i % palette.length],
        size: 5 + Math.random() * 5,
        life,
        maxLife: life,
      });
    }
  }

  private render() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.drawOrchardBackdrop(ctx);
    const round = this.getCurrentRound();
    if (round) {
      this.drawRoundStage(ctx, round);
    }

    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawOrchardBackdrop(ctx: CanvasRenderingContext2D) {
    // Sunny sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 520);
    sky.addColorStop(0, '#bae6fd');
    sky.addColorStop(0.55, '#fef9c3');
    sky.addColorStop(1, '#fff8e7');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1280, 720);

    // Smiling sun
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(1140, 118, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ca8a04';
    ctx.stroke();

    // Striped red & cream market awning at top
    const stripeW = 80;
    for (let x = 0; x < 1280; x += stripeW) {
      const even = (x / stripeW) % 2 === 0;
      ctx.fillStyle = even ? '#e53935' : '#fff5f5';
      ctx.fillRect(x, 0, stripeW, 56);
      ctx.beginPath();
      ctx.arc(x + stripeW / 2, 56, stripeW / 2, 0, Math.PI);
      ctx.fill();
    }

    // Green orchard hills
    ctx.fillStyle = '#86efac';
    ctx.beginPath();
    ctx.moveTo(0, 520);
    ctx.quadraticCurveTo(320, 440, 640, 500);
    ctx.quadraticCurveTo(960, 555, 1280, 470);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.moveTo(0, 580);
    ctx.quadraticCurveTo(460, 520, 920, 575);
    ctx.quadraticCurveTo(1120, 600, 1280, 560);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    // Wooden farm table at bottom
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 585, 1280, 135);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, 585, 1280, 14);
  }

  private drawRoundStage(ctx: CanvasRenderingContext2D, round: FingerRound) {
    const hasRightGroup = round.rightCount > 0;

    if (!hasRightGroup) {
      // Single centered wooden crate
      this.drawWoodenCrate(ctx, 310, 195, 660, 325, round.leftCount, round.kind, false);
    } else {
      // Two crates side by side with operator
      this.drawWoodenCrate(ctx, 130, 195, 440, 315, round.leftCount, round.kind, false);
      this.drawWoodenCrate(
        ctx,
        710,
        195,
        440,
        315,
        round.rightCount,
        round.kind,
        round.operator === '-'
      );

      // Operator badge in center
      ctx.fillStyle = round.operator === '-' ? '#fb7185' : '#fde047';
      ctx.beginPath();
      ctx.arc(640, 352, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#2d1e12';
      ctx.stroke();

      ctx.fillStyle = '#2d1e12';
      ctx.font = '900 50px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(round.operator === '-' ? '−' : '+', 640, 354);
    }
  }

  private drawWoodenCrate(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    count: number,
    kind: OrchardItemKind,
    crossedOut: boolean
  ) {
    // Crate body
    ctx.fillStyle = '#fde68a';
    this.roundRect(ctx, x, y, w, h, 28);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#78350f';
    ctx.stroke();

    // Inner cream mat
    ctx.fillStyle = '#fffdf7';
    this.roundRect(ctx, x + 16, y + 16, w - 32, h - 32, 20);
    ctx.fill();

    // Arrange up to 10 items cleanly in rows of max 5
    const cols = Math.min(5, Math.max(1, count));
    const rows = count > 5 ? 2 : 1;
    const cellW = (w - 64) / cols;
    const cellH = (h - 64) / rows;

    for (let i = 0; i < count; i++) {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const bob = Math.sin(this.elapsed * 3.2 + i * 0.7) * 5;
      const cx = x + 32 + col * cellW + cellW / 2;
      const cy = y + 32 + row * cellH + cellH / 2 + bob;
      this.drawItem(ctx, cx, cy, Math.min(cellW, cellH) * 0.34, kind, crossedOut);
    }
  }

  private drawItem(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    kind: OrchardItemKind,
    crossedOut: boolean
  ) {
    ctx.save();
    ctx.translate(cx, cy);
    if (crossedOut) ctx.globalAlpha = 0.55;

    if (kind === 'apple') {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 4, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#7f1d1d';
      ctx.stroke();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(6, -r + 2, r * 0.38, r * 0.2, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'orange') {
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(0, 2, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#9a3412';
      ctx.stroke();
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.arc(0, -r + 2, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'strawberry') {
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(0, r);
      ctx.quadraticCurveTo(r * 1.1, 0, 0, -r * 0.75);
      ctx.quadraticCurveTo(-r * 1.1, 0, 0, r);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#881337';
      ctx.stroke();
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(-r * 0.45, -r * 0.9, r * 0.9, r * 0.25);
    } else if (kind === 'chick') {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 2, r * 0.95, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#854d0e';
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-r * 0.3, -r * 0.1, 3.5, 0, Math.PI * 2);
      ctx.arc(r * 0.3, -r * 0.1, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-6, 4);
      ctx.lineTo(6, 4);
      ctx.lineTo(0, 12);
      ctx.closePath();
      ctx.fill();
    } else if (kind === 'butterfly') {
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.ellipse(-r * 0.45, -r * 0.15, r * 0.55, r * 0.42, -0.3, 0, Math.PI * 2);
      ctx.ellipse(r * 0.45, -r * 0.15, r * 0.55, r * 0.42, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.ellipse(-r * 0.35, r * 0.4, r * 0.38, r * 0.3, 0.2, 0, Math.PI * 2);
      ctx.ellipse(r * 0.35, r * 0.4, r * 0.38, r * 0.3, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-3, -r * 0.6, 6, r * 1.2);
    } else {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : r * 0.45;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#92400e';
      ctx.stroke();
    }

    if (crossedOut) {
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, -r * 0.85);
      ctx.lineTo(r * 0.85, r * 0.85);
      ctx.stroke();
    }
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
