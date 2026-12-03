import React from 'react';
import { GameMode } from '../../../types/game';
import { Play, Sparkles, Volume2, VolumeX, Hand, ArrowLeft } from 'lucide-react';

interface StartScreenProps {
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  questionCount: number;
  onSelectQuestionCount: (count: number) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onStart: () => void;
  onBackToHub?: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  selectedMode,
  onSelectMode,
  questionCount,
  onSelectQuestionCount,
  soundEnabled,
  onToggleSound,
  onStart,
  onBackToHub,
}) => {
  return (
    <div className="modal-overlay">
      <div className="cartoon-card" style={{ maxWidth: '640px' }}>
        {onBackToHub && (
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '-6px' }}>
            <button
              onClick={onBackToHub}
              style={{
                background: '#f1f5f9',
                border: '2px solid #cbd5e1',
                borderRadius: '20px',
                padding: '6px 14px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: 800,
                color: '#475569',
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={16} />
              <span>Menu AGIMO</span>
            </button>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
          <span style={{ fontSize: '54px' }}>🎈✨</span>
        </div>

        <h1 className="cartoon-title">AGIMO POP-LEARN</h1>
        <p className="cartoon-subtitle">
          Gerakkan tangan di depan webcam & pecahkan balon dengan gesture pinch!
        </p>

        {/* Mode Selector */}
        <div style={{ textAlign: 'left', marginBottom: '8px' }}>
          <label style={{ fontSize: '15px', fontWeight: 800, color: '#334155' }}>
            PILIH MATERI BELAJAR:
          </label>
        </div>

        <div className="mode-selection-grid">
          <div
            className={`mode-card ${selectedMode === 'math_addition' ? 'active' : ''}`}
            onClick={() => onSelectMode('math_addition')}
          >
            <span className="mode-card-icon">➕</span>
            <span className="mode-card-title">Penjumlahan</span>
            <span className="mode-card-desc">Angka 0–10 untuk anak</span>
          </div>

          <div
            className={`mode-card ${selectedMode === 'math_subtraction' ? 'active' : ''}`}
            onClick={() => onSelectMode('math_subtraction')}
          >
            <span className="mode-card-icon">➖</span>
            <span className="mode-card-title">Pengurangan</span>
            <span className="mode-card-desc">Hasil positif 0–10</span>
          </div>

          <div
            className={`mode-card ${selectedMode === 'math_mixed' ? 'active' : ''}`}
            onClick={() => onSelectMode('math_mixed')}
          >
            <span className="mode-card-icon">🧮</span>
            <span className="mode-card-title">Campuran Math</span>
            <span className="mode-card-desc">Tambah & Kurang bergantian</span>
          </div>

          <div
            className={`mode-card ${selectedMode === 'letters' ? 'active' : ''}`}
            onClick={() => onSelectMode('letters')}
          >
            <span className="mode-card-icon">🔤</span>
            <span className="mode-card-title">Huruf Alfabet</span>
            <span className="mode-card-desc">Pop balon huruf A–Z</span>
          </div>
        </div>

        {/* Questions count & audio controls */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', background: '#f8fafc', padding: '10px 16px', borderRadius: '16px', border: '2px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '14px', fontWeight: 800, color: '#475569' }}>Jumlah Soal:</span>
            <button
              onClick={() => onSelectQuestionCount(10)}
              style={{
                background: questionCount === 10 ? '#339af0' : '#e2e8f0',
                color: questionCount === 10 ? '#fff' : '#475569',
                border: 'none',
                borderRadius: '8px',
                padding: '4px 12px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              10 Soal
            </button>
            <button
              onClick={() => onSelectQuestionCount(20)}
              style={{
                background: questionCount === 20 ? '#339af0' : '#e2e8f0',
                color: questionCount === 20 ? '#fff' : '#475569',
                border: 'none',
                borderRadius: '8px',
                padding: '4px 12px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              20 Soal
            </button>
          </div>

          <button
            onClick={onToggleSound}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 800,
              color: '#475569',
            }}
          >
            {soundEnabled ? <Volume2 size={20} color="#2b8a3e" /> : <VolumeX size={20} color="#fa5252" />}
            <span>{soundEnabled ? 'Suara Aktif' : 'Mute'}</span>
          </button>
        </div>

        {/* Gesture Guide Hint */}
        <div style={{ background: '#e7f5ff', border: '2px solid #a5d8ff', borderRadius: '14px', padding: '10px 16px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left' }}>
          <Hand size={28} color="#1c7ed6" />
          <div style={{ fontSize: '13px', color: '#1864ab', fontWeight: 700, lineHeight: 1.4 }}>
            <strong>Cara Bermain:</strong> Gerakkan telunjuk untuk mengarahkan sarung tangan kartun ke balon, lalu satukan ibu jari & telunjuk (pinch 👌) untuk memecahkan balon!
          </div>
        </div>

        {/* Start Button */}
        <button className="btn-primary-cartoon" onClick={onStart}>
          <Play size={26} fill="#ffffff" />
          <span>Mulai Bermain</span>
          <Sparkles size={24} />
        </button>
      </div>
    </div>
  );
};
