export type GameScreen = 'start' | 'level_select' | 'camera_setup' | 'playing' | 'paused' | 'result';

export type AgimoGameId = 'pop_learn' | 'sort_master' | 'step_hero';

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

export type VisualType = 'letter' | 'number' | 'word_part' | 'lifecycle' | 'pattern';

export type SvgIconType =
  | 'egg'
  | 'caterpillar'
  | 'chrysalis'
  | 'butterfly'
  | 'red_circle'
  | 'blue_circle'
  | 'yellow_triangle'
  | 'green_square'
  | 'purple_star';

export interface StepItem {
  id: string;
  label: string;
  subLabel?: string;
  correctIndex: number; // 0-based target slot index
  type: VisualType;
  color?: string; // fish body color (default purple #9b48af)
  finColor?: string; // dorsal fin color
  svgIcon?: SvgIconType;
  speechText?: string;
}

export interface StepLevel {
  id: string;
  category: 'numbers' | 'alphabet' | 'words' | 'lifecycle' | 'patterns';
  categoryLabel: string;
  title: string;
  subtitle: string;
  instruction: string;
  speechInstruction: string;
  items: StepItem[];
  scrambledOrder: number[]; // order to display on bottom row
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface Slot {
  index: number;
  x: number; // normalized center X 0..1
  y: number; // normalized center Y 0..1
  width: number;
  height: number;
  isFilled: boolean;
  placedItemId: string | null;
  isHovered: boolean;
  shakeTimer: number; // frames/seconds remaining
  celebrateTimer: number;
}

export interface FishEntity {
  id: string;
  item: StepItem;
  x: number; // normalized center X
  y: number; // normalized center Y
  homeX: number;
  homeY: number;
  targetX: number;
  targetY: number;
  width: number;
  height: number;
  isGrabbed: boolean;
  isHovered: boolean;
  isLocked: boolean;
  lockedSlotIndex: number | null;
  scale: number;
  rotation: number;
  swimOffset: number;
  swimSpeed: number;
  dragOffsetX: number;
  dragOffsetY: number;
  isReturning: boolean;
}

export interface GameStats {
  score: number;
  correctCount: number;
  totalSlots: number;
  mistakes: number;
  streak: number;
  timeElapsedSec: number;
  accuracy: number;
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
  type: 'bubble' | 'star' | 'circle' | 'spark' | 'ripple';
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  soundVolume: number;
  musicVolume: number;
  cameraMirrored: boolean;
  pinchSensitivity: number; // 0.8 to 1.3 multiplier
  showCameraPiP: boolean;
  showLandmarks: boolean;
}
