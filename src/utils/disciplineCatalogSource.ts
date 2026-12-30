import { ACTIVITY_ITEMS_V1 } from '../data/activityCatalogV1';
import {
  DEFAULT_DISCIPLINE_SUGGESTIONS,
  normalizeDisciplineKey,
  sanitizeDisciplineLabel,
} from './disciplineSuggestions';

export const LOCAL_CATALOG_DISCIPLINE_LABELS: readonly string[] = ACTIVITY_ITEMS_V1.map(
  (item) => item.fr
);

export interface DisciplineCatalogMergeInput {
  cloudActive?: ReadonlyArray<string>;
  cloudDisabled?: ReadonlyArray<string>;
  cached?: ReadonlyArray<string>;
  custom?: ReadonlyArray<string>;
  localFallback?: ReadonlyArray<string>;
}

/**
 * Merges Firestore active disciplines, cached items, custom user disciplines, and the local
 * PulseClub v1.0.0 catalogue (422 activities) into one deduplicated ordered list.
 * - Firestore active entries take precedence (preserving Founder ordering/labels).
 * - Entries explicitly disabled in Firestore (`active: false`) are excluded.
 * - Local fallback ensures every form works immediately offline, signed out, or before first import.
 */
export function mergeDisciplineCatalogWithLocalFallback(
  input: DisciplineCatalogMergeInput
): string[] {
  const {
    cloudActive = [],
    cloudDisabled = [],
    cached = [],
    custom = [],
    localFallback = LOCAL_CATALOG_DISCIPLINE_LABELS,
  } = input;

  const disabledKeys = new Set(
    cloudDisabled.map((label) => normalizeDisciplineKey(label)).filter(Boolean)
  );

  const seen = new Set<string>();
  const result: string[] = [];

  const pushUnique = (raw: string, respectDisabled: boolean) => {
    const clean = sanitizeDisciplineLabel(raw);
    if (!clean) return;
    const key = normalizeDisciplineKey(clean);
    if (!key || seen.has(key)) return;
    if (respectDisabled && disabledKeys.has(key)) return;
    seen.add(key);
    result.push(clean);
  };

  for (const label of cloudActive) pushUnique(label, true);
  if (cloudActive.length === 0) {
    for (const label of cached) pushUnique(label, true);
  }
  for (const label of custom) pushUnique(label, false);
  for (const label of localFallback) pushUnique(label, true);

  return result;
}

/**
 * Returns a compact quick-pick list for card/button grids so forms never render 422 giant buttons:
 * all currently selected disciplines first, followed by popular starter picks available in catalog.
 */
export function pickCompactVisibleDisciplines(params: {
  catalog: ReadonlyArray<string>;
  selected: ReadonlyArray<string>;
  maxUnselected?: number;
}): string[] {
  const { catalog, selected, maxUnselected = 12 } = params;
  const seen = new Set<string>();
  const out: string[] = [];

  for (const raw of selected) {
    const clean = sanitizeDisciplineLabel(raw);
    const key = normalizeDisciplineKey(clean);
    if (!clean || !key || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }

  const catalogByKey = new Map<string, string>();
  for (const raw of catalog) {
    const clean = sanitizeDisciplineLabel(raw);
    const key = normalizeDisciplineKey(clean);
    if (clean && key && !catalogByKey.has(key)) {
      catalogByKey.set(key, clean);
    }
  }

  let addedUnselected = 0;
  for (const starter of DEFAULT_DISCIPLINE_SUGGESTIONS) {
    if (addedUnselected >= maxUnselected) break;
    const key = normalizeDisciplineKey(starter);
    const canonical = catalogByKey.get(key);
    if (!canonical || seen.has(key)) continue;
    seen.add(key);
    out.push(canonical);
    addedUnselected += 1;
  }

  if (addedUnselected < maxUnselected) {
    for (const [key, canonical] of catalogByKey) {
      if (addedUnselected >= maxUnselected) break;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(canonical);
      addedUnselected += 1;
    }
  }

  return out;
}
