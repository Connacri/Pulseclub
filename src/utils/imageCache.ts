import { useEffect, useState } from 'react';

const memoryCache = new Map<string, string>();
const inFlight = new Map<string, Promise<string>>();

export function buildPrefetchPlan(
  urls: ReadonlyArray<string>,
  currentIndex: number,
  forward = 2,
  backward = 1
): string[] {
  const n = urls.length;
  if (n <= 1) return [];
  const plan: string[] = [];
  const seen = new Set<string>();
  const add = (idx: number) => {
    const normalized = ((idx % n) + n) % n;
    const url = urls[normalized];
    if (!url || seen.has(url) || normalized === currentIndex) return;
    seen.add(url);
    plan.push(url);
  };
  for (let i = 1; i <= forward; i++) add(currentIndex + i);
  for (let i = 1; i <= backward; i++) add(currentIndex - i);
  return plan;
}

export function preloadImage(url: string, priority: 'high' | 'low' = 'low'): Promise<string> {
  const clean = url.trim();
  if (!clean) return Promise.resolve('');
  const hit = memoryCache.get(clean);
  if (hit) return Promise.resolve(hit);
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve(clean);
  }
  const existing = inFlight.get(clean);
  if (existing) return existing;

  const promise = new Promise<string>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    if ('fetchPriority' in img) {
      (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = priority;
    }
    img.onload = () => {
      memoryCache.set(clean, clean);
      inFlight.delete(clean);
      resolve(clean);
    };
    img.onerror = () => {
      inFlight.delete(clean);
      resolve(clean);
    };
    img.referrerPolicy = 'no-referrer';
    img.src = clean;
  });

  inFlight.set(clean, promise);
  return promise;
}

export async function preloadImages(
  urls: ReadonlyArray<string>,
  priority: 'high' | 'low' = 'low'
): Promise<void> {
  const unique = Array.from(new Set(urls.map((u) => (u || '').trim()).filter(Boolean)));
  await Promise.allSettled(unique.map((url) => preloadImage(url, priority)));
}

export function useCachedImage(
  url?: string | null,
  enabled = true
): { src: string | undefined; isMemoryHit: boolean } {
  const clean = typeof url === 'string' && url.trim() ? url.trim() : undefined;
  const hit = clean ? memoryCache.has(clean) : false;
  const [resolved, setResolved] = useState<string | undefined>(() =>
    clean ? memoryCache.get(clean) || clean : undefined
  );

  useEffect(() => {
    if (!clean) {
      setResolved(undefined);
      return;
    }
    setResolved(memoryCache.get(clean) || clean);
    if (!enabled || memoryCache.has(clean)) return;
    let active = true;
    void preloadImage(clean, 'low').then((loaded) => {
      if (active && loaded) setResolved(loaded);
    });
    return () => {
      active = false;
    };
  }, [clean, enabled]);

  return { src: resolved, isMemoryHit: hit };
}
