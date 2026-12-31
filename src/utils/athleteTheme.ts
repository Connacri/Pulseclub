import type { AttendanceRecord, Discipline, PulseClubDatabase, ScheduleEvent } from '../types/pulseclub';
import { computeEventHours } from './logic';

export type AthleteThemeId =
  | 'obsidian'
  | 'pulseclub_light'
  | 'emerald_night'
  | 'ocean_midnight'
  | 'crimson_arena';

export interface AthleteThemeTokens {
  id: AthleteThemeId;
  label: string;
  description: string;
  isDark: boolean;
  bg: string;
  surface: string;
  surfaceElevated: string;
  activeDayBg: string;
  activeDayText: string;
  border: string;
  text: string;
  textMuted: string;
  tabActiveBorder: string;
  tabInactiveBorder: string;
  primaryAccent: string; // e.g. '+' button, red dot, Technique card, active dock circle
  primaryAccentText: string;
  shieldBg: string;
  cat1Bg: string;
  cat2Bg: string;
  cat3Bg: string;
  catExtraBg: string;
  ringOuter: string;
  ringInner: string;
  dockBg: string;
  dockBorder: string;
  dockInactive: string;
  swatchColors: [string, string, string, string];
}

export const ATHLETE_THEMES: Record<AthleteThemeId, AthleteThemeTokens> = {
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian Pro',
    description: 'Noir mat athlétique, corail, bleu cobalt et orange',
    isDark: true,
    bg: '#161719',
    surface: '#212326',
    surfaceElevated: '#2A2D32',
    activeDayBg: '#464A52',
    activeDayText: '#FFFFFF',
    border: 'rgba(255, 255, 255, 0.12)',
    text: '#FFFFFF',
    textMuted: '#9EA3AE',
    tabActiveBorder: '#FFFFFF',
    tabInactiveBorder: 'rgba(255, 255, 255, 0.22)',
    primaryAccent: '#F53B3B',
    primaryAccentText: '#FFFFFF',
    shieldBg: '#C84B31',
    cat1Bg: '#F53B3B',
    cat2Bg: '#4F91F7',
    cat3Bg: '#F97316',
    catExtraBg: '#10B981',
    ringOuter: '#27292E',
    ringInner: '#161719',
    dockBg: '#0D0E10',
    dockBorder: 'rgba(255, 255, 255, 0.08)',
    dockInactive: '#8F95A0',
    swatchColors: ['#161719', '#F53B3B', '#4F91F7', '#F97316'],
  },
  pulseclub_light: {
    id: 'pulseclub_light',
    label: 'PulseClub Clair',
    description: 'Porcelaine chaude, bleu pétrole et abricot',
    isDark: false,
    bg: '#F7F3EB',
    surface: '#FFFDF9',
    surfaceElevated: '#EFE7DA',
    activeDayBg: '#073E46',
    activeDayText: '#FFFFFF',
    border: 'rgba(7, 62, 70, 0.12)',
    text: '#073E46',
    textMuted: '#5C6F73',
    tabActiveBorder: '#073E46',
    tabInactiveBorder: 'rgba(7, 62, 70, 0.22)',
    primaryAccent: '#F88324',
    primaryAccentText: '#0D0F11',
    shieldBg: '#095863',
    cat1Bg: '#073E46',
    cat2Bg: '#0B7F8C',
    cat3Bg: '#F88324',
    catExtraBg: '#10B981',
    ringOuter: '#EAE0D0',
    ringInner: '#F7F3EB',
    dockBg: '#FFFDF9',
    dockBorder: 'rgba(7, 62, 70, 0.14)',
    dockInactive: '#5C6F73',
    swatchColors: ['#F7F3EB', '#073E46', '#0B7F8C', '#F88324'],
  },
  emerald_night: {
    id: 'emerald_night',
    label: 'Émeraude Nocturne',
    description: 'Forêt sombre, émeraude vive et ambre',
    isDark: true,
    bg: '#0E1715',
    surface: '#162420',
    surfaceElevated: '#1F332D',
    activeDayBg: '#275145',
    activeDayText: '#FFFFFF',
    border: 'rgba(167, 243, 208, 0.14)',
    text: '#F4FBF8',
    textMuted: '#91B4A8',
    tabActiveBorder: '#34D399',
    tabInactiveBorder: 'rgba(167, 243, 208, 0.22)',
    primaryAccent: '#10B981',
    primaryAccentText: '#052E22',
    shieldBg: '#059669',
    cat1Bg: '#10B981',
    cat2Bg: '#0EA5E9',
    cat3Bg: '#F59E0B',
    catExtraBg: '#8B5CF6',
    ringOuter: '#1D302B',
    ringInner: '#0E1715',
    dockBg: '#080F0D',
    dockBorder: 'rgba(167, 243, 208, 0.10)',
    dockInactive: '#7FA296',
    swatchColors: ['#0E1715', '#10B981', '#0EA5E9', '#F59E0B'],
  },
  ocean_midnight: {
    id: 'ocean_midnight',
    label: 'Océan Minuit',
    description: 'Nuit profonde, bleu électrique et cyan',
    isDark: true,
    bg: '#0F1626',
    surface: '#172238',
    surfaceElevated: '#21304E',
    activeDayBg: '#2D436D',
    activeDayText: '#FFFFFF',
    border: 'rgba(191, 219, 254, 0.14)',
    text: '#F8FAFF',
    textMuted: '#98AECB',
    tabActiveBorder: '#60A5FA',
    tabInactiveBorder: 'rgba(191, 219, 254, 0.22)',
    primaryAccent: '#3B82F6',
    primaryAccentText: '#FFFFFF',
    shieldBg: '#2563EB',
    cat1Bg: '#3B82F6',
    cat2Bg: '#06B6D4',
    cat3Bg: '#FB7185',
    catExtraBg: '#F59E0B',
    ringOuter: '#1F2D49',
    ringInner: '#0F1626',
    dockBg: '#090E18',
    dockBorder: 'rgba(191, 219, 254, 0.10)',
    dockInactive: '#7F96B5',
    swatchColors: ['#0F1626', '#3B82F6', '#06B6D4', '#FB7185'],
  },
  crimson_arena: {
    id: 'crimson_arena',
    label: 'Arène Carbone',
    description: 'Carbone intense, rouge cramoisi et or',
    isDark: true,
    bg: '#101012',
    surface: '#1B1B1F',
    surfaceElevated: '#26262C',
    activeDayBg: '#42363A',
    activeDayText: '#FFFFFF',
    border: 'rgba(255, 255, 255, 0.12)',
    text: '#FFFFFF',
    textMuted: '#A1A1AA',
    tabActiveBorder: '#EF4444',
    tabInactiveBorder: 'rgba(255, 255, 255, 0.2)',
    primaryAccent: '#EF4444',
    primaryAccentText: '#FFFFFF',
    shieldBg: '#B91C1C',
    cat1Bg: '#EF4444',
    cat2Bg: '#F59E0B',
    cat3Bg: '#8B5CF6',
    catExtraBg: '#22C55E',
    ringOuter: '#222227',
    ringInner: '#101012',
    dockBg: '#09090B',
    dockBorder: 'rgba(255, 255, 255, 0.08)',
    dockInactive: '#8A8A94',
    swatchColors: ['#101012', '#EF4444', '#F59E0B', '#8B5CF6'],
  },
};

