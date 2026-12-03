export type GameScreen = 'start' | 'level_select' | 'camera_setup' | 'playing' | 'paused' | 'result';

export type TraceCategory = 'huruf' | 'angka' | 'bentuk' | 'garis';

export type TraceControlMode = 'pinch' | 'touch';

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

export interface TraceStroke {
  id: string;
  label: string;
  /** Normalized coordinates inside the paper writing area (0..1 x 0..1) */
  points: Point2D[];
}

export interface TraceLevel {
  id: string;
  title: string;
  symbol: string;
  category: TraceCategory;
  categoryLabel: string;
  instruction: string;
  speechInstruction: string;
  phonicsHint: string;
  rewardEmoji: string;
  rewardWord: string;
  strokes: TraceStroke[];
}

export interface PaintColor {
  id: string;
  name: string;
  hex: string;
  glow: string;
}

export interface GameStats {
  score: number;
  completedStrokes: number;
  totalStrokes: number;
  accuracy: number;
  stars: number;
  timeElapsedSec: number;
  offPathCount: number;
}

export interface LevelProgressRecord {
  completed: boolean;
  bestScore: number;
  stars: number;
}

export type ProgressMap = Record<string, LevelProgressRecord>;
