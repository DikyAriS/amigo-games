import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  MousePointer,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { ControllerCalibrationControls } from './ControllerCalibrationControls';
import { LiveCameraCanvas } from './LiveCameraCanvas';
import { ControllerSettings, computeActiveZone } from './controllerCore';
import type { SharedHandDetector, SharedHandTrackingState } from './handDetectorCore';

export interface PopLearnCameraSetupProps {
  handDetector: SharedHandDetector;
  handState: SharedHandTrackingState;
  videoRef: React.RefObject<HTMLVideoElement>;
  isCameraLoading: boolean;
  isCameraActive: boolean;
  cameraError: string | null;
  onRequestCamera: () => void;
  onStartGame: () => void;
  onUseMouseFallback: () => void;
}

export const PopLearnCameraSetup: React.FC<PopLearnCameraSetupProps> = ({
  handDetector,
  handState,
  videoRef,
  isCameraLoading,
  isCameraActive,
  cameraError,
  onRequestCamera,
  onStartGame,
  onUseMouseFallback,
}) => {
  const [settings, setSettings] = useState<ControllerSettings>(() =>
    handDetector.getControllerSettings()
  );

  useEffect(() => {
    setSettings(handDetector.getControllerSettings());
    return handDetector.subscribeSettings(setSettings);
  }, [handDetector]);

  useEffect(() => {
    if (!isCameraActive && !isCameraLoading && !cameraError) {
      onRequestCamera();
    }
  }, [isCameraActive, isCameraLoading, cameraError, onRequestCamera]);

  const isPinching = handState.isPinching;
  const pinchStrengthPercent = Math.min(100, Math.round(handState.pinchStrength * 100));
  const zone = computeActiveZone(settings);

  return (
    <div className="modal-overlay">
      <div className="cartoon-card" style={{ maxWidth: '820px', padding: '22px 26px' }}>
        <h2 className="cartoon-title" style={{ fontSize: '28px', marginBottom: '4px' }}>
          KALIBRASI KAMERA & GERAKAN TANGAN
        </h2>
        <p className="cartoon-subtitle" style={{ marginBottom: '12px', fontSize: '15px' }}>
          Gerakkan tangan di dalam kotak biru untuk menjangkau 100% layar tanpa tangan keluar kamera
        </p>

        {/* Live 16:9 Wide Camera Feed Canvas */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '540px',
            aspectRatio: '16 / 9',
            margin: '0 auto 12px auto',
            borderRadius: '20px',
            overflow: 'hidden',
            border: `4px solid ${
              handState.nearCameraEdge ? '#f59e0b' : handState.isDetected ? '#51cf66' : '#339af0'
            }`,
            background: '#0f172a',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isCameraActive ? (
            <LiveCameraCanvas
              videoRef={videoRef}
              hands={handState.landmarks ? [handState.landmarks] : undefined}
              zone={zone}
              smoothedCursor={handState.smoothedCursor}
              isDetected={handState.isDetected}
              isPinching={isPinching}
              nearEdge={handState.nearCameraEdge}
              active={isCameraActive}
            />
          ) : (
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
                  <AlertTriangle size={44} color="#ff6b6b" style={{ marginBottom: '8px' }} />
                  <p style={{ fontWeight: 800, fontSize: '15px', marginBottom: '6px', color: '#ff8787' }}>
                    Izin Kamera Diperlukan
                  </p>
                  <p style={{ fontSize: '13px', color: '#cbd5e1', marginBottom: '14px', maxWidth: '400px' }}>
                    {cameraError}
                  </p>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                      className="btn-primary-cartoon"
                      onClick={onRequestCamera}
                      style={{ fontSize: '14px', padding: '10px 20px' }}
                    >
                      <RefreshCw size={16} />
                      <span>Coba Lagi</span>
                    </button>
                    <button
                      className="btn-secondary-cartoon"
                      onClick={onUseMouseFallback}
                      style={{ fontSize: '14px', padding: '10px 20px' }}
                    >
                      <MousePointer size={16} />
                      <span>Gunakan Mouse</span>
                    </button>
                  </div>
                </>
              ) : isCameraLoading ? (
                <>
                  <div style={{ fontSize: '38px', marginBottom: '8px', animation: 'spin 2s linear infinite' }}>
                    ⏳
                  </div>
                  <p style={{ fontWeight: 800, fontSize: '15px', marginBottom: '4px' }}>
                    Meminta Izin Kamera...
                  </p>
                  <p style={{ fontSize: '13px', color: '#94a3b8' }}>
                    Silakan klik <strong>"Izinkan" (Allow)</strong> pada dialog izin kamera di browser Anda.
                  </p>
                </>
              ) : (
                <>
                  <Camera size={46} color="#74c0fc" style={{ marginBottom: '10px' }} />
                  <p style={{ fontWeight: 800, fontSize: '16px', marginBottom: '12px' }}>
                    Kamera Belum Aktif
                  </p>
                  <button
                    className="btn-primary-cartoon"
                    onClick={onRequestCamera}
                    style={{ fontSize: '16px', padding: '11px 24px' }}
                  >
                    <Camera size={18} />
                    <span>Izinkan & Aktifkan Kamera</span>
                  </button>
                </>
              )}
            </div>
          )}

          {isCameraActive && (
            <div
              style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
                background: 'rgba(0, 0, 0, 0.78)',
                color: '#fff',
                padding: '5px 11px',
                borderRadius: '10px',
                fontSize: '12px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                backdropFilter: 'blur(4px)',
              }}
            >
              {handState.isDetected ? (
                <>
                  <CheckCircle2 size={16} color={handState.nearCameraEdge ? '#fbbf24' : '#51cf66'} />
                  <span style={{ color: handState.nearCameraEdge ? '#fbbf24' : '#51cf66' }}>
                    {handState.nearCameraEdge ? 'Tangan Dekat Tepi Kamera' : 'Tangan Terdeteksi!'}
                  </span>
                </>
              ) : (
                <>
                  <Camera size={16} color="#ffd43b" />
                  <span>Arahkan tangan ke depan kamera...</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Pinch Strength Meter */}
        <div style={{ marginBottom: '10px', textAlign: 'left' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '12px',
              fontWeight: 800,
              color: '#475569',
              marginBottom: '4px',
            }}
          >
            <span>Indikator Gesture Pinch (👌 Satukan Jempol & Telunjuk):</span>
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

        {/* Ergonomic Reach, Sensitivity & Auto-Center Calibration */}
        <div style={{ marginBottom: '14px' }}>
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

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button
            className="btn-secondary-cartoon"
            onClick={onUseMouseFallback}
            style={{ fontSize: '15px', padding: '10px 22px' }}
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
              fontSize: '18px',
              padding: '11px 30px',
            }}
          >
            <span>Mulai Bermain</span>
            <Sparkles size={19} />
          </button>
        </div>
      </div>
    </div>
  );
};
