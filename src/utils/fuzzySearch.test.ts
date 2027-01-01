import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createFuzzySearchEngine,
  fuzzyFilterByFields,
  normalizeSearchText,
} from './fuzzySearch.ts';

interface SampleDoc {
  id: string;
  title: string;
  subtitle: string;
  group: string;
}

const SAMPLE_DOCS: SampleDoc[] = [
  {
    id: '1',
    title: 'Club Aïn El Turk Fitness',
    subtitle: 'Musculation · Cardio · Oran',
    group: 'Clubs',
  },
  {
    id: '2',
    title: 'Padel Arena Oran',
    subtitle: 'Terrains panoramiques · Tournois',
    group: 'Clubs',
  },
  {
    id: '3',
    title: 'Séance Cross-Training Matinale',
    subtitle: 'Coach Karim · PC-2048',
    group: 'Séances',
  },
  {
    id: '4',
    title: 'Pack Adhésion Trimestrielle',
    subtitle: 'Accès illimité salle & cours',
    group: 'Catalogue',
  },
];

test('normalizeSearchText removes French diacritics and punctuation', () => {
  assert.equal(normalizeSearchText('Aïn El-Turk, Oran!'), 'ain el turk oran!');
  assert.equal(normalizeSearchText('Séance d’été'), 'seance d ete');
  assert.equal(normalizeSearchText('  Adhésion_VIP  '), 'adhesion vip');
});

test('matches accent-insensitively and by prefix', () => {
  const engine = createFuzzySearchEngine(SAMPLE_DOCS, {
    fields: ['title', 'subtitle', 'group'],
    boost: { title: 3, subtitle: 1.5, group: 1 },
  });

  const ainHits = engine.search('ain turk');
  assert.equal(ainHits[0]?.id, '1');

  const seanceHits = engine.search('seanc');
  assert.equal(seanceHits[0]?.id, '3');

  const adhesionHits = engine.search('adhesion');
  assert.equal(adhesionHits[0]?.id, '4');
});

test('tolerates realistic typos (fuzzy search)', () => {
  const engine = createFuzzySearchEngine(SAMPLE_DOCS, {
    fields: ['title', 'subtitle', 'group'],
    boost: { title: 3 },
  });

  const typoHits = engine.search('musculaton');
  assert.equal(typoHits[0]?.id, '1');

  const padelTypo = engine.search('padle');
  assert.equal(padelTypo[0]?.id, '2');
});

test('matches substring codes like member codes and ranks title matches higher', () => {
  const engine = createFuzzySearchEngine(SAMPLE_DOCS, {
    fields: ['title', 'subtitle', 'group'],
    boost: { title: 4, subtitle: 1 },
  });

  const codeHits = engine.search('2048');
  assert.equal(codeHits[0]?.id, '3');
});

test('fuzzyFilterByFields returns all items on empty query and deduplicates via AND->OR fallback', () => {
  const all = fuzzyFilterByFields(SAMPLE_DOCS, '   ', (d) => ({
    title: d.title,
    subtitle: d.subtitle,
  }));
  assert.equal(all.length, SAMPLE_DOCS.length);

  const partialMulti = fuzzyFilterByFields(SAMPLE_DOCS, 'padel impossibleword', (d) => ({
    title: d.title,
    subtitle: d.subtitle,
  }));
  assert.equal(partialMulti[0]?.id, '2');
});
