import React from 'react';
import { ArrowLeft, CheckCircle2, Star } from 'lucide-react';
import { MatchLevel, ProgressMap } from '../types/game';
import { MATCH_LEVELS } from '../data/matchLevels';

interface LevelSelectScreenProps {
  currentLevelId: string;
  progress: ProgressMap;
  onSelectLevel: (level: MatchLevel) => void;
  onBack: () => void;
}

export const LevelSelectScreen: React.FC<LevelSelectScreenProps> = ({ currentLevelId, progress, onSelectLevel, onBack }) => (
  <div style={{ position: 'absolute', inset: 0, zIndex: 40, background: 'linear-gradient(180deg, #bae6fd 0%, #eff6ff 100%)', padding: '20px 26px', display: 'flex', flexDirection: 'column' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
      <button onClick={onBack} className="tactile-btn" style={{ background: '#ffffff', border: '2.5px solid #1e3a8a', borderRadius: 14, padding: '8px 16px', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 3px 0 #1e3a8a' }}>
        <ArrowLeft size={18} /><span>Kembali</span>
      </button>
      <h2 style={{ fontSize: '1.85rem', fontWeight: 900, color: '#1e3a8a' }}>Pilih Topik Pulau Pelangi</h2>
      <div style={{ width: 96 }} />
    </div>

    <div style={{ flex: 1, overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
      {MATCH_LEVELS.map((lvl) => {
        const rec = progress[lvl.id];
        const active = lvl.id === currentLevelId;
        return (
          <button
            key={lvl.id}
            onClick={() => onSelectLevel(lvl)}
            className="tactile-btn"
            style={{
              background: active ? '#fef08a' : '#ffffff',
              border: active ? '3.5px solid #2563eb' : '3px solid #1e3a8a',
              borderRadius: 20,
              padding: 16,
              textAlign: 'left',
              boxShadow: '0 4px 0 #1e3a8a',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ background: '#dbeafe', border: '2px solid #1e3a8a', borderRadius: 999, padding: '2px 10px', fontSize: '0.74rem', fontWeight: 900 }}>{lvl.topicLabel}</span>
                {rec?.completed && <CheckCircle2 size={19} color="#16a34a" />}
              </div>
              <div style={{ fontWeight: 900, fontSize: '1.08rem', marginBottom: 4 }}>{lvl.title}</div>
              <p style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 700 }}>{lvl.instruction}</p>
            </div>
            <div style={{ display: 'flex', gap: 3 }}>
              {[1, 2, 3].map((s) => (
                <Star key={s} size={16} fill={(rec?.stars ?? 0) >= s ? '#f59e0b' : 'transparent'} color="#1e3a8a" />
              ))}
            </div>
          </button>
        );
      })}
    </div>
  </div>
);
