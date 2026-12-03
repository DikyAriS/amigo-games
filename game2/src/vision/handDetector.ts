import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { HandTrackingState } from '../types/game';

export interface HandDetectorOptions {
  onFrame?: (state: HandTrackingState) => void;
  pinchSensitivity?: number; // 0.7 to 1.5
  mirrored?: boolean;
}

export class HandDetector {
  private handLandmarker: HandLandmarker | null = null;
  private video: HTMLVideoElement | null = null;
  private isRunning: boolean = false;
  private animFrameId: number | null = null;
  private lastVideoTime: number = -1;

  // Smoothing filters for cursor
  private smoothedX: number = 0.5;
  private smoothedY: number = 0.5;
  private lastPinchState: boolean = false;
  private pinchSensitivity: number = 1.0;
  private mirrored: boolean = true;

  // Current tracking state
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
  private isUsingMouseFallback: boolean = false;

  constructor(options?: HandDetectorOptions) {
    if (options?.pinchSensitivity) this.pinchSensitivity = options.pinchSensitivity;
    if (options?.mirrored !== undefined) this.mirrored = options.mirrored;
    if (options?.onFrame) this.listeners.add(options.onFrame);
  }

  public subscribe(cb: (state: HandTrackingState) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  public setSensitivity(sensitivity: number) {
    this.pinchSensitivity = Math.max(0.6, Math.min(1.8, sensitivity));
  }

  public setMirrored(mirrored: boolean) {
    this.mirrored = mirrored;
  }

  public getIsUsingMouseFallback(): boolean {
    return this.isUsingMouseFallback;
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
        // Try local wasm first
        vision = await FilesetResolver.forVisionTasks('/wasm');
      } catch (err) {
        console.warn('Local wasm resolver failed, trying CDN fallback...', err);
        vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );
      }

