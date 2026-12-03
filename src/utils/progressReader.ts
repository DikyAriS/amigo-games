import { GAMES_CATALOG } from '../data/gamesCatalog';
import { GameId, GameProgressSummary, PortalProgressMap } from '../types/portal';

const PLAY_HISTORY_KEY = 'agimo_portal_played_history';

interface PlayHistoryEntry {
  playedCount: number;
  lastPlayedAt: number;
}

function safeReadJson(key: string): Record<string, unknown> {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, unknown>;
  } catch {
    return {};
  }
}

export function recordGameLaunched(gameId: GameId): void {
  const history = safeReadJson(PLAY_HISTORY_KEY);
  const existing = history[gameId] as Partial<PlayHistoryEntry> | undefined;
  const updated = {
    ...history,
    [gameId]: {
      playedCount: (typeof existing?.playedCount === 'number' ? existing.playedCount : 0) + 1,
      lastPlayedAt: Date.now(),
    },
  };
  try {
    window.localStorage.setItem(PLAY_HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota/private mode errors
  }
}

export function readPortalProgress(): PortalProgressMap {
  const history = safeReadJson(PLAY_HISTORY_KEY);
  const result = {} as PortalProgressMap;

  for (const game of GAMES_CATALOG) {
    let stars = 0;
    let completedLevels = 0;
    let bestScore = 0;

    if (game.storageKey) {
      const records = safeReadJson(game.storageKey);
      for (const value of Object.values(records)) {
        if (value && typeof value === 'object') {
          const rec = value as { completed?: unknown; stars?: unknown; bestScore?: unknown };
          if (rec.completed === true) completedLevels += 1;
          if (typeof rec.stars === 'number') stars += rec.stars;
          if (typeof rec.bestScore === 'number') bestScore = Math.max(bestScore, rec.bestScore);
        }
      }
    }

    const hist = history[game.id] as Partial<PlayHistoryEntry> | undefined;
    const summary: GameProgressSummary = {
      stars,
      completedLevels,
      bestScore,
      playedCount: typeof hist?.playedCount === 'number' ? hist.playedCount : 0,
      lastPlayedAt: typeof hist?.lastPlayedAt === 'number' ? hist.lastPlayedAt : undefined,
    };
    result[game.id] = summary;
  }

  return result;
}
