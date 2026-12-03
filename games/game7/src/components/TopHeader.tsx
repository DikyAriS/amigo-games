import React from 'react';
import { Volume2, VolumeX, Music, Pause, LayoutGrid } from 'lucide-react';
import { BalanceLevel, BalanceStage } from '../types/game';
import { SoundManager } from '../audio/soundManager';

interface TopHeaderProps {
  level: BalanceLevel;
  stage: BalanceStage;
  stageIndex: number;
  score: number;
  feedback: { type: 'correct' | 'wrong'; text: string } | null;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onPause: () => void;
  onOpenHub: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  level,
  stage,
  stageIndex,
  score,
  feedback,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
  onPause,
  onOpenHub,
}) => (
  <>
    <div style={{ position: 'absolute', top: 14, left: 18, right: 18, zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, pointerEvents: 'none' }}>
      <div style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.96)', border: '3px solid #0f172a', borderRadius: 18, padding: '7px 14px 7px 10px', boxShadow: '0 4px 0 #0f172a', minWidth: 0 }}>
        <button onClick={() => SoundManager.getInstance().speakInstruction(stage.speechInstruction)} className="tactile-btn" title="Dengarkan" style={{ width: 38, height: 38, borderRadius: 12, background: '#fbbf24', border: '2.5px solid #0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Volume2 size={20} />
        </button>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 900, color: '#0d9488' }}>{level.title} • Tahap {stageIndex + 1}/{level.stages.length}</div>
          <div style={{ fontSize: '1rem', fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{stage.instruction}</div>
        </div>
      </div>

      <div style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        <div className="tabular-nums" style={{ background: '#fef08a', border: '3px solid #0f172a', borderRadius: 16, padding: '6px 14px', fontWeight: 900, boxShadow: '0 4px 0 #0f172a' }}>
          ⭐ {score}
        </div>
        <button onClick={onToggleSound} className="tactile-btn" style={iconBtn('#ffffff')}>{soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>
        <button onClick={onToggleMusic} className="tactile-btn" style={iconBtn(musicEnabled ? '#fde047' : '#e2e8f0')}><Music size={18} /></button>
        <button onClick={onOpenHub} className="tactile-btn" style={iconBtn('#fb923c')}><LayoutGrid size={18} /></button>
        <button onClick={onPause} className="tactile-btn" style={iconBtn('#f87171')}><Pause size={18} /></button>
      </div>
    </div>

    {feedback && (
      <div style={{ position: 'absolute', top: 82, left: '50%', transform: 'translateX(-50%)', zIndex: 25, background: feedback.type === 'correct' ? '#22c55e' : '#fef08a', border: '3px solid #0f172a', borderRadius: 999, padding: '7px 20px', fontWeight: 900, boxShadow: '0 4px 0 #0f172a' }}>
        {feedback.text}
      </div>
    )}
  </>
);

function iconBtn(bg: string): React.CSSProperties {
  return { width: 40, height: 40, borderRadius: 13, background: bg, color: '#0f172a', border: '2.5px solid #0f172a', boxShadow: '0 3px 0 #0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 };
}
