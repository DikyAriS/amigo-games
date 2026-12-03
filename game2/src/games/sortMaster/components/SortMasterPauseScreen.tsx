import React from 'react';
import { Play, RotateCcw, Grid, Home, Volume2, VolumeX } from 'lucide-react';

interface SortMasterPauseScreenProps {
  onResume: () => void;
  onRestartLevel: () => void;
  onChooseLevel: () => void;
  onBackToMenu: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const SortMasterPauseScreen: React.FC<SortMasterPauseScreenProps> = ({
  onResume,
  onRestartLevel,
  onChooseLevel,
  onBackToMenu,
  soundEnabled,
  onToggleSound,
}) => {
  return (
    <div className="sm-modal-backdrop">
      <div className="sm-cartoon-card" style={{ maxWidth: '480px' }}>
        <div style={{ fontSize: '46px', marginBottom: '8px' }}>⏸️</div>
        <h2 className="sm-title-main" style={{ fontSize: '32px' }}>
          PERMAINAN DIJEDA
        </h2>
        <p className="sm-subtitle" style={{ marginBottom: '24px' }}>
          Santai sejenak atau atur ulang permainanmu
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', width: '100%' }}>
          <button className="sm-btn-primary" onClick={onResume} style={{ width: '100%' }}>
            <Play size={22} fill="#ffffff" />
            <span>Lanjutkan Bermain</span>
          </button>

          <button className="sm-btn-secondary" onClick={onRestartLevel} style={{ width: '100%' }}>
            <RotateCcw size={20} />
            <span>Ulangi Level Ini</span>
          </button>

          <button className="sm-btn-outline" onClick={onChooseLevel} style={{ width: '100%' }}>
            <Grid size={18} />
            <span>Pilih Materi Lain</span>
          </button>

          <button className="sm-btn-outline" onClick={onBackToMenu} style={{ width: '100%' }}>
            <Home size={18} />
            <span>Menu Utama AGIMO</span>
          </button>

          <button
            onClick={onToggleSound}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: '#64748b',
              fontSize: '13px',
              fontWeight: 700,
              marginTop: '6px',
            }}
          >
            {soundEnabled ? <Volume2 size={18} color="#2b8a3e" /> : <VolumeX size={18} color="#fa5252" />}
            <span>{soundEnabled ? 'Suara Aktif' : 'Suara Dimatikan'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
