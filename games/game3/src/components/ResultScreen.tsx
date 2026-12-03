import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, ArrowRight, BookOpen, Star, Award, LayoutGrid } from 'lucide-react';
import { GameStats, StepLevel } from '../types/game';

interface ResultScreenProps {
  currentLevel: StepLevel;
  stats: GameStats;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onRestart: () => void;
  onOpenLevelSelect: () => void;
  onOpenAgimoHub: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  currentLevel,
  stats,
  hasNextLevel,
  onNextLevel,
  onRestart,
  onOpenLevelSelect,
  onOpenAgimoHub,
}) => {
  // Fire celebratory confetti on mount
  useEffect(() => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });

    const timer = setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
      });
    }, 400);

    return () => clearTimeout(timer);
  }, []);

  // Determine star rating (1 to 3 stars)
  const stars = stats.accuracy >= 90 ? 3 : stats.accuracy >= 65 ? 2 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 45,
        background: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        style={{
          background: '#ffffff',
          border: '4.5px solid #000000',
          borderRadius: 32,
          padding: '28px 36px',
          width: '100%',
          maxWidth: 480,
          boxShadow: '0 12px 0 #000000',
          textAlign: 'center',
          color: '#0f172a',
        }}
      >
        {/* Level Complete Badge */}
        <div
          style={{
            background: '#22c55e',
            color: '#000000',
            border: '2.5px solid #000000',
            borderRadius: 14,
            padding: '4px 16px',
            fontSize: '0.85rem',
            fontWeight: 900,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            marginBottom: 10,
            boxShadow: '0 3px 0 #15803d',
          }}
        >
          <Award size={16} />
          <span>LEVEL SELESAI!</span>
        </div>

        {/* Level Title */}
        <h2
          style={{
            fontSize: '2.2rem',
            fontWeight: 900,
            color: '#0284c7',
            margin: '0 0 12px 0',
            letterSpacing: '-0.02em',
          }}
        >
          {currentLevel.title}
        </h2>

        {/* 3 Stars Graphic */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            marginBottom: 20,
          }}
        >
          {[1, 2, 3].map((starIdx) => {
            const isEarned = starIdx <= stars;
            return (
              <div
                key={starIdx}
                style={{
                  width: starIdx === 2 ? 64 : 52,
                  height: starIdx === 2 ? 64 : 52,
                  borderRadius: '50%',
                  background: isEarned ? '#fef08a' : '#e2e8f0',
                  border: '3px solid #000000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 0 #000000',
                  transform: starIdx === 2 ? 'translateY(-6px)' : 'none',
                }}
              >
                <Star
                  size={starIdx === 2 ? 38 : 30}
                  fill={isEarned ? '#eab308' : '#cbd5e1'}
                  color="#000000"
                  strokeWidth={2.2}
                />
              </div>
            );
          })}
        </div>

        {/* Stats Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 10,
            marginBottom: 24,
          }}
        >
          {/* Score */}
          <div
            style={{
              background: '#fef9c3',
              border: '2px solid #000000',
              borderRadius: 14,
              padding: '10px 8px',
            }}
          >
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#854d0e' }}>
              TOTAL SKOR
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#ca8a04' }}>
              {stats.score}
            </div>
          </div>

          {/* Accuracy */}
          <div
            style={{
              background: '#dcfce7',
              border: '2px solid #000000',
              borderRadius: 14,
              padding: '10px 8px',
            }}
          >
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#166534' }}>
              AKURASI
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#15803d' }}>
              {stats.accuracy}%
            </div>
          </div>

          {/* Time Taken */}
          <div
            style={{
              background: '#e0f2fe',
              border: '2px solid #000000',
              borderRadius: 14,
              padding: '10px 8px',
            }}
          >
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#075985' }}>
              WAKTU
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#0284c7' }}>
              {Math.round(stats.timeElapsedSec)}s
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Next Level */}
          {hasNextLevel && (
            <button
              onClick={onNextLevel}
              style={{
                background: '#22c55e',
                color: '#000000',
                border: '3px solid #000000',
                borderRadius: 16,
                padding: '12px 20px',
                fontSize: '1.15rem',
                fontWeight: 900,
                cursor: 'pointer',
                boxShadow: '0 4px 0 #15803d',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <span>Lanjut Level Berikutnya</span>
              <ArrowRight size={20} />
            </button>
          )}

          {/* Replay */}
          <button
            onClick={onRestart}
            style={{
              background: '#fef08a',
              color: '#000000',
              border: '2.5px solid #000000',
              borderRadius: 16,
              padding: '10px 18px',
              fontSize: '1rem',
              fontWeight: 900,
              cursor: 'pointer',
              boxShadow: '0 3px 0 #ca8a04',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <RotateCcw size={18} />
            <span>Mainkan Lagi Level Ini</span>
          </button>

          <div style={{ display: 'flex', gap: 10 }}>
            {/* Level Select */}
            <button
              onClick={onOpenLevelSelect}
              style={{
                flex: 1,
                background: '#38bdf8',
                color: '#000000',
                border: '2.5px solid #000000',
                borderRadius: 14,
                padding: '10px 14px',
                fontSize: '0.9rem',
                fontWeight: 900,
                cursor: 'pointer',
                boxShadow: '0 3px 0 #0284c7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <BookOpen size={16} />
              <span>Pilih Level</span>
            </button>

            {/* Menu AGIMO */}
            <button
              onClick={onOpenAgimoHub}
              style={{
                flex: 1,
                background: '#fb923c',
                color: '#000000',
                border: '2.5px solid #000000',
                borderRadius: 14,
                padding: '10px 14px',
                fontSize: '0.9rem',
                fontWeight: 900,
                cursor: 'pointer',
                boxShadow: '0 3px 0 #c2410c',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <LayoutGrid size={16} />
              <span>Menu AGIMO</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
