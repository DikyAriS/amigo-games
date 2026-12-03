import React from 'react';
import { PopLearnWebcamPiP } from '@shared/PopLearnWebcamPiP';
import type { ControllerSettings } from '@shared/controllerCore';
import { HandTrackingState } from '../../../types/game';

interface WebcamPiPProps {
  handState: HandTrackingState;
  videoRef: React.RefObject<HTMLVideoElement>;
  visible: boolean;
  controllerSettings?: ControllerSettings;
  onCalibrateCenter?: () => void;
}

export const WebcamPiP: React.FC<WebcamPiPProps> = (props) => (
  <PopLearnWebcamPiP {...props} />
);
