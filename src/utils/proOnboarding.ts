export type ProTrack = 'adherent' | 'coach' | 'club';

export interface ProOnboardingDraft {
  track: ProTrack;
  userId?: string;
  clubName?: string;
  city?: string;
  applicantName?: string;
  email?: string;
  phone?: string;
  disciplines?: string[];
  message?: string;
  updatedAt: string;
}

export interface ProOnboardingStore {
  drafts: Partial<Record<ProTrack, ProOnboardingDraft>>;
  lastTrack?: ProTrack;
}

const STORE_KEY = 'pulseclub:pro-onboarding:v1';
const PENDING_TRACK_KEY = 'pulseclub:pro-onboarding:pending-track:v1';

function isValidTrack(value: unknown): value is ProTrack {
  return value === 'adherent' || value === 'coach' || value === 'club';
}

export function loadProOnboardingStore(): ProOnboardingStore {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { drafts: {} };
    const parsed = JSON.parse(raw) as Partial<ProOnboardingStore>;
    const drafts = parsed && typeof parsed.drafts === 'object' && parsed.drafts ? parsed.drafts : {};
    return {
      drafts,
      lastTrack: isValidTrack(parsed?.lastTrack) ? parsed.lastTrack : undefined,
    };
  } catch {
    return { drafts: {} };
  }
}

export function saveProOnboardingDraft(draft: Omit<ProOnboardingDraft, 'updatedAt'>): void {
  const store = loadProOnboardingStore();
  const next: ProOnboardingStore = {
    lastTrack: draft.track,
    drafts: {
      ...store.drafts,
      [draft.track]: {
        ...draft,
        updatedAt: new Date().toISOString(),
      },
    },
  };
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(next));
  } catch {
    // localStorage facultatif
  }
}

export function clearProOnboardingDraft(track: ProTrack): void {
  const store = loadProOnboardingStore();
  const nextDrafts = { ...store.drafts };
  delete nextDrafts[track];
  const next: ProOnboardingStore = {
    drafts: nextDrafts,
    lastTrack: store.lastTrack === track ? undefined : store.lastTrack,
  };
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(next));
  } catch {
    // localStorage facultatif
  }
}

export interface ResumableProTrack {
  track: ProTrack;
  label: string;
}

const TRACK_LABELS: Record<ProTrack, string> = {
  adherent: 'Adhérent',
  coach: 'Coach',
  club: 'Club',
};

export function getResumableProTrack(
  store: ProOnboardingStore,
  userId?: string | null
): ResumableProTrack | null {
  const entries = (Object.values(store.drafts || {}) as Array<ProOnboardingDraft | undefined>)
    .filter((d): d is ProOnboardingDraft => Boolean(d && isValidTrack(d.track)))
    .filter((d) => !d.userId || !userId || d.userId === userId)
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  const first = entries[0];
  if (!first) return null;
  return {
    track: first.track,
    label: first.clubName?.trim() || TRACK_LABELS[first.track],
  };
}

export function readPendingProTrackAfterAuth(): ProTrack | null {
  try {
    const val = sessionStorage.getItem(PENDING_TRACK_KEY);
    return isValidTrack(val) ? val : null;
  } catch {
    return null;
  }
}

export function setPendingProTrackAfterAuth(track: ProTrack | null): void {
  try {
    if (track) sessionStorage.setItem(PENDING_TRACK_KEY, track);
    else sessionStorage.removeItem(PENDING_TRACK_KEY);
  } catch {
    // sessionStorage facultatif
  }
}

export function consumePendingProTrackAfterAuth(): ProTrack | null {
  const val = readPendingProTrackAfterAuth();
  setPendingProTrackAfterAuth(null);
  return val;
}

export function trackProOnboardingEvent(
  _event: string,
  _payload?: Record<string, unknown>
): void {
  // No-op local hook so onboarding flows never block or emit telemetry.
}
