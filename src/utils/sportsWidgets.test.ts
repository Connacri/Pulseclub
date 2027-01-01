import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRadarGeometry,
  clampPercent,
  computeDaysUntil,
  formatBroadcastClock,
  getDisciplineEquipment,
} from './sportsWidgets.ts';

test('buildRadarGeometry produces exact polygon vertex count and clamped values', () => {
  const geo = buildRadarGeometry([
    { label: 'Assiduité', value: 120 },
    { label: 'Intensité', value: -10 },
    { label: 'Régularité', value: 75 },
    { label: 'Cardio', value: 60 },
    { label: 'Force', value: 85 },
  ]);
  assert.equal(geo.points.length, 5);
  assert.equal(geo.gridRings.length, 3);
  assert.equal(geo.points[0].value, 100);
  assert.equal(geo.points[1].value, 0);
  assert.equal(clampPercent(Number.NaN), 0);
});

test('formatBroadcastClock formats minutes and zero-padded seconds', () => {
  assert.deepEqual(formatBroadcastClock(63 * 60 + 18), { minutes: "63'", seconds: '18"' });
  assert.deepEqual(formatBroadcastClock(5), { minutes: "0'", seconds: '05"' });
  assert.deepEqual(formatBroadcastClock(-10), { minutes: "0'", seconds: '00"' });
});

test('computeDaysUntil computes whole days remaining safely', () => {
  const now = new Date('2026-12-01T12:00:00Z');
  assert.equal(computeDaysUntil('2026-12-11', now), 11);
  assert.equal(computeDaysUntil('2026-11-01', now), 0);
  assert.equal(computeDaysUntil(undefined, now), 0);
});

test('getDisciplineEquipment returns discipline-specific gear', () => {
  assert.equal(getDisciplineEquipment('Padel')[0].label, 'Raquette');
  assert.equal(getDisciplineEquipment('Natation')[0].label, 'Lunettes');
  assert.equal(getDisciplineEquipment('Boxe & MMA')[0].label, 'Gants');
  assert.equal(getDisciplineEquipment('Football en salle')[0].label, 'Ballon');
});
