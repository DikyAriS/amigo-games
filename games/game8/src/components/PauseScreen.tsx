import React from 'react';
import { Play, RotateCcw, BookOpen, Home } from 'lucide-react';

interface PauseScreenProps {
  onResume: () => void;
  onRestart: () => void;
  onLevelSelect: () => void;
  onHome: () => void;
}

export const PauseScreen: React.FC<PauseScreenProps> = ({
  onResume,
  onRestart,
  onLevelSelect,
  onHome,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 50,
        background: 'rgba(15, 23, 42, 0.78)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        style={{
          background: '#fffaf0',
          color: '#0f172a',
          border: '4px solid #451a03',
          borderRadius: 28,
          padding: '26px 30px',
          width: '100%',
          maxWidth: 380,
          boxShadow: '0 10px 0 #451a03',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <h2 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#78350f' }}>Permainan Dijeda</h2>
        <button onClick={onResume} className="tactile-btn" style={menuBtn('#22c55e', '#15803d')}>
          <Play size={18} fill="#0f172a" />
          <span>Lanjutkan</span>
        </button>
        <button onClick={onRestart} className="tactile-btn" style={menuBtn('#fde047', '#ca8a04')}>
          <RotateCcw size={18} />
          <span>Ulangi Kanvas Ini</span>
        </button>
        <button onClick={onLevelSelect} className="tactile-btn" style={menuBtn('#38bdf8', '#0284c7')}>
          <BookOpen size={18} />
          <span>Pilih Level Lain</span>
        </button>
        <button onClick={onHome} className="tactile-btn" style={menuBtn('#f1f5f9', '#64748b')}>
          <Home size={18} />
          <span>Menu Utama</span>
        </button>
      </div>
    </div>
  );
};

function menuBtn(bg: string, shadow: string): React.CSSProperties {
  return {
    background: bg,
    color: '#0f172a',
    border: '2.5px solid #0f172a',
    borderRadius: 14,
    padding: '11px 16px',
    fontWeight: 900,
    fontSize: '1rem',
    boxShadow: `0 4px 0 ${shadow}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  };
}
