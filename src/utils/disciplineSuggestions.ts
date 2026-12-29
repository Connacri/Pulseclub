export const DEFAULT_DISCIPLINE_SUGGESTIONS: readonly string[] = [
  'CrossFit',
  'Musculation',
  'Padel',
  'Tennis',
  'Natation',
  'Yoga & Pilates',
  'Boxe & MMA',
  'Basket-ball',
  'Football',
  'Volley-ball',
  'Athlétisme',
  'Escalade',
  'Cycling / Spinning',
  'Course à pied',
  'Arts martiaux',
  'Judo',
  'Karaté',
  'Taekwondo',
  'Danse fitness',
  'Zumba',
  'Aquagym',
  'Aquabike',
  'Haltérophilie',
  'Callisthénie',
  'Stretching & Mobilité',
  'Badminton',
  'Squash',
  'Handball',
  'Rugby',
  'Triathlon',
];

const MAX_DISCIPLINE_LENGTH = 60;

/**
 * Normalizes a discipline string for accent-insensitive, case-insensitive deduplication and matching.
 */
export function normalizeDisciplineKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Cleans user-entered discipline text (trims, collapses whitespace, caps length).
 */
export function sanitizeDisciplineLabel(value: string): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, MAX_DISCIPLINE_LENGTH);
}

/**
 * Deduplicates a list of discipline labels preserving first occurrence casing/order.
 */
