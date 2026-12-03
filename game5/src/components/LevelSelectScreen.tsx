import React from 'react';
import { ArrowLeft, CheckCircle2, Star } from 'lucide-react';
import { FingerLevel, ProgressMap } from '../types/game';
import { FINGER_LEVELS } from '../data/fingerLevels';

interface LevelSelectScreenProps {
  currentLevelId: string;
  progress: ProgressMap;
  onSelectLevel: (level: FingerLevel) => void;
  onBack: () => void;
}

export const LevelSelectScreen: React.FC<LevelSelectScreenProps> = ({
  currentLevelId,
  progress,
  onSelectLevel,
  onBack,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 40,
        background: 'linear-gradient(180deg, #fffbeb 0%, #dcfce7 100%)',
        padding: '22px 28px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <button
          onClick={onBack}
          className="tactile-btn"
          style={{
            background: '#ffffff',
            color: '#2d1e12',
            border: '2.5px solid #2d1e12',
            borderRadius: 14,
            padding: '8px 16px',
            fontWeight: 900,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            boxShadow: '0 3px 0 #2d1e12',
          }}
        >
          <ArrowLeft size={18} />
          <span>Kembali</span>
        </button>

        <h2 style={{ fontSize: '1.9rem', fontWeight: 900, color: '#e53935' }}>Pilih Mode Kebun Buah</h2>
        <div style={{ width: 96 }} />
      </div>

      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: 16,
          alignContent: 'center',
        }}
      >
        {FINGER_LEVELS.map((lvl) => {
          const rec = progress[lvl.id];
          const active = lvl.id === currentLevelId;
          return (
            <button
              key={lvl.id}
              onClick={() => onSelectLevel(lvl)}
              className="tactile-btn"
              style={{
                background: active ? '#fef08a' : '#ffffff',
                border: active ? '3.5px solid #e53935' : '3px solid #2d1e12',
                borderRadius: 22,
                padding: 18,
                textAlign: 'left',
                boxShadow: '0 5px 0 #2d1e12',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span
                    style={{
                      background: '#dcfce7',
                      border: '2px solid #2d1e12',
                      borderRadius: 999,
                      padding: '3px 10px',
                      fontSize: '0.78rem',
                      fontWeight: 900,
                    }}
                  >
                    {lvl.badge}
                  </span>
                  {rec?.completed && <CheckCircle2 size={20} color="#16a34a" />}
                </div>
                <div style={{ fontWeight: 900, fontSize: '1.15rem', marginBottom: 4 }}>{lvl.title}</div>
                <p style={{ fontSize: '0.84rem', color: '#57534e', fontWeight: 700, lineHeight: 1.35 }}>
                  {lvl.description}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: 3 }}>
                  {[1, 2, 3].map((s) => (
                    <Star key={s} size={17} fill={(rec?.stars ?? 0) >= s ? '#f59e0b' : 'transparent'} color="#78350f" />
                  ))}
                </div>
                {rec?.bestScore ? (
                  <span className="tabular-nums" style={{ fontWeight: 900, fontSize: '0.82rem', color: '#15803d' }}>
                    Skor {rec.bestScore}
                  </span>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
