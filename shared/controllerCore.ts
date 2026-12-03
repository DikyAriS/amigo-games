export interface ControllerSettings {
  /** Multiplier for mapping an inner camera comfort zone to the full screen (1.0 = full frame, 1.75 = ergonomic inner zone). */
  reachGain: number;
  /** Normalized mirrored X center of the active zone (0..1). */
  centerX: number;
  /** Normalized Y center of the active zone (0..1). Slightly above 0.50 keeps the wrist inside frame at screen bottom. */
  centerY: number;
  /** Multiplier for pinch trigger/release distance thresholds (0.6..1.8). */
  pinchSensitivity: number;
}

export interface ActiveZoneBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  centerX: number;
  centerY: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface HandLandmark3D {
  x: number;
  y: number;
  z: number;
}

export interface ControllerFrameState {
  isDetected: boolean;
  cursor: Point2D;
  smoothedCursor: Point2D;
  isPinching: boolean;
  pinchDistance: number;
  pinchThreshold: number;
  pinchStrength: number;
  hasActivePinch: boolean;
  landmarks: HandLandmark3D[] | null;
  handSize: number;
  source: 'webcam' | 'mouse';
  nearCameraEdge?: boolean;
  rawAnchor?: Point2D;
}

export const CONTROLLER_STORAGE_KEY = 'agimo_controller_settings_v1';
export const HAND_LOSS_GRACE_MS = 160;

export const DEFAULT_CONTROLLER_SETTINGS: ControllerSettings = {
  reachGain: 1.75,
  centerX: 0.5,
  centerY: 0.46,
  pinchSensitivity: 1.0,
};

export const HAND_CONNECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function sanitizeControllerSettings(
  partial?: Partial<ControllerSettings> | null
): ControllerSettings {
  const reachGain = clamp(
    typeof partial?.reachGain === 'number' && Number.isFinite(partial.reachGain)
      ? partial.reachGain
      : DEFAULT_CONTROLLER_SETTINGS.reachGain,
    1.0,
    2.4
  );
  const halfSpan = 0.5 / reachGain;
  const rawCenterX =
    typeof partial?.centerX === 'number' && Number.isFinite(partial.centerX)
      ? partial.centerX
      : DEFAULT_CONTROLLER_SETTINGS.centerX;
  const rawCenterY =
    typeof partial?.centerY === 'number' && Number.isFinite(partial.centerY)
      ? partial.centerY
      : DEFAULT_CONTROLLER_SETTINGS.centerY;
  const pinchSensitivity = clamp(
    typeof partial?.pinchSensitivity === 'number' && Number.isFinite(partial.pinchSensitivity)
      ? partial.pinchSensitivity
      : DEFAULT_CONTROLLER_SETTINGS.pinchSensitivity,
    0.6,
    1.8
  );

  return {
    reachGain,
    centerX: clamp(rawCenterX, halfSpan, 1 - halfSpan),
    centerY: clamp(rawCenterY, halfSpan, 1 - halfSpan),
    pinchSensitivity,
  };
}

export function loadControllerSettings(): ControllerSettings {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ...DEFAULT_CONTROLLER_SETTINGS };
    }
    const raw = window.localStorage.getItem(CONTROLLER_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONTROLLER_SETTINGS };
    return sanitizeControllerSettings(JSON.parse(raw) as Partial<ControllerSettings>);
  } catch {
    return { ...DEFAULT_CONTROLLER_SETTINGS };
  }
}

export function saveControllerSettings(settings: ControllerSettings): ControllerSettings {
  const clean = sanitizeControllerSettings(settings);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(CONTROLLER_STORAGE_KEY, JSON.stringify(clean));
    }
  } catch {
    // Ignore storage quota or restricted iframe contexts
  }
  return clean;
}

export function computeActiveZone(settings: ControllerSettings): ActiveZoneBounds {
  const reach = clamp(settings.reachGain, 1.0, 2.4);
  const halfSpan = 0.5 / reach;
  const cx = clamp(settings.centerX, halfSpan, 1 - halfSpan);
  const cy = clamp(settings.centerY, halfSpan, 1 - halfSpan);
  return {
    minX: cx - halfSpan,
    maxX: cx + halfSpan,
    minY: cy - halfSpan,
    maxY: cy + halfSpan,
    centerX: cx,
    centerY: cy,
  };
}

/**
 * Blend index fingertip (landmark 8) with index knuckle (landmark 5) so pinching
 * doesn't pull the cursor down/inward and reaching screen corners keeps the hand inside camera bounds.
 */
