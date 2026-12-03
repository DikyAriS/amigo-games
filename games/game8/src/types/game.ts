export type GameScreen = 'start' | 'level_select' | 'camera_setup' | 'playing' | 'paused' | 'result';

export type SignLevelId = 'numbers' | 'letters' | 'greetings';

export type ShapeMode = 'normal' | 'close' | 'circle_o' | 'thumbs_up';

export interface FingerPose {
  thumb: boolean;
  index: boolean;
  middle: boolean;
  ring: boolean;
  pinky: boolean;
  shapeMode: ShapeMode;
}

export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

export interface SignTrackingState {
  isDetected: boolean;
  pose: FingerPose;
  landmarks: HandLandmark[] | null;
  source: 'webcam' | 'virtual';
  nearCameraEdge?: boolean;
}

export interface SignPrompt {
  id: string;
  label: string;
  meaning: string;
  emoji: string;
  speechText: string;
  checklist: string[];
  targetPose: FingerPose;
}

export interface SignLevel {
  id: SignLevelId;
  title: string;
  badge: string;
  description: string;
  signs: SignPrompt[];
}

export interface GameStats {
  score: number;
  signIndex: number;
  totalSigns: number;
  stars: number;
  timeElapsedSec: number;
}

export interface LevelProgressRecord {
  completed: boolean;
  bestScore: number;
  stars: number;
}

export type ProgressMap = Record<string, LevelProgressRecord>;
