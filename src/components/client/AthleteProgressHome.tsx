import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Award,
  Bell,
  Bookmark,
  CalendarDays,
  Camera,
  Check,
  Dumbbell,
  Flame,
  Palette,
  Plus,
  Settings,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  Zap,
} from 'lucide-react';
import type {
  ClientView,
  Club,
  Member,
  PersonalRecord,
  PulseClubDatabase,
  ScheduleEvent,
} from '../../types/pulseclub';
import {
  ATHLETE_THEME_LIST,
  buildAthleteCalendarWindow,
  computeAthleteStats,
  computeEventMinutes,
  toLocalIso,
  type AthleteThemeId,
  type AthleteThemeTokens,
} from '../../utils/athleteTheme';
import { formatCurrency, formatDateShort } from '../../utils/logic';
import { getMemberAvatar } from '../../utils/seasons';
import { useI18n } from '../../i18n/I18nContext';
import { LOCALE_MAP } from '../../i18n/types';
import { FittedPhrase, FittedText } from '../shared/FittedText';
import { EASE_SMOOTH, Modal } from '../shared/UiPrimitives';
import { computeDaysUntil } from '../../utils/sportsWidgets';
import {
  AmberRadialDialWidget,
  EmeraldCapsuleCountdownGauge,
} from '../sports-ui/GlowGaugeWidgets';
import { EditorialSeasonStatsCard } from '../sports-ui/EditorialSportsPosters';
import { ProAthleteAnalyticsCard } from '../sports-ui/ProAthleteAnalyticsCard';
import { TrainingDetailSheet } from '../sports-ui/TrainingDetailSheet';

type ProgressTab = 'suivi' | 'records' | 'succes' | 'objectif';

