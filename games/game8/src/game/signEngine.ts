import confetti from 'canvas-confetti';
import {
  FingerPose,
  GameStats,
  SignLevel,
  SignPrompt,
  SignTrackingState,
} from '../types/game';
import { SoundManager } from '../audio/soundManager';
import { saveLevelProgress } from './storage';

interface EngineCallbacks {
  onStatsUpdate: (stats: GameStats) => void;
  onSignChange: (sign: SignPrompt, index: number) => void;
  onHoldChange: (progress: number, matched: boolean) => void;
  onLevelComplete: (stats: GameStats) => void;
}

export class SignEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;
  private sound: SoundManager = SoundManager.getInstance();

  private animId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;
  private levelStartTime = 0;
  private isPaused = false;

  private level: SignLevel | null = null;
  private signIndex = 0;
  private score = 0;
  private isCompleted = false;
  private signLocked = false;
  private holdTimer = 0;
  private readonly holdDuration = 0.72;

  private signState: SignTrackingState = {
    isDetected: false,
    pose: { thumb: false, index: false, middle: false, ring: false, pinky: false, shapeMode: 'normal' },
    landmarks: null,
    source: 'virtual',
  };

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
      getTargetPose: () => this.getCurrentSign()?.targetPose ?? null,
      getSummary: () => ({
        score: this.score,
        signIndex: this.signIndex,
        isCompleted: this.isCompleted,
      }),
    };
  }

  public getCurrentSign(): SignPrompt | null {
    if (!this.level) return null;
    return this.level.signs[this.signIndex] ?? null;
  }

  public setPaused(p: boolean) {
    this.isPaused = p;
  }

  public loadLevel(level: SignLevel) {
    this.level = level;
    this.signIndex = 0;
    this.score = 0;
    this.isCompleted = false;
    this.signLocked = false;
    this.holdTimer = 0;
    this.levelStartTime = performance.now();
    this.callbacks.onHoldChange(0, false);
    const s = this.getCurrentSign();
    if (s) this.callbacks.onSignChange(s, 0);
    this.emitStats();
  }

  public updateSignState(state: SignTrackingState) {
    this.signState = state;
  }

  public static doesPoseMatch(current: FingerPose, target: FingerPose): boolean {
    if (target.shapeMode === 'circle_o') {
      return (
        current.shapeMode === 'circle_o' &&
        current.middle === target.middle &&
        current.ring === target.ring &&
        current.pinky === target.pinky
      );
    }
    if (target.shapeMode === 'thumbs_up') {
      return (
        current.thumb === true &&
        !current.index &&
        !current.middle &&
        !current.ring &&
        !current.pinky &&
        current.shapeMode === 'thumbs_up'
      );
    }
    if (target.shapeMode === 'close') {
      return (
        current.thumb === target.thumb &&
        current.index === target.index &&
        current.middle === target.middle &&
        current.ring === target.ring &&
        current.pinky === target.pinky &&
        current.shapeMode === 'close'
      );
    }
    return (
      current.thumb === target.thumb &&
      current.index === target.index &&
      current.middle === target.middle &&
      current.ring === target.ring &&
      current.pinky === target.pinky
    );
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

  private update(dt: number) {
    if (this.isCompleted || this.signLocked || !this.level) return;
    const sign = this.getCurrentSign();
    if (!sign || !this.signState.isDetected) {
      this.holdTimer = 0;
      this.callbacks.onHoldChange(0, false);
      return;
    }

    const matched = SignEngine.doesPoseMatch(this.signState.pose, sign.targetPose);
    if (matched) {
      this.holdTimer += dt;
      const ratio = Math.min(1, this.holdTimer / this.holdDuration);
      this.callbacks.onHoldChange(ratio, true);
      if (this.holdTimer >= this.holdDuration) {
        this.completeSign();
      }
    } else {
      this.holdTimer = Math.max(0, this.holdTimer - dt * 2);
      this.callbacks.onHoldChange(this.holdTimer / this.holdDuration, false);
    }
  }

  private completeSign() {
    if (!this.level || this.signLocked) return;
    this.signLocked = true;
    this.score += 150;
    this.sound.playCorrect();
    this.emitStats();

    window.setTimeout(() => {
      if (!this.level) return;
      this.holdTimer = 0;
      this.callbacks.onHoldChange(0, false);
      if (this.signIndex + 1 < this.level.signs.length) {
        this.signIndex++;
        this.signLocked = false;
        const nextSign = this.getCurrentSign();
        if (nextSign) this.callbacks.onSignChange(nextSign, this.signIndex);
        this.emitStats();
      } else {
        this.finishLevel();
      }
    }, 350);
  }

  private finishLevel() {
    if (!this.level) return;
    this.isCompleted = true;
    this.sound.playLevelComplete();
    saveLevelProgress(this.level.id, this.score, 3);
    try {
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
    } catch {
      // ignore
    }
    const finalStats: GameStats = {
      score: this.score,
      signIndex: this.level.signs.length,
      totalSigns: this.level.signs.length,
      stars: 3,
      timeElapsedSec: Math.max(1, Math.round((performance.now() - this.levelStartTime) / 1000)),
    };
    this.callbacks.onLevelComplete(finalStats);
  }

  private emitStats() {
    if (!this.level) return;
    this.callbacks.onStatsUpdate({
      score: this.score,
      signIndex: this.signIndex,
      totalSigns: this.level.signs.length,
      stars: 3,
      timeElapsedSec: Math.max(1, Math.round((performance.now() - this.levelStartTime) / 1000)),
    });
  }

  private render() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Inclusive sunny playground backdrop
    const grad = ctx.createLinearGradient(0, 0, 0, 720);
    grad.addColorStop(0, '#ffedd5');
    grad.addColorStop(0.58, '#fff7ed');
    grad.addColorStop(1, '#dcfce7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);

    // Mint grass hills
    ctx.fillStyle = '#86efac';
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.quadraticCurveTo(320, 485, 680, 545);
    ctx.quadraticCurveTo(1000, 590, 1280, 515);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    // Right Stage Card Frame (interactive hand preview)
    this.drawRightStageHand(ctx);
  }

  private drawRightStageHand(ctx: CanvasRenderingContext2D) {
    const cx = 900;
    const cy = 350;
    const sign = this.getCurrentSign();
    const pose = this.signState.pose;
    const matched = sign ? SignEngine.doesPoseMatch(pose, sign.targetPose) : false;

    // Stage Card
    ctx.fillStyle = '#ffffff';
    this.roundRect(ctx, 640, 108, 560, 470, 28);
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = matched ? '#16a34a' : '#1e293b';
    ctx.stroke();

    // Progress Ring behind cartoon hand
    const progress = Math.min(1, this.holdTimer / this.holdDuration);
    ctx.beginPath();
    ctx.arc(cx, cy, 155, 0, Math.PI * 2);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 14;
    ctx.stroke();

    if (progress > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, 155, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // If webcam landmarks exist, draw color-coded live skeleton; otherwise draw interactive cartoon hand
    if (this.signState.source === 'webcam' && this.signState.landmarks) {
      const lm = this.signState.landmarks;
      const fingers = [
        { indices: [1, 2, 3, 4], ok: sign ? pose.thumb === sign.targetPose.thumb : false },
        { indices: [5, 6, 7, 8], ok: sign ? pose.index === sign.targetPose.index : false },
        { indices: [9, 10, 11, 12], ok: sign ? pose.middle === sign.targetPose.middle : false },
        { indices: [13, 14, 15, 16], ok: sign ? pose.ring === sign.targetPose.ring : false },
        { indices: [17, 18, 19, 20], ok: sign ? pose.pinky === sign.targetPose.pinky : false },
      ];
      fingers.forEach((f) => {
        ctx.strokeStyle = f.ok ? '#16a34a' : '#f59e0b';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        f.indices.forEach((idx, i) => {
          const px = 670 + (1 - lm[idx].x) * 460;
          const py = 145 + lm[idx].y * 380;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      });
    } else {
      this.drawCartoonHand(ctx, cx, cy + 25, pose, sign?.targetPose);
    }

    // Status label inside stage
    ctx.fillStyle = matched ? '#15803d' : '#475569';
    ctx.font = '900 22px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      matched
        ? 'Pas! Tahan sebentar...'
        : this.signState.source === 'webcam'
        ? 'Sesuaikan jarimu seperti panduan'
        : 'Klik jari di bawah untuk membentuk isyarat',
      cx,
      542
    );
  }

  private drawCartoonHand(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    pose: FingerPose,
    target?: FingerPose
  ) {
    ctx.save();
    ctx.translate(cx, cy + Math.sin(this.elapsed * 2.5) * 3);

    const fingerConfigs = [
      { key: 'index' as const, x: -48, len: 105, angle: pose.shapeMode === 'close' ? 0.03 : -0.14 },
      { key: 'middle' as const, x: -16, len: 118, angle: pose.shapeMode === 'close' ? 0.01 : -0.02 },
      { key: 'ring' as const, x: 16, len: 108, angle: pose.shapeMode === 'close' ? -0.01 : 0.08 },
      { key: 'pinky' as const, x: 48, len: 86, angle: pose.shapeMode === 'close' ? -0.03 : 0.2 },
    ];

    fingerConfigs.forEach((fc) => {
      const ext = pose[fc.key];
      const matches = target ? ext === target[fc.key] : true;
      ctx.save();
      ctx.translate(fc.x, -42);
      ctx.rotate(fc.angle);
      const h = ext ? fc.len : 38;
      ctx.fillStyle = matches ? '#bbf7d0' : '#fde68a';
      this.roundRect(ctx, -13, -h, 26, h + 12, 13);
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = matches ? '#15803d' : '#1e293b';
      ctx.stroke();
      ctx.restore();
    });

    // Palm
    ctx.fillStyle = '#fed7aa';
    this.roundRect(ctx, -64, -52, 128, 114, 34);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1e293b';
    ctx.stroke();

    // Thumb
    ctx.save();
    ctx.translate(-62, 12);
    const thumbUp = pose.thumb;
    const thumbAngle = pose.shapeMode === 'thumbs_up' ? -0.25 : thumbUp ? -0.95 : 0.35;
    ctx.rotate(thumbAngle);
    const thumbMatch = target ? thumbUp === target.thumb : true;
    ctx.fillStyle = thumbMatch ? '#bbf7d0' : '#fde68a';
    this.roundRect(ctx, -14, -78, 28, 86, 14);
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = thumbMatch ? '#15803d' : '#1e293b';
    ctx.stroke();
    ctx.restore();

    // Circle O indicator when active
    if (pose.shapeMode === 'circle_o') {
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(-52, -45, 24, 0, Math.PI * 2);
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
