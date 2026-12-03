import React from 'react';
import { StudioWebcamPiP } from '@shared/StudioWebcamPiP';
import type { ControllerSettings } from '@shared/controllerCore';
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

export const WebcamPiP: React.FC<WebcamPiPProps> = (props) => (
  <StudioWebcamPiP {...props} activePinchLabel="TARIK KABEL" />
);
