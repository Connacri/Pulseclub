import { useEffect, useState } from 'react';

export const IMAGE_CACHE_NAME = 'pulseclub-images-v2';
const LEGACY_IMAGE_CACHE_NAMES = ['pulseclub-images-v1'];
export const MAX_MEMORY_CACHE_ENTRIES = 100;
export const MAX_PERSISTENT_CACHE_ENTRIES = 160;
const MAX_CONCURRENT_PRELOADS = 4;

export interface NetworkConnectionLike {
  saveData?: boolean;
  effectiveType?: string;
}

/**
 * Pure helper: validates whether a URL can safely enter the runtime image cache.
 * Excludes empty strings, data:/blob: inline payloads, and unsafe schemes.
 */
export function isCacheableImageUrl(rawUrl?: string | null): boolean {
  if (typeof rawUrl !== 'string') return false;
  const url = rawUrl.trim();
  if (!url) return false;
  if (url.startsWith('data:') || url.startsWith('blob:')) return false;
  if (url.startsWith('#') || url.startsWith('javascript:') || url.startsWith('vbscript:')) {
    return false;
  }
  if (url.startsWith('/') || url.startsWith('./') || url.startsWith('../')) {
    return true;
  }
  return /^https?:\/\//i.test(url);
}

/**
 * Pure helper: produces a deterministic cache key without trailing hash fragments.
 */
export function normalizeImageCacheKey(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  const hashIdx = trimmed.indexOf('#');
  return hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed;
}

/**
 * Pure helper: checks whether a candidate URL matches the current origin.
 */
export function isSameOriginUrl(rawUrl: string, currentOrigin?: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
    return !trimmed.startsWith('//');
  }
  if (!currentOrigin) return false;
  try {
    return new URL(trimmed, currentOrigin).origin === currentOrigin;
  } catch {
    return false;
  }
}

/**
 * Pure helper: returns the oldest keys to evict so a Map-ordered LRU stays within limit.
 * Assumes `orderedKeys` is sorted from oldest (least recently used) to newest.
 */
export function selectLruEvictionKeys(orderedKeys: string[], maxEntries: number): string[] {
  const safeMax = Math.max(0, Math.trunc(maxEntries));
  if (orderedKeys.length <= safeMax) return [];
  return orderedKeys.slice(0, orderedKeys.length - safeMax);
}

/**
 * Pure helper: computes a prioritized list of unique URLs around the current slide index
 * so carousels preload upcoming & adjacent slides smoothly without flooding the network.
 */
export function buildPrefetchPlan(
  urls: Array<string | null | undefined>,
  currentIndex: number,
  forwardCount = 4,
  backwardCount = 1
): string[] {
  const clean = urls
    .map((u) => (typeof u === 'string' ? u.trim() : ''))
    .filter((u) => isCacheableImageUrl(u));
  if (clean.length === 0) return [];

  const safeCurrent = Math.max(0, Math.min(clean.length - 1, Math.trunc(currentIndex)));
  const maxForward = Math.max(0, Math.trunc(forwardCount));
  const maxBackward = Math.max(0, Math.trunc(backwardCount));
  const planned: string[] = [];
  const seen = new Set<string>();

  const pushAt = (idx: number) => {
    if (idx < 0 || idx >= clean.length) return;
    const candidate = clean[idx];
    const key = normalizeImageCacheKey(candidate);
    if (!seen.has(key)) {
      seen.add(key);
      planned.push(candidate);
    }
  };

  pushAt(safeCurrent);
  for (let offset = 1; offset <= maxForward; offset += 1) {
    pushAt(safeCurrent + offset);
  }
  for (let offset = 1; offset <= maxBackward; offset += 1) {
    pushAt(safeCurrent - offset);
  }
  return planned;
}

/**
 * Pure helper: disables speculative background prefetch on Data Saver or 2G links.
 */
export function shouldSkipPrefetch(connection?: NetworkConnectionLike | null): boolean {
  if (!connection) return false;
  if (connection.saveData === true) return true;
  const eff = typeof connection.effectiveType === 'string' ? connection.effectiveType.toLowerCase() : '';
  return eff === 'slow-2g' || eff === '2g';
}

// ---------------------------------------------------------------------------
// Browser 2-Tier Runtime Cache (Memory LRU BlobURLs + Persistent Cache API)
// ---------------------------------------------------------------------------

interface MemoryCacheEntry {
  objectUrl: string;
  decoded: boolean;
}

const memoryCache = new Map<string, MemoryCacheEntry>();
const inFlightRequests = new Map<string, Promise<string>>();
const failedCorsKeys = new Set<string>();
const decodedOriginalUrls = new Set<string>();

function getConnectionInfo(): NetworkConnectionLike | null {
  if (typeof navigator === 'undefined') return null;
  const nav = navigator as Navigator & { connection?: NetworkConnectionLike };
  return nav.connection ?? null;
}

let legacyCachesPruned = false;

function canUseCacheStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.caches !== 'undefined';
}

