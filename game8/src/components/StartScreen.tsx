import React from 'react';
import { Play, BookOpen, Camera, LayoutGrid, Sparkles } from 'lucide-react';

interface StartScreenProps {
  onStart: () => void;
  onLevelSelect: () => void;
  onCameraSetup: () => void;
  onOpenHub: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart, onLevelSelect, onCameraSetup, onOpenHub }) => (
  <div style={{ position: 'absolute', inset: 0, zIndex: 40, background: 'linear-gradient(180deg, #ffedd5 0%, #fff7ed 55%, #dcfce7 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center' }}>
    <div style={{ background: '#f43f5e', color: '#ffffff', border: '2.5px solid #1e293b', borderRadius: 999, padding: '5px 16px', fontSize: '0.84rem', fontWeight: 900, marginBottom: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <Sparkles size={15} />
      <span>AGIMO MOTION-EDU — GAME 8</span>
    </div>
    <h1 style={{ fontSize: 'clamp(2.3rem, 5vw, 3.6rem)', fontWeight: 900, color: '#2563eb', textShadow: '3px 3px 0 #fde047, 5px 5px 0 #1e293b', marginBottom: 8 }}>
      🤟 SIGN-HERO
    </h1>
    <p style={{ maxWidth: 560, fontSize: '1.1rem', fontWeight: 800, color: '#1e293b', marginBottom: 22 }}>
      Taman isyarat ceria untuk belajar bahasa isyarat angka 1–5, huruf dasar, dan salam sehari-hari!
    </p>
    <div style={{ background: '#ffffff', border: '3px solid #1e293b', borderRadius: 20, padding: '14px 22px', boxShadow: '0 5px 0 #1e293b', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 20, marginBottom: 24 }}>
      <Chip emoji="👀" label="LIHAT PANDUAN" sub="Contoh posisi jari" />
      <Chip emoji="✋" label="TIRU ISYARAT" sub="Kamera atau tangan virtual" />
      <Chip emoji="💚" label="TAHAN POSISI" sub="Sampai lingkaran penuh" />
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
      <div style={{ fontSize: '0.72rem', fontWeight: 900, color: '#f43f5e' }}>{label}</div>
      <div style={{ fontSize: '0.92rem', fontWeight: 900 }}>{sub}</div>
    </div>
  </div>
);

function btn(bg: string, shadow: string): React.CSSProperties {
  return { background: bg, color: '#0f172a', border: '3px solid #1e293b', borderRadius: 16, padding: '12px 22px', fontSize: '1.05rem', fontWeight: 900, boxShadow: `0 4px 0 ${shadow}`, display: 'flex', alignItems: 'center', gap: 8 };
}
