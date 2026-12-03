import React from 'react';
import { Play, RotateCcw, Home, Volume2, VolumeX, Music } from 'lucide-react';

interface PauseScreenProps {
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

export const PauseScreen: React.FC<PauseScreenProps> = ({
  onResume,
  onRestart,
  onQuit,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
}) => {
  return (
    <div className="modal-overlay">
      <div className="cartoon-card" style={{ maxWidth: '480px' }}>
        <h2 className="cartoon-title" style={{ fontSize: '36px', color: '#f59f00', marginBottom: '8px' }}>
          GAME DIJEDA ⏸️
        </h2>
        <p className="cartoon-subtitle" style={{ marginBottom: '24px' }}>
          Istirahat sejenak atau lanjutkan permainan
        </p>

        {/* Audio toggles */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginBottom: '28px' }}>
          <button
            className="glossy-icon-btn"
            onClick={onToggleSound}
            style={{ width: '52px', height: '52px' }}
            title="Efek Suara"
          >
            {soundEnabled ? <Volume2 size={24} /> : <VolumeX size={24} color="#fa5252" />}
          </button>
          <button
            className="glossy-icon-btn"
            onClick={onToggleMusic}
            style={{ width: '52px', height: '52px' }}
            title="Musik Latar"
          >
            <Music size={24} color={musicEnabled ? '#15aabf' : '#868e96'} />
          </button>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <button className="btn-primary-cartoon" onClick={onResume} style={{ width: '100%', fontSize: '20px' }}>
            <Play size={20} fill="#fff" />
            <span>Lanjutkan Bermain</span>
          </button>

          <button className="btn-secondary-cartoon" onClick={onRestart} style={{ width: '100%', fontSize: '18px' }}>
            <RotateCcw size={18} style={{ marginRight: '6px' }} />
            <span>Ulangi Soal</span>
          </button>

          <button
            className="btn-secondary-cartoon"
            onClick={onQuit}
            style={{ width: '100%', fontSize: '18px', background: '#868e96' }}
          >
            <Home size={18} style={{ marginRight: '6px' }} />
            <span>Menu Utama</span>
          </button>
        </div>
      </div>
    </div>
  );
};
