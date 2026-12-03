import React from 'react';
import { Play, BookOpen, Camera, LayoutGrid, Link2 } from 'lucide-react';

interface StartScreenProps {
  onStart: () => void;
  onLevelSelect: () => void;
  onCameraSetup: () => void;
  onOpenHub: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart, onLevelSelect, onCameraSetup, onOpenHub }) => (
  <div style={{ position: 'absolute', inset: 0, zIndex: 40, background: 'linear-gradient(180deg, #bae6fd 0%, #eff6ff 60%, #dbeafe 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center' }}>
    <div style={{ background: '#1e3a8a', color: '#ffffff', border: '2.5px solid #0f172a', borderRadius: 999, padding: '5px 16px', fontSize: '0.84rem', fontWeight: 900, marginBottom: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <Link2 size={15} />
      <span>AGIMO MOTION-EDU — GAME 6</span>
    </div>

    <h1 style={{ fontSize: 'clamp(2.3rem, 5vw, 3.6rem)', fontWeight: 900, color: '#1d4ed8', textShadow: '3px 3px 0 #fde047, 5px 5px 0 #1e3a8a', marginBottom: 8 }}>
      🌈 MATCH-LINK
    </h1>
    <p style={{ maxWidth: 560, fontSize: '1.1rem', fontWeight: 800, color: '#1e3a8a', marginBottom: 22 }}>
      Tarik kabel pelangi untuk menghubungkan jam analog, kosakata bilingual, panca indra, dan hewan!
    </p>

    <div style={{ background: '#ffffff', border: '3px solid #1e3a8a', borderRadius: 20, padding: '14px 22px', boxShadow: '0 5px 0 #1e3a8a', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 20, marginBottom: 24 }}>
      <Chip emoji="👌" label="JEPIT KARTU" sub="Pilih kartu kiri / kanan" />
      <Chip emoji="🌈" label="TARIK KABEL" sub="Sambungkan ke pasangan" />
      <Chip emoji="🔊" label="DENGERIN SUARA" sub="Pelafalan otomatis!" />
    </div>

    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
      <button onClick={onStart} className="tactile-btn" style={btn('#22c55e', '#15803d')}><Play size={20} fill="#0f172a" /><span>MULAI BERMAIN</span></button>
      <button onClick={onLevelSelect} className="tactile-btn" style={btn('#fde047', '#ca8a04')}><BookOpen size={19} /><span>PILIH LEVEL</span></button>
      <button onClick={onCameraSetup} className="tactile-btn" style={btn('#38bdf8', '#0284c7')}><Camera size={19} /><span>KAMERA</span></button>
      <button onClick={onOpenHub} className="tactile-btn" style={btn('#fb923c', '#c2410c')}><LayoutGrid size={19} /><span>MENU AGIMO</span></button>
    </div>
  </div>
);

const Chip: React.FC<{ emoji: string; label: string; sub: string }> = ({ emoji, label, sub }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left' }}>
    <span style={{ fontSize: '1.7rem' }}>{emoji}</span>
    <div>
      <div style={{ fontSize: '0.72rem', fontWeight: 900, color: '#1d4ed8' }}>{label}</div>
      <div style={{ fontSize: '0.92rem', fontWeight: 900 }}>{sub}</div>
    </div>
  </div>
);

function btn(bg: string, shadow: string): React.CSSProperties {
  return {
    background: bg,
    color: '#0f172a',
    border: '3px solid #1e3a8a',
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
