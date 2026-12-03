import React, { useEffect, useRef, useState } from 'react';
import { Camera, MousePointer, Sliders, CheckCircle2, AlertTriangle, ArrowRight, RefreshCw } from 'lucide-react';
import { HandDetector } from '../vision/handDetector';
import { HandTrackingState } from '../types/game';
import { SoundManager } from '../audio/soundManager';

interface CameraSetupScreenProps {
  handDetector: HandDetector;
  handState: HandTrackingState;
  videoRef: React.RefObject<HTMLVideoElement>;
  isCameraActive: boolean;
  isCameraLoading: boolean;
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
  const [sensitivity, setSensitivity] = useState(1.0);
  const [pinchCount, setPinchCount] = useState(0);
  const prevPinchRef = useRef(false);

  useEffect(() => {
    if (!isCameraActive && !isCameraLoading && !cameraError) {
      onRequestCamera();
    }
  }, [isCameraActive, isCameraLoading, cameraError, onRequestCamera]);

  useEffect(() => {
    if (!prevPinchRef.current && handState.isPinching) {
      setPinchCount((c) => c + 1);
      SoundManager.getInstance().playPinch();
    }
    prevPinchRef.current = handState.isPinching;
  }, [handState.isPinching]);

  useEffect(() => {
    let animId = 0;
    const render = () => {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          if (video && video.readyState >= 2) {
            ctx.save();
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            if (handState.isDetected && handState.landmarks) {
              for (let i = 0; i < handState.landmarks.length; i++) {
                const pt = handState.landmarks[i];
                ctx.beginPath();
                ctx.arc(pt.x * canvas.width, pt.y * canvas.height, i === 8 || i === 4 ? 8 : 4, 0, Math.PI * 2);
                ctx.fillStyle = i === 8 ? '#fde047' : i === 4 ? '#f472b6' : '#ffffff';
                ctx.fill();
              }
            }
            ctx.restore();
          } else {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
        }
      }
      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [videoRef, handState]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 40,
        background: 'linear-gradient(180deg, #1d214a 0%, #11132d 100%)',
        padding: '18px 24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflowY: 'auto',
      }}
    >
      <h2 style={{ fontSize: '1.9rem', fontWeight: 900, color: '#fde047', marginBottom: 4 }}>
        📷 Siapkan Kamera & Kuas Tangan
      </h2>
      <p style={{ color: '#cbd5e1', fontWeight: 700, fontSize: '0.92rem', marginBottom: 14 }}>
        Arahkan tangan ke webcam atau langsung gunakan Mode Mouse jika webcam tidak tersedia.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 18,
          width: '100%',
          maxWidth: 880,
          marginBottom: 12,
        }}
      >
        <div
          style={{
            position: 'relative',
            aspectRatio: '4 / 3',
            borderRadius: 22,
            border: '3.5px solid #0f172a',
            overflow: 'hidden',
            background: '#0f172a',
            boxShadow: '0 6px 0 #000000',
          }}
        >
          <canvas ref={canvasRef} width={640} height={480} style={{ width: '100%', height: '100%', display: 'block' }} />

          {isCameraLoading && (
            <div style={overlayStyle}>
              <RefreshCw size={32} style={{ animation: 'spin 1s linear infinite', marginBottom: 8, color: '#fbbf24' }} />
              <span>Menghubungkan Webcam...</span>
            </div>
          )}

          {!isCameraLoading && !cameraError && (
            <div
              style={{
                position: 'absolute',
                top: 10,
                left: 10,
                background: handState.isDetected ? '#22c55e' : '#fbbf24',
                color: '#0f172a',
                border: '2px solid #0f172a',
                borderRadius: 10,
                padding: '4px 10px',
                fontWeight: 900,
                fontSize: '0.78rem',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              {handState.isDetected ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
              <span>{handState.isDetected ? 'Tangan Terdeteksi!' : 'Tunjukkan Tanganmu'}</span>
            </div>
          )}

          {cameraError && (
            <div style={overlayStyle}>
              <AlertTriangle size={34} color="#f87171" style={{ marginBottom: 8 }} />
              <div style={{ fontWeight: 900, color: '#fca5a5', marginBottom: 4 }}>Kamera Tidak Aktif</div>
              <p style={{ fontSize: '0.8rem', color: '#e2e8f0', marginBottom: 12 }}>{cameraError}</p>
              <button
                onClick={onRequestCamera}
                className="tactile-btn"
                style={{
                  background: '#38bdf8',
                  color: '#0f172a',
                  border: '2px solid #0f172a',
                  borderRadius: 10,
                  padding: '7px 14px',
                  fontWeight: 900,
                }}
              >
                Coba Lagi
              </button>
            </div>
          )}
        </div>

        <div
          style={{
            background: '#fffaf0',
            color: '#0f172a',
            border: '3.5px solid #451a03',
            borderRadius: 22,
            padding: 18,
            boxShadow: '0 6px 0 #451a03',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <h3 style={{ fontWeight: 900, fontSize: '1.15rem', marginBottom: 6 }}>👌 Uji Gerakan Pinch</h3>
            <p style={{ fontSize: '0.84rem', color: '#475569', marginBottom: 10 }}>
              Rapatkan ibu jari dan telunjuk untuk menggambar. Atau aktifkan Mode Sentuh Mudah di dalam game!
            </p>
            <div
              className="tabular-nums"
              style={{
                background: pinchCount > 0 ? '#dcfce7' : '#f1f5f9',
                border: '2px solid #0f172a',
                borderRadius: 14,
                padding: '10px 14px',
                fontWeight: 900,
                color: '#15803d',
                marginBottom: 12,
              }}
            >
              Pinch terdeteksi: {pinchCount} kali 👌
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 900, marginBottom: 4 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Sliders size={15} /> Sensitivitas Pinch
              </span>
              <span>{sensitivity.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.7"
              max="1.5"
              step="0.1"
              value={sensitivity}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setSensitivity(v);
                handDetector.setSensitivity(v);
              }}
              style={{ width: '100%', accentColor: '#d97706' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              onClick={onStartWithCamera}
              className="tactile-btn"
              style={{
                background: '#22c55e',
                color: '#0f172a',
                border: '2.5px solid #0f172a',
                borderRadius: 14,
                padding: '11px 16px',
                fontWeight: 900,
                boxShadow: '0 4px 0 #15803d',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Camera size={18} />
              <span>Mulai dengan Kamera</span>
              <ArrowRight size={17} />
            </button>

            <button
              onClick={onStartWithMouse}
              className="tactile-btn"
              style={{
                background: '#fde047',
                color: '#0f172a',
                border: '2.5px solid #0f172a',
                borderRadius: 14,
                padding: '10px 16px',
                fontWeight: 900,
                boxShadow: '0 3px 0 #ca8a04',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <MousePointer size={18} />
              <span>Gunakan Mode Mouse</span>
            </button>
          </div>
        </div>
      </div>

      <button
        onClick={onBack}
        className="tactile-btn"
        style={{ background: 'transparent', border: 'none', color: '#cbd5e1', fontWeight: 800, textDecoration: 'underline' }}
      >
        Kembali ke Menu Utama
      </button>
    </div>
  );
};

const overlayStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  background: 'rgba(15, 23, 42, 0.92)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 20,
  textAlign: 'center',
  fontWeight: 800,
};
