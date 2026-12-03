import React, { useState } from 'react';
import { ArrowLeft, Star, CheckCircle2 } from 'lucide-react';
import { ProgressMap, TraceCategory, TraceLevel } from '../types/game';
import { TRACE_LEVELS } from '../data/traceLevels';

interface LevelSelectScreenProps {
  currentLevelId: string;
  progress: ProgressMap;
  onSelectLevel: (level: TraceLevel) => void;
  onBack: () => void;
}

const CATEGORIES: Array<{ id: TraceCategory | 'all'; label: string }> = [
  { id: 'all', label: 'Semua Materi' },
  { id: 'huruf', label: 'Huruf A–F' },
  { id: 'angka', label: 'Angka 1–5' },
  { id: 'bentuk', label: 'Bentuk Dasar' },
  { id: 'garis', label: 'Pra-Menulis' },
];

export const LevelSelectScreen: React.FC<LevelSelectScreenProps> = ({
  currentLevelId,
  progress,
  onSelectLevel,
  onBack,
}) => {
  const [filter, setFilter] = useState<TraceCategory | 'all'>('all');
  const levels = filter === 'all' ? TRACE_LEVELS : TRACE_LEVELS.filter((l) => l.category === filter);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 40,
        background: 'linear-gradient(180deg, #1e214d 0%, #141636 100%)',
        padding: '20px 26px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <button
          onClick={onBack}
          className="tactile-btn"
          style={{
            background: '#fffaf0',
            color: '#0f172a',
            border: '2.5px solid #0f172a',
            borderRadius: 14,
            padding: '8px 16px',
            fontWeight: 900,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            boxShadow: '0 3px 0 #0f172a',
          }}
        >
          <ArrowLeft size={18} />
          <span>Kembali</span>
        </button>

        <h2 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fde047' }}>
          Pilih Kanvas Belajar
        </h2>

        <div style={{ width: 96 }} />
      </div>

      {/* Category Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 16 }}>
        {CATEGORIES.map((c) => {
          const active = filter === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setFilter(c.id)}
              className="tactile-btn"
              style={{
                background: active ? '#fbbf24' : 'rgba(255,255,255,0.12)',
                color: active ? '#0f172a' : '#f8fafc',
                border: '2px solid #0f172a',
                borderRadius: 999,
                padding: '6px 14px',
                fontWeight: 900,
                fontSize: '0.88rem',
              }}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
          gap: 12,
          paddingBottom: 10,
        }}
      >
        {levels.map((lvl) => {
          const rec = progress[lvl.id];
          const isCurrent = lvl.id === currentLevelId;
          return (
            <button
              key={lvl.id}
              onClick={() => onSelectLevel(lvl)}
              className="tactile-btn"
              style={{
                background: isCurrent ? '#fef3c7' : '#fffaf0',
                color: '#0f172a',
                border: isCurrent ? '3.5px solid #f59e0b' : '3px solid #451a03',
                borderRadius: 20,
                padding: 14,
                textAlign: 'left',
                boxShadow: '0 4px 0 #451a03',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '2rem', fontWeight: 900 }}>{lvl.symbol}</span>
                {rec?.completed && <CheckCircle2 size={20} color="#16a34a" />}
              </div>
              <div>
                <div style={{ fontWeight: 900, fontSize: '1.02rem' }}>{lvl.title}</div>
                <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#b45309' }}>{lvl.phonicsHint}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    size={15}
                    fill={(rec?.stars ?? 0) >= s ? '#f59e0b' : 'transparent'}
                    color="#b45309"
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
