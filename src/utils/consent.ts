/**
 * Privacy-first consent manager for visit / onboarding analytics.
 * No tracking event is recorded unless the visitor explicitly grants consent.
 */

export type AnalyticsConsentStatus = 'pending' | 'granted' | 'denied';

export const ANALYTICS_CONSENT_KEY = 'pulseclub_analytics_consent_v1';
export const OPEN_CONSENT_EVENT = 'pulseclub:open-consent-banner';
export const CONSENT_CHANGED_EVENT = 'pulseclub:consent-changed';

export interface ConsentRecord {
  status: Exclude<AnalyticsConsentStatus, 'pending'>;
  decidedAt: string;
}

interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem?: (key: string) => void;
}

function getBrowserStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function getAnalyticsConsent(
  storage: StorageLike | null = getBrowserStorage()
): AnalyticsConsentStatus {
  if (!storage) return 'pending';
  try {
    const raw = storage.getItem(ANALYTICS_CONSENT_KEY);
    if (!raw) return 'pending';
    const parsed = JSON.parse(raw) as Partial<ConsentRecord>;
    if (parsed.status === 'granted' || parsed.status === 'denied') {
      return parsed.status;
    }
    return 'pending';
  } catch {
    return 'pending';
  }
}

export function hasAnalyticsConsent(
  storage: StorageLike | null = getBrowserStorage()
): boolean {
  return getAnalyticsConsent(storage) === 'granted';
}

export function setAnalyticsConsent(
  status: Exclude<AnalyticsConsentStatus, 'pending'>,
  storage: StorageLike | null = getBrowserStorage()
): ConsentRecord {
  const record: ConsentRecord = {
    status,
    decidedAt: new Date().toISOString(),
  };
  if (storage) {
    try {
      storage.setItem(ANALYTICS_CONSENT_KEY, JSON.stringify(record));
    } catch {
      // ignore storage quota errors
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: record }));
  }
  return record;
}

export function requestOpenConsentBanner(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_CONSENT_EVENT));
  }
}
