import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, Camera, CheckCircle2, MousePointer, RefreshCw } from 'lucide-react';
import { ControllerCalibrationControls } from './ControllerCalibrationControls';
import { LiveCameraCanvas } from './LiveCameraCanvas';
import { ControllerSettings, computeActiveZone } from './controllerCore';
import type { SharedHandDetector, SharedHandTrackingState } from './handDetectorCore';

export interface StudioCameraSetupProps {
  title: string;
  subtitle: string;
  pinchHint: string;
  handDetector: SharedHandDetector;
  handState: SharedHandTrackingState;
  videoRef: React.RefObject<HTMLVideoElement>;
  isCameraActive: boolean;
  isCameraLoading: boolean;
  cameraError: string | null;
  onRequestCamera: () => void;
  onStartWithCamera: () => void;
  onStartWithMouse: () => void;
  onBack: () => void;
  onPinchDetected?: () => void;
}

export const StudioCameraSetup: React.FC<StudioCameraSetupProps> = ({
  title,
  subtitle,
  pinchHint,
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
  onPinchDetected,
}) => {
  const [settings, setSettings] = useState<ControllerSettings>(() =>
    handDetector.getControllerSettings()
  );
  const [pinchCount, setPinchCount] = useState(0);
  const prevPinchRef = useRef(false);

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
      setPinchCount((c) => c + 1);
      onPinchDetected?.();
    }
    prevPinchRef.current = handState.isPinching;
  }, [handState.isPinching, onPinchDetected]);

  const zone = computeActiveZone(settings);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 40,
        background: 'linear-gradient(180deg, #1d214a 0%, #11132d 100%)',
        padding: '16px 22px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflowY: 'auto',
      }}
    >
      <h2 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fde047', marginBottom: 4 }}>
        {title}
      </h2>
      <p style={{ color: '#cbd5e1', fontWeight: 700, fontSize: '0.9rem', marginBottom: 12 }}>
        {subtitle}
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 16,
          width: '100%',
          maxWidth: 940,
          marginBottom: 12,
          alignItems: 'stretch',
        }}
      >
        <div
          style={{
            position: 'relative',
            aspectRatio: '16 / 9',
            borderRadius: 22,
            border: `3.5px solid ${handState.nearCameraEdge ? '#f59e0b' : handState.isDetected ? '#22c55e' : '#0f172a'}`,
            overflow: 'hidden',
            background: '#0f172a',
            boxShadow: '0 6px 0 #000000',
            alignSelf: 'center',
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
                background: handState.nearCameraEdge ? '#f59e0b' : handState.isDetected ? '#22c55e' : '#fbbf24',
                color: '#0f172a',
                border: '2px solid #0f172a',
                borderRadius: 10,
                padding: '4px 10px',
                fontWeight: 900,
                fontSize: '0.76rem',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              {handState.isDetected ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
              <span>
                {handState.nearCameraEdge
                  ? 'Tangan Dekat Tepi Kamera'
                  : handState.isDetected
                    ? 'Tangan Terdeteksi!'
                    : 'Tunjukkan Tanganmu'}
              </span>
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
            padding: 16,
            boxShadow: '0 6px 0 #451a03',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <h3 style={{ fontWeight: 900, fontSize: '1.1rem', marginBottom: 4 }}>👌 Uji Gerakan Pinch</h3>
              <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0 }}>{pinchHint}</p>
            </div>

            <div
              className="tabular-nums"
              style={{
                background: pinchCount > 0 ? '#dcfce7' : '#f1f5f9',
                border: '2px solid #0f172a',
                borderRadius: 12,
                padding: '8px 12px',
                fontWeight: 900,
                fontSize: '0.88rem',
                color: '#15803d',
              }}
            >
              Pinch terdeteksi: {pinchCount} kali 👌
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
              className="tactile-btn"
              style={{
                background: '#22c55e',
                color: '#0f172a',
                border: '2.5px solid #0f172a',
                borderRadius: 14,
                padding: '10px 16px',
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
                padding: '9px 16px',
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
        style={{
          background: 'transparent',
          border: 'none',
          color: '#cbd5e1',
          fontWeight: 800,
          textDecoration: 'underline',
        }}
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
