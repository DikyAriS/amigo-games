import React, { useEffect, useState } from 'react';
import { AlertTriangle, Camera, CheckCircle2, MousePointer, RefreshCw } from 'lucide-react';
import { ControllerCalibrationControls } from '@shared/ControllerCalibrationControls';
import { LiveCameraCanvas } from '@shared/LiveCameraCanvas';
import { ControllerSettings, computeActiveZone } from '@shared/controllerCore';
import { HandDetector } from '../../../vision/handDetector';
import { HandTrackingState } from '../../../types/game';

interface SortMasterCameraSetupProps {
  handDetector: HandDetector;
  videoRef: React.RefObject<HTMLVideoElement>;
  handState: HandTrackingState;
  isLoading: boolean;
  isCameraActive: boolean;
  cameraError: string | null;
  onStartPlaying: () => void;
  onUseMouseFallback: () => void;
  onRequestCamera: () => void;
}

export const SortMasterCameraSetup: React.FC<SortMasterCameraSetupProps> = ({
  handDetector,
  videoRef,
  handState,
  isLoading,
  isCameraActive,
  cameraError,
  onStartPlaying,
  onUseMouseFallback,
  onRequestCamera,
}) => {
  const [settings, setSettings] = useState<ControllerSettings>(() =>
    handDetector.getControllerSettings()
  );

  useEffect(() => {
    setSettings(handDetector.getControllerSettings());
    return handDetector.subscribeSettings(setSettings);
  }, [handDetector]);

  useEffect(() => {
    if (!isCameraActive && !isLoading && !cameraError) {
      onRequestCamera();
    }
  }, [isCameraActive, isLoading, cameraError, onRequestCamera]);

  const zone = computeActiveZone(settings);

  return (
    <div className="sm-modal-backdrop">
      <div className="sm-cartoon-card" style={{ maxWidth: '760px', padding: '22px 26px' }}>
        <h2 className="sm-title-main" style={{ fontSize: '28px' }}>
          PERSIAPAN KAMERA
        </h2>
        <p className="sm-subtitle" style={{ marginBottom: '12px', fontSize: '14px' }}>
          Gerakkan tangan di dalam kotak biru untuk menjangkau ke-4 monster tanpa keluar kamera
        </p>

        {/* 16:9 Wide Video / Calibration Preview Box */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '500px',
            aspectRatio: '16 / 9',
            margin: '0 auto 12px auto',
            borderRadius: '20px',
            overflow: 'hidden',
            border: `4px solid ${
              handState.nearCameraEdge ? '#f59e0b' : handState.isDetected ? '#51cf66' : '#339af0'
            }`,
            boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
            background: '#0f172a',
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
              isPinching={handState.isPinching}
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
                width: '100%',
                height: '100%',
              }}
            >
              {cameraError ? (
                <>
                  <AlertTriangle size={40} color="#ff6b6b" style={{ marginBottom: '8px' }} />
                  <p style={{ fontWeight: 800, fontSize: '15px', marginBottom: '4px', color: '#ff8787' }}>
                    Izin Kamera Diperlukan
                  </p>
                  <p style={{ fontSize: '12px', color: '#cbd5e1', marginBottom: '12px', maxWidth: '340px', lineHeight: 1.4 }}>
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
                  <Camera size={42} color="#74c0fc" style={{ marginBottom: '8px' }} />
                  <p style={{ fontWeight: 800, fontSize: '15px', marginBottom: '12px' }}>
                    Kamera Belum Aktif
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
                background: 'rgba(0,0,0,0.68)',
                padding: '6px 12px',
                borderRadius: '10px',
                color: '#fff',
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div className={`sm-status-dot ${handState.isDetected ? '' : 'off'}`} />
                <span>
                  {handState.nearCameraEdge
                    ? '⚠️ Dekat tepi kamera'
                    : handState.isDetected
                      ? 'Tangan Terdeteksi'
                      : 'Mencari Tangan...'}
                </span>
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
        <div style={{ marginBottom: '10px', maxWidth: '500px', margin: '0 auto 10px auto', textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
            <span>Tes Kekuatan Pinch (👌 Satukan Jari):</span>
            <span style={{ color: handState.isPinching ? '#2b8a3e' : '#475569' }}>
              {Math.round(handState.pinchStrength * 100)}%
            </span>
          </div>

          <div
            style={{
              height: '14px',
              width: '100%',
              background: '#e2e8f0',
              borderRadius: '14px',
              overflow: 'hidden',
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

        {/* Ergonomic Reach, Pinch Sensitivity & Center Calibration */}
        <div style={{ maxWidth: '500px', margin: '0 auto 14px auto' }}>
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
          <button className="sm-btn-primary" onClick={onStartPlaying} style={{ fontSize: '19px', padding: '11px 36px' }}>
            <CheckCircle2 size={21} />
            <span>Siap Bermain!</span>
          </button>

          <button className="sm-btn-outline" onClick={onUseMouseFallback}>
            <MousePointer size={17} />
            <span>Gunakan Kontrol Mouse / Touch (Testing)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
