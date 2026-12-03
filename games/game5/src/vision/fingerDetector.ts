import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import {
  HAND_LOSS_GRACE_MS,
  areHandsNearCameraBorder,
  requestWideCameraStream,
} from '@shared/controllerCore';
import { DetectedHandInfo, FingerTrackingState, HandLandmark } from '../types/game';

export interface FingerDetectorOptions {
  onFrame?: (state: FingerTrackingState) => void;
}

export class FingerDetector {
  private handLandmarker: HandLandmarker | null = null;
  private video: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;
  private isRunning: boolean = false;
  private animFrameId: number | null = null;
  private lastVideoTime: number = -1;
  private lastDetectedPerfMs: number = 0;
  private hasHadDetection: boolean = false;
  private initPromise: Promise<void> | null = null;

  private recentCounts: number[] = [];
  private listeners: Set<(state: FingerTrackingState) => void> = new Set();

  private state: FingerTrackingState = {
    isDetected: false,
    handsCount: 0,
    totalFingers: 0,
    rawFingers: 0,
    hands: [],
    source: 'webcam',
    nearCameraEdge: false,
  };

  constructor(options?: FingerDetectorOptions) {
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
          baseOptions: {
            modelAssetPath: '/models/hand_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.4,
          minTrackingConfidence: 0.4,
        });
      } catch {
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/models/hand_landmarker.task',
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numHands: 2,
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
      if (this.video.srcObject !== this.stream) {
        this.video.srcObject = this.stream;
      }
      try {
        await this.video.play();
      } catch {
        // ignore
      }
      this.startDetectionLoop();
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
    this.startDetectionLoop();
    return stream;
  }

  private startDetectionLoop() {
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
      const results = this.handLandmarker.detectForVideo(this.video, nowMs);
      const allHands = results.landmarks || [];
      if (allHands.length === 0) {
        if (this.hasHadDetection && nowMs - this.lastDetectedPerfMs <= HAND_LOSS_GRACE_MS) {
          this.state = {
            ...this.state,
            hands: [],
            nearCameraEdge: false,
          };
          this.notify();
          return;
        }
        this.hasHadDetection = false;
        this.recentCounts = [];
        this.state = {
          isDetected: false,
          handsCount: 0,
          totalFingers: 0,
          rawFingers: 0,
          hands: [],
          source: 'webcam',
          nearCameraEdge: false,
        };
        this.notify();
        return;
      }

      this.hasHadDetection = true;
      this.lastDetectedPerfMs = nowMs;
      const handInfos: DetectedHandInfo[] = allHands.slice(0, 2).map((lm) => this.classifyHand(lm));
      const rawTotal = Math.min(10, handInfos.reduce((acc, h) => acc + h.count, 0));

      this.recentCounts.push(rawTotal);
      if (this.recentCounts.length > 6) this.recentCounts.shift();
      const smoothed = this.modeCount(this.recentCounts);

      this.state = {
        isDetected: true,
        handsCount: handInfos.length,
        totalFingers: smoothed,
        rawFingers: rawTotal,
        hands: handInfos,
        source: 'webcam',
        nearCameraEdge: areHandsNearCameraBorder(allHands.slice(0, 2)),
      };
      this.notify();
    } catch {
      // keep loop alive
    }
  }

  private classifyHand(lm: HandLandmark[]): DetectedHandInfo {
    const wrist = lm[0];
    const indexMcp = lm[5];
    const pinkyMcp = lm[17];
    const palmWidth = Math.max(0.05, Math.hypot(indexMcp.x - pinkyMcp.x, indexMcp.y - pinkyMcp.y));

    const dist = (a: HandLandmark, b: HandLandmark) => Math.hypot(a.x - b.x, a.y - b.y);

    // Thumb: extended away from pinky knuckle and index base
    const thumbUp =
      dist(lm[4], pinkyMcp) > dist(lm[3], pinkyMcp) * 1.12 &&
      dist(lm[4], indexMcp) > palmWidth * 0.45;

    // 4 fingers: tip further from wrist than PIP and raised above PIP
    const fingerSpecs: Array<[number, number]> = [
      [8, 6],
      [12, 10],
      [16, 14],
      [20, 18],
    ];
    const rest = fingerSpecs.map(([tip, pip]) => {
      return dist(lm[tip], wrist) > dist(lm[pip], wrist) * 1.1 && lm[tip].y < lm[pip].y + 0.025;
    });

    const fingersUp = [thumbUp, ...rest];
    const count = fingersUp.filter(Boolean).length;
    return { landmarks: lm, fingersUp, count };
  }

  private modeCount(arr: number[]): number {
    const freq = new Map<number, number>();
    let best = arr[arr.length - 1] ?? 0;
    let bestHits = 0;
    for (const val of arr) {
      const hits = (freq.get(val) ?? 0) + 1;
      freq.set(val, hits);
      if (hits >= bestHits) {
        bestHits = hits;
        best = val;
      }
    }
    return best;
  }

  public setManualPreviewCount(count: number) {
    const clamped = Math.max(0, Math.min(10, count));
    this.state = {
      isDetected: true,
      handsCount: clamped > 5 ? 2 : 1,
      totalFingers: clamped,
      rawFingers: clamped,
      hands: [],
      source: 'fallback',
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
