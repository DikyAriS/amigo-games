import React, { useRef, useEffect } from 'react';
import { HandTrackingState } from '../../../types/game';
import { Camera, CheckCircle2, AlertTriangle, MousePointer, Sparkles, Sliders, RefreshCw } from 'lucide-react';

interface CameraSetupScreenProps {
  handState: HandTrackingState;
  videoRef: React.RefObject<HTMLVideoElement>;
  isCameraLoading: boolean;
  isCameraActive: boolean;
  cameraError: string | null;
  onRequestCamera: () => void;
  onStartGame: () => void;
  onUseMouseFallback: () => void;
  pinchSensitivity: number;
  onChangeSensitivity: (val: number) => void;
}

export const CameraSetupScreen: React.FC<CameraSetupScreenProps> = ({
  handState,
  videoRef,
  isCameraLoading,
  isCameraActive,
  cameraError,
  onRequestCamera,
  onStartGame,
  onUseMouseFallback,
  pinchSensitivity,
  onChangeSensitivity,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isPinching = handState.isPinching;
  const pinchStrengthPercent = Math.min(100, Math.round(handState.pinchStrength * 100));

  // Auto request camera on mount if not yet active
  useEffect(() => {
    if (!isCameraActive && !isCameraLoading && !cameraError) {
      onRequestCamera();
    }
  }, [isCameraActive, isCameraLoading, cameraError, onRequestCamera]);

  // Render live mirrored camera stream & skeleton on canvas
  useEffect(() => {
    let animId: number;

    const render = () => {
      const canvas = canvasRef.current;
      const video = videoRef.current;

      if (canvas && video) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          if (video.readyState >= 2) {
            // Draw mirrored camera frame
            ctx.save();
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            // Draw skeleton connections if detected
            if (handState.landmarks && handState.landmarks.length > 0) {
              const lm = handState.landmarks;
              const connections = [
                [0, 1], [1, 2], [2, 3], [3, 4], // thumb
                [0, 5], [5, 6], [6, 7], [7, 8], // index
                [5, 9], [9, 10], [10, 11], [11, 12], // middle
                [9, 13], [13, 14], [14, 15], [15, 16], // ring
                [13, 17], [17, 18], [18, 19], [19, 20], // pinky
                [0, 17], // palm
              ];

              ctx.lineWidth = 3.5;
              ctx.strokeStyle = isPinching ? '#ffd43b' : 'rgba(81, 207, 102, 0.85)';

              for (const [s, e] of connections) {
                ctx.beginPath();
                ctx.moveTo(lm[s].x * canvas.width, lm[s].y * canvas.height);
                ctx.lineTo(lm[e].x * canvas.width, lm[e].y * canvas.height);
                ctx.stroke();
              }

              // Draw landmark joints
              for (let i = 0; i < lm.length; i++) {
                const p = lm[i];
                ctx.beginPath();
                const isTip = i === 4 || i === 8;
                ctx.arc(p.x * canvas.width, p.y * canvas.height, isTip ? 7 : 4, 0, Math.PI * 2);
                ctx.fillStyle = isTip
                  ? (isPinching ? '#fa5252' : '#ffd43b')
                  : '#ffffff';
                ctx.shadowColor = '#000';
                ctx.shadowBlur = 4;
                ctx.fill();
                ctx.shadowBlur = 0;
              }
            }

            ctx.restore();

            // Draw cursor reticle in mirrored screen space
            if (handState.isDetected) {
              const cx = handState.smoothedCursor.x * canvas.width;
              const cy = handState.smoothedCursor.y * canvas.height;

              ctx.save();
              ctx.beginPath();
              ctx.arc(cx, cy, isPinching ? 18 : 24, 0, Math.PI * 2);
              ctx.strokeStyle = isPinching ? '#ffd43b' : '#51cf66';
              ctx.lineWidth = 4;
              ctx.shadowColor = isPinching ? '#ffd43b' : '#51cf66';
              ctx.shadowBlur = 10;
              ctx.stroke();

              ctx.fillStyle = isPinching ? 'rgba(255, 212, 59, 0.4)' : 'rgba(81, 207, 102, 0.25)';
              ctx.fill();
              ctx.restore();
            }
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [handState, isPinching, videoRef]);

  return (
    <div className="modal-overlay">
      <div className="cartoon-card" style={{ maxWidth: '720px' }}>
        <h2 className="cartoon-title" style={{ fontSize: '32px' }}>
          KALIBRASI KAMERA & GERAKAN TANGAN
        </h2>
        <p className="cartoon-subtitle" style={{ marginBottom: '14px' }}>
          Gerakkan tangan di depan webcam laptop Debian Anda
        </p>

        {/* Live Camera Feed Canvas */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '520px',
            height: '290px',
            margin: '0 auto 14px auto',
            borderRadius: '20px',
            overflow: 'hidden',
            border: `4px solid ${handState.isDetected ? '#51cf66' : '#339af0'}`,
            background: '#0f172a',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Canvas for mirrored stream + skeleton */}
          <canvas
            ref={canvasRef}
            width={640}
            height={480}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: isCameraActive ? 'block' : 'none',
            }}
          />

          {/* Fallback & Prompt UI when camera is not yet streaming */}
          {!isCameraActive && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
                color: '#fff',
                textAlign: 'center',
              }}
            >
              {cameraError ? (
                <>
                  <AlertTriangle size={48} color="#ff6b6b" style={{ marginBottom: '8px' }} />
                  <p style={{ fontWeight: 800, fontSize: '16px', marginBottom: '6px', color: '#ff8787' }}>
                    Izin Kamera Diperlukan
                  </p>
                  <p style={{ fontSize: '13px', color: '#cbd5e1', marginBottom: '16px', maxWidth: '400px' }}>
                    {cameraError}
                  </p>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                      className="btn-primary-cartoon"
                      onClick={onRequestCamera}
                      style={{ fontSize: '15px', padding: '10px 20px' }}
                    >
                      <RefreshCw size={16} />
                      <span>Coba Lagi</span>
                    </button>
                    <button
                      className="btn-secondary-cartoon"
                      onClick={onUseMouseFallback}
                      style={{ fontSize: '15px', padding: '10px 20px' }}
                    >
                      <MousePointer size={16} />
                      <span>Gunakan Mouse</span>
                    </button>
                  </div>
                </>
              ) : isCameraLoading ? (
                <>
                  <div style={{ fontSize: '42px', marginBottom: '10px', animation: 'spin 2s linear infinite' }}>
                    ⏳
                  </div>
                  <p style={{ fontWeight: 800, fontSize: '16px', marginBottom: '4px' }}>
                    Meminta Izin Kamera...
                  </p>
                  <p style={{ fontSize: '13px', color: '#94a3b8' }}>
                    Silakan klik <strong>"Izinkan" (Allow)</strong> pada dialog izin kamera di browser Anda.
                  </p>
                </>
              ) : (
                <>
                  <Camera size={52} color="#74c0fc" style={{ marginBottom: '10px' }} />
                  <p style={{ fontWeight: 800, fontSize: '17px', marginBottom: '14px' }}>
                    Kamera Belum Aktif
                  </p>
                  <button
                    className="btn-primary-cartoon"
                    onClick={onRequestCamera}
                    style={{ fontSize: '18px', padding: '12px 28px' }}
                  >
                    <Camera size={20} />
                    <span>Izinkan & Aktifkan Kamera</span>
                  </button>
                </>
              )}
            </div>
          )}

          {/* Status badge in preview corner */}
          {isCameraActive && (
            <div
              style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
                background: 'rgba(0, 0, 0, 0.75)',
                color: '#fff',
                padding: '6px 12px',
                borderRadius: '12px',
                fontSize: '13px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backdropFilter: 'blur(4px)',
              }}
            >
              {handState.isDetected ? (
                <>
                  <CheckCircle2 size={18} color="#51cf66" />
                  <span style={{ color: '#51cf66' }}>Tangan Terdeteksi!</span>
                </>
              ) : (
                <>
                  <Camera size={18} color="#ffd43b" />
                  <span>Arahkan tangan ke depan kamera...</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* 3 Step Instructions */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '10px',
            marginBottom: '14px',
            textAlign: 'center',
          }}
        >
          <div style={{ background: '#f1f5f9', padding: '8px', borderRadius: '12px', border: '2px solid #e2e8f0' }}>
            <div style={{ fontSize: '22px' }}>✋</div>
            <div style={{ fontSize: '12px', fontWeight: 800, color: '#1e293b' }}>1. Angkat Tangan</div>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Jarak 40–80 cm dari layar laptop</div>
          </div>

          <div style={{ background: '#f1f5f9', padding: '8px', borderRadius: '12px', border: '2px solid #e2e8f0' }}>
            <div style={{ fontSize: '22px' }}>☝️</div>
            <div style={{ fontSize: '12px', fontWeight: 800, color: '#1e293b' }}>2. Arahkan Telunjuk</div>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Telunjuk menggerakkan kursor</div>
          </div>

          <div style={{ background: '#f1f5f9', padding: '8px', borderRadius: '12px', border: '2px solid #e2e8f0' }}>
            <div style={{ fontSize: '22px' }}>👌</div>
            <div style={{ fontSize: '12px', fontWeight: 800, color: '#1e293b' }}>3. Cubit (Pinch)</div>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Satukan jempol & telunjuk</div>
          </div>
        </div>

        {/* Pinch Strength Meter */}
        <div style={{ marginBottom: '14px', textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
            <span>Indikator Gesture Pinch:</span>
            <span style={{ color: isPinching ? '#2b8a3e' : '#64748b' }}>
              {isPinching ? '👌 Pinch Valid! (Siap Memecahkan Balon)' : `${pinchStrengthPercent}%`}
            </span>
          </div>

          <div className="pinch-meter-container">
            <div
              className="pinch-meter-fill"
              style={{
                width: `${pinchStrengthPercent}%`,
                background: isPinching ? '#51cf66' : '#339af0',
              }}
            />
          </div>
        </div>

        {/* Sensitivity slider */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '16px' }}>
          <Sliders size={16} color="#64748b" />
          <span style={{ fontSize: '12px', fontWeight: 800, color: '#475569' }}>Sensitivitas Pinch:</span>
          <input
            type="range"
            min="0.7"
            max="1.4"
            step="0.05"
            value={pinchSensitivity}
            onChange={(e) => onChangeSensitivity(parseFloat(e.target.value))}
            style={{ width: '120px', cursor: 'pointer' }}
          />
          <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748b' }}>
            {Math.round(pinchSensitivity * 100)}%
          </span>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button
            className="btn-secondary-cartoon"
            onClick={onUseMouseFallback}
            style={{ fontSize: '16px', padding: '10px 22px' }}
          >
            <MousePointer size={18} style={{ marginRight: '6px' }} />
            <span>Mode Mouse</span>
          </button>

          <button
            className="btn-primary-cartoon"
            onClick={onStartGame}
            disabled={!handState.isDetected && !isCameraActive}
            style={{
              opacity: handState.isDetected || isCameraActive ? 1 : 0.65,
              fontSize: '20px',
              padding: '12px 32px',
            }}
          >
            <span>Mulai Bermain</span>
            <Sparkles size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
