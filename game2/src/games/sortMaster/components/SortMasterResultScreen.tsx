import React, { useEffect } from 'react';
import { SortMasterStats } from '../../../types/sortMaster';
import confetti from 'canvas-confetti';
import { RotateCcw, Grid, Home, Sparkles } from 'lucide-react';

interface SortMasterResultScreenProps {
  stats: SortMasterStats;
  onPlayAgain: () => void;
  onChooseLevel: () => void;
  onBackToMenu: () => void;
}

export const SortMasterResultScreen: React.FC<SortMasterResultScreenProps> = ({
  stats,
  onPlayAgain,
  onChooseLevel,
  onBackToMenu,
}) => {
  useEffect(() => {
    // Launch festive confetti celebration!
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#40c057', '#339af0', '#ffd43b', '#ff6b6b', '#da77f2', '#38d9a9'],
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

  // Stars calculation based on accuracy
  const starsCount = stats.accuracy >= 90 ? 3 : stats.accuracy >= 60 ? 2 : 1;

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return mins > 0 ? `${mins}m ${s}s` : `${s} detik`;
  };

  return (
    <div className="sm-modal-backdrop">
      <div className="sm-cartoon-card" style={{ maxWidth: '600px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '8px', fontSize: '42px' }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <span
              key={i}
              style={{
                filter: i < starsCount ? 'none' : 'grayscale(100%) opacity(0.35)',
                transform: i === 1 ? 'scale(1.2)' : 'none',
                transition: 'all 0.3s ease',
              }}
            >
              ⭐
            </span>
          ))}
        </div>

        <h2 className="sm-title-main" style={{ fontSize: '36px' }}>
          {starsCount === 3 ? 'LUAR BIASA! 🏆' : starsCount === 2 ? 'HEBAT SEKALI! 🌟' : 'PINTAR! AYO TERUS BELAJAR! 👍'}
        </h2>
        <p className="sm-subtitle" style={{ marginBottom: '20px' }}>
          Kamu telah menyelesaikan materi: <strong>{stats.levelName}</strong>
        </p>

        {/* Stats Grid */}
        <div className="sm-stats-grid">
          <div className="sm-stat-box">
            <span className="sm-stat-val">{stats.score}</span>
            <span className="sm-stat-lbl">Skor Akhir</span>
          </div>

          <div className="sm-stat-box">
            <span className="sm-stat-val" style={{ color: '#2b8a3e' }}>
              {stats.accuracy}%
            </span>
            <span className="sm-stat-lbl">Ketepatan</span>
          </div>

          <div className="sm-stat-box">
            <span className="sm-stat-val" style={{ color: '#339af0' }}>
              {stats.totalCorrect}
            </span>
            <span className="sm-stat-lbl">Objek Benar</span>
          </div>

          <div className="sm-stat-box">
            <span className="sm-stat-val" style={{ color: '#d9480f' }}>
              {formatSeconds(stats.elapsedSeconds)}
            </span>
            <span className="sm-stat-lbl">Waktu</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
          <button className="sm-btn-primary" onClick={onPlayAgain} style={{ width: '100%', maxWidth: '380px' }}>
            <RotateCcw size={22} />
            <span>Main Lagi Level Ini</span>
            <Sparkles size={20} />
          </button>

          <div style={{ display: 'flex', gap: '12px', width: '100%', maxWidth: '380px' }}>
            <button className="sm-btn-secondary" onClick={onChooseLevel} style={{ flex: 1, justifyContent: 'center' }}>
              <Grid size={18} />
              <span>Pilih Materi Lain</span>
            </button>

            <button className="sm-btn-outline" onClick={onBackToMenu} style={{ flex: 1, justifyContent: 'center' }}>
              <Home size={18} />
              <span>Menu AGIMO</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
