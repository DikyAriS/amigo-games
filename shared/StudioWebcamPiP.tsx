import React from 'react';
import { Crosshair, Eye, EyeOff, MousePointer, Video } from 'lucide-react';
import { LiveCameraCanvas } from './LiveCameraCanvas';
import { ControllerSettings, computeActiveZone } from './controllerCore';
import type { SharedHandTrackingState } from './handDetectorCore';

export interface StudioWebcamPiPProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  handState: SharedHandTrackingState;
  showPiP: boolean;
  onTogglePiP: () => void;
  isCameraActive: boolean;
  isUsingMouse: boolean;
  activePinchLabel: string;
  controllerSettings?: ControllerSettings;
  onCalibrateCenter?: () => void;
}

export const StudioWebcamPiP: React.FC<StudioWebcamPiPProps> = ({
  videoRef,
  handState,
  showPiP,
  onTogglePiP,
  isCameraActive,
  isUsingMouse,
  activePinchLabel,
  controllerSettings,
  onCalibrateCenter,
}) => {
  const zone = controllerSettings ? computeActiveZone(controllerSettings) : undefined;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 14,
        right: 16,
        zIndex: 25,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 6,
      }}
    >
      {showPiP && (
        <div
          style={{
            width: 192,
            height: 108,
            borderRadius: 14,
            border: `3px solid ${handState.nearCameraEdge ? '#f59e0b' : '#1e293b'}`,
            background: '#0f172a',
            overflow: 'hidden',
            boxShadow: '0 6px 18px rgba(0, 0, 0, 0.45)',
            position: 'relative',
          }}
        >
          {isUsingMouse || !isCameraActive ? (
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#cbd5e1',
                fontSize: '0.75rem',
                fontWeight: 800,
                gap: 4,
              }}
            >
              <MousePointer size={20} color="#fbbf24" />
              <span>Mode Mouse Aktif</span>
            </div>
          ) : (
            <LiveCameraCanvas
              videoRef={videoRef}
              hands={handState.landmarks ? [handState.landmarks] : undefined}
              zone={zone}
              smoothedCursor={handState.smoothedCursor}
              isDetected={handState.isDetected}
              isPinching={handState.isPinching}
              nearEdge={handState.nearCameraEdge}
              compact
              maxWidth={280}
              active={showPiP && isCameraActive && !isUsingMouse}
            />
          )}
          <div
            style={{
              position: 'absolute',
              bottom: 6,
              left: 6,
              background: handState.nearCameraEdge
                ? '#f59e0b'
                : handState.isDetected
                  ? '#22c55e'
                  : '#f59e0b',
              color: '#0f172a',
              borderRadius: 8,
              padding: '2px 7px',
              fontSize: '0.64rem',
              fontWeight: 900,
            }}
          >
            {isUsingMouse
              ? 'MOUSE'
              : handState.nearCameraEdge
                ? '⚠️ PINGGIR'
                : handState.isPinching
                  ? activePinchLabel
                  : handState.isDetected
                    ? 'TANGAN SIAP'
                    : 'MENCARI...'}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {!isUsingMouse && isCameraActive && onCalibrateCenter && (
          <button
            type="button"
            onClick={onCalibrateCenter}
            disabled={!handState.isDetected}
            title="Pusatkan area gerak ke posisi tangan saat ini"
            className="tactile-btn"
            style={{
              background: handState.isDetected ? 'rgba(15, 23, 42, 0.88)' : 'rgba(51, 65, 85, 0.7)',
              color: handState.isDetected ? '#38bdf8' : '#94a3b8',
              border: '2px solid #38bdf8',
              borderRadius: 999,
              padding: '5px 10px',
              fontSize: '0.72rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              cursor: handState.isDetected ? 'pointer' : 'not-allowed',
            }}
          >
            <Crosshair size={13} />
            <span>Pusatkan</span>
          </button>
        )}

        <button
          type="button"
          onClick={onTogglePiP}
          className="tactile-btn"
          style={{
            background: 'rgba(15, 23, 42, 0.86)',
            color: '#f8fafc',
            border: '2px solid #fbbf24',
            borderRadius: 999,
            padding: '5px 12px',
            fontSize: '0.74rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          {showPiP ? <EyeOff size={13} /> : <Eye size={13} />}
          <Video size={13} />
          <span>{showPiP ? 'Sembunyikan Kamera' : 'Tampilkan Kamera'}</span>
        </button>
      </div>
    </div>
  );
};
