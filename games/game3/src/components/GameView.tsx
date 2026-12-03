import React, { useRef, useEffect, useState, useCallback } from 'react';
import { ControllerSettings, loadControllerSettings } from '@shared/controllerCore';
import { GameScreen, HandTrackingState, StepLevel, GameStats } from '../types/game';
import { StepHeroEngine } from '../game/stepHeroEngine';
import { HandDetector } from '../vision/handDetector';
import { SoundManager } from '../audio/soundManager';
import { STEP_HERO_LEVELS } from '../data/levelsData';
import { TabletFrame } from './TabletFrame';
import { TopHeader } from './TopHeader';
import { InstructionBar } from './InstructionBar';
import { WebcamPiP } from './WebcamPiP';
import { StartScreen } from './StartScreen';
import { LevelSelectScreen } from './LevelSelectScreen';
import { CameraSetupScreen } from './CameraSetupScreen';
import { PauseScreen } from './PauseScreen';
import { ResultScreen } from './ResultScreen';
import { AgimoHubModal } from './AgimoHubModal';

export const GameView: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Engines
  const engineRef = useRef<StepHeroEngine | null>(null);
  const handDetectorRef = useRef<HandDetector | null>(null);
  const soundManagerRef = useRef<SoundManager>(SoundManager.getInstance());

  // Screen State
  const [screen, setScreen] = useState<GameScreen>('start');

  // Level State (default: alphabet_pqrs from image.png reference!)
  const [currentLevelIndex, setCurrentLevelIndex] = useState<number>(0);
  const currentLevel: StepLevel = STEP_HERO_LEVELS[currentLevelIndex] || STEP_HERO_LEVELS[0];

  // Stats
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    correctCount: 0,
    totalSlots: 4,
    mistakes: 0,
    streak: 0,
    timeElapsedSec: 0,
    accuracy: 100,
  });

  // Settings & Toggles
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(true);
  const [showPiP, setShowPiP] = useState<boolean>(true);
  const [isAgimoHubOpen, setIsAgimoHubOpen] = useState<boolean>(false);

  // Hand tracking state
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

  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [isCameraLoading, setIsCameraLoading] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isUsingMouse, setIsUsingMouse] = useState<boolean>(false);
  const [controllerSettings, setControllerSettings] = useState<ControllerSettings>(() =>
    loadControllerSettings()
  );

  // Initialize HandDetector on mount
  useEffect(() => {
    const detector = new HandDetector({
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

    return () => {
      detector.destroy();
    };
  }, []);

  // Initialize Canvas & Game Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set fixed high-res 16:9 canvas buffer
    canvas.width = 1280;
    canvas.height = 720;

    const engine = new StepHeroEngine(canvas, {
      onScoreUpdate: (newStats) => {
        setStats(newStats);
      },
      onLevelComplete: (finalStats) => {
        setStats(finalStats);
        setScreen('result');
      },
    });

    engineRef.current = engine;
    engine.loadLevel(currentLevel);
    engine.start();

    return () => {
      engine.destroy();
    };
  }, []);

  // Update level in engine when currentLevel changes
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.loadLevel(currentLevel);
    }
  }, [currentLevel]);

  // Start Camera handler
  const startCamera = useCallback(async () => {
    const detector = handDetectorRef.current;
    const video = videoRef.current;
    if (!detector || !video) return;

    setIsCameraLoading(true);
    setCameraError(null);

    try {
      await detector.startCamera(video);
      setIsCameraActive(true);
      setIsCameraLoading(false);
    } catch (err: unknown) {
      console.warn('Camera start failed:', err);
      const msg = err instanceof Error ? err.message : 'Kamera tidak dapat diakses.';
      setCameraError(msg);
      setIsCameraLoading(false);
      setIsCameraActive(false);
    }
  }, []);

  // Handle start game with camera
  const handleStartWithCamera = useCallback(async () => {
    setIsUsingMouse(false);
    setCameraError(null);

    const detector = handDetectorRef.current;
    const video = videoRef.current;
    if (detector && video && !detector.isCameraActive()) {
      try {
        await startCamera();
      } catch (err) {
        console.warn('Camera start in handleStartWithCamera failed:', err);
      }
    } else {
      setIsCameraActive(true);
    }

    setScreen('playing');
    soundManagerRef.current.init();
    if (musicEnabled) {
      soundManagerRef.current.startBgm();
    }
  }, [startCamera, musicEnabled]);

  // Handle start game with mouse fallback
  const handleStartWithMouse = useCallback(() => {
    setIsUsingMouse(true);
    setScreen('playing');
    soundManagerRef.current.init();
    if (musicEnabled) {
      soundManagerRef.current.startBgm();
    }
  }, [musicEnabled]);

  // Mouse fallback event handlers on canvas
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    if (handDetectorRef.current) {
      handDetectorRef.current.updateFromMouse(nx, ny, e.buttons === 1);
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    if (handDetectorRef.current) {
      handDetectorRef.current.updateFromMouse(nx, ny, true);
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    if (handDetectorRef.current) {
      handDetectorRef.current.updateFromMouse(nx, ny, false);
    }
  };

  // Sound and Music Toggles
  const handleToggleSound = () => {
    const nextVal = soundManagerRef.current.toggleSound();
    setSoundEnabled(nextVal);
  };

  const handleToggleMusic = () => {
    const nextVal = soundManagerRef.current.toggleMusic();
    setMusicEnabled(nextVal);
  };

  // Next level handler
  const hasNextLevel = currentLevelIndex < STEP_HERO_LEVELS.length - 1;
  const handleNextLevel = () => {
    if (hasNextLevel) {
      setCurrentLevelIndex((prev) => prev + 1);
      setScreen('playing');
    } else {
      setScreen('level_select');
    }
  };

  // Restart level
  const handleRestartLevel = () => {
    if (engineRef.current) {
      engineRef.current.loadLevel(currentLevel);
    }
    setScreen('playing');
  };

  // Auto-start camera when entering playing mode if using camera and not active
  useEffect(() => {
    if (screen === 'playing' && !isUsingMouse && !isCameraActive && !cameraError) {
      startCamera();
    }
  }, [screen, isUsingMouse, isCameraActive, cameraError, startCamera]);

  return (
    <TabletFrame>
      <div
        ref={containerRef}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
        }}
      >
        {/* Permanent persistent video capture element for MediaPipe & Webcam */}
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

        {/* Main 2D Game Canvas */}
        <canvas
          ref={canvasRef}
          className="game-canvas"
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />

        {/* Gameplay Header & Instruction Bar (Visible during gameplay & paused) */}
        {(screen === 'playing' || screen === 'paused') && (
          <>
            {/* Instruction Bar at Top-Left (Exact match to image.png!) */}
            <InstructionBar
              instruction={currentLevel.instruction}
              speechText={currentLevel.speechInstruction}
            />

            {/* Top Header at Top-Right */}
            <TopHeader
              levelTitle={currentLevel.title}
              categoryLabel={currentLevel.categoryLabel}
              score={stats.score}
              streak={stats.streak}
              soundEnabled={soundEnabled}
              musicEnabled={musicEnabled}
              onToggleSound={handleToggleSound}
              onToggleMusic={handleToggleMusic}
              onPause={() => setScreen('paused')}
              onOpenAgimoHub={() => setIsAgimoHubOpen(true)}
            />

            {/* Floating Webcam PiP at Bottom-Right */}
            <WebcamPiP
              videoRef={videoRef}
              handState={handState}
              showPiP={showPiP}
              onTogglePiP={() => setShowPiP(!showPiP)}
              isCameraActive={isCameraActive}
              isUsingMouse={isUsingMouse}
              controllerSettings={controllerSettings}
              onCalibrateCenter={() => handDetectorRef.current?.calibrateCenterFromCurrentHand()}
            />
          </>
        )}

        {/* Start Screen */}
        {screen === 'start' && (
          <StartScreen
            onStartGame={() => setScreen('camera_setup')}
            onOpenLevelSelect={() => setScreen('level_select')}
            onOpenAgimoHub={() => setIsAgimoHubOpen(true)}
            onOpenSetup={() => setScreen('camera_setup')}
          />
        )}

        {/* Level Select Screen */}
        {screen === 'level_select' && (
          <LevelSelectScreen
            currentLevelId={currentLevel.id}
            onSelectLevel={(lvl) => {
              const idx = STEP_HERO_LEVELS.findIndex((item) => item.id === lvl.id);
              if (idx !== -1) setCurrentLevelIndex(idx);
              setScreen('playing');
            }}
            onBack={() => setScreen('start')}
          />
        )}

        {/* Camera Setup Screen */}
        {screen === 'camera_setup' && handDetectorRef.current && (
          <CameraSetupScreen
            handDetector={handDetectorRef.current}
            handState={handState}
            videoRef={videoRef}
            isCameraActive={isCameraActive}
            isCameraLoading={isCameraLoading}
            cameraError={cameraError}
            onRequestCamera={startCamera}
            onStartWithCamera={handleStartWithCamera}
            onStartWithMouse={handleStartWithMouse}
            onBack={() => setScreen('start')}
          />
        )}

        {/* Pause Screen */}
        {screen === 'paused' && (
          <PauseScreen
            onResume={() => setScreen('playing')}
            onRestart={handleRestartLevel}
            onOpenLevelSelect={() => setScreen('level_select')}
            onGoHome={() => setScreen('start')}
            soundEnabled={soundEnabled}
            musicEnabled={musicEnabled}
            onToggleSound={handleToggleSound}
            onToggleMusic={handleToggleMusic}
          />
        )}

        {/* Result Screen */}
        {screen === 'result' && (
          <ResultScreen
            currentLevel={currentLevel}
            stats={stats}
            hasNextLevel={hasNextLevel}
            onNextLevel={handleNextLevel}
            onRestart={handleRestartLevel}
            onOpenLevelSelect={() => setScreen('level_select')}
            onOpenAgimoHub={() => setIsAgimoHubOpen(true)}
          />
        )}

        {/* AGIMO Ecosystem Hub Modal */}
        <AgimoHubModal
          isOpen={isAgimoHubOpen}
          onClose={() => setIsAgimoHubOpen(false)}
        />
      </div>
    </TabletFrame>
  );
};
