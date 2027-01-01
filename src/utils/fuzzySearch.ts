import MiniSearch from 'minisearch';

/**
 * Normalizes text for accent- and case-insensitive French/international matching
 * (e.g. "Aïn El Turk" -> "ain el turk", "Séance" -> "seance").
 */
export function normalizeSearchText(input: string): string {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’\-_./,:;()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeNormalized(text: string): string[] {
  const clean = normalizeSearchText(text);
  if (!clean) return [];
  return clean.split(' ').filter(Boolean);
}

export interface FuzzySearchOptions<T> {
  fields: (keyof T & string)[];
  boost?: Partial<Record<keyof T & string, number>>;
  /** Allow typo tolerance threshold (default 0.24 for terms >= 3 chars). */
  fuzzyThreshold?: number;
  /** Maximum number of results to return when searching. */
  limit?: number;
  /** Fallback to OR matching if AND returns zero hits on multi-word queries. */
  fallbackToOr?: boolean;
}

export interface FuzzySearchEngine<T> {
  search: (query: string, limit?: number) => T[];
}

/**
 * Creates a zero-cost, offline-capable, in-memory MiniSearch index
 * with French diacritic folding, prefix autocomplete, and typo tolerance.
 */
export function createFuzzySearchEngine<T extends { id: string }>(
  items: readonly T[],
  options: FuzzySearchOptions<T>
): FuzzySearchEngine<T> {
  const byId = new Map<string, T>();
  const uniqueItems: T[] = [];
  for (const item of items) {
    if (!item || !item.id || byId.has(item.id)) continue;
    byId.set(item.id, item);
    uniqueItems.push(item);
  }

  const mini = new MiniSearch<T>({
    idField: 'id',
    fields: options.fields,
    storeFields: ['id'],
    tokenize: tokenizeNormalized,
    processTerm: (term) => normalizeSearchText(term) || null,
  });

  if (uniqueItems.length > 0) {
    mini.addAll(uniqueItems);
  }

  const threshold = options.fuzzyThreshold ?? 0.24;

  const search = (rawQuery: string, overrideLimit?: number): T[] => {
    const clean = normalizeSearchText(rawQuery);
    const maxResults = overrideLimit ?? options.limit ?? uniqueItems.length;
    if (!clean) {
      return uniqueItems.slice(0, maxResults);
    }

    const runMini = (fuzzyValue: number | ((term: string) => number | boolean), combineWith: 'AND' | 'OR') =>
      mini.search(clean, {
        prefix: true,
        combineWith,
        fuzzy: fuzzyValue,
        ...(options.boost ? { boost: options.boost as Record<string, number> } : {}),
      });

    const strictFuzzy = (term: string) => {
      if (term.length <= 2) return false;
      if (term.length <= 4) return 1;
      return threshold;
    };

    const relaxedFuzzy = (term: string) => {
      if (term.length <= 2) return false;
      if (term.length <= 5) return 2;
      return Math.max(0.38, threshold);
    };

    let hits = runMini(strictFuzzy, 'AND');

    if (hits.length === 0 && (options.fallbackToOr ?? true) && clean.includes(' ')) {
      hits = runMini(strictFuzzy, 'OR');
    }

    if (hits.length === 0) {
      hits = runMini(relaxedFuzzy, 'AND');
    }

    if (hits.length === 0 && (options.fallbackToOr ?? true) && clean.includes(' ')) {
      hits = runMini(relaxedFuzzy, 'OR');
    }

    const matched: T[] = [];
    const seen = new Set<string>();
    for (const hit of hits) {
      const id = String(hit.id);
      if (seen.has(id)) continue;
      const item = byId.get(id);
      if (item) {
        seen.add(id);
        matched.push(item);
      }
      if (matched.length >= maxResults) break;
    }

    // Secondary substring pass for exact code/substring fragments (e.g. "0042" or phone suffix)
    if (matched.length < maxResults && clean.length >= 2) {
      for (const item of uniqueItems) {
        if (seen.has(item.id)) continue;
        const haystack = normalizeSearchText(
          options.fields.map((f) => String(item[f] ?? '')).join(' ')
        );
        if (haystack.includes(clean)) {
          seen.add(item.id);
          matched.push(item);
          if (matched.length >= maxResults) break;
        }
      }
    }

    return matched;
  };

  return { search };
}

/**
 * Convenience helper for single-shot list filtering with MiniSearch.
 * Returns the original items untouched when `query` is blank.
 */
export function fuzzyFilterByFields<T>(
  items: readonly T[],
  query: string,
  extractFields: (item: T) => Record<string, string>,
  options?: {
    boost?: Record<string, number>;
    fuzzyThreshold?: number;
    limit?: number;
  }
): T[] {
  const clean = normalizeSearchText(query);
  if (!clean) {
    return options?.limit ? items.slice(0, options.limit) : [...items];
  }
  if (items.length === 0) return [];

  const firstFields = Object.keys(extractFields(items[0]));
  if (firstFields.length === 0) return [];

  type IndexedDoc = { id: string; _ref: T } & Record<string, unknown>;
  const docs: IndexedDoc[] = items.map((item, idx) => ({
    id: String(idx),
    _ref: item,
    ...extractFields(item),
  }));

  const engine = createFuzzySearchEngine(docs, {
    fields: firstFields,
    boost: options?.boost,
    fuzzyThreshold: options?.fuzzyThreshold,
    limit: options?.limit,
  });

  return engine.search(clean, options?.limit).map((doc) => doc._ref);
}
