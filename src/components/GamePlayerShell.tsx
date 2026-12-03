import React, { useRef, useState } from 'react';
import { ArrowLeft, Maximize2, Minimize2, RotateCw } from 'lucide-react';
import { GAMES_CATALOG } from '../data/gamesCatalog';
import { GameCatalogEntry, GameId } from '../types/portal';

interface GamePlayerShellProps {
  activeGame: GameCatalogEntry;
  onBackToDashboard: () => void;
  onSwitchGame: (gameId: GameId) => void;
}

export const GamePlayerShell: React.FC<GamePlayerShellProps> = ({
  activeGame,
  onBackToDashboard,
  onSwitchGame,
}) => {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && shellRef.current) {
        await shellRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Ignore fullscreen denial in restricted browsers
    }
  };

  return (
    <div ref={shellRef} className="portal-shell">
      {/* Unified Top Portal Navigation Bar */}
      <nav
        aria-label="Navigasi Portal AGIMO"
        style={{
          height: 54,
          background: '#fffdf7',
          borderBottom: '3px solid #18181b',
          padding: '0 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexShrink: 0,
          zIndex: 30,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <button
            data-back-dashboard="true"
            onClick={onBackToDashboard}
            className="tactile-btn"
            style={{
              background: '#fef08a',
              color: '#18181b',
              border: '2.5px solid #18181b',
              borderRadius: 12,
              padding: '6px 12px',
              fontWeight: 900,
              fontSize: '0.86rem',
              boxShadow: '0 2px 0 #18181b',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              flexShrink: 0,
            }}
          >
            <ArrowLeft size={16} />
            <span>Dashboard</span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <span style={{ fontSize: '1.3rem', flexShrink: 0 }}>{activeGame.icon}</span>
            <span
              className="font-display"
              style={{
                fontWeight: 800,
                fontSize: '1rem',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {activeGame.title}
            </span>
          </div>
        </div>

        {/* Quick 1..8 Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {GAMES_CATALOG.map((g) => {
              const isCurrent = g.id === activeGame.id;
              return (
                <button
                  key={g.id}
                  data-quick-switch={g.id}
                  title={`Game ${g.number}: ${g.title}`}
                  onClick={() => {
                    if (!isCurrent) {
                      setIsLoading(true);
                      onSwitchGame(g.id);
                    }
                  }}
                  className="tactile-btn tabular-nums"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    border: '2px solid #18181b',
                    background: isCurrent ? '#22c55e' : '#f4f4f5',
                    color: '#18181b',
                    fontWeight: 900,
                    fontSize: '0.84rem',
                    boxShadow: isCurrent ? '0 2px 0 #15803d' : 'none',
                  }}
                >
                  {g.number}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              setIsLoading(true);
              setReloadKey((k) => k + 1);
            }}
            className="tactile-btn"
            title="Muat Ulang Game"
            aria-label="Muat Ulang Game"
            style={toolBtnStyle()}
          >
            <RotateCw size={16} />
          </button>

          <button
            onClick={toggleFullscreen}
            className="tactile-btn"
            title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
            aria-label={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
            style={toolBtnStyle()}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </nav>

      {/* Embedded Game Stage */}
      <div style={{ position: 'relative', flex: 1, width: '100%', overflow: 'hidden' }}>
        {isLoading && (
          <div
            className="loading-shimmer"
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#0f172a',
              color: '#f8fafc',
              gap: 10,
              pointerEvents: 'none',
              zIndex: 5,
            }}
          >
            <div style={{ fontSize: '2.8rem' }}>{activeGame.icon}</div>
            <div className="font-display" style={{ fontWeight: 800, fontSize: '1.15rem' }}>
              Memuat {activeGame.title}...
            </div>
          </div>
        )}

        <iframe
          key={`${activeGame.id}-${reloadKey}`}
          id="agimo-game-frame"
          src={activeGame.iframeUrl}
          title={activeGame.title}
          className="portal-iframe"
          allow="camera *; microphone *; autoplay *; fullscreen *"
          onLoad={() => setIsLoading(false)}
        />
      </div>
    </div>
  );
};

function toolBtnStyle(): React.CSSProperties {
  return {
    width: 34,
    height: 34,
    borderRadius: 10,
    background: '#ffffff',
    color: '#18181b',
    border: '2px solid #18181b',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };
}
