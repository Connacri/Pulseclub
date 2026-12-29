import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampPan,
  clampZoom,
  computeBaseScale,
  defaultPresetForShape,
  getAspectPresetDimensions,
  getEffectiveDimensions,
  normalizeRotationDeg,
} from './imageCrop';

test('normalizeRotationDeg normalizes positive and negative angles', () => {
  assert.equal(normalizeRotationDeg(0), 0);
  assert.equal(normalizeRotationDeg(90), 90);
  assert.equal(normalizeRotationDeg(-90), 270);
  assert.equal(normalizeRotationDeg(450), 90);
  assert.equal(normalizeRotationDeg(180), 180);
});

test('getEffectiveDimensions swaps width and height at 90 and 270 degrees', () => {
  assert.deepEqual(getEffectiveDimensions(1600, 900, 0), { width: 1600, height: 900 });
  assert.deepEqual(getEffectiveDimensions(1600, 900, 90), { width: 900, height: 1600 });
  assert.deepEqual(getEffectiveDimensions(1600, 900, 270), { width: 900, height: 1600 });
});

test('computeBaseScale guarantees cover-fit across aspect ratios', () => {
  const scale = computeBaseScale(2000, 1000, 300, 300, 0);
  assert.equal(scale, 0.3); // height limits cover-fit
  const rotScale = computeBaseScale(2000, 1000, 300, 300, 90);
  assert.equal(rotScale, 0.3);
});

test('clampPan prevents revealing blank borders at zoom 1 and allows panning when zoomed', () => {
  // Square image in square frame at zoom 1 => no pan room
  assert.deepEqual(clampPan({ x: 80, y: -50 }, 1000, 1000, 300, 300, 1, 0), { x: 0, y: 0 });
  // Square image in square frame at zoom 2 => 150px max pan on each axis
  assert.deepEqual(clampPan({ x: 200, y: -200 }, 1000, 1000, 300, 300, 2, 0), { x: 150, y: -150 });
  // Landscape 2:1 image in square frame at zoom 1 => horizontal pan allowed (150px), vertical locked
  assert.deepEqual(clampPan({ x: 200, y: 80 }, 2000, 1000, 300, 300, 1, 0), { x: 150, y: 0 });
});

test('clampZoom bounds zoom safely between 1 and 4', () => {
  assert.equal(clampZoom(0.2), 1);
  assert.equal(clampZoom(2.5), 2.5);
  assert.equal(clampZoom(99), 4);
  assert.equal(clampZoom(Number.NaN), 1);
});

test('getAspectPresetDimensions and defaultPresetForShape behave accurately', () => {
  const sq = getAspectPresetDimensions('1:1', 1000, 500, 0, 320);
  assert.equal(sq.width, 320);
  assert.equal(sq.height, 320);
  assert.equal(sq.outputW, 720);
  assert.equal(sq.outputH, 720);

  const wide = getAspectPresetDimensions('16:9', 1000, 1000, 0, 320);
  assert.equal(wide.width, 320);
  assert.equal(wide.height, 180);

  assert.equal(defaultPresetForShape('circle'), '1:1');
  assert.equal(defaultPresetForShape('square'), '1:1');
  assert.equal(defaultPresetForShape('landscape'), '16:9');
});
