import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import {
  ActiveZoneBounds,
  ControllerFrameState,
  ControllerSettings,
  HandTrackingPipeline,
  computeActiveZone,
  loadControllerSettings,
  requestWideCameraStream,
  sanitizeControllerSettings,
  saveControllerSettings,
} from './controllerCore';

export type SharedHandTrackingState = ControllerFrameState;

export interface SharedHandDetectorOptions {
  onFrame?: (state: SharedHandTrackingState) => void;
  onSettingsChange?: (settings: ControllerSettings) => void;
  pinchSensitivity?: number;
  mirrored?: boolean;
}

export class SharedHandDetector {
  private handLandmarker: HandLandmarker | null = null;
  private video: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;
  private isRunning = false;
  private animFrameId: number | null = null;
  private lastVideoTime = -1;

  private readonly pipeline = new HandTrackingPipeline();
  private mirrored = true;
  private settings: ControllerSettings;

  private readonly listeners = new Set<(state: SharedHandTrackingState) => void>();
  private readonly settingsListeners = new Set<(settings: ControllerSettings) => void>();
  private initPromise: Promise<void> | null = null;
  private isUsingMouseFallback = false;

  constructor(options?: SharedHandDetectorOptions) {
    const stored = loadControllerSettings();
    this.settings = sanitizeControllerSettings(
      options?.pinchSensitivity !== undefined
        ? { ...stored, pinchSensitivity: options.pinchSensitivity }
        : stored
    );
    if (options?.mirrored !== undefined) this.mirrored = options.mirrored;
    if (options?.onFrame) this.listeners.add(options.onFrame);
    if (options?.onSettingsChange) this.settingsListeners.add(options.onSettingsChange);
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

  public subscribe(cb: (state: SharedHandTrackingState) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  public subscribeSettings(cb: (settings: ControllerSettings) => void): () => void {
    this.settingsListeners.add(cb);
    return () => this.settingsListeners.delete(cb);
  }

  public getControllerSettings(): ControllerSettings {
    return { ...this.settings };
  }

  public getActiveZone(): ActiveZoneBounds {
    return computeActiveZone(this.settings);
  }

  public setControllerSettings(partial: Partial<ControllerSettings>): ControllerSettings {
    this.settings = saveControllerSettings({ ...this.settings, ...partial });
    this.notifySettingsListeners();
    return { ...this.settings };
  }

  public calibrateCenterFromCurrentHand(): ControllerSettings | null {
    const anchor = this.pipeline.getLastRawAnchor();
    if (!anchor) return null;
    return this.setControllerSettings({
      centerX: anchor.x,
      centerY: anchor.y,
    });
  }

  public resetControllerSettings(): ControllerSettings {
    this.settings = saveControllerSettings({
      reachGain: 1.75,
      centerX: 0.5,
      centerY: 0.46,
      pinchSensitivity: 1.0,
    });
    this.notifySettingsListeners();
    return { ...this.settings };
  }

  public setSensitivity(sensitivity: number) {
    this.setControllerSettings({ pinchSensitivity: sensitivity });
  }

  public setMirrored(mirrored: boolean) {
    this.mirrored = mirrored;
  }

  public getIsUsingMouseFallback(): boolean {
    return this.isUsingMouseFallback;
  }

  public getStream(): MediaStream | null {
    return this.stream;
  }

  public getVideoElement(): HTMLVideoElement | null {
    return this.video;
  }

  public getState(): SharedHandTrackingState {
    return this.pipeline.getState();
  }

  public async initialize(): Promise<void> {
    if (this.handLandmarker) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      let vision = null;
      try {
        vision = await FilesetResolver.forVisionTasks('/wasm');
      } catch (err) {
        console.warn('Local wasm resolver failed, trying CDN fallback...', err);
        vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );
      }

      const commonOptions = {
        runningMode: 'VIDEO' as const,
        numHands: 1,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.4,
        minTrackingConfidence: 0.4,
      };

      try {
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/models/hand_landmarker.task',
            delegate: 'GPU',
          },
          ...commonOptions,
        });
      } catch {
        try {
          this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: '/models/hand_landmarker.task',
              delegate: 'CPU',
            },
            ...commonOptions,
          });
        } catch (err) {
          console.warn('Local model fallback failed, trying CDN model...', err);
          this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath:
                'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
              delegate: 'CPU',
            },
            ...commonOptions,
          });
        }
      }
    })();

    return this.initPromise;
  }

  public isCameraActive(): boolean {
    const stream = (this.video?.srcObject as MediaStream | null) ?? this.stream;
    const hasLiveTrack = stream ? stream.getVideoTracks().some((t) => t.readyState === 'live') : false;
    return this.isRunning && !!(this.video && hasLiveTrack);
  }

  public async startCamera(videoElement: HTMLVideoElement): Promise<MediaStream> {
    this.video = videoElement;
    this.video.muted = true;
    this.video.playsInline = true;
    this.isUsingMouseFallback = false;

    const existingStream =
      this.stream && this.stream.active
        ? this.stream
        : (this.video.srcObject as MediaStream | null);
    const hasLiveTrack = existingStream
      ? existingStream.getVideoTracks().some((t) => t.readyState === 'live')
      : false;

    let stream: MediaStream;
    if (existingStream && hasLiveTrack) {
      stream = existingStream;
      if (this.video.srcObject !== stream) {
        this.video.srcObject = stream;
      }
    } else {
      stream = await requestWideCameraStream();
      this.stream = stream;
      this.video.srcObject = stream;
    }

    await new Promise<void>((resolve) => {
      if (!this.video || this.video.readyState >= 2) return resolve();
      this.video.onloadeddata = () => resolve();
      this.video.onloadedmetadata = () => resolve();
      setTimeout(resolve, 1500);
    });

    try {
      await this.video.play();
    } catch {
      // ignore play retry
    }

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

    if (this.video.currentTime === this.lastVideoTime) {
      return;
    }
    this.lastVideoTime = this.video.currentTime;

    const nowMs = performance.now();
    try {
      const results = this.handLandmarker.detectForVideo(this.video, nowMs);
      if (results.landmarks && results.landmarks.length > 0) {
        this.notifyListeners(this.pipeline.processLandmarks(results.landmarks[0], nowMs, this.settings, this.mirrored));
      } else {
        this.notifyListeners(this.pipeline.processLostFrame(nowMs));
      }
    } catch {
      // Keep detection loop alive across transient inference frames
    }
  }

  public updateFromMouse(normalizedX: number, normalizedY: number, isMouseDown: boolean) {
    this.isUsingMouseFallback = true;
    this.notifyListeners(this.pipeline.updateFromMouse(normalizedX, normalizedY, isMouseDown));
  }

  private notifyListeners(state: SharedHandTrackingState) {
    this.listeners.forEach((listener) => listener(state));
  }

  private notifySettingsListeners() {
    const snapshot = { ...this.settings };
    this.settingsListeners.forEach((listener) => listener(snapshot));
  }

  public stop() {
    this.isRunning = false;
    this.pipeline.reset();
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    const activeStream = this.stream ?? (this.video?.srcObject as MediaStream | null);
    if (activeStream) {
      activeStream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }

    if (this.video && this.video.srcObject) {
      this.video.srcObject = null;
    }
  }

  public destroy() {
    this.stop();
    this.listeners.clear();
    this.settingsListeners.clear();
    if (this.handLandmarker) {
      this.handLandmarker.close();
      this.handLandmarker = null;
    }
  }
}
