import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDisciplineSelection,
  canCreateCustomDiscipline,
  filterDisciplineSuggestions,
  formatDisciplinesSummary,
  mergeUniqueDisciplineLabels,
  normalizeDisciplineKey,
  parseDisciplinesValue,
  removeDisciplineSelection,
} from './disciplineSuggestions';

test('normalizeDisciplineKey strips accents, case, and extra spaces', () => {
  assert.equal(normalizeDisciplineKey('  Boxe &   MMA  '), 'boxe & mma');
  assert.equal(normalizeDisciplineKey('Haltérophilie'), 'halterophilie');
  assert.equal(normalizeDisciplineKey('Karaté'), 'karate');
});

test('filterDisciplineSuggestions ranks prefix matches first and hides selected items', () => {
  const catalog = ['CrossFit', 'Athlétisme', 'Pilates', 'Padel'];
  const matches = filterDisciplineSuggestions('pa', catalog, []);
  assert.equal(matches[0], 'Padel');
  const filteredOut = filterDisciplineSuggestions('pa', catalog, ['Padel']);
  assert.equal(filteredOut.includes('Padel'), false);
});

test('filterDisciplineSuggestions returns defaults even when catalog is empty', () => {
  const matches = filterDisciplineSuggestions('esc', [], []);
  assert.ok(matches.includes('Escalade'));
});

test('canCreateCustomDiscipline detects brand-new vs existing disciplines', () => {
  const catalog = ['Padel', 'CrossFit'];
  assert.equal(canCreateCustomDiscipline('padel', catalog), false);
  assert.equal(canCreateCustomDiscipline('Parkour', catalog), true);
  assert.equal(canCreateCustomDiscipline('a', catalog), false);
  assert.equal(canCreateCustomDiscipline('Parkour', catalog, ['parkour']), false);
});

test('addDisciplineSelection canonicalizes existing entries and adds custom ones', () => {
  const catalog = ['CrossFit', 'Yoga & Pilates'];
  const r1 = addDisciplineSelection([], 'crossfit', catalog);
  assert.deepEqual(r1.next, ['CrossFit']);
  assert.equal(r1.added, 'CrossFit');
  assert.equal(r1.isNew, false);

  const r2 = addDisciplineSelection(r1.next, 'Escalade Indoor', catalog);
  assert.deepEqual(r2.next, ['CrossFit', 'Escalade Indoor']);
  assert.equal(r2.isNew, true);

  const r3 = addDisciplineSelection(r2.next, 'escalade indoor', catalog);
  assert.deepEqual(r3.next, ['CrossFit', 'Escalade Indoor']);
  assert.equal(r3.added, null);
});

test('addDisciplineSelection enforces max selection cap', () => {
  const res = addDisciplineSelection(['A', 'B'], 'C', [], 2);
  assert.equal(res.limitReached, true);
  assert.deepEqual(res.next, ['A', 'B']);
});

test('removeDisciplineSelection removes accent/case-insensitively', () => {
  const next = removeDisciplineSelection(['Karaté', 'Padel'], 'karate');
  assert.deepEqual(next, ['Padel']);
});

test('parseDisciplinesValue and formatDisciplinesSummary round-trip cleanly', () => {
  const parsed = parseDisciplinesValue('Padel, CrossFit; Padel');
  assert.deepEqual(parsed, ['Padel', 'CrossFit']);
  assert.equal(formatDisciplinesSummary(parsed), 'Padel, CrossFit');
  assert.equal(formatDisciplinesSummary([]), undefined);
  assert.deepEqual(mergeUniqueDisciplineLabels(['Padel'], ['padel', 'Judo']), ['Padel', 'Judo']);
});
