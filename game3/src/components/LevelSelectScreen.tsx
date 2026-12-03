import React from 'react';
import { ArrowLeft, Play, Sparkles } from 'lucide-react';
import { StepLevel } from '../types/game';
import { STEP_HERO_LEVELS } from '../data/levelsData';

interface LevelSelectScreenProps {
  currentLevelId: string;
  onSelectLevel: (level: StepLevel) => void;
  onBack: () => void;
}

export const LevelSelectScreen: React.FC<LevelSelectScreenProps> = ({
  currentLevelId,
  onSelectLevel,
  onBack,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 40,
        background: 'linear-gradient(180deg, #0284c7 0%, #0369a1 100%)',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px 28px',
        color: '#ffffff',
        overflowY: 'auto',
      }}
    >
      {/* Top Bar with Back Button */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
      >
        <button
          onClick={onBack}
          style={{
            background: '#ffffff',
            color: '#000000',
            border: '2.5px solid #000000',
            borderRadius: 14,
            padding: '8px 16px',
            fontSize: '0.95rem',
            fontWeight: 900,
            cursor: 'pointer',
            boxShadow: '0 3px 0 #000000',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <ArrowLeft size={18} />
          <span>KEMBALI</span>
        </button>

        <div style={{ textAlign: 'center' }}>
          <h2
            style={{
              fontSize: '2rem',
              fontWeight: 900,
              color: '#fef08a',
              textShadow: '2px 2px 0 #000000',
              margin: 0,
            }}
          >
            PILIH LEVEL & MATERI
          </h2>
          <span style={{ fontSize: '0.9rem', color: '#e0f2fe', fontWeight: 700 }}>
            Pilih urutan akademis yang ingin kamu pelajari
          </span>
        </div>

        <div style={{ width: 100 }} />
      </div>

      {/* Grid of Levels */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 16,
          padding: '8px 4px 20px 4px',
        }}
      >
        {STEP_HERO_LEVELS.map((lvl) => {
          const isSelected = lvl.id === currentLevelId;
          const isRefLevel = lvl.id === 'alphabet_pqrs';

          return (
            <div
              key={lvl.id}
              onClick={() => onSelectLevel(lvl)}
              style={{
                background: isSelected ? '#fef08a' : '#ffffff',
                border: isSelected ? '3.5px solid #000000' : '2.5px solid #000000',
                borderRadius: 20,
                padding: '16px',
                cursor: 'pointer',
                boxShadow: isSelected ? '0 6px 0 #ca8a04' : '0 4px 0 #000000',
                color: '#0f172a',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'transform 0.1s ease',
                position: 'relative',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-3px)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
            >
              {/* Reference level special badge */}
              {isRefLevel && (
                <div
                  style={{
                    position: 'absolute',
                    top: -10,
                    right: 14,
                    background: '#a855f7',
                    color: '#ffffff',
                    border: '2px solid #000000',
                    borderRadius: 10,
                    padding: '2px 8px',
                    fontSize: '0.7rem',
                    fontWeight: 900,
                    boxShadow: '0 2px 0 #000000',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <Sparkles size={12} />
                  <span>SESUAI GAMBAR</span>
                </div>
              )}

              <div>
                {/* Category & Difficulty */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 900,
                      color: '#0284c7',
                      background: '#e0f2fe',
                      padding: '3px 8px',
                      borderRadius: 8,
                      textTransform: 'uppercase',
                    }}
                  >
                    {lvl.categoryLabel}
                  </span>

                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      color:
                        lvl.difficulty === 'easy'
                          ? '#15803d'
                          : lvl.difficulty === 'medium'
                          ? '#b45309'
                          : '#b91c1c',
                      background:
                        lvl.difficulty === 'easy'
                          ? '#dcfce7'
                          : lvl.difficulty === 'medium'
                          ? '#fef3c7'
                          : '#fee2e2',
                      padding: '3px 8px',
                      borderRadius: 8,
                      textTransform: 'capitalize',
                    }}
                  >
                    {lvl.difficulty}
                  </span>
                </div>

                {/* Level Title */}
                <h3
                  style={{
                    fontSize: '1.25rem',
                    fontWeight: 900,
                    color: '#0f172a',
                    margin: '0 0 4px 0',
                  }}
                >
                  {lvl.title}
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#475569', margin: '0 0 12px 0', fontWeight: 600 }}>
                  {lvl.subtitle}
                </p>

                {/* Items Preview Chips */}
                <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                  {lvl.items.map((it) => (
                    <div
                      key={it.id}
                      style={{
                        background: '#9b48af',
                        color: '#ffffff',
                        border: '1.5px solid #000000',
                        borderRadius: 8,
                        padding: '4px 10px',
                        fontSize: '0.85rem',
                        fontWeight: 900,
                        boxShadow: '0 2px 0 #000000',
                      }}
                    >
                      {it.label}
                    </div>
                  ))}
                </div>
              </div>

              {/* Play Level Button */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  borderTop: '1.5px dashed #cbd5e1',
                  paddingTop: 10,
                }}
              >
                <div
                  style={{
                    background: '#22c55e',
                    color: '#000000',
                    border: '2px solid #000000',
                    borderRadius: 12,
                    padding: '6px 14px',
                    fontSize: '0.88rem',
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    boxShadow: '0 2px 0 #15803d',
                  }}
                >
                  <Play size={14} fill="#000000" />
                  <span>Mainkan</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
