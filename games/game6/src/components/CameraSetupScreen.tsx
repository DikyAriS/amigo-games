import React from 'react';
import { StudioCameraSetup } from '@shared/StudioCameraSetup';
import { HandDetector } from '../vision/handDetector';
import { HandTrackingState } from '../types/game';
import { SoundManager } from '../audio/soundManager';

interface CameraSetupScreenProps {
  handDetector: HandDetector;
  handState: HandTrackingState;
  videoRef: React.RefObject<HTMLVideoElement>;
  isCameraActive: boolean;
  isCameraLoading: boolean;
  cameraError: string | null;
  onRequestCamera: () => void;
  onStartWithCamera: () => void;
  onStartWithMouse: () => void;
  onBack: () => void;
}

export const CameraSetupScreen: React.FC<CameraSetupScreenProps> = (props) => (
  <StudioCameraSetup
    {...props}
    title="📷 Siapkan Kamera & Kabel Pelangi"
    subtitle="Gerakkan tangan di dalam kotak biru untuk menjangkau kartu kiri hingga kanan dengan mudah."
    pinchHint="Rapatkan ibu jari dan telunjuk untuk memilih serta menyambungkan kabel pasangan."
    onPinchDetected={() => SoundManager.getInstance().playPinch()}
  />
);
