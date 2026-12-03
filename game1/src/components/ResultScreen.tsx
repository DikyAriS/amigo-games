import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, Home, Award, Star } from 'lucide-react';

interface ResultScreenProps {
  score: number;
  totalQuestions: number;
  correctCount: number;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  score,
  totalQuestions,
  correctCount,
  onPlayAgain,
  onGoHome,
}) => {
  const accuracy = Math.round((correctCount / totalQuestions) * 100);

  // Determine star rating (1 to 3 stars)
  let stars = 1;
  if (accuracy >= 80) stars = 3;
  else if (accuracy >= 50) stars = 2;

  useEffect(() => {
    // Fire festive victory confetti
    const duration = 2.5 * 1000;
    const animationEnd = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
      });

      if (Date.now() < animationEnd) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  }, []);

  return (
    <div className="modal-overlay">
      <div className="cartoon-card" style={{ maxWidth: '580px' }}>
        <div style={{ marginBottom: '12px' }}>
          <Award size={64} color="#f59f00" style={{ margin: '0 auto' }} />
        </div>

        <h2 className="cartoon-title" style={{ fontSize: '38px', color: '#f59f00' }}>
          HEBAT SEKALI!
        </h2>
        <p className="cartoon-subtitle" style={{ marginBottom: '20px' }}>
          Kamu telah menyelesaikan semua balon pertanyaan!
        </p>

        {/* 3 Stars display */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '24px' }}>
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              style={{
                transform: s === 2 ? 'scale(1.25) translateY(-8px)' : 'scale(1)',
                transition: 'all 0.3s ease',
              }}
            >
              <Star
                size={48}
                fill={s <= stars ? '#ffd43b' : '#e2e8f0'}
                color={s <= stars ? '#f59f00' : '#cbd5e1'}
                strokeWidth={2.5}
              />
            </div>
          ))}
        </div>

        {/* Statistics Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px',
            marginBottom: '28px',
            background: '#f8fafc',
            padding: '16px',
            borderRadius: '20px',
            border: '2px solid #e2e8f0',
          }}
        >
          <div>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#64748b' }}>TOTAL SKOR</div>
            <div style={{ fontSize: '28px', fontWeight: 900, color: '#e03131' }}>{score}</div>
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#64748b' }}>BENAR</div>
            <div style={{ fontSize: '28px', fontWeight: 900, color: '#2b8a3e' }}>
              {correctCount} / {totalQuestions}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#64748b' }}>AKURASI</div>
            <div style={{ fontSize: '28px', fontWeight: 900, color: '#1971c2' }}>{accuracy}%</div>
          </div>
        </div>

        {/* Navigation Action Buttons */}
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
          <button className="btn-secondary-cartoon" onClick={onGoHome} style={{ fontSize: '18px' }}>
            <Home size={20} style={{ marginRight: '6px' }} />
            <span>Pilih Mode</span>
          </button>

          <button className="btn-primary-cartoon" onClick={onPlayAgain} style={{ fontSize: '22px' }}>
            <RotateCcw size={22} style={{ marginRight: '6px' }} />
            <span>Main Lagi</span>
          </button>
        </div>
      </div>
    </div>
  );
};
