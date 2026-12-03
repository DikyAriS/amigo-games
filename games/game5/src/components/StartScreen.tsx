import React from 'react';
import { Play, BookOpen, Camera, LayoutGrid, Hand } from 'lucide-react';

interface StartScreenProps {
  onStart: () => void;
  onLevelSelect: () => void;
  onCameraSetup: () => void;
  onOpenHub: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  onStart,
  onLevelSelect,
  onCameraSetup,
  onOpenHub,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 40,
        background: 'linear-gradient(180deg, #fffbeb 0%, #fef3c7 55%, #dcfce7 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          background: '#e53935',
          color: '#ffffff',
          border: '2.5px solid #2d1e12',
          borderRadius: 999,
          padding: '5px 16px',
          fontSize: '0.84rem',
          fontWeight: 900,
          boxShadow: '0 3px 0 #2d1e12',
          marginBottom: 12,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <Hand size={15} />
        <span>AGIMO MOTION-EDU — GAME 5</span>
      </div>

      <h1
        style={{
          fontSize: 'clamp(2.3rem, 5vw, 3.6rem)',
          fontWeight: 900,
          color: '#e53935',
          textShadow: '3px 3px 0 #fde047, 5px 5px 0 #2d1e12',
          marginBottom: 8,
        }}
      >
        🖐️ FINGER-COUNT
      </h1>
      <p style={{ maxWidth: 560, fontSize: '1.1rem', fontWeight: 800, color: '#451a03', marginBottom: 22 }}>
        Hitung buah & hewan di kebun ceria lalu angkat jari aslimu (1–10) di depan kamera!
      </p>

      <div
        style={{
          background: '#ffffff',
          border: '3px solid #2d1e12',
          borderRadius: 20,
          padding: '14px 22px',
          boxShadow: '0 5px 0 #2d1e12',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 20,
          marginBottom: 24,
        }}
      >
        <Chip emoji="🍎" label="HITUNG BUAH" sub="Di dalam keranjang" />
        <Chip emoji="🖐️" label="ANGKAT JARI" sub="1 atau 2 Tangan (1–10)" />
        <Chip emoji="⏱️" label="TAHAN 1 DETIK" sub="Untuk Mengunci Jawaban" />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
        <button onClick={onStart} className="tactile-btn" style={btnStyle('#22c55e', '#15803d')}>
          <Play size={20} fill="#0f172a" />
          <span>MULAI BERMAIN</span>
        </button>
        <button onClick={onLevelSelect} className="tactile-btn" style={btnStyle('#fde047', '#ca8a04')}>
          <BookOpen size={19} />
          <span>PILIH LEVEL</span>
        </button>
        <button onClick={onCameraSetup} className="tactile-btn" style={btnStyle('#38bdf8', '#0284c7')}>
          <Camera size={19} />
          <span>KAMERA</span>
        </button>
        <button onClick={onOpenHub} className="tactile-btn" style={btnStyle('#fb923c', '#c2410c')}>
          <LayoutGrid size={19} />
          <span>MENU AGIMO</span>
        </button>
      </div>
    </div>
  );
};

const Chip: React.FC<{ emoji: string; label: string; sub: string }> = ({ emoji, label, sub }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left' }}>
    <span style={{ fontSize: '1.7rem' }}>{emoji}</span>
    <div>
      <div style={{ fontSize: '0.72rem', fontWeight: 900, color: '#e53935' }}>{label}</div>
      <div style={{ fontSize: '0.92rem', fontWeight: 900 }}>{sub}</div>
    </div>
  </div>
);

function btnStyle(bg: string, shadow: string): React.CSSProperties {
  return {
    background: bg,
    color: '#0f172a',
    border: '3px solid #2d1e12',
    borderRadius: 16,
    padding: '12px 22px',
    fontSize: '1.05rem',
    fontWeight: 900,
    boxShadow: `0 4px 0 ${shadow}`,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  };
}
