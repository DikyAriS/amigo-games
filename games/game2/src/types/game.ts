export type AppView = 'hub' | 'sort_master' | 'pop_learn';

export type GameMode = 'math_mixed' | 'math_addition' | 'math_subtraction' | 'letters';

export type GameScreen = 'start' | 'camera_setup' | 'playing' | 'paused' | 'result';

export interface Question {
  id: string;
  prompt: string;         // e.g. "2 + 3 = ?" or "TOUCH LETTER 'B'"
  shortPrompt: string;    // e.g. "2 + 3" or "Letter 'B'"
  badgeText: string;      // What displays in top-left badge, e.g. "?" or "B"
  speechText?: string;    // Text for speech synthesis / audio reading
  correctAnswer: string;  // e.g. "5" or "B"
  options: string[];      // 4 choices e.g. ["3", "5", "7", "8"]
  mode: GameMode;
}

export type BalloonColor = 'red' | 'purple' | 'green' | 'yellow' | 'blue' | 'orange' | 'cyan' | 'pink';

export interface BalloonVisualConfig {
  name: BalloonColor;
  primary: string;
  light: string;
  dark: string;
  shadow: string;
  glow: string;
}

export interface Balloon {
  id: string;
  text: string;
  isCorrect: boolean;
  x: number;
  y: number;
  baseX: number;
  radius: number;
  color: BalloonColor;
  speedY: number;
  floatAngle: number;
  floatSpeed: number;
  wobbleAmount: number;
  swingAngle?: number;
  isHovered: boolean;
  hoverScale: number;
  isPopping: boolean;
  popProgress: number; // 0 to 1
  stringLength: number;
  stringPoints: Array<{ x: number; y: number }>;
}

export interface HandTrackingState {
  isDetected: boolean;
  cursor: { x: number; y: number }; // normalized 0..1 (mirrored)
  smoothedCursor: { x: number; y: number };
  isPinching: boolean;
  pinchDistance: number;
  pinchThreshold: number;
  pinchStrength: number; // 0 to 1
  hasActivePinch: boolean; // edge-triggered pinch
  landmarks: Array<{ x: number; y: number; z: number }> | null;
  handSize: number;
  source: 'webcam' | 'mouse';
  nearCameraEdge?: boolean;
  rawAnchor?: { x: number; y: number };
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  rotation: number;
  vRot: number;
  type: 'rubber' | 'star' | 'circle' | 'spark' | 'smoke' | 'heart' | 'leaf' | 'confetti';
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  cameraMirrored: boolean;
  pinchSensitivity: number; // 0.8 to 1.3 multiplier
  showCameraPiP: boolean;
  showLandmarks: boolean;
}
