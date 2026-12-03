import React from 'react';
import { ArrowRight, RotateCcw, BookOpen, Star, LayoutGrid } from 'lucide-react';
import { GameStats, TraceLevel } from '../types/game';

interface ResultScreenProps {
  level: TraceLevel;
  stats: GameStats;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onRestart: () => void;
  onLevelSelect: () => void;
  onOpenHub: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  level,
  stats,
  hasNextLevel,
  onNextLevel,
  onRestart,
  onLevelSelect,
  onOpenHub,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 50,
        background: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        style={{
          background: '#fffaf0',
          color: '#0f172a',
          border: '4px solid #451a03',
          borderRadius: 30,
          padding: '26px 32px',
          width: '100%',
          maxWidth: 460,
          boxShadow: '0 10px 0 #451a03',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '4rem', marginBottom: 4 }}>{level.rewardEmoji}</div>
        <h2 style={{ fontSize: '1.9rem', fontWeight: 900, color: '#78350f', marginBottom: 4 }}>
          Hebat! {level.title} Selesai!
        </h2>
        <p style={{ fontWeight: 800, color: '#b45309', marginBottom: 14 }}>
          Lukisan berubah menjadi: {level.rewardWord}
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 16 }}>
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              size={34}
              fill={stats.stars >= s ? '#fbbf24' : '#e2e8f0'}
              color="#78350f"
            />
          ))}
        </div>

        <div
          className="tabular-nums"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 10,
            background: '#fef3c7',
            border: '2.5px solid #78350f',
            borderRadius: 16,
            padding: 12,
            marginBottom: 18,
          }}
        >
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#92400e' }}>SKOR</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 900 }}>{stats.score}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#92400e' }}>KERAPIAN</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 900 }}>{stats.accuracy}%</div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#92400e' }}>WAKTU</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 900 }}>{stats.timeElapsedSec}d</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {hasNextLevel && (
            <button onClick={onNextLevel} className="tactile-btn" style={resBtn('#22c55e', '#15803d')}>
              <span>Kanvas Berikutnya</span>
              <ArrowRight size={18} />
            </button>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button onClick={onRestart} className="tactile-btn" style={resBtn('#fde047', '#ca8a04')}>
              <RotateCcw size={17} />
              <span>Ulangi</span>
            </button>
            <button onClick={onLevelSelect} className="tactile-btn" style={resBtn('#38bdf8', '#0284c7')}>
              <BookOpen size={17} />
              <span>Pilih Level</span>
            </button>
          </div>
          <button onClick={onOpenHub} className="tactile-btn" style={resBtn('#fb923c', '#c2410c')}>
            <LayoutGrid size={17} />
            <span>Menu Game AGIMO</span>
          </button>
        </div>
      </div>
    </div>
  );
};

function resBtn(bg: string, shadow: string): React.CSSProperties {
  return {
    background: bg,
    color: '#0f172a',
    border: '2.5px solid #0f172a',
    borderRadius: 14,
    padding: '10px 14px',
    fontWeight: 900,
    fontSize: '0.95rem',
    boxShadow: `0 4px 0 ${shadow}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  };
}
