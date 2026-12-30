import type {
  ActivityCategorySeed,
  ActivitySeed,
  ActivitySubcategorySeed,
} from '../data/activityCatalogV1';
import { normalizeDisciplineKey } from './disciplineSuggestions';

export const ACTIVITY_CATEGORIES_CATALOG_ID = 'activity_categories';
export const ACTIVITY_SUBCATEGORIES_CATALOG_ID = 'activity_subcategories';
export const ACTIVITIES_CATALOG_ID = 'disciplines';
export const FIRESTORE_BATCH_LIMIT = 400;

export interface ExistingCatalogDocSnapshot {
  id: string;
  slug?: string;
  label?: string;
  nameFr?: string;
}

export interface ActivityCatalogExistingState {
  categories: ReadonlyArray<ExistingCatalogDocSnapshot>;
  subcategories: ReadonlyArray<ExistingCatalogDocSnapshot>;
  activities: ReadonlyArray<ExistingCatalogDocSnapshot>;
}

export interface PlannedCatalogDoc {
  categoryCollectionId: string;
  docId: string;
  payload: {
    id: string;
    slug: string;
    label: string;
    labelLower: string;
    name: {
      fr: string;
      en: string;
      ar: string;
    };
    description: string;
    sortOrder: number;
    scope: 'global';
    active: true;
    catalogVersion: string;
    source: string;
    kind: 'category' | 'subcategory' | 'activity';
    categoryId?: string;
    subcategoryId?: string;
  };
}

export interface ActivityCatalogImportPlan {
  categoriesToCreate: PlannedCatalogDoc[];
  subcategoriesToCreate: PlannedCatalogDoc[];
  activitiesToCreate: PlannedCatalogDoc[];
  allDocsToCreate: PlannedCatalogDoc[];
  skippedCategories: number;
  skippedSubcategories: number;
  skippedActivities: number;
  totalSkipped: number;
  totalToCreate: number;
}

export function buildExistingKeySets(existing: ReadonlyArray<ExistingCatalogDocSnapshot>) {
  const ids = new Set<string>();
  const normalizedLabels = new Set<string>();

  for (const item of existing) {
    if (typeof item.id === 'string' && item.id.trim()) {
      ids.add(item.id.trim().toLowerCase());
    }
    if (typeof item.slug === 'string' && item.slug.trim()) {
      ids.add(item.slug.trim().toLowerCase());
    }
    if (typeof item.label === 'string' && item.label.trim()) {
      const k = normalizeDisciplineKey(item.label);
      if (k) normalizedLabels.add(k);
    }
    if (typeof item.nameFr === 'string' && item.nameFr.trim()) {
      const k = normalizeDisciplineKey(item.nameFr);
      if (k) normalizedLabels.add(k);
    }
  }

  return { ids, normalizedLabels };
}

/**
 * Splits an array into bounded chunks strictly <= chunkSize (default 400 for Firestore writeBatch safety).
 */
export function chunkForFirestoreBatch<T>(
  items: ReadonlyArray<T>,
  chunkSize = FIRESTORE_BATCH_LIMIT
): T[][] {
  const safeSize = Math.max(1, Math.min(500, Math.floor(chunkSize)));
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += safeSize) {
    chunks.push(items.slice(i, i + safeSize));
  }
  return chunks;
}

/**
 * Builds an idempotent, duplicate-free import plan for the full PulseClub activity catalogue.
 * Existing entries are never overwritten and duplicates are blocked by both stable slug ID and normalized French label.
 */
