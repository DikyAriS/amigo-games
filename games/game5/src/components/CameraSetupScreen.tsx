import React, { useEffect, useRef } from 'react';
import { Camera, Keyboard, CheckCircle2, AlertTriangle, ArrowRight, RefreshCw } from 'lucide-react';
import { FingerTrackingState } from '../types/game';

interface CameraSetupScreenProps {
  fingerState: FingerTrackingState;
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
  fingerState,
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

  useEffect(() => {
    if (!isCameraActive && !isCameraLoading && !cameraError) {
      onRequestCamera();
    }
  }, [isCameraActive, isCameraLoading, cameraError, onRequestCamera]);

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
            for (const hand of fingerState.hands) {
              hand.landmarks.forEach((pt, idx) => {
                const isTip = [4, 8, 12, 16, 20].includes(idx);
                ctx.beginPath();
                ctx.arc(pt.x * canvas.width, pt.y * canvas.height, isTip ? 7 : 3.5, 0, Math.PI * 2);
                ctx.fillStyle = isTip ? '#22c55e' : '#ffffff';
                ctx.fill();
              });
            }
            ctx.restore();
          } else {
            ctx.fillStyle = '#1c2e1e';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
        }
      }
      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [videoRef, fingerState]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 40,
        background: 'linear-gradient(180deg, #fef9c3 0%, #dcfce7 100%)',
        padding: '20px 26px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflowY: 'auto',
      }}
    >
      <h2 style={{ fontSize: '1.9rem', fontWeight: 900, color: '#e53935', marginBottom: 4 }}>
        🖐️ Uji Hitung Jari Kamera
      </h2>
      <p style={{ color: '#451a03', fontWeight: 700, fontSize: '0.92rem', marginBottom: 14 }}>
        Coba angkat 1 sampai 10 jari di depan kamera, atau pilih Mode Mouse / Tombol Angka.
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
            border: '3.5px solid #2d1e12',
            overflow: 'hidden',
            background: '#1c2e1e',
            boxShadow: '0 5px 0 #2d1e12',
          }}
        >
          <canvas ref={canvasRef} width={640} height={480} style={{ width: '100%', height: '100%', display: 'block' }} />

          {isCameraLoading && (
            <div style={overlayStyle}>
              <RefreshCw size={32} style={{ animation: 'spin 1s linear infinite', marginBottom: 8, color: '#fde047' }} />
              <span>Menghubungkan Webcam...</span>
            </div>
          )}

          {!isCameraLoading && !cameraError && (
            <div
              style={{
                position: 'absolute',
                top: 10,
                left: 10,
                background: fingerState.isDetected ? '#22c55e' : '#fde047',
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
              {fingerState.isDetected ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
              <span>{fingerState.isDetected ? `${fingerState.handsCount} Tangan Terdeteksi` : 'Angkat Tanganmu'}</span>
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
            background: '#ffffff',
            border: '3.5px solid #2d1e12',
            borderRadius: 22,
            padding: 18,
            boxShadow: '0 5px 0 #2d1e12',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h3 style={{ fontWeight: 900, fontSize: '1.15rem', marginBottom: 8 }}>Deteksi Jumlah Jari</h3>
            <div
              className="tabular-nums"
              style={{
                background: '#dcfce7',
                border: '2.5px solid #2d1e12',
                borderRadius: 18,
                padding: 16,
                textAlign: 'center',
                marginBottom: 12,
              }}
            >
              <div style={{ fontSize: '2.8rem', fontWeight: 900, color: '#15803d', lineHeight: 1 }}>
                {fingerState.totalFingers}
              </div>
              <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#166534' }}>Jari Terangkat Terdeteksi</div>
            </div>
            <p style={{ fontSize: '0.84rem', color: '#57534e', fontWeight: 700 }}>
              Tip: Untuk angka 6–10, angkat kedua tangan di depan kamera dengan jari terbuka jelas.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button onClick={onStartWithCamera} className="tactile-btn" style={btnStyle('#22c55e', '#15803d')}>
              <Camera size={18} />
              <span>Mulai dengan Kamera</span>
              <ArrowRight size={17} />
            </button>
            <button onClick={onStartWithMouse} className="tactile-btn" style={btnStyle('#fde047', '#ca8a04')}>
              <Keyboard size={18} />
              <span>Gunakan Mode Mouse / Tombol Angka</span>
            </button>
          </div>
        </div>
      </div>

      <button
        onClick={onBack}
        className="tactile-btn"
        style={{ background: 'transparent', border: 'none', color: '#451a03', fontWeight: 800, textDecoration: 'underline' }}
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
  color: '#f8fafc',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 20,
  textAlign: 'center',
  fontWeight: 800,
};

function btnStyle(bg: string, shadow: string): React.CSSProperties {
  return {
    background: bg,
    color: '#0f172a',
    border: '2.5px solid #2d1e12',
    borderRadius: 14,
    padding: '10px 16px',
    fontWeight: 900,
    boxShadow: `0 4px 0 ${shadow}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  };
}