export function extractErgonomicAnchor(
  landmarks: ReadonlyArray<{ x: number; y: number }>,
  mirrored: boolean
): Point2D {
  const indexTip = landmarks[8];
  const indexMcp = landmarks[5] ?? indexTip;
  const rawCamX = indexTip.x * 0.78 + indexMcp.x * 0.22;
  const rawCamY = indexTip.y * 0.78 + indexMcp.y * 0.22;
  return {
    x: clamp(mirrored ? 1.0 - rawCamX : rawCamX, 0, 1),
    y: clamp(rawCamY, 0, 1),
  };
}

export function isNearCameraBorder(anchor: Point2D): boolean {
  return anchor.x < 0.07 || anchor.x > 0.93 || anchor.y < 0.07 || anchor.y > 0.91;
}

export function areHandsNearCameraBorder(
  hands: ReadonlyArray<ReadonlyArray<Point2D>>
): boolean {
  const keyIndices = [0, 4, 8, 12, 16, 20];
  for (const hand of hands) {
    for (const idx of keyIndices) {
      const pt = hand[idx];
      if (!pt) continue;
      if (pt.x < 0.05 || pt.x > 0.95 || pt.y < 0.05 || pt.y > 0.93) {
        return true;
      }
    }
  }
  return false;
}

export function mapAnchorToScreen(anchor: Point2D, zone: ActiveZoneBounds): Point2D {
  const spanX = Math.max(0.05, zone.maxX - zone.minX);
  const spanY = Math.max(0.05, zone.maxY - zone.minY);
  return {
    x: clamp((anchor.x - zone.minX) / spanX, 0, 1),
    y: clamp((anchor.y - zone.minY) / spanY, 0, 1),
  };
}

class OneEuroAxisFilter {
  private prevRaw: number | null = null;
  private prevFiltered: number | null = null;
  private prevDerivative = 0;

  private alpha(cutoffHz: number, dtSec: number): number {
    const tau = 1.0 / (2.0 * Math.PI * Math.max(0.05, cutoffHz));
    return 1.0 / (1.0 + tau / dtSec);
  }

  public reset(value?: number) {
    if (value !== undefined) {
      this.prevRaw = value;
      this.prevFiltered = value;
      this.prevDerivative = 0;
    } else {
      this.prevRaw = null;
      this.prevFiltered = null;
      this.prevDerivative = 0;
    }
  }

  public filter(raw: number, dtSec: number, minCutoff: number, beta: number, dCutoff: number): number {
    const dt = clamp(dtSec, 0.004, 0.1);
    if (this.prevRaw === null || this.prevFiltered === null) {
      this.prevRaw = raw;
      this.prevFiltered = raw;
      this.prevDerivative = 0;
      return raw;
    }

    const dx = (raw - this.prevRaw) / dt;
    const aD = this.alpha(dCutoff, dt);
    const edx = this.prevDerivative + aD * (dx - this.prevDerivative);
    this.prevDerivative = edx;

    const cutoff = minCutoff + beta * Math.abs(edx);
    const a = this.alpha(cutoff, dt);
    const filtered = this.prevFiltered + a * (raw - this.prevFiltered);

    this.prevRaw = raw;
    this.prevFiltered = filtered;
    return filtered;
  }
}

/**
 * Framerate-independent 2D One-Euro filter: silky stable during slow aiming/pinching,
 * near-zero lag during fast sweeps across the screen.
 */
export class OneEuroFilter2D {
  private readonly xAxis = new OneEuroAxisFilter();
  private readonly yAxis = new OneEuroAxisFilter();
  private readonly beta: number;
  private readonly dCutoff: number;

  constructor(beta = 6.0, dCutoff = 2.0) {
    this.beta = beta;
    this.dCutoff = dCutoff;
  }

  public reset(x?: number, y?: number) {
    this.xAxis.reset(x);
    this.yAxis.reset(y);
  }

  public filter(x: number, y: number, dtSec: number, reachGain: number): Point2D {
    const minCutoff = 1.45 / Math.sqrt(clamp(reachGain, 1.0, 2.4));
    return {
      x: clamp(this.xAxis.filter(x, dtSec, minCutoff, this.beta, this.dCutoff), 0, 1),
      y: clamp(this.yAxis.filter(y, dtSec, minCutoff, this.beta, this.dCutoff), 0, 1),
    };
  }
}

/**
 * Requests a wide 16:9 HD webcam stream first so 16:9 laptop/USB webcams do not crop
 * horizontally to 4:3, then falls back gracefully to VGA or unconstrained video.
 */
