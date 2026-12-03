import React from 'react';
import { ArrowLeft, CheckCircle2, Star } from 'lucide-react';
import { BalanceLevel, ProgressMap } from '../types/game';
import { BALANCE_LEVELS } from '../data/balanceLevels';

interface LevelSelectScreenProps {
  currentLevelId: string;
  progress: ProgressMap;
  onSelectLevel: (level: BalanceLevel) => void;
  onBack: () => void;
}

export const LevelSelectScreen: React.FC<LevelSelectScreenProps> = ({ currentLevelId, progress, onSelectLevel, onBack }) => (
  <div style={{ position: 'absolute', inset: 0, zIndex: 40, background: 'linear-gradient(180deg, #fdf8f2 0%, #ccfbf1 100%)', padding: '20px 26px', display: 'flex', flexDirection: 'column' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
      <button onClick={onBack} className="tactile-btn" style={{ background: '#ffffff', border: '2.5px solid #0f172a', borderRadius: 14, padding: '8px 16px', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 3px 0 #0f172a' }}>
        <ArrowLeft size={18} /><span>Kembali</span>
      </button>
      <h2 style={{ fontSize: '1.85rem', fontWeight: 900, color: '#0f766e' }}>Pilih Misi Lab Timbangan</h2>
      <div style={{ width: 96 }} />
    </div>

    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, alignContent: 'center' }}>
      {BALANCE_LEVELS.map((lvl) => {
        const rec = progress[lvl.id];
        const active = lvl.id === currentLevelId;
        return (
          <button
            key={lvl.id}
            onClick={() => onSelectLevel(lvl)}
            className="tactile-btn"
            style={{
              background: active ? '#fef08a' : '#ffffff',
              border: active ? '3.5px solid #0d9488' : '3px solid #0f172a',
              borderRadius: 22,
              padding: 18,
              textAlign: 'left',
              boxShadow: '0 5px 0 #0f172a',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ background: '#ccfbf1', border: '2px solid #0f172a', borderRadius: 999, padding: '3px 10px', fontSize: '0.76rem', fontWeight: 900 }}>{lvl.badge}</span>
                {rec?.completed && <CheckCircle2 size={20} color="#16a34a" />}
              </div>
              <div style={{ fontWeight: 900, fontSize: '1.12rem', marginBottom: 4 }}>{lvl.title}</div>
              <p style={{ fontSize: '0.84rem', color: '#475569', fontWeight: 700 }}>{lvl.description}</p>
            </div>
            <div style={{ display: 'flex', gap: 3 }}>
              {[1, 2, 3].map((s) => (
                <Star key={s} size={17} fill={(rec?.stars ?? 0) >= s ? '#f59e0b' : 'transparent'} color="#0f172a" />
              ))}
            </div>
          </button>
        );
      })}
    </div>
  </div>
);
