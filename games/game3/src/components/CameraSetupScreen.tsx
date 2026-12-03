import React, { useEffect, useRef, useState } from 'react';
import { Camera, MousePointer, CheckCircle2, AlertTriangle, ArrowRight, RefreshCw } from 'lucide-react';
import { ControllerCalibrationControls } from '@shared/ControllerCalibrationControls';
import { LiveCameraCanvas } from '@shared/LiveCameraCanvas';
import { ControllerSettings, computeActiveZone } from '@shared/controllerCore';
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
  const [settings, setSettings] = useState<ControllerSettings>(() =>
    handDetector.getControllerSettings()
  );
  const [pinchSuccessCount, setPinchSuccessCount] = useState<number>(0);
  const prevPinchRef = useRef<boolean>(false);

  useEffect(() => {
    setSettings(handDetector.getControllerSettings());
    return handDetector.subscribeSettings(setSettings);
  }, [handDetector]);

  useEffect(() => {
    if (!isCameraActive && !isCameraLoading && !cameraError) {
      onRequestCamera();
    }
  }, [isCameraActive, isCameraLoading, cameraError, onRequestCamera]);

  useEffect(() => {
    if (!prevPinchRef.current && handState.isPinching) {
      setPinchSuccessCount((c) => c + 1);
      SoundManager.getInstance().playPinch();
    }
    prevPinchRef.current = handState.isPinching;
  }, [handState.isPinching]);

  const zone = computeActiveZone(settings);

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
        padding: '18px 24px',
        color: '#ffffff',
        overflowY: 'auto',
      }}
    >
      <h2
        style={{
          fontSize: '2rem',
          fontWeight: 900,
          color: '#fef08a',
          textShadow: '3px 3px 0 #000000',
          margin: '0 0 6px 0',
        }}
      >
        📷 PENGATURAN KAMERA & GESTURE
      </h2>
      <p style={{ fontSize: '0.92rem', color: '#e0f2fe', margin: '0 0 14px 0', fontWeight: 700 }}>
        Gerakkan tangan di dalam kotak biru agar tetap masuk kamera saat menjangkau semua ikan!
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 18,
          maxWidth: 940,
          width: '100%',
          marginBottom: 14,
          alignItems: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            background: '#020617',
            border: `3.5px solid ${handState.nearCameraEdge ? '#f59e0b' : handState.isDetected ? '#22c55e' : '#000000'}`,
            borderRadius: 24,
            overflow: 'hidden',
            aspectRatio: '16 / 9',
            boxShadow: '0 6px 0 #000000',
          }}
        >
          <LiveCameraCanvas
            videoRef={videoRef}
            hands={handState.landmarks ? [handState.landmarks] : undefined}
            zone={zone}
            smoothedCursor={handState.smoothedCursor}
            isDetected={handState.isDetected}
            isPinching={handState.isPinching}
            nearEdge={handState.nearCameraEdge}
            active={!isCameraLoading && !cameraError}
          />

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
              <RefreshCw size={36} style={{ animation: 'spin 1.2s linear infinite', marginBottom: 10, color: '#38bdf8' }} />
              <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>Menghubungkan Webcam...</span>
            </div>
          )}

          {!isCameraLoading && !cameraError && (
            <div
              style={{
                position: 'absolute',
                top: 12,
                left: 12,
                background: handState.nearCameraEdge ? '#f59e0b' : handState.isDetected ? '#22c55e' : '#f59e0b',
                color: '#000000',
                border: '2px solid #000000',
                borderRadius: 12,
                padding: '4px 12px',
                fontSize: '0.78rem',
                fontWeight: 900,
                boxShadow: '0 2px 0 #000000',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                zIndex: 5,
              }}
            >
              {handState.isDetected ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
              <span>
                {handState.nearCameraEdge
                  ? 'Tangan Dekat Tepi Kamera'
                  : handState.isDetected
                    ? 'Tangan Terdeteksi!'
                    : 'Arahkan Tangan ke Kamera'}
              </span>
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
                fontSize: '0.82rem',
                fontWeight: 900,
                boxShadow: '0 2px 0 #000000',
                zIndex: 5,
              }}
            >
              👌 PINCH!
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
              <p style={{ fontSize: '0.8rem', color: '#e2e8f0', margin: '0 0 14px 0' }}>{cameraError}</p>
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

        <div
          style={{
            background: 'rgba(255, 255, 255, 0.96)',
            border: '3.5px solid #000000',
            borderRadius: 24,
            padding: '18px',
            color: '#0f172a',
            boxShadow: '0 6px 0 #000000',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 900, margin: 0 }}>
              🎯 Uji Gerakan Jepit (Pinch Test)
            </h3>

            <div
              style={{
                background: pinchSuccessCount > 0 ? '#dcfce7' : '#f1f5f9',
                border: '2.5px solid #000000',
                borderRadius: 14,
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#64748b' }}>
                  JUMLAH PINCH BERHASIL:
                </div>
                <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#15803d' }}>
                  {pinchSuccessCount} kali 👌
                </div>
              </div>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: handState.isPinching ? '#22c55e' : '#cbd5e1',
                  border: '2px solid #000000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.3rem',
                }}
              >
                {handState.isPinching ? '👌' : '✋'}
              </div>
            </div>

            <ControllerCalibrationControls
              settings={settings}
              isHandDetected={handState.isDetected}
              nearCameraEdge={handState.nearCameraEdge}
              showPinchSlider
              compact
              onChangeReachGain={(reachGain) => handDetector.setControllerSettings({ reachGain })}
              onChangePinchSensitivity={(pinchSensitivity) =>
                handDetector.setControllerSettings({ pinchSensitivity })
              }
              onCalibrateCenter={() => handDetector.calibrateCenterFromCurrentHand()}
              onResetDefaults={() => handDetector.resetControllerSettings()}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              onClick={onStartWithCamera}
              style={{
                background: '#22c55e',
                color: '#000000',
                border: '2.5px solid #000000',
                borderRadius: 14,
                padding: '11px 18px',
                fontSize: '1rem',
                fontWeight: 900,
                cursor: 'pointer',
                boxShadow: '0 4px 0 #15803d',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Camera size={19} />
              <span>Lanjut Bermain dengan Kamera</span>
              <ArrowRight size={17} />
            </button>

            <button
              onClick={onStartWithMouse}
              style={{
                background: '#fef08a',
                color: '#000000',
                border: '2.5px solid #000000',
                borderRadius: 14,
                padding: '9px 16px',
                fontSize: '0.9rem',
                fontWeight: 900,
                cursor: 'pointer',
                boxShadow: '0 3px 0 #ca8a04',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <MousePointer size={17} />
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