export function AthleteProgressHome({
  db,
  member,
  club,
  theme,
  onSelectTheme,
  dailyGoalMinutes,
  onChangeDailyGoal,
  unreadCount,
  attendanceRate,
  myEvents,
  clubMap,
  onChangeView,
  onToggleRegister,
  onOpenAvatarModal,
  onOpenMembershipRequest,
  onAddPr,
  onDeletePr,
  onCompleteQuickLog,
  onNotify,
}: {
  db: PulseClubDatabase;
  member: Member;
  club?: Club;
  theme: AthleteThemeTokens;
  onSelectTheme: (id: AthleteThemeId) => void;
  dailyGoalMinutes: number;
  onChangeDailyGoal: (minutes: number) => void;
  unreadCount: number;
  attendanceRate: number;
  myEvents: ScheduleEvent[];
  clubMap: Record<string, string>;
  onChangeView: (view: ClientView) => void;
  onToggleRegister: (eventId: string, memberId: string) => void;
  onOpenAvatarModal: () => void;
  onOpenMembershipRequest?: () => void;
  onAddPr?: (pr: Omit<PersonalRecord, 'id'>) => void;
  onDeletePr?: (id: string) => void;
  onCompleteQuickLog?: (title: string, durationMinutes: number) => void;
  onNotify?: (message: string, tone?: 'success' | 'info' | 'error') => void;
}) {
  const { locale } = useI18n();
  const dateLocale = LOCALE_MAP[locale].dateLocale;
  const todayIso = useMemo(() => toLocalIso(new Date()), []);
  const [selectedIso, setSelectedIso] = useState<string>(todayIso);
  const [activeTab, setActiveTab] = useState<ProgressTab>('suivi');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [quickSessionTitle, setQuickSessionTitle] = useState('');
  const [quickSessionMinutes, setQuickSessionMinutes] = useState(30);
  const [prExercise, setPrExercise] = useState('');
  const [prValue, setPrValue] = useState('');
  const [detailEvent, setDetailEvent] = useState<ScheduleEvent | null>(null);
  const [dialSessionsGoal, setDialSessionsGoal] = useState<number>(() =>
    Math.max(1, Math.min(7, member.sessionsGoalPerWeek || 3))
  );
  const [prUnit, setPrUnit] = useState('kg');

  const activeDayRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    activeDayRef.current?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [selectedIso]);

  const calendarDays = useMemo(
    () => buildAthleteCalendarWindow(db.events, db.attendance, member.id, dateLocale, 5, 8),
    [db.events, db.attendance, member.id, dateLocale]
  );

  const stats = useMemo(() => computeAthleteStats(db, member.id), [db, member.id]);

  // Real events registered on the selected day
  const dayEvents = useMemo(
    () => myEvents.filter((ev) => ev.date === selectedIso),
    [myEvents, selectedIso]
  );

  // Real attendance records on the selected day
  const dayAttendance = useMemo(
    () =>
      db.attendance.filter(
        (a) => a.memberId === member.id && a.date === selectedIso && a.status === 'present'
      ),
    [db.attendance, member.id, selectedIso]
  );

  // All local quick-logged minutes saved per date/member in localStorage for instant feedback
  const [localQuickLogs, setLocalQuickLogs] = useState<
    { id: string; date: string; category: string; title: string; minutes: number }[]
  >(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(`pulseclub_athlete_logs_${member.id}`);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const addLocalQuickLog = (category: string, title: string, minutes: number) => {
    const entry = {
      id: `ql-${Date.now()}`,
      date: selectedIso,
      category,
      title: title.trim() || `Séance ${category}`,
      minutes: Math.max(5, Math.min(240, Math.round(minutes))),
    };
    setLocalQuickLogs((prev) => {
      const next = [entry, ...prev].slice(0, 60);
      try {
        window.localStorage.setItem(`pulseclub_athlete_logs_${member.id}`, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    onCompleteQuickLog?.(entry.title, entry.minutes);
    onNotify?.(`${entry.minutes} min ajoutées à « ${entry.category} ».`, 'success');
  };

  // Build 3+ vibrant category cards mapped cleanly to the athlete's real disciplines
  const categoryColors = [theme.cat1Bg, theme.cat2Bg, theme.cat3Bg, theme.catExtraBg];
  const categoryIcons = [Zap, Target, Dumbbell, Activity];

  const categories = useMemo(() => {
    const defaults = ['Technique', 'Tactique', 'Forme'];
    const labels: string[] =
      member.disciplines && member.disciplines.length > 0
        ? [
            ...member.disciplines.slice(0, 3),
            ...defaults.slice(Math.min(3, member.disciplines.length)),
          ]
        : defaults;

    const dayLogs = localQuickLogs.filter((l) => l.date === selectedIso);

    return labels.slice(0, 4).map((label, idx) => {
      const norm = label.toLowerCase();
      // Sum real minutes from registered events on selected day matching this discipline (or index fallback)
      const matchingEvents = dayEvents.filter((ev) => {
        const dNorm = (ev.discipline || '').toLowerCase();
        if (member.disciplines.length > 0) return dNorm === norm;
        if (idx === 0) return ev.kind === 'cours';
        if (idx === 1) return ev.kind === 'tournoi';
        return ev.kind === 'libre';
      });
      const eventMinutes = matchingEvents.reduce((s, ev) => s + computeEventMinutes(ev), 0);

      // Sum attendance records on selected day if no matching event was counted for that attendance
      const countedEventIds = new Set(matchingEvents.map((e) => e.id));
      const extraAttCount = dayAttendance.filter(
        (a) =>
          (a.discipline || '').toLowerCase() === norm && (!a.eventId || !countedEventIds.has(a.eventId))
      ).length;
      const attMinutes = extraAttCount * 45;

      // Sum local quick logs matching this category
      const logMinutes = dayLogs
        .filter((l) => l.category.toLowerCase() === norm)
        .reduce((s, l) => s + l.minutes, 0);

      return {
        id: `cat-${idx}`,
        label,
        minutes: eventMinutes + attMinutes + logMinutes,
        color: categoryColors[idx % categoryColors.length],
        icon: categoryIcons[idx % categoryIcons.length],
        sessionCount: matchingEvents.length + extraAttCount,
      };
    });
  }, [dayAttendance, dayEvents, localQuickLogs, member.disciplines, selectedIso, theme.cat1Bg, theme.cat2Bg, theme.cat3Bg, theme.catExtraBg]);

  const totalDayMinutes = useMemo(() => {
    const sumCats = categories.reduce((s, c) => s + c.minutes, 0);
    // Include any quick logs or events not matched to the top cards
    const extraEventMins = dayEvents
      .filter((ev) => !categories.some((c) => c.label.toLowerCase() === (ev.discipline || '').toLowerCase()))
      .reduce((s, ev) => s + computeEventMinutes(ev), 0);
    const extraLogsMins = localQuickLogs
      .filter(
        (l) =>
          l.date === selectedIso &&
          !categories.some((c) => c.label.toLowerCase() === l.category.toLowerCase())
      )
      .reduce((s, l) => s + l.minutes, 0);
    return sumCats + extraEventMins + extraLogsMins;
  }, [categories, dayEvents, localQuickLogs, selectedIso]);

  const meterGoal = Math.max(15, dailyGoalMinutes);
  const meterRatio = Math.min(1, totalDayMinutes / meterGoal);
  const meterPct = Math.round(meterRatio * 100);

  const memberPrs = useMemo(
    () => (db.personalRecords || []).filter((p) => p.memberId === member.id),
    [db.personalRecords, member.id]
  );

  const avatarSrc = member.avatarUrl || getMemberAvatar(member);
  const card = db.prepaidCards.find((c) => c.id === member.prepaidCardId || c.memberId === member.id);
  const currency = db.settings.currency;

  const tabs: { id: ProgressTab; label: string }[] = [
    { id: 'suivi', label: 'SUIVI' },
    { id: 'records', label: 'RECORDS' },
    { id: 'succes', label: 'SUCCÈS' },
    { id: 'objectif', label: `${stats.loyaltyPoints > 0 ? stats.loyaltyPoints.toLocaleString(dateLocale) : 'OBJECTIF'}` },
  ];

  const handleAddPrSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(prValue);
    if (!prExercise.trim() || !Number.isFinite(numeric) || numeric <= 0) return;
    onAddPr?.({
      memberId: member.id,
      exercise: prExercise.trim(),
      value: numeric,
      unit: prUnit.trim() || 'kg',
      date: todayIso,
    });
    setPrExercise('');
    setPrValue('');
  };

  return (
    <div
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
      }}
      className="relative overflow-hidden rounded-[32px] border p-4 sm:p-6 md:p-7 transition-colors duration-300 shadow-[0_24px_64px_-24px_rgba(0,0,0,0.45)]"
    >
      {/* Subtle border matching active theme */}
      <div
        aria-hidden="true"
        style={{ borderColor: theme.border }}
        className="pointer-events-none absolute inset-0 rounded-[32px] border"
      />

      <div className="relative z-10 mx-auto max-w-2xl space-y-5 sm:space-y-6">
        {/* 1. Top Profile Bar: Avatar + Level Shield + Flame Streak | Pass + Theme + Bell */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onOpenAvatarModal}
              title="Modifier la photo de profil"
              aria-label="Modifier la photo de profil"
              style={{ borderColor: theme.border, backgroundColor: theme.surface }}
              className="group relative h-11 w-11 sm:h-12 sm:w-12 shrink-0 overflow-hidden rounded-full border cursor-pointer"
            >
              <img
                src={avatarSrc}
                alt={member.fullName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="h-4 w-4" />
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
              {/* Shield Level Badge */}
              <span className="inline-flex items-center gap-1.5 shrink-0">
                <span
                  style={{
                    backgroundColor: theme.shieldBg,
                    color: '#FFFFFF',
                    clipPath: 'polygon(0 0, 100% 0, 100% 72%, 50% 100%, 0 72%)',
                  }}
                  className="inline-flex h-7 w-6 items-center justify-center pb-0.5 font-display text-xs font-extrabold tabular-nums"
                >
                  {stats.level}
                </span>
                <span className="font-display text-xs sm:text-sm font-extrabold tracking-wide uppercase whitespace-nowrap">
                  {stats.rankLabel}
                </span>
              </span>

              {/* Flame Streak */}
              <span
                title="Série de jours actifs"
                className="inline-flex items-center gap-1 shrink-0 font-display text-xs sm:text-sm font-extrabold tabular-nums"
              >
                <Flame
                  style={{ color: theme.primaryAccent }}
                  className="h-4 w-4 shrink-0"
                />
                <span>{stats.streakDays > 0 ? stats.streakDays : stats.presentCount}</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onChangeView('card')}
              aria-label="Ma carte et QR Pass"
              title="Ma carte et QR Pass"
              style={{ backgroundColor: theme.surfaceElevated, color: theme.text }}
              className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full hover:opacity-85 transition cursor-pointer"
            >
              <Bookmark className="h-4.5 w-4.5" />
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Changer le thème et l’objectif"
              title="Changer le thème"
              style={{ backgroundColor: theme.surfaceElevated, color: theme.text }}
              className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full hover:opacity-85 transition cursor-pointer"
            >
              <Palette className="h-4.5 w-4.5" />
            </button>

            <button
              type="button"
              onClick={() => onChangeView('notifications')}
              aria-label="Ouvrir les notifications"
              title="Notifications"
              style={{ backgroundColor: theme.surfaceElevated, color: theme.text }}
              className="relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full hover:opacity-85 transition cursor-pointer"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadCount > 0 && (
                <span
                  style={{ backgroundColor: theme.primaryAccent }}
                  className="absolute top-1.5 end-1.5 h-2.5 w-2.5 rounded-full ring-2 ring-black/30"
                />
              )}
            </button>
          </div>
        </header>

        {/* 2. Large Display Heading + Outlined Horizontal Pill Tabs */}
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <h1 className="font-display text-4xl sm:text-[42px] font-extrabold tracking-[-0.03em] leading-none">
              Progrès
            </h1>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              style={{ color: theme.textMuted }}
              className="text-xs font-semibold hover:opacity-80 transition cursor-pointer whitespace-nowrap"
            >
              Thème : {theme.label}
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Sections du profil athlète"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    borderColor: active ? theme.tabActiveBorder : theme.tabInactiveBorder,
                    color: active ? theme.text : theme.textMuted,
                    backgroundColor: active ? (theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(7,62,70,0.06)') : 'transparent',
                  }}
                  className="inline-flex min-h-[38px] items-center justify-center rounded-full border px-4 sm:px-5 text-[11px] sm:text-xs font-extrabold tracking-[0.06em] uppercase whitespace-nowrap shrink-0 transition cursor-pointer"
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Horizontal Interactive Calendar Strip (with pointed active shield day + red session dots) */}
        <div
          aria-label="Calendrier horizontal des séances"
          className="flex items-stretch gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1"
        >
          {calendarDays.map((day) => {
            const active = day.iso === selectedIso;
            return (
              <button
                key={day.iso}
                ref={active ? activeDayRef : undefined}
                type="button"
                onClick={() => setSelectedIso(day.iso)}
                aria-pressed={active}
                style={{
                  backgroundColor: active ? theme.activeDayBg : theme.surface,
                  color: active ? theme.activeDayText : theme.textMuted,
                  clipPath: active
                    ? 'polygon(0 0, 100% 0, 100% 80%, 50% 100%, 0 80%)'
                    : undefined,
                }}
                className={`relative flex min-w-[54px] sm:min-w-[62px] flex-1 flex-col items-center justify-center pt-3 pb-4 px-2 transition-all cursor-pointer shrink-0 ${
                  active ? 'rounded-t-2xl font-extrabold scale-[1.03]' : 'rounded-2xl hover:opacity-90'
                }`}
              >
                {(day.hasEvent || day.hasAttendance) && (
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: theme.primaryAccent }}
                    className="absolute top-1.5 end-1.5 h-2 w-2 rounded-full"
                  />
                )}
                <span className="font-display text-lg sm:text-xl font-extrabold leading-none tabular-nums">
                  {day.dayNumber}
                </span>
                <span className="mt-1 text-[11px] font-semibold capitalize whitespace-nowrap">
                  {day.weekdayShort}
                </span>
              </button>
            );
          })}
        </div>

        {/* 4. Hero Visual Stage: Left (+ & KPI) | Center Monochrome Athlete Ring | Right Vertical Meter */}
        <div className="relative grid grid-cols-12 items-center gap-2 sm:gap-4 pt-2 pb-1">
          {/* Left column: '+' quick button + giant minutes KPI */}
          <div className="col-span-3 flex flex-col justify-between self-stretch py-2 gap-6 min-w-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setQuickAddOpen(true)}
              aria-label="Ajouter une séance ou réserver"
              title="Ajouter une séance"
              style={{
                backgroundColor: theme.primaryAccent,
                color: theme.primaryAccentText,
                boxShadow: `0 12px 26px -10px ${theme.primaryAccent}99`,
              }}
              className="flex h-13 w-13 sm:h-15 sm:w-15 items-center justify-center rounded-2xl cursor-pointer transition-transform hover:scale-105 shrink-0"
            >
              <Plus className="h-7 w-7 stroke-[2.2]" />
            </motion.button>

            <div className="min-w-0 space-y-1">
              <FittedText
                as="p"
                className="font-display text-[44px] sm:text-[56px] font-extrabold leading-none tracking-[-0.04em] tabular-nums"
              >
                {totalDayMinutes}
              </FittedText>
              <FittedPhrase
                as="p"
                text="MIN ENTRAÎNÉES"
                className="text-[11px] font-extrabold tracking-[0.04em] leading-tight uppercase"
              />
            </div>
          </div>

          {/* Center column: Monochrome Circular Athlete Portrait Ring */}
          <div className="col-span-7 flex items-center justify-center py-2">
            <button
              type="button"
              onClick={onOpenAvatarModal}
              title="Changer votre photo athlète"
              aria-label="Changer votre photo athlète"
              className="group relative flex aspect-square w-full max-w-[235px] sm:max-w-[270px] items-center justify-center rounded-full overflow-hidden cursor-pointer"
              style={{
                backgroundColor: theme.ringOuter,
                boxShadow: theme.isDark
                  ? 'inset 0 0 0 1px rgba(255,255,255,0.06), 0 24px 48px -28px rgba(0,0,0,0.8)'
                  : 'inset 0 0 0 1px rgba(7,62,70,0.10), 0 20px 40px -24px rgba(7,62,70,0.28)',
              }}
            >
              <img
                src={avatarSrc}
                alt={member.fullName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover grayscale contrast-125 opacity-90 transition-transform duration-500 group-hover:scale-105"
              />
              {/* Inner cutout ring echo matching the reference image */}
              <span
                aria-hidden="true"
                style={{
                  backgroundColor: theme.ringInner,
                  opacity: 0.72,
                }}
                className="pointer-events-none absolute h-[40%] w-[40%] rounded-full"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/10"
              />
              <span className="absolute bottom-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-xs whitespace-nowrap">
                Changer la photo
              </span>
            </button>
          </div>

          {/* Right column: Vertical Segmented Graduated Progress Meter + Gear */}
          <div className="col-span-2 flex flex-col items-center justify-between self-stretch py-2 gap-2">
            <span
              style={{ color: theme.textMuted }}
              className="font-mono text-[11px] font-bold tabular-nums whitespace-nowrap"
            >
              100%
            </span>

            <div className="relative flex flex-1 min-h-[150px] sm:min-h-[185px] items-center justify-center gap-1.5">
              {/* Fine tick marks ruler */}
              <div
                aria-hidden="true"
                className="flex h-full flex-col justify-between py-0.5"
              >
                {Array.from({ length: 24 }).map((_, idx) => (
                  <span
                    key={idx}
                    style={{
                      backgroundColor: idx % 4 === 0 ? theme.textMuted : theme.border,
                    }}
                    className={`block rounded-full ${
                      idx % 4 === 0 ? 'h-[1.5px] w-2.5' : 'h-[1px] w-1.5'
                    }`}
                  />
                ))}
              </div>

              {/* Stacked colored progress bar */}
              <div
                role="progressbar"
                aria-valuenow={meterPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Progression vers l’objectif quotidien"
                style={{ backgroundColor: theme.surfaceElevated }}
                className="relative flex h-full w-2.5 sm:w-3 flex-col-reverse overflow-hidden rounded-full"
              >
                {categories.map((cat) => {
                  const pct = Math.max(0, (cat.minutes / meterGoal) * 100);
                  if (pct <= 0) return null;
                  return (
                    <motion.span
                      key={cat.id}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.45, ease: EASE_SMOOTH }}
                      style={{
                        height: `${pct}%`,
                        backgroundColor: cat.color,
                        transformOrigin: 'bottom',
                      }}
                      className="w-full shrink-0"
                    />
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col items-center gap-2">
              <span
                style={{ color: theme.textMuted }}
                className="font-mono text-[11px] font-bold tabular-nums leading-none"
              >
                0
              </span>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Personnaliser le thème et l’objectif"
                title="Personnaliser le thème et l’objectif"
                style={{ color: theme.textMuted }}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:opacity-100 opacity-80 transition cursor-pointer"
              >
                <Settings className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 5. Horizontal Vibrant Category Cards Strip (Technique / Tactique / Forme...) */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory sm:grid sm:grid-cols-3 sm:overflow-visible">
          {categories.slice(0, 3).map((cat) => {
            const CatIcon = cat.icon;
            const isFocused = activeCategoryId === cat.id;
            return (
              <motion.button
                key={cat.id}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() =>
                  setActiveCategoryId((prev) => (prev === cat.id ? null : cat.id))
                }
                style={{
                  backgroundColor: cat.color,
                  color: '#FFFFFF',
                  boxShadow: isFocused ? '0 0 0 2px #FFFFFF inset' : undefined,
                }}
                className="snap-start flex min-w-[152px] sm:min-w-0 flex-1 flex-col justify-between gap-3 rounded-[24px] p-4 text-start transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                <FittedPhrase
                  as="p"
                  text={cat.label}
                  className="font-display text-sm sm:text-[15px] font-bold text-white leading-tight"
                />

                <div className="flex items-center justify-between gap-2.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-white">
                    <CatIcon className="h-5 w-5" />
                  </span>
                  <div className="flex items-baseline justify-end gap-1 min-w-0 flex-1">
                    <FittedText
                      align="end"
                      className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-none tabular-nums"
                    >
                      {cat.minutes}
                    </FittedText>
                    <span className="shrink-0 text-[11px] font-extrabold text-white/85 uppercase whitespace-nowrap">
                      MIN
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* 6. Contextual Tab Content (Clean, minimal, strictly matching chosen theme) */}
        <AnimatePresence mode="wait">
          {activeTab === 'suivi' && (
            <motion.div
              key="tab-suivi"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_SMOOTH }}
              style={{ backgroundColor: theme.surface, borderColor: theme.border }}
              className="rounded-3xl border p-4 sm:p-5 space-y-3.5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-sm sm:text-base font-extrabold">
                    Séances du {formatDateShort(selectedIso)}
                  </h2>
                  <p style={{ color: theme.textMuted }} className="text-xs">
                    {dayEvents.length} réservée{dayEvents.length > 1 ? 's' : ''} · Objectif {meterGoal} min/jour ({meterPct}%)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onChangeView('schedule')}
                  style={{ color: theme.primaryAccent }}
                  className="text-xs font-extrabold whitespace-nowrap cursor-pointer hover:underline"
                >
                  Planning
                </button>
              </div>

              {dayEvents.length === 0 &&
              localQuickLogs.filter((l) => l.date === selectedIso).length === 0 ? (
                <div
                  style={{ borderColor: theme.border }}
                  className="rounded-2xl border border-dashed p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <p style={{ color: theme.textMuted }} className="text-xs sm:text-sm">
                    Aucune séance enregistrée ce jour. Ajoutez un créneau ou logguez votre entraînement.
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setQuickAddOpen(true)}
                      style={{
                        backgroundColor: theme.primaryAccent,
                        color: theme.primaryAccentText,
                      }}
                      className="min-h-[38px] rounded-full px-4 text-xs font-extrabold cursor-pointer whitespace-nowrap"
                    >
                      + Ajouter
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {dayEvents.map((ev) => (
                    <div
                      key={ev.id}
                      style={{ backgroundColor: theme.surfaceElevated }}
                      onClick={() => setDetailEvent(ev)}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl p-3.5 cursor-pointer hover:opacity-95 transition"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold truncate">{ev.title}</p>
                        <p style={{ color: theme.textMuted }} className="text-xs tabular-nums">
                          {ev.startTime}–{ev.endTime} · {ev.discipline} · {(clubMap[ev.clubId] || '').replace('PulseClub ', '')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 self-start sm:self-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailEvent(ev);
                          }}
                          style={{ backgroundColor: theme.primaryAccent, color: theme.primaryAccentText }}
                          className="min-h-[36px] rounded-full px-3.5 text-xs font-bold cursor-pointer hover:opacity-90 whitespace-nowrap"
                        >
                          Détails
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleRegister(ev.id, member.id);
                          }}
                          style={{ borderColor: theme.border, color: theme.text }}
                          className="min-h-[36px] rounded-full border px-3.5 text-xs font-bold cursor-pointer hover:opacity-80 whitespace-nowrap"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  ))}
                  {localQuickLogs
                    .filter((l) => l.date === selectedIso)
                    .map((log) => (
                      <div
                        key={log.id}
                        style={{ backgroundColor: theme.surfaceElevated }}
                        className="flex items-center justify-between gap-3 rounded-2xl p-3.5"
                      >
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold truncate">{log.title}</p>
                          <p style={{ color: theme.textMuted }} className="text-xs">
                            {log.category} · Enregistré manuellement
                          </p>
                        </div>
                        <span className="font-display text-sm font-extrabold tabular-nums whitespace-nowrap">
                          {log.minutes} MIN
                        </span>
                      </div>
                    ))}
                </div>
              )}

              {/* Quick pulse shortcuts row */}
              <div
                style={{ borderColor: theme.border }}
                className="flex flex-wrap items-center gap-2 pt-2 border-t text-xs"
              >
                <button
                  type="button"
                  onClick={() => onChangeView('enrollment')}
                  style={{ backgroundColor: theme.surfaceElevated, color: theme.text }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 font-bold cursor-pointer hover:opacity-85 whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5" style={{ color: theme.primaryAccent }} />
                  <span>Dossier &amp; Attestation</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeView('training')}
                  style={{ backgroundColor: theme.surfaceElevated, color: theme.text }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 font-bold cursor-pointer hover:opacity-85 whitespace-nowrap"
                >
                  <Dumbbell className="h-3.5 w-3.5" />
                  <span>Programme</span>
                </button>
                {onOpenMembershipRequest && (
                  <button
                    type="button"
                    onClick={onOpenMembershipRequest}
                    style={{ backgroundColor: theme.surfaceElevated, color: theme.text }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 font-bold cursor-pointer hover:opacity-85 whitespace-nowrap"
                  >
                    <CalendarDays className="h-3.5 w-3.5" />
                    <span>Coach &amp; Adhésion</span>
                  </button>
                )}
              </div>

              {/* Signature Glowing Gauges Row (Image 1 Emerald Capsule + Image 2 Amber Radial Dial) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 items-center">
                <div
                  style={{ backgroundColor: theme.surfaceElevated }}
                  className="rounded-3xl p-4 flex flex-col items-center justify-center gap-2"
                >
                  <EmeraldCapsuleCountdownGauge
                    kicker="ABONNEMENT"
                    primaryValue={computeDaysUntil(member.endDate)}
                    primaryUnit="JOURS"
                    targetLabel="NIV"
                    targetNumber={stats.level}
                    targetUnit={`${stats.levelProgressPct}% XP`}
                    percent={stats.levelProgressPct}
                    onClick={() => onChangeView('enrollment')}
                  />
                </div>
                <div
                  style={{ backgroundColor: theme.surfaceElevated }}
                  className="rounded-3xl p-4 flex flex-col items-center justify-center gap-2"
                >
                  <AmberRadialDialWidget
                    label="SÉANCES / SEMAINE"
                    value={dialSessionsGoal}
                    min={1}
                    max={7}
                    unit="séances"
                    onChange={(next) => {
                      setDialSessionsGoal(next);
                      onNotify?.(`Objectif affiché ajusté à ${next} séances/semaine.`, 'info');
                    }}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'records' && (
            <motion.div
              key="tab-records"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_SMOOTH }}
              style={{ backgroundColor: theme.surface, borderColor: theme.border }}
              className="rounded-3xl border p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-extrabold flex items-center gap-2">
                  <Trophy className="h-4 w-4" style={{ color: theme.primaryAccent }} />
                  Records personnels ({memberPrs.length})
                </h2>
                <button
                  type="button"
                  onClick={() => onChangeView('progress')}
                  style={{ color: theme.primaryAccent }}
                  className="text-xs font-extrabold cursor-pointer whitespace-nowrap"
                >
                  Détails
                </button>
              </div>

              {/* Image 4: Deep Ocean Pro Athlete Analytics Sheet */}
              <ProAthleteAnalyticsCard
                db={db}
                member={member}
                attendanceRate={attendanceRate}
                totalSessions={stats.presentCount + myEvents.length}
                totalMinutes={totalDayMinutes}
                loyaltyPoints={db.loyaltyPoints?.[member.id] || 0}
                streakCount={stats.streakDays}
              />

              {onAddPr && (
                <form onSubmit={handleAddPrSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    placeholder="Exercice (ex. Squat, 5 km…)"
                    value={prExercise}
                    onChange={(e) => setPrExercise(e.target.value)}
                    style={{
                      backgroundColor: theme.surfaceElevated,
                      borderColor: theme.border,
                      color: theme.text,
                    }}
                    className="sm:col-span-6 min-h-[40px] rounded-xl border px-3 text-xs font-medium outline-none"
                  />
                  <input
                    type="number"
                    placeholder="Valeur"
                    value={prValue}
                    onChange={(e) => setPrValue(e.target.value)}
                    style={{
                      backgroundColor: theme.surfaceElevated,
                      borderColor: theme.border,
                      color: theme.text,
                    }}
                    className="sm:col-span-3 min-h-[40px] rounded-xl border px-3 text-xs font-medium outline-none tabular-nums"
                  />
                  <div className="sm:col-span-3 flex gap-1.5">
                    <input
                      type="text"
                      value={prUnit}
                      onChange={(e) => setPrUnit(e.target.value)}
                      style={{
                        backgroundColor: theme.surfaceElevated,
                        borderColor: theme.border,
                        color: theme.text,
                      }}
                      className="w-16 min-h-[40px] rounded-xl border px-2 text-xs font-bold outline-none text-center"
                    />
                    <button
                      type="submit"
                      style={{ backgroundColor: theme.primaryAccent, color: theme.primaryAccentText }}
                      className="flex-1 min-h-[40px] rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap px-3"
                    >
                      Ajouter
                    </button>
                  </div>
                </form>
              )}

              {memberPrs.length === 0 ? (
                <p style={{ color: theme.textMuted }} className="text-xs sm:text-sm py-3">
                  Aucun record personnel enregistré pour le moment.
                </p>
              ) : (
                <div className="space-y-2">
                  {memberPrs.map((pr) => (
                    <div
                      key={pr.id}
                      style={{ backgroundColor: theme.surfaceElevated }}
                      className="flex items-center justify-between gap-3 rounded-2xl px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold truncate">{pr.exercise}</p>
                        <p style={{ color: theme.textMuted }} className="text-xs">
                          {formatDateShort(pr.date)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-display text-base font-extrabold tabular-nums">
                          {pr.value} {pr.unit}
                        </span>
                        {onDeletePr && (
                          <button
                            type="button"
                            onClick={() => onDeletePr(pr.id)}
                            aria-label="Supprimer le record"
                            style={{ color: theme.textMuted }}
                            className="p-1.5 rounded-lg hover:opacity-100 opacity-70 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'succes' && (
            <motion.div
              key="tab-succes"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_SMOOTH }}
              style={{ backgroundColor: theme.surface, borderColor: theme.border }}
              className="rounded-3xl border p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-extrabold flex items-center gap-2">
                  <Award className="h-4 w-4" style={{ color: theme.primaryAccent }} />
                  Succès &amp; Badges
                </h2>
                <button
                  type="button"
                  onClick={() => onChangeView('badges')}
                  style={{ color: theme.primaryAccent }}
                  className="text-xs font-extrabold cursor-pointer whitespace-nowrap"
                >
                  Tout voir
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: 'Niveau', value: `Niv. ${stats.level}`, unlocked: true },
                  { label: 'Présences', value: `${stats.presentCount}`, unlocked: stats.presentCount > 0 },
                  { label: 'Série', value: `${stats.streakDays} j`, unlocked: stats.streakDays >= 2 },
                  { label: 'Assiduité', value: `${attendanceRate}%`, unlocked: attendanceRate >= 70 },
                ].map((b) => (
                  <div
                    key={b.label}
                    style={{
                      backgroundColor: theme.surfaceElevated,
                      borderColor: b.unlocked ? theme.primaryAccent : theme.border,
                    }}
                    className="rounded-2xl border p-3.5 text-center space-y-1"
                  >
                    <FittedText
                      align="center"
                      className="font-display text-lg font-extrabold tabular-nums"
                    >
                      {b.value}
                    </FittedText>
                    <FittedText
                      align="center"
                      className="text-[11px] font-semibold opacity-75"
                    >
                      {b.label}
                    </FittedText>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'objectif' && (
            <motion.div
              key="tab-objectif"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_SMOOTH }}
              style={{ backgroundColor: theme.surface, borderColor: theme.border }}
              className="rounded-3xl border p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-extrabold">
                    Objectifs &amp; Points fidélité
                  </h2>
                  <p style={{ color: theme.textMuted }} className="text-xs tabular-nums">
                    {stats.xp} XP · Prochain niveau à {stats.nextLevelXp} XP
                  </p>
                </div>
                <span className="font-display text-lg font-extrabold tabular-nums" style={{ color: theme.primaryAccent }}>
                  {stats.levelProgressPct}%
                </span>
              </div>

              <div
                style={{ backgroundColor: theme.surfaceElevated }}
                className="h-2.5 w-full overflow-hidden rounded-full"
              >
                <div
                  style={{
                    width: `${stats.levelProgressPct}%`,
                    backgroundColor: theme.primaryAccent,
                  }}
                  className="h-full rounded-full transition-[width] duration-300"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                <div style={{ backgroundColor: theme.surfaceElevated }} className="rounded-2xl p-3.5">
                  <p style={{ color: theme.textMuted }} className="text-[11px] font-semibold">
                    Objectif semaine
                  </p>
                  <p className="mt-1 font-display text-lg font-extrabold tabular-nums">
                    {myEvents.length}/{member.sessionsGoalPerWeek}
                  </p>
                </div>
                <div style={{ backgroundColor: theme.surfaceElevated }} className="rounded-2xl p-3.5">
                  <p style={{ color: theme.textMuted }} className="text-[11px] font-semibold">
                    Objectif jour
                  </p>
                  <p className="mt-1 font-display text-lg font-extrabold tabular-nums">
                    {meterGoal} min
                  </p>
                </div>
                <div style={{ backgroundColor: theme.surfaceElevated }} className="rounded-2xl p-3.5 col-span-2 sm:col-span-1">
                  <p style={{ color: theme.textMuted }} className="text-[11px] font-semibold">
                    Solde carte
                  </p>
                  <FittedText className="mt-1 font-display text-lg font-extrabold tabular-nums">
                    {card ? formatCurrency(card.balance, currency) : formatCurrency(0, currency)}
                  </FittedText>
                </div>
              </div>

              {/* Image 3 Right: Editorial Cream Season Stats Poster */}
              <div className="max-w-sm mx-auto pt-2">
                <EditorialSeasonStatsCard
                  titleLight="Saison"
                  titleDark="athlète"
                  subtitle="chiffres clés"
                  discipline={member.disciplines?.[0] || 'Basket-ball'}
                  rows={[
                    { labelTop: 'OBJECTIF', labelMain: 'Séances / sem.', value: `${myEvents.length}/${member.sessionsGoalPerWeek}` },
                    { labelTop: 'ASSIDUITÉ', labelMain: 'Présence', value: `${attendanceRate}%` },
                    { labelTop: 'SÉRIE', labelMain: 'Jours actifs', value: stats.streakDays },
                    { labelTop: 'FORME', labelMain: 'Score global', value: Math.round(member.performanceScore || 0) },
                  ]}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Image 5: Dark Action Session Detail Sheet */}
      <TrainingDetailSheet
        open={Boolean(detailEvent)}
        event={detailEvent}
        clubName={detailEvent ? clubMap[detailEvent.clubId] : undefined}
        isBooked={Boolean(detailEvent && detailEvent.registeredMemberIds.includes(member.id))}
        onClose={() => setDetailEvent(null)}
        onToggleRegister={(ev) => onToggleRegister(ev.id, member.id)}
      />

      {/* Theme & Daily Goal Customizer Modal */}
      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Thème & objectif athlète"
        subtitle="Choisissez l’apparence de votre profil et votre objectif quotidien"
        maxWidth="max-w-md"
      >
        <div className="space-y-5">
          <div className="space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-petrol-800">
              Thème visuel
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              {ATHLETE_THEME_LIST.map((preset) => {
                const selected = preset.id === theme.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectTheme(preset.id)}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-start transition cursor-pointer ${
                      selected
                        ? 'border-petrol-900 bg-petrol-50 ring-2 ring-petrol-900/15'
                        : 'border-slate-200 bg-white hover:border-petrol-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex -space-x-1.5 shrink-0">
                        {preset.swatchColors.map((hex) => (
                          <span
                            key={hex}
                            style={{ backgroundColor: hex }}
                            className="h-6 w-6 rounded-full ring-2 ring-white shadow-xs"
                          />
                        ))}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-extrabold text-petrol-950 truncate">
                          {preset.label}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {preset.description}
                        </p>
                      </div>
                    </div>
                    {selected && (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-petrol-900 text-white">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-petrol-800">
                Objectif quotidien
              </p>
              <span className="font-display text-sm font-extrabold text-petrol-950 tabular-nums">
                {dailyGoalMinutes} min
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[30, 45, 60, 90, 120].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onChangeDailyGoal(val)}
                  className={`min-h-[38px] rounded-full px-4 text-xs font-bold cursor-pointer transition tabular-nums ${
                    dailyGoalMinutes === val
                      ? 'bg-petrol-900 text-white'
                      : 'bg-slate-100 text-petrol-900 hover:bg-slate-200'
                  }`}
                >
                  {val} min
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Quick Log / Reserve Session Modal */}
      <Modal
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        title="Ajouter une séance"
        subtitle={`Pour le ${formatDateShort(selectedIso)}`}
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-petrol-900">
              Intitulé (optionnel)
            </label>
            <input
              type="text"
              value={quickSessionTitle}
              onChange={(e) => setQuickSessionTitle(e.target.value)}
              placeholder="Ex. Cardio, technique, renforcement…"
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-petrol-700"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-petrol-900">
              Durée (minutes)
            </label>
            <div className="flex flex-wrap gap-2">
              {[15, 20, 30, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setQuickSessionMinutes(m)}
                  className={`min-h-[36px] rounded-full px-3.5 text-xs font-bold cursor-pointer tabular-nums ${
                    quickSessionMinutes === m
                      ? 'bg-petrol-900 text-white'
                      : 'bg-slate-100 text-petrol-900'
                  }`}
                >
                  {m} min
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 pt-1">
            {categories.slice(0, 3).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  addLocalQuickLog(cat.label, quickSessionTitle, quickSessionMinutes);
                  setQuickSessionTitle('');
                  setQuickAddOpen(false);
                }}
                style={{ backgroundColor: cat.color, color: '#FFFFFF' }}
                className="flex min-h-[44px] items-center justify-between rounded-2xl px-4 text-sm font-extrabold cursor-pointer hover:opacity-95"
              >
                <span>Enregistrer dans {cat.label}</span>
                <span className="tabular-nums">+{quickSessionMinutes} min</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setQuickAddOpen(false);
              onChangeView('schedule');
            }}
            className="w-full min-h-[40px] rounded-xl border border-slate-200 text-xs font-bold text-petrol-800 hover:bg-slate-50 cursor-pointer"
          >
            Ou réserver un créneau au planning
          </button>
        </div>
      </Modal>
    </div>
  );
}
