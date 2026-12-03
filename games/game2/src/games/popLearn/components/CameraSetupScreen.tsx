import React from 'react';
import { PopLearnCameraSetup } from '@shared/PopLearnCameraSetup';
import { HandDetector } from '../../../vision/handDetector';
import { HandTrackingState } from '../../../types/game';

interface CameraSetupScreenProps {
  handDetector: HandDetector;
  handState: HandTrackingState;
  videoRef: React.RefObject<HTMLVideoElement>;
  isCameraLoading: boolean;
  isCameraActive: boolean;
  cameraError: string | null;
  onRequestCamera: () => void;
  onStartGame: () => void;
  onUseMouseFallback: () => void;
}

export const CameraSetupScreen: React.FC<CameraSetupScreenProps> = (props) => (
  <PopLearnCameraSetup {...props} />
);
