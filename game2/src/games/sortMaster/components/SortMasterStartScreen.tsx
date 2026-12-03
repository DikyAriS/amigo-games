import React from 'react';
import { AcademicLevelId } from '../../../types/sortMaster';
import { Play, Sparkles, Volume2, VolumeX, Hand, ArrowLeft } from 'lucide-react';

interface SortMasterStartScreenProps {
  selectedLevelId: AcademicLevelId;
  onSelectLevelId: (id: AcademicLevelId) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onStart: () => void;
  onBackToHub?: () => void;
}

export const SortMasterStartScreen: React.FC<SortMasterStartScreenProps> = ({
  selectedLevelId,
  onSelectLevelId,
  soundEnabled,
  onToggleSound,
  onStart,
  onBackToHub,
}) => {
  return (
    <div className="sm-modal-backdrop">
      <div className="sm-cartoon-card">
        {onBackToHub && (
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '-8px' }}>
            <button className="sm-btn-outline" onClick={onBackToHub} style={{ padding: '6px 14px' }}>
              <ArrowLeft size={16} />
              <span>Menu AGIMO</span>
            </button>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4px', marginTop: '6px' }}>
          <span style={{ fontSize: '50px' }}>🦖✨</span>
        </div>

        <h1 className="sm-title-main">AGIMO SORT-MASTER</h1>
        <p className="sm-subtitle">
          Pilah dan kelompokkan objek ke monster yang tepat menggunakan gesture tangan webcam!
        </p>

        {/* Level Material Selector */}
        <div style={{ textAlign: 'left', marginBottom: '4px' }}>
          <label style={{ fontSize: '14px', fontWeight: 800, color: '#334155' }}>
            PILIH MATERI KLASIFIKASI:
          </label>
        </div>

        <div className="sm-level-grid">
          <div
            className={`sm-level-card ${selectedLevelId === 'shapes' ? 'active' : ''}`}
            onClick={() => onSelectLevelId('shapes')}
          >
            <span className="sm-level-icon">🟩🔺</span>
            <span className="sm-level-name">Bangun Datar (Bentuk)</span>
            <span className="sm-level-desc">Segitiga, Persegi, Segi Enam, Panjang</span>
          </div>

          <div
            className={`sm-level-card ${selectedLevelId === 'animals_plants' ? 'active' : ''}`}
            onClick={() => onSelectLevelId('animals_plants')}
          >
            <span className="sm-level-icon">🐱🌿</span>
            <span className="sm-level-name">Hewan & Tumbuhan</span>
            <span className="sm-level-desc">Kucing, Ikan, Bunga, Pohon, Padi</span>
          </div>

          <div
            className={`sm-level-card ${selectedLevelId === 'living_nonliving' ? 'active' : ''}`}
            onClick={() => onSelectLevelId('living_nonliving')}
          >
            <span className="sm-level-icon">🐦🪨</span>
            <span className="sm-level-name">Benda Hidup & Mati</span>
            <span className="sm-level-desc">Makhluk hidup vs Benda tak hidup</span>
          </div>

          <div
            className={`sm-level-card ${selectedLevelId === 'word_pairs' ? 'active' : ''}`}
            onClick={() => onSelectLevelId('word_pairs')}
          >
            <span className="sm-level-icon">☀️🧊</span>
            <span className="sm-level-name">Pasangan Kata</span>
            <span className="sm-level-desc">Besar/Kecil, Panas/Dingin</span>
          </div>
        </div>

        {/* Audio control & sound */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', background: '#f8fafc', padding: '8px 16px', borderRadius: '16px', border: '2px solid #e2e8f0' }}>
          <span style={{ fontSize: '13px', fontWeight: 800, color: '#475569' }}>
            Efek Suara & Narasi Suara
          </span>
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
              color: soundEnabled ? '#2b8a3e' : '#fa5252',
            }}
          >
            {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            <span>{soundEnabled ? 'Suara Aktif' : 'Mute'}</span>
          </button>
        </div>

        {/* Gesture Guide Hint */}
        <div style={{ background: '#eafbf5', border: '2px solid #9fe8cb', borderRadius: '14px', padding: '10px 16px', marginBottom: '22px', display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left' }}>
          <Hand size={30} color="#0ca678" />
          <div style={{ fontSize: '13px', color: '#087f5b', fontWeight: 700, lineHeight: 1.4 }}>
            <strong>Cara Bermain:</strong> Arahkan ujung telunjuk ke objek di tengah, lakukan pinch (👌 satukan jempol & telunjuk) untuk mengambil, geser ke kategori monster tujuan, lalu buka jari untuk menyuapi monster!
          </div>
        </div>

        {/* Start Button */}
        <button className="sm-btn-primary" onClick={onStart}>
          <Play size={24} fill="#ffffff" />
          <span>Mulai Bermain</span>
          <Sparkles size={22} />
        </button>
      </div>
    </div>
  );
};
