import React, { useEffect } from 'react';
import { Camera, Hand, CheckCircle2, AlertTriangle, ArrowRight, RefreshCw } from 'lucide-react';
import { LiveCameraCanvas } from '@shared/LiveCameraCanvas';
import { SignTrackingState } from '../types/game';

interface CameraSetupScreenProps {
  signState: SignTrackingState;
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
  signState,
  videoRef,
  isCameraActive,
  isCameraLoading,
  cameraError,
  onRequestCamera,
  onStartWithCamera,
  onStartWithMouse,
  onBack,
}) => {
  useEffect(() => {
    if (!isCameraActive && !isCameraLoading && !cameraError) {
      onRequestCamera();
    }
  }, [isCameraActive, isCameraLoading, cameraError, onRequestCamera]);

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 40, background: 'linear-gradient(180deg, #ffedd5 0%, #dcfce7 100%)', padding: '20px 26px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflowY: 'auto' }}>
      <h2 style={{ fontSize: '1.85rem', fontWeight: 900, color: '#2563eb', marginBottom: 4 }}>🤟 Siapkan Kamera Bahasa Isyarat</h2>
      <p style={{ color: '#475569', fontWeight: 700, fontSize: '0.92rem', marginBottom: 14 }}>
        Tunjukkan tanganmu ke kamera lebar, atau pakai Simulator Tangan Virtual di Mode Mouse!
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18, width: '100%', maxWidth: 920, marginBottom: 12, alignItems: 'center' }}>
        <div style={{ position: 'relative', aspectRatio: '16 / 9', borderRadius: 22, border: `3.5px solid ${signState.nearCameraEdge ? '#f59e0b' : '#1e293b'}`, overflow: 'hidden', background: '#1e293b', boxShadow: '0 5px 0 #1e293b' }}>
          <LiveCameraCanvas
            videoRef={videoRef}
            hands={signState.landmarks ? [signState.landmarks] : undefined}
            isDetected={signState.isDetected}
            nearEdge={signState.nearCameraEdge}
            showReticle={false}
            active={!isCameraLoading && !cameraError}
          />
          {isCameraLoading && (
            <div style={ov}><RefreshCw size={30} style={{ animation: 'spin 1s linear infinite', marginBottom: 8, color: '#fde047' }} /><span>Menghubungkan Webcam...</span></div>
          )}
          {!isCameraLoading && !cameraError && (
            <div style={{ position: 'absolute', top: 10, left: 10, background: signState.nearCameraEdge ? '#f59e0b' : signState.isDetected ? '#22c55e' : '#fde047', border: '2px solid #1e293b', borderRadius: 10, padding: '4px 10px', fontWeight: 900, fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 5 }}>
              {signState.isDetected ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
              <span>
                {signState.nearCameraEdge
                  ? 'Tangan terlalu pinggir — geser ke tengah'
                  : signState.isDetected
                    ? 'Tangan Terdeteksi!'
                    : 'Tunjukkan Tanganmu'}
              </span>
            </div>
          )}
          {cameraError && (
            <div style={ov}>
              <AlertTriangle size={32} color="#f87171" style={{ marginBottom: 6 }} />
              <div style={{ fontWeight: 900, color: '#fca5a5', marginBottom: 4 }}>Kamera Tidak Aktif</div>
              <p style={{ fontSize: '0.8rem', color: '#e2e8f0', marginBottom: 10 }}>{cameraError}</p>
              <button onClick={onRequestCamera} className="tactile-btn" style={{ background: '#38bdf8', border: '2px solid #0f172a', borderRadius: 10, padding: '6px 14px', fontWeight: 900 }}>Coba Lagi</button>
            </div>
          )}
        </div>

        <div style={{ background: '#ffffff', border: '3.5px solid #1e293b', borderRadius: 22, padding: 18, boxShadow: '0 5px 0 #1e293b', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontWeight: 900, fontSize: '1.15rem', marginBottom: 8 }}>Status Pose Jari</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6, marginBottom: 14 }}>
              {[
                ['Jempol', signState.pose.thumb],
                ['Telunjuk', signState.pose.index],
                ['Tengah', signState.pose.middle],
                ['Manis', signState.pose.ring],
                ['Kelingking', signState.pose.pinky],
              ].map(([name, active]) => (
                <div key={String(name)} style={{ background: active ? '#dcfce7' : '#f1f5f9', border: '2px solid #1e293b', borderRadius: 10, padding: '8px 4px', textAlign: 'center', fontSize: '0.72rem', fontWeight: 900 }}>
                  <div>{active ? '☝️' : '✊'}</div>
                  <div>{name}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button onClick={onStartWithCamera} className="tactile-btn" style={btn('#22c55e', '#15803d')}><Camera size={18} /><span>Mulai dengan Kamera</span><ArrowRight size={17} /></button>
            <button onClick={onStartWithMouse} className="tactile-btn" style={btn('#fde047', '#ca8a04')}><Hand size={18} /><span>Gunakan Mode Mouse (Simulator Tangan)</span></button>
          </div>
        </div>
      </div>

      <button onClick={onBack} className="tactile-btn" style={{ background: 'transparent', border: 'none', color: '#1e293b', fontWeight: 800, textDecoration: 'underline' }}>
        Kembali ke Menu Utama
      </button>
    </div>
  );
};

const ov: React.CSSProperties = { position: 'absolute', inset: 0, background: 'rgba(15, 23, 42, 0.92)', color: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20, textAlign: 'center', fontWeight: 800 };
function btn(bg: string, shadow: string): React.CSSProperties {
  return { background: bg, color: '#0f172a', border: '2.5px solid #1e293b', borderRadius: 14, padding: '10px 16px', fontWeight: 900, boxShadow: `0 4px 0 ${shadow}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 };
}
