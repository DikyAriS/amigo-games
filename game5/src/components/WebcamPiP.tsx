import React, { useEffect, useRef } from 'react';
import { Eye, EyeOff, Keyboard, Video } from 'lucide-react';
import { FingerTrackingState } from '../types/game';

interface WebcamPiPProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  fingerState: FingerTrackingState;
  showPiP: boolean;
  onTogglePiP: () => void;
  isCameraActive: boolean;
  isUsingMouse: boolean;
}

export const WebcamPiP: React.FC<WebcamPiPProps> = ({
  videoRef,
  fingerState,
  showPiP,
  onTogglePiP,
  isCameraActive,
  isUsingMouse,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!showPiP) return;
    let animId = 0;
    const draw = () => {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (canvas && video && video.readyState >= 2 && isCameraActive && !isUsingMouse) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          for (const h of fingerState.hands) {
            h.landmarks.forEach((pt, idx) => {
              ctx.beginPath();
              ctx.arc(pt.x * canvas.width, pt.y * canvas.height, [4, 8, 12, 16, 20].includes(idx) ? 4.5 : 2, 0, Math.PI * 2);
              ctx.fillStyle = [4, 8, 12, 16, 20].includes(idx) ? '#4ade80' : '#ffffff';
              ctx.fill();
            });
          }
          ctx.restore();
        }
      }
      animId = requestAnimationFrame(draw);
    };
    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [showPiP, videoRef, fingerState, isCameraActive, isUsingMouse]);

  return (
    <div style={{ position: 'absolute', bottom: 12, right: 16, zIndex: 25, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
      {showPiP && (
        <div
          style={{
            width: 158,
            height: 108,
            borderRadius: 16,
            border: '3px solid #2d1e12',
            background: '#1c2e1e',
            overflow: 'hidden',
            boxShadow: '0 5px 14px rgba(0,0,0,0.4)',
            position: 'relative',
          }}
        >
          {isUsingMouse || !isCameraActive ? (
            <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fef3c7', fontSize: '0.75rem', fontWeight: 800, gap: 4 }}>
              <Keyboard size={20} color="#fde047" />
              <span>Tombol Angka</span>
            </div>
          ) : (
            <canvas ref={canvasRef} width={220} height={150} style={{ width: '100%', height: '100%', display: 'block' }} />
          )}
          <div
            className="tabular-nums"
            style={{
              position: 'absolute',
              bottom: 6,
              left: 6,
              background: fingerState.isDetected ? '#22c55e' : '#fde047',
              color: '#0f172a',
              borderRadius: 8,
              padding: '2px 7px',
              fontSize: '0.68rem',
              fontWeight: 900,
            }}
          >
            {isUsingMouse ? 'MODE KLIK' : `${fingerState.totalFingers} JARI`}
          </div>
        </div>
      )}
      <button
        onClick={onTogglePiP}
        className="tactile-btn"
        style={{
          background: '#fffaf0',
          color: '#2d1e12',
          border: '2px solid #2d1e12',
          borderRadius: 999,
          padding: '4px 10px',
          fontSize: '0.72rem',
          fontWeight: 900,
          display: 'flex',
          alignItems: 'center',
          gap: 5,
        }}
      >
        {showPiP ? <EyeOff size={12} /> : <Eye size={12} />}
        <Video size={12} />
        <span>{showPiP ? 'Tutup Kamera' : 'Buka Kamera'}</span>
      </button>
    </div>
  );
};