function pruneLegacyImageCaches(): void {
  if (legacyCachesPruned || !canUseCacheStorage()) return;
  legacyCachesPruned = true;
  for (const name of LEGACY_IMAGE_CACHE_NAMES) {
    window.caches.delete(name).catch(() => undefined);
  }
}

function touchMemoryEntry(key: string, entry: MemoryCacheEntry): void {
  memoryCache.delete(key);
  memoryCache.set(key, entry);
}

function enforceMemoryLruLimit(): void {
  const keysToEvict = selectLruEvictionKeys(
    Array.from(memoryCache.keys()),
    MAX_MEMORY_CACHE_ENTRIES
  );
  for (const key of keysToEvict) {
    const entry = memoryCache.get(key);
    memoryCache.delete(key);
    if (entry?.objectUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      try {
        URL.revokeObjectURL(entry.objectUrl);
      } catch {
        // ignore revocation errors
      }
    }
  }
}

async function enforcePersistentCacheLimit(cache: Cache): Promise<void> {
  try {
    const requests = await cache.keys();
    if (requests.length <= MAX_PERSISTENT_CACHE_ENTRIES) return;
    const excess = requests.length - MAX_PERSISTENT_CACHE_ENTRIES;
    for (let i = 0; i < excess; i += 1) {
      await cache.delete(requests[i]);
    }
  } catch {
    // ignore cache eviction errors
  }
}

async function decodeImageElement(src: string): Promise<void> {
  if (typeof Image === 'undefined') return;
  try {
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.src = src;
    if (typeof img.decode === 'function') {
      await img.decode();
    } else {
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });
    }
  } catch {
    // Ignore decode rejections (opaque or unsupported images still render normally)
  }
}

/**
 * Synchronous fast-path lookup for instant zero-flash rendering on cache hit.
 */
export function getCachedImageSrc(rawUrl?: string | null): string | null {
  if (!isCacheableImageUrl(rawUrl)) return null;
  const key = normalizeImageCacheKey(rawUrl!.trim());
  const hit = memoryCache.get(key);
  if (!hit) return null;
  touchMemoryEntry(key, hit);
  return hit.objectUrl;
}

/**
 * Loads an image through the 2-tier cache:
 * 1) In-memory LRU blob ObjectURL cache (0ms latency)
 * 2) Persistent Browser Cache API (`pulseclub-images-v1`) across reloads & offline
 * 3) Deduplicated network fetch -> persisted in both tiers
 * Falls back cleanly to the original URL when CORS or offline prevents blob caching.
 */
export async function loadCachedImage(rawUrl: string): Promise<string> {
  const trimmed = rawUrl.trim();
  if (!isCacheableImageUrl(trimmed)) return trimmed;

  const key = normalizeImageCacheKey(trimmed);
  const memHit = memoryCache.get(key);
  if (memHit) {
    touchMemoryEntry(key, memHit);
    return memHit.objectUrl;
  }

  if (typeof window === 'undefined' || failedCorsKeys.has(key)) {
    return trimmed;
  }

  const existing = inFlightRequests.get(key);
  if (existing) return existing;

  const task = (async (): Promise<string> => {
    try {
      let response: Response | undefined;
      let cache: Cache | null = null;

      if (canUseCacheStorage()) {
        pruneLegacyImageCaches();
        try {
          cache = await window.caches.open(IMAGE_CACHE_NAME);
          response = await cache.match(key);
        } catch {
          cache = null;
        }
      }

      if (!response) {
        const sameOrigin = isSameOriginUrl(trimmed, window.location.origin);
        const fetched = await fetch(trimmed, {
          mode: sameOrigin ? 'same-origin' : 'cors',
          credentials: sameOrigin ? 'same-origin' : 'omit',
          cache: 'force-cache',
        });

        if (!fetched.ok || fetched.type === 'opaque') {
          if (!sameOrigin) failedCorsKeys.add(key);
          return trimmed;
        }

        const contentType = fetched.headers.get('content-type') || '';
        if (contentType && !contentType.startsWith('image/')) {
          return trimmed;
        }

        if (cache) {
          cache
            .put(key, fetched.clone())
            .then(() => enforcePersistentCacheLimit(cache!))
            .catch(() => undefined);
        }
        response = fetched;
      }

      const blob = await response.blob();
      if (!blob || blob.size === 0 || (blob.type && !blob.type.startsWith('image/'))) {
        return trimmed;
      }

      const objectUrl = URL.createObjectURL(blob);
      memoryCache.set(key, { objectUrl, decoded: false });
      enforceMemoryLruLimit();

      // Pre-decode asynchronously so paint is instant when displayed
      void decodeImageElement(objectUrl).then(() => {
        const entry = memoryCache.get(key);
        if (entry) entry.decoded = true;
      });

      return objectUrl;
    } catch {
      if (!isSameOriginUrl(trimmed, window.location.origin)) {
        failedCorsKeys.add(key);
      }
      return trimmed;
    } finally {
      inFlightRequests.delete(key);
    }
  })();

  inFlightRequests.set(key, task);
  return task;
}