export async function requestWideCameraStream(): Promise<MediaStream> {
  if (typeof window !== 'undefined' && window.isSecureContext === false) {
    throw new Error(
      'Akses webcam dibatasi karena bukan Secure Context (HTTPS/localhost). ' +
        'Silakan akses aplikasi melalui http://localhost atau http://127.0.0.1.'
    );
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error(
      'Webcam API tidak didukung di browser ini. Pastikan Anda mengakses melalui http://127.0.0.1 atau gunakan Mode Mouse.'
    );
  }

  const attempts: MediaStreamConstraints[] = [
    {
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        aspectRatio: { ideal: 16 / 9 },
        frameRate: { ideal: 30, max: 60 },
        facingMode: 'user',
      },
      audio: false,
    },
    {
      video: {
        width: { ideal: 640 },
        height: { ideal: 480 },
        frameRate: { ideal: 30, max: 60 },
        facingMode: 'user',
      },
      audio: false,
    },
    {
      video: true,
      audio: false,
    },
  ];

  let lastErr: unknown = null;
  for (const constraints of attempts) {
    try {
      return await navigator.mediaDevices.getUserMedia(constraints);
    } catch (err: unknown) {
      lastErr = err;
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          throw new Error(
            'Izin kamera ditolak. Silakan klik ikon gembok/kamera di bilah URL browser Anda lalu pilih "Izinkan" (Allow), kemudian coba lagi.'
          );
        }
        if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          throw new Error('Webcam tidak ditemukan. Pastikan kamera laptop/USB terhubung atau gunakan Mode Mouse.');
        }
        if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
          throw new Error('Kamera sedang digunakan oleh aplikasi lain. Tutup aplikasi tersebut lalu coba lagi.');
        }
        if (err.name === 'SecurityError') {
          throw new Error('Akses kamera diblokir oleh kebijakan keamanan browser (SecurityError).');
        }
        if (err.name === 'OverconstrainedError' || err.name === 'ConstraintNotSatisfiedError') {
          continue;
        }
      }
      throw err;
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error('Kamera tidak dapat diakses.');
}

/**
 * Syncs a preview canvas buffer to the true aspect ratio of the live video stream
 * (capped to maxWidth) so video feeds are never stretched or cropped.
 */
export function syncCanvasToVideoAspect(
  canvas: HTMLCanvasElement,
  video: HTMLVideoElement,
  maxWidth = 640
): void {
  if (!video.videoWidth || !video.videoHeight) return;
  const targetWidth = Math.min(maxWidth, video.videoWidth);
  const targetHeight = Math.max(1, Math.round(targetWidth * (video.videoHeight / video.videoWidth)));
  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
  }
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Draws the 21-point hand skeleton onto the currently mirrored canvas transform.
 */
export function drawHandSkeleton(
  ctx: CanvasRenderingContext2D,
  landmarks: ReadonlyArray<Point2D>,
  width: number,
  height: number,
  isPinching: boolean,
  compact = false
): void {
  ctx.lineWidth = compact ? 2.2 : 3.2;
  ctx.strokeStyle = isPinching ? '#ffd43b' : 'rgba(56, 217, 169, 0.88)';

  for (const [start, end] of HAND_CONNECTIONS) {
    const p1 = landmarks[start];
    const p2 = landmarks[end];
    if (!p1 || !p2) continue;
    ctx.beginPath();
    ctx.moveTo(p1.x * width, p1.y * height);
    ctx.lineTo(p2.x * width, p2.y * height);
    ctx.stroke();
  }

  for (let i = 0; i < landmarks.length; i++) {
    const p = landmarks[i];
    const isTip = i === 4 || i === 8;
    ctx.beginPath();
    ctx.arc(p.x * width, p.y * height, isTip ? (compact ? 4.5 : 7) : compact ? 2 : 3.5, 0, Math.PI * 2);
    ctx.fillStyle = isTip ? (isPinching ? '#ff6b6b' : '#ffd43b') : '#ffffff';
    ctx.fill();
  }
}

/**
 * Draws the ergonomic Active Control Zone guide onto a mirrored preview canvas.
 */
