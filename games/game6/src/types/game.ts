export type GameScreen = 'start' | 'level_select' | 'camera_setup' | 'playing' | 'paused' | 'result';

export type MatchTopic = 'clock' | 'bilingual' | 'animals' | 'senses' | 'professions';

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

export interface MatchItemVisual {
  kind: 'clock' | 'emoji' | 'text';
  label: string;
  sublabel?: string;
  emoji?: string;
  hour?: number;
  minute?: number;
}

export interface MatchPair {
  id: string;
  color: string;
  left: MatchItemVisual;
  right: MatchItemVisual;
  speechConfirm: string;
}

export interface MatchLevel {
  id: string;
  title: string;
  topic: MatchTopic;
  topicLabel: string;
  instruction: string;
  speechInstruction: string;
  pairs: MatchPair[];
}

export interface GameStats {
  score: number;
  matchedCount: number;
  totalPairs: number;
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
