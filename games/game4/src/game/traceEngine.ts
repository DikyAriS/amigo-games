import confetti from 'canvas-confetti';
import {
  GameStats,
  HandTrackingState,
  PaintColor,
  Point2D,
  TraceControlMode,
  TraceLevel,
} from '../types/game';
import { MAGIC_PAINT_COLORS } from '../data/traceLevels';
import { SoundManager } from '../audio/soundManager';
import { ParticleSystem } from './particleSystem';
import { saveLevelProgress } from './storage';

interface TraceEngineCallbacks {
  onStatsUpdate: (stats: GameStats) => void;
  onLevelComplete: (stats: GameStats) => void;
  onStrokeChange?: (strokeIndex: number, label: string) => void;
}

interface PaperRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface CompletedTrail {
  points: Point2D[];
  color: string;
}

export class TraceEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: TraceEngineCallbacks;
  private particles: ParticleSystem = new ParticleSystem();
  private sound: SoundManager = SoundManager.getInstance();

  private animId: number | null = null;
  private lastTime: number = 0;
  private elapsedTime: number = 0;
  private levelStartTime: number = 0;
  private isPaused: boolean = false;

  private level: TraceLevel | null = null;
  private activeStrokeIndex: number = 0;
  private activeCheckpointIndex: number = 0;
  private isCompleted: boolean = false;
  private completionTriggered: boolean = false;

  private controlMode: TraceControlMode = 'pinch';
  private paintColor: PaintColor = MAGIC_PAINT_COLORS[0];

  private completedTrails: CompletedTrail[] = [];
  private activeTrail: Point2D[] = [];
  private offPathFlash: number = 0;
  private offPathCount: number = 0;
  private score: number = 0;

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

  // Ambient fireflies in twilight background
  private fireflies = Array.from({ length: 18 }, (_, i) => ({
    x: ((i * 197) % 1200) + 40,
    y: ((i * 131) % 640) + 40,
    phase: i * 0.7,
    speed: 0.6 + (i % 4) * 0.25,
    size: 2.5 + (i % 3) * 1.4,
  }));

  private readonly paper: PaperRect = { x: 300, y: 112, w: 680, h: 520 };

  constructor(canvas: HTMLCanvasElement, callbacks: TraceEngineCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = context;
    this.callbacks = callbacks;
    this.installTestBridge();
  }

  private installTestBridge() {
    const win = window as unknown as { __AGIMO_TEST_STATE__?: unknown };
    win.__AGIMO_TEST_STATE__ = {
      getActiveStrokeScreenPoints: () => {
        if (!this.level || this.isCompleted) return [];
        const stroke = this.level.strokes[this.activeStrokeIndex];
        if (!stroke) return [];
        const rect = this.canvas.getBoundingClientRect();
        return stroke.points.map((pt) => {
          const canvasPt = this.paperToCanvas(pt);
          return {
            x: rect.left + (canvasPt.x / this.canvas.width) * rect.width,
            y: rect.top + (canvasPt.y / this.canvas.height) * rect.height,
          };
        });
      },
      getSummary: () => ({
        score: this.score,
        activeStrokeIndex: this.activeStrokeIndex,
        activeCheckpointIndex: this.activeCheckpointIndex,
        isCompleted: this.isCompleted,
      }),
    };
  }

  public setPaused(paused: boolean) {
    this.isPaused = paused;
  }

  public setControlMode(mode: TraceControlMode) {
    this.controlMode = mode;
  }

  public setPaintColor(color: PaintColor) {
    this.paintColor = color;
  }

  public loadLevel(level: TraceLevel) {
    this.level = level;
    this.activeStrokeIndex = 0;
    this.activeCheckpointIndex = 0;
    this.isCompleted = false;
    this.completionTriggered = false;
    this.completedTrails = [];
    this.activeTrail = [];
    this.offPathFlash = 0;
    this.offPathCount = 0;
    this.score = 0;
    this.levelStartTime = performance.now();
    this.particles.clear();
    this.emitStats();
    this.callbacks.onStrokeChange?.(0, level.strokes[0]?.label ?? '');
  }

  public resetCurrentStroke() {
    this.activeCheckpointIndex = 0;
    this.activeTrail = [];
    this.offPathFlash = 0;
  }

  public restartLevel() {
    if (this.level) {
      this.loadLevel(this.level);
    }
  }

  public updateHandState(state: HandTrackingState) {
    this.handState = state;
  }

  public start() {
    if (this.animId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      if (!this.isPaused) {
        this.elapsedTime += dt;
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
    this.particles.clear();
  }

  private paperToCanvas(pt: Point2D): Point2D {
    const padX = 90;
    const padY = 54;
    return {
      x: this.paper.x + padX + pt.x * (this.paper.w - padX * 2),
      y: this.paper.y + padY + pt.y * (this.paper.h - padY * 2),
    };
  }

  private emitStats() {
    if (!this.level) return;
    const totalStrokes = this.level.strokes.length;
    const completedStrokes = this.isCompleted ? totalStrokes : this.activeStrokeIndex;
    const accuracy = Math.max(55, Math.min(100, Math.round(100 - this.offPathCount * 4)));
    const stars = accuracy >= 90 ? 3 : accuracy >= 75 ? 2 : 1;
    const timeElapsedSec = Math.max(1, Math.round((performance.now() - this.levelStartTime) / 1000));

    this.callbacks.onStatsUpdate({
      score: this.score,
      completedStrokes,
      totalStrokes,
      accuracy,
      stars,
      timeElapsedSec,
      offPathCount: this.offPathCount,
    });
  }

  private update(dt: number) {
    this.particles.update(dt);
    if (this.offPathFlash > 0) {
      this.offPathFlash = Math.max(0, this.offPathFlash - dt * 2.5);
    }

    if (!this.level || this.isCompleted) return;
    if (!this.handState.isDetected) return;

    const stroke = this.level.strokes[this.activeStrokeIndex];
    if (!stroke || stroke.points.length === 0) return;

    const cursorPx: Point2D = {
      x: this.handState.smoothedCursor.x * this.canvas.width,
      y: this.handState.smoothedCursor.y * this.canvas.height,
    };

    const isDrawingActive =
      this.controlMode === 'touch' ? true : this.handState.isPinching;

    if (!isDrawingActive) {
      return;
    }

    const targetPaperPt = stroke.points[this.activeCheckpointIndex];
    const targetPx = this.paperToCanvas(targetPaperPt);
    const distToNext = Math.hypot(cursorPx.x - targetPx.x, cursorPx.y - targetPx.y);
    const hitRadius = 56; // Generous child-friendly snap radius

    if (distToNext <= hitRadius) {
      this.activeTrail.push({ ...targetPx });
      this.activeCheckpointIndex++;
      this.score += 20;
      this.particles.emitTrail(targetPx.x, targetPx.y, this.paintColor.hex);
      this.sound.playCheckpoint(this.activeCheckpointIndex / stroke.points.length);

      // Advance along continuous segments if cursor already reached subsequent checkpoints
      while (this.activeCheckpointIndex < stroke.points.length) {
        const nextPt = this.paperToCanvas(stroke.points[this.activeCheckpointIndex]);
        if (Math.hypot(cursorPx.x - nextPt.x, cursorPx.y - nextPt.y) <= hitRadius * 0.72) {
          this.activeTrail.push({ ...nextPt });
          this.activeCheckpointIndex++;
          this.score += 20;
        } else {
          break;
        }
      }

      if (this.activeCheckpointIndex >= stroke.points.length) {
        this.completeActiveStroke();
      } else {
        this.emitStats();
      }
    } else if (this.activeCheckpointIndex > 0) {
      // Check if user drifted far from the active segment while drawing
      const prevPx = this.paperToCanvas(stroke.points[this.activeCheckpointIndex - 1]);
      const midDist = Math.hypot(
        cursorPx.x - (prevPx.x + targetPx.x) * 0.5,
        cursorPx.y - (prevPx.y + targetPx.y) * 0.5
      );
      if (midDist > 125 && this.offPathFlash === 0) {
        this.offPathFlash = 1.0;
        this.offPathCount++;
        this.sound.playGentleWarn();
        this.emitStats();
      }
    }
  }

  private completeActiveStroke() {
    if (!this.level) return;
    const stroke = this.level.strokes[this.activeStrokeIndex];
    const smoothPoints = stroke.points.map((p) => this.paperToCanvas(p));
    this.completedTrails.push({ points: smoothPoints, color: this.paintColor.hex });
    this.activeTrail = [];

    const endPt = smoothPoints[smoothPoints.length - 1];
    this.particles.emitBurst(endPt.x, endPt.y, this.paintColor.hex, 18);
    this.score += 80;

    if (this.activeStrokeIndex + 1 < this.level.strokes.length) {
      this.activeStrokeIndex++;
      this.activeCheckpointIndex = 0;
      this.sound.playStrokeComplete();
      this.callbacks.onStrokeChange?.(
        this.activeStrokeIndex,
        this.level.strokes[this.activeStrokeIndex].label
      );
      this.emitStats();
    } else {
      this.isCompleted = true;
      this.sound.playLevelComplete();
      this.emitStats();

      if (!this.completionTriggered) {
        this.completionTriggered = true;
        const accuracy = Math.max(55, Math.min(100, Math.round(100 - this.offPathCount * 4)));
        const stars = accuracy >= 90 ? 3 : accuracy >= 75 ? 2 : 1;
        const timeElapsedSec = Math.max(
          1,
          Math.round((performance.now() - this.levelStartTime) / 1000)
        );
        saveLevelProgress(this.level.id, this.score, stars);

        try {
          confetti({
            particleCount: 70,
            spread: 75,
            origin: { y: 0.6 },
          });
        } catch {
          // ignore confetti in restricted environments
        }

        const finalStats: GameStats = {
          score: this.score,
          completedStrokes: this.level.strokes.length,
          totalStrokes: this.level.strokes.length,
          accuracy,
          stars,
          timeElapsedSec,
          offPathCount: this.offPathCount,
        };

        window.setTimeout(() => {
          this.callbacks.onLevelComplete(finalStats);
        }, 700);
      }
    }
  }

  private render() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.drawTwilightStudioBackground(ctx);
    this.drawWoodenEaselPaper(ctx);
    if (this.level) {
      this.drawWritingGuides(ctx);
      this.drawStrokeTemplates(ctx);
      this.drawUserTrails(ctx);
      this.drawActiveFireflyGuide(ctx);
    }
    this.particles.render(ctx);
    this.drawMagicWandCursor(ctx);
  }

  private drawTwilightStudioBackground(ctx: CanvasRenderingContext2D) {
    const grad = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    grad.addColorStop(0, '#161b3a');
    grad.addColorStop(0.65, '#252850');
    grad.addColorStop(1, '#1b3146');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Soft glowing moon & distant enchanted hills
    ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
    ctx.beginPath();
    ctx.arc(165, 160, 72, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(165, 160, 38, 0, Math.PI * 2);
    ctx.fill();

    // Rolling night hills at bottom
    ctx.fillStyle = '#172d3e';
    ctx.beginPath();
    ctx.moveTo(0, 620);
    ctx.quadraticCurveTo(320, 560, 640, 610);
    ctx.quadraticCurveTo(960, 660, 1280, 595);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    // Ambient twilight fireflies
    for (const f of this.fireflies) {
      const pulse = 0.45 + 0.55 * Math.sin(this.elapsedTime * f.speed + f.phase);
      const fx = f.x + Math.sin(this.elapsedTime * 0.5 + f.phase) * 18;
      const fy = f.y + Math.cos(this.elapsedTime * 0.6 + f.phase) * 14;
      ctx.fillStyle = `rgba(253, 224, 71, ${pulse * 0.25})`;
      ctx.beginPath();
      ctx.arc(fx, fy, f.size * 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(254, 249, 195, ${0.5 + pulse * 0.5})`;
      ctx.beginPath();
      ctx.arc(fx, fy, f.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawWoodenEaselPaper(ctx: CanvasRenderingContext2D) {
    const p = this.paper;

    // Easel wooden legs behind canvas
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x + 80, p.y + p.h - 10);
    ctx.lineTo(p.x - 10, 720);
    ctx.moveTo(p.x + p.w - 80, p.y + p.h - 10);
    ctx.lineTo(p.x + p.w + 10, 720);
    ctx.stroke();

    // Outer oak easel frame
    ctx.fillStyle = '#92400e';
    this.roundRect(ctx, p.x - 22, p.y - 22, p.w + 44, p.h + 44, 34);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#271204';
    ctx.stroke();

    // Inner bevel highlight
    ctx.fillStyle = '#b45309';
    this.roundRect(ctx, p.x - 12, p.y - 12, p.w + 24, p.h + 24, 26);
    ctx.fill();

    // Warm cream art paper
    ctx.fillStyle = this.offPathFlash > 0 ? '#fff1f2' : '#fffaf0';
    this.roundRect(ctx, p.x, p.y, p.w, p.h, 20);
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = this.offPathFlash > 0 ? '#f43f5e' : '#78350f';
    ctx.stroke();

    // Brass clip at top center of easel
    ctx.fillStyle = '#fbbf24';
    this.roundRect(ctx, p.x + p.w / 2 - 58, p.y - 28, 116, 30, 10);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#271204';
    ctx.stroke();
  }

  private drawWritingGuides(ctx: CanvasRenderingContext2D) {
    const top = this.paperToCanvas({ x: 0, y: 0.16 }).y;
    const mid = this.paperToCanvas({ x: 0, y: 0.5 }).y;
    const bot = this.paperToCanvas({ x: 0, y: 0.84 }).y;
    const left = this.paper.x + 36;
    const right = this.paper.x + this.paper.w - 36;

    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    [top, mid, bot].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
    });
    ctx.restore();
  }

  private drawStrokeTemplates(ctx: CanvasRenderingContext2D) {
    if (!this.level) return;

    this.level.strokes.forEach((stroke, sIdx) => {
      const pts = stroke.points.map((pt) => this.paperToCanvas(pt));
      if (pts.length < 2) return;

      const isDone = sIdx < this.activeStrokeIndex || this.isCompleted;
      const isCurrent = sIdx === this.activeStrokeIndex && !this.isCompleted;

      // Soft wide guide tube
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 36;
      ctx.strokeStyle = isDone
        ? 'rgba(16, 185, 129, 0.14)'
        : isCurrent
        ? 'rgba(245, 158, 11, 0.18)'
        : 'rgba(148, 163, 184, 0.18)';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();

      // Dashed inner directional guide
      if (!isDone) {
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 10]);
        ctx.strokeStyle = isCurrent ? '#d97706' : '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Checkpoints on current active stroke
      if (isCurrent) {
        pts.forEach((pt, idx) => {
          const isPassed = idx < this.activeCheckpointIndex;
          const isNext = idx === this.activeCheckpointIndex;
          const radius = isNext ? 17 + Math.sin(this.elapsedTime * 6) * 2.5 : 8;

          ctx.beginPath();
          ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
          if (isPassed) {
            ctx.fillStyle = this.paintColor.hex;
            ctx.fill();
          } else if (isNext) {
            ctx.fillStyle = '#fde047';
            ctx.fill();
            ctx.lineWidth = 3.5;
            ctx.strokeStyle = '#92400e';
            ctx.stroke();
          } else {
            ctx.fillStyle = 'rgba(203, 213, 225, 0.9)';
            ctx.fill();
          }
        });

        // Start number badge
        const startPt = pts[0];
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(startPt.x - 24, startPt.y - 20, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.font = '800 16px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(sIdx + 1), startPt.x - 24, startPt.y - 20);
      }
      ctx.restore();
    });
  }

  private drawUserTrails(ctx: CanvasRenderingContext2D) {
    const drawRibbon = (pts: Point2D[], color: string) => {
      if (pts.length < 2) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;
      ctx.strokeStyle = color;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();

      // Bright inner core
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.restore();
    };

    for (const trail of this.completedTrails) {
      drawRibbon(trail.points, trail.color);
    }
    if (this.activeTrail.length >= 2) {
      drawRibbon(this.activeTrail, this.paintColor.hex);
    }
  }

  private drawActiveFireflyGuide(ctx: CanvasRenderingContext2D) {
    if (!this.level || this.isCompleted) return;
    const stroke = this.level.strokes[this.activeStrokeIndex];
    if (!stroke || stroke.points.length < 2) return;

    const pts = stroke.points.map((p) => this.paperToCanvas(p));
    const progress = (this.elapsedTime * 0.45) % 1;
    const floatIdx = progress * (pts.length - 1);
    const idx = Math.floor(floatIdx);
    const frac = floatIdx - idx;
    const a = pts[idx];
    const b = pts[Math.min(pts.length - 1, idx + 1)];
    const fx = a.x + (b.x - a.x) * frac;
    const fy = a.y + (b.y - a.y) * frac;

    ctx.save();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.beginPath();
    ctx.arc(fx, fy, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(fx, fy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#78350f';
    ctx.stroke();
    ctx.restore();
  }

  private drawMagicWandCursor(ctx: CanvasRenderingContext2D) {
    if (!this.handState.isDetected) return;
    const cx = this.handState.smoothedCursor.x * this.canvas.width;
    const cy = this.handState.smoothedCursor.y * this.canvas.height;
    const painting = this.controlMode === 'touch' || this.handState.isPinching;

    ctx.save();
    ctx.translate(cx, cy);

    // Outer magic glow ring
    ctx.beginPath();
    ctx.arc(0, 0, painting ? 24 : 18, 0, Math.PI * 2);
    ctx.fillStyle = painting ? this.paintColor.glow : 'rgba(255, 255, 255, 0.25)';
    ctx.fill();

    // Wand handle
    ctx.save();
    ctx.rotate(0.55);
    ctx.fillStyle = '#78350f';
    this.roundRect(ctx, -4, 6, 8, 36, 4);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Glowing brush tip star
    ctx.beginPath();
    ctx.arc(0, 0, painting ? 12 : 10, 0, Math.PI * 2);
    ctx.fillStyle = painting ? this.paintColor.hex : '#f8fafc';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();

    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ) {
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
