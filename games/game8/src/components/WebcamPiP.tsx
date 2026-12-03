import React from 'react';
import { Eye, EyeOff, Hand, Video } from 'lucide-react';
import { LiveCameraCanvas } from '@shared/LiveCameraCanvas';
import { SignTrackingState } from '../types/game';

interface WebcamPiPProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  signState: SignTrackingState;
  showPiP: boolean;
  onTogglePiP: () => void;
  isCameraActive: boolean;
  isUsingMouse: boolean;
}

export const WebcamPiP: React.FC<WebcamPiPProps> = ({ videoRef, signState, showPiP, onTogglePiP, isCameraActive, isUsingMouse }) => {
  return (
    <div style={{ position: 'absolute', bottom: 12, right: 16, zIndex: 25, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
      {showPiP && (
        <div style={{ width: 192, height: 108, borderRadius: 14, border: `3px solid ${signState.nearCameraEdge ? '#f59e0b' : '#1e293b'}`, background: '#1e293b', overflow: 'hidden', boxShadow: '0 5px 14px rgba(0,0,0,0.4)', position: 'relative' }}>
          {isUsingMouse || !isCameraActive ? (
            <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fef3c7', fontSize: '0.75rem', fontWeight: 800, gap: 4 }}>
              <Hand size={20} color="#fde047" />
              <span>Simulator Tangan</span>
            </div>
          ) : (
            <LiveCameraCanvas
              videoRef={videoRef}
              hands={signState.landmarks ? [signState.landmarks] : undefined}
              isDetected={signState.isDetected}
              nearEdge={signState.nearCameraEdge}
              compact
              maxWidth={280}
              showReticle={false}
              active={showPiP && isCameraActive && !isUsingMouse}
            />
          )}
          <div style={{ position: 'absolute', bottom: 6, left: 6, background: signState.nearCameraEdge ? '#f59e0b' : signState.isDetected ? '#22c55e' : '#fde047', color: '#0f172a', borderRadius: 8, padding: '2px 7px', fontSize: '0.68rem', fontWeight: 900 }}>
            {isUsingMouse ? 'MODE SIMULATOR' : signState.nearCameraEdge ? '⚠️ PINGGIR' : signState.isDetected ? 'TERDETEKSI' : 'CARI TANGAN'}
          </div>
        </div>
      )}
      <button onClick={onTogglePiP} className="tactile-btn" style={{ background: '#ffffff', color: '#1e293b', border: '2px solid #1e293b', borderRadius: 999, padding: '4px 10px', fontSize: '0.72rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 5 }}>
        {showPiP ? <EyeOff size={12} /> : <Eye size={12} />}
        <Video size={12} />
        <span>{showPiP ? 'Tutup Kamera' : 'Buka Kamera'}</span>
      </button>
    </div>
  );
};
