import React, { useState, useEffect } from 'react';
import { AppView } from './types/game';
import { AgimoHub } from './components/AgimoHub';
import { SortMasterGameView } from './games/sortMaster/components/SortMasterGameView';
import { GameView as PopLearnGameView } from './games/popLearn/components/GameView';
import './styles/sortMaster.css';

export const App: React.FC = () => {
  // Check URL query parameter if direct game requested e.g. ?game=sort_master
  const [appView, setAppView] = useState<AppView>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const gameParam = params.get('game');
      if (gameParam === 'sort_master') return 'sort_master';
      if (gameParam === 'pop_learn') return 'pop_learn';
    }
    // Default to 'hub' to show the AGIMO Motion-Edu menu
    return 'hub';
  });

  // Keep URL query parameter synchronized
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (appView === 'hub') {
        url.searchParams.delete('game');
      } else {
        url.searchParams.set('game', appView);
      }
      window.history.replaceState({}, '', url.toString());
    }
  }, [appView]);

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {appView === 'hub' && (
        <AgimoHub
          onLaunchSortMaster={() => setAppView('sort_master')}
          onLaunchPopLearn={() => setAppView('pop_learn')}
        />
      )}

      {appView === 'sort_master' && (
        <SortMasterGameView onBackToHub={() => setAppView('hub')} />
      )}

      {appView === 'pop_learn' && (
        <PopLearnGameView onBackToHub={() => setAppView('hub')} />
      )}
    </div>
  );
};

export default App;
