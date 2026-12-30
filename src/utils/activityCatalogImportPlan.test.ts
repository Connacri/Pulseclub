import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVITY_CATEGORIES_V1,
  ACTIVITY_CATALOG_SOURCE,
  ACTIVITY_CATALOG_TOTAL_DOCS,
  ACTIVITY_CATALOG_VERSION,
  ACTIVITY_ITEMS_V1,
  ACTIVITY_SUBCATEGORIES_V1,
} from '../data/activityCatalogV1';
import {
  FIRESTORE_BATCH_LIMIT,
  chunkForFirestoreBatch,
  planActivityCatalogImport,
} from './activityCatalogImportPlan';

describe('PulseClub activity catalog v1.1.0 & idempotent import plan', () => {
  it('contains exact counts from LISTE_COMPLETE_ACTIVITES markdown (5 / 30 / 530)', () => {
    assert.equal(ACTIVITY_CATEGORIES_V1.length, 5);
    assert.equal(ACTIVITY_SUBCATEGORIES_V1.length, 30);
    assert.equal(ACTIVITY_ITEMS_V1.length, 530);
    assert.equal(ACTIVITY_CATALOG_TOTAL_DOCS, 565);
  });

  it('has valid unique Firestore slugs, clean translations, and valid parent references', () => {
    const slugRegex = /^[a-z0-9-]+$/;
    const catIds = new Set<string>();
    for (const c of ACTIVITY_CATEGORIES_V1) {
      assert.match(c.id, slugRegex);
      assert.ok(!catIds.has(c.id), `Duplicate category id: ${c.id}`);
      catIds.add(c.id);
      assert.ok(c.fr && c.en && c.ar);
    }

    const subIds = new Set<string>();
    for (const s of ACTIVITY_SUBCATEGORIES_V1) {
      assert.match(s.id, slugRegex);
      assert.ok(!subIds.has(s.id), `Duplicate subcategory id: ${s.id}`);
      assert.ok(catIds.has(s.categoryId), `Unknown categoryId ${s.categoryId} for ${s.id}`);
      subIds.add(s.id);
      assert.ok(s.fr && s.en && s.ar);
    }

    const actIds = new Set<string>();
    for (const a of ACTIVITY_ITEMS_V1) {
      assert.match(a.id, slugRegex);
      assert.ok(!actIds.has(a.id), `Duplicate activity id: ${a.id}`);
      assert.ok(catIds.has(a.categoryId), `Unknown categoryId ${a.categoryId} for ${a.id}`);
      assert.ok(subIds.has(a.subcategoryId), `Unknown subcategoryId ${a.subcategoryId} for ${a.id}`);
      actIds.add(a.id);
      assert.ok(a.fr && a.en && a.ar);
      assert.ok(!/[a-zA-Z]/.test(a.ar), `Unexpected Latin leak in Arabic label for ${a.id}: ${a.ar}`);
    }
  });

  it('is 100% idempotent when re-run after a complete import', () => {
    const first = planActivityCatalogImport({
      categories: ACTIVITY_CATEGORIES_V1,
      subcategories: ACTIVITY_SUBCATEGORIES_V1,
      activities: ACTIVITY_ITEMS_V1,
      existing: { categories: [], subcategories: [], activities: [] },
      catalogVersion: ACTIVITY_CATALOG_VERSION,
      source: ACTIVITY_CATALOG_SOURCE,
    });

    assert.equal(first.categoriesToCreate.length, 5);
    assert.equal(first.subcategoriesToCreate.length, 30);
    assert.equal(first.activitiesToCreate.length, 530);
    assert.equal(first.totalToCreate, 565);
    assert.equal(first.totalSkipped, 0);

    const second = planActivityCatalogImport({
      categories: ACTIVITY_CATEGORIES_V1,
      subcategories: ACTIVITY_SUBCATEGORIES_V1,
      activities: ACTIVITY_ITEMS_V1,
      existing: {
        categories: first.categoriesToCreate.map((d) => ({
          id: d.docId,
          slug: d.payload.slug,
          label: d.payload.label,
          nameFr: d.payload.name.fr,
        })),
        subcategories: first.subcategoriesToCreate.map((d) => ({
          id: d.docId,
          slug: d.payload.slug,
          label: d.payload.label,
          nameFr: d.payload.name.fr,
        })),
        activities: first.activitiesToCreate.map((d) => ({
          id: d.docId,
          slug: d.payload.slug,
          label: d.payload.label,
          nameFr: d.payload.name.fr,
        })),
      },
      catalogVersion: ACTIVITY_CATALOG_VERSION,
      source: ACTIVITY_CATALOG_SOURCE,
    });

    assert.equal(second.totalToCreate, 0);
    assert.equal(second.skippedCategories, 5);
    assert.equal(second.skippedSubcategories, 30);
    assert.equal(second.skippedActivities, 530);
    assert.equal(second.totalSkipped, 565);
  });

  it('skips legacy duplicates by both ID and accent/case-insensitive French label', () => {
    const plan = planActivityCatalogImport({
      categories: ACTIVITY_CATEGORIES_V1,
      subcategories: ACTIVITY_SUBCATEGORIES_V1,
      activities: ACTIVITY_ITEMS_V1,
      existing: {
        categories: [],
        subcategories: [],
        activities: [
          { id: 'natation', label: 'Natation' }, // matches swimming by label
          { id: 'padel', label: 'Padel' }, // matches padel by id + label
          { id: 'custom-karate', label: 'karate' }, // matches karate by accent-insensitive label
        ],
      },
      catalogVersion: ACTIVITY_CATALOG_VERSION,
      source: ACTIVITY_CATALOG_SOURCE,
    });

    assert.equal(plan.skippedActivities, 3);
    assert.equal(plan.activitiesToCreate.length, 527);
    assert.ok(!plan.activitiesToCreate.some((d) => d.docId === 'swimming'));
    assert.ok(!plan.activitiesToCreate.some((d) => d.docId === 'padel'));
    assert.ok(!plan.activitiesToCreate.some((d) => d.docId === 'karate'));
  });

  it('chunks 565 writes strictly under Firestore batch limits', () => {
    const fakeItems = Array.from({ length: 565 }, (_, i) => i);
    const chunks = chunkForFirestoreBatch(fakeItems, FIRESTORE_BATCH_LIMIT);
    assert.equal(chunks.length, 2);
    assert.equal(chunks[0].length, 400);
    assert.equal(chunks[1].length, 165);
  });
});
