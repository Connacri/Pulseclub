import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  LOCAL_CATALOG_DISCIPLINE_LABELS,
  mergeDisciplineCatalogWithLocalFallback,
  pickCompactVisibleDisciplines,
} from './disciplineCatalogSource';

describe('disciplineCatalogSource — Firestore + local 530-activity fallback', () => {
  it('exposes all 530 local catalog activity labels when Firestore is empty', () => {
    const merged = mergeDisciplineCatalogWithLocalFallback({});
    assert.equal(LOCAL_CATALOG_DISCIPLINE_LABELS.length, 530);
    assert.equal(merged.length, 530);
    assert.ok(merged.includes('Football'));
    assert.ok(merged.includes('Raï'));
    assert.ok(merged.includes('Robotique'));
    assert.ok(merged.includes('Aïssaoua'));
    assert.ok(merged.includes('Bénévolat associatif'));
  });

  it('prefers Firestore order/labels, deduplicates accent-insensitively, and excludes disabled items', () => {
    const merged = mergeDisciplineCatalogWithLocalFallback({
      cloudActive: ['Padel', 'Karate', 'Discipline Unique Cloud'],
      cloudDisabled: ['Football'],
      custom: ['Parkour Urbain', 'padel'],
    });
    assert.equal(merged[0], 'Padel');
    assert.equal(merged[1], 'Karate');
    assert.equal(merged[2], 'Discipline Unique Cloud');
    assert.ok(merged.includes('Parkour Urbain'));
    assert.ok(!merged.some((d) => d.toLowerCase() === 'karaté'));
    assert.ok(!merged.includes('Football'));
    assert.equal(merged.filter((d) => d.toLowerCase() === 'padel').length, 1);
  });

  it('keeps quick-pick grids compact even with a 530-item catalog while always keeping selected items', () => {
    const selected = ['Karakou', 'Tapis berbère'];
    const visible = pickCompactVisibleDisciplines({
      catalog: LOCAL_CATALOG_DISCIPLINE_LABELS,
      selected,
      maxUnselected: 12,
    });
    assert.equal(visible.length, 14);
    assert.equal(visible[0], 'Karakou');
    assert.equal(visible[1], 'Tapis berbère');
    assert.ok(visible.includes('CrossFit'));
    assert.ok(visible.includes('Padel'));
  });
});
