import React from 'react';
import { ArrowLeft, CheckCircle2, Star } from 'lucide-react';
import { ProgressMap, SignLevel } from '../types/game';
import { SIGN_LEVELS } from '../data/signLevels';

interface LevelSelectScreenProps {
  currentLevelId: string;
  progress: ProgressMap;
  onSelectLevel: (level: SignLevel) => void;
  onBack: () => void;
}

export const LevelSelectScreen: React.FC<LevelSelectScreenProps> = ({ currentLevelId, progress, onSelectLevel, onBack }) => (
  <div style={{ position: 'absolute', inset: 0, zIndex: 40, background: 'linear-gradient(180deg, #ffedd5 0%, #dcfce7 100%)', padding: '20px 26px', display: 'flex', flexDirection: 'column' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
      <button onClick={onBack} className="tactile-btn" style={{ background: '#ffffff', border: '2.5px solid #1e293b', borderRadius: 14, padding: '8px 16px', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 3px 0 #1e293b' }}>
        <ArrowLeft size={18} /><span>Kembali</span>
      </button>
      <h2 style={{ fontSize: '1.85rem', fontWeight: 900, color: '#2563eb' }}>Pilih Kelas Bahasa Isyarat</h2>
      <div style={{ width: 96 }} />
    </div>

    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, alignContent: 'center' }}>
      {SIGN_LEVELS.map((lvl) => {
        const rec = progress[lvl.id];
        const active = lvl.id === currentLevelId;
        return (
          <button
            key={lvl.id}
            onClick={() => onSelectLevel(lvl)}
            className="tactile-btn"
            style={{
              background: active ? '#fef08a' : '#ffffff',
              border: active ? '3.5px solid #f43f5e' : '3px solid #1e293b',
              borderRadius: 22,
              padding: 18,
              textAlign: 'left',
              boxShadow: '0 5px 0 #1e293b',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ background: '#ffe4e6', border: '2px solid #1e293b', borderRadius: 999, padding: '3px 10px', fontSize: '0.76rem', fontWeight: 900 }}>{lvl.badge}</span>
                {rec?.completed && <CheckCircle2 size={20} color="#16a34a" />}
              </div>
              <div style={{ fontWeight: 900, fontSize: '1.12rem', marginBottom: 4 }}>{lvl.title}</div>
              <p style={{ fontSize: '0.84rem', color: '#475569', fontWeight: 700 }}>{lvl.description}</p>
            </div>
            <div style={{ display: 'flex', gap: 3 }}>
              {[1, 2, 3].map((s) => (
                <Star key={s} size={17} fill={(rec?.stars ?? 0) >= s ? '#f59e0b' : 'transparent'} color="#1e293b" />
              ))}
            </div>
          </button>
        );
      })}
    </div>
  </div>
);
