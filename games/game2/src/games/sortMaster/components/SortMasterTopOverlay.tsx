import React from 'react';
import { Volume2, VolumeX, Pause, Volume, Video, VideoOff, Home } from 'lucide-react';

interface SortMasterTopOverlayProps {
  levelName: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSpeakInstruction: () => void;
  onPause: () => void;
  showPiP: boolean;
  onTogglePiP: () => void;
  onBackToMenu: () => void;
}

export const SortMasterTopOverlay: React.FC<SortMasterTopOverlayProps> = ({
  levelName,
  soundEnabled,
  onToggleSound,
  onSpeakInstruction,
  onPause,
  showPiP,
  onTogglePiP,
  onBackToMenu,
}) => {
  return (
    <div className="sm-header-overlay">
      {/* Left: AGIMO Sort-Master Title badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button
          className="sm-circle-btn"
          onClick={onBackToMenu}
          title="Kembali ke Menu Utama"
          style={{ width: '38px', height: '38px' }}
        >
          <Home size={18} />
        </button>

        <div className="sm-title-badge">
          <span>🦖</span>
          <span>{levelName}</span>
        </div>
      </div>

      {/* Right Controls: Speaker prompt, Sound, PiP, Pause */}
      <div className="sm-header-controls">
        <button
          className="sm-circle-btn"
          onClick={onSpeakInstruction}
          title="Dengarkan Instruksi Suara"
        >
          <Volume size={20} color="#228be6" />
        </button>

        <button
          className="sm-circle-btn"
          onClick={onToggleSound}
          title={soundEnabled ? 'Matikan Suara' : 'Aktifkan Suara'}
        >
          {soundEnabled ? <Volume2 size={20} color="#2b8a3e" /> : <VolumeX size={20} color="#fa5252" />}
        </button>

        <button
          className="sm-circle-btn"
          onClick={onTogglePiP}
          title={showPiP ? 'Sembunyikan Kamera PiP' : 'Tampilkan Kamera PiP'}
        >
          {showPiP ? <Video size={18} color="#1971c2" /> : <VideoOff size={18} color="#868e96" />}
        </button>

        {/* Glossy Red Pause Button */}
        <button
          className="sm-circle-btn sm-red-btn"
          onClick={onPause}
          title="Jeda Permainan"
        >
          <Pause size={22} fill="#ffffff" />
        </button>
      </div>
    </div>
  );
};
