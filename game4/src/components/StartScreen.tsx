import React from 'react';
import { Play, BookOpen, Camera, LayoutGrid, Wand2 } from 'lucide-react';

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
        background: 'radial-gradient(circle at 50% 30%, #2e2f6e 0%, #151738 100%)',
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
          background: '#fef3c7',
          color: '#78350f',
          border: '2.5px solid #0f172a',
          borderRadius: 999,
          padding: '5px 16px',
          fontSize: '0.84rem',
          fontWeight: 900,
          boxShadow: '0 3px 0 #0f172a',
          marginBottom: 12,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <Wand2 size={15} />
        <span>AGIMO MOTION-EDU — GAME 4</span>
      </div>

      <h1
        style={{
          fontSize: 'clamp(2.3rem, 5vw, 3.6rem)',
          fontWeight: 900,
          color: '#fde047',
          textShadow: '4px 4px 0 #451a03',
          marginBottom: 8,
        }}
      >
        🪄 TRACE-MAGIC
      </h1>
      <p style={{ maxWidth: 560, fontSize: '1.1rem', fontWeight: 700, color: '#e2e8f0', marginBottom: 22 }}>
        Studio lukis ajaib untuk berlatih menulis huruf, angka, dan bentuk dasar menggunakan jari di udara!
      </p>

      <div
        style={{
          background: '#fffaf0',
          color: '#1e293b',
          border: '3px solid #78350f',
          borderRadius: 20,
          padding: '14px 22px',
          boxShadow: '0 5px 0 #451a03',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 20,
          marginBottom: 24,
        }}
      >
        <GuideChip emoji="☝️" title="ARAHKAN" desc="Ujung Telunjuk / Mouse" />
        <GuideChip emoji="👌" title="JEPIT / TAHAN" desc="Nyalakan Kuas Ajaib" />
        <GuideChip emoji="✨" title="IKUTI KUNANG" desc="Dari Angka 1 ke Akhir" />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
        <button onClick={onStart} className="tactile-btn" style={btnStyle('#22c55e', '#15803d', '#0f172a')}>
          <Play size={20} fill="#0f172a" />
          <span>MULAI BERMAIN</span>
        </button>
        <button onClick={onLevelSelect} className="tactile-btn" style={btnStyle('#fde047', '#ca8a04', '#0f172a')}>
          <BookOpen size={19} />
          <span>PILIH LEVEL</span>
        </button>
        <button onClick={onCameraSetup} className="tactile-btn" style={btnStyle('#38bdf8', '#0284c7', '#0f172a')}>
          <Camera size={19} />
          <span>KAMERA</span>
        </button>
        <button onClick={onOpenHub} className="tactile-btn" style={btnStyle('#fb923c', '#c2410c', '#0f172a')}>
          <LayoutGrid size={19} />
          <span>MENU AGIMO</span>
        </button>
      </div>
    </div>
  );
};

const GuideChip: React.FC<{ emoji: string; title: string; desc: string }> = ({ emoji, title, desc }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left' }}>
    <span style={{ fontSize: '1.7rem' }}>{emoji}</span>
    <div>
      <div style={{ fontSize: '0.72rem', fontWeight: 900, color: '#b45309' }}>{title}</div>
      <div style={{ fontSize: '0.92rem', fontWeight: 900 }}>{desc}</div>
    </div>
  </div>
);

function btnStyle(bg: string, shadow: string, color: string): React.CSSProperties {
  return {
    background: bg,
    color,
    border: '3px solid #0f172a',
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
