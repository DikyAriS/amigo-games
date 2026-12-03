export type AcademicLevelId = 'animals_plants' | 'shapes' | 'living_nonliving' | 'word_pairs';

export interface AcademicLevel {
  id: AcademicLevelId;
  name: string;
  subtitle: string;
  instruction: string;
  layoutType: 'two_sides' | 'four_corners';
  categories: CategoryConfig[];
  items: SortItem[];
}

export interface CategoryConfig {
  id: string;
  name: string;
  displayName: string;
  speechText: string;
  position: 'top_left' | 'top_right' | 'bottom_left' | 'bottom_right' | 'left' | 'right';
  themeColor: string;
  accentColor: string;
  iconName?: string;
}

export interface SortItem {
  id: string;
  name: string;
  categoryId: string;
  levelId: AcademicLevelId;
  speechText?: string;
  description?: string;
  // Visual presentation
  type: 'shape' | 'animal' | 'plant' | 'living' | 'nonliving' | 'word_pair';
  shapeConfig?: {
    type: 'triangle' | 'square' | 'rectangle' | 'hexagon' | 'circle';
    fillColor: string;
    strokeColor: string;
  };
  iconKey?: string;
  svgBadge?: string;
}

export type CreatureExpression = 'idle' | 'watch_center' | 'open_mouth' | 'chomping' | 'reject_shake' | 'happy';

export interface RuntimeCategory {
  config: CategoryConfig;
  bounds: { x: number; y: number; width: number; height: number }; // normalized 0..1 or pixel rect
  mouthTarget: { x: number; y: number }; // where items are fed into
  expression: CreatureExpression;
  mouthOpenAmount: number; // 0 to 1
  chewTimer: number;
  shakeOffset: number;
  isHovered: boolean;
  receivedCount: number;
}

export interface RuntimeItem {
  data: SortItem;
  // Position in normalized coordinates (0..1) or pixels
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  // Interaction & animation states
  isGrabbed: boolean;
  isHovered: boolean;
  isEaten: boolean;
  isReturningHome: boolean;
  scale: number;
  rotation: number;
  dragOffsetX: number;
  dragOffsetY: number;
  status: 'queue' | 'active' | 'eaten';
  eatenProgress: number; // 0 to 1 as it gets swallowed
  eatenTargetMouth: { x: number; y: number } | null;
}

export interface SortMasterStats {
  score: number;
  lives: number;
  maxLives: number;
  totalCorrect: number;
  totalErrors: number;
  streak: number;
  levelId: AcademicLevelId;
  levelName: string;
  elapsedSeconds: number;
  accuracy: number;
}
