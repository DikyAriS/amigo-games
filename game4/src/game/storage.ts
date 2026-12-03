import { ProgressMap } from '../types/game';

const STORAGE_KEY = 'agimo_game4_progress';

export function loadProgress(): ProgressMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as ProgressMap;
  } catch {
    return {};
  }
}

export function saveLevelProgress(levelId: string, score: number, stars: number): ProgressMap {
  const current = loadProgress();
  const prev = current[levelId];
  const updated: ProgressMap = {
    ...current,
    [levelId]: {
      completed: true,
      bestScore: Math.max(prev?.bestScore ?? 0, score),
      stars: Math.max(prev?.stars ?? 0, stars),
    },
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota / private mode errors
  }
  return updated;
}
