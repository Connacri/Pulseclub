import { useSyncExternalStore } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot } from 'firebase/firestore';
import { auth, firestoreDb } from '../lib/firebase';
import { normalizeDisciplineKey } from '../utils/disciplineSuggestions';
import { mergeDisciplineCatalogWithLocalFallback } from '../utils/disciplineCatalogSource';

const CACHE_KEY = 'pulseclub:catalog:disciplines:v1';
const CUSTOM_CACHE_KEY = 'pulseclub:catalog:disciplines:custom:v1';

let activeDisciplines: string[] = mergeDisciplineCatalogWithLocalFallback({});
let cloudActiveCache: string[] = [];
let cloudDisabledCache: string[] = [];
let listeners = new Set<() => void>();
let stopAuth: (() => void) | undefined;
let stopCatalog: (() => void) | undefined;

function readArrayCache(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is string => typeof value === 'string' && value.trim().length > 0);
  } catch {
    return [];
  }
}

function publish(options?: {
  cloudActive?: string[];
  cloudDisabled?: string[];
  persistCloud?: boolean;
}) {
  if (options?.cloudActive !== undefined) {
    cloudActiveCache = options.cloudActive;
  }
  if (options?.cloudDisabled !== undefined) {
    cloudDisabledCache = options.cloudDisabled;
  }
  if (options?.persistCloud) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(cloudActiveCache));
    } catch {
      /* cache facultatif */
    }
  }
  const cached = readArrayCache(CACHE_KEY);
  const custom = readArrayCache(CUSTOM_CACHE_KEY);
  activeDisciplines = mergeDisciplineCatalogWithLocalFallback({
    cloudActive: cloudActiveCache,
    cloudDisabled: cloudDisabledCache,
    cached,
    custom,
  });
  listeners.forEach((listener) => listener());
}

/** Register a club/user-created discipline so it is immediately available across all forms. */
export function registerCustomDiscipline(label: string): string {
  const clean = label.trim().replace(/\s+/g, ' ');
  if (!clean) return '';
  const key = normalizeDisciplineKey(clean);
  const existingInActive = activeDisciplines.find((d) => normalizeDisciplineKey(d) === key);
  if (existingInActive) return existingInActive;
  const currentCustom = readArrayCache(CUSTOM_CACHE_KEY);
  const existingInCustom = currentCustom.find((d) => normalizeDisciplineKey(d) === key);
  if (existingInCustom) {
    publish();
    return existingInCustom;
  }
  const nextCustom = [...currentCustom, clean];
  try {
    localStorage.setItem(CUSTOM_CACHE_KEY, JSON.stringify(nextCustom));
  } catch {
    /* cache facultatif */
  }
  publish();
  return clean;
}

function startCatalogSubscription() {
  if (stopAuth) return;
  publish();
  stopAuth = onAuthStateChanged(auth, (user) => {
    stopCatalog?.();
    stopCatalog = undefined;
    if (!user) {
      publish({ cloudActive: [], cloudDisabled: [] });
      return;
    }

    // Une seule écoute partagée entre tous les écrans, puis repli local (cache + catalogue v1.0.0 422 activités).
    // On lit aussi active === false afin de masquer les éléments désactivés par le Fondateur.
    const catalogRef = collection(firestoreDb, 'platform_catalogs', 'disciplines', 'items');
    stopCatalog = onSnapshot(
      catalogRef,
      (snapshot) => {
        const activeRows: Array<{ label: string; sortOrder: number }> = [];
        const disabledLabels: string[] = [];
        for (const item of snapshot.docs) {
          const data = item.data();
          const label = typeof data.label === 'string' ? data.label.trim() : '';
          if (!label) continue;
          if (data.active === false) {
            disabledLabels.push(label);
            continue;
          }
          activeRows.push({
            label,
            sortOrder: Number.isFinite(Number(data.sortOrder)) ? Number(data.sortOrder) : 0,
          });
        }
        activeRows.sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label, 'fr'));
        publish({
          cloudActive: activeRows.map((row) => row.label),
          cloudDisabled: disabledLabels,
          persistCloud: true,
        });
      },
      () => {
        // En cas de refus réseau/droits, le cache + le catalogue local v1.0.0 (422) restent disponibles.
        publish();
      }
    );
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  startCatalogSubscription();
  listener();
  // Keep the single session-level listener alive across route changes.
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return activeDisciplines;
}

/** Catalogue central partagé : Firestore (prioritaire) + cache + catalogue local v1.0.0 (422 activités). */
export function useDisciplineCatalog(): string[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