export function mergeUniqueDisciplineLabels(
  ...sources: Array<ReadonlyArray<string | undefined | null> | undefined>
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const list of sources) {
    if (!list) continue;
    for (const raw of list) {
      if (typeof raw !== 'string') continue;
      const clean = sanitizeDisciplineLabel(raw);
      if (!clean) continue;
      const key = normalizeDisciplineKey(clean);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}

/**
 * Filters existing catalog + fallback suggestions against a query, excluding already selected entries.
 * Prefix matches are ranked before substring matches.
 */
export function filterDisciplineSuggestions(
  query: string,
  catalog: ReadonlyArray<string>,
  selected: ReadonlyArray<string> = [],
  limit = 10
): string[] {
  const selectedKeys = new Set(selected.map(normalizeDisciplineKey).filter(Boolean));
  const pool = mergeUniqueDisciplineLabels(catalog, DEFAULT_DISCIPLINE_SUGGESTIONS).filter(
    (label) => !selectedKeys.has(normalizeDisciplineKey(label))
  );
  const qKey = normalizeDisciplineKey(query);
  if (!qKey) {
    return pool.slice(0, limit);
  }
  const prefixMatches: string[] = [];
  const substringMatches: string[] = [];
  for (const item of pool) {
    const key = normalizeDisciplineKey(item);
    if (key.startsWith(qKey)) {
      prefixMatches.push(item);
    } else if (key.includes(qKey)) {
      substringMatches.push(item);
    }
  }
  return [...prefixMatches, ...substringMatches].slice(0, limit);
}

/**
 * Returns the exact matching canonical label from a pool if one exists (accent/case insensitive).
 */
export function findExactDisciplineMatch(
  raw: string,
  catalog: ReadonlyArray<string>
): string | null {
  const key = normalizeDisciplineKey(raw);
  if (!key) return null;
  for (const item of catalog) {
    if (normalizeDisciplineKey(item) === key) {
      return item;
    }
  }
  for (const item of DEFAULT_DISCIPLINE_SUGGESTIONS) {
    if (normalizeDisciplineKey(item) === key) {
      return item;
    }
  }
  return null;
}

/**
 * True when the user's input represents a valid non-empty discipline that doesn't already exist
 * in the provided catalog or currently selected values.
 */
export function canCreateCustomDiscipline(
  raw: string,
  catalog: ReadonlyArray<string>,
  selected: ReadonlyArray<string> = []
): boolean {
  const clean = sanitizeDisciplineLabel(raw);
  if (clean.length < 2) return false;
  const key = normalizeDisciplineKey(clean);
  if (!key) return false;
  if (selected.some((s) => normalizeDisciplineKey(s) === key)) return false;
  return !findExactDisciplineMatch(clean, catalog);
}

/**
 * Adds a discipline (canonicalized against existing catalog when possible) to a multi-selection list.
 */
export function addDisciplineSelection(
  selected: ReadonlyArray<string>,
  raw: string,
  catalog: ReadonlyArray<string>,
  max = 12
): { next: string[]; added: string | null; isNew: boolean; limitReached: boolean } {
  const clean = sanitizeDisciplineLabel(raw);
  if (!clean) {
    return { next: [...selected], added: null, isNew: false, limitReached: false };
  }
  const match = findExactDisciplineMatch(clean, catalog);
  const resolved = match ?? clean;
  const key = normalizeDisciplineKey(resolved);
  if (selected.some((s) => normalizeDisciplineKey(s) === key)) {
    return { next: [...selected], added: null, isNew: false, limitReached: false };
  }
  if (selected.length >= max) {
    return { next: [...selected], added: null, isNew: false, limitReached: true };
  }
  const isNew = !catalog.some((c) => normalizeDisciplineKey(c) === key);
  return {
    next: [...selected, resolved],
    added: resolved,
    isNew,
    limitReached: false,
  };
}

/**
 * Removes a discipline from a multi-selection list using normalized comparison.
 */
export function removeDisciplineSelection(
  selected: ReadonlyArray<string>,
  target: string
): string[] {
  const targetKey = normalizeDisciplineKey(target);
  return selected.filter((item) => normalizeDisciplineKey(item) !== targetKey);
}

/**
 * Parses either an explicit array of disciplines or a comma/semicolon-separated legacy string.
 */
export function parseDisciplinesValue(
  single?: string | null,
  list?: ReadonlyArray<string> | null
): string[] {
  const fromSingle =
    typeof single === 'string' && single.trim().length > 0
      ? single.split(/[,;•|]/).map((s) => s.trim()).filter(Boolean)
      : [];
  return mergeUniqueDisciplineLabels(list || undefined, fromSingle);
}

/**
 * Serializes a multi-discipline selection back to a compact summary string for legacy fields.
 */
export function formatDisciplinesSummary(
  disciplines: ReadonlyArray<string>,
  maxLength = 160
): string | undefined {
  const unique = mergeUniqueDisciplineLabels(disciplines);
  if (unique.length === 0) return undefined;
  const joined = unique.join(', ');
  if (joined.length <= maxLength) return joined;
  return joined.slice(0, maxLength - 1).trimEnd() + '…';
}

export interface DisciplineSuggestion {
  label: string;
  alreadySelected: boolean;
  isExactMatch: boolean;
}

export interface CanonicalDisciplineResolution {
  label: string;
  isExisting: boolean;
}

/**
 * Merges multiple discipline lists into one deduplicated catalog, keeping first-occurrence casing/order.
 */
export function mergeDisciplineCatalog(
  sources: ReadonlyArray<ReadonlyArray<string | null | undefined>>
): string[] {
  return mergeUniqueDisciplineLabels(...sources);
}

/**
 * Resolves user input against the known catalog, reusing an existing canonical label when equivalent.
 */
export function resolveCanonicalDiscipline(
  input: string,
  catalog: ReadonlyArray<string>
): CanonicalDisciplineResolution {
  const clean = sanitizeDisciplineLabel(input);
  const key = normalizeDisciplineKey(clean);
  if (!key) return { label: '', isExisting: false };
  for (const item of catalog) {
    const itemClean = sanitizeDisciplineLabel(item);
    if (normalizeDisciplineKey(itemClean) === key) {
      return { label: itemClean, isExisting: true };
    }
  }
  return { label: clean, isExisting: false };
}

/**
 * Computes autocomplete suggestions from the catalog, ranking exact/prefix matches before substrings.
 */
export function findDisciplineSuggestions(
  query: string,
  catalog: ReadonlyArray<string>,
  selected: ReadonlyArray<string> = [],
  limit = 6
): DisciplineSuggestion[] {
  const qKey = normalizeDisciplineKey(query);
  if (!qKey) return [];

  const selectedKeys = new Set(
    selected.map((item) => normalizeDisciplineKey(item)).filter(Boolean)
  );
  const seen = new Set<string>();
  const matches: Array<{ score: number; suggestion: DisciplineSuggestion }> = [];

  for (const raw of catalog) {
    const label = sanitizeDisciplineLabel(raw);
    const key = normalizeDisciplineKey(label);
    if (!key || seen.has(key) || !key.includes(qKey)) continue;
    seen.add(key);

    const isExactMatch = key === qKey;
    const score = isExactMatch ? 0 : key.startsWith(qKey) ? 1 : 2;
    matches.push({
      score,
      suggestion: {
        label,
        alreadySelected: selectedKeys.has(key),
        isExactMatch,
      },
    });
  }

  matches.sort((a, b) => a.score - b.score || a.suggestion.label.localeCompare(b.suggestion.label, 'fr'));
  return matches.slice(0, limit).map((entry) => entry.suggestion);
}
