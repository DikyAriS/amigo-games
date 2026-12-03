import {
  FishEntity,
  GameSettings,
  GameStats,
  HandTrackingState,
  Slot,
  StepLevel,
} from '../types/game';
import { FishRenderer } from './fishRenderer';
import { UnderwaterRenderer } from './underwaterRenderer';
import { ParticleSystem } from './particleSystem';
import { HandCursorRenderer } from './handCursorRenderer';
import { SoundManager } from '../audio/soundManager';

export interface EngineCallbacks {
  onScoreUpdate?: (stats: GameStats) => void;
  onLevelComplete?: (stats: GameStats) => void;
  onCorrectDrop?: (slotIndex: number, label: string) => void;
  onWrongDrop?: (slotIndex: number, expectedLabel: string) => void;
}

export class StepHeroEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;

  // Renderers & subsystems
  private underwaterRenderer: UnderwaterRenderer;
  private particleSystem: ParticleSystem;
  private soundManager: SoundManager;

  // Game state
  private currentLevel: StepLevel | null = null;
  private slots: Slot[] = [];
  private fishList: FishEntity[] = [];
  private grabbedFish: FishEntity | null = null;

  // Stats
  private stats: GameStats = {
    score: 0,
    correctCount: 0,
    totalSlots: 4,
    mistakes: 0,
    streak: 0,
    timeElapsedSec: 0,
    accuracy: 100,
  };

  // Loop & timing
  private isRunning: boolean = false;
  private animFrameId: number | null = null;
  private lastTime: number = 0;
  private handState: HandTrackingState | null = null;
  private settings: GameSettings = {
    soundEnabled: true,
    musicEnabled: true,
    soundVolume: 0.8,
    musicVolume: 0.3,
    cameraMirrored: true,
    pinchSensitivity: 1.0,
    showCameraPiP: true,
    showLandmarks: false,
  };

  // Prev pinch tracker for edge-detection
  private prevPinch: boolean = false;

  constructor(
    canvas: HTMLCanvasElement,
    callbacks: EngineCallbacks = {}
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not get 2D canvas context');
    this.ctx = context;
    this.callbacks = callbacks;

    this.underwaterRenderer = new UnderwaterRenderer();
    this.particleSystem = new ParticleSystem();
    this.soundManager = SoundManager.getInstance();
  }

  public setSettings(settings: Partial<GameSettings>) {
    this.settings = { ...this.settings, ...settings };
  }

  public loadLevel(level: StepLevel) {
    this.currentLevel = level;
    this.particleSystem.clear();
    this.grabbedFish = null;

    const itemCount = level.items.length;
    this.stats = {
      score: this.stats.score, // keep accumulated score or reset per session
      correctCount: 0,
      totalSlots: itemCount,
      mistakes: 0,
      streak: this.stats.streak,
      timeElapsedSec: 0,
      accuracy: 100,
    };

    // Calculate layout for slots and fish
    // Slot width and spacing
    const slotWidth = Math.min(0.2, 0.78 / itemCount);
    const slotHeight = 0.22;
    const slotY = 0.38; // Top row Y position (from image.png)

    // Center the group of slots horizontally
    const totalSlotSpan = (itemCount - 1) * (slotWidth * 1.25);
    const startX = 0.5 - totalSlotSpan / 2;

    this.slots = [];
    for (let i = 0; i < itemCount; i++) {
      const cx = startX + i * (slotWidth * 1.25);
      this.slots.push({
        index: i,
        x: cx,
        y: slotY,
        width: slotWidth,
        height: slotHeight,
        isFilled: false,
        placedItemId: null,
        isHovered: false,
        shakeTimer: 0,
        celebrateTimer: 0,
      });
    }

    // Set up Draggable Purple Fish in Bottom Row (Sand Seabed)
    const bottomY = 0.73; // Bottom row Y position (from image.png)
    const fishWidth = slotWidth;
    const fishHeight = slotHeight;

    this.fishList = [];
    for (let posIdx = 0; posIdx < itemCount; posIdx++) {
      // Get item based on scrambled order
      const itemIdx = level.scrambledOrder[posIdx] ?? posIdx;
      const item = level.items[itemIdx];
      const cx = startX + posIdx * (fishWidth * 1.25);

      this.fishList.push({
        id: item.id,
        item,
        x: cx,
        y: bottomY,
        homeX: cx,
        homeY: bottomY,
        targetX: cx,
        targetY: bottomY,
        width: fishWidth,
        height: fishHeight,
        isGrabbed: false,
        isHovered: false,
        isLocked: false,
        lockedSlotIndex: null,
        scale: 1.0,
        rotation: 0,
        swimOffset: posIdx * 1.2,
        swimSpeed: 1.0,
        dragOffsetX: 0,
        dragOffsetY: 0,
        isReturning: false,
      });
    }

    this.notifyScore();
  }

  public updateHandState(state: HandTrackingState) {
    this.handState = state;
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();

    const loop = (currentTime: number) => {
      if (!this.isRunning) return;
      const dt = Math.min((currentTime - this.lastTime) / 1000, 0.1);
      this.lastTime = currentTime;

      this.update(dt);
      this.render(currentTime);

      this.animFrameId = requestAnimationFrame(loop);
    };

    this.animFrameId = requestAnimationFrame(loop);
  }

  public pause() {
    this.isRunning = false;
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  public resume() {
    if (!this.isRunning) {
      this.start();
    }
  }

  public destroy() {
    this.pause();
    this.particleSystem.clear();
  }

  private update(dt: number) {
    if (!this.currentLevel) return;

    this.stats.timeElapsedSec += dt;
    this.underwaterRenderer.update(dt);
    this.particleSystem.update(dt);

    // Update slots timers
    for (const slot of this.slots) {
      if (slot.shakeTimer > 0) slot.shakeTimer = Math.max(0, slot.shakeTimer - dt);
      if (slot.celebrateTimer > 0) slot.celebrateTimer = Math.max(0, slot.celebrateTimer - dt);
      slot.isHovered = false;
    }

    // Process Hand / Mouse interaction
    this.handleInteraction();

    // Update fish animation & physics
    for (const fish of this.fishList) {
      if (fish.isLocked && fish.lockedSlotIndex !== null) {
        // Locked in slot: follow slot coordinate
        const slot = this.slots[fish.lockedSlotIndex];
        if (slot) {
          fish.x = slot.x;
          fish.y = slot.y;
          fish.scale = 1.0;
        }
      } else if (fish.isGrabbed && this.handState) {
        // Being dragged by cursor
        const targetX = this.handState.smoothedCursor.x + fish.dragOffsetX;
        const targetY = this.handState.smoothedCursor.y + fish.dragOffsetY;
        fish.x += (targetX - fish.x) * 0.45;
        fish.y += (targetY - fish.y) * 0.45;
        fish.scale = 1.12;
      } else if (fish.isReturning) {
        // Returning back to home position on sand
        const dx = fish.homeX - fish.x;
        const dy = fish.homeY - fish.y;
        fish.x += dx * 0.22;
        fish.y += dy * 0.22;
        fish.scale += (1.0 - fish.scale) * 0.2;

        if (Math.hypot(dx, dy) < 0.005) {
          fish.x = fish.homeX;
          fish.y = fish.homeY;
          fish.scale = 1.0;
          fish.isReturning = false;
        }
      } else {
        // Idle at home
        fish.scale += (1.0 - fish.scale) * 0.15;
      }
    }
  }

  private handleInteraction() {
    if (!this.handState || !this.handState.isDetected) {
      if (this.grabbedFish) {
        this.grabbedFish.isGrabbed = false;
        this.grabbedFish.isReturning = true;
        this.grabbedFish = null;
      }
      this.prevPinch = false;
      return;
    }

    const cursor = this.handState.smoothedCursor;
    const isPinching = this.handState.isPinching;
    const isPinchStarted = !this.prevPinch && isPinching;
    const isPinchReleased = this.prevPinch && !isPinching;
    this.prevPinch = isPinching;

    // 1. Check Hover on Draggable Fish
    let hoveredFish: FishEntity | null = null;
    if (!this.grabbedFish) {
      for (const fish of this.fishList) {
        if (fish.isLocked) {
          fish.isHovered = false;
          continue;
        }

        const hitRadius = fish.width * 0.55;
        const dist = Math.hypot(cursor.x - fish.x, cursor.y - fish.y);
        if (dist < hitRadius) {
          fish.isHovered = true;
          hoveredFish = fish;
        } else {
          fish.isHovered = false;
        }
      }
    }

    // 2. Grab Fish on Pinch Start
    if (isPinchStarted && hoveredFish && !this.grabbedFish) {
      this.grabbedFish = hoveredFish;
      this.grabbedFish.isGrabbed = true;
      this.grabbedFish.isReturning = false;
      this.grabbedFish.dragOffsetX = this.grabbedFish.x - cursor.x;
      this.grabbedFish.dragOffsetY = this.grabbedFish.y - cursor.y;

      this.soundManager.playPickup();
      this.particleSystem.emitWaterBurst(
        this.grabbedFish.x * this.canvas.width,
        this.grabbedFish.y * this.canvas.height,
        14
      );

      // If item has speech text, speak it
      if (this.grabbedFish.item.speechText) {
        this.soundManager.speakInstruction(this.grabbedFish.item.speechText);
      }
    }

    // 3. Highlight Slot when Hovering with Grabbed Fish
    if (this.grabbedFish) {
      for (const slot of this.slots) {
        if (slot.isFilled) continue;
        const dist = Math.hypot(cursor.x - slot.x, cursor.y - slot.y);
        if (dist < slot.width * 0.65) {
          slot.isHovered = true;
        }
      }
    }

    // 4. Drop Fish on Pinch Release
    if (isPinchReleased && this.grabbedFish) {
      const fish = this.grabbedFish;
      let targetSlot: Slot | null = null;
      let minDistance = 999;

      for (const slot of this.slots) {
        if (slot.isFilled) continue;
        const dist = Math.hypot(cursor.x - slot.x, cursor.y - slot.y);
        if (dist < slot.width * 0.75 && dist < minDistance) {
          minDistance = dist;
          targetSlot = slot;
        }
      }

      if (targetSlot) {
        // Validate whether fish matches this slot index!
        const isCorrect = fish.item.correctIndex === targetSlot.index;

        if (isCorrect) {
          // CORRECT PLACEMENT!
          targetSlot.isFilled = true;
          targetSlot.placedItemId = fish.id;
          targetSlot.celebrateTimer = 0.6;

          fish.isLocked = true;
          fish.isGrabbed = false;
          fish.lockedSlotIndex = targetSlot.index;
          fish.x = targetSlot.x;
          fish.y = targetSlot.y;

          this.stats.correctCount++;
          this.stats.streak++;
          this.stats.score += 100 + this.stats.streak * 20;

          this.soundManager.playSnap();
          this.soundManager.playCorrect();

          const slotPxX = targetSlot.x * this.canvas.width;
          const slotPxY = targetSlot.y * this.canvas.height;
          this.particleSystem.emitSuccessStars(slotPxX, slotPxY, 20);
          this.particleSystem.emitWaterBurst(slotPxX, slotPxY, 16);

          if (this.callbacks.onCorrectDrop) {
            this.callbacks.onCorrectDrop(targetSlot.index, fish.item.label);
          }

          // Check if all slots in level are filled
          if (this.stats.correctCount >= this.slots.length) {
            this.handleLevelCompleted();
          }
        } else {
          // WRONG PLACEMENT!
          targetSlot.shakeTimer = 0.4;
          fish.isGrabbed = false;
          fish.isReturning = true;

          this.stats.mistakes++;
          this.stats.streak = 0;

          this.soundManager.playWrong();

          if (this.callbacks.onWrongDrop) {
            const expectedItem = this.currentLevel?.items.find(
              (it) => it.correctIndex === targetSlot!.index
            );
            this.callbacks.onWrongDrop(
              targetSlot.index,
              expectedItem ? expectedItem.label : '?'
            );
          }
        }
      } else {
        // Dropped into empty water: return smoothly to home position
        fish.isGrabbed = false;
        fish.isReturning = true;
        this.soundManager.playDrop();
      }

      this.grabbedFish = null;
      this.calculateAccuracy();
      this.notifyScore();
    }
  }

  private handleLevelCompleted() {
    this.soundManager.playLevelComplete();

    // Burst celebration particles from all slots
    for (const slot of this.slots) {
      const sx = slot.x * this.canvas.width;
      const sy = slot.y * this.canvas.height;
      this.particleSystem.emitSuccessStars(sx, sy, 25);
    }

    if (this.callbacks.onLevelComplete) {
      this.callbacks.onLevelComplete(this.stats);
    }
  }

  private calculateAccuracy() {
    const totalAttempts = this.stats.correctCount + this.stats.mistakes;
    if (totalAttempts > 0) {
      this.stats.accuracy = Math.round((this.stats.correctCount / totalAttempts) * 100);
    } else {
      this.stats.accuracy = 100;
    }
  }

  private notifyScore() {
    if (this.callbacks.onScoreUpdate) {
      this.callbacks.onScoreUpdate({ ...this.stats });
    }
  }

  private render(timeMs: number) {
    const w = this.canvas.width;
    const h = this.canvas.height;

    // 1. Underwater Environment
    this.underwaterRenderer.render(this.ctx, w, h, timeMs);

    // 2. White Fish Target Slots (Top Row)
    for (const slot of this.slots) {
      FishRenderer.drawSlot(this.ctx, slot, w, h, timeMs);
    }

    // 3. Draggable Fish (Bottom Row & Locked Slots)
    // Draw ungrabbed fish first, then grabbed fish on top
    for (const fish of this.fishList) {
      if (!fish.isGrabbed) {
        FishRenderer.drawFish(this.ctx, fish, w, h, timeMs);
      }
    }
    if (this.grabbedFish) {
      FishRenderer.drawFish(this.ctx, this.grabbedFish, w, h, timeMs);
    }

    // 4. Sparkles and Bubbles Particles
    this.particleSystem.render(this.ctx);

    // 5. Cartoon Hand Cursor (White Glove)
    if (this.handState && this.handState.isDetected) {
      const cursorX = this.handState.smoothedCursor.x * w;
      const cursorY = this.handState.smoothedCursor.y * h;
      HandCursorRenderer.drawCartoonHandCursor(
        this.ctx,
        cursorX,
        cursorY,
        this.handState.isPinching,
        this.handState.pinchStrength,
        timeMs
      );
    }
  }
}
