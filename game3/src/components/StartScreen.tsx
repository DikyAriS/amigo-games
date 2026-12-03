import React from 'react';
import { Play, Sparkles, BookOpen, LayoutGrid, Camera } from 'lucide-react';

interface StartScreenProps {
  onStartGame: () => void;
  onOpenLevelSelect: () => void;
  onOpenAgimoHub: () => void;
  onOpenSetup: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  onStartGame,
  onOpenLevelSelect,
  onOpenAgimoHub,
  onOpenSetup,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 40,
        background: 'linear-gradient(180deg, #38bdf8 0%, #0284c7 50%, #0369a1 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        color: '#ffffff',
      }}
    >
      {/* Decorative ambient bubbles */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
          opacity: 0.35,
        }}
      >
        <span style={{ position: 'absolute', top: '15%', left: '10%', fontSize: '2.5rem' }}>🫧</span>
        <span style={{ position: 'absolute', top: '40%', right: '12%', fontSize: '3rem' }}>🫧</span>
        <span style={{ position: 'absolute', bottom: '20%', left: '20%', fontSize: '2rem' }}>🫧</span>
        <span style={{ position: 'absolute', top: '70%', right: '25%', fontSize: '2.2rem' }}>🫧</span>
      </div>

      {/* Main Logo & Title Card */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginBottom: 20,
          textAlign: 'center',
        }}
      >
        {/* AGIMO Ecosystem Badge */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.92)',
            color: '#0284c7',
            border: '2.5px solid #000000',
            borderRadius: 20,
            padding: '4px 16px',
            fontSize: '0.85rem',
            fontWeight: 900,
            letterSpacing: '0.08em',
            boxShadow: '0 3px 0 #000000',
            marginBottom: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Sparkles size={16} />
          <span>AGIMO MOTION-EDU — GAME 3</span>
        </div>

        {/* Big Playful Title */}
        <h1
          style={{
            fontSize: '3.6rem',
            fontWeight: 900,
            color: '#fef08a',
            textShadow: '4px 4px 0 #000000, -2px -2px 0 #000000, 2px -2px 0 #000000, -2px 2px 0 #000000',
            letterSpacing: '-0.02em',
            margin: '0 0 4px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
          }}
        >
          <span>🐠</span> STEP-HERO <span>⭐</span>
        </h1>

        <p
          style={{
            fontSize: '1.25rem',
            fontWeight: 800,
            color: '#e0f2fe',
            textShadow: '0 2px 4px rgba(0,0,0,0.4)',
            maxWidth: 520,
            margin: 0,
          }}
        >
          Susun urutan alfabet, angka, daur hidup kupu-kupu, dan pola dengan kontrol gerakan tangan!
        </p>
      </div>

      {/* Gesture Controls Guide Box */}
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          border: '3px solid #000000',
          borderRadius: 20,
          padding: '12px 24px',
          boxShadow: '0 4px 0 #000000',
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          marginBottom: 24,
          color: '#0f172a',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '1.8rem' }}>☝️</span>
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#64748b' }}>ARAHKAN</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 900 }}>Ujung Telunjuk</div>
          </div>
        </div>

        <div style={{ width: 2, height: 32, backgroundColor: '#cbd5e1' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '1.8rem' }}>👌</span>
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#64748b' }}>PINCH (JEPIT)</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 900 }}>Pegang Kartu Ikan</div>
          </div>
        </div>

        <div style={{ width: 2, height: 32, backgroundColor: '#cbd5e1' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '1.8rem' }}>🎯</span>
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#64748b' }}>LEPASKAN</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 900 }}>Ke Slot Urutan</div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {/* Play Now Button */}
        <button
          onClick={onStartGame}
          style={{
            background: '#22c55e',
            color: '#000000',
            border: '3.5px solid #000000',
            borderRadius: 18,
            padding: '14px 34px',
            fontSize: '1.35rem',
            fontWeight: 900,
            cursor: 'pointer',
            boxShadow: '0 5px 0 #15803d',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            transition: 'transform 0.1s ease',
          }}
          onMouseDown={(e) => (e.currentTarget.style.transform = 'translateY(3px)')}
          onMouseUp={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
        >
          <Play size={24} fill="#000000" />
          <span>MULAI BERMAIN</span>
        </button>

        {/* Level Select Button */}
        <button
          onClick={onOpenLevelSelect}
          style={{
            background: '#fef08a',
            color: '#000000',
            border: '3px solid #000000',
            borderRadius: 18,
            padding: '14px 22px',
            fontSize: '1.05rem',
            fontWeight: 900,
            cursor: 'pointer',
            boxShadow: '0 4px 0 #ca8a04',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <BookOpen size={20} />
          <span>PILIH LEVEL</span>
        </button>

        {/* Camera Setup Button */}
        <button
          onClick={onOpenSetup}
          style={{
            background: '#38bdf8',
            color: '#000000',
            border: '3px solid #000000',
            borderRadius: 18,
            padding: '14px 18px',
            fontSize: '1.05rem',
            fontWeight: 900,
            cursor: 'pointer',
            boxShadow: '0 4px 0 #0284c7',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
          title="Uji Webcam & Gerakan"
        >
          <Camera size={20} />
          <span>KAMERA</span>
        </button>

        {/* Menu Game AGIMO Button */}
        <button
          onClick={onOpenAgimoHub}
          style={{
            background: '#fb923c',
            color: '#000000',
            border: '3px solid #000000',
            borderRadius: 18,
            padding: '14px 20px',
            fontSize: '1.05rem',
            fontWeight: 900,
            cursor: 'pointer',
            boxShadow: '0 4px 0 #c2410c',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <LayoutGrid size={20} />
          <span>MENU AGIMO</span>
        </button>
      </div>
    </div>
  );
};
