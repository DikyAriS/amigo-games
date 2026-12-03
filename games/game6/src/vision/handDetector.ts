import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { HandTrackingState } from '../types/game';

export interface HandDetectorOptions {
  onFrame?: (state: HandTrackingState) => void;
  pinchSensitivity?: number;
  mirrored?: boolean;
}

export class HandDetector {
  private handLandmarker: HandLandmarker | null = null;
  private video: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;
  private isRunning: boolean = false;
  private animFrameId: number | null = null;
  private lastVideoTime: number = -1;

  private smoothedX: number = 0.5;
  private smoothedY: number = 0.5;
  private lastPinchState: boolean = false;
  private pinchSensitivity: number = 1.0;
  private mirrored: boolean = true;

  private state: HandTrackingState = {
    isDetected: false,
    cursor: { x: 0.5, y: 0.5 },
    smoothedCursor: { x: 0.5, y: 0.5 },
    isPinching: false,
    pinchDistance: 1.0,
    pinchThreshold: 0.38,
    pinchStrength: 0,
    hasActivePinch: false,
    landmarks: null,
    handSize: 0.2,
    source: 'webcam',
  };

  private listeners: Set<(state: HandTrackingState) => void> = new Set();
  private initPromise: Promise<void> | null = null;

  constructor(options?: HandDetectorOptions) {
    if (options?.pinchSensitivity) this.pinchSensitivity = options.pinchSensitivity;
    if (options?.mirrored !== undefined) this.mirrored = options.mirrored;
    if (options?.onFrame) this.listeners.add(options.onFrame);
  }

  public setSensitivity(sensitivity: number) {
    this.pinchSensitivity = Math.max(0.6, Math.min(1.8, sensitivity));
  }

  public getState(): HandTrackingState {
    return { ...this.state };
  }

  public async initialize(): Promise<void> {
    if (this.handLandmarker) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      let vision = null;
      try {
        vision = await FilesetResolver.forVisionTasks('/wasm');
      } catch {
        vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );
      }

