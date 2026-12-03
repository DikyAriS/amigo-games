import { Balloon, BalloonColor, HandTrackingState, Question } from '../../../types/game';
import { BalloonRenderer, BALLOON_PALETTES } from './balloonRenderer';
import { BackgroundRenderer } from './backgroundRenderer';
import { HandCursorRenderer } from './handCursorRenderer';
import { ParticleSystem } from './particleSystem';
import { SoundManager } from '../../../audio/soundManager';

export interface GameEngineCallbacks {
  onScoreChange: (score: number, streak: number) => void;
  onQuestionChange: (question: Question, index: number, total: number) => void;
  onGameOver: (finalScore: number, totalQuestions: number, correctCount: number) => void;
  onAnswerFeedback: (isCorrect: boolean, chosenText: string, correctText: string) => void;
}

export class GameEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private animId: number | null = null;
  private isRunning: boolean = false;

  private questions: Question[] = [];
  private currentQuestionIndex: number = 0;
  private score: number = 0;
  private streak: number = 0;
  private correctCount: number = 0;

  private balloons: Balloon[] = [];
  private backgroundRenderer: BackgroundRenderer;
  private particleSystem: ParticleSystem;
  private soundManager: SoundManager;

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

  private callbacks: GameEngineCallbacks;
  private isTransitioningQuestion: boolean = false;
  private transitionTimer: number | null = null;
  private lastHoveredBalloonId: string | null = null;

  constructor(callbacks: GameEngineCallbacks) {
    this.callbacks = callbacks;
    this.backgroundRenderer = new BackgroundRenderer();
    this.particleSystem = new ParticleSystem();
    this.soundManager = SoundManager.getInstance();
  }

  public setCanvas(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  public setQuestions(questions: Question[]) {
    this.questions = questions;
    this.currentQuestionIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.correctCount = 0;
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;

    if (this.questions.length > 0) {
      this.spawnBalloonsForQuestion(this.questions[this.currentQuestionIndex]);
      this.callbacks.onQuestionChange(
        this.questions[this.currentQuestionIndex],
        this.currentQuestionIndex,
        this.questions.length
      );
      this.callbacks.onScoreChange(this.score, this.streak);
    }

    const loop = (time: number) => {
      if (!this.isRunning) return;
      this.update(time);
      this.render(time);
      this.animId = requestAnimationFrame(loop);
    };

    this.animId = requestAnimationFrame(loop);
  }

  public updateHandState(state: HandTrackingState) {
    this.handState = state;
  }

  public spawnBalloonsForQuestion(question: Question) {
    if (!this.canvas) return;
    const width = this.canvas.width;
    const height = this.canvas.height;

    const availableColors: BalloonColor[] = ['red', 'purple', 'green', 'yellow', 'blue', 'orange', 'cyan', 'pink'];
    // Shuffle colors
    for (let i = availableColors.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [availableColors[i], availableColors[j]] = [availableColors[j], availableColors[i]];
    }

    // 4 balloon positions across the center area
    // Spaced horizontally: 20%, 40%, 60%, 80% with slight offsets
    const xPositions = [0.22, 0.41, 0.60, 0.79];
    // Slightly varied base heights (around 42% to 58% height)
    const yOffsets = [0.48, 0.42, 0.52, 0.44];

    this.balloons = question.options.map((optionText, index) => {
      const baseX = width * xPositions[index % xPositions.length];
      const baseY = height * yOffsets[index % yOffsets.length];
      const isCorrect = optionText === question.correctAnswer;
      const color = availableColors[index % availableColors.length];
      const baseRadius = Math.min(width, height) * 0.088; // Responsive radius ~65-80px

      return {
        id: `b_${index}_${optionText}`,
        text: optionText,
        isCorrect,
        x: baseX,
        y: baseY + 300, // Starts slightly below and floats smoothly up
        baseX,
        radius: baseRadius,
        color,
        speedY: 2.5 + Math.random() * 1.5,
        floatAngle: Math.random() * Math.PI * 2,
        floatSpeed: 0.0018 + Math.random() * 0.001,
        wobbleAmount: 12 + Math.random() * 10,
        isHovered: false,
        hoverScale: 1.0,
        isPopping: false,
        popProgress: 0,
        stringLength: baseRadius * 1.5,
        stringPoints: [],
      };
    });

    this.isTransitioningQuestion = false;
  }

  private update(timeMs: number) {
    if (!this.canvas) return;
    const width = this.canvas.width;
    const height = this.canvas.height;

    // Get current cursor in canvas pixel coordinates
    const cursorX = this.handState.smoothedCursor.x * width;
    const cursorY = this.handState.smoothedCursor.y * height;

    let currentlyHoveredId: string | null = null;

    // Update balloons
    for (let i = this.balloons.length - 1; i >= 0; i--) {
      const b = this.balloons[i];
      if (b.isPopping) continue;

      // Smooth entrance float up to target position
      const targetBaseY = height * (0.44 + (i % 2 === 0 ? -0.05 : 0.05));
      if (b.y > targetBaseY) {
        b.y -= (b.y - targetBaseY) * 0.07;
      }

      // Natural gentle floating bobbing (distinct speed and phase for each balloon)
      b.floatAngle += b.floatSpeed;
      const bobY = Math.sin(timeMs * b.floatSpeed + b.floatAngle) * b.wobbleAmount;
      const swayX = Math.cos(timeMs * b.floatSpeed * 0.8 + b.floatAngle) * (b.wobbleAmount * 0.7);
      const swingAngle = Math.sin(timeMs * b.floatSpeed + b.floatAngle) * 0.06;

      const currentX = b.baseX + swayX;
      const currentY = (b.y > targetBaseY ? b.y : targetBaseY) + bobY;

      b.x = currentX;
      b.y = currentY;
      (b as Balloon & { swingAngle?: number }).swingAngle = swingAngle;

      // Hit-test oval collision with hand cursor
      const dx = cursorX - b.x;
      const dy = cursorY - (b.y - b.radius * 0.1);
      const ovalW = b.radius * 1.05;
      const ovalH = b.radius * 1.25;
      const isInside = (dx * dx) / (ovalW * ovalW) + (dy * dy) / (ovalH * ovalH) <= 1.0;

      b.isHovered = isInside;

      if (isInside) {
        currentlyHoveredId = b.id;
        // Smoothly scale up to 1.10
        b.hoverScale += (1.10 - b.hoverScale) * 0.18;
      } else {
        // Return to 1.0
        b.hoverScale += (1.0 - b.hoverScale) * 0.15;
      }

      // Check pinch pop trigger
      // Triggers if: hand is detected, cursor is inside balloon, and either active pinch edge or holding pinch
      if (
        this.handState.isDetected &&
        isInside &&
        (this.handState.hasActivePinch || (this.handState.isPinching && this.handState.pinchStrength > 0.45))
      ) {
        this.popBalloon(b, i);
      }
    }

    // Play subtle audio tick on new hover
    if (currentlyHoveredId && currentlyHoveredId !== this.lastHoveredBalloonId) {
      this.soundManager.playHover();
    }
    this.lastHoveredBalloonId = currentlyHoveredId;

    // Update particle explosion physics
    this.particleSystem.update();
  }

  private popBalloon(balloon: Balloon, index: number) {
    if (balloon.isPopping || this.isTransitioningQuestion) return;
    balloon.isPopping = true;

    // Audio & Particle pop
    const palette = BALLOON_PALETTES[balloon.color] || BALLOON_PALETTES.red;
    this.soundManager.playPop();
    this.particleSystem.emitPop(balloon.x, balloon.y, palette.primary, 36);

    const question = this.questions[this.currentQuestionIndex];

    if (balloon.isCorrect) {
      // Correct answer!
      this.soundManager.playCorrect();
      this.score += 10 + this.streak * 2;
      this.streak += 1;
      this.correctCount += 1;

      this.callbacks.onScoreChange(this.score, this.streak);
      this.callbacks.onAnswerFeedback(true, balloon.text, question.correctAnswer);

      // Transition to next question after rewarding pause
      this.isTransitioningQuestion = true;
      if (this.transitionTimer) clearTimeout(this.transitionTimer);

      this.transitionTimer = window.setTimeout(() => {
        this.advanceToNextQuestion();
      }, 1000);
    } else {
      // Incorrect answer!
      this.soundManager.playWrong();
      this.streak = 0;
      this.callbacks.onScoreChange(this.score, this.streak);
      this.callbacks.onAnswerFeedback(false, balloon.text, question.correctAnswer);

      // Remove only this wrong balloon so child can still choose correct answer
      this.balloons.splice(index, 1);
    }
  }

  private advanceToNextQuestion() {
    this.currentQuestionIndex++;
    if (this.currentQuestionIndex >= this.questions.length) {
      // Game Over / Victory!
      this.callbacks.onGameOver(this.score, this.questions.length, this.correctCount);
    } else {
      const nextQ = this.questions[this.currentQuestionIndex];
      this.spawnBalloonsForQuestion(nextQ);
      this.callbacks.onQuestionChange(nextQ, this.currentQuestionIndex, this.questions.length);
    }
  }

  private render(timeMs: number) {
    if (!this.canvas || !this.ctx) return;
    const width = this.canvas.width;
    const height = this.canvas.height;

    // Clear canvas
    this.ctx.clearRect(0, 0, width, height);

    // 1. Render scenic winter cartoon background (sky, mountains, hills, trees, snowman)
    this.backgroundRenderer.render(this.ctx, width, height, timeMs);

    // 2. Render all floating balloons
    for (const balloon of this.balloons) {
      BalloonRenderer.drawBalloon(this.ctx, balloon, timeMs);
    }

    // 3. Render pop particle explosions
    this.particleSystem.render(this.ctx);

    // 4. Render hand cursor (classic white cartoon glove matching image.png)
    if (this.handState.isDetected) {
      const cursorX = this.handState.smoothedCursor.x * width;
      const cursorY = this.handState.smoothedCursor.y * height;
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

  public resize(width: number, height: number) {
    if (!this.canvas) return;
    this.canvas.width = width;
    this.canvas.height = height;
  }

  public stop() {
    this.isRunning = false;
    if (this.animId !== null) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    if (this.transitionTimer) {
      clearTimeout(this.transitionTimer);
      this.transitionTimer = null;
    }
  }

  public reset(questions: Question[]) {
    this.stop();
    this.particleSystem.clear();
    this.setQuestions(questions);
    this.start();
  }
}
