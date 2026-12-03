import confetti from 'canvas-confetti';
import {
  BalanceLevel,
  BalanceStage,
  GameStats,
  HandTrackingState,
} from '../types/game';
import { SoundManager } from '../audio/soundManager';
import { saveLevelProgress } from './storage';

interface ShelfBlock {
  id: string;
  value: number;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  inRightPan: boolean;
}

interface SymbolToken {
  symbol: '<' | '=' | '>';
  x: number;
  y: number;
  w: number;
  h: number;
}

interface SliceToken {
  id: string;
  x: number;
  y: number;
  r: number;
  placed: boolean;
}

interface EngineCallbacks {
  onStatsUpdate: (stats: GameStats) => void;
  onStageChange: (stage: BalanceStage, index: number) => void;
  onFeedbackChange: (fb: { type: 'correct' | 'wrong'; text: string } | null) => void;
  onLevelComplete: (stats: GameStats) => void;
}

export class BalanceEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;
  private sound: SoundManager = SoundManager.getInstance();

  private animId: number | null = null;
  private lastTime = 0;
  private levelStartTime = 0;
  private isPaused = false;

  private level: BalanceLevel | null = null;
  private stageIndex = 0;
  private score = 0;
  private mistakes = 0;
  private isCompleted = false;
  private stageLocked = false;

  // Balance scale spring physics
  private beamAngle = 0;
  private beamVel = 0;
  private balanceHoldTimer = 0;

  // Interactive tokens per mode
  private weights: ShelfBlock[] = [];
  private draggingWeight: ShelfBlock | null = null;

  private symbols: SymbolToken[] = [];
  private draggingSymbol: SymbolToken | null = null;
  private selectedSymbol: '<' | '=' | '>' | null = null;

  private slices: SliceToken[] = [];
  private draggingSlice: SliceToken | null = null;

  private prevPinch = false;
  private cursorX = 640;
  private cursorY = 360;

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

  private readonly rightPanZone = { x: 870, y: 310, r: 135 };
  private readonly fulcrumZone = { x: 640, y: 270, r: 72 };
  private readonly plateCenter = { x: 640, y: 315, r: 155 };

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('2D context unavailable');
    this.ctx = context;
    this.callbacks = callbacks;
    this.installTestBridge();
  }

  private toScreen(cx: number, cy: number) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: rect.left + (cx / this.canvas.width) * rect.width,
      y: rect.top + (cy / this.canvas.height) * rect.height,
    };
  }

  private installTestBridge() {
    const win = window as unknown as { __AGIMO_TEST_STATE__?: unknown };
    win.__AGIMO_TEST_STATE__ = {
      getSolveSteps: () => {
        const stage = this.getCurrentStage();
        if (!stage) return [];
        if (stage.mode === 'equation') {
          const needed = stage.leftValue - stage.rightPresetValue;
          // Subset sum search on available weights
          const avail = this.weights.filter((w) => !w.inRightPan);
          const picked: ShelfBlock[] = [];
          const findSubset = (idx: number, rem: number): boolean => {
            if (rem === 0) return true;
            if (rem < 0 || idx >= avail.length) return false;
            picked.push(avail[idx]);
            if (findSubset(idx + 1, rem - avail[idx].value)) return true;
            picked.pop();
            return findSubset(idx + 1, rem);
          };
          findSubset(0, needed);
          return picked.map((w) => ({
            type: 'drag',
            from: this.toScreen(w.x + w.w / 2, w.y + w.h / 2),
            to: this.toScreen(this.rightPanZone.x, this.rightPanZone.y),
          }));
        }
        if (stage.mode === 'compare') {
          const ans: '<' | '=' | '>' =
            stage.leftValue < stage.rightPresetValue
              ? '<'
              : stage.leftValue > stage.rightPresetValue
              ? '>'
              : '=';
          const tok = this.symbols.find((s) => s.symbol === ans);
          if (!tok) return [];
          return [
            {
              type: 'click',
              at: this.toScreen(tok.x + tok.w / 2, tok.y + tok.h / 2),
            },
          ];
        }
        const need = stage.fractionNumerator ?? 1;
        return this.slices.slice(0, need).map((s) => ({
          type: 'drag',
          from: this.toScreen(s.x, s.y),
          to: this.toScreen(this.plateCenter.x, this.plateCenter.y),
        }));
      },
      getSummary: () => ({
        score: this.score,
        stageIndex: this.stageIndex,
        isCompleted: this.isCompleted,
      }),
    };
  }

  public getCurrentStage(): BalanceStage | null {
    if (!this.level) return null;
    return this.level.stages[this.stageIndex] ?? null;
  }

  public setPaused(p: boolean) {
    this.isPaused = p;
  }

  public loadLevel(level: BalanceLevel) {
    this.level = level;
    this.stageIndex = 0;
    this.score = 0;
    this.mistakes = 0;
    this.isCompleted = false;
    this.levelStartTime = performance.now();
    this.setupStage();
  }

  private setupStage() {
    const stage = this.getCurrentStage();
    if (!stage) return;
    this.stageLocked = false;
    this.balanceHoldTimer = 0;
    this.draggingWeight = null;
    this.draggingSymbol = null;
    this.draggingSlice = null;
    this.selectedSymbol = null;
    this.callbacks.onFeedbackChange(null);
    this.callbacks.onStageChange(stage, this.stageIndex);

    const palette = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];
    const avail = stage.availableWeights ?? [1, 2, 3, 4];
    const totalW = avail.length * 108;
    const startX = 640 - totalW / 2 + 12;

    this.weights = avail.map((val, i) => ({
      id: `w_${i}`,
      value: val,
      x: startX + i * 108,
      y: 575,
      w: 84,
      h: 84,
      color: palette[val % palette.length],
      inRightPan: false,
    }));

    const syms: Array<'<' | '=' | '>'> = ['<', '=', '>'];
    this.symbols = syms.map((sym, i) => ({
      symbol: sym,
      x: 455 + i * 135,
      y: 570,
      w: 96,
      h: 92,
    }));

    const denom = stage.fractionDenominator ?? 4;
    this.slices = Array.from({ length: denom }, (_, i) => ({
      id: `sl_${i}`,
      x: 340 + i * Math.min(130, 620 / denom),
      y: 615,
      r: 52,
      placed: false,
    }));

    this.emitStats();
  }

  public updateHandState(state: HandTrackingState) {
    this.handState = state;
    if (!state.isDetected) {
      if (this.draggingWeight) {
        this.draggingWeight.inRightPan = false;
        this.resetWeightHome(this.draggingWeight);
        this.draggingWeight = null;
      }
      if (this.draggingSlice) {
        this.draggingSlice.placed = false;
        this.resetSliceHome(this.draggingSlice);
        this.draggingSlice = null;
      }
      this.draggingSymbol = null;
      this.prevPinch = false;
      return;
    }
    if (this.isPaused || this.isCompleted || this.stageLocked) return;

    this.cursorX = state.smoothedCursor.x * this.canvas.width;
    this.cursorY = state.smoothedCursor.y * this.canvas.height;

    const pinchDown = !this.prevPinch && state.isPinching;
    const pinchUp = this.prevPinch && !state.isPinching;
    this.prevPinch = state.isPinching;

    const stage = this.getCurrentStage();
    if (!stage) return;

    if (stage.mode === 'equation') {
      if (pinchDown) {
        const hit = this.weights.find(
          (w) =>
            this.cursorX >= w.x - 10 &&
            this.cursorX <= w.x + w.w + 10 &&
            this.cursorY >= w.y - 10 &&
            this.cursorY <= w.y + w.h + 10
        );
        if (hit) {
          this.sound.playPinch();
          this.draggingWeight = hit;
        }
      } else if (state.isPinching && this.draggingWeight) {
        this.draggingWeight.x = this.cursorX - this.draggingWeight.w / 2;
        this.draggingWeight.y = this.cursorY - this.draggingWeight.h / 2;
      } else if (pinchUp && this.draggingWeight) {
        const dist = Math.hypot(
          this.cursorX - this.rightPanZone.x,
          this.cursorY - this.rightPanZone.y
        );
        if (dist <= this.rightPanZone.r + 35) {
          this.draggingWeight.inRightPan = true;
          this.sound.playCheckpoint(0.8);
          this.layoutPanWeights();
        } else {
          this.draggingWeight.inRightPan = false;
          this.resetWeightHome(this.draggingWeight);
        }
        this.draggingWeight = null;
      }
    } else if (stage.mode === 'compare') {
      if (pinchDown) {
        const tok = this.symbols.find(
          (s) =>
            this.cursorX >= s.x - 8 &&
            this.cursorX <= s.x + s.w + 8 &&
            this.cursorY >= s.y - 8 &&
            this.cursorY <= s.y + s.h + 8
        );
        if (tok) {
          this.sound.playPinch();
          this.draggingSymbol = tok;
          // Direct click also evaluates immediately for effortless UX
          this.evaluateCompare(tok.symbol);
          this.draggingSymbol = null;
        }
      } else if (pinchUp && this.draggingSymbol) {
        const dist = Math.hypot(
          this.cursorX - this.fulcrumZone.x,
          this.cursorY - this.fulcrumZone.y
        );
        if (dist <= this.fulcrumZone.r + 45) {
          this.evaluateCompare(this.draggingSymbol.symbol);
        }
        this.draggingSymbol = null;
      }
    } else if (stage.mode === 'fraction') {
      if (pinchDown) {
        const sl = this.slices.find(
          (s) => Math.hypot(this.cursorX - s.x, this.cursorY - s.y) <= s.r + 12
        );
        if (sl) {
          this.sound.playPinch();
          this.draggingSlice = sl;
        }
      } else if (state.isPinching && this.draggingSlice) {
        this.draggingSlice.x = this.cursorX;
        this.draggingSlice.y = this.cursorY;
      } else if (pinchUp && this.draggingSlice) {
        const dist = Math.hypot(
          this.cursorX - this.plateCenter.x,
          this.cursorY - this.plateCenter.y
        );
        if (dist <= this.plateCenter.r + 25) {
          this.draggingSlice.placed = true;
          this.sound.playCheckpoint(0.9);
          this.checkFractionState();
        } else {
          this.draggingSlice.placed = false;
          this.resetSliceHome(this.draggingSlice);
        }
        this.draggingSlice = null;
      }
    }
  }

  private layoutPanWeights() {
    const placed = this.weights.filter((w) => w.inRightPan);
    placed.forEach((w, idx) => {
      w.x = this.rightPanZone.x - (placed.length * 46) / 2 + idx * 48 - 18;
      w.y = this.rightPanZone.y - 36;
    });
  }

  private resetWeightHome(target: ShelfBlock) {
    const idx = this.weights.indexOf(target);
    const totalW = this.weights.length * 108;
    const startX = 640 - totalW / 2 + 12;
    target.x = startX + idx * 108;
    target.y = 575;
  }

  private resetSliceHome(target: SliceToken) {
    const idx = this.slices.indexOf(target);
    const denom = this.slices.length;
    target.x = 340 + idx * Math.min(130, 620 / denom);
    target.y = 615;
  }

  public evaluateCompare(symbol: '<' | '=' | '>') {
    const stage = this.getCurrentStage();
    if (!stage || this.stageLocked) return;
    const expected: '<' | '=' | '>' =
      stage.leftValue < stage.rightPresetValue
        ? '<'
        : stage.leftValue > stage.rightPresetValue
        ? '>'
        : '=';

    this.selectedSymbol = symbol;
    if (symbol === expected) {
      this.completeStage(`Tepat! ${stage.leftLabel} ${expected} ${stage.rightLabel ?? stage.rightPresetValue} 🎉`);
    } else {
      this.mistakes++;
      this.sound.playWrong();
      this.callbacks.onFeedbackChange({ type: 'wrong', text: 'Perhatikan arah kemiringan timbangan!' });
      this.emitStats();
    }
  }

  private checkFractionState() {
    const stage = this.getCurrentStage();
    if (!stage || this.stageLocked) return;
    const placedCount = this.slices.filter((s) => s.placed).length;
    const target = stage.fractionNumerator ?? 1;
    if (placedCount === target) {
      this.completeStage(`Lezat! Pecahan ${stage.leftLabel} siap disajikan 🍕`);
    } else if (placedCount > target) {
      this.mistakes++;
      this.sound.playWrong();
      this.callbacks.onFeedbackChange({ type: 'wrong', text: 'Kelebihan potongan! Tarik kembali ke baki.' });
      this.emitStats();
    }
  }

  private completeStage(message: string) {
    if (!this.level || this.stageLocked) return;
    this.stageLocked = true;
    this.score += 150;
    this.sound.playCorrect();
    this.callbacks.onFeedbackChange({ type: 'correct', text: message });
    this.emitStats();

    window.setTimeout(() => {
      if (!this.level) return;
      if (this.stageIndex + 1 < this.level.stages.length) {
        this.stageIndex++;
        this.setupStage();
      } else {
        this.finishLevel();
      }
    }, 650);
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
      stageIndex: this.level.stages.length,
      totalStages: this.level.stages.length,
      mistakes: this.mistakes,
      stars,
      timeElapsedSec: Math.max(1, Math.round((performance.now() - this.levelStartTime) / 1000)),
    };
    this.callbacks.onLevelComplete(finalStats);
  }

  private emitStats() {
    if (!this.level) return;
    const stars = this.mistakes === 0 ? 3 : this.mistakes <= 2 ? 2 : 1;
    this.callbacks.onStatsUpdate({
      score: this.score,
      stageIndex: this.stageIndex,
      totalStages: this.level.stages.length,
      mistakes: this.mistakes,
      stars,
      timeElapsedSec: Math.max(1, Math.round((performance.now() - this.levelStartTime) / 1000)),
    });
  }

  public start() {
    if (this.animId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      if (!this.isPaused) {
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

  private getRightPanTotal(): number {
    const stage = this.getCurrentStage();
    if (!stage) return 0;
    const added = this.weights.filter((w) => w.inRightPan).reduce((s, w) => s + w.value, 0);
    return stage.rightPresetValue + added;
  }

  private update(dt: number) {
    const stage = this.getCurrentStage();
    if (!stage) return;

    if (stage.mode === 'equation' || stage.mode === 'compare') {
      const rightVal = stage.mode === 'compare' ? stage.rightPresetValue : this.getRightPanTotal();
      const diff = rightVal - stage.leftValue;
      const targetAngle = Math.max(-0.28, Math.min(0.28, diff * 0.065));
      const stiffness = 36;
      const damping = 7;
      const acc = (targetAngle - this.beamAngle) * stiffness - this.beamVel * damping;
      this.beamVel += acc * dt;
      this.beamAngle += this.beamVel * dt;

      if (stage.mode === 'equation' && !this.stageLocked && !this.isCompleted) {
        if (rightVal === stage.leftValue) {
          this.balanceHoldTimer += dt;
          if (this.balanceHoldTimer >= 0.45) {
            this.completeStage(`Seimbang! ${stage.leftLabel} = ${rightVal} ⚖️`);
          }
        } else {
          this.balanceHoldTimer = 0;
        }
      }
    }
  }

  private render() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.drawLabBackground(ctx);
    const stage = this.getCurrentStage();
    if (stage) {
      if (stage.mode === 'fraction') {
        this.drawFractionStage(ctx, stage);
      } else {
        this.drawBalanceScale(ctx, stage);
      }
    }
    this.drawCursor(ctx);
  }

  private drawLabBackground(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#fdf8f2';
    ctx.fillRect(0, 0, 1280, 720);

    // Subtle tile grid
    ctx.strokeStyle = 'rgba(13, 148, 136, 0.08)';
    ctx.lineWidth = 2;
    for (let x = 0; x < 1280; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 540);
      ctx.stroke();
    }
    for (let y = 0; y < 540; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1280, y);
      ctx.stroke();
    }

    // Teal lab shelf at bottom
    ctx.fillStyle = '#0d9488';
    ctx.fillRect(0, 540, 1280, 180);
    ctx.fillStyle = '#115e59';
    ctx.fillRect(0, 540, 1280, 14);
  }

  private drawBalanceScale(ctx: CanvasRenderingContext2D, stage: BalanceStage) {
    const pivotX = 640;
    const pivotY = 250;
    const armLen = 250;

    // Brass pedestal stand
    ctx.fillStyle = '#b45309';
    this.roundRect(ctx, pivotX - 95, 495, 190, 32, 12);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();

    ctx.fillStyle = '#d97706';
    ctx.fillRect(pivotX - 18, pivotY, 36, 250);
    ctx.strokeRect(pivotX - 18, pivotY, 36, 250);

    // Beam endpoints
    const leftEndX = pivotX - Math.cos(this.beamAngle) * armLen;
    const leftEndY = pivotY - Math.sin(this.beamAngle) * armLen;
    const rightEndX = pivotX + Math.cos(this.beamAngle) * armLen;
    const rightEndY = pivotY + Math.sin(this.beamAngle) * armLen;

    // Rotating beam
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leftEndX, leftEndY);
    ctx.lineTo(rightEndX, rightEndY);
    ctx.stroke();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Update rightPanZone y to match pan position
    this.rightPanZone.x = rightEndX;
    this.rightPanZone.y = rightEndY + 100;

    // Left Pan & Right Pan
    const rightTotal = stage.mode === 'compare' ? stage.rightPresetValue : this.getRightPanTotal();
    const isBalanced = rightTotal === stage.leftValue;

    this.drawPan(ctx, leftEndX, leftEndY, stage.leftLabel, '#ef4444');
    this.drawPan(
      ctx,
      rightEndX,
      rightEndY,
      stage.mode === 'compare' ? (stage.rightLabel ?? String(rightTotal)) : String(rightTotal),
      isBalanced ? '#22c55e' : '#3b82f6'
    );

    // Fulcrum Badge
    ctx.fillStyle = isBalanced ? '#22c55e' : '#fef08a';
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = '900 36px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const centerBadge =
      stage.mode === 'compare'
        ? this.selectedSymbol ?? '?'
        : isBalanced
        ? '='
        : rightTotal < stage.leftValue
        ? '>'
        : '<';
    ctx.fillText(centerBadge, pivotX, pivotY + 2);

    // Draw shelf controls
    if (stage.mode === 'equation') {
      this.weights.forEach((w) => {
        if (w.inRightPan && this.draggingWeight !== w) {
          w.x = rightEndX - 42;
          w.y = rightEndY + 56;
        }
        ctx.fillStyle = w.color;
        this.roundRect(ctx, w.x, w.y, w.w, w.h, 18);
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 34px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(w.value), w.x + w.w / 2, w.y + w.h / 2);
      });
    } else if (stage.mode === 'compare') {
      this.symbols.forEach((s) => {
        ctx.fillStyle = this.selectedSymbol === s.symbol ? '#fde047' : '#ffffff';
        this.roundRect(ctx, s.x, s.y, s.w, s.h, 20);
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.font = '900 44px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(s.symbol, s.x + s.w / 2, s.y + s.h / 2);
      });
    }
  }

  private drawPan(ctx: CanvasRenderingContext2D, topX: number, topY: number, label: string, badgeColor: string) {
    const panY = topY + 125;
    // Hanging chains
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.lineTo(topX - 85, panY);
    ctx.moveTo(topX, topY);
    ctx.lineTo(topX + 85, panY);
    ctx.stroke();

    // Pan dish
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.ellipse(topX, panY + 6, 98, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();

    // Value block on pan
    ctx.fillStyle = badgeColor;
    this.roundRect(ctx, topX - 58, panY - 62, 116, 62, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, topX, panY - 30);
  }

  private drawFractionStage(ctx: CanvasRenderingContext2D, stage: BalanceStage) {
    const denom = stage.fractionDenominator ?? 4;
    const placedCount = this.slices.filter((s) => s.placed).length;
    const { x: cx, y: cy, r } = this.plateCenter;

    // Wooden plate
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#7c2d12';
    ctx.stroke();

    // Divided plate wedges
    for (let i = 0; i < denom; i++) {
      const a1 = (i * Math.PI * 2) / denom - Math.PI / 2;
      const a2 = ((i + 1) * Math.PI * 2) / denom - Math.PI / 2;
      const filled = i < placedCount;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a1, a2);
      ctx.closePath();

      ctx.fillStyle = filled
        ? stage.fractionFlavor === 'pizza'
          ? '#f59e0b'
          : '#f472b6'
        : '#fffaf0';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#7c2d12';
      ctx.stroke();
    }

    // Target badge beside plate
    ctx.fillStyle = '#ffffff';
    this.roundRect(ctx, 900, 230, 210, 150, 24);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();
    ctx.fillStyle = '#0d9488';
    ctx.font = '800 20px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TARGET PECAHAN', 1005, 266);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 54px Fredoka, sans-serif';
    ctx.fillText(stage.leftLabel, 1005, 326);

    // Unplaced slices on tray
    this.slices.forEach((s) => {
      if (s.placed && this.draggingSlice !== s) return;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.fillStyle = stage.fractionFlavor === 'pizza' ? '#f59e0b' : '#f472b6';
      ctx.beginPath();
      ctx.moveTo(0, -s.r + 6);
      ctx.lineTo(s.r * 0.85, s.r * 0.7);
      ctx.lineTo(-s.r * 0.85, s.r * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#7c2d12';
      ctx.stroke();
      ctx.restore();
    });
  }

  private drawCursor(ctx: CanvasRenderingContext2D) {
    if (!this.handState.isDetected) return;
    ctx.save();
    ctx.translate(this.cursorX, this.cursorY);
    ctx.beginPath();
    ctx.arc(0, 0, this.handState.isPinching ? 16 : 13, 0, Math.PI * 2);
    ctx.fillStyle = this.handState.isPinching ? '#f59e0b' : '#ffffff';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#0f172a';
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
