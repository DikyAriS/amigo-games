import React from 'react';
import { Crosshair, Maximize2, Minimize2 } from 'lucide-react';
import { LiveCameraCanvas } from './LiveCameraCanvas';
import { ControllerSettings, computeActiveZone } from './controllerCore';
import type { SharedHandTrackingState } from './handDetectorCore';

export interface PopLearnWebcamPiPProps {
  handState: SharedHandTrackingState;
  videoRef: React.RefObject<HTMLVideoElement>;
  visible: boolean;
  controllerSettings?: ControllerSettings;
  onCalibrateCenter?: () => void;
}

export const PopLearnWebcamPiP: React.FC<PopLearnWebcamPiPProps> = ({
  handState,
  videoRef,
  visible,
  controllerSettings,
  onCalibrateCenter,
}) => {
  const [isMinimized, setIsMinimized] = React.useState(false);

  if (!visible) return null;
  const zone = controllerSettings ? computeActiveZone(controllerSettings) : undefined;

  return (
    <div
      className={`webcam-pip ${isMinimized ? 'minimized' : ''}`}
      style={{
        borderColor: handState.nearCameraEdge ? '#f59e0b' : undefined,
      }}
    >
      {!isMinimized ? (
        <>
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
            active={!isMinimized && visible}
          />
          <div className="webcam-pip-overlay">
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
              <div
                className={`webcam-pip-status-dot ${handState.isDetected ? '' : 'inactive'}`}
                style={{
                  background: handState.nearCameraEdge ? '#fbbf24' : undefined,
                  flexShrink: 0,
                }}
              />
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {handState.nearCameraEdge
                  ? 'Pinggir'
                  : handState.isDetected
                    ? 'Tangan Siap'
                    : 'Mencari...'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
              {handState.isPinching && (
                <span
                  style={{
                    background: '#ffd43b',
                    color: '#7c3a0e',
                    padding: '1px 4px',
                    borderRadius: '4px',
                    fontWeight: 900,
                    fontSize: '10px',
                  }}
                >
                  PINCH
                </span>
              )}
              {onCalibrateCenter && (
                <button
                  type="button"
                  onClick={onCalibrateCenter}
                  disabled={!handState.isDetected}
                  title="Pusatkan area gerak ke posisi tangan sekarang"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: handState.isDetected ? '#38bdf8' : '#64748b',
                    cursor: handState.isDetected ? 'pointer' : 'not-allowed',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Crosshair size={13} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsMinimized(true)}
                style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', padding: 0 }}
                title="Perkecil Kamera"
              >
                <Minimize2 size={14} />
              </button>
            </div>
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={() => setIsMinimized(false)}
          style={{
            width: '100%',
            height: '100%',
            background: '#1c7ed6',
            border: 'none',
            borderRadius: '50%',
            color: '#fff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          title="Buka Kamera"
        >
          <Maximize2 size={20} />
        </button>
      )}
    </div>
  );
};
