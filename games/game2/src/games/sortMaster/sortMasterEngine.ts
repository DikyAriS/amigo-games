import { AcademicLevel, RuntimeCategory, RuntimeItem, SortMasterStats } from '../../types/sortMaster';
import { HandTrackingState } from '../../types/game';
import { SortMasterRenderer } from './sortMasterRenderer';
import { HandCursorRenderer } from '../../game/handCursorRenderer';
import { ParticleSystem } from '../../game/particleSystem';
import { SoundManager } from '../../audio/soundManager';

export interface SortMasterEngineCallbacks {
  onStatsChange: (stats: SortMasterStats) => void;
  onItemCompleted: (item: RuntimeItem, isCorrect: boolean, feedbackText: string) => void;
  onLevelComplete: (stats: SortMasterStats) => void;
  onGameOver: (stats: SortMasterStats) => void;
}

export class SortMasterEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private animId: number | null = null;
  private isRunning: boolean = false;
  private isPaused: boolean = false;

  private level: AcademicLevel | null = null;
  private categories: RuntimeCategory[] = [];
  private itemQueue: RuntimeItem[] = [];
  private currentItemIndex: number = 0;
  private activeItem: RuntimeItem | null = null;

  private stats: SortMasterStats = {
    score: 0,
    lives: 3,
    maxLives: 3,
    totalCorrect: 0,
    totalErrors: 0,
    streak: 0,
    levelId: 'shapes',
    levelName: 'Bangun Datar',
    elapsedSeconds: 0,
    accuracy: 100,
  };

  private handState: HandTrackingState = {
    isDetected: false,
    cursor: { x: 0.5, y: 0.5 },
    smoothedCursor: { x: 0.5, y: 0.5 },
    isPinching: false,
    pinchDistance: 1.0,
    pinchThreshold: 0.4,
    pinchStrength: 0,
    hasActivePinch: false,
    landmarks: null,
    handSize: 0.2,
    source: 'webcam',
  };

  private particleSystem: ParticleSystem;
  private soundManager: SoundManager;
  private callbacks: SortMasterEngineCallbacks;

  private lastTimeMs: number = 0;
  private nextItemTimer: number | null = null;
  private feedbackText: string | null = null;
  private feedbackType: 'correct' | 'wrong' | null = null;
  private feedbackTimer: number | null = null;

  constructor(callbacks: SortMasterEngineCallbacks) {
    this.callbacks = callbacks;
    this.particleSystem = new ParticleSystem();
    this.soundManager = SoundManager.getInstance();
  }

  public setCanvas(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  public loadLevel(level: AcademicLevel) {
    this.level = level;
    this.stats = {
      score: 0,
      lives: 3,
      maxLives: 3,
      totalCorrect: 0,
      totalErrors: 0,
      streak: 0,
      levelId: level.id,
      levelName: level.name,
      elapsedSeconds: 0,
      accuracy: 100,
    };

    this.currentItemIndex = 0;
    this.setupCategoriesAndItems();
    this.callbacks.onStatsChange(this.getStats());
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.isPaused = false;
    this.lastTimeMs = performance.now();

    this.loop = this.loop.bind(this);
    this.animId = requestAnimationFrame(this.loop);
  }

  public pause() {
    this.isPaused = true;
  }

  public resume() {
    this.isPaused = false;
    this.lastTimeMs = performance.now();
  }

  public stop() {
    this.isRunning = false;
    if (this.animId !== null) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    if (this.nextItemTimer !== null) {
      clearTimeout(this.nextItemTimer);
      this.nextItemTimer = null;
    }
    if (this.feedbackTimer !== null) {
      clearTimeout(this.feedbackTimer);
      this.feedbackTimer = null;
    }
  }

  public updateHandState(state: HandTrackingState) {
    this.handState = state;
  }

  public getStats(): SortMasterStats {
    const totalAttempts = this.stats.totalCorrect + this.stats.totalErrors;
    const accuracy = totalAttempts > 0 ? Math.round((this.stats.totalCorrect / totalAttempts) * 100) : 100;
    return {
      ...this.stats,
      accuracy,
    };
  }

  // Setup Category boxes and items based on level layout
  public setupCategoriesAndItems() {
    if (!this.level || !this.canvas) return;

    const width = this.canvas.width;
    const height = this.canvas.height;

    // 1. Setup Categories
    this.categories = this.level.categories.map((cfg) => {
      let x = 0;
      let y = 0;
      let w = 240;
      let h = 80;

      if (this.level?.layoutType === 'four_corners') {
        if (cfg.position === 'top_left') {
          x = 28;
          y = 75;
        } else if (cfg.position === 'top_right') {
          x = width - w - 28;
          y = 75;
        } else if (cfg.position === 'bottom_left') {
          x = 28;
          y = height - h - 45;
        } else if (cfg.position === 'bottom_right') {
          x = width - w - 28;
          y = height - h - 45;
        }
      } else {
        // Two sides (Left vs Right)
        w = 260;
        h = 90;
        if (cfg.position === 'left') {
          x = 36;
          y = height * 0.44 - h / 2;
        } else {
          x = width - w - 36;
          y = height * 0.44 - h / 2;
        }
      }

      return {
        config: cfg,
        bounds: { x, y, width: w, height: h },
        mouthTarget: { x: x + w / 2, y: y + h / 2 },
        expression: 'idle' as const,
        mouthOpenAmount: 0.1,
        chewTimer: 0,
        shakeOffset: 0,
        isHovered: false,
        receivedCount: 0,
      };
    });

    // 2. Setup Items Queue
    const homeX = width * 0.5;
    const homeY = height * 0.52;

    this.itemQueue = this.level.items.map((it) => ({
      data: it,
      x: homeX,
      y: homeY,
      homeX,
      homeY,
      targetX: homeX,
      targetY: homeY,
      vx: 0,
      vy: 0,
      width: 130,
      height: 130,
      isGrabbed: false,
      isHovered: false,
      isEaten: false,
      isReturningHome: false,
      scale: 1.0,
      rotation: 0,
      dragOffsetX: 0,
      dragOffsetY: 0,
      status: 'queue' as const,
      eatenProgress: 0,
      eatenTargetMouth: null,
    }));

    if (this.itemQueue.length > 0) {
      this.activeItem = this.itemQueue[0];
      this.activeItem.status = 'active';
    }
  }

  // Handle Resize
  public resize(width: number, height: number) {
    if (!this.canvas) return;
    this.canvas.width = width;
    this.canvas.height = height;
    this.setupCategoriesAndItems();
  }

  // Speak Category by Position or ID
  public speakCategory(catId: string) {
    const cat = this.categories.find((c) => c.config.id === catId);
    if (cat) {
      this.soundManager.speak(cat.config.speechText);
    }
  }

  public speakCurrentInstruction() {
    if (this.level) {
      this.soundManager.speak(this.level.instruction);
    }
  }

  private loop(nowMs: number) {
    if (!this.isRunning) return;

    const dt = Math.min(0.1, (nowMs - this.lastTimeMs) / 1000);
    this.lastTimeMs = nowMs;

    if (!this.isPaused) {
      this.update(dt, nowMs);
    }

    this.render(nowMs);

    this.animId = requestAnimationFrame(this.loop);
  }

  private update(dt: number, _timeMs: number) {
    if (!this.canvas) return;
    const width = this.canvas.width;
    const height = this.canvas.height;

    // Track elapsed time
    this.stats.elapsedSeconds += dt;

    // Map cursor to canvas pixel coordinates
    const cursorPxX = this.handState.smoothedCursor.x * width;
    const cursorPxY = this.handState.smoothedCursor.y * height;
    const isPinching = this.handState.isPinching;

    // Update categories (chew animations, shake effect)
    for (const cat of this.categories) {
      if (cat.chewTimer > 0) {
        cat.chewTimer -= dt;
        if (cat.chewTimer <= 0) {
          cat.chewTimer = 0;
          cat.expression = 'idle';
        }
      }

      if (cat.shakeOffset !== 0) {
        // Damped harmonic shake
        cat.shakeOffset *= -0.8;
        if (Math.abs(cat.shakeOffset) < 0.5) {
          cat.shakeOffset = 0;
          cat.expression = 'idle';
        }
      }
    }

    // Active item logic
    if (this.activeItem && this.activeItem.status === 'active') {
      const item = this.activeItem;

      if (!item.isGrabbed && !item.isReturningHome) {
        // Check hover
        const distToCursor = Math.hypot(cursorPxX - item.x, cursorPxY - item.y);
        const wasHovered = item.isHovered;
        item.isHovered = distToCursor < 75;

        if (!wasHovered && item.isHovered) {
          this.soundManager.playHover();
        }

        // Pick up trigger (pinch while hovering)
        if (item.isHovered && isPinching) {
          item.isGrabbed = true;
          item.dragOffsetX = item.x - cursorPxX;
          item.dragOffsetY = item.y - cursorPxY;
          this.soundManager.playPickup();
          // Voice reading the item
          if (item.data.speechText) {
            this.soundManager.speak(item.data.speechText);
          }
        }
      } else if (item.isGrabbed) {
        // Currently dragged by hand
        const targetX = cursorPxX + item.dragOffsetX;
        const targetY = cursorPxY + item.dragOffsetY;

        // Smooth follow
        item.x += (targetX - item.x) * 0.35;
        item.y += (targetY - item.y) * 0.35;

        // Slight scale up while holding
        item.scale += (1.14 - item.scale) * 0.2;

        // Check hover over category targets
        let hoveredCat: RuntimeCategory | null = null;
        for (const cat of this.categories) {
          const inBounds = this.isPointInDropZone(item.x, item.y, cat);
          cat.isHovered = inBounds;
          if (inBounds) {
            hoveredCat = cat;
            cat.mouthOpenAmount += (1.0 - cat.mouthOpenAmount) * 0.3;
          } else {
            cat.mouthOpenAmount += (0.15 - cat.mouthOpenAmount) * 0.15;
          }
        }

        // Drop trigger (pinch released)
        if (!isPinching) {
          item.isGrabbed = false;
          this.handleDrop(item, hoveredCat);
        }
      } else if (item.isReturningHome) {
        // Animate returning to center
        item.x += (item.homeX - item.x) * 0.2;
        item.y += (item.homeY - item.y) * 0.2;
        item.scale += (1.0 - item.scale) * 0.2;

        if (Math.hypot(item.homeX - item.x, item.homeY - item.y) < 2) {
          item.x = item.homeX;
          item.y = item.homeY;
          item.scale = 1.0;
          item.isReturningHome = false;
        }
      }
    }

    // Eaten items animation (glide into mouth & shrink)
    for (const item of this.itemQueue) {
      if (item.status === 'eaten' && item.eatenProgress < 1.0) {
        item.eatenProgress = Math.min(1.0, item.eatenProgress + dt * 2.8);
        if (item.eatenTargetMouth) {
          item.x += (item.eatenTargetMouth.x - item.x) * 0.25;
          item.y += (item.eatenTargetMouth.y - item.y) * 0.25;
        }
      }
    }

    // Particle system update
    this.particleSystem.update(dt);
  }

  // Check if item or cursor falls within category drop zone
  private isPointInDropZone(px: number, py: number, cat: RuntimeCategory): boolean {
    const b = cat.bounds;
    // Generous bounding box for comfortable children gameplay
    const paddingX = 40;
    const paddingY = 35;
    return (
      px >= b.x - paddingX &&
      px <= b.x + b.width + paddingX &&
      py >= b.y - paddingY &&
      py <= b.y + b.height + paddingY
    );
  }

  // Handle Drop Action
  private handleDrop(item: RuntimeItem, targetCat: RuntimeCategory | null) {
    if (!targetCat) {
      // Dropped in open space -> return home softly
      this.soundManager.playDrop();
      item.isReturningHome = true;
      return;
    }

    // Validate category
    const isCorrect = item.data.categoryId === targetCat.config.id;

    if (isCorrect) {
      // 1. Success!
      this.soundManager.playChomp();
      this.soundManager.playCorrect();

      targetCat.expression = 'chomping';
      targetCat.chewTimer = 0.9;
      targetCat.receivedCount += 1;

      item.status = 'eaten';
      item.eatenTargetMouth = { ...targetCat.mouthTarget };

      // Particles
      this.particleSystem.emitSuccessBurst(targetCat.mouthTarget.x, targetCat.mouthTarget.y, 28);
      this.particleSystem.emitChewCrumb(targetCat.mouthTarget.x, targetCat.mouthTarget.y, '#38d9a9', 8);

      // Score & Stats
      this.stats.score += 100;
      this.stats.streak += 1;
      this.stats.totalCorrect += 1;

      this.showFeedback('Hebat! Jawabanmu Benar! ⭐', 'correct');
      this.callbacks.onStatsChange(this.getStats());
      this.callbacks.onItemCompleted(item, true, 'Benar');

      // Spawn next item
      this.nextItemTimer = window.setTimeout(() => {
        this.advanceToNextItem();
      }, 700);
    } else {
      // 2. Wrong category -> friendly encouraging feedback
      this.soundManager.playWrong();

      targetCat.expression = 'reject_shake';
      targetCat.shakeOffset = 18;

      item.isReturningHome = true;

      this.stats.streak = 0;
      this.stats.totalErrors += 1;
      if (this.stats.lives > 1) {
        this.stats.lives -= 1;
      }

      this.showFeedback('Coba lagi ya, masukkan ke kategori yang tepat! 😊', 'wrong');
      this.callbacks.onStatsChange(this.getStats());
      this.callbacks.onItemCompleted(item, false, 'Salah');
    }
  }

  // Advance to next item or trigger level completion
  private advanceToNextItem() {
    this.currentItemIndex += 1;

    if (this.currentItemIndex < this.itemQueue.length) {
      this.activeItem = this.itemQueue[this.currentItemIndex];
      this.activeItem.status = 'active';
      this.activeItem.x = this.activeItem.homeX;
      this.activeItem.y = this.activeItem.homeY;
      this.callbacks.onStatsChange(this.getStats());
    } else {
      // All items completed!
      this.activeItem = null;
      this.soundManager.playCorrect();
      this.callbacks.onLevelComplete(this.getStats());
    }
  }

  private showFeedback(text: string, type: 'correct' | 'wrong') {
    this.feedbackText = text;
    this.feedbackType = type;

    if (this.feedbackTimer !== null) {
      clearTimeout(this.feedbackTimer);
    }
    this.feedbackTimer = window.setTimeout(() => {
      this.feedbackText = null;
      this.feedbackType = null;
    }, 1800);
  }

  // Render Frame
  private render(timeMs: number) {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const width = this.canvas.width;
    const height = this.canvas.height;

    ctx.clearRect(0, 0, width, height);

    // 1. Background (hills, foliage, brand pill)
    SortMasterRenderer.renderBackground(ctx, width, height, timeMs);

    // 2. Categories & Blue Creatures
    const cursorPxX = this.handState.smoothedCursor.x * width;
    const cursorPxY = this.handState.smoothedCursor.y * height;

    for (const cat of this.categories) {
      SortMasterRenderer.renderCategory(ctx, cat, cursorPxX, cursorPxY, timeMs);
    }

    // 3. Eaten items transitioning to creature mouth
    for (const item of this.itemQueue) {
      if (item.status === 'eaten') {
        SortMasterRenderer.renderItem(ctx, item, timeMs);
      }
    }

    // 4. Center Active Item
    if (this.activeItem && this.activeItem.status === 'active') {
      SortMasterRenderer.renderItem(ctx, this.activeItem, timeMs);
    }

    // 5. Particles
    this.particleSystem.render(ctx);

    // 6. Top Header UI (Hearts, Score, Prompt)
    if (this.level) {
      SortMasterRenderer.renderTopUI(
        ctx,
        width,
        this.level.instruction,
        this.stats.lives,
        this.stats.maxLives,
        this.stats.score,
        this.currentItemIndex,
        this.itemQueue.length
      );
    }

    // 7. Floating Feedback Toast
    if (this.feedbackText && this.feedbackType) {
      this.renderFeedbackToast(ctx, width, this.feedbackText, this.feedbackType);
    }

    // 8. Hand Cursor
    if (this.handState.isDetected) {
      HandCursorRenderer.drawCartoonHandCursor(
        ctx,
        cursorPxX,
        cursorPxY,
        this.handState.isPinching,
        this.handState.pinchStrength,
        timeMs
      );
    }
  }

  // Draw friendly cartoon floating feedback banner
  private renderFeedbackToast(
    ctx: CanvasRenderingContext2D,
    width: number,
    text: string,
    type: 'correct' | 'wrong'
  ) {
    ctx.save();
    const toastW = 380;
    const toastH = 46;
    const toastX = (width - toastW) / 2;
    const toastY = 82;

    ctx.fillStyle = type === 'correct' ? '#40c057' : '#ffa94d';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;

    ctx.beginPath();
    ctx.roundRect(toastX, toastY, toastW, toastH, 23);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 16px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, toastX + toastW / 2, toastY + toastH / 2);

    ctx.restore();
  }
}