export function drawActiveZoneOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  zone: ActiveZoneBounds,
  options?: { nearEdge?: boolean; compact?: boolean }
): void {
  const zx = zone.minX * width;
  const zy = zone.minY * height;
  const zw = (zone.maxX - zone.minX) * width;
  const zh = (zone.maxY - zone.minY) * height;
  const nearEdge = options?.nearEdge ?? false;
  const compact = options?.compact ?? false;

  // Only show outer dimming/frame when reachGain > 1.02 (inner zone active)
  const isFullFrame = zw >= width * 0.98 && zh >= height * 0.98;
  if (isFullFrame && !nearEdge) return;

  ctx.save();

  ctx.fillStyle = 'rgba(2, 6, 23, 0.28)';
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.rect(zx, zy, zw, zh);
  ctx.fill('evenodd');

  ctx.strokeStyle = nearEdge ? '#f59e0b' : 'rgba(56, 189, 248, 0.9)';
  ctx.lineWidth = compact ? 1.5 : 2.2;
  ctx.setLineDash(compact ? [4, 4] : [7, 5]);
  ctx.strokeRect(zx, zy, zw, zh);
  ctx.setLineDash([]);

  const corner = Math.max(8, Math.min(18, zw * 0.08));
  ctx.strokeStyle = nearEdge ? '#fbbf24' : '#51cf66';
  ctx.lineWidth = compact ? 2 : 3;
  const corners: Array<[number, number, number, number]> = [
    [zx, zy, 1, 1],
    [zx + zw, zy, -1, 1],
    [zx, zy + zh, 1, -1],
    [zx + zw, zy + zh, -1, -1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + sy * corner);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + sx * corner, cy);
    ctx.stroke();
  }

  if (!compact) {
    ctx.font = '800 11.5px Nunito, Fredoka, sans-serif';
    const label = nearEdge
      ? '⚠️ Tangan terlalu pinggir — geser ke kotak'
      : 'Area Gerak Nyaman (Menjangkau 100% Layar)';
    const textW = ctx.measureText(label).width;
    const pillW = textW + 16;
    const pillX = clamp(zx + (zw - pillW) / 2, 8, Math.max(8, width - pillW - 8));
    const pillY = Math.max(8, zy - 26);

    ctx.fillStyle = nearEdge ? 'rgba(245, 158, 11, 0.94)' : 'rgba(15, 23, 42, 0.8)';
    traceRoundedRect(ctx, pillX, pillY, pillW, 22, 8);
    ctx.fill();

    ctx.fillStyle = nearEdge ? '#0f172a' : '#e0f2fe';
    ctx.fillText(label, pillX + 8, pillY + 15);
  }

  ctx.restore();
}

export function drawCursorReticle(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  smoothedCursor: Point2D,
  isPinching: boolean,
  compact = false
): void {
  const cx = smoothedCursor.x * width;
  const cy = smoothedCursor.y * height;
  const radius = compact ? (isPinching ? 6 : 8) : isPinching ? 15 : 20;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = isPinching ? '#ffd43b' : '#51cf66';
  ctx.lineWidth = compact ? 2 : 3.5;
  if (!compact) {
    ctx.shadowColor = isPinching ? '#ffd43b' : '#51cf66';
    ctx.shadowBlur = 10;
  }
  ctx.stroke();
  ctx.fillStyle = isPinching ? 'rgba(255, 212, 59, 0.42)' : 'rgba(81, 207, 102, 0.26)';
  ctx.fill();
  ctx.restore();
}

export interface CameraPreviewRenderOptions {
  hands?: ReadonlyArray<ReadonlyArray<Point2D>>;
  zone?: ActiveZoneBounds;
  smoothedCursor?: Point2D;
  isDetected?: boolean;
  isPinching?: boolean;
  nearEdge?: boolean;
  compact?: boolean;
  maxWidth?: number;
  showReticle?: boolean;
}

/**
 * Renders a mirrored, aspect-matched webcam frame with optional skeletons,
 * Active Control Zone overlay, and cursor reticle onto a preview canvas.
 */
export function renderCameraPreviewCanvas(
  canvas: HTMLCanvasElement,
  video: HTMLVideoElement,
  options: CameraPreviewRenderOptions
): boolean {
  if (video.readyState < 2) return false;
  syncCanvasToVideoAspect(canvas, video, options.maxWidth ?? (options.compact ? 320 : 640));

  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const { width, height } = canvas;
  const compact = options.compact ?? false;
  const isPinching = options.isPinching ?? false;

  ctx.clearRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, width, height);

  if (options.hands) {
    for (const lm of options.hands) {
      if (lm && lm.length > 0) {
        drawHandSkeleton(ctx, lm, width, height, isPinching, compact);
      }
    }
  }
  ctx.restore();

  if (options.zone) {
    drawActiveZoneOverlay(ctx, width, height, options.zone, {
      nearEdge: options.nearEdge,
      compact,
    });
  }

  if (options.showReticle !== false && options.isDetected && options.smoothedCursor) {
    drawCursorReticle(ctx, width, height, options.smoothedCursor, isPinching, compact);
  }

  return true;
}

