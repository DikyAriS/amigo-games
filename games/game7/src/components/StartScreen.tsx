import React from 'react';
import { Play, BookOpen, Camera, LayoutGrid, Scale } from 'lucide-react';

interface StartScreenProps {
  onStart: () => void;
  onLevelSelect: () => void;
  onCameraSetup: () => void;
  onOpenHub: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart, onLevelSelect, onCameraSetup, onOpenHub }) => (
  <div style={{ position: 'absolute', inset: 0, zIndex: 40, background: 'linear-gradient(180deg, #fdf8f2 0%, #ccfbf1 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center' }}>
    <div style={{ background: '#0d9488', color: '#ffffff', border: '2.5px solid #0f172a', borderRadius: 999, padding: '5px 16px', fontSize: '0.84rem', fontWeight: 900, marginBottom: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <Scale size={15} />
      <span>AGIMO MOTION-EDU — GAME 7</span>
    </div>
    <h1 style={{ fontSize: 'clamp(2.3rem, 5vw, 3.5rem)', fontWeight: 900, color: '#0f766e', textShadow: '3px 3px 0 #fde047, 5px 5px 0 #0f172a', marginBottom: 8 }}>
      ⚖️ BALANCE-QUEST
    </h1>
    <p style={{ maxWidth: 560, fontSize: '1.1rem', fontWeight: 800, color: '#134e4a', marginBottom: 22 }}>
      Seimbangkan timbangan logika, bandingkan &lt; = &gt;, dan sajikan pecahan kue &amp; pizza!
    </p>
    <div style={{ background: '#ffffff', border: '3px solid #0f172a', borderRadius: 20, padding: '14px 22px', boxShadow: '0 5px 0 #0f172a', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 20, marginBottom: 24 }}>
      <Chip emoji="⚖️" label="SEIMBANGKAN" sub="Taruh beban ke timbangan" />
      <Chip emoji="🔣" label="BANDINGKAN" sub="Pilih simbol < = >" />
      <Chip emoji="🍕" label="PECAHAN" sub="Susun potongan pizza" />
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
      <div style={{ fontSize: '0.72rem', fontWeight: 900, color: '#0d9488' }}>{label}</div>
      <div style={{ fontSize: '0.92rem', fontWeight: 900 }}>{sub}</div>
    </div>
  </div>
);

function btn(bg: string, shadow: string): React.CSSProperties {
  return { background: bg, color: '#0f172a', border: '3px solid #0f172a', borderRadius: 16, padding: '12px 22px', fontSize: '1.05rem', fontWeight: 900, boxShadow: `0 4px 0 ${shadow}`, display: 'flex', alignItems: 'center', gap: 8 };
}