export function planActivityCatalogImport(params: {
  categories: ReadonlyArray<ActivityCategorySeed>;
  subcategories: ReadonlyArray<ActivitySubcategorySeed>;
  activities: ReadonlyArray<ActivitySeed>;
  existing: ActivityCatalogExistingState;
  catalogVersion: string;
  source: string;
}): ActivityCatalogImportPlan {
  const { categories, subcategories, activities, existing, catalogVersion, source } = params;

  const categoryById = new Map<string, ActivityCategorySeed>();
  for (const c of categories) categoryById.set(c.id, c);

  const subcategoryById = new Map<string, ActivitySubcategorySeed>();
  for (const s of subcategories) subcategoryById.set(s.id, s);

  const catKeys = buildExistingKeySets(existing.categories);
  const subKeys = buildExistingKeySets(existing.subcategories);
  const actKeys = buildExistingKeySets(existing.activities);

  const categoriesToCreate: PlannedCatalogDoc[] = [];
  let skippedCategories = 0;
  for (const cat of categories) {
    const idKey = cat.id.trim().toLowerCase();
    const labelKey = normalizeDisciplineKey(cat.fr);
    if (!idKey || !labelKey || catKeys.ids.has(idKey) || catKeys.normalizedLabels.has(labelKey)) {
      skippedCategories += 1;
      continue;
    }
    catKeys.ids.add(idKey);
    catKeys.normalizedLabels.add(labelKey);
    categoriesToCreate.push({
      categoryCollectionId: ACTIVITY_CATEGORIES_CATALOG_ID,
      docId: cat.id,
      payload: {
        id: cat.id,
        slug: cat.id,
        label: cat.fr,
        labelLower: cat.fr.toLocaleLowerCase('fr'),
        name: { fr: cat.fr, en: cat.en, ar: cat.ar },
        description: `Catégorie principale · ${cat.en}`,
        sortOrder: cat.sortOrder,
        scope: 'global',
        active: true,
        catalogVersion,
        source,
        kind: 'category',
      },
    });
  }

  const subcategoriesToCreate: PlannedCatalogDoc[] = [];
  let skippedSubcategories = 0;
  for (const sub of subcategories) {
    const idKey = sub.id.trim().toLowerCase();
    const labelKey = normalizeDisciplineKey(sub.fr);
    if (!idKey || !labelKey || subKeys.ids.has(idKey) || subKeys.normalizedLabels.has(labelKey)) {
      skippedSubcategories += 1;
      continue;
    }
    subKeys.ids.add(idKey);
    subKeys.normalizedLabels.add(labelKey);
    const parentLabel = categoryById.get(sub.categoryId)?.fr || sub.categoryId;
    subcategoriesToCreate.push({
      categoryCollectionId: ACTIVITY_SUBCATEGORIES_CATALOG_ID,
      docId: sub.id,
      payload: {
        id: sub.id,
        slug: sub.id,
        label: sub.fr,
        labelLower: sub.fr.toLocaleLowerCase('fr'),
        name: { fr: sub.fr, en: sub.en, ar: sub.ar },
        description: parentLabel,
        sortOrder: sub.sortOrder,
        scope: 'global',
        active: true,
        catalogVersion,
        source,
        kind: 'subcategory',
        categoryId: sub.categoryId,
      },
    });
  }

  const activitiesToCreate: PlannedCatalogDoc[] = [];
  let skippedActivities = 0;
  for (const act of activities) {
    const idKey = act.id.trim().toLowerCase();
    const labelKey = normalizeDisciplineKey(act.fr);
    if (!idKey || !labelKey || actKeys.ids.has(idKey) || actKeys.normalizedLabels.has(labelKey)) {
      skippedActivities += 1;
      continue;
    }
    actKeys.ids.add(idKey);
    actKeys.normalizedLabels.add(labelKey);
    const catLabel = categoryById.get(act.categoryId)?.fr || act.categoryId;
    const subLabel = subcategoryById.get(act.subcategoryId)?.fr || act.subcategoryId;
    activitiesToCreate.push({
      categoryCollectionId: ACTIVITIES_CATALOG_ID,
      docId: act.id,
      payload: {
        id: act.id,
        slug: act.id,
        label: act.fr,
        labelLower: act.fr.toLocaleLowerCase('fr'),
        name: { fr: act.fr, en: act.en, ar: act.ar },
        description: `${catLabel} › ${subLabel}`,
        sortOrder: act.sortOrder,
        scope: 'global',
        active: true,
        catalogVersion,
        source,
        kind: 'activity',
        categoryId: act.categoryId,
        subcategoryId: act.subcategoryId,
      },
    });
  }

  const allDocsToCreate = [
    ...categoriesToCreate,
    ...subcategoriesToCreate,
    ...activitiesToCreate,
  ];

  return {
    categoriesToCreate,
    subcategoriesToCreate,
    activitiesToCreate,
    allDocsToCreate,
    skippedCategories,
    skippedSubcategories,
    skippedActivities,
    totalSkipped: skippedCategories + skippedSubcategories + skippedActivities,
    totalToCreate: allDocsToCreate.length,
  };
}
