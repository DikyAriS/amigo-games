export type GameId =
  | 'game1'
  | 'game2'
  | 'game3'
  | 'game4'
  | 'game5'
  | 'game6'
  | 'game7'
  | 'game8';

export type PortalCategory = 'all' | 'matematika' | 'bahasa' | 'sains' | 'inklusif';

export interface GameCatalogEntry {
  id: GameId;
  number: number;
  title: string;
  subtitle: string;
  category: Exclude<PortalCategory, 'all'>;
  categoryLabel: string;
  gestureLabel: string;
  ageLabel: string;
  topics: string[];
  description: string;
  icon: string;
  bannerBg: string;
  accent: string;
  shadowColor: string;
  storageKey?: string;
  totalLevelsHint?: number;
  iframeUrl: string;
}

export interface GameProgressSummary {
  stars: number;
  completedLevels: number;
  bestScore: number;
  playedCount: number;
  lastPlayedAt?: number;
}

export type PortalProgressMap = Record<GameId, GameProgressSummary>;
