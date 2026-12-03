import React, { useCallback, useEffect, useState } from 'react';
import { GAMES_CATALOG } from './data/gamesCatalog';
import { GameId, PortalProgressMap } from './types/portal';
import { readPortalProgress, recordGameLaunched } from './utils/progressReader';
import { DashboardView } from './components/DashboardView';
import { GamePlayerShell } from './components/GamePlayerShell';

function parseGameFromUrl(): GameId | null {
  if (typeof window === 'undefined') return null;
  const param = new URLSearchParams(window.location.search).get('game');
  if (!param) return null;
  const found = GAMES_CATALOG.find((g) => g.id === param);
  return found ? found.id : null;
}

export const App: React.FC = () => {
  const [activeGameId, setActiveGameId] = useState<GameId | null>(() => parseGameFromUrl());
  const [progress, setProgress] = useState<PortalProgressMap>(() => readPortalProgress());

  const refreshProgress = useCallback(() => {
    setProgress(readPortalProgress());
  }, []);

  const launchGame = useCallback((gameId: GameId) => {
    recordGameLaunched(gameId);
    setActiveGameId(gameId);
    const url = new URL(window.location.href);
    url.searchParams.set('game', gameId);
    window.history.pushState({ gameId }, '', url.toString());
  }, []);

  const backToDashboard = useCallback(() => {
    setActiveGameId(null);
    refreshProgress();
    const url = new URL(window.location.href);
    url.searchParams.delete('game');
    window.history.pushState({}, '', url.toString());
  }, [refreshProgress]);

  useEffect(() => {
    const onPopState = () => {
      setActiveGameId(parseGameFromUrl());
      refreshProgress();
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [refreshProgress]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: unknown; gameId?: unknown } | null;
      if (!data || data.type !== 'AGIMO_SWITCH_GAME' || typeof data.gameId !== 'string') return;
      const match = GAMES_CATALOG.find((g) => g.id === data.gameId);
      if (match) {
        launchGame(match.id);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [launchGame]);

  const activeGame = activeGameId ? GAMES_CATALOG.find((g) => g.id === activeGameId) ?? null : null;

  if (activeGame) {
    return (
      <GamePlayerShell
        activeGame={activeGame}
        onBackToDashboard={backToDashboard}
        onSwitchGame={launchGame}
      />
    );
  }

  return <DashboardView progress={progress} onLaunchGame={launchGame} />;
};

export default App;
