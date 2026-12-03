import React, { useState, useRef, useEffect } from 'react';
import { HandTrackingState } from '../../../types/game';
import { CheckCircle2, AlertTriangle, MousePointer, Sliders, Camera, RefreshCw } from 'lucide-react';

interface SortMasterCameraSetupProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  handState: HandTrackingState;
  isLoading: boolean;
  isCameraActive: boolean;
  cameraError: string | null;
  pinchSensitivity: number;
  onSetSensitivity: (val: number) => void;
  onStartPlaying: () => void;
  onUseMouseFallback: () => void;
  onRequestCamera: () => void;
}

export const SortMasterCameraSetup: React.FC<SortMasterCameraSetupProps> = ({
  videoRef,
  handState,
  isLoading,
  isCameraActive,
  cameraError,
  pinchSensitivity,
  onSetSensitivity,
  onStartPlaying,
  onUseMouseFallback,
  onRequestCamera,
}) => {
  const [showSensitivitySlider, setShowSensitivitySlider] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Auto request camera on mount if not yet active
  useEffect(() => {
    if (!isCameraActive && !isLoading && !cameraError) {
      onRequestCamera();
    }
  }, [isCameraActive, isLoading, cameraError, onRequestCamera]);

  // Live mirrored video rendering with skeleton overlay
  useEffect(() => {
    let animId: number;

    const render = () => {
      const canvas = canvasRef.current;
      const video = videoRef.current;

      if (canvas && video && isCameraActive && video.readyState >= 2) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Draw mirrored camera frame
          ctx.save();
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          // Draw skeleton lines if detected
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
            ctx.strokeStyle = handState.isPinching ? '#ffd43b' : 'rgba(81, 207, 102, 0.85)';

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
                ? handState.isPinching
                  ? '#fa5252'
                  : '#ffd43b'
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
            ctx.arc(cx, cy, handState.isPinching ? 18 : 24, 0, Math.PI * 2);
            ctx.strokeStyle = handState.isPinching ? '#ffd43b' : '#51cf66';
            ctx.lineWidth = 4;
            ctx.shadowColor = handState.isPinching ? '#ffd43b' : '#51cf66';
            ctx.shadowBlur = 10;
            ctx.stroke();

            ctx.fillStyle = handState.isPinching ? 'rgba(255, 212, 59, 0.4)' : 'rgba(81, 207, 102, 0.25)';
            ctx.fill();
            ctx.restore();
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [handState, isCameraActive, videoRef]);

  return (
    <div className="sm-modal-backdrop">
      <div className="sm-cartoon-card" style={{ maxWidth: '620px' }}>
        <h2 className="sm-title-main" style={{ fontSize: '30px' }}>
          PERSIAPAN KAMERA
        </h2>
        <p className="sm-subtitle" style={{ marginBottom: '14px' }}>
          Posisikan tanganmu agar terlihat jelas di depan webcam
        </p>

        {/* Video / Calibration Preview Box */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '420px',
            height: '260px',
            margin: '0 auto 16px auto',
            borderRadius: '20px',
            overflow: 'hidden',
            border: `4px solid ${handState.isDetected ? '#51cf66' : '#339af0'}`,
            boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
            background: '#0f172a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Canvas for live stream */}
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

          {/* Fallback state when camera is NOT active */}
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
                width: '100%',
                height: '100%',
              }}
            >
              {cameraError ? (
                <>
                  <AlertTriangle size={42} color="#ff6b6b" style={{ marginBottom: '8px' }} />
                  <p style={{ fontWeight: 800, fontSize: '15px', marginBottom: '4px', color: '#ff8787' }}>
                    Izin Kamera Diperlukan
                  </p>
                  <p style={{ fontSize: '12px', color: '#cbd5e1', marginBottom: '14px', maxWidth: '340px', lineHeight: 1.4 }}>
                    {cameraError}
                  </p>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      className="sm-btn-primary"
                      onClick={onRequestCamera}
                      style={{ fontSize: '13px', padding: '8px 16px' }}
                    >
                      <RefreshCw size={15} />
                      <span>Coba Izinkan Lagi</span>
                    </button>
                    <button
                      className="sm-btn-outline"
                      onClick={onUseMouseFallback}
                      style={{ fontSize: '13px', padding: '8px 14px', background: '#fff' }}
                    >
                      <MousePointer size={15} />
                      <span>Mode Mouse</span>
                    </button>
                  </div>
                </>
              ) : isLoading ? (
                <>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      border: '3px solid #38d9a9',
                      borderTopColor: 'transparent',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite',
                      marginBottom: '10px',
                    }}
                  />
                  <p style={{ fontWeight: 800, fontSize: '15px', marginBottom: '4px', color: '#63e6be' }}>
                    Meminta Izin Kamera...
                  </p>
                  <p style={{ fontSize: '12px', color: '#94a3b8', maxWidth: '320px', lineHeight: 1.4 }}>
                    Silakan klik tombol <strong>"Izinkan" (Allow)</strong> pada dialog izin browser Anda.
                  </p>
                </>
              ) : (
                <>
                  <Camera size={44} color="#74c0fc" style={{ marginBottom: '8px' }} />
                  <p style={{ fontWeight: 800, fontSize: '16px', marginBottom: '6px' }}>
                    Kamera Belum Aktif
                  </p>
                  <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '14px', maxWidth: '320px' }}>
                    Izinkan akses webcam untuk mengontrol game dengan gerakan tangan bebas sentuh.
                  </p>
                  <button
                    className="sm-btn-primary"
                    onClick={onRequestCamera}
                    style={{ fontSize: '14px', padding: '10px 20px' }}
                  >
                    <Camera size={18} />
                    <span>Izinkan & Aktifkan Kamera</span>
                  </button>
                </>
              )}
            </div>
          )}

          {/* Hand Detected Overlay Status when active */}
          {isCameraActive && (
            <div
              style={{
                position: 'absolute',
                bottom: '10px',
                left: '12px',
                right: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'rgba(0,0,0,0.65)',
                padding: '6px 12px',
                borderRadius: '10px',
                color: '#fff',
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div className={`sm-status-dot ${handState.isDetected ? '' : 'off'}`} />
                <span>{handState.isDetected ? 'Tangan Terdeteksi' : 'Mencari Tangan...'}</span>
              </div>

              {handState.isDetected && (
                <span style={{ color: handState.isPinching ? '#ffd43b' : '#38d9a9', fontWeight: 800 }}>
                  {handState.isPinching ? '👌 Pinch Aktif!' : '✋ Tangan Terbuka'}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Pinch Meter Bar */}
        <div style={{ textAlign: 'left', marginBottom: '14px', maxWidth: '420px', margin: '0 auto 16px auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
            <span>Tes Kekuatan Pinch (👌 Satukan Jari):</span>
            <span style={{ color: handState.isPinching ? '#2b8a3e' : '#475569' }}>
              {Math.round(handState.pinchStrength * 100)}%
            </span>
          </div>

          <div
            style={{
              height: '18px',
              width: '100%',
              background: '#e2e8f0',
              borderRadius: '14px',
              overflow: 'hidden',
              position: 'relative',
              border: '2px solid #cbd5e1',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${Math.round(handState.pinchStrength * 100)}%`,
                background: handState.isPinching ? 'linear-gradient(90deg, #51cf66 0%, #ffd43b 100%)' : '#4dabf7',
                transition: 'width 0.08s ease',
              }}
            />
          </div>
        </div>

        {/* Sensitivity toggle */}
        <div style={{ marginBottom: '16px' }}>
          <button
            onClick={() => setShowSensitivitySlider(!showSensitivitySlider)}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: '#1971c2',
              fontSize: '12px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Sliders size={14} />
            <span>{showSensitivitySlider ? 'Sembunyikan Sensitivitas' : 'Atur Sensitivitas Pinch'}</span>
          </button>

          {showSensitivitySlider && (
            <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
              <span style={{ fontSize: '12px', color: '#64748b' }}>Kurang Peka</span>
              <input
                type="range"
                min="0.7"
                max="1.4"
                step="0.05"
                value={pinchSensitivity}
                onChange={(e) => onSetSensitivity(parseFloat(e.target.value))}
                style={{ width: '160px', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '12px', color: '#64748b' }}>Sangat Peka</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
          <button className="sm-btn-primary" onClick={onStartPlaying}>
            <CheckCircle2 size={24} />
            <span>Siap Bermain!</span>
          </button>

          <button className="sm-btn-outline" onClick={onUseMouseFallback}>
            <MousePointer size={18} />
            <span>Gunakan Kontrol Mouse / Touch (Testing)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
