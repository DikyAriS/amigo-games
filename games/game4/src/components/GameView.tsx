import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ControllerSettings, loadControllerSettings } from '@shared/controllerCore';
import {
  GameScreen,
  GameStats,
  HandTrackingState,
  PaintColor,
  ProgressMap,
  TraceControlMode,
  TraceLevel,
} from '../types/game';
import { MAGIC_PAINT_COLORS, TRACE_LEVELS } from '../data/traceLevels';
import { HandDetector } from '../vision/handDetector';
import { SoundManager } from '../audio/soundManager';
import { TraceEngine } from '../game/traceEngine';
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
  const engineRef = useRef<TraceEngine | null>(null);
  const handDetectorRef = useRef<HandDetector | null>(null);
  const soundRef = useRef<SoundManager>(SoundManager.getInstance());

  const [screen, setScreen] = useState<GameScreen>('start');
  const [levelIdx, setLevelIdx] = useState<number>(0);
  const currentLevel: TraceLevel = TRACE_LEVELS[levelIdx] || TRACE_LEVELS[0];

  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress());
  const [controlMode, setControlMode] = useState<TraceControlMode>('pinch');
  const [selectedColor, setSelectedColor] = useState<PaintColor>(MAGIC_PAINT_COLORS[0]);
  const [activeStrokeLabel, setActiveStrokeLabel] = useState<string>(
    currentLevel.strokes[0]?.label ?? ''
  );

  const [stats, setStats] = useState<GameStats>({
    score: 0,
    completedStrokes: 0,
    totalStrokes: currentLevel.strokes.length,
    accuracy: 100,
    stars: 3,
    timeElapsedSec: 0,
    offPathCount: 0,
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
    handDetectorRef.current = detector;
    setControllerSettings(detector.getControllerSettings());
    return () => detector.destroy();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 1280;
    canvas.height = 720;

    const engine = new TraceEngine(canvas, {
      onStatsUpdate: (s) => setStats(s),
      onLevelComplete: (finalStats) => {
        setStats(finalStats);
        setProgress(loadProgress());
        setScreen('result');
      },
      onStrokeChange: (_idx, label) => setActiveStrokeLabel(label),
    });

    engineRef.current = engine;
    engine.loadLevel(currentLevel);
    engine.start();

    return () => engine.destroy();
  }, []);

  useEffect(() => {
    engineRef.current?.loadLevel(currentLevel);
    setActiveStrokeLabel(currentLevel.strokes[0]?.label ?? '');
  }, [currentLevel]);

  useEffect(() => {
    engineRef.current?.setPaused(screen !== 'playing');
  }, [screen]);

  useEffect(() => {
    engineRef.current?.setControlMode(controlMode);
  }, [controlMode]);

  useEffect(() => {
    engineRef.current?.setPaintColor(selectedColor);
  }, [selectedColor]);

  const startCamera = useCallback(async () => {
    const detector = handDetectorRef.current;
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
    if (handDetectorRef.current && !handDetectorRef.current.isCameraActive()) {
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
    if (!canvas || !handDetectorRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    handDetectorRef.current.updateFromMouse(nx, ny, down);
  };

  const hasNextLevel = levelIdx < TRACE_LEVELS.length - 1;

  return (
    <div className="studio-viewport">
      <div className="easel-stage">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{ position: 'fixed', top: '-9999px', left: '-9999px', width: 640, height: 480, opacity: 0 }}
        />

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
              score={stats.score}
              completedStrokes={stats.completedStrokes}
              totalStrokes={stats.totalStrokes}
              activeStrokeLabel={activeStrokeLabel}
              controlMode={controlMode}
              selectedColor={selectedColor}
              soundEnabled={soundEnabled}
              musicEnabled={musicEnabled}
              onSelectColor={setSelectedColor}
              onToggleControlMode={() => setControlMode((m) => (m === 'pinch' ? 'touch' : 'pinch'))}
              onResetStroke={() => engineRef.current?.resetCurrentStroke()}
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
              onCalibrateCenter={() => handDetectorRef.current?.calibrateCenterFromCurrentHand()}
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
              const idx = TRACE_LEVELS.findIndex((x) => x.id === lvl.id);
              if (idx !== -1) setLevelIdx(idx);
              setScreen('playing');
            }}
            onBack={() => setScreen('start')}
          />
        )}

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

        {screen === 'paused' && (
          <PauseScreen
            onResume={() => setScreen('playing')}
            onRestart={() => {
              engineRef.current?.restartLevel();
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
              engineRef.current?.restartLevel();
              setScreen('playing');
            }}
            onLevelSelect={() => setScreen('level_select')}
            onOpenHub={() => setIsHubOpen(true)}
          />
        )}

        <AgimoHubModal isOpen={isHubOpen} onClose={() => setIsHubOpen(false)} currentGameId="game4" />
      </div>
    </div>
  );
};
