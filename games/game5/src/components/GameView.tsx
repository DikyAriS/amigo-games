import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FingerLevel,
  FingerRound,
  FingerTrackingState,
  GameScreen,
  GameStats,
  ProgressMap,
} from '../types/game';
import { FINGER_LEVELS } from '../data/fingerLevels';
import { FingerDetector } from '../vision/fingerDetector';
import { SoundManager } from '../audio/soundManager';
import { OrchardEngine } from '../game/orchardEngine';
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
  const engineRef = useRef<OrchardEngine | null>(null);
  const detectorRef = useRef<FingerDetector | null>(null);
  const soundRef = useRef<SoundManager>(SoundManager.getInstance());

  const [screen, setScreen] = useState<GameScreen>('start');
  const [levelIdx, setLevelIdx] = useState(0);
  const currentLevel: FingerLevel = FINGER_LEVELS[levelIdx] || FINGER_LEVELS[0];

  const [currentRound, setCurrentRound] = useState<FingerRound>(currentLevel.rounds[0]);
  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress());
  const [holdInfo, setHoldInfo] = useState({ count: 0, progress: 0 });
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'wrong'; text: string } | null>(null);

  const [stats, setStats] = useState<GameStats>({
    score: 0,
    roundIndex: 0,
    totalRounds: currentLevel.rounds.length,
    correctCount: 0,
    mistakes: 0,
    streak: 0,
    stars: 3,
    timeElapsedSec: 0,
  });

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [showPiP, setShowPiP] = useState(true);
  const [isHubOpen, setIsHubOpen] = useState(false);

  const [fingerState, setFingerState] = useState<FingerTrackingState>({
    isDetected: false,
    handsCount: 0,
    totalFingers: 0,
    rawFingers: 0,
    hands: [],
    source: 'webcam',
  });

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isUsingMouse, setIsUsingMouse] = useState(false);

  useEffect(() => {
    const detector = new FingerDetector({
      onFrame: (st) => {
        setFingerState(st);
        engineRef.current?.updateFingerState(st);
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

    const engine = new OrchardEngine(canvas, {
      onStatsUpdate: setStats,
      onRoundChange: (r) => setCurrentRound(r),
      onFeedbackChange: setFeedback,
      onHoldProgress: (count, progressVal) => setHoldInfo({ count, progress: progressVal }),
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

  // Keyboard 1-9 and 0 (=10) support during gameplay
  useEffect(() => {
    if (screen !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '9') {
        engineRef.current?.submitAnswer(Number(e.key));
      } else if (e.key === '0') {
        engineRef.current?.submitAnswer(10);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
    detectorRef.current?.setManualPreviewCount(0);
    setScreen('playing');
    soundRef.current.init();
    if (musicEnabled) soundRef.current.startBgm();
  }, [musicEnabled]);

  const hasNextLevel = levelIdx < FINGER_LEVELS.length - 1;

  return (
    <div className="orchard-viewport">
      <div className="orchard-stage">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{ position: 'fixed', top: '-9999px', left: '-9999px', width: 640, height: 480, opacity: 0 }}
        />

        <canvas ref={canvasRef} className="game-canvas" />

        {(screen === 'playing' || screen === 'paused') && (
          <>
            <TopHeader
              level={currentLevel}
              round={currentRound}
              roundIndex={stats.roundIndex}
              score={stats.score}
              streak={stats.streak}
              fingerState={fingerState}
              holdCount={holdInfo.count}
              holdProgress={holdInfo.progress}
              feedback={feedback}
              soundEnabled={soundEnabled}
              musicEnabled={musicEnabled}
              onSelectNumber={(num) => {
                detectorRef.current?.setManualPreviewCount(num);
                engineRef.current?.submitAnswer(num);
              }}
              onToggleSound={() => setSoundEnabled(soundRef.current.toggleSound())}
              onToggleMusic={() => setMusicEnabled(soundRef.current.toggleMusic())}
              onPause={() => setScreen('paused')}
              onOpenHub={() => setIsHubOpen(true)}
            />
            <WebcamPiP
              videoRef={videoRef}
              fingerState={fingerState}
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
              const idx = FINGER_LEVELS.findIndex((x) => x.id === lvl.id);
              if (idx !== -1) setLevelIdx(idx);
              setScreen('playing');
            }}
            onBack={() => setScreen('start')}
          />
        )}

        {screen === 'camera_setup' && (
          <CameraSetupScreen
            fingerState={fingerState}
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

        <AgimoHubModal isOpen={isHubOpen} onClose={() => setIsHubOpen(false)} currentGameId="game5" />
      </div>
    </div>
  );
};
