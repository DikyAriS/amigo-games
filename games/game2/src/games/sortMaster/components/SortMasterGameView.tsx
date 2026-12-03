import React, { useRef, useEffect, useState, useCallback } from 'react';
import { ControllerSettings, loadControllerSettings } from '@shared/controllerCore';
import { AcademicLevelId, SortMasterStats } from '../../../types/sortMaster';
import { GameScreen, HandTrackingState } from '../../../types/game';
import { ACADEMIC_LEVELS } from '../academicDataset';
import { SortMasterEngine } from '../sortMasterEngine';
import { HandDetector } from '../../../vision/handDetector';
import { SoundManager } from '../../../audio/soundManager';
import { SortMasterStartScreen } from './SortMasterStartScreen';
import { SortMasterCameraSetup } from './SortMasterCameraSetup';
import { SortMasterPauseScreen } from './SortMasterPauseScreen';
import { SortMasterResultScreen } from './SortMasterResultScreen';
import { SortMasterTopOverlay } from './SortMasterTopOverlay';
import { SortMasterWebcamPiP } from './SortMasterWebcamPiP';
import '../../../styles/sortMaster.css';

interface SortMasterGameViewProps {
  onBackToHub?: () => void;
}

export const SortMasterGameView: React.FC<SortMasterGameViewProps> = ({ onBackToHub }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Engines
  const engineRef = useRef<SortMasterEngine | null>(null);
  const handDetectorRef = useRef<HandDetector | null>(null);
  const soundManagerRef = useRef<SoundManager>(SoundManager.getInstance());

  // Screen & Level
  const [screen, setScreen] = useState<GameScreen>('start');
  const [selectedLevelId, setSelectedLevelId] = useState<AcademicLevelId>('shapes');
  const [stats, setStats] = useState<SortMasterStats>({
    score: 0,
    lives: 3,
    maxLives: 3,
    totalCorrect: 0,
    totalErrors: 0,
    streak: 0,
    levelId: 'shapes',
    levelName: 'Bangun Datar',
    elapsedSeconds: 0,
    accuracy: 100,
  });

  // Settings
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showPiP, setShowPiP] = useState<boolean>(true);
  const [controllerSettings, setControllerSettings] = useState<ControllerSettings>(() =>
    loadControllerSettings()
  );

  // Vision
  const [isCameraLoading, setIsCameraLoading] = useState<boolean>(false);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [handState, setHandState] = useState<HandTrackingState>({
    isDetected: false,
    cursor: { x: 0.5, y: 0.5 },
    smoothedCursor: { x: 0.5, y: 0.5 },
    isPinching: false,
    pinchDistance: 1.0,
    pinchThreshold: 0.4,
    pinchStrength: 0,
    hasActivePinch: false,
    landmarks: null,
    handSize: 0.2,
    source: 'webcam',
  });

  // Initialize engine once
  useEffect(() => {
    const sound = soundManagerRef.current;
    sound.init();

    const engine = new SortMasterEngine({
      onStatsChange: (newStats) => {
        setStats(newStats);
      },
      onItemCompleted: (_item, _isCorrect, _text) => {
        // Handled internally in engine
      },
      onLevelComplete: (finalStats) => {
        setStats(finalStats);
        setScreen('result');
      },
      onGameOver: (finalStats) => {
        setStats(finalStats);
        setScreen('result');
      },
    });

    engineRef.current = engine;

    if (canvasRef.current) {
      canvasRef.current.width = 1280;
      canvasRef.current.height = 720;
      engine.setCanvas(canvasRef.current);
    }

    return () => {
      engine.stop();
      if (handDetectorRef.current) {
        handDetectorRef.current.destroy();
        handDetectorRef.current = null;
      }
    };
  }, []);

  // Update canvas sizing on window resize
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current && engineRef.current) {
        canvasRef.current.width = 1280;
        canvasRef.current.height = 720;
        engineRef.current.resize(1280, 720);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Initialize HandDetector & preload model once on mount
  useEffect(() => {
    const detector = new HandDetector({
      mirrored: true,
      onFrame: (state) => {
        setHandState(state);
        if (engineRef.current) {
          engineRef.current.updateHandState(state);
        }
      },
      onSettingsChange: setControllerSettings,
    });

    handDetectorRef.current = detector;
    setControllerSettings(detector.getControllerSettings());

    detector.initialize().catch((err) => {
      console.warn('Preload MediaPipe HandLandmarker in SortMaster:', err);
    });

    return () => {
      detector.destroy();
      handDetectorRef.current = null;
    };
  }, []);

  // Start Camera
  const startCamera = useCallback(async () => {
    if (!handDetectorRef.current || !videoRef.current) return;
    setIsCameraLoading(true);
    setCameraError(null);

    try {
      await handDetectorRef.current.startCamera(videoRef.current);
      setIsCameraActive(true);
      setIsCameraLoading(false);
    } catch (err: unknown) {
      console.error('Camera startup error in SortMaster:', err);
      const msg = err instanceof Error ? err.message : 'Gagal mengakses kamera webcam.';
      setCameraError(msg);
      setIsCameraLoading(false);
      setIsCameraActive(false);
    }
  }, []);

  // Sound toggle
  const handleToggleSound = () => {
    const nextVal = soundManagerRef.current.toggleSound();
    setSoundEnabled(nextVal);
  };

  // Start button on start screen -> go to camera setup
  const handleStartFromStartScreen = () => {
    soundManagerRef.current.init();
    soundManagerRef.current.resume();
    soundManagerRef.current.startBgm();
    setScreen('camera_setup');
    startCamera();
  };

  // Launch Gameplay
  const handleLaunchGameplay = () => {
    const levelData = ACADEMIC_LEVELS.find((l) => l.id === selectedLevelId) || ACADEMIC_LEVELS[0];

    if (engineRef.current && canvasRef.current) {
      engineRef.current.setCanvas(canvasRef.current);
      engineRef.current.loadLevel(levelData);
      engineRef.current.start();
      engineRef.current.speakCurrentInstruction();
    }

    setScreen('playing');
  };

  // Mouse fallback
  const handleUseMouseFallback = () => {
    handleLaunchGameplay();
  };

  // Mouse drag & drop support on canvas for desktop testing
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !engineRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    const isDown = (e.buttons & 1) === 1;

    if (handDetectorRef.current) {
      handDetectorRef.current.updateFromMouse(nx, ny, isDown);
    } else {
      const state: HandTrackingState = {
        isDetected: true,
        cursor: { x: nx, y: ny },
        smoothedCursor: { x: nx, y: ny },
        isPinching: isDown,
        pinchDistance: isDown ? 0.2 : 0.8,
        pinchThreshold: 0.4,
        pinchStrength: isDown ? 1.0 : 0.0,
        hasActivePinch: false,
        landmarks: null,
        handSize: 0.25,
        source: 'mouse',
      };
      setHandState(state);
      engineRef.current.updateHandState(state);
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !engineRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    if (handDetectorRef.current) {
      handDetectorRef.current.updateFromMouse(nx, ny, true);
    } else {
      const state: HandTrackingState = {
        isDetected: true,
        cursor: { x: nx, y: ny },
        smoothedCursor: { x: nx, y: ny },
        isPinching: true,
        pinchDistance: 0.2,
        pinchThreshold: 0.4,
        pinchStrength: 1.0,
        hasActivePinch: true,
        landmarks: null,
        handSize: 0.25,
        source: 'mouse',
      };
      setHandState(state);
      engineRef.current.updateHandState(state);
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !engineRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    if (handDetectorRef.current) {
      handDetectorRef.current.updateFromMouse(nx, ny, false);
    } else {
      const state: HandTrackingState = {
        isDetected: true,
        cursor: { x: nx, y: ny },
        smoothedCursor: { x: nx, y: ny },
        isPinching: false,
        pinchDistance: 0.8,
        pinchThreshold: 0.4,
        pinchStrength: 0.0,
        hasActivePinch: false,
        landmarks: null,
        handSize: 0.25,
        source: 'mouse',
      };
      setHandState(state);
      engineRef.current.updateHandState(state);
    }
  };

  // Pause & Resume
  const handlePause = () => {
    if (engineRef.current) {
      engineRef.current.pause();
    }
    setScreen('paused');
  };

  const handleResume = () => {
    if (engineRef.current) {
      engineRef.current.resume();
    }
    setScreen('playing');
  };

  // Restart
  const handleRestartLevel = () => {
    handleLaunchGameplay();
  };

  // Replay instruction
  const handleSpeakInstruction = () => {
    if (engineRef.current) {
      engineRef.current.speakCurrentInstruction();
    }
  };

  const currentLevelObj = ACADEMIC_LEVELS.find((l) => l.id === selectedLevelId) || ACADEMIC_LEVELS[0];

  return (
    <div className="sm-viewport" ref={containerRef}>
      {/* Permanent persistent master video capture element for MediaPipe & Webcam */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          position: 'fixed',
          top: '-9999px',
          left: '-9999px',
          width: '640px',
          height: '480px',
          opacity: 0,
          pointerEvents: 'none',
        }}
      />

      {/* Background Canvas */}
      <canvas
        ref={canvasRef}
        className="sm-canvas"
        width={1280}
        height={720}
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />

      {/* Top Header Controls (During Gameplay) */}
      {screen === 'playing' && (
        <SortMasterTopOverlay
          levelName={currentLevelObj.name}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onSpeakInstruction={handleSpeakInstruction}
          onPause={handlePause}
          showPiP={showPiP}
          onTogglePiP={() => setShowPiP(!showPiP)}
          onBackToMenu={() => {
            if (engineRef.current) engineRef.current.stop();
            if (onBackToHub) onBackToHub();
            else setScreen('start');
          }}
        />
      )}

      {/* Webcam PiP (Floating Preview during gameplay) */}
      <SortMasterWebcamPiP
        handState={handState}
        videoRef={videoRef}
        visible={screen === 'playing' && showPiP}
        controllerSettings={controllerSettings}
        onCalibrateCenter={() => handDetectorRef.current?.calibrateCenterFromCurrentHand()}
      />

      {/* Screens / Modals */}
      {screen === 'start' && (
        <SortMasterStartScreen
          selectedLevelId={selectedLevelId}
          onSelectLevelId={(id) => setSelectedLevelId(id)}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onStart={handleStartFromStartScreen}
          onBackToHub={onBackToHub}
        />
      )}

      {screen === 'camera_setup' && handDetectorRef.current && (
        <SortMasterCameraSetup
          handDetector={handDetectorRef.current}
          videoRef={videoRef}
          handState={handState}
          isLoading={isCameraLoading}
          isCameraActive={isCameraActive}
          cameraError={cameraError}
          onStartPlaying={handleLaunchGameplay}
          onUseMouseFallback={handleUseMouseFallback}
          onRequestCamera={startCamera}
        />
      )}

      {screen === 'paused' && (
        <SortMasterPauseScreen
          onResume={handleResume}
          onRestartLevel={handleRestartLevel}
          onChooseLevel={() => {
            if (engineRef.current) engineRef.current.stop();
            setScreen('start');
          }}
          onBackToMenu={() => {
            if (engineRef.current) engineRef.current.stop();
            if (onBackToHub) onBackToHub();
            else setScreen('start');
          }}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}

      {screen === 'result' && (
        <SortMasterResultScreen
          stats={stats}
          onPlayAgain={handleRestartLevel}
          onChooseLevel={() => setScreen('start')}
          onBackToMenu={() => {
            if (onBackToHub) onBackToHub();
            else setScreen('start');
          }}
        />
      )}
    </div>
  );
};
