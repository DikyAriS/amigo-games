import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CONTROLLER_SETTINGS,
  HAND_LOSS_GRACE_MS,
  HandTrackingPipeline,
  OneEuroFilter2D,
  areHandsNearCameraBorder,
  computeActiveZone,
  extractErgonomicAnchor,
  isNearCameraBorder,
  loadControllerSettings,
  mapAnchorToScreen,
  sanitizeControllerSettings,
} from '../shared/controllerCore.ts';

test('DEFAULT_CONTROLLER_SETTINGS provides ergonomic inner active zone with wrist clearance', () => {
  const zone = computeActiveZone(DEFAULT_CONTROLLER_SETTINGS);
  assert.ok(zone.minX > 0.2, `Expected left margin > 0.2, got ${zone.minX}`);
  assert.ok(zone.maxX < 0.8, `Expected right margin < 0.8, got ${zone.maxX}`);
  assert.ok(zone.minY > 0.15, `Expected top margin > 0.15, got ${zone.minY}`);
  assert.ok(zone.maxY < 0.78, `Expected bottom wrist clearance (maxY < 0.78), got ${zone.maxY}`);
});

test('sanitizeControllerSettings clamps invalid, NaN, and boundary values cleanly', () => {
  const sanitized = sanitizeControllerSettings({
    reachGain: 99,
    centerX: 0.02,
    centerY: Number.NaN,
    pinchSensitivity: 0.1,
  });

  assert.equal(sanitized.reachGain, 2.4);
  assert.equal(sanitized.pinchSensitivity, 0.6);
  const zone = computeActiveZone(sanitized);
  assert.ok(zone.minX >= 0 && zone.maxX <= 1);
  assert.ok(zone.minY >= 0 && zone.maxY <= 1);
  assert.ok(Math.abs(zone.minX) < 1e-9);
});

test('reachGain = 1.0 maps full [0..1] camera frame cleanly regardless of center offset', () => {
  const settings = sanitizeControllerSettings({ reachGain: 1.0, centerX: 0.2, centerY: 0.8 });
  const zone = computeActiveZone(settings);
  assert.equal(zone.minX, 0);
  assert.equal(zone.maxX, 1);
  assert.equal(zone.minY, 0);
  assert.equal(zone.maxY, 1);
});

test('mapAnchorToScreen reaches all screen corners well inside camera frame', () => {
  const zone = computeActiveZone(DEFAULT_CONTROLLER_SETTINGS);
  const topLeft = mapAnchorToScreen({ x: zone.minX, y: zone.minY }, zone);
  const bottomRight = mapAnchorToScreen({ x: zone.maxX, y: zone.maxY }, zone);
  const center = mapAnchorToScreen({ x: zone.centerX, y: zone.centerY }, zone);

  assert.ok(Math.abs(topLeft.x - 0) < 1e-6);
  assert.ok(Math.abs(topLeft.y - 0) < 1e-6);
  assert.ok(Math.abs(bottomRight.x - 1) < 1e-6);
  assert.ok(Math.abs(bottomRight.y - 1) < 1e-6);
  assert.ok(Math.abs(center.x - 0.5) < 1e-6);
  assert.ok(Math.abs(center.y - 0.5) < 1e-6);

  // Overshooting outside active zone clamps strictly to [0, 1]
  const clamped = mapAnchorToScreen({ x: 0.05, y: 0.99 }, zone);
  assert.equal(clamped.x, 0);
  assert.equal(clamped.y, 1);
});

test('extractErgonomicAnchor blends indexTip and indexMcp and mirrors horizontally', () => {
  const landmarks = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5 }));
  landmarks[5] = { x: 0.3, y: 0.6 };
  landmarks[8] = { x: 0.2, y: 0.4 };

  const mirrored = extractErgonomicAnchor(landmarks, true);
  const unmirrored = extractErgonomicAnchor(landmarks, false);

  const expectedRawX = 0.2 * 0.78 + 0.3 * 0.22;
  const expectedRawY = 0.4 * 0.78 + 0.6 * 0.22;

  assert.ok(Math.abs(unmirrored.x - expectedRawX) < 1e-6);
  assert.ok(Math.abs(mirrored.x - (1 - expectedRawX)) < 1e-6);
  assert.ok(Math.abs(mirrored.y - expectedRawY) < 1e-6);
});

test('isNearCameraBorder triggers only near physical camera boundaries', () => {
  assert.equal(isNearCameraBorder({ x: 0.5, y: 0.5 }), false);
  assert.equal(isNearCameraBorder({ x: 0.22, y: 0.75 }), false);
  assert.equal(isNearCameraBorder({ x: 0.04, y: 0.5 }), true);
  assert.equal(isNearCameraBorder({ x: 0.95, y: 0.5 }), true);
  assert.equal(isNearCameraBorder({ x: 0.5, y: 0.93 }), true);
});

