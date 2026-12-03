import React from 'react';
import { Volume2, VolumeX, Music, Pause, LayoutGrid, RotateCcw, Sparkles } from 'lucide-react';
import { PaintColor, TraceControlMode, TraceLevel } from '../types/game';
import { MAGIC_PAINT_COLORS } from '../data/traceLevels';
import { SoundManager } from '../audio/soundManager';

interface TopHeaderProps {
  level: TraceLevel;
  score: number;
  completedStrokes: number;
  totalStrokes: number;
  activeStrokeLabel: string;
  controlMode: TraceControlMode;
  selectedColor: PaintColor;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onSelectColor: (c: PaintColor) => void;
  onToggleControlMode: () => void;
  onResetStroke: () => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onPause: () => void;
  onOpenHub: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  level,
  score,
  completedStrokes,
  totalStrokes,
  activeStrokeLabel,
  controlMode,
  selectedColor,
  soundEnabled,
  musicEnabled,
  onSelectColor,
  onToggleControlMode,
  onResetStroke,
  onToggleSound,
  onToggleMusic,
  onPause,
  onOpenHub,
}) => {
  return (
    <>
      {/* Top Bar */}
      <div
        style={{
          position: 'absolute',
          top: 12,
          left: 16,
          right: 16,
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          pointerEvents: 'none',
        }}
      >
        {/* Left: Instruction Plaque + TTS */}
        <div
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: 'rgba(255, 250, 240, 0.96)',
            color: '#1e293b',
            border: '3px solid #78350f',
            borderRadius: 18,
            padding: '7px 14px 7px 10px',
            boxShadow: '0 4px 0 #451a03',
            minWidth: 0,
          }}
        >
          <button
            onClick={() => SoundManager.getInstance().speakInstruction(level.speechInstruction)}
            className="tactile-btn"
            title="Dengarkan Instruksi"
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: '#fbbf24',
              border: '2.5px solid #451a03',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              color: '#451a03',
            }}
          >
            <Volume2 size={20} />
          </button>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 900, color: '#b45309' }}>
              {level.categoryLabel} • {level.phonicsHint}
            </div>
            <div style={{ fontSize: '1rem', fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {level.instruction}
            </div>
          </div>
        </div>

        {/* Right: Score & System Buttons */}
        <div style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <div
            className="tabular-nums"
            style={{
              background: '#fef3c7',
              color: '#451a03',
              border: '3px solid #78350f',
              borderRadius: 16,
              padding: '6px 14px',
              fontWeight: 900,
              fontSize: '0.95rem',
              boxShadow: '0 4px 0 #451a03',
            }}
          >
            ⭐ {score} • Goresan {Math.min(completedStrokes + 1, totalStrokes)}/{totalStrokes}
          </div>

          <button
            onClick={onToggleSound}
            className="tactile-btn"
            title="Suara Efek"
            style={iconBtnStyle('#ffffff')}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          <button
            onClick={onToggleMusic}
            className="tactile-btn"
            title="Musik Latar"
            style={iconBtnStyle(musicEnabled ? '#fde047' : '#e2e8f0')}
          >
            <Music size={18} />
          </button>

          <button
            onClick={onOpenHub}
            className="tactile-btn"
            title="Menu AGIMO"
            style={iconBtnStyle('#fb923c')}
          >
            <LayoutGrid size={18} />
          </button>

          <button
            onClick={onPause}
            className="tactile-btn"
            title="Jeda"
            style={iconBtnStyle('#f87171')}
          >
            <Pause size={18} />
          </button>
        </div>
      </div>

      {/* Left Easel Side Palette: Paint Pots & Mode */}
      <div
        style={{
          position: 'absolute',
          left: 16,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          background: 'rgba(255, 250, 240, 0.95)',
          border: '3px solid #78350f',
          borderRadius: 22,
          padding: '12px 10px',
          boxShadow: '0 5px 0 #451a03',
          color: '#1e293b',
          width: 175,
        }}
      >
        <div style={{ fontSize: '0.78rem', fontWeight: 900, color: '#78350f', textAlign: 'center' }}>
          🎨 WARNA KUAS
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          {MAGIC_PAINT_COLORS.map((c) => {
            const active = c.id === selectedColor.id;
            return (
              <button
                key={c.id}
                onClick={() => onSelectColor(c)}
                className="tactile-btn"
                title={c.name}
                style={{
                  height: 32,
                  borderRadius: 10,
                  background: c.hex,
                  border: active ? '3px solid #0f172a' : '2px solid #78350f',
                  boxShadow: active ? '0 0 0 2px #fde047' : 'none',
                }}
              />
            );
          })}
        </div>

        <div style={{ height: 2, background: '#e7d5be', margin: '2px 0' }} />

        <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#64748b', lineHeight: 1.3 }}>
          Langkah aktif:
          <div style={{ color: '#0f172a', fontWeight: 900, marginTop: 2 }}>{activeStrokeLabel}</div>
        </div>

        <button
          onClick={onToggleControlMode}
          className="tactile-btn"
          style={{
            background: controlMode === 'touch' ? '#dcfce7' : '#fef3c7',
            border: '2px solid #451a03',
            borderRadius: 12,
            padding: '7px 8px',
            fontSize: '0.74rem',
            fontWeight: 900,
            color: '#0f172a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
          }}
        >
          <Sparkles size={14} />
          <span>{controlMode === 'touch' ? 'Mode: Sentuh Mudah' : 'Mode: Jepit / Tahan'}</span>
        </button>

        <button
          onClick={onResetStroke}
          className="tactile-btn"
          style={{
            background: '#f1f5f9',
            border: '2px solid #451a03',
            borderRadius: 12,
            padding: '7px 8px',
            fontSize: '0.76rem',
            fontWeight: 900,
            color: '#0f172a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
          }}
        >
          <RotateCcw size={14} />
          <span>Ulangi Goresan</span>
        </button>
      </div>
    </>
  );
};

function iconBtnStyle(bg: string): React.CSSProperties {
  return {
    width: 40,
    height: 40,
    borderRadius: 13,
    background: bg,
    color: '#0f172a',
    border: '2.5px solid #451a03',
    boxShadow: '0 3px 0 #451a03',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  };
}