/**
 * Warms & decodes a list of image URLs with throttled concurrency.
 * Respects Data Saver / 2G links when `priority === 'low'`.
 */
export async function preloadImages(
  urls: Array<string | null | undefined>,
  priority: 'high' | 'low' = 'low'
): Promise<void> {
  if (typeof window === 'undefined') return;
  if (priority === 'low' && shouldSkipPrefetch(getConnectionInfo())) return;

  const unique: string[] = [];
  const seen = new Set<string>();
  for (const raw of urls) {
    if (!isCacheableImageUrl(raw)) continue;
    const trimmed = raw!.trim();
    const key = normalizeImageCacheKey(trimmed);
    if (seen.has(key)) continue;
    seen.add(key);
    if (memoryCache.has(key) || decodedOriginalUrls.has(key)) continue;
    unique.push(trimmed);
  }
  if (unique.length === 0) return;

  const runQueue = async () => {
    let cursor = 0;
    const worker = async () => {
      while (cursor < unique.length) {
        const idx = cursor;
        cursor += 1;
        const target = unique[idx];
        const key = normalizeImageCacheKey(target);
        const resolved = await loadCachedImage(target);
        if (resolved === target && !decodedOriginalUrls.has(key)) {
          await decodeImageElement(target);
          decodedOriginalUrls.add(key);
        }
      }
    };
    const workers = Array.from(
      { length: Math.min(MAX_CONCURRENT_PRELOADS, unique.length) },
      () => worker()
    );
    await Promise.all(workers);
  };

  if (priority === 'low') {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof win.requestIdleCallback === 'function') {
      await new Promise<void>((resolve) => {
        win.requestIdleCallback!(
          () => {
            void runQueue().finally(resolve);
          },
          { timeout: 1500 }
        );
      });
      return;
    }
    await new Promise<void>((resolve) => {
      window.setTimeout(() => {
        void runQueue().finally(resolve);
      }, 120);
    });
    return;
  }

  await runQueue();
}

/**
 * Clears both memory LRU object URLs and the persistent browser image cache.
 */
export async function clearImageCache(): Promise<void> {
  for (const entry of memoryCache.values()) {
    try {
      URL.revokeObjectURL(entry.objectUrl);
    } catch {
      // ignore
    }
  }
  memoryCache.clear();
  decodedOriginalUrls.clear();
  failedCorsKeys.clear();
  inFlightRequests.clear();
  if (canUseCacheStorage()) {
    try {
      await window.caches.delete(IMAGE_CACHE_NAME);
    } catch {
      // ignore
    }
  }
}

/**
 * React hook returning the fastest cached image URL without causing mid-paint src flicker:
 * - Memory LRU hit: returns the decoded blob ObjectURL synchronously (0ms).
 * - First-time mount: keeps the original URL streaming smoothly and warms the
 *   2-tier cache in the background so every future mount/reload is instant.
 */
export function useCachedImage(rawUrl?: string | null, enabled = true): {
  src: string | undefined;
  isMemoryHit: boolean;
} {
  const normalized = typeof rawUrl === 'string' && rawUrl.trim() ? rawUrl.trim() : undefined;
  const cacheable = Boolean(enabled && normalized && isCacheableImageUrl(normalized));
  const initialHit = cacheable ? getCachedImageSrc(normalized) : null;

  const [cacheHit, setCacheHit] = useState<{ key: string; url: string } | null>(() =>
    normalized && initialHit ? { key: normalized, url: initialHit } : null
  );

  useEffect(() => {
    if (!cacheable || !normalized) return;

    const hit = getCachedImageSrc(normalized);
    if (hit) {
      setCacheHit((prev) =>
        prev && prev.key === normalized && prev.url === hit ? prev : { key: normalized, url: hit }
      );
      return;
    }

    let alive = true;
    const key = normalizeImageCacheKey(normalized);

    // Check persistent Cache API fast-path without triggering a redundant network fetch
    const checkPersistentThenWarm = async () => {
      if (canUseCacheStorage()) {
        try {
          const cache = await window.caches.open(IMAGE_CACHE_NAME);
          const match = await cache.match(key);
          if (match) {
            const url = await loadCachedImage(normalized);
            if (alive && url !== normalized) {
              setCacheHit({ key: normalized, url });
            }
            return;
          }
        } catch {
          // Fall through to background warm
        }
      }
      // First visit: let native <img> stream immediately and populate cache in background
      await loadCachedImage(normalized);
    };

    void checkPersistentThenWarm();

    return () => {
      alive = false;
    };
  }, [cacheable, normalized]);

  if (!normalized) return { src: undefined, isMemoryHit: false };
  if (cacheHit && cacheHit.key === normalized) {
    return { src: cacheHit.url, isMemoryHit: true };
  }
  return { src: initialHit ?? normalized, isMemoryHit: Boolean(initialHit) };
}
