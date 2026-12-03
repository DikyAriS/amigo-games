import React, { useRef, useEffect, useState, useCallback } from 'react';
import { ControllerSettings, loadControllerSettings } from '@shared/controllerCore';
import { GameMode, GameScreen, HandTrackingState, Question } from '../../../types/game';
import { GameEngine } from '../game/gameEngine';
import { HandDetector } from '../../../vision/handDetector';
import { QuestionGenerator } from '../game/questionGenerator';
import { SoundManager } from '../../../audio/soundManager';
import { TopHeader } from './TopHeader';
import { BottomBanner } from './BottomBanner';
import { WebcamPiP } from './WebcamPiP';
import { StartScreen } from './StartScreen';
import { CameraSetupScreen } from './CameraSetupScreen';
import { ResultScreen } from './ResultScreen';
import { PauseScreen } from './PauseScreen';

export interface PopLearnGameViewProps {
  onBackToHub?: () => void;
}

export const GameView: React.FC<PopLearnGameViewProps> = ({ onBackToHub }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Engines
  const gameEngineRef = useRef<GameEngine | null>(null);
  const handDetectorRef = useRef<HandDetector | null>(null);
  const soundManagerRef = useRef<SoundManager>(SoundManager.getInstance());

  // Game state
  const [screen, setScreen] = useState<GameScreen>('start');
  const [mode, setMode] = useState<GameMode>('math_mixed');
  const [questionCount, setQuestionCount] = useState<number>(10);

  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [totalQuestions, setTotalQuestions] = useState<number>(10);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);

  // Audio & UI settings
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(true);
  const [showPiP, setShowPiP] = useState<boolean>(true);
  const [controllerSettings, setControllerSettings] = useState<ControllerSettings>(() =>
    loadControllerSettings()
  );

  // Vision state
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

  const [isCameraLoading, setIsCameraLoading] = useState<boolean>(false);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [feedbackToast, setFeedbackToast] = useState<{ isCorrect: boolean; text: string } | null>(null);

  // Initialize GameEngine
  useEffect(() => {
    const engine = new GameEngine({
      onScoreChange: (newScore, newStreak) => {
        setScore(newScore);
        setStreak(newStreak);
      },
      onQuestionChange: (q, idx, total) => {
        setCurrentQuestion(q);
        setQuestionIndex(idx);
        setTotalQuestions(total);
      },
      onGameOver: (finalScore, total, correct) => {
        setScore(finalScore);
        setTotalQuestions(total);
        setCorrectCount(correct);
        setScreen('result');
      },
      onAnswerFeedback: (isCorrect, chosen, _correct) => {
        if (isCorrect) {
          setFeedbackToast({ isCorrect: true, text: `🎉 Benar! (${chosen}) +10` });
        } else {
          setFeedbackToast({ isCorrect: false, text: `Oops, bukan ${chosen}! Coba cari lagi ya` });
        }
        setTimeout(() => setFeedbackToast(null), 1400);
      },
    });

    gameEngineRef.current = engine;

    if (canvasRef.current) {
      engine.setCanvas(canvasRef.current);
    }

    return () => {
      engine.stop();
    };
  }, []);

  // Initialize HandDetector once on mount
  useEffect(() => {
    const detector = new HandDetector({
      mirrored: true,
      onFrame: (state) => {
        setHandState(state);
        if (gameEngineRef.current) {
          gameEngineRef.current.updateHandState(state);
        }
      },
      onSettingsChange: setControllerSettings,
    });

    handDetectorRef.current = detector;
    setControllerSettings(detector.getControllerSettings());

    // Preload MediaPipe model in background so it's already ready
    detector.initialize().catch((err) => {
      console.warn('Preload MediaPipe HandLandmarker:', err);
    });

    return () => {
      detector.destroy();
    };
  }, []);

  // Handle Canvas resize
  const handleResize = useCallback(() => {
    if (!containerRef.current || !canvasRef.current || !gameEngineRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvasRef.current.width = rect.width * dpr;
    canvasRef.current.height = rect.height * dpr;

    gameEngineRef.current.resize(canvasRef.current.width, canvasRef.current.height);
  }, []);

  useEffect(() => {
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [handleResize]);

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
      console.error('Camera startup error:', err);
      const msg = err instanceof Error ? err.message : 'Kamera tidak dapat diakses.';
      setCameraError(msg);
      setIsCameraLoading(false);
      setIsCameraActive(false);
    }
  }, []);

  // Mouse fallback handler for desktop/laptop without camera
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || !handDetectorRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const normX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const normY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    handDetectorRef.current.updateFromMouse(normX, normY, (e.buttons & 1) === 1);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || !handDetectorRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const normX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const normY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    handDetectorRef.current.updateFromMouse(normX, normY, true);
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || !handDetectorRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const normX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const normY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    handDetectorRef.current.updateFromMouse(normX, normY, false);
  };

  // Sound toggles
  const handleToggleSound = () => {
    const next = soundManagerRef.current.toggleSound();
    setSoundEnabled(next);
  };

  const handleToggleMusic = () => {
    const next = soundManagerRef.current.toggleMusic();
    setMusicEnabled(next);
  };

  // Flow transitions
  const handleStartFromTitle = () => {
    soundManagerRef.current.init();
    if (musicEnabled) soundManagerRef.current.startBgm();
    setScreen('camera_setup');
    startCamera();
  };

  const handleStartGame = () => {
    const questions = QuestionGenerator.generateQuestions(mode, questionCount);
    if (gameEngineRef.current) {
      gameEngineRef.current.reset(questions);
    }
    setScreen('playing');
  };

  const handleUseMouseFallback = () => {
    const questions = QuestionGenerator.generateQuestions(mode, questionCount);
    if (gameEngineRef.current) {
      gameEngineRef.current.reset(questions);
    }
    setScreen('playing');
  };

  const handlePause = () => {
    setScreen('paused');
  };

  const handleResume = () => {
    setScreen('playing');
  };

  const handleRestart = () => {
    const questions = QuestionGenerator.generateQuestions(mode, questionCount);
    if (gameEngineRef.current) {
      gameEngineRef.current.reset(questions);
    }
    setScreen('playing');
  };

  const handleQuitToMenu = () => {
    if (gameEngineRef.current) {
      gameEngineRef.current.stop();
    }
    setScreen('start');
  };

  return (
    <div
      ref={containerRef}
      className="game-viewport"
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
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

      {/* HTML5 Rendering Canvas */}
      <canvas ref={canvasRef} className="game-canvas" />

      {/* Floating feedback toast */}
      {feedbackToast && (
        <div className={`feedback-toast ${feedbackToast.isCorrect ? 'correct' : 'wrong'}`}>
          {feedbackToast.text}
        </div>
      )}

      {/* Top Header HUD (matching image.png) */}
      {screen === 'playing' && (
        <TopHeader
          question={currentQuestion}
          questionIndex={questionIndex}
          totalQuestions={totalQuestions}
          score={score}
          streak={streak}
          soundEnabled={soundEnabled}
          musicEnabled={musicEnabled}
          showPiP={showPiP}
          onToggleSound={handleToggleSound}
          onToggleMusic={handleToggleMusic}
          onTogglePiP={() => setShowPiP(!showPiP)}
          onExit={handlePause}
        />
      )}

      {/* Bottom Banner (matching image.png) */}
      <BottomBanner mode={mode} />

      {/* Mini PiP Webcam during gameplay */}
      <WebcamPiP
        handState={handState}
        videoRef={videoRef}
        visible={screen === 'playing' && showPiP}
        controllerSettings={controllerSettings}
        onCalibrateCenter={() => handDetectorRef.current?.calibrateCenterFromCurrentHand()}
      />

      {/* Screen 1: Start Menu */}
      {screen === 'start' && (
        <StartScreen
          selectedMode={mode}
          onSelectMode={setMode}
          questionCount={questionCount}
          onSelectQuestionCount={setQuestionCount}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onStart={handleStartFromTitle}
          onBackToHub={onBackToHub}
        />
      )}

      {/* Screen 2: Camera Setup & Calibration */}
      {screen === 'camera_setup' && handDetectorRef.current && (
        <CameraSetupScreen
          handDetector={handDetectorRef.current}
          handState={handState}
          videoRef={videoRef}
          isCameraLoading={isCameraLoading}
          isCameraActive={isCameraActive}
          cameraError={cameraError}
          onRequestCamera={startCamera}
          onStartGame={handleStartGame}
          onUseMouseFallback={handleUseMouseFallback}
        />
      )}

      {/* Pause Screen */}
      {screen === 'paused' && (
        <PauseScreen
          onResume={handleResume}
          onRestart={handleRestart}
          onQuit={handleQuitToMenu}
          soundEnabled={soundEnabled}
          musicEnabled={musicEnabled}
          onToggleSound={handleToggleSound}
          onToggleMusic={handleToggleMusic}
        />
      )}

      {/* Screen 4: Results & Victory */}
      {screen === 'result' && (
        <ResultScreen
          score={score}
          totalQuestions={totalQuestions}
          correctCount={correctCount}
          onPlayAgain={handleRestart}
          onGoHome={handleQuitToMenu}
        />
      )}
    </div>
  );
};
