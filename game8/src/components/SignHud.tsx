import React from 'react';
import { Volume2, VolumeX, Music, Pause, LayoutGrid, CheckCircle2 } from 'lucide-react';
import { FingerPose, ShapeMode, SignLevel, SignPrompt, SignTrackingState } from '../types/game';
import { SoundManager } from '../audio/soundManager';

interface SignHudProps {
  level: SignLevel;
  sign: SignPrompt;
  signIndex: number;
  score: number;
  signState: SignTrackingState;
  holdProgress: number;
  matched: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  virtualPose: FingerPose;
  onToggleVirtualFinger: (finger: 'thumb' | 'index' | 'middle' | 'ring' | 'pinky') => void;
  onSetVirtualShape: (mode: ShapeMode) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onPause: () => void;
  onOpenHub: () => void;
}

export const SignHud: React.FC<SignHudProps> = ({
  level,
  sign,
  signIndex,
  score,
  signState,
  holdProgress,
  matched,
  soundEnabled,
  musicEnabled,
  virtualPose,
  onToggleVirtualFinger,
  onSetVirtualShape,
  onToggleSound,
  onToggleMusic,
  onPause,
  onOpenHub,
}) => {
  const fingerButtons: Array<{ key: 'thumb' | 'index' | 'middle' | 'ring' | 'pinky'; label: string }> = [
    { key: 'thumb', label: 'Jempol' },
    { key: 'index', label: 'Telunjuk' },
    { key: 'middle', label: 'Tengah' },
    { key: 'ring', label: 'Manis' },
    { key: 'pinky', label: 'Kelingking' },
  ];

  const shapeModes: Array<{ mode: ShapeMode; label: string }> = [
    { mode: 'normal', label: 'Normal' },
    { mode: 'close', label: 'Rapat' },
    { mode: 'circle_o', label: 'Lingkaran O' },
    { mode: 'thumbs_up', label: 'Jempol Atas' },
  ];

  return (
    <>
      {/* Top Bar */}
      <div style={{ position: 'absolute', top: 14, left: 18, right: 18, zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, pointerEvents: 'none' }}>
        <div style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: 10, background: '#ffffff', border: '3px solid #1e293b', borderRadius: 18, padding: '7px 14px 7px 10px', boxShadow: '0 4px 0 #1e293b' }}>
          <button onClick={() => SoundManager.getInstance().speakInstruction(sign.speechText)} className="tactile-btn" title="Dengarkan Panduan" style={{ width: 38, height: 38, borderRadius: 12, background: '#fde047', border: '2.5px solid #1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Volume2 size={20} />
          </button>
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 900, color: '#2563eb' }}>{level.title} • Isyarat {signIndex + 1}/{level.signs.length}</div>
            <div style={{ fontSize: '1rem', fontWeight: 900 }}>Tiru Isyarat: {sign.meaning}</div>
          </div>
        </div>

        <div style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="tabular-nums" style={{ background: '#fef08a', border: '3px solid #1e293b', borderRadius: 16, padding: '6px 14px', fontWeight: 900, boxShadow: '0 4px 0 #1e293b' }}>
            ⭐ {score}
          </div>
          <button onClick={onToggleSound} className="tactile-btn" style={iconBtn('#ffffff')}>{soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>
          <button onClick={onToggleMusic} className="tactile-btn" style={iconBtn(musicEnabled ? '#fde047' : '#e2e8f0')}><Music size={18} /></button>
          <button onClick={onOpenHub} className="tactile-btn" style={iconBtn('#fb923c')}><LayoutGrid size={18} /></button>
          <button onClick={onPause} className="tactile-btn" style={iconBtn('#f87171')}><Pause size={18} /></button>
        </div>
      </div>

      {/* Left Guide Card */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 48,
          width: '41%',
          bottom: 124,
          zIndex: 20,
          background: '#ffffff',
          border: '4px solid #1e293b',
          borderRadius: 28,
          padding: '20px 22px',
          boxShadow: '0 8px 0 #1e293b',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ background: '#dbeafe', border: '2px solid #1e293b', borderRadius: 999, padding: '4px 12px', fontSize: '0.8rem', fontWeight: 900, color: '#1d4ed8' }}>
            PANDUAN ISYARAT
          </span>
          {matched && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#15803d', fontWeight: 900, fontSize: '0.9rem' }}>
              <CheckCircle2 size={18} /> {Math.round(holdProgress * 100)}%
            </span>
          )}
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '5rem', lineHeight: 1.05 }}>{sign.emoji}</div>
          <div style={{ fontSize: '3rem', fontWeight: 900, color: '#f43f5e' }}>{sign.label}</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#1e293b' }}>{sign.meaning}</div>
        </div>

        <div style={{ background: '#fff7ed', border: '2.5px solid #1e293b', borderRadius: 16, padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 5 }}>
          {sign.checklist.map((line, i) => (
            <div key={i} style={{ fontSize: '0.88rem', fontWeight: 800, color: '#475569' }}>
              • {line}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Interactive Virtual Hand Simulator (Works seamlessly in Mouse Mode or as quick tester) */}
      <div
        style={{
          position: 'absolute',
          bottom: 12,
          left: 18,
          right: 196,
          zIndex: 22,
          background: 'rgba(255,255,255,0.96)',
          border: '3px solid #1e293b',
          borderRadius: 20,
          padding: '8px 14px',
          boxShadow: '0 4px 0 #1e293b',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#2563eb', marginRight: 4 }}>
            {signState.source === 'webcam' ? 'KAMERA AKTIF:' : 'SIMULATOR JARI:'}
          </span>
          {fingerButtons.map((fb) => {
            const ext = virtualPose[fb.key];
            return (
              <button
                key={fb.key}
                data-virtual-finger={fb.key}
                data-extended={String(ext)}
                onClick={() => onToggleVirtualFinger(fb.key)}
                className="tactile-btn"
                style={{
                  padding: '6px 10px',
                  borderRadius: 10,
                  border: '2px solid #1e293b',
                  background: ext ? '#22c55e' : '#f1f5f9',
                  color: '#0f172a',
                  fontWeight: 900,
                  fontSize: '0.78rem',
                }}
              >
                {fb.label} {ext ? '☝️' : '✊'}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          {shapeModes.map((sm) => {
            const active = virtualPose.shapeMode === sm.mode;
            return (
              <button
                key={sm.mode}
                data-virtual-shape={sm.mode}
                onClick={() => onSetVirtualShape(sm.mode)}
                className="tactile-btn"
                style={{
                  padding: '5px 9px',
                  borderRadius: 10,
                  border: '2px solid #1e293b',
                  background: active ? '#fde047' : '#ffffff',
                  color: '#0f172a',
                  fontWeight: 900,
                  fontSize: '0.74rem',
                }}
              >
                {sm.label}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};

function iconBtn(bg: string): React.CSSProperties {
  return { width: 40, height: 40, borderRadius: 13, background: bg, color: '#0f172a', border: '2.5px solid #1e293b', boxShadow: '0 3px 0 #1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 };
}
