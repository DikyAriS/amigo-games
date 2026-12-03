import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ControllerSettings, loadControllerSettings } from '@shared/controllerCore';
import { BalanceLevel, BalanceStage, GameScreen, GameStats, HandTrackingState, ProgressMap } from '../types/game';
import { BALANCE_LEVELS } from '../data/balanceLevels';
import { HandDetector } from '../vision/handDetector';
import { SoundManager } from '../audio/soundManager';
import { BalanceEngine } from '../game/balanceEngine';
import { loadProgress } from '../game/storage';
import { TopHeader } from './TopHeader';
import { WebcamPiP } from './WebcamPiP';
import { StartScreen } from './StartScreen';
import { LevelSelectScreen } from './LevelSelectScreen';
import { CameraSetupScreen } from './CameraSetupScreen';
import { PauseScreen } from './PauseScreen';
import { ResultScreen } from './ResultScreen';
import { AgimoHubModal } from './AgimoHubModal';

export const GameView: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const engineRef = useRef<BalanceEngine | null>(null);
  const detectorRef = useRef<HandDetector | null>(null);
  const soundRef = useRef<SoundManager>(SoundManager.getInstance());

  const [screen, setScreen] = useState<GameScreen>('start');
  const [levelIdx, setLevelIdx] = useState(0);
  const currentLevel: BalanceLevel = BALANCE_LEVELS[levelIdx] || BALANCE_LEVELS[0];
  const [currentStage, setCurrentStage] = useState<BalanceStage>(currentLevel.stages[0]);
  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress());
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'wrong'; text: string } | null>(null);

  const [stats, setStats] = useState<GameStats>({
    score: 0,
    stageIndex: 0,
    totalStages: currentLevel.stages.length,
    mistakes: 0,
    stars: 3,
    timeElapsedSec: 0,
  });

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [showPiP, setShowPiP] = useState(true);
  const [isHubOpen, setIsHubOpen] = useState(false);

  const [handState, setHandState] = useState<HandTrackingState>({
    isDetected: false,
    cursor: { x: 0.5, y: 0.5 },
    smoothedCursor: { x: 0.5, y: 0.5 },
    isPinching: false,
    pinchDistance: 1,
    pinchThreshold: 0.4,
    pinchStrength: 0,
    hasActivePinch: false,
    landmarks: null,
    handSize: 0.2,
    source: 'webcam',
  });

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isUsingMouse, setIsUsingMouse] = useState(false);
  const [controllerSettings, setControllerSettings] = useState<ControllerSettings>(() =>
    loadControllerSettings()
  );

  useEffect(() => {
    const detector = new HandDetector({
      onFrame: (st) => {
        setHandState(st);
        engineRef.current?.updateHandState(st);
      },
      onSettingsChange: setControllerSettings,
    });
    detectorRef.current = detector;
    setControllerSettings(detector.getControllerSettings());
    return () => detector.destroy();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 1280;
    canvas.height = 720;

    const engine = new BalanceEngine(canvas, {
      onStatsUpdate: setStats,
      onStageChange: (st) => setCurrentStage(st),
      onFeedbackChange: setFeedback,
      onLevelComplete: (finalStats) => {
        setStats(finalStats);
        setProgress(loadProgress());
        setScreen('result');
      },
    });

    engineRef.current = engine;
    engine.loadLevel(currentLevel);
    engine.start();
    return () => engine.destroy();
  }, []);

  useEffect(() => {
    engineRef.current?.loadLevel(currentLevel);
  }, [currentLevel]);

  useEffect(() => {
    engineRef.current?.setPaused(screen !== 'playing');
  }, [screen]);

  const startCamera = useCallback(async () => {
    const detector = detectorRef.current;
    const video = videoRef.current;
    if (!detector || !video) return;
    setIsCameraLoading(true);
    setCameraError(null);
    try {
      await detector.startCamera(video);
      setIsCameraActive(true);
    } catch (err: unknown) {
      setCameraError(err instanceof Error ? err.message : 'Kamera tidak tersedia.');
      setIsCameraActive(false);
    } finally {
      setIsCameraLoading(false);
    }
  }, []);

  const handleStartWithCamera = useCallback(async () => {
    setIsUsingMouse(false);
    if (detectorRef.current && !detectorRef.current.isCameraActive()) {
      await startCamera();
    }
    setScreen('playing');
    soundRef.current.init();
    if (musicEnabled) soundRef.current.startBgm();
  }, [startCamera, musicEnabled]);

  const handleStartWithMouse = useCallback(() => {
    setIsUsingMouse(true);
    setScreen('playing');
    soundRef.current.init();
    if (musicEnabled) soundRef.current.startBgm();
  }, [musicEnabled]);

  const updateMouse = (e: React.MouseEvent<HTMLCanvasElement>, down: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas || !detectorRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    detectorRef.current.updateFromMouse(nx, ny, down);
  };

  const hasNextLevel = levelIdx < BALANCE_LEVELS.length - 1;

  return (
    <div className="lab-viewport">
      <div className="lab-stage">
        <video ref={videoRef} autoPlay playsInline muted style={{ position: 'fixed', top: '-9999px', left: '-9999px', width: 640, height: 480, opacity: 0 }} />
        <canvas
          ref={canvasRef}
          className="game-canvas"
          onMouseMove={(e) => updateMouse(e, e.buttons === 1)}
          onMouseDown={(e) => updateMouse(e, true)}
          onMouseUp={(e) => updateMouse(e, false)}
          onMouseLeave={(e) => updateMouse(e, false)}
        />

        {(screen === 'playing' || screen === 'paused') && (
          <>
            <TopHeader
              level={currentLevel}
              stage={currentStage}
              stageIndex={stats.stageIndex}
              score={stats.score}
              feedback={feedback}
              soundEnabled={soundEnabled}
              musicEnabled={musicEnabled}
              onToggleSound={() => setSoundEnabled(soundRef.current.toggleSound())}
              onToggleMusic={() => setMusicEnabled(soundRef.current.toggleMusic())}
              onPause={() => setScreen('paused')}
              onOpenHub={() => setIsHubOpen(true)}
            />
            <WebcamPiP
              videoRef={videoRef}
              handState={handState}
              showPiP={showPiP}
              onTogglePiP={() => setShowPiP((p) => !p)}
              isCameraActive={isCameraActive}
              isUsingMouse={isUsingMouse}
              controllerSettings={controllerSettings}
              onCalibrateCenter={() => detectorRef.current?.calibrateCenterFromCurrentHand()}
            />
          </>
        )}

        {screen === 'start' && (
          <StartScreen
            onStart={() => setScreen('camera_setup')}
            onLevelSelect={() => setScreen('level_select')}
            onCameraSetup={() => setScreen('camera_setup')}
            onOpenHub={() => setIsHubOpen(true)}
          />
        )}

        {screen === 'level_select' && (
          <LevelSelectScreen
            currentLevelId={currentLevel.id}
            progress={progress}
            onSelectLevel={(lvl) => {
              const idx = BALANCE_LEVELS.findIndex((x) => x.id === lvl.id);
              if (idx !== -1) setLevelIdx(idx);
              setScreen('playing');
            }}
            onBack={() => setScreen('start')}
          />
        )}

        {screen === 'camera_setup' && detectorRef.current && (
          <CameraSetupScreen
            handDetector={detectorRef.current}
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

        {screen === 'paused' && (
          <PauseScreen
            onResume={() => setScreen('playing')}
            onRestart={() => {
              engineRef.current?.loadLevel(currentLevel);
              setScreen('playing');
            }}
            onLevelSelect={() => setScreen('level_select')}
            onHome={() => setScreen('start')}
          />
        )}

        {screen === 'result' && (
          <ResultScreen
            level={currentLevel}
            stats={stats}
            hasNextLevel={hasNextLevel}
            onNextLevel={() => {
              if (hasNextLevel) setLevelIdx((i) => i + 1);
              setScreen('playing');
            }}
            onRestart={() => {
              engineRef.current?.loadLevel(currentLevel);
              setScreen('playing');
            }}
            onLevelSelect={() => setScreen('level_select')}
            onOpenHub={() => setIsHubOpen(true)}
          />
        )}

        <AgimoHubModal isOpen={isHubOpen} onClose={() => setIsHubOpen(false)} currentGameId="game7" />
      </div>
    </div>
  );
};
