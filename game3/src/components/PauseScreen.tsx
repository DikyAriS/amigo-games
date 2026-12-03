import React from 'react';
import { Play, RotateCcw, BookOpen, Home, Volume2, VolumeX, Music } from 'lucide-react';

interface PauseScreenProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenLevelSelect: () => void;
  onGoHome: () => void;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

export const PauseScreen: React.FC<PauseScreenProps> = ({
  onResume,
  onRestart,
  onOpenLevelSelect,
  onGoHome,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 45,
        background: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        style={{
          background: '#ffffff',
          border: '4px solid #000000',
          borderRadius: 28,
          padding: '28px 36px',
          width: '100%',
          maxWidth: 420,
          boxShadow: '0 12px 0 #000000',
          textAlign: 'center',
          color: '#0f172a',
        }}
      >
        <h2
          style={{
            fontSize: '2.4rem',
            fontWeight: 900,
            color: '#0284c7',
            margin: '0 0 6px 0',
            letterSpacing: '-0.02em',
          }}
        >
          GAME DIJEDA ⏸️
        </h2>
        <p style={{ fontSize: '0.92rem', color: '#64748b', margin: '0 0 20px 0', fontWeight: 700 }}>
          Istirahat sejenak, atau pilih opsi di bawah ini:
        </p>

        {/* Audio Quick Toggles */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 12,
            marginBottom: 20,
          }}
        >
          <button
            onClick={onToggleSound}
            style={{
              background: soundEnabled ? '#dcfce7' : '#f1f5f9',
              border: '2px solid #000000',
              borderRadius: 12,
              padding: '6px 14px',
              fontSize: '0.85rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>SFX: {soundEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <button
            onClick={onToggleMusic}
            style={{
              background: musicEnabled ? '#f3e8ff' : '#f1f5f9',
              border: '2px solid #000000',
              borderRadius: 12,
              padding: '6px 14px',
              fontSize: '0.85rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Music size={16} />
            <span>Musik: {musicEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Resume */}
          <button
            onClick={onResume}
            style={{
              background: '#22c55e',
              color: '#000000',
              border: '3px solid #000000',
              borderRadius: 16,
              padding: '12px 20px',
              fontSize: '1.15rem',
              fontWeight: 900,
              cursor: 'pointer',
              boxShadow: '0 4px 0 #15803d',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Play size={20} fill="#000000" />
            <span>Lanjutkan Bermain</span>
          </button>

          {/* Restart */}
          <button
            onClick={onRestart}
            style={{
              background: '#fef08a',
              color: '#000000',
              border: '2.5px solid #000000',
              borderRadius: 16,
              padding: '10px 18px',
              fontSize: '1rem',
              fontWeight: 900,
              cursor: 'pointer',
              boxShadow: '0 3px 0 #ca8a04',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <RotateCcw size={18} />
            <span>Ulangi Level Ini</span>
          </button>

          {/* Choose Level */}
          <button
            onClick={onOpenLevelSelect}
            style={{
              background: '#38bdf8',
              color: '#000000',
              border: '2.5px solid #000000',
              borderRadius: 16,
              padding: '10px 18px',
              fontSize: '1rem',
              fontWeight: 900,
              cursor: 'pointer',
              boxShadow: '0 3px 0 #0284c7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <BookOpen size={18} />
            <span>Pilih Level Lain</span>
          </button>

          {/* Main Menu */}
          <button
            onClick={onGoHome}
            style={{
              background: '#f1f5f9',
              color: '#0f172a',
              border: '2.5px solid #000000',
              borderRadius: 16,
              padding: '10px 18px',
              fontSize: '0.95rem',
              fontWeight: 900,
              cursor: 'pointer',
              boxShadow: '0 3px 0 #94a3b8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Home size={18} />
            <span>Kembali ke Menu Utama</span>
          </button>
        </div>
      </div>
    </div>
  );
};
