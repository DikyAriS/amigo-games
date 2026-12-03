import React, { useRef, useEffect } from 'react';
import { HandTrackingState } from '../../../types/game';
import { Minimize2, Maximize2 } from 'lucide-react';

interface WebcamPiPProps {
  handState: HandTrackingState;
  videoRef: React.RefObject<HTMLVideoElement>;
  visible: boolean;
}

export const WebcamPiP: React.FC<WebcamPiPProps> = ({ handState, videoRef, visible }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isMinimized, setIsMinimized] = React.useState(false);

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

          // Hand connections
          const connections = [
            [0, 1], [1, 2], [2, 3], [3, 4], // thumb
            [0, 5], [5, 6], [6, 7], [7, 8], // index
            [5, 9], [9, 10], [10, 11], [11, 12], // middle
            [9, 13], [13, 14], [14, 15], [15, 16], // ring
            [13, 17], [17, 18], [18, 19], [19, 20], // pinky
            [0, 17], // palm base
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
    <div className={`webcam-pip ${isMinimized ? 'minimized' : ''}`}>
      {!isMinimized ? (
        <>
          <canvas
            ref={canvasRef}
            width={220}
            height={165}
            style={{
              width: '100%',
              height: '100%',
              display: 'block',
              background: '#0f172a',
            }}
          />
          <div className="webcam-pip-overlay">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div className={`webcam-pip-status-dot ${handState.isDetected ? '' : 'inactive'}`} />
              <span>{handState.isDetected ? 'Tangan Terdeteksi' : 'Mencari Tangan...'}</span>
            </div>
            {handState.isPinching && (
              <span style={{ background: '#ffd43b', color: '#7c3a0e', padding: '1px 5px', borderRadius: '4px', fontWeight: 900 }}>
                PINCH!
              </span>
            )}
            <button
              onClick={() => setIsMinimized(true)}
              style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', padding: 0 }}
            >
              <Minimize2 size={14} />
            </button>
          </div>
        </>
      ) : (
        <button
          onClick={() => setIsMinimized(false)}
          style={{ width: '100%', height: '100%', background: '#1c7ed6', border: 'none', borderRadius: '50%', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          title="Buka Kamera"
        >
          <Maximize2 size={20} />
        </button>
      )}
    </div>
  );
};
