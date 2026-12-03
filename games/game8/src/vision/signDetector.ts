import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import {
  HAND_LOSS_GRACE_MS,
  areHandsNearCameraBorder,
  requestWideCameraStream,
} from '@shared/controllerCore';
import { FingerPose, HandLandmark, ShapeMode, SignTrackingState } from '../types/game';

export interface SignDetectorOptions {
  onFrame?: (state: SignTrackingState) => void;
}

export class SignDetector {
  private handLandmarker: HandLandmarker | null = null;
  private video: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;
  private isRunning = false;
  private animFrameId: number | null = null;
  private lastVideoTime = -1;
  private lastDetectedPerfMs = 0;
  private hasHadDetection = false;
  private initPromise: Promise<void> | null = null;
  private listeners: Set<(state: SignTrackingState) => void> = new Set();

  private state: SignTrackingState = {
    isDetected: false,
    pose: { thumb: false, index: false, middle: false, ring: false, pinky: false, shapeMode: 'normal' },
    landmarks: null,
    source: 'webcam',
    nearCameraEdge: false,
  };

  constructor(options?: SignDetectorOptions) {
    if (options?.onFrame) this.listeners.add(options.onFrame);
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
          baseOptions: { modelAssetPath: '/models/hand_landmarker.task', delegate: 'GPU' },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.4,
          minTrackingConfidence: 0.4,
        });
      } catch {
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: '/models/hand_landmarker.task', delegate: 'CPU' },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.4,
          minTrackingConfidence: 0.4,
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
      if (this.video.srcObject !== this.stream) this.video.srcObject = this.stream;
      try {
        await this.video.play();
      } catch {
        // ignore
      }
      this.startLoop();
      return this.stream;
    }

    const stream = await requestWideCameraStream();
    this.stream = stream;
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
    this.startLoop();
    return stream;
  }

  private startLoop() {
    if (this.isRunning) return;
    this.isRunning = true;
    const loop = () => {
      if (!this.isRunning) return;
      this.processFrame();
      this.animFrameId = requestAnimationFrame(loop);
    };
    this.animFrameId = requestAnimationFrame(loop);
  }

  private processFrame() {
    if (!this.handLandmarker || !this.video || this.video.readyState < 2) return;
    if (this.video.currentTime === this.lastVideoTime) return;
    this.lastVideoTime = this.video.currentTime;

    const nowMs = performance.now();
    try {
      const res = this.handLandmarker.detectForVideo(this.video, nowMs);
      if (!res.landmarks || res.landmarks.length === 0) {
        if (this.hasHadDetection && nowMs - this.lastDetectedPerfMs <= HAND_LOSS_GRACE_MS) {
          this.state = { ...this.state, landmarks: null, nearCameraEdge: false };
          this.notify();
          return;
        }
        this.hasHadDetection = false;
        this.state = { ...this.state, isDetected: false, landmarks: null, nearCameraEdge: false };
        this.notify();
        return;
      }
      this.hasHadDetection = true;
      this.lastDetectedPerfMs = nowMs;
      const lm = res.landmarks[0];
      const pose = this.classifyPose(lm);
      this.state = {
        isDetected: true,
        pose,
        landmarks: lm,
        source: 'webcam',
        nearCameraEdge: areHandsNearCameraBorder([lm]),
      };
      this.notify();
    } catch {
      // ignore
    }
  }

  private classifyPose(lm: HandLandmark[]): FingerPose {
    const dist = (a: HandLandmark, b: HandLandmark) => Math.hypot(a.x - b.x, a.y - b.y);
    const wrist = lm[0];
    const indexMcp = lm[5];
    const middleMcp = lm[9];
    const pinkyMcp = lm[17];
    const handSize = Math.max(0.08, dist(wrist, middleMcp));
    const palmWidth = Math.max(0.05, dist(indexMcp, pinkyMcp));

    const thumbExtended =
      dist(lm[4], pinkyMcp) > dist(lm[3], pinkyMcp) * 1.1 &&
      dist(lm[4], indexMcp) > palmWidth * 0.42;

    const indexExtended = dist(lm[8], wrist) > dist(lm[6], wrist) * 1.12;
    const middleExtended = dist(lm[12], wrist) > dist(lm[10], wrist) * 1.12;
    const ringExtended = dist(lm[16], wrist) > dist(lm[14], wrist) * 1.12;
    const pinkyExtended = dist(lm[20], wrist) > dist(lm[18], wrist) * 1.12;

    const thumbIndexTouch = dist(lm[4], lm[8]) < handSize * 0.42;
    const fingersSpread = dist(lm[8], lm[12]) > palmWidth * 0.32;

    // Detect if thumb is pointing strongly upward above other fingers
    const minOtherY = Math.min(lm[6].y, lm[10].y, lm[14].y, lm[18].y);
    const isThumbsUp =
      thumbExtended &&
      !indexExtended &&
      !middleExtended &&
      !ringExtended &&
      !pinkyExtended &&
      lm[4].y < minOtherY - 0.04;

    let shapeMode: ShapeMode = 'normal';
    if (thumbIndexTouch) shapeMode = 'circle_o';
    else if (isThumbsUp) shapeMode = 'thumbs_up';
    else if (indexExtended && middleExtended && !fingersSpread) shapeMode = 'close';

    return {
      thumb: thumbIndexTouch ? false : thumbExtended,
      index: thumbIndexTouch ? false : indexExtended,
      middle: middleExtended,
      ring: ringExtended,
      pinky: pinkyExtended,
      shapeMode,
    };
  }

  public setVirtualPose(pose: FingerPose) {
    this.state = {
      isDetected: true,
      pose,
      landmarks: null,
      source: 'virtual',
    };
    this.notify();
  }

  private notify() {
    this.listeners.forEach((cb) => cb(this.state));
  }

  public stop() {
    this.isRunning = false;
    this.hasHadDetection = false;
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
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
