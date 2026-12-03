import React from 'react';
import { Volume2, VolumeX, Music, Pause, LayoutGrid } from 'lucide-react';

interface TopHeaderProps {
  levelTitle: string;
  categoryLabel: string;
  score: number;
  streak: number;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onPause: () => void;
  onOpenAgimoHub: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  levelTitle,
  categoryLabel,
  score,
  streak,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
  onPause,
  onOpenAgimoHub,
}) => {
  return (
    <header
      style={{
        position: 'absolute',
        top: 14,
        right: 20,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        zIndex: 25,
      }}
    >
      {/* Category / Level Badge */}
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.92)',
          border: '2.5px solid #000000',
          borderRadius: 14,
          padding: '6px 14px',
          boxShadow: '0 3px 0 #000000',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
        }}
      >
        <span
          style={{
            fontSize: '0.72rem',
            fontWeight: 800,
            color: '#0284c7',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          {categoryLabel}
        </span>
        <span
          style={{
            fontSize: '0.95rem',
            fontWeight: 900,
            color: '#0f172a',
          }}
        >
          {levelTitle}
        </span>
      </div>

      {/* Score & Streak Pill */}
      <div
        style={{
          background: '#fef08a',
          border: '2.5px solid #000000',
          borderRadius: 14,
          padding: '6px 14px',
          boxShadow: '0 3px 0 #000000',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ fontSize: '1.1rem' }}>⭐</span>
          <span style={{ fontSize: '1rem', fontWeight: 900, color: '#854d0e' }}>
            {score}
          </span>
        </div>

        {streak > 1 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              background: '#f97316',
              color: '#ffffff',
              padding: '2px 8px',
              borderRadius: 8,
              fontSize: '0.78rem',
              fontWeight: 900,
            }}
          >
            🔥 {streak}x
          </div>
        )}
      </div>

      {/* Sound Toggle Button */}
      <button
        onClick={onToggleSound}
        style={{
          background: soundEnabled ? '#4ade80' : '#cbd5e1',
          border: '2.5px solid #000000',
          borderRadius: 12,
          width: 38,
          height: 38,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 3px 0 #000000',
          color: '#000000',
        }}
        title={soundEnabled ? 'Matikan Suara (SFX)' : 'Nyalakan Suara (SFX)'}
      >
        {soundEnabled ? <Volume2 size={20} strokeWidth={2.6} /> : <VolumeX size={20} strokeWidth={2.6} />}
      </button>

      {/* Music Toggle Button */}
      <button
        onClick={onToggleMusic}
        style={{
          background: musicEnabled ? '#a78bfa' : '#cbd5e1',
          border: '2.5px solid #000000',
          borderRadius: 12,
          width: 38,
          height: 38,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 3px 0 #000000',
          color: '#000000',
        }}
        title={musicEnabled ? 'Matikan Musik' : 'Nyalakan Musik'}
      >
        <Music size={19} strokeWidth={2.6} />
      </button>

      {/* AGIMO Suite Switcher Button */}
      <button
        onClick={onOpenAgimoHub}
        style={{
          background: '#fb923c',
          border: '2.5px solid #000000',
          borderRadius: 12,
          height: 38,
          padding: '0 10px',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          cursor: 'pointer',
          boxShadow: '0 3px 0 #000000',
          color: '#000000',
          fontWeight: 800,
          fontSize: '0.82rem',
        }}
        title="Buka Menu Game AGIMO"
      >
        <LayoutGrid size={18} strokeWidth={2.6} />
        <span>Menu AGIMO</span>
      </button>

      {/* Pause Button */}
      <button
        onClick={onPause}
        style={{
          background: '#f87171',
          border: '2.5px solid #000000',
          borderRadius: 12,
          width: 38,
          height: 38,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 3px 0 #000000',
          color: '#000000',
        }}
        title="Jeda Game (Pause)"
      >
        <Pause size={20} strokeWidth={2.6} />
      </button>
    </header>
  );
};
