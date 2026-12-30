import type {
  ActivityCategorySeed,
  ActivitySeed,
  ActivitySubcategorySeed,
} from '../data/activityCatalogV1';
import { normalizeDisciplineKey } from './disciplineSuggestions';

export type CatalogSyncFilter = 'all' | 'synced' | 'missing';

export interface ActivityWithSyncStatus extends ActivitySeed {
  isSynced: boolean;
}

export interface GroupedSubcategory {
  subcategory: ActivitySubcategorySeed;
  activities: ActivityWithSyncStatus[];
}

export interface GroupedCategory {
  category: ActivityCategorySeed;
  subcategories: GroupedSubcategory[];
  totalActivities: number;
  syncedActivities: number;
}

export interface FilteredCatalogResult {
  groups: GroupedCategory[];
  totalMatched: number;
  totalSynced: number;
  totalMissing: number;
  categoryCounts: Record<string, number>;
  availableSubcategories: ActivitySubcategorySeed[];
}

function matchesSearch(
  queryKey: string,
  rawQuery: string,
  act: ActivitySeed,
  cat?: ActivityCategorySeed,
  sub?: ActivitySubcategorySeed
): boolean {
  if (!queryKey) return true;
  if (act.id.toLowerCase().includes(queryKey)) return true;
  if (normalizeDisciplineKey(act.fr).includes(queryKey)) return true;
  if (normalizeDisciplineKey(act.en).includes(queryKey)) return true;
  if (act.ar.toLowerCase().includes(rawQuery)) return true;
  if (cat && (normalizeDisciplineKey(cat.fr).includes(queryKey) || normalizeDisciplineKey(cat.en).includes(queryKey))) {
    return true;
  }
  if (sub && (normalizeDisciplineKey(sub.fr).includes(queryKey) || normalizeDisciplineKey(sub.en).includes(queryKey))) {
    return true;
  }
  return false;
}

/**
 * Checks whether a catalog activity is already present in Firestore using either
 * its stable slug ID or its normalized French label.
 */
export function isActivityInFirestoreSet(
  act: ActivitySeed,
  existingIds: ReadonlySet<string>,
  existingFrLabels: ReadonlySet<string>
): boolean {
  const idKey = act.id.trim().toLowerCase();
  const labelKey = normalizeDisciplineKey(act.fr);
  return existingIds.has(idKey) || (labelKey.length > 0 && existingFrLabels.has(labelKey));
}

/**
 * Pure filter + hierarchical grouping helper for the Founder Activity Catalog browser.
 */
export function filterAndGroupCatalog(params: {
  categories: ReadonlyArray<ActivityCategorySeed>;
  subcategories: ReadonlyArray<ActivitySubcategorySeed>;
  activities: ReadonlyArray<ActivitySeed>;
  search?: string;
  selectedCategoryId?: string;
  selectedSubcategoryId?: string;
  syncFilter?: CatalogSyncFilter;
  existingIds?: ReadonlySet<string>;
  existingFrLabels?: ReadonlySet<string>;
}): FilteredCatalogResult {
  const {
    categories,
    subcategories,
    activities,
    search = '',
    selectedCategoryId = 'all',
    selectedSubcategoryId = 'all',
    syncFilter = 'all',
    existingIds = new Set<string>(),
    existingFrLabels = new Set<string>(),
  } = params;

  const rawQuery = search.trim().toLowerCase();
  const queryKey = normalizeDisciplineKey(search);

  const categoryById = new Map<string, ActivityCategorySeed>();
  for (const c of categories) categoryById.set(c.id, c);

  const subcategoryById = new Map<string, ActivitySubcategorySeed>();
  for (const s of subcategories) subcategoryById.set(s.id, s);

  const availableSubcategories =
    selectedCategoryId === 'all'
      ? [...subcategories]
      : subcategories.filter((s) => s.categoryId === selectedCategoryId);

  const categoryCounts: Record<string, number> = { all: 0 };
  for (const c of categories) categoryCounts[c.id] = 0;

  let totalMatched = 0;
  let totalSynced = 0;
  let totalMissing = 0;

  const subBuckets = new Map<string, ActivityWithSyncStatus[]>();

  for (const act of activities) {
    const cat = categoryById.get(act.categoryId);
    const sub = subcategoryById.get(act.subcategoryId);
    const isSynced = isActivityInFirestoreSet(act, existingIds, existingFrLabels);

    if (syncFilter === 'synced' && !isSynced) continue;
    if (syncFilter === 'missing' && isSynced) continue;
    if (!matchesSearch(queryKey, rawQuery, act, cat, sub)) continue;

    categoryCounts.all += 1;
    categoryCounts[act.categoryId] = (categoryCounts[act.categoryId] || 0) + 1;

    if (selectedCategoryId !== 'all' && act.categoryId !== selectedCategoryId) continue;
    if (selectedSubcategoryId !== 'all' && act.subcategoryId !== selectedSubcategoryId) continue;

    totalMatched += 1;
    if (isSynced) totalSynced += 1;
    else totalMissing += 1;

    const list = subBuckets.get(act.subcategoryId) || [];
    list.push({ ...act, isSynced });
    subBuckets.set(act.subcategoryId, list);
  }

  const groups: GroupedCategory[] = [];
  for (const cat of categories) {
    if (selectedCategoryId !== 'all' && cat.id !== selectedCategoryId) continue;
    const catSubs: GroupedSubcategory[] = [];
    let catTotal = 0;
    let catSynced = 0;

    for (const sub of subcategories) {
      if (sub.categoryId !== cat.id) continue;
      if (selectedSubcategoryId !== 'all' && sub.id !== selectedSubcategoryId) continue;
      const list = subBuckets.get(sub.id);
      if (!list || list.length === 0) continue;
      catTotal += list.length;
      catSynced += list.filter((item) => item.isSynced).length;
      catSubs.push({ subcategory: sub, activities: list });
    }

    if (catSubs.length > 0) {
      groups.push({
        category: cat,
        subcategories: catSubs,
        totalActivities: catTotal,
        syncedActivities: catSynced,
      });
    }
  }

  return {
    groups,
    totalMatched,
    totalSynced,
    totalMissing,
    categoryCounts,
    availableSubcategories,
  };
}