      // Try local model first, fallback to CDN if needed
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
      } catch (err) {
        console.warn('GPU delegate failed or local model path issue, trying CPU / CDN fallback...', err);
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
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

  public static async checkPermission(): Promise<'granted' | 'prompt' | 'denied' | 'unsupported'> {
    if (typeof navigator === 'undefined' || !navigator.permissions || !navigator.permissions.query) {
      return 'unsupported';
    }
    try {
      const status = await navigator.permissions.query({ name: 'camera' as PermissionName });
      return status.state;
    } catch {
      return 'unsupported';
    }
  }

  public isCameraActive(): boolean {
    const stream = this.video?.srcObject as MediaStream | null;
    const hasLiveTrack = stream ? stream.getVideoTracks().some((t) => t.readyState === 'live') : false;
    return this.isRunning && !!(this.video && hasLiveTrack);
  }

  public getVideoElement(): HTMLVideoElement | null {
    return this.video;
  }

  public async startCamera(videoElement: HTMLVideoElement): Promise<MediaStream> {
    this.video = videoElement;
    this.video.muted = true;
    this.video.playsInline = true;

    // Check secure context
    if (typeof window !== 'undefined' && window.isSecureContext === false) {
      throw new Error(
        'Akses webcam dibatasi karena bukan Secure Context (HTTPS/localhost). ' +
        'Silakan akses aplikasi melalui http://localhost:5174 atau http://127.0.0.1:5174.'
      );
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error(
        'Webcam API tidak didukung atau dinonaktifkan di browser ini. ' +
        'Pastikan Anda mengakses melalui http://127.0.0.1:5174 di Google Chrome atau Chromium.'
      );
    }

    // Reuse existing stream if already live on this video element
    const currentStream = this.video.srcObject as MediaStream | null;
    const isCurrentLive = currentStream && currentStream.getVideoTracks().some((t) => t.readyState === 'live');

    let stream: MediaStream;
    if (isCurrentLive && currentStream) {
      stream = currentStream;
    } else {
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
      } catch (err: unknown) {
        if (err instanceof DOMException) {
          if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            throw new Error(
              'Izin kamera belum diberikan atau ditolak. ' +
              'Silakan klik ikon gembok / kamera di sebelah kiri bilah URL browser Anda lalu pilih "Izinkan" (Allow), kemudian coba lagi.'
            );
          } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
            throw new Error('Webcam tidak ditemukan. Pastikan kamera laptop/USB terhubung atau gunakan Mode Mouse.');
          } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
            throw new Error('Kamera sedang digunakan oleh program lain (misal Zoom, Meet, Cheese). Tutup aplikasi tersebut lalu coba lagi.');
          } else if (err.name === 'SecurityError') {
            throw new Error('Akses kamera diblokir oleh kebijakan keamanan browser (SecurityError).');
          }
        }
        throw err;
      }

      this.video.srcObject = stream;
    }

    // Begin playback immediately
    try {
      await this.video.play();
    } catch (playErr) {
      console.warn('Video play() call notice:', playErr);
    }

    // Wait for video dimensions / frames to be ready
    await new Promise<void>((resolve) => {
      if (!this.video) return resolve();
      if (this.video.readyState >= 2) return resolve();
      this.video.onloadeddata = () => resolve();
      this.video.onloadedmetadata = () => resolve();
      setTimeout(resolve, 1500);
    });

    try {
      await this.initialize();
    } catch (modelErr) {
      console.error('Failed to initialize HandLandmarker:', modelErr);
    }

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
    if (!this.handLandmarker || !this.video || this.video.readyState < 2) {
      return;
    }

    if (this.video.currentTime !== this.lastVideoTime) {
      this.lastVideoTime = this.video.currentTime;

      try {
        const results = this.handLandmarker.detectForVideo(this.video, performance.now());

        if (results.landmarks && results.landmarks.length > 0) {
          const landmarks = results.landmarks[0];
          this.processLandmarks(landmarks);
        } else {
          this.state = {
            ...this.state,
            isDetected: false,
            landmarks: null,
            hasActivePinch: false,
          };
          this.notifyListeners();
        }
      } catch (err) {
        console.error('HandLandmarker inference error:', err);
      }
    }
  }

  private processLandmarks(landmarks: Array<{ x: number; y: number; z: number }>) {
    const wrist = landmarks[0];
    const middleMcp = landmarks[9];
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];

    const handSize = Math.hypot(middleMcp.x - wrist.x, middleMcp.y - wrist.y);
    const safeHandSize = Math.max(0.08, handSize);

    const rawThumbIndexDist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);
    const normalizedDistance = rawThumbIndexDist / safeHandSize;

    const rawX = this.mirrored ? (1.0 - indexTip.x) : indexTip.x;
    const rawY = indexTip.y;

    const deltaX = rawX - this.smoothedX;
    const deltaY = rawY - this.smoothedY;
    const motionDist = Math.hypot(deltaX, deltaY);

    const minAlpha = 0.25;
    const maxAlpha = 0.8;
    const alpha = Math.min(maxAlpha, Math.max(minAlpha, motionDist * 6.0));

    this.smoothedX += deltaX * alpha;
    this.smoothedY += deltaY * alpha;

    const pinchBase = 0.40 * this.pinchSensitivity;
    const releaseBase = 0.52 * this.pinchSensitivity;

    let isPinching = this.lastPinchState;
    if (this.lastPinchState) {
      if (normalizedDistance > releaseBase) {
        isPinching = false;
      }
    } else {
      if (normalizedDistance < pinchBase) {
        isPinching = true;
      }
    }

    const hasActivePinch = !this.lastPinchState && isPinching;
    this.lastPinchState = isPinching;

    const pinchStrength = Math.max(0, Math.min(1, (releaseBase - normalizedDistance) / (releaseBase - pinchBase * 0.7)));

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
      handSize: safeHandSize,
      source: 'webcam',
    };

    this.notifyListeners();
  }

  public updateFromMouse(normalizedX: number, normalizedY: number, isMouseDown: boolean) {
    this.isUsingMouseFallback = true;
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

    if (this.video && this.video.srcObject) {
      const stream = this.video.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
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
