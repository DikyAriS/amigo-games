export type GameScreen = 'start' | 'level_select' | 'camera_setup' | 'playing' | 'paused' | 'result';

export type BalanceMode = 'equation' | 'compare' | 'fraction';

export interface Point2D {
  x: number;
  y: number;
}

export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

export interface HandTrackingState {
  isDetected: boolean;
  cursor: Point2D;
  smoothedCursor: Point2D;
  isPinching: boolean;
  pinchDistance: number;
  pinchThreshold: number;
  pinchStrength: number;
  hasActivePinch: boolean;
  landmarks: HandLandmark[] | null;
  handSize: number;
  source: 'webcam' | 'mouse';
  nearCameraEdge?: boolean;
  rawAnchor?: Point2D;
}

export interface BalanceStage {
  id: string;
  mode: BalanceMode;
  title: string;
  instruction: string;
  speechInstruction: string;
  leftValue: number;
  leftLabel: string;
  rightPresetValue: number;
  rightLabel?: string;
  availableWeights?: number[];
  fractionNumerator?: number;
  fractionDenominator?: number;
  fractionFlavor?: 'pizza' | 'cake';
}

export interface BalanceLevel {
  id: BalanceMode;
  title: string;
  badge: string;
  description: string;
  stages: BalanceStage[];
}

export interface GameStats {
  score: number;
  stageIndex: number;
  totalStages: number;
  mistakes: number;
  stars: number;
  timeElapsedSec: number;
}

export interface LevelProgressRecord {
  completed: boolean;
  bestScore: number;
  stars: number;
}

export type ProgressMap = Record<string, LevelProgressRecord>;
