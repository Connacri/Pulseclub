import type { Club, Discipline, ScheduleEvent, Tournament } from '../types/pulseclub';

export type UpcomingDiscoveryKind = 'tournoi' | 'programme';

export interface UpcomingDiscoveryItem {
  id: string;
  kind: UpcomingDiscoveryKind;
  title: string;
  discipline: Discipline | string;
  clubName?: string;
  dateIso: string;
  timeLabel?: string;
  targetTimestamp: number;
  imageUrl?: string;
  sourceId: string;
}

export interface UpcomingDiscoveryCollection {
  all: UpcomingDiscoveryItem[];
  visible: UpcomingDiscoveryItem[];
  remainingCount: number;
  totalCount: number;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isLive: boolean;
  isUrgent: boolean;
  compact: string;
}

const ONGOING_GRACE_MS = 90 * 60 * 1000;

/**
 * Parses a local YYYY-MM-DD date and optional HH:MM time into a timestamp.
 */
export function parseUpcomingTargetDate(dateIso?: string, timeHHMM?: string): number | null {
  if (!dateIso || typeof dateIso !== 'string') return null;
  const match = dateIso.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) {
    const parsed = Date.parse(dateIso);
    return Number.isFinite(parsed) ? parsed : null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);

  let hour = 9;
  let minute = 0;
  if (timeHHMM && typeof timeHHMM === 'string') {
    const tm = timeHHMM.trim().match(/^(\d{1,2}):(\d{2})/);
    if (tm) {
      hour = Math.min(23, Math.max(0, Number(tm[1])));
      minute = Math.min(59, Math.max(0, Number(tm[2])));
    }
  }

  const dt = new Date(year, month, day, hour, minute, 0, 0);
  const ts = dt.getTime();
  return Number.isFinite(ts) ? ts : null;
}

/**
 * Formats remaining milliseconds into tabular countdown segments.
 */
export function formatCountdownParts(targetTimestamp: number, nowMs: number): CountdownParts {
  const diff = targetTimestamp - nowMs;
  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isLive: true,
      isUrgent: true,
      compact: 'En cours',
    };
  }

  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  const compact =
    days > 0
      ? `${days}j ${pad(hours)}h ${pad(minutes)}m`
      : `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;

  return {
    days,
    hours,
    minutes,
    seconds,
    isLive: false,
    isUrgent: days === 0 && hours < 12,
    compact,
  };
}

/**
 * Collects real upcoming tournaments and schedule programmes, sorted soonest first.
 * Caps visible slots at `maxVisible` (default 2) and exposes `remainingCount` for "+N".
 */
export function collectUpcomingDiscoveryItems({
  events = [],
  tournaments = [],
  clubs = [],
  nowMs,
  maxVisible = 2,
}: {
  events?: ScheduleEvent[];
  tournaments?: Tournament[];
  clubs?: Pick<Club, 'id' | 'name'>[];
  nowMs: number;
  maxVisible?: number;
}): UpcomingDiscoveryCollection {
  const clubNames = new Map<string, string>();
  clubs.forEach((c) => clubNames.set(c.id, c.name));

  const items: UpcomingDiscoveryItem[] = [];
  const cutoff = nowMs - ONGOING_GRACE_MS;

  tournaments.forEach((t) => {
    if (t.status === 'termine') return;
    if (t.moderationStatus && t.moderationStatus !== 'actif') return;
    const ts = parseUpcomingTargetDate(t.startDate, t.startTime || '10:00');
    if (ts === null || ts < cutoff) return;
    items.push({
      id: `tournoi-${t.id}`,
      sourceId: t.id,
      kind: 'tournoi',
      title: t.title,
      discipline: t.discipline,
      clubName: clubNames.get(t.clubId) || t.venueName,
      dateIso: t.startDate,
      timeLabel: t.startTime,
      targetTimestamp: ts,
      imageUrl: t.imageUrl,
    });
  });

  events.forEach((ev) => {
    if (ev.status && ev.status !== 'actif') return;
    const ts = parseUpcomingTargetDate(ev.date, ev.startTime);
    if (ts === null || ts < cutoff) return;
    items.push({
      id: `event-${ev.id}`,
      sourceId: ev.id,
      kind: ev.kind === 'tournoi' ? 'tournoi' : 'programme',
      title: ev.title,
      discipline: ev.discipline,
      clubName: clubNames.get(ev.clubId),
      dateIso: ev.date,
      timeLabel: ev.startTime,
      targetTimestamp: ts,
      imageUrl: ev.imageUrl,
    });
  });

  items.sort((a, b) => a.targetTimestamp - b.targetTimestamp);

  const safeMax = Math.max(1, maxVisible);
  const visible = items.slice(0, safeMax);
  const remainingCount = Math.max(0, items.length - visible.length);

  return {
    all: items,
    visible,
    remainingCount,
    totalCount: items.length,
  };
}