export const ATHLETE_THEME_LIST: AthleteThemeTokens[] = [
  ATHLETE_THEMES.obsidian,
  ATHLETE_THEMES.pulseclub_light,
  ATHLETE_THEMES.emerald_night,
  ATHLETE_THEMES.ocean_midnight,
  ATHLETE_THEMES.crimson_arena,
];

const THEME_STORAGE_KEY = 'pulseclub_athlete_theme_v1';
const GOAL_STORAGE_KEY = 'pulseclub_athlete_daily_goal_v1';
const THEME_EVENT = 'pulseclub:athlete-theme-change';

export function loadAthleteThemeId(): AthleteThemeId {
  if (typeof window === 'undefined') return 'obsidian';
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw && raw in ATHLETE_THEMES) return raw as AthleteThemeId;
  } catch {
    // ignore storage errors
  }
  return 'obsidian';
}

export function saveAthleteThemeId(id: AthleteThemeId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, id);
    window.dispatchEvent(new CustomEvent<AthleteThemeId>(THEME_EVENT, { detail: id }));
  } catch {
    // ignore storage errors
  }
}

export function loadAthleteDailyGoalMinutes(): number {
  if (typeof window === 'undefined') return 60;
  try {
    const raw = Number(window.localStorage.getItem(GOAL_STORAGE_KEY));
    if (Number.isFinite(raw) && raw >= 15 && raw <= 300) return Math.round(raw);
  } catch {
    // ignore storage errors
  }
  return 60;
}

