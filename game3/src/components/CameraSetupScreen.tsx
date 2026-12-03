import React, { useRef, useEffect, useState } from 'react';
import { Camera, MousePointer, Sliders, CheckCircle2, AlertTriangle, ArrowRight, RefreshCw } from 'lucide-react';
import { HandDetector } from '../vision/handDetector';
import { HandTrackingState } from '../types/game';
import { SoundManager } from '../audio/soundManager';

interface CameraSetupScreenProps {
  handDetector: HandDetector;
  handState: HandTrackingState;
  videoRef: React.RefObject<HTMLVideoElement>;
  isCameraActive?: boolean;
  isCameraLoading?: boolean;
  cameraError: string | null;
  onRequestCamera: () => void;
  onStartWithCamera: () => void;
  onStartWithMouse: () => void;
  onBack: () => void;
}

export const CameraSetupScreen: React.FC<CameraSetupScreenProps> = ({
  handDetector,
  handState,
  videoRef,
  isCameraActive,
  isCameraLoading,
  cameraError,
  onRequestCamera,
  onStartWithCamera,
  onStartWithMouse,
  onBack,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [sensitivity, setSensitivity] = useState<number>(1.0);
  const [pinchSuccessCount, setPinchSuccessCount] = useState<number>(0);
  const prevPinchRef = useRef<boolean>(false);

  // Auto-request camera on mount if not yet active and no error
  useEffect(() => {
    if (!isCameraActive && !isCameraLoading && !cameraError) {
      onRequestCamera();
    }
  }, [isCameraActive, isCameraLoading, cameraError, onRequestCamera]);

  // Sensitivity change
  const handleSensitivityChange = (val: number) => {
    setSensitivity(val);
    handDetector.setSensitivity(val);
  };

  // Continuous frame rendering on canvas: mirrored webcam stream + skeleton landmarks
  useEffect(() => {
    let animId: number;

    const render = () => {
      const canvas = canvasRef.current;
      const video = videoRef.current;

      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          if (video && video.readyState >= 2) {
            // Draw mirrored camera feed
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

              ctx.lineWidth = 3.5;
              ctx.strokeStyle = handState.isPinching ? '#f59e0b' : 'rgba(56, 189, 248, 0.85)';

              for (const [start, end] of connections) {
                const p1 = lm[start];
                const p2 = lm[end];
                ctx.beginPath();
                ctx.moveTo(p1.x * canvas.width, p1.y * canvas.height);
                ctx.lineTo(p2.x * canvas.width, p2.y * canvas.height);
                ctx.stroke();
              }

              // Draw landmark joints
              for (let i = 0; i < lm.length; i++) {
                const pt = lm[i];
                const px = pt.x * canvas.width;
                const py = pt.y * canvas.height;

                ctx.beginPath();
                if (i === 4 || i === 8) {
                  ctx.arc(px, py, 9, 0, Math.PI * 2);
                  ctx.fillStyle = handState.isPinching ? '#fbbf24' : '#38bdf8';
                  ctx.fill();
                  ctx.strokeStyle = '#000000';
                  ctx.lineWidth = 2.5;
                  ctx.stroke();
                } else {
                  ctx.arc(px, py, 4, 0, Math.PI * 2);
                  ctx.fillStyle = '#ffffff';
                  ctx.fill();
                }
              }

              // Line between thumb & index
              const thumb = lm[4];
              const index = lm[8];
              if (thumb && index) {
                ctx.beginPath();
                ctx.moveTo(thumb.x * canvas.width, thumb.y * canvas.height);
                ctx.lineTo(index.x * canvas.width, index.y * canvas.height);
                ctx.strokeStyle = handState.isPinching ? '#f59e0b' : '#38bdf8';
                ctx.lineWidth = 4;
                ctx.stroke();
              }
            }

            ctx.restore();
          } else {
            // Dark placeholder background while waiting
            ctx.fillStyle = '#020617';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [handState, videoRef]);

  // Detect pinch edge for testing counter
  useEffect(() => {
    if (!prevPinchRef.current && handState.isPinching) {
      setPinchSuccessCount((c) => c + 1);
      SoundManager.getInstance().playPinch();
    }
    prevPinchRef.current = handState.isPinching;
  }, [handState.isPinching]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 40,
        background: 'linear-gradient(180deg, #0284c7 0%, #0c4a6e 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '20px 24px',
        color: '#ffffff',
        overflowY: 'auto',
      }}
    >
      {/* Title */}
      <h2
        style={{
          fontSize: '2.2rem',
          fontWeight: 900,
          color: '#fef08a',
          textShadow: '3px 3px 0 #000000',
          margin: '0 0 6px 0',
        }}
      >
        📷 PENGATURAN KAMERA & GESTURE
      </h2>
      <p style={{ fontSize: '0.95rem', color: '#e0f2fe', margin: '0 0 16px 0', fontWeight: 700 }}>
        Pastikan tanganmu terlihat jelas di depan webcam dan coba lakukan gerakan pinch!
      </p>

      {/* Main Grid: Preview on Left, Instructions & Controls on Right */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 420px) minmax(320px, 440px)',
          gap: 20,
          maxWidth: 900,
          width: '100%',
          marginBottom: 16,
        }}
      >
        {/* Left: Video Preview Canvas */}
        <div
          style={{
            position: 'relative',
            background: '#020617',
            border: '3.5px solid #000000',
            borderRadius: 24,
            overflow: 'hidden',
            aspectRatio: '4 / 3',
            boxShadow: '0 6px 0 #000000',
          }}
        >
          <canvas
            ref={canvasRef}
            width={640}
            height={480}
            style={{
              width: '100%',
              height: '100%',
              display: 'block',
              objectFit: 'cover',
            }}
          />

          {/* Loading indicator */}
          {isCameraLoading && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(2, 6, 23, 0.85)',
                color: '#ffffff',
                zIndex: 10,
              }}
            >
              <RefreshCw
                size={36}
                style={{
                  animation: 'spin 1.2s linear infinite',
                  marginBottom: 10,
                  color: '#38bdf8',
                }}
              />
              <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>
                Menghubungkan Webcam...
              </span>
            </div>
          )}

          {/* Live Status Overlay */}
          {!isCameraLoading && !cameraError && (
            <div
              style={{
                position: 'absolute',
                top: 12,
                left: 12,
                background: handState.isDetected ? '#22c55e' : '#f59e0b',
                color: '#000000',
                border: '2px solid #000000',
                borderRadius: 12,
                padding: '4px 12px',
                fontSize: '0.8rem',
                fontWeight: 900,
                boxShadow: '0 2px 0 #000000',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                zIndex: 5,
              }}
            >
              {handState.isDetected ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
              <span>{handState.isDetected ? 'Tangan Terdeteksi!' : 'Arahkan Tangan ke Kamera'}</span>
            </div>
          )}

          {handState.isPinching && (
            <div
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                background: '#fbbf24',
                color: '#000000',
                border: '2px solid #000000',
                borderRadius: 12,
                padding: '4px 12px',
                fontSize: '0.85rem',
                fontWeight: 900,
                boxShadow: '0 2px 0 #000000',
                zIndex: 5,
              }}
            >
              👌 PINCH TERDETEKSI!
            </div>
          )}

          {cameraError && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.94)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 20,
                textAlign: 'center',
                zIndex: 15,
              }}
            >
              <AlertTriangle size={36} color="#f87171" style={{ marginBottom: 8 }} />
              <div style={{ fontSize: '1rem', fontWeight: 900, color: '#fca5a5', marginBottom: 6 }}>
                Webcam Belum Diizinkan
              </div>
              <p style={{ fontSize: '0.8rem', color: '#e2e8f0', margin: '0 0 14px 0' }}>
                {cameraError}
              </p>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={onRequestCamera}
                  style={{
                    background: '#38bdf8',
                    color: '#000000',
                    border: '2px solid #000000',
                    borderRadius: 12,
                    padding: '8px 14px',
                    fontWeight: 900,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                  }}
                >
                  Coba Lagi
                </button>
                <button
                  onClick={onStartWithMouse}
                  style={{
                    background: '#fef08a',
                    color: '#000000',
                    border: '2px solid #000000',
                    borderRadius: 12,
                    padding: '8px 14px',
                    fontWeight: 900,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                  }}
                >
                  Mode Mouse Saja
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Pinch Tester & Instructions */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.96)',
            border: '3.5px solid #000000',
            borderRadius: 24,
            padding: '20px',
            color: '#0f172a',
            boxShadow: '0 6px 0 #000000',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 900, margin: '0 0 10px 0' }}>
              🎯 Uji Gerakan Jepit (Pinch Test)
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#475569', margin: '0 0 14px 0' }}>
              Rapatkan ujung ibu jari dan ujung telunjukmu seperti menjepit kartu:
            </p>

            {/* Pinch Counter Card */}
            <div
              style={{
                background: pinchSuccessCount > 0 ? '#dcfce7' : '#f1f5f9',
                border: '2.5px solid #000000',
                borderRadius: 16,
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#64748b' }}>
                  JUMLAH PINCH BERHASIL:
                </div>
                <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#15803d' }}>
                  {pinchSuccessCount} kali 👌
                </div>
              </div>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: handState.isPinching ? '#22c55e' : '#cbd5e1',
                  border: '2px solid #000000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.4rem',
                }}
              >
                {handState.isPinching ? '👌' : '✋'}
              </div>
            </div>

            {/* Pinch Sensitivity Slider */}
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 6,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 900, fontSize: '0.88rem' }}>
                  <Sliders size={16} />
                  <span>Sensitivitas Pinch</span>
                </div>
                <span style={{ fontWeight: 800, fontSize: '0.85rem', color: '#0284c7' }}>
                  {sensitivity.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min="0.7"
                max="1.5"
                step="0.1"
                value={sensitivity}
                onChange={(e) => handleSensitivityChange(parseFloat(e.target.value))}
                style={{ width: '100%', cursor: 'pointer', accentColor: '#0284c7' }}
              />
            </div>
          </div>

          {/* Quick Choice Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
            <button
              onClick={onStartWithCamera}
              style={{
                background: '#22c55e',
                color: '#000000',
                border: '2.5px solid #000000',
                borderRadius: 14,
                padding: '12px 20px',
                fontSize: '1.05rem',
                fontWeight: 900,
                cursor: 'pointer',
                boxShadow: '0 4px 0 #15803d',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Camera size={20} />
              <span>Lanjut Bermain dengan Kamera</span>
              <ArrowRight size={18} />
            </button>

            <button
              onClick={onStartWithMouse}
              style={{
                background: '#fef08a',
                color: '#000000',
                border: '2.5px solid #000000',
                borderRadius: 14,
                padding: '10px 18px',
                fontSize: '0.92rem',
                fontWeight: 900,
                cursor: 'pointer',
                boxShadow: '0 3px 0 #ca8a04',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <MousePointer size={18} />
              <span>Gunakan Mode Mouse (Klik & Geser)</span>
            </button>
          </div>
        </div>
      </div>

      <button
        onClick={onBack}
        style={{
          background: 'transparent',
          color: '#e0f2fe',
          border: 'none',
          fontSize: '0.9rem',
          fontWeight: 800,
          cursor: 'pointer',
          textDecoration: 'underline',
        }}
      >
        Kembali ke Menu Utama
      </button>
    </div>
  );
};