test('areHandsNearCameraBorder detects any fingertip or wrist near camera frame boundaries', () => {
  const centeredHand = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5 }));
  const edgeHand = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5 }));
  edgeHand[20] = { x: 0.97, y: 0.5 };

  assert.equal(areHandsNearCameraBorder([centeredHand]), false);
  assert.equal(areHandsNearCameraBorder([centeredHand, edgeHand]), true);
});

test('OneEuroFilter2D dampens stationary jitter while responding swiftly to fast motion and resetting cleanly', () => {
  const filter = new OneEuroFilter2D();
  filter.reset(0.5, 0.5);

  // Small stationary tremor (+0.01) should be significantly attenuated
  const steadyStep = filter.filter(0.51, 0.5, 1 / 30, 1.75);
  assert.ok(steadyStep.x < 0.504, `Expected tremor damping (<0.504), got ${steadyStep.x}`);

  // Fast sweep (+0.25 over 1 frame) should adaptively raise cutoff and track closely
  const fastStep = filter.filter(0.76, 0.5, 1 / 30, 1.75);
  assert.ok(fastStep.x > 0.67, `Expected fast tracking (>0.67), got ${fastStep.x}`);

  // Resetting to a new hand re-entry point jumps cleanly with zero lag
  filter.reset(0.2, 0.3);
  const reEntry = filter.filter(0.2, 0.3, 1 / 30, 1.75);
  assert.equal(reEntry.x, 0.2);
  assert.equal(reEntry.y, 0.3);
});

test('loadControllerSettings returns safe defaults in non-browser Node environment', () => {
  const loaded = loadControllerSettings();
  assert.deepEqual(loaded, DEFAULT_CONTROLLER_SETTINGS);
});

function makeSyntheticHand(tipX: number, tipY: number, thumbDist: number) {
  const lm = Array.from({ length: 21 }, () => ({ x: tipX, y: tipY + 0.12, z: 0 }));
  lm[0] = { x: tipX, y: tipY + 0.25, z: 0 }; // wrist
  lm[9] = { x: tipX, y: tipY + 0.05, z: 0 }; // middleMcp -> handSize = 0.20
  lm[5] = { x: tipX, y: tipY, z: 0 }; // indexMcp
  lm[8] = { x: tipX, y: tipY, z: 0 }; // indexTip
  lm[4] = { x: tipX + thumbDist, y: tipY, z: 0 }; // thumbTip
  return lm;
}

test('HandTrackingPipeline preserves drag across brief fast-motion frame drops and releases after grace window', () => {
  const pipeline = new HandTrackingPipeline();

  // Frame 1: hand centered and pinching
  const s1 = pipeline.processLandmarks(makeSyntheticHand(0.5, 0.46, 0.04), 1000, DEFAULT_CONTROLLER_SETTINGS, true);
  assert.equal(s1.isDetected, true);
  assert.equal(s1.isPinching, true);
  assert.equal(s1.hasActivePinch, true);

  // Frame 2 (within grace window): landmarks briefly dropped during rapid sweep
  const s2 = pipeline.processLostFrame(1000 + HAND_LOSS_GRACE_MS - 30);
  assert.equal(s2.isDetected, true, 'Brief frame drop should keep tracking active');
  assert.equal(s2.isPinching, true, 'Pinch drag should stay held during brief motion blur');
  assert.equal(s2.hasActivePinch, false, 'Grace frame must not re-fire click edge');

  // Frame 3: hand truly left camera (> grace window)
  const s3 = pipeline.processLostFrame(1000 + HAND_LOSS_GRACE_MS + 40);
  assert.equal(s3.isDetected, false);
  assert.equal(s3.isPinching, false);
});

test('HandTrackingPipeline applies pinch hysteresis and center-calibrated active zone', () => {
  const pipeline = new HandTrackingPipeline();
  const customSettings = sanitizeControllerSettings({
    reachGain: 2.0,
    centerX: 0.35,
    centerY: 0.4,
    pinchSensitivity: 1.0,
  });

  // Mirrored raw x=0.65 -> anchor x = 0.35 (matches calibrated center!)
  const centered = pipeline.processLandmarks(makeSyntheticHand(0.65, 0.4, 0.05), 1000, customSettings, true);
  assert.ok(Math.abs(centered.cursor.x - 0.5) < 1e-6);
  assert.ok(Math.abs(centered.cursor.y - 0.5) < 1e-6);
  assert.equal(centered.isPinching, true); // 0.05 / 0.20 = 0.25 < 0.40

  // Slightly opening to normalized 0.46 stays pinching due to hysteresis (< 0.54)
  const held = pipeline.processLandmarks(makeSyntheticHand(0.65, 0.4, 0.092), 1033, customSettings, true);
  assert.equal(held.isPinching, true);

  // Opening past 0.54 releases cleanly
  const released = pipeline.processLandmarks(makeSyntheticHand(0.65, 0.4, 0.12), 1066, customSettings, true);
  assert.equal(released.isPinching, false);
});
