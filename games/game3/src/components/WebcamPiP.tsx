import React from 'react';
import { Camera, ChevronDown, ChevronUp, Crosshair, Hand } from 'lucide-react';
import { LiveCameraCanvas } from '@shared/LiveCameraCanvas';
import { ControllerSettings, computeActiveZone } from '@shared/controllerCore';
import { HandTrackingState } from '../types/game';

interface WebcamPiPProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  handState: HandTrackingState;
  showPiP: boolean;
  onTogglePiP: () => void;
  isCameraActive: boolean;
  isUsingMouse: boolean;
  controllerSettings?: ControllerSettings;
  onCalibrateCenter?: () => void;
}

export const WebcamPiP: React.FC<WebcamPiPProps> = ({
  videoRef,
  handState,
  showPiP,
  onTogglePiP,
  isCameraActive,
  isUsingMouse,
  controllerSettings,
  onCalibrateCenter,
}) => {
  const zone = controllerSettings ? computeActiveZone(controllerSettings) : undefined;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 14,
        right: 18,
        zIndex: 30,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {!isUsingMouse && isCameraActive && onCalibrateCenter && (
          <button
            type="button"
            onClick={onCalibrateCenter}
            disabled={!handState.isDetected}
            title="Pusatkan area gerak ke posisi tangan sekarang"
            style={{
              background: 'rgba(15, 23, 42, 0.9)',
              border: '2px solid #38bdf8',
              borderBottom: showPiP ? 'none' : '2px solid #38bdf8',
              borderRadius: showPiP ? '10px 10px 0 0' : '10px',
              padding: '4px 8px',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              cursor: handState.isDetected ? 'pointer' : 'not-allowed',
              color: handState.isDetected ? '#38bdf8' : '#94a3b8',
              fontSize: '0.7rem',
              fontWeight: 800,
            }}
          >
            <Crosshair size={12} />
            <span>Pusatkan</span>
          </button>
        )}

        <div
          onClick={onTogglePiP}
          style={{
            background: 'rgba(15, 23, 42, 0.88)',
            border: '2px solid #000000',
            borderBottom: showPiP ? 'none' : '2px solid #000000',
            borderRadius: showPiP ? '12px 12px 0 0' : '12px',
            padding: '4px 10px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            cursor: 'pointer',
            color: '#ffffff',
            fontSize: '0.75rem',
            fontWeight: 800,
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
          }}
        >
          <Camera size={14} />
          <span>{isUsingMouse ? 'Mode Mouse' : 'Webcam Live'}</span>
          {handState.isDetected && (
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: handState.nearCameraEdge ? '#f59e0b' : '#22c55e',
                boxShadow: `0 0 6px ${handState.nearCameraEdge ? '#f59e0b' : '#22c55e'}`,
              }}
            />
          )}
          {showPiP ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </div>
      </div>

      {showPiP && (
        <div
          style={{
            position: 'relative',
            width: 192,
            height: 108,
            background: '#020617',
            border: `2px solid ${handState.nearCameraEdge ? '#f59e0b' : '#000000'}`,
            borderRadius: '12px 0 12px 12px',
            overflow: 'hidden',
            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.4)',
          }}
        >
          {!isUsingMouse && isCameraActive ? (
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
          ) : (
            <div style={{ width: '100%', height: '100%', background: '#020617' }} />
          )}

          {handState.isPinching && (
            <div
              style={{
                position: 'absolute',
                top: 6,
                right: 6,
                background: '#fbbf24',
                color: '#000000',
                border: '1.5px solid #000000',
                borderRadius: 6,
                padding: '2px 6px',
                fontSize: '0.68rem',
                fontWeight: 900,
              }}
            >
              👌 PINCH!
            </div>
          )}

          <div
            style={{
              position: 'absolute',
              bottom: 4,
              left: 6,
              fontSize: '0.64rem',
              fontWeight: 800,
              color: handState.nearCameraEdge
                ? '#fbbf24'
                : handState.isDetected
                  ? '#86efac'
                  : '#f87171',
              textShadow: '0 1px 2px #000000',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Hand size={11} />
            <span>
              {isUsingMouse
                ? 'Mouse Aktif'
                : handState.nearCameraEdge
                  ? 'Tangan terlalu pinggir'
                  : handState.isDetected
                    ? 'Tangan Terdeteksi'
                    : 'Mencari Tangan...'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