      try {
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/models/hand_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      } catch {
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/models/hand_landmarker.task',
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      }
    })();

    return this.initPromise;
  }

  public isCameraActive(): boolean {
    return this.isRunning && !!(this.video && this.video.srcObject && this.stream && this.stream.active);
  }

  public async startCamera(videoElement: HTMLVideoElement): Promise<MediaStream> {
    this.video = videoElement;
    this.video.muted = true;
    this.video.playsInline = true;

    if (this.stream && this.stream.active) {
      if (this.video.srcObject !== this.stream) {
        this.video.srcObject = this.stream;
      }
      try {
        await this.video.play();
      } catch {
        // ignore play retry
      }
      this.startDetectionLoop();
      return this.stream;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Webcam API tidak didukung di browser ini. Gunakan http://localhost atau Mode Mouse.');
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 30, max: 60 },
          facingMode: 'user',
        },
        audio: false,
      });
      this.stream = stream;
    } catch (err: unknown) {
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          throw new Error('Izin kamera ditolak. Izinkan akses kamera di bilah URL atau gunakan Mode Mouse.');
        }
        if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          throw new Error('Kamera tidak ditemukan. Pastikan webcam terhubung atau gunakan Mode Mouse.');
        }
        if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
          throw new Error('Kamera sedang digunakan aplikasi lain. Tutup aplikasi tersebut atau gunakan Mode Mouse.');
        }
      }
      throw err;
    }

    this.video.srcObject = stream;
    await new Promise<void>((resolve) => {
      if (!this.video || this.video.readyState >= 2) return resolve();
      this.video.onloadeddata = () => resolve();
      setTimeout(resolve, 1500);
    });

    try {
      await this.video.play();
    } catch {
      // ignore
    }

    await this.initialize();
    this.startDetectionLoop();
    return stream;
  }

  public startDetectionLoop() {
    if (this.isRunning) return;
    this.isRunning = true;

    const loop = () => {
      if (!this.isRunning) return;
      this.processVideoFrame();
      this.animFrameId = requestAnimationFrame(loop);
    };
    this.animFrameId = requestAnimationFrame(loop);
  }

  private processVideoFrame() {
    if (!this.handLandmarker || !this.video || this.video.readyState < 2) return;
    if (this.video.currentTime === this.lastVideoTime) return;
    this.lastVideoTime = this.video.currentTime;

    try {
      const results = this.handLandmarker.detectForVideo(this.video, performance.now());
      if (results.landmarks && results.landmarks.length > 0) {
        this.processLandmarks(results.landmarks[0]);
      } else {
        this.state = {
          ...this.state,
          isDetected: false,
          landmarks: null,
          hasActivePinch: false,
        };
        this.notifyListeners();
      }
    } catch {
      // keep running gracefully
    }
  }

  private processLandmarks(landmarks: Array<{ x: number; y: number; z: number }>) {
    const wrist = landmarks[0];
    const middleMcp = landmarks[9];
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];

    const handSize = Math.max(0.08, Math.hypot(middleMcp.x - wrist.x, middleMcp.y - wrist.y));
    const rawThumbIndexDist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);
    const normalizedDistance = rawThumbIndexDist / handSize;

    const rawX = this.mirrored ? 1.0 - indexTip.x : indexTip.x;
    const rawY = indexTip.y;

    const deltaX = rawX - this.smoothedX;
    const deltaY = rawY - this.smoothedY;
    const motionDist = Math.hypot(deltaX, deltaY);
    const alpha = Math.min(0.72, Math.max(0.24, motionDist * 5.8));

    this.smoothedX += deltaX * alpha;
    this.smoothedY += deltaY * alpha;

    const pinchBase = 0.40 * this.pinchSensitivity;
    const releaseBase = 0.52 * this.pinchSensitivity;

    let isPinching = this.lastPinchState;
    if (this.lastPinchState && normalizedDistance > releaseBase) {
      isPinching = false;
    } else if (!this.lastPinchState && normalizedDistance < pinchBase) {
      isPinching = true;
    }

    const hasActivePinch = !this.lastPinchState && isPinching;
    this.lastPinchState = isPinching;

    const pinchStrength = Math.max(
      0,
      Math.min(1, (releaseBase - normalizedDistance) / Math.max(0.05, releaseBase - pinchBase * 0.7))
    );

    this.state = {
      isDetected: true,
      cursor: { x: rawX, y: rawY },
      smoothedCursor: { x: this.smoothedX, y: this.smoothedY },
      isPinching,
      pinchDistance: normalizedDistance,
      pinchThreshold: pinchBase,
      pinchStrength,
      hasActivePinch,
      landmarks,
      handSize,
      source: 'webcam',
    };

    this.notifyListeners();
  }

  public updateFromMouse(normalizedX: number, normalizedY: number, isMouseDown: boolean) {
    const prevPinch = this.lastPinchState;
    this.lastPinchState = isMouseDown;
    const hasActivePinch = !prevPinch && isMouseDown;

    this.smoothedX = normalizedX;
    this.smoothedY = normalizedY;

    this.state = {
      isDetected: true,
      cursor: { x: normalizedX, y: normalizedY },
      smoothedCursor: { x: normalizedX, y: normalizedY },
      isPinching: isMouseDown,
      pinchDistance: isMouseDown ? 0.2 : 0.8,
      pinchThreshold: 0.4,
      pinchStrength: isMouseDown ? 1.0 : 0.0,
      hasActivePinch,
      landmarks: null,
      handSize: 0.25,
      source: 'mouse',
    };

    this.notifyListeners();
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => listener(this.state));
  }

  public stop() {
    this.isRunning = false;
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    if (this.video && this.video.srcObject) {
      this.video.srcObject = null;
    }
  }

  public destroy() {
    this.stop();
    this.listeners.clear();
    if (this.handLandmarker) {
      this.handLandmarker.close();
      this.handLandmarker = null;
    }
  }
}
