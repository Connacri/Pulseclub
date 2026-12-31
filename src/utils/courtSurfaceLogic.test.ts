import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCompetitorInitials,
  parseMatchBreakdown,
  resolveSurfaceKey,
} from './courtSurfaceLogic.ts';

test('resolveSurfaceKey maps every PulseClub discipline accurately', () => {
  assert.equal(resolveSurfaceKey('Padel'), 'padel');
  assert.equal(resolveSurfaceKey('Tennis'), 'tennis');
  assert.equal(resolveSurfaceKey('Football en salle'), 'football');
  assert.equal(resolveSurfaceKey('Futsal Five'), 'football');
  assert.equal(resolveSurfaceKey('Basket-ball'), 'basketball');
  assert.equal(resolveSurfaceKey('Natation'), 'swimming');
  assert.equal(resolveSurfaceKey('Boxe & MMA'), 'boxing');
  assert.equal(resolveSurfaceKey('CrossFit'), 'crossfit');
  assert.equal(resolveSurfaceKey('Musculation'), 'musculation');
  assert.equal(resolveSurfaceKey('Yoga & Pilates'), 'yoga');
  assert.equal(resolveSurfaceKey('Arts martiaux'), 'martial_arts');
  assert.equal(resolveSurfaceKey('Karaté'), 'martial_arts');
  assert.equal(resolveSurfaceKey('Fitness & Cardio'), 'fitness');
  assert.equal(resolveSurfaceKey('Danse & Zumba'), 'dance');
  assert.equal(resolveSurfaceKey(null), 'padel');
});

test('parseMatchBreakdown extracts multi-set scores without inventing data', () => {
  const cols = parseMatchBreakdown('6-4, 4-6, 7-5', 2, 1, 'S');
  assert.equal(cols.length, 3);
  assert.deepEqual(cols[0], { label: '1', a: '6', b: '4' });
  assert.deepEqual(cols[1], { label: '2', a: '4', b: '6' });
  assert.deepEqual(cols[2], { label: '3', a: '7', b: '5' });
});

test('parseMatchBreakdown falls back cleanly to Final column when no sets exist', () => {
  const cols = parseMatchBreakdown('', 21, 18, 'S');
  assert.deepEqual(cols, [{ label: 'Final', a: '21', b: '18' }]);
  const pending = parseMatchBreakdown(undefined, null, null, 'S');
  assert.deepEqual(pending, [{ label: 'Final', a: '–', b: '–' }]);
});

test('getCompetitorInitials handles single and multi-word names', () => {
  assert.equal(getCompetitorInitials('Yacine Benali'), 'YB');
  assert.equal(getCompetitorInitials('Oran'), 'OR');
  assert.equal(getCompetitorInitials(''), '?');
});
