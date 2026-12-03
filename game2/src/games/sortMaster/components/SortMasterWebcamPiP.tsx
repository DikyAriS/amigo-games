import React, { useRef, useEffect, useState } from 'react';
import { HandTrackingState } from '../../../types/game';
import { Minimize2, Maximize2 } from 'lucide-react';

interface SortMasterWebcamPiPProps {
  handState: HandTrackingState;
  videoRef: React.RefObject<HTMLVideoElement>;
  visible: boolean;
}

export const SortMasterWebcamPiP: React.FC<SortMasterWebcamPiPProps> = ({
  handState,
  videoRef,
  visible,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);

  useEffect(() => {
    if (isMinimized || !visible || !canvasRef.current || !videoRef.current) return;

    let animId: number;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');

    const render = () => {
      if (ctx && video && video.readyState >= 2) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw mirrored camera frame
        ctx.save();
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Draw hand landmarks on PiP overlay
        if (handState.landmarks && handState.landmarks.length > 0) {
          const landmarks = handState.landmarks;
          const connections = [
            [0, 1], [1, 2], [2, 3], [3, 4], // thumb
            [0, 5], [5, 6], [6, 7], [7, 8], // index
            [5, 9], [9, 10], [10, 11], [11, 12], // middle
            [9, 13], [13, 14], [14, 15], [15, 16], // ring
            [13, 17], [17, 18], [18, 19], [19, 20], // pinky
            [0, 17], // palm
          ];

          ctx.lineWidth = 2.5;
          ctx.strokeStyle = handState.isPinching ? '#ffd43b' : 'rgba(56, 217, 169, 0.85)';

          for (const [start, end] of connections) {
            const p1 = landmarks[start];
            const p2 = landmarks[end];
            ctx.beginPath();
            ctx.moveTo(p1.x * canvas.width, p1.y * canvas.height);
            ctx.lineTo(p2.x * canvas.width, p2.y * canvas.height);
            ctx.stroke();
          }

          // Points
          for (let i = 0; i < landmarks.length; i++) {
            const p = landmarks[i];
            ctx.beginPath();
            const isTip = i === 4 || i === 8;
            ctx.arc(p.x * canvas.width, p.y * canvas.height, isTip ? 5 : 2.5, 0, Math.PI * 2);
            ctx.fillStyle = isTip
              ? (handState.isPinching ? '#ff6b6b' : '#ffd43b')
              : '#ffffff';
            ctx.fill();
          }
        }

        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [handState, isMinimized, visible, videoRef]);

  if (!visible) return null;

  return (
    <div
      className={`sm-webcam-pip ${isMinimized ? 'minimized' : ''}`}
      onClick={() => isMinimized && setIsMinimized(false)}
      title={isMinimized ? 'Klik untuk memperbesar webcam' : undefined}
    >
      {!isMinimized ? (
        <>
          <canvas
            ref={canvasRef}
            width={170}
            height={128}
            className="sm-webcam-video"
            style={{ display: 'block', background: '#0f172a' }}
          />

          <div className="sm-webcam-badge">
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <div className={`sm-status-dot ${handState.isDetected ? '' : 'off'}`} />
              <span>
                {handState.isDetected
                  ? handState.isPinching
                    ? '👌 Pinch'
                    : '✋ AI On'
                  : 'Lost'}
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsMinimized(true);
              }}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '2px',
              }}
              title="Perkecil webcam"
            >
              <Minimize2 size={12} />
            </button>
          </div>
        </>
      ) : (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0,0,0,0.6)',
            color: '#fff',
            borderRadius: '50%',
          }}
        >
          <Maximize2 size={16} />
        </div>
      )}
    </div>
  );
};
