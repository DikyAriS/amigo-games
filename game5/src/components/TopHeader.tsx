import React from 'react';
import { Volume2, VolumeX, Music, Pause, LayoutGrid } from 'lucide-react';
import { FingerLevel, FingerRound, FingerTrackingState } from '../types/game';
import { SoundManager } from '../audio/soundManager';

interface TopHeaderProps {
  level: FingerLevel;
  round: FingerRound;
  roundIndex: number;
  score: number;
  streak: number;
  fingerState: FingerTrackingState;
  holdCount: number;
  holdProgress: number;
  feedback: { type: 'correct' | 'wrong'; text: string } | null;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onSelectNumber: (n: number) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onPause: () => void;
  onOpenHub: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  level,
  round,
  roundIndex,
  score,
  streak,
  fingerState,
  holdCount,
  holdProgress,
  feedback,
  soundEnabled,
  musicEnabled,
  onSelectNumber,
  onToggleSound,
  onToggleMusic,
  onPause,
  onOpenHub,
}) => {
  return (
    <>
      {/* Top HUD */}
      <div
        style={{
          position: 'absolute',
          top: 66,
          left: 18,
          right: 18,
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: '#fffdf7',
            border: '3px solid #2d1e12',
            borderRadius: 18,
            padding: '7px 16px 7px 10px',
            boxShadow: '0 4px 0 #2d1e12',
            minWidth: 0,
          }}
        >
          <button
            onClick={() => SoundManager.getInstance().speakInstruction(round.speechText)}
            className="tactile-btn"
            title="Dengarkan Soal"
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: '#fbbf24',
              border: '2.5px solid #2d1e12',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Volume2 size={20} />
          </button>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 900, color: '#e53935' }}>
              {level.title} • Soal {roundIndex + 1}/{level.rounds.length}
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {round.promptText}
            </div>
          </div>
        </div>

        <div style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <div
            className="tabular-nums"
            style={{
              background: '#fef08a',
              border: '3px solid #2d1e12',
              borderRadius: 16,
              padding: '6px 14px',
              fontWeight: 900,
              boxShadow: '0 4px 0 #2d1e12',
            }}
          >
            ⭐ {score} {streak > 1 ? `• 🔥${streak}` : ''}
          </div>
          <button onClick={onToggleSound} className="tactile-btn" style={iconBtn('#ffffff')} title="Efek Suara">
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <button onClick={onToggleMusic} className="tactile-btn" style={iconBtn(musicEnabled ? '#fde047' : '#e2e8f0')} title="Musik">
            <Music size={18} />
          </button>
          <button onClick={onOpenHub} className="tactile-btn" style={iconBtn('#fb923c')} title="Menu AGIMO">
            <LayoutGrid size={18} />
          </button>
          <button onClick={onPause} className="tactile-btn" style={iconBtn('#f87171')} title="Jeda">
            <Pause size={18} />
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          style={{
            position: 'absolute',
            top: 136,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 25,
            background: feedback.type === 'correct' ? '#22c55e' : '#fef08a',
            color: '#0f172a',
            border: '3px solid #2d1e12',
            borderRadius: 999,
            padding: '7px 20px',
            fontWeight: 900,
            fontSize: '1.05rem',
            boxShadow: '0 4px 0 #2d1e12',
          }}
        >
          {feedback.text}
        </div>
      )}

      {/* Bottom 10-Finger Meter + Number Fallback Bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 12,
          left: 18,
          right: 196,
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          background: 'rgba(255, 250, 240, 0.96)',
          border: '3px solid #2d1e12',
          borderRadius: 20,
          padding: '8px 14px',
          boxShadow: '0 5px 0 #2d1e12',
        }}
      >
        {/* Live finger count gauge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div
            className="tabular-nums"
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: holdProgress > 0 ? '#dcfce7' : '#fef3c7',
              border: '3px solid #2d1e12',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.35rem',
              fontWeight: 900,
              color: '#15803d',
              position: 'relative',
            }}
          >
            {fingerState.source === 'webcam' ? fingerState.totalFingers : holdCount || '🖐️'}
            {holdProgress > 0 && (
              <svg
                width="54"
                height="54"
                viewBox="0 0 54 54"
                style={{ position: 'absolute', inset: -6, transform: 'rotate(-90deg)', pointerEvents: 'none' }}
              >
                <circle
                  cx="27"
                  cy="27"
                  r="24"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="4.5"
                  strokeDasharray={150.8}
                  strokeDashoffset={150.8 * (1 - holdProgress)}
                  strokeLinecap="round"
                />
              </svg>
            )}
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', fontWeight: 900, color: '#92400e' }}>JARI / PILIH ANGKA</div>
            <div style={{ fontSize: '0.84rem', fontWeight: 800 }}>
              {fingerState.source === 'webcam'
                ? `${fingerState.totalFingers} jari terangkat`
                : 'Klik angka atau tekan 1–0'}
            </div>
          </div>
        </div>

        {/* Tactile 1–10 number buttons */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'flex-end' }}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
            <button
              key={num}
              data-finger-btn={num}
              onClick={() => onSelectNumber(num)}
              className="tactile-btn tabular-nums"
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                border: '2.5px solid #2d1e12',
                background: holdCount === num ? '#22c55e' : '#fef08a',
                color: '#0f172a',
                fontWeight: 900,
                fontSize: '1.05rem',
                boxShadow: '0 3px 0 #b45309',
              }}
            >
              {num}
            </button>
          ))}
        </div>
      </div>
    </>
  );
};

function iconBtn(bg: string): React.CSSProperties {
  return {
    width: 40,
    height: 40,
    borderRadius: 13,
    background: bg,
    color: '#0f172a',
    border: '2.5px solid #2d1e12',
    boxShadow: '0 3px 0 #2d1e12',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  };
}
