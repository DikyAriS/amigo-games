export type GameScreen = 'start' | 'level_select' | 'camera_setup' | 'playing' | 'paused' | 'result';

export type FingerModeId = 'one_hand' | 'two_hands' | 'addition' | 'subtraction';

export type OrchardItemKind = 'apple' | 'orange' | 'strawberry' | 'chick' | 'butterfly' | 'star';

export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

export interface DetectedHandInfo {
  landmarks: HandLandmark[];
  fingersUp: boolean[]; // [thumb, index, middle, ring, pinky]
  count: number;
}

export interface FingerTrackingState {
  isDetected: boolean;
  handsCount: number;
  totalFingers: number;
  rawFingers: number;
  hands: DetectedHandInfo[];
  source: 'webcam' | 'fallback';
  nearCameraEdge?: boolean;
}

export interface FingerRound {
  id: string;
  kind: OrchardItemKind;
  leftCount: number;
  rightCount: number;
  operator?: '+' | '-';
  answer: number;
  promptText: string;
  speechText: string;
}

export interface FingerLevel {
  id: FingerModeId;
  title: string;
  badge: string;
  description: string;
  instruction: string;
  rounds: FingerRound[];
}

export interface GameStats {
  score: number;
  roundIndex: number;
  totalRounds: number;
  correctCount: number;
  mistakes: number;
  streak: number;
  stars: number;
  timeElapsedSec: number;
}

export interface LevelProgressRecord {
  completed: boolean;
  bestScore: number;
  stars: number;
}

export type ProgressMap = Record<string, LevelProgressRecord>;
