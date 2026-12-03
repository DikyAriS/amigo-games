import React, { useEffect, useRef } from 'react';
import { Eye, EyeOff, MousePointer, Video } from 'lucide-react';
import { HandTrackingState } from '../types/game';

interface WebcamPiPProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  handState: HandTrackingState;
  showPiP: boolean;
  onTogglePiP: () => void;
  isCameraActive: boolean;
  isUsingMouse: boolean;
}

export const WebcamPiP: React.FC<WebcamPiPProps> = ({
  videoRef,
  handState,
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

          if (handState.isDetected && handState.landmarks) {
            for (let i = 0; i < handState.landmarks.length; i++) {
              const pt = handState.landmarks[i];
              ctx.beginPath();
              ctx.arc(pt.x * canvas.width, pt.y * canvas.height, i === 8 ? 5 : 2.5, 0, Math.PI * 2);
              ctx.fillStyle = i === 8 ? '#fde047' : '#38bdf8';
              ctx.fill();
            }
          }
          ctx.restore();
        }
      }
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [showPiP, videoRef, handState, isCameraActive, isUsingMouse]);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 14,
        right: 16,
        zIndex: 25,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 6,
      }}
    >
      {showPiP && (
        <div
          style={{
            width: 160,
            height: 112,
            borderRadius: 16,
            border: '3px solid #1e293b',
            background: '#0f172a',
            overflow: 'hidden',
            boxShadow: '0 6px 18px rgba(0, 0, 0, 0.45)',
            position: 'relative',
          }}
        >
          {isUsingMouse || !isCameraActive ? (
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#cbd5e1',
                fontSize: '0.75rem',
                fontWeight: 800,
                gap: 4,
              }}
            >
              <MousePointer size={20} color="#fbbf24" />
              <span>Mode Mouse Aktif</span>
            </div>
          ) : (
            <canvas ref={canvasRef} width={220} height={154} style={{ width: '100%', height: '100%', display: 'block' }} />
          )}
          <div
            style={{
              position: 'absolute',
              bottom: 6,
              left: 6,
              background: handState.isDetected ? '#22c55e' : '#f59e0b',
              color: '#0f172a',
              borderRadius: 8,
              padding: '2px 7px',
              fontSize: '0.66rem',
              fontWeight: 900,
            }}
          >
            {isUsingMouse ? 'MOUSE' : handState.isPinching ? 'MENULIS' : handState.isDetected ? 'TANGAN SIAP' : 'MENCARI...'}
          </div>
        </div>
      )}

      <button
        onClick={onTogglePiP}
        className="tactile-btn"
        style={{
          background: 'rgba(15, 23, 42, 0.86)',
          color: '#f8fafc',
          border: '2px solid #fbbf24',
          borderRadius: 999,
          padding: '5px 12px',
          fontSize: '0.74rem',
          fontWeight: 800,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        {showPiP ? <EyeOff size={13} /> : <Eye size={13} />}
        <Video size={13} />
        <span>{showPiP ? 'Sembunyikan Kamera' : 'Tampilkan Kamera'}</span>
      </button>
    </div>
  );
};
