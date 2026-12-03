import React, { useRef, useEffect } from 'react';
import { Camera, ChevronDown, ChevronUp, Hand } from 'lucide-react';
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Continuous PiP frame rendering: mirrored webcam stream + skeleton landmarks
  useEffect(() => {
    if (!showPiP) return;

    let animId: number;

    const render = () => {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!isUsingMouse && video && video.readyState >= 2) {
        // Draw mirrored camera frame
        ctx.save();
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Draw skeleton connections if hand detected
        if (handState.isDetected && handState.landmarks && handState.landmarks.length > 0) {
          const lm = handState.landmarks;
          const connections = [
            [0, 1], [1, 2], [2, 3], [3, 4], // thumb
            [0, 5], [5, 6], [6, 7], [7, 8], // index
            [5, 9], [9, 10], [10, 11], [11, 12], // middle
            [9, 13], [13, 14], [14, 15], [15, 16], // ring
            [13, 17], [17, 18], [18, 19], [19, 20], // pinky
            [0, 17], // palm
          ];

          ctx.lineWidth = 2.5;
          ctx.strokeStyle = handState.isPinching ? '#f59e0b' : 'rgba(56, 189, 248, 0.85)';

          for (const [start, end] of connections) {
            const p1 = lm[start];
            const p2 = lm[end];
            ctx.beginPath();
            ctx.moveTo(p1.x * canvas.width, p1.y * canvas.height);
            ctx.lineTo(p2.x * canvas.width, p2.y * canvas.height);
            ctx.stroke();
          }

          // Draw joints
          for (let i = 0; i < lm.length; i++) {
            const pt = lm[i];
            const px = pt.x * canvas.width;
            const py = pt.y * canvas.height;

            ctx.beginPath();
            if (i === 4 || i === 8) {
              ctx.arc(px, py, 6, 0, Math.PI * 2);
              ctx.fillStyle = handState.isPinching ? '#fbbf24' : '#38bdf8';
              ctx.fill();
              ctx.strokeStyle = '#000000';
              ctx.lineWidth = 2;
              ctx.stroke();
            } else {
              ctx.arc(px, py, 3, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
              ctx.fill();
            }
          }

          // Connection line between thumb (4) and index (8)
          const thumb = lm[4];
          const index = lm[8];
          if (thumb && index) {
            ctx.beginPath();
            ctx.moveTo(thumb.x * canvas.width, thumb.y * canvas.height);
            ctx.lineTo(index.x * canvas.width, index.y * canvas.height);
            ctx.strokeStyle = handState.isPinching ? '#f59e0b' : '#38bdf8';
            ctx.lineWidth = 3;
            ctx.stroke();
          }
        }

        ctx.restore();
      } else {
        // Dark placeholder for mouse mode or when camera is connecting
        ctx.fillStyle = '#020617';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [handState, showPiP, isUsingMouse, isCameraActive, videoRef]);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 14,
        right: 18,
        zIndex: 30,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
      }}
    >
      {/* Header bar / Minimize button */}
      <div
        onClick={onTogglePiP}
        style={{
          background: 'rgba(15, 23, 42, 0.88)',
          border: '2px solid #000000',
          borderBottom: showPiP ? 'none' : '2px solid #000000',
          borderRadius: showPiP ? '12px 12px 0 0' : '12px',
          padding: '4px 10px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          cursor: 'pointer',
          color: '#ffffff',
          fontSize: '0.75rem',
          fontWeight: 800,
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
        }}
      >
        <Camera size={14} />
        <span>{isUsingMouse ? 'Mode Mouse' : 'Webcam Live'}</span>
        {handState.isDetected && (
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#22c55e',
              boxShadow: '0 0 6px #22c55e',
            }}
          />
        )}
        {showPiP ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
      </div>

      {/* Video Preview Container */}
      {showPiP && (
        <div
          style={{
            position: 'relative',
            width: 160,
            height: 120,
            background: '#020617',
            border: '2px solid #000000',
            borderRadius: '0 0 12px 12px',
            overflow: 'hidden',
            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.4)',
          }}
        >
          {/* Mirrored Canvas Video + Skeleton Feed */}
          <canvas
            ref={canvasRef}
            width={320}
            height={240}
            style={{
              width: '100%',
              height: '100%',
              display: 'block',
            }}
          />

          {/* Pinch Indicator Badge */}
          {handState.isPinching && (
            <div
              style={{
                position: 'absolute',
                top: 6,
                right: 6,
                background: '#fbbf24',
                color: '#000000',
                border: '1.5px solid #000000',
                borderRadius: 6,
                padding: '2px 6px',
                fontSize: '0.68rem',
                fontWeight: 900,
                boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
              }}
            >
              👌 PINCH!
            </div>
          )}

          {/* Tracking state text banner */}
          <div
            style={{
              position: 'absolute',
              bottom: 4,
              left: 6,
              fontSize: '0.65rem',
              fontWeight: 800,
              color: handState.isDetected ? '#86efac' : '#f87171',
              textShadow: '0 1px 2px #000000',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Hand size={11} />
            <span>
              {handState.isDetected
                ? isUsingMouse
                  ? 'Mouse Aktif'
                  : 'Tangan Terdeteksi'
                : 'Mencari Tangan...'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
