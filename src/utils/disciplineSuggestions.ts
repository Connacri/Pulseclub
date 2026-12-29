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
 * Case-, whitespace-, and accent-insensitive key used to deduplicate
 * and match disciplines cleanly (e.g. "Arts martiaux" == "arts martiaux",
 * "Musculation" == "musculàtion").
 */
export function normalizeDisciplineKey(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Merge multiple discipline lists into a single deduplicated catalog while
 * preserving the canonical casing and order of the first occurrence.
 */
export function mergeDisciplineCatalog(
  sources: ReadonlyArray<ReadonlyArray<string | null | undefined>>
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const source of sources) {
    for (const raw of source) {
      const clean = typeof raw === 'string' ? raw.trim().replace(/\s+/g, ' ') : '';
      if (!clean) continue;
      const key = normalizeDisciplineKey(clean);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      result.push(clean);
    }
  }

  return result;
}

/**
 * Resolve user input against the known discipline catalog. If an equivalent
 * discipline already exists (ignoring case/accents), reuse its canonical label.
 */
export function resolveCanonicalDiscipline(
  input: string,
  catalog: ReadonlyArray<string>
): CanonicalDisciplineResolution {
  const clean = input.trim().replace(/\s+/g, ' ');
  const key = normalizeDisciplineKey(clean);
  if (!key) return { label: '', isExisting: false };

  for (const item of catalog) {
    const itemClean = item.trim().replace(/\s+/g, ' ');
    if (normalizeDisciplineKey(itemClean) === key) {
      return { label: itemClean, isExisting: true };
    }
  }

  return { label: clean, isExisting: false };
}

/**
 * Compute autocomplete suggestions from the full discipline catalog.
 * Exact matches and prefix matches are ranked before substring matches.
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
    const label = raw.trim().replace(/\s+/g, ' ');
    const key = normalizeDisciplineKey(label);
    if (!key || seen.has(key)) continue;
    if (!key.includes(qKey)) continue;
    seen.add(key);

    const isExactMatch = key === qKey;
    const isPrefix = key.startsWith(qKey);
    const score = isExactMatch ? 0 : isPrefix ? 1 : 2;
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
