import React, { useState } from 'react';
import { Crosshair, Maximize2, Minimize2 } from 'lucide-react';
import { LiveCameraCanvas } from '@shared/LiveCameraCanvas';
import { ControllerSettings, computeActiveZone } from '@shared/controllerCore';
import { HandTrackingState } from '../../../types/game';

interface SortMasterWebcamPiPProps {
  handState: HandTrackingState;
  videoRef: React.RefObject<HTMLVideoElement>;
  visible: boolean;
  controllerSettings?: ControllerSettings;
  onCalibrateCenter?: () => void;
}

export const SortMasterWebcamPiP: React.FC<SortMasterWebcamPiPProps> = ({
  handState,
  videoRef,
  visible,
  controllerSettings,
  onCalibrateCenter,
}) => {
  const [isMinimized, setIsMinimized] = useState<boolean>(false);

  if (!visible) return null;
  const zone = controllerSettings ? computeActiveZone(controllerSettings) : undefined;

  return (
    <div
      className={`sm-webcam-pip ${isMinimized ? 'minimized' : ''}`}
      onClick={() => isMinimized && setIsMinimized(false)}
      title={isMinimized ? 'Klik untuk memperbesar webcam' : undefined}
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
            className="sm-webcam-video"
          />

          <div className="sm-webcam-badge">
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <div
                className={`sm-status-dot ${handState.isDetected ? '' : 'off'}`}
                style={{ background: handState.nearCameraEdge ? '#fbbf24' : undefined }}
              />
              <span>
                {handState.nearCameraEdge
                  ? 'Pinggir'
                  : handState.isDetected
                    ? handState.isPinching
                      ? '👌 Pinch'
                      : '✋ AI On'
                    : 'Lost'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {onCalibrateCenter && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCalibrateCenter();
                  }}
                  disabled={!handState.isDetected}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: handState.isDetected ? '#38bdf8' : '#64748b',
                    cursor: handState.isDetected ? 'pointer' : 'not-allowed',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '2px',
                  }}
                  title="Pusatkan area gerak ke posisi tangan sekarang"
                >
                  <Crosshair size={12} />
                </button>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMinimized(true);
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#fff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '2px',
                }}
                title="Perkecil webcam"
              >
                <Minimize2 size={12} />
              </button>
            </div>
          </div>
        </>
      ) : (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0,0,0,0.6)',
            color: '#fff',
            borderRadius: '50%',
          }}
        >
          <Maximize2 size={16} />
        </div>
      )}
    </div>
  );
};