/**
 * Pure stateful hand-tracking controller pipeline shared by all pointer games:
 * maps an ergonomic anchor inside the Active Control Zone to [0..1] screen coords,
 * smooths with a framerate-independent One-Euro filter, handles pinch hysteresis,
 * and bridges brief (<160ms) fast-motion frame drops without dropping dragged items.
 */
export class HandTrackingPipeline {
  private readonly filter = new OneEuroFilter2D();
  private lastFramePerfMs = 0;
  private lastDetectedPerfMs = 0;
  private hasHadDetection = false;
  private lastPinchState = false;
  private lastRawAnchor: Point2D | null = null;
  private state: ControllerFrameState = {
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
    nearCameraEdge: false,
  };

  public getState(): ControllerFrameState {
    return { ...this.state };
  }

  public getLastRawAnchor(): Point2D | null {
    return this.lastRawAnchor ? { ...this.lastRawAnchor } : null;
  }

  public reset(): void {
    this.hasHadDetection = false;
    this.lastPinchState = false;
    this.lastRawAnchor = null;
    this.lastFramePerfMs = 0;
    this.lastDetectedPerfMs = 0;
    this.filter.reset();
    this.state = {
      ...this.state,
      isDetected: false,
      isPinching: false,
      pinchStrength: 0,
      hasActivePinch: false,
      landmarks: null,
      nearCameraEdge: false,
      rawAnchor: undefined,
    };
  }

  public processLandmarks(
    landmarks: HandLandmark3D[],
    nowMs: number,
    settings: ControllerSettings,
    mirrored: boolean
  ): ControllerFrameState {
    const wrist = landmarks[0];
    const middleMcp = landmarks[9];
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];

    const handSize = Math.max(0.08, Math.hypot(middleMcp.x - wrist.x, middleMcp.y - wrist.y));
    const rawThumbIndexDist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);
    const normalizedDistance = rawThumbIndexDist / handSize;

    const anchor = extractErgonomicAnchor(landmarks, mirrored);
    this.lastRawAnchor = anchor;

    const zone = computeActiveZone(settings);
    const mapped = mapAnchorToScreen(anchor, zone);

    const dtSec = this.lastFramePerfMs > 0 ? (nowMs - this.lastFramePerfMs) / 1000 : 1 / 30;
    this.lastFramePerfMs = nowMs;

    if (!this.hasHadDetection) {
      this.filter.reset(mapped.x, mapped.y);
    }
    this.hasHadDetection = true;
    this.lastDetectedPerfMs = nowMs;

    const smoothed = this.filter.filter(mapped.x, mapped.y, dtSec, settings.reachGain);

    const pinchBase = 0.4 * settings.pinchSensitivity;
    const releaseBase = 0.54 * settings.pinchSensitivity;

    let isPinching = this.lastPinchState;
    if (this.lastPinchState) {
      if (normalizedDistance > releaseBase) {
        isPinching = false;
      }
    } else if (normalizedDistance < pinchBase) {
      isPinching = true;
    }

    const hasActivePinch = !this.lastPinchState && isPinching;
    this.lastPinchState = isPinching;

    const pinchStrength = clamp(
      (releaseBase - normalizedDistance) / Math.max(0.05, releaseBase - pinchBase * 0.7),
      0,
      1
    );

    this.state = {
      isDetected: true,
      cursor: mapped,
      smoothedCursor: smoothed,
      isPinching,
      pinchDistance: normalizedDistance,
      pinchThreshold: pinchBase,
      pinchStrength,
      hasActivePinch,
      landmarks,
      handSize,
      source: 'webcam',
      nearCameraEdge: isNearCameraBorder(anchor),
      rawAnchor: anchor,
    };

    return this.getState();
  }

  public processLostFrame(nowMs: number): ControllerFrameState {
    if (this.hasHadDetection && nowMs - this.lastDetectedPerfMs <= HAND_LOSS_GRACE_MS) {
      this.state = {
        ...this.state,
        isDetected: true,
        hasActivePinch: false,
        landmarks: null,
        nearCameraEdge: false,
      };
      return this.getState();
    }

    this.reset();
    return this.getState();
  }

  public updateFromMouse(normalizedX: number, normalizedY: number, isMouseDown: boolean): ControllerFrameState {
    const prevPinch = this.lastPinchState;
    this.lastPinchState = isMouseDown;
    const hasActivePinch = !prevPinch && isMouseDown;

    this.filter.reset(normalizedX, normalizedY);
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
      nearCameraEdge: false,
    };

    return this.getState();
  }
}
