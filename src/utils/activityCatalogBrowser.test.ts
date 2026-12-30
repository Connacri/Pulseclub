import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVITY_CATEGORIES_V1,
  ACTIVITY_ITEMS_V1,
  ACTIVITY_SUBCATEGORIES_V1,
} from '../data/activityCatalogV1';
import { filterAndGroupCatalog } from './activityCatalogBrowser';

describe('activityCatalogBrowser — filter & group full catalog', () => {
  it('returns all 5 categories, 28 subcategories, and 422 activities unfiltered', () => {
    const res = filterAndGroupCatalog({
      categories: ACTIVITY_CATEGORIES_V1,
      subcategories: ACTIVITY_SUBCATEGORIES_V1,
      activities: ACTIVITY_ITEMS_V1,
    });
    assert.equal(res.groups.length, 5);
    const totalSubs = res.groups.reduce((acc, g) => acc + g.subcategories.length, 0);
    assert.equal(totalSubs, 28);
    assert.equal(res.totalMatched, 422);
    assert.equal(res.categoryCounts.all, 422);
  });

  it('searches across French (accent-insensitive), English, Arabic, and slug ID', () => {
    const fr = filterAndGroupCatalog({
      categories: ACTIVITY_CATEGORIES_V1,
      subcategories: ACTIVITY_SUBCATEGORIES_V1,
      activities: ACTIVITY_ITEMS_V1,
      search: 'karate',
    });
    assert.ok(fr.totalMatched >= 1);
    assert.ok(fr.groups.some((g) => g.subcategories.some((s) => s.activities.some((a) => a.id === 'karate'))));

    const ar = filterAndGroupCatalog({
      categories: ACTIVITY_CATEGORIES_V1,
      subcategories: ACTIVITY_SUBCATEGORIES_V1,
      activities: ACTIVITY_ITEMS_V1,
      search: 'كرة القدم',
    });
    assert.ok(ar.totalMatched >= 1);
    assert.ok(ar.groups.some((g) => g.subcategories.some((s) => s.activities.some((a) => a.id === 'football'))));

    const slug = filterAndGroupCatalog({
      categories: ACTIVITY_CATEGORIES_V1,
      subcategories: ACTIVITY_SUBCATEGORIES_V1,
      activities: ACTIVITY_ITEMS_V1,
      search: 'karakou-making',
    });
    assert.equal(slug.totalMatched, 1);
    assert.equal(slug.groups[0].subcategories[0].activities[0].id, 'karakou-making');
  });

  it('filters by sync status using both ID and normalized French label', () => {
    const existingIds = new Set(['football', 'natation']); // natation matches swimming by FR label
    const existingFrLabels = new Set(['natation', 'padel']);

    const synced = filterAndGroupCatalog({
      categories: ACTIVITY_CATEGORIES_V1,
      subcategories: ACTIVITY_SUBCATEGORIES_V1,
      activities: ACTIVITY_ITEMS_V1,
      syncFilter: 'synced',
      existingIds,
      existingFrLabels,
    });
    assert.equal(synced.totalMatched, 3);
    assert.equal(synced.totalSynced, 3);
    assert.equal(synced.totalMissing, 0);

    const missing = filterAndGroupCatalog({
      categories: ACTIVITY_CATEGORIES_V1,
      subcategories: ACTIVITY_SUBCATEGORIES_V1,
      activities: ACTIVITY_ITEMS_V1,
      syncFilter: 'missing',
      existingIds,
      existingFrLabels,
    });
    assert.equal(missing.totalMatched, 419);
    assert.equal(missing.totalMissing, 419);
  });

  it('scopes subcategories to the selected category', () => {
    const res = filterAndGroupCatalog({
      categories: ACTIVITY_CATEGORIES_V1,
      subcategories: ACTIVITY_SUBCATEGORIES_V1,
      activities: ACTIVITY_ITEMS_V1,
      selectedCategoryId: 'arts',
    });
    assert.equal(res.groups.length, 1);
    assert.equal(res.groups[0].category.id, 'arts');
    assert.equal(res.availableSubcategories.length, 2);
  });
});
