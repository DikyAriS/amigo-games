import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FingerPose,
  GameScreen,
  GameStats,
  ProgressMap,
  ShapeMode,
  SignLevel,
  SignPrompt,
  SignTrackingState,
} from '../types/game';
import { SIGN_LEVELS } from '../data/signLevels';
import { SignDetector } from '../vision/signDetector';
import { SoundManager } from '../audio/soundManager';
import { SignEngine } from '../game/signEngine';
import { loadProgress } from '../game/storage';
import { SignHud } from './SignHud';
import { WebcamPiP } from './WebcamPiP';
import { StartScreen } from './StartScreen';
import { LevelSelectScreen } from './LevelSelectScreen';
import { CameraSetupScreen } from './CameraSetupScreen';
import { PauseScreen } from './PauseScreen';
import { ResultScreen } from './ResultScreen';
import { AgimoHubModal } from './AgimoHubModal';

const EMPTY_POSE: FingerPose = {
  thumb: false,
  index: false,
  middle: false,
  ring: false,
  pinky: false,
  shapeMode: 'normal',
};

export const GameView: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const engineRef = useRef<SignEngine | null>(null);
  const detectorRef = useRef<SignDetector | null>(null);
  const soundRef = useRef<SoundManager>(SoundManager.getInstance());

  const [screen, setScreen] = useState<GameScreen>('start');
  const [levelIdx, setLevelIdx] = useState(0);
  const currentLevel: SignLevel = SIGN_LEVELS[levelIdx] || SIGN_LEVELS[0];
  const [currentSign, setCurrentSign] = useState<SignPrompt>(currentLevel.signs[0]);
  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress());
  const [holdInfo, setHoldInfo] = useState({ progress: 0, matched: false });
  const [virtualPose, setVirtualPose] = useState<FingerPose>(EMPTY_POSE);

  const [stats, setStats] = useState<GameStats>({
    score: 0,
    signIndex: 0,
    totalSigns: currentLevel.signs.length,
    stars: 3,
    timeElapsedSec: 0,
  });

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [showPiP, setShowPiP] = useState(true);
  const [isHubOpen, setIsHubOpen] = useState(false);

  const [signState, setSignState] = useState<SignTrackingState>({
    isDetected: false,
    pose: EMPTY_POSE,
    landmarks: null,
    source: 'virtual',
  });

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isUsingMouse, setIsUsingMouse] = useState(false);

  useEffect(() => {
    const detector = new SignDetector({
      onFrame: (st) => {
        setSignState(st);
        engineRef.current?.updateSignState(st);
      },
    });
    detectorRef.current = detector;
    return () => detector.destroy();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 1280;
    canvas.height = 720;

    const engine = new SignEngine(canvas, {
      onStatsUpdate: setStats,
      onSignChange: (s) => {
        setCurrentSign(s);
        setVirtualPose(EMPTY_POSE);
        detectorRef.current?.setVirtualPose(EMPTY_POSE);
      },
      onHoldChange: (p, m) => setHoldInfo({ progress: p, matched: m }),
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
    setVirtualPose(EMPTY_POSE);
    detectorRef.current?.setVirtualPose(EMPTY_POSE);
    setScreen('playing');
    soundRef.current.init();
    if (musicEnabled) soundRef.current.startBgm();
  }, [musicEnabled]);

  const handleToggleVirtualFinger = (finger: 'thumb' | 'index' | 'middle' | 'ring' | 'pinky') => {
    setVirtualPose((prev) => {
      const next = { ...prev, [finger]: !prev[finger] };
      detectorRef.current?.setVirtualPose(next);
      return next;
    });
  };

  const handleSetVirtualShape = (mode: ShapeMode) => {
    setVirtualPose((prev) => {
      const next = { ...prev, shapeMode: mode };
      detectorRef.current?.setVirtualPose(next);
      return next;
    });
  };

  const hasNextLevel = levelIdx < SIGN_LEVELS.length - 1;

  return (
    <div className="park-viewport">
      <div className="park-stage">
        <video ref={videoRef} autoPlay playsInline muted style={{ position: 'fixed', top: '-9999px', left: '-9999px', width: 640, height: 480, opacity: 0 }} />
        <canvas ref={canvasRef} className="game-canvas" />

        {(screen === 'playing' || screen === 'paused') && (
          <>
            <SignHud
              level={currentLevel}
              sign={currentSign}
              signIndex={stats.signIndex}
              score={stats.score}
              signState={signState}
              holdProgress={holdInfo.progress}
              matched={holdInfo.matched}
              soundEnabled={soundEnabled}
              musicEnabled={musicEnabled}
              virtualPose={virtualPose}
              onToggleVirtualFinger={handleToggleVirtualFinger}
              onSetVirtualShape={handleSetVirtualShape}
              onToggleSound={() => setSoundEnabled(soundRef.current.toggleSound())}
              onToggleMusic={() => setMusicEnabled(soundRef.current.toggleMusic())}
              onPause={() => setScreen('paused')}
              onOpenHub={() => setIsHubOpen(true)}
            />
            <WebcamPiP
              videoRef={videoRef}
              signState={signState}
              showPiP={showPiP}
              onTogglePiP={() => setShowPiP((p) => !p)}
              isCameraActive={isCameraActive}
              isUsingMouse={isUsingMouse}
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
              const idx = SIGN_LEVELS.findIndex((x) => x.id === lvl.id);
              if (idx !== -1) setLevelIdx(idx);
              setScreen('playing');
            }}
            onBack={() => setScreen('start')}
          />
        )}

        {screen === 'camera_setup' && (
          <CameraSetupScreen
            signState={signState}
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

        <AgimoHubModal isOpen={isHubOpen} onClose={() => setIsHubOpen(false)} currentGameId="game8" />
      </div>
    </div>
  );
};
