import React from 'react';
import { Volume2, VolumeX, Music, X, Camera, Eye } from 'lucide-react';
import { Question } from '../../../types/game';

interface TopHeaderProps {
  question: Question | null;
  questionIndex: number;
  totalQuestions: number;
  score: number;
  streak: number;
  soundEnabled: boolean;
  musicEnabled: boolean;
  showPiP: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onTogglePiP: () => void;
  onExit: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  question,
  questionIndex,
  totalQuestions,
  score,
  streak,
  soundEnabled,
  musicEnabled,
  showPiP,
  onToggleSound,
  onToggleMusic,
  onTogglePiP,
  onExit,
}) => {
  const progressPercent = totalQuestions > 0 ? Math.round(((questionIndex + 1) / totalQuestions) * 100) : 0;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (circumference * progressPercent) / 100;

  // Text in top-left badge
  const badgeDisplay = question ? (question.mode === 'letters' ? question.correctAnswer : question.badgeText) : '?';

  return (
    <div className="top-header-overlay">
      {/* Top Left: Circular Badge with Progress Ring (matching image.png) */}
      <div className="target-badge-container">
        <div className="target-badge">
          {/* Circular progress ring */}
          <svg className="target-badge-svg-ring" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="rgba(255, 255, 255, 0.25)"
              strokeWidth="7"
              fill="transparent"
            />
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="url(#progressGrad)"
              strokeWidth="7"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              style={{ transition: 'stroke-dashoffset 0.4s ease' }}
            />
            <defs>
              <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#40c057" />
                <stop offset="50%" stopColor="#82c91e" />
                <stop offset="100%" stopColor="#fab005" />
              </linearGradient>
            </defs>
          </svg>

          <span className="target-badge-letter">{badgeDisplay}</span>
          <span className="target-badge-percent">{progressPercent}%</span>
        </div>

        {/* Score pill */}
        <div className="score-pill">
          <span style={{ fontSize: '20px' }}>⭐</span>
          <span className="score-number">{score}</span>
          {streak > 1 && (
            <span style={{ fontSize: '12px', background: '#ff6b6b', color: '#fff', padding: '2px 6px', borderRadius: '10px', fontWeight: 800 }}>
              x{streak}
            </span>
          )}
        </div>
      </div>

      {/* Top Center: Carved Wooden Signboard (matching image.png) */}
      <div className="wooden-plaque-board">
        <div className="wooden-plaque-inner">
          <h1 className="wooden-plaque-text">
            {question ? question.prompt : 'POP THE BALLOONS!'}
          </h1>
        </div>
      </div>

      {/* Top Right: Sound, Music, PiP controls & Glossy Red X button (matching image.png) */}
      <div className="top-right-controls">
        <button
          className="glossy-icon-btn"
          onClick={onToggleSound}
          title={soundEnabled ? 'Mute Efek Suara' : 'Nyalakan Efek Suara'}
        >
          {soundEnabled ? <Volume2 size={22} /> : <VolumeX size={22} color="#fa5252" />}
        </button>

        <button
          className="glossy-icon-btn"
          onClick={onToggleMusic}
          title={musicEnabled ? 'Matikan Musik' : 'Nyalakan Musik'}
        >
          <Music size={22} color={musicEnabled ? '#15aabf' : '#868e96'} />
        </button>

        <button
          className="glossy-icon-btn"
          onClick={onTogglePiP}
          title={showPiP ? 'Sembunyikan Kamera' : 'Tampilkan Kamera'}
        >
          {showPiP ? <Camera size={22} color="#2b8a3e" /> : <Eye size={22} />}
        </button>

        {/* Red Glossy X Button */}
        <button
          className="glossy-close-btn"
          onClick={onExit}
          title="Keluar / Jeda"
        >
          <X size={34} strokeWidth={3.5} />
        </button>
      </div>
    </div>
  );
};