export function saveAthleteDailyGoalMinutes(minutes: number): void {
  if (typeof window === 'undefined') return;
  try {
    const safe = Math.max(15, Math.min(300, Math.round(minutes)));
    window.localStorage.setItem(GOAL_STORAGE_KEY, String(safe));
  } catch {
    // ignore storage errors
  }
}

export { THEME_EVENT as ATHLETE_THEME_EVENT };

export interface AthleteCalendarDay {
  iso: string;
  dayNumber: number;
  weekdayShort: string;
  isToday: boolean;
  hasEvent: boolean;
  eventCount: number;
  hasAttendance: boolean;
}

export function buildAthleteCalendarWindow(
  events: ScheduleEvent[],
  attendance: AttendanceRecord[],
  memberId: string,
  dateLocale: string,
  daysBefore = 5,
  daysAfter = 8
): AthleteCalendarDay[] {
  const today = new Date();
  const todayIso = toLocalIso(today);
  const eventCountByDay = new Map<string, number>();
  for (const ev of events) {
    if (ev.registeredMemberIds.includes(memberId)) {
      eventCountByDay.set(ev.date, (eventCountByDay.get(ev.date) || 0) + 1);
    }
  }
  const attendanceDays = new Set(
    attendance
      .filter((a) => a.memberId === memberId && a.status === 'present')
      .map((a) => a.date)
  );

  const fmtWeekday = new Intl.DateTimeFormat(dateLocale, { weekday: 'short' });
  const days: AthleteCalendarDay[] = [];
  for (let delta = -daysBefore; delta <= daysAfter; delta++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + delta);
    const iso = toLocalIso(d);
    const count = eventCountByDay.get(iso) || 0;
    days.push({
      iso,
      dayNumber: d.getDate(),
      weekdayShort: fmtWeekday.format(d).replace('.', ''),
      isToday: iso === todayIso,
      hasEvent: count > 0,
      eventCount: count,
      hasAttendance: attendanceDays.has(iso),
    });
  }
  return days;
}

export function toLocalIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export interface AthleteCategorySlice {
  id: string;
  label: string;
  minutes: number;
  color: string;
  discipline?: Discipline;
  sessionCount: number;
}

export function computeEventMinutes(ev: ScheduleEvent): number {
  const hours = computeEventHours(ev.startTime, ev.endTime);
  return hours > 0 ? Math.round(hours * 60) : 60;
}

export function computeAthleteStats(db: PulseClubDatabase, memberId: string) {
  const presentRecords = db.attendance
    .filter((a) => a.memberId === memberId && a.status === 'present')
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  const uniquePresentDates = Array.from(new Set(presentRecords.map((r) => r.date))).sort((a, b) =>
    a < b ? 1 : -1
  );

  // Consecutive present day streak anchored to today or yesterday
  let streakDays = 0;
  if (uniquePresentDates.length > 0) {
    const todayIso = toLocalIso(new Date());
    const yDate = new Date();
    yDate.setDate(yDate.getDate() - 1);
    const yesterdayIso = toLocalIso(yDate);
    if (uniquePresentDates[0] === todayIso || uniquePresentDates[0] === yesterdayIso) {
      streakDays = 1;
      for (let i = 1; i < uniquePresentDates.length; i++) {
        const prev = new Date(`${uniquePresentDates[i - 1]}T12:00:00`);
        const curr = new Date(`${uniquePresentDates[i]}T12:00:00`);
        const diff = Math.round((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24));
        if (diff === 1) streakDays++;
        else break;
      }
    }
  }

  const loyaltyPoints = db.loyaltyPoints?.[memberId] || 0;
  const totalSessionsPresent = presentRecords.length;
  const totalPrs = (db.personalRecords || []).filter((p) => p.memberId === memberId).length;
  const xp = loyaltyPoints + totalSessionsPresent * 40 + totalPrs * 60;
  const level = Math.max(1, Math.floor(xp / 250) + 1);
  const rankLabel =
    level >= 10
      ? 'ÉLITE'
      : level >= 6
        ? 'ATHLÈTE PRO'
        : level >= 3
          ? 'CHALLENGER'
          : 'ROOKIE';

  return {
    presentCount: totalSessionsPresent,
    streakDays,
    loyaltyPoints,
    xp,
    level,
    rankLabel,
    nextLevelXp: level * 250,
    levelProgressPct: Math.min(100, Math.round(((xp % 250) / 250) * 100)),
  };
}
