import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findDisciplineSuggestions,
  mergeDisciplineCatalog,
  normalizeDisciplineKey,
  resolveCanonicalDiscipline,
} from './disciplineSuggestions';

test('normalizeDisciplineKey trims, collapses spaces, lowercases, and strips accents', () => {
  assert.equal(normalizeDisciplineKey('  Arts   martiaux  '), 'arts martiaux');
  assert.equal(normalizeDisciplineKey('Équitation'), 'equitation');
  assert.equal(normalizeDisciplineKey('Boxe & MMA'), 'boxe & mma');
});

test('mergeDisciplineCatalog keeps all entries without truncating and deduplicates case/accent-insensitively', () => {
  const starter = [
    'Musculation',
    'Fitness & Cardio',
    'CrossFit',
    'Natation',
    'Padel',
    'Tennis',
    'Boxe & MMA',
    'Yoga & Pilates',
    'Arts martiaux',
    'Basketball',
    'Football',
    'Volleyball',
    'Escalade',
    'Cyclisme',
  ];
  const custom = ['musculation', 'équitation', 'Calisthenics', 'Karaté'];
  const merged = mergeDisciplineCatalog([starter, custom]);

  // All 14 starter + 3 new unique disciplines must remain (no 14-item cap!)
  assert.equal(merged.length, 17);
  assert.ok(merged.includes('Calisthenics'));
  assert.ok(merged.includes('Karaté'));
  assert.ok(merged.includes('équitation'));
  // Original canonical casing preserved
  assert.equal(merged[0], 'Musculation');
  assert.equal(merged.filter((d) => normalizeDisciplineKey(d) === 'musculation').length, 1);
});

test('resolveCanonicalDiscipline reuses existing catalog casing when matching', () => {
  const catalog = ['Musculation', 'CrossFit', 'Équitation', 'Boxe & MMA'];
  assert.deepEqual(resolveCanonicalDiscipline('  crossfit ', catalog), {
    label: 'CrossFit',
    isExisting: true,
  });
  assert.deepEqual(resolveCanonicalDiscipline('equitation', catalog), {
    label: 'Équitation',
    isExisting: true,
  });
  assert.deepEqual(resolveCanonicalDiscipline('Padel Indoor', catalog), {
    label: 'Padel Indoor',
    isExisting: false,
  });
  assert.deepEqual(resolveCanonicalDiscipline('   ', catalog), {
    label: '',
    isExisting: false,
  });
});

test('findDisciplineSuggestions ranks exact & prefix matches first and flags selected items', () => {
  const catalog = ['Boxe anglaise', 'Boxe & MMA', 'Kickboxing', 'Basket-ball', 'Badminton'];
  const empty = findDisciplineSuggestions('', catalog);
  assert.deepEqual(empty, []);

  const boxMatches = findDisciplineSuggestions('boxe', catalog, ['Boxe & MMA']);
  assert.deepEqual(boxMatches.map((m) => m.label), ['Boxe & MMA', 'Boxe anglaise']);
  assert.equal(boxMatches[0].alreadySelected, true);
  assert.equal(boxMatches[1].alreadySelected, false);

  const partialMatches = findDisciplineSuggestions('box', catalog, ['Boxe & MMA']);
  assert.deepEqual(partialMatches.map((m) => m.label), ['Boxe & MMA', 'Boxe anglaise', 'Kickboxing']);

  const accentMatches = findDisciplineSuggestions('equi', ['Équitation', 'Aviron']);
  assert.deepEqual(accentMatches.map((m) => m.label), ['Équitation']);
});
