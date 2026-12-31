import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowRight,
  Award,
  Banknote,
  Bell,
  Building2,
  Calendar,
  Clock,
  CreditCard,
  Dumbbell,
  Flame,
  HeartHandshake,
  MessageSquarePlus,
  Ticket,
  Trophy,
  TrendingUp,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import type { AdminView, PulseClubDatabase, SeasonEventTheme } from '../../types/pulseclub';
import { computeDashboardMetrics, formatCurrency, formatDateShort } from '../../utils/logic';
import { computeCoachBriefing } from '../../utils/psychology';
import { CLUB_IMAGES } from '../../data/seedData';
import { THEME_ASSETS } from '../../data/themeAssets';
import { getClubLogo } from '../../utils/seasons';
import { deriveRoleAssignments, filterRoleAssignments } from '../../utils/roleDirectory';
import { useMergedCoaches } from '../../hooks/useSyncClubId';
import { EASE_SMOOTH, SafeImage } from '../shared/UiPrimitives';
import { SeasonBanner } from '../shared/SeasonBanner';
import { useI18n } from '../../i18n/I18nContext';
import { LOCALE_MAP } from '../../i18n/types';
import { ProfileHomeAds } from '../shared/AdSlotBanner';
import {
  AllocationRingCard,
  ArcGaugeCard,
  EfficiencySparklineCard,
  NotchedDarkOfferCard,
  NotchedHeroProgressCard,
  PillAnalyticsListCard,
  RoadmapProgressCard,
  SceneQuickTile,
  SoftMetricTile,
  SummaryActionPillBar,
  WalletAuraCard,
} from '../shared/BentoReferenceKit';
import {
  AnimatedWaveFillCard,
  DotMatrixPercentCard,
  HatchedRadialSplitCard,
  HatchedSparkWidgetCard,
  LiquidAreaKpiCard,
  SilhouetteProgressWidgetCard,
} from '../shared/EditorialWidgets';

export function DashboardView({
  db,
  selectedClubId,
  onSelectClub,
  onNavigate,
  onOpenNewMember,
  onChangeSeasonTheme,
  onClickAd,
  onOpenAdDetail,
  notifications,
}: {
  db: PulseClubDatabase;
  selectedClubId: string;
  onSelectClub: (id: string) => void;
  onNavigate: (view: AdminView) => void;
  onOpenNewMember: () => void;
  onChangeSeasonTheme?: (theme: SeasonEventTheme) => void;
  onClickAd?: (adId: string) => void;
  onOpenAdDetail?: (adId: string) => void;
  notifications?: PulseClubDatabase['notifications'];
}) {
  const { locale, t } = useI18n();
  const dateLocale = LOCALE_MAP[locale].dateLocale;
  const [gaugeShowAttendance, setGaugeShowAttendance] = useState(true);
  const metrics = computeDashboardMetrics(db, selectedClubId);
  const { coaches: mergedCoaches } = useMergedCoaches(db.coaches || []);
  const coachStats = useMemo(() => {
    const assignments = deriveRoleAssignments({ ...db, coaches: mergedCoaches });
    const scoped = filterRoleAssignments(assignments, {
      role: 'coach',
      clubId: selectedClubId === 'all' ? undefined : selectedClubId,
    });
    const active = scoped.filter((a) => a.isActive).length;
    const total = scoped.length;
    const inactive = Math.max(0, total - active);
    return { active, total, inactive };
  }, [db, mergedCoaches, selectedClubId]);
  const currency = db.settings.currency;

  const axisColor = '#64748B';
  const gridColor = '#E2E8F0';
  const tooltipBg = '#FFFFFF';
  const tooltipBorder = '#E2E8F0';

  const roleNotifications = notifications ?? db.notifications;
  const unreadRoleNotifications = roleNotifications.filter((n) => !n.read);
  const urgentAlerts = unreadRoleNotifications.slice(0, 4);
  const tournaments = db.events.filter((e) => e.kind === 'tournoi').slice(0, 3);
  const featuredTournament = tournaments[0];
  const selectedClub =
    selectedClubId === 'all' ? undefined : db.clubs.find((c) => c.id === selectedClubId);

  const activeMembersPct =
    metrics.totalMembers > 0
      ? Math.round((metrics.activeMembers / metrics.totalMembers) * 100)
      : 0;
  const scopedEnrollments = (db.enrollments || []).filter(
    (e) => selectedClubId === 'all' || e.clubId === selectedClubId
  );
  const totalEnrollmentsCount = scopedEnrollments.length;
  const pendingEnrollmentsCount = scopedEnrollments.filter(
    (e) => e.status === 'en_attente'
  ).length;
  const processedEnrollmentsPct =
    totalEnrollmentsCount === 0
      ? 0
      : Math.round(((totalEnrollmentsCount - pendingEnrollmentsCount) / totalEnrollmentsCount) * 100);

  const revenueSum = Math.max(1, metrics.cashRevenue + metrics.prepaidRevenue + metrics.extrasRevenue);
  const cashPct = Math.round((metrics.cashRevenue / revenueSum) * 100);
  const prepaidPct = Math.round((metrics.prepaidRevenue / revenueSum) * 100);
  const extrasPct = Math.max(0, 100 - cashPct - prepaidPct);

  const todayMeta = useMemo(() => {
    const now = new Date();
    return {
      dayNumber: now.getDate(),
      weekday: new Intl.DateTimeFormat(dateLocale, { weekday: 'short' }).format(now).replace('.', ''),
      monthLabel: new Intl.DateTimeFormat(dateLocale, { month: 'long' }).format(now),
    };
  }, [dateLocale]);

  const sparklinePoints = useMemo(() => {
    const vals = (metrics.monthlyTrend || []).map((p) => Number(p.revenus || 0));
    return vals.length >= 2 && vals.some((v) => v > 0) ? vals : [];
  }, [metrics.monthlyTrend]);

  const hasRevenueTrend = useMemo(
    () => (metrics.monthlyTrend || []).some((p) => Number(p.revenus || 0) > 0),
    [metrics.monthlyTrend]
  );

  const hasClubRevenue = useMemo(
    () =>
      (metrics.revenueByClub || []).some(
        (c) => Number(c.cash || 0) > 0 || Number(c.prepaid || 0) > 0
      ),
    [metrics.revenueByClub]
  );

  const peakRevenue = useMemo(
    () => Math.max(...sparklinePoints, 0),
    [sparklinePoints]
  );

  const roadmapLanes = useMemo(() => {
    const pool = (tournaments.length ? tournaments : db.events).slice(0, 3);
    if (!pool.length) {
      return [
        {
          id: 'default-1',
          label: 'Adhésions actives',
          percent: activeMembersPct,
          offsetPct: 0,
          widthPct: 58,
          tone: 'petrol' as const,
          onClick: () => onNavigate('members'),
        },
        {
          id: 'default-2',
          label: 'Taux de présence',
          percent: metrics.attendanceRate,
          offsetPct: 16,
          widthPct: 54,
          tone: 'soft' as const,
          onClick: () => onNavigate('tracking'),
        },
        {
          id: 'default-3',
          label: 'Validation dossiers',
          percent: processedEnrollmentsPct,
          offsetPct: 6,
          widthPct: 64,
          tone: 'apricot' as const,
          onClick: () => onNavigate('enrollments'),
        },
      ];
    }
    const tones: ('petrol' | 'soft' | 'apricot')[] = ['petrol', 'soft', 'apricot'];
    const offsets = [0, 18, 4];
    const widths = [52, 48, 66];
    return pool.map((ev, idx) => {
      const cap = Math.max(1, ev.capacity || 1);
      const pct = Math.min(100, Math.round((ev.registeredMemberIds.length / cap) * 100));
      return {
        id: ev.id,
        label: ev.title,
        percent: pct,
        offsetPct: offsets[idx % offsets.length],
        widthPct: widths[idx % widths.length],
        tone: tones[idx % tones.length],
        avatars: db.clubs.slice(0, 2).map((c) => getClubLogo(c)),
        onClick: () => onNavigate('schedule'),
      };
    });
  }, [activeMembersPct, db.clubs, db.events, metrics.attendanceRate, onNavigate, processedEnrollmentsPct, tournaments]);

  const axisDates = useMemo(() => {
    const base = new Date();
    return [-2, -1, 0, 1, 2].map((delta) => {
      const d = new Date(base);
      d.setDate(base.getDate() + delta);
      return new Intl.DateTimeFormat(dateLocale, { weekday: 'short', day: 'numeric' })
        .format(d)
        .replace('.', '');
    });
  }, [dateLocale]);

  const disciplineIcons = [Dumbbell, Flame, Activity, Trophy];
  const disciplineRows = metrics.membersByDiscipline.slice(0, 4).map((item, idx) => {
    const pct = metrics.totalMembers > 0 ? Math.round((item.count / metrics.totalMembers) * 100) : 0;
    return {
      id: item.discipline,
      title: item.discipline,
      meta: `${item.count} inscrits`,
      value: `${pct}%`,
      icon: disciplineIcons[idx % disciplineIcons.length],
      onClick: () => onNavigate('clubs'),
    };
  });

  const briefing = computeCoachBriefing(db);
  const clubOptions = [
    { value: 'all', label: `Tous les clubs (${db.clubs.length})` },
    ...db.clubs.map((c) => ({ value: c.id, label: c.name })),
  ];

  return (
    <div className="space-y-6">
      {/* Executive Dashboard Header */}
      <section className="relative overflow-hidden rounded-3xl border border-petrol-900/10 bg-[#FFFDF9] shadow-[0_14px_34px_-22px_rgba(7,62,70,0.16)]">
        {/* Subtle top brand hairline */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-petrol-900 via-petrol-600 to-apricot-500"
        />

        <div className="p-5 sm:p-6 space-y-5">
          {/* Top row: identity + date + actions */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              <div className="relative h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-2xl bg-petrol-900 ring-1 ring-petrol-900/10 shadow-xs">
                <img
                  src={selectedClub ? getClubLogo(selectedClub) : THEME_ASSETS.analytics}
                  alt={selectedClub ? selectedClub.name : 'PulseClub'}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-petrol-800/70 capitalize tabular-nums">
                  <Calendar className="h-3.5 w-3.5 text-apricot-600 shrink-0" />
                  <span>
                    {todayMeta.weekday} {todayMeta.dayNumber} {todayMeta.monthLabel}
                  </span>
                </p>
                <h1 className="font-display text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight text-petrol-950 leading-tight [text-wrap:balance]">
                  {selectedClub
                    ? `Bonjour, ${selectedClub.name.replace('PulseClub ', '')}`
                    : 'Bonjour, Pilotage PulseClub'}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('notifications')}
                aria-label="Ouvrir les notifications"
                title="Ouvrir les notifications"
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl border border-petrol-900/12 bg-white text-petrol-900 hover:bg-petrol-50 hover:border-petrol-900/20 transition cursor-pointer shrink-0"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadRoleNotifications.length > 0 && (
                  <span className="absolute -top-1 -end-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-apricot-500 px-1 text-[11px] font-extrabold text-petrol-950 ring-2 ring-[#FFFDF9] tabular-nums">
                    {unreadRoleNotifications.length > 9 ? '9+' : unreadRoleNotifications.length}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={onOpenNewMember}
                className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-petrol-900 px-5 text-xs sm:text-sm font-bold text-white hover:bg-petrol-800 transition-colors whitespace-nowrap cursor-pointer shadow-xs"
              >
                <UserPlus className="h-4 w-4 text-apricot-400 shrink-0" />
                <span>Nouvel adhérent</span>
              </button>
            </div>
          </div>

          {/* Clean interactive summary strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-2xl border border-petrol-900/8 bg-petrol-50/45 divide-y sm:divide-y-0 sm:divide-x divide-petrol-900/8 rtl:sm:divide-x-reverse overflow-hidden">
            <button
              type="button"
              onClick={() => onNavigate('members')}
              className="group flex items-center justify-between gap-3 px-4 py-3.5 text-start hover:bg-white/80 transition cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-petrol-900/8 text-petrol-800 group-hover:border-petrol-700/30 transition">
                  <Users className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-xl font-extrabold text-petrol-950 tabular-nums leading-none">
                    {metrics.activeMembers}
                  </p>
                  <p className="mt-1 text-xs font-medium text-petrol-800/75 truncate">
                    {metrics.activeMembers > 1 ? 'Adhérents actifs' : 'Adhérent actif'}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-petrol-400 group-hover:text-petrol-800 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5 transition shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('coach_hub')}
              className="group flex items-center justify-between gap-3 px-4 py-3.5 text-start hover:bg-white/80 transition cursor-pointer sm:border-t lg:border-t-0 border-petrol-900/8"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-petrol-900/8 text-emerald-700 group-hover:border-emerald-600/30 transition">
                  <Award className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-xl font-extrabold text-petrol-950 tabular-nums leading-none">
                    {coachStats.active}
                  </p>
                  <p className="mt-1 text-xs font-medium text-petrol-800/75 truncate">
                    {coachStats.active > 1 ? 'Coachs actifs' : 'Coach actif'}
                    {coachStats.inactive > 0 ? ` · ${coachStats.total} total` : ''}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-petrol-400 group-hover:text-petrol-800 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5 transition shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('clubs')}
              className="group flex items-center justify-between gap-3 px-4 py-3.5 text-start hover:bg-white/80 transition cursor-pointer sm:border-t lg:border-t-0 border-petrol-900/8"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-petrol-900/8 text-petrol-800 group-hover:border-petrol-700/30 transition">
                  <Building2 className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-xl font-extrabold text-petrol-950 tabular-nums leading-none">
                    {db.clubs.length}
                  </p>
                  <p className="mt-1 text-xs font-medium text-petrol-800/75 truncate">
                    {db.clubs.length > 1 ? 'Clubs' : 'Club'}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-petrol-400 group-hover:text-petrol-800 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5 transition shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('enrollments')}
              className="group flex items-center justify-between gap-3 px-4 py-3.5 text-start hover:bg-white/80 transition cursor-pointer sm:border-t lg:border-t-0 border-petrol-900/8"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
                    pendingEnrollmentsCount > 0
                      ? 'bg-apricot-50 border-apricot-300 text-apricot-700'
                      : 'bg-white border-petrol-900/8 text-petrol-800 group-hover:border-petrol-700/30'
                  }`}
                >
                  <Clock className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0">
                  <p
                    className={`font-display text-xl font-extrabold tabular-nums leading-none ${
                      pendingEnrollmentsCount > 0 ? 'text-apricot-700' : 'text-petrol-950'
                    }`}
                  >
                    {pendingEnrollmentsCount}
                  </p>
                  <p className="mt-1 text-xs font-medium text-petrol-800/75 truncate">
                    {pendingEnrollmentsCount > 1 ? 'Dossiers en attente' : 'Dossier en attente'}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-petrol-400 group-hover:text-petrol-800 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5 transition shrink-0" />
            </button>
          </div>

          {/* Integrated club scope switcher */}
          <div className="flex items-center gap-1.5 border-t border-petrol-900/8 pt-4 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => onSelectClub('all')}
              aria-pressed={selectedClubId === 'all'}
              className={`inline-flex min-h-[38px] items-center rounded-xl px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedClubId === 'all'
                  ? 'bg-petrol-900 text-white shadow-xs'
                  : 'text-petrol-800 hover:bg-petrol-50'
              }`}
            >
              Tous les clubs
            </button>
            {db.clubs.map((club) => {
              const active = selectedClubId === club.id;
              return (
                <button
                  key={club.id}
                  type="button"
                  onClick={() => onSelectClub(club.id)}
                  aria-pressed={active}
                  className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-petrol-900 text-white shadow-xs'
                      : 'text-petrol-800 hover:bg-petrol-50'
                  }`}
                >
                  <img
                    referrerPolicy="no-referrer"
                    src={getClubLogo(club)}
                    alt=""
                    className="h-4.5 w-4.5 rounded-full object-cover bg-white ring-1 ring-black/10 shrink-0"
                  />
                  <span>{club.name.replace('PulseClub ', '')}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sponsored Homepage Showcase */}
      <ProfileHomeAds
        ads={db.ads}
        audience={selectedClubId === 'all' ? 'admin' : 'club'}
        clubId={selectedClubId === 'all' ? undefined : selectedClubId}
        heading={
          selectedClubId === 'all'
            ? 'Annonces actives sur l’accueil Administrateur'
            : 'Annonces actives pour ce club'
        }
        onClickAd={onClickAd}
        onOpenAdDetail={onOpenAdDetail}
        onOpenAdsSpace={() => onNavigate('ads')}
      />

      {/* Editorial Animated KPI & Chart Studio (Admin & Club) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch min-w-0">
        <div className="lg:col-span-5 min-w-0 flex flex-col">
          <LiquidAreaKpiCard
            title={selectedClub ? `Chiffre · ${selectedClub.name.replace('PulseClub ', '')}` : 'Revenus réseau'}
            unitLabel={currency}
            onUnitClick={() => onNavigate('payments')}
            className="flex-1"
            series={[
              {
                id: '7d',
                label: '7J',
                value: formatCurrency(Math.round(metrics.totalRevenue * 0.28), currency),
                delta: `${metrics.activeMembers} actifs`,
                trend: metrics.attendanceRate > 0 ? `▲ ${metrics.attendanceRate}%` : '0%',
                points: metrics.totalRevenue > 0 ? sparklinePoints.slice(-4) : [],
              },
              {
                id: '30d',
                label: '30J',
                value: formatCurrency(metrics.totalRevenue, currency),
                delta: `${metrics.activeMembers}/${metrics.totalMembers} en règle`,
                trend: activeMembersPct > 0 ? `▲ ${activeMembersPct}%` : '0%',
                points: metrics.totalRevenue > 0 ? sparklinePoints : [],
              },
              {
                id: '90d',
                label: '90J',
                value: formatCurrency(Math.round(metrics.totalRevenue + metrics.totalPrepaidFloat), currency),
                delta: `Prépayé ${formatCurrency(metrics.totalPrepaidFloat, currency)}`,
                trend:
                  metrics.totalRevenue + metrics.totalPrepaidFloat > 0
                    ? `▲ ${Math.min(99, activeMembersPct + 6)}%`
                    : '0%',
                points:
                  metrics.totalRevenue + metrics.totalPrepaidFloat > 0
                    ? sparklinePoints
                    : [],
              },
            ]}
          />
        </div>

        <div className="lg:col-span-7 grid grid-cols-2 gap-3.5 sm:gap-4 min-w-0">
          <HatchedSparkWidgetCard
            title="Présence live"
            value={`${metrics.attendanceRate}% taux moyen`}
            points={
              db.attendance.length >= 2 && metrics.attendanceRate > 0
                ? db.attendance
                    .slice(-7)
                    .map((a) => (a.status === 'present' ? 100 : a.status === 'excuse' ? 50 : 0))
                : []
            }
            icon={Activity}
            tone="dark"
            onClick={() => onNavigate('tracking')}
          />
          <SilhouetteProgressWidgetCard
            title="Couverture membres"
            progressLabel="Adhésions actives"
            percent={activeMembersPct}
            icon={Users}
            onClick={() => onNavigate('members')}
          />
          <DotMatrixPercentCard
            percent={metrics.attendanceRate}
            title="Assiduité séances"
            icon={Flame}
            onClick={() => onNavigate('schedule')}
          />
          <HatchedRadialSplitCard
            title="Répartition flux"
            primaryPercent={cashPct}
            secondaryPercent={prepaidPct}
            primaryLabel="Espèces"
            secondaryLabel="Prépayé"
            icon={CreditCard}
            onClick={() => onNavigate('cash_register')}
          />
        </div>
      </div>

      {/* Liquid Wave Level Strip (Animated Battery-Style KPIs) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 min-w-0">
        <AnimatedWaveFillCard
          label="Membres actifs"
          percent={activeMembersPct}
          subLabel={`${metrics.activeMembers}/${metrics.totalMembers}`}
          tone="orange"
          onClick={() => onNavigate('members')}
        />
        <AnimatedWaveFillCard
          label="Taux de présence"
          percent={metrics.attendanceRate}
          subLabel={`${db.attendance.length} pointages`}
          tone="gargoyle"
          onClick={() => onNavigate('tracking')}
        />
        <AnimatedWaveFillCard
          label="Occupation clubs"
          percent={Math.min(
            100,
            Math.round(
              (metrics.totalMembers /
                Math.max(
                  1,
                  db.clubs.reduce((acc, c) => acc + c.capacity, 0)
                )) *
                100
            )
          )}
          subLabel={`${db.clubs.length} clubs`}
          tone="indigo"
          onClick={() => onNavigate('clubs')}
        />
        <AnimatedWaveFillCard
          label="Dossiers traités"
          percent={processedEnrollmentsPct}
          subLabel={
            totalEnrollmentsCount === 0
              ? '0 dossier'
              : `${pendingEnrollmentsCount} en attente`
          }
          tone="orange"
          onClick={() => onNavigate('enrollments')}
        />
      </div>

      {/* Row 1: Wallet Aura Card (Ref 2) + Arc Dial Gauge (Ref 1) + Analytics Pill List (Ref 1) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch min-w-0">
        <div className={`${disciplineRows.length > 0 ? 'lg:col-span-4' : 'lg:col-span-6'} min-w-0`}>
          <WalletAuraCard
            label={selectedClub ? `Portefeuille · ${selectedClub.city}` : 'Revenus réseau'}
            code={`PC-2026-${(selectedClub?.id || 'MULTI').toUpperCase().slice(0, 8)}`}
            balance={formatCurrency(metrics.totalRevenue, currency)}
            deltaLabel={`${metrics.activeMembers}/${metrics.totalMembers} actifs`}
            icons={[Banknote, CreditCard, Ticket]}
            primaryAction={{
              label: 'Paiements',
              icon: CreditCard,
              onClick: () => onNavigate('payments'),
            }}
            secondaryAction={{
              label: 'Caisse',
              icon: Banknote,
              onClick: () => onNavigate('cash_register'),
            }}
          />
        </div>

        <div className={`${disciplineRows.length > 0 ? 'lg:col-span-4' : 'lg:col-span-6'} min-w-0`}>
          <ArcGaugeCard
            title={gaugeShowAttendance ? 'Taux de présence' : 'Adhérents actifs'}
            subtitle={gaugeShowAttendance ? 'Présences enregistrées' : 'Membres en règle'}
            icon={Activity}
            badgeText={`${metrics.extrasCount} pass extras`}
            percent={gaugeShowAttendance ? metrics.attendanceRate : activeMembersPct}
            valueLabel={`${gaugeShowAttendance ? metrics.attendanceRate : activeMembersPct}%`}
            valueCaption={
              gaugeShowAttendance
                ? `${metrics.expiringSoonCount} expirent bientôt`
                : `${metrics.activeMembers} sur ${metrics.totalMembers}`
            }
            markerLabel={gaugeShowAttendance ? 'Présence' : 'Actifs'}
            toggleActive={gaugeShowAttendance}
            onToggle={() => setGaugeShowAttendance((v) => !v)}
            toggleOnLabel="Prés."
            toggleOffLabel="Actifs"
          />
        </div>

        {disciplineRows.length > 0 && (
          <div className="lg:col-span-4 min-w-0">
            <PillAnalyticsListCard
              title="Disciplines populaires"
              subtitle="Répartition des inscriptions"
              icon={Zap}
              items={disciplineRows}
              onHeaderAction={() => onNavigate('clubs')}
              headerActionLabel="Voir les clubs"
            />
          </div>
        )}
      </div>

      {/* Row 2: Notched Apricot Hero (Ref 6) + Allocation Ring Card (Ref 3) + Summary Bar (Ref 1) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch min-w-0">
        <div className="lg:col-span-5 min-w-0">
          <NotchedHeroProgressCard
            avatarUrl={selectedClub ? getClubLogo(selectedClub) : THEME_ASSETS.groups}
            avatarFallback="PC"
            ownerName={selectedClub ? selectedClub.managerName : 'Direction réseau'}
            ownerRole={selectedClub ? selectedClub.name : `${db.clubs.length} clubs connectés`}
            title={selectedClub ? selectedClub.name : 'Activité multi-clubs'}
            subtitle={briefing.energyHeadline}
            progressLabel="Couverture adhésions actives"
            percent={activeMembersPct}
            options={clubOptions}
            selectedValue={selectedClubId}
            onSelectChange={onSelectClub}
            onSubmit={() => onNavigate('enrollments')}
            cornerButtons={[
              {
                icon: Bell,
                label: 'Notifications',
                onClick: () => onNavigate('notifications'),
              },
              {
                icon: Users,
                label: 'Adhérents',
                onClick: () => onNavigate('members'),
              },
            ]}
          />
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between gap-4 min-w-0">
          <AllocationRingCard
            label="Solde cartes prépayées & encaissements"
            value={formatCurrency(metrics.totalPrepaidFloat, currency)}
            subValue={`${db.prepaidCards.filter((c) => c.status === 'active').length} cartes actives`}
            trendLabel={`${metrics.attendanceRate}% présence`}
            ringPercent={prepaidPct}
            ringValue={formatCurrency(metrics.totalRevenue, currency).replace(/\s*DZD|\s*EUR/, '')}
            ringCaption="Total"
            allocations={[
              {
                id: 'cash',
                label: 'Espèces',
                meta: `${cashPct}% part`,
                percent: cashPct,
                icon: Banknote,
                onClick: () => onNavigate('cash_register'),
              },
              {
                id: 'prepaid',
                label: 'Prépayé',
                meta: `${prepaidPct}% part`,
                percent: prepaidPct,
                icon: CreditCard,
                onClick: () => onNavigate('payments'),
              },
              {
                id: 'extras',
                label: 'Extras',
                meta: `${extrasPct}% part`,
                percent: extrasPct,
                icon: Ticket,
                onClick: () => onNavigate('extras'),
              },
            ]}
          />

          <SummaryActionPillBar
            title={`${(db.groups || []).length} groupes · ${metrics.upcomingTournaments} tournois`}
            subtitle={`${briefing.firstVisitCount} 1re visite · ${briefing.returningSoftlyCount} retours doux`}
            actionLabel="Voir tout"
            onAction={() => onNavigate('groups')}
            onAdd={() => onNavigate('groups')}
            addLabel="Gérer les groupes"
          />
        </div>
      </div>

      {/* Row 3: Roadmap Gantt (Ref 6) + Dark Sparkline (Ref 6) + Notched Dark Featured Card (Ref 4) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch min-w-0">
        <div className="lg:col-span-5 min-w-0">
          <RoadmapProgressCard
            title="Feuille de route & séances"
            ctaLabel="Ajouter"
            onCta={() => onNavigate('schedule')}
            items={roadmapLanes}
            axisLabels={axisDates}
          />
        </div>

        <div className="lg:col-span-3 flex flex-col gap-4 min-w-0">
          <EfficiencySparklineCard
            title="Revenus mensuels"
            subtitle="Tendance réseau"
            peakLabel={formatCurrency(peakRevenue, currency).replace(/\s*DZD|\s*EUR/, '')}
            points={sparklinePoints}
          />
          <SoftMetricTile
            label="Dossiers en attente & retours"
            value={String(pendingEnrollmentsCount + unreadRoleNotifications.length)}
            unit="à traiter"
            icon={Clock}
          />
        </div>

        <div className="lg:col-span-4 min-w-0">
          <NotchedDarkOfferCard
            categoryLabel={featuredTournament?.discipline || 'Compétition'}
            organization={selectedClub?.name || 'PulseClub Réseau'}
            title={featuredTournament?.title || 'Planifier le prochain tournoi'}
            logoIcon={Trophy}
            specs={[
              {
                label: 'Format',
                value: featuredTournament ? 'Tournoi' : 'Libre',
              },
              {
                label: 'Ville',
                value: selectedClub?.city || db.clubs[0]?.city || 'Alger',
              },
              {
                label: 'Date',
                value: featuredTournament ? formatDateShort(featuredTournament.date) : 'À fixer',
              },
            ]}
            description={
              featuredTournament
                ? `${featuredTournament.registeredMemberIds.length} inscrits sur ${featuredTournament.capacity} places. Suivez les matchs et brackets en direct.`
                : 'Ouvrez le planning multi-clubs pour programmer un tournoi, une session spéciale ou un stage intensif.'
            }
            footerValue={
              featuredTournament
                ? `${featuredTournament.registeredMemberIds.length} / ${featuredTournament.capacity} places`
                : `${db.clubs.length} clubs`
            }
            ctaLabel="Ouvrir"
            onCta={() => onNavigate('schedule')}
          />
        </div>
      </div>

      {/* Quick Scene Tiles (Ref Image 1) */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SceneQuickTile
          title="Clubs & Salles"
          subtitle={`${db.clubs.length} sites actifs`}
          icon={Building2}
          tone="petrol"
          onClick={() => onNavigate('clubs')}
        />
        <SceneQuickTile
          title="Feedbacks & Avis"
          subtitle={`${(db.feedbacks || []).length} retours reçus`}
          icon={MessageSquarePlus}
          tone="white"
          onClick={() => onNavigate('feedback')}
        />
        <SceneQuickTile
          title="Tournois & Brackets"
          subtitle={`${(db.tournaments || []).length} tableaux actifs`}
          icon={Trophy}
          tone="apricot"
          onClick={() => onNavigate('tournaments')}
        />
        <SceneQuickTile
          title="Briefing Coach"
          subtitle={`${briefing.dignityPauseCount + briefing.busyOrRecoveryCount} rythme doux`}
          icon={HeartHandshake}
          tone="white"
          onClick={() => onNavigate('coach_hub')}
        />
      </div>

      {/* Seasonal & Event Theme Banner */}
      {onChangeSeasonTheme && (
        <SeasonBanner
          activeTheme={db.settings.seasonTheme}
          onChangeTheme={onChangeSeasonTheme}
        />
      )}

      {/* Charts Grid (hidden completely when there is no data) */}
      {(hasRevenueTrend || hasClubRevenue) && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {hasRevenueTrend && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EASE_SMOOTH }}
              className={`${hasClubRevenue ? 'xl:col-span-7' : 'xl:col-span-12'} bento-surface rounded-[30px] p-5 sm:p-6`}
            >
              <div className="flex items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="font-display text-base font-extrabold text-petrol-950">
                    Évolution des revenus
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Abonnements, extras à la séance, tournois et recharges prépayées
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-petrol-50 px-3 py-1 text-xs font-mono font-bold tabular-nums text-petrol-900">
                  <TrendingUp className="h-3.5 w-3.5" />
                  {formatCurrency(metrics.totalRevenue, currency)}
                </span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics.monthlyTrend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="pulseTealGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F88324" stopOpacity={0.32} />
                        <stop offset="95%" stopColor="#F88324" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="month" stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis
                      width={48}
                      stroke={axisColor}
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`)}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        borderColor: tooltipBorder,
                        borderRadius: '16px',
                        fontSize: '12px',
                      }}
                      formatter={(value: unknown) => [formatCurrency(Number(value), currency), 'Revenus']}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenus"
                      stroke="#F88324"
                      strokeWidth={2.5}
                      fill="url(#pulseTealGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}

          {hasClubRevenue && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05, ease: EASE_SMOOTH }}
              className={`${hasRevenueTrend ? 'xl:col-span-5' : 'xl:col-span-12'} bento-surface rounded-[30px] p-5 sm:p-6`}
            >
              <div className="mb-5">
                <h2 className="font-display text-base font-extrabold text-petrol-950">
                  Recettes par salle &amp; mode de paiement
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Comparaison espèces et cartes prépayées
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.revenueByClub} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="name" stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis
                      width={48}
                      stroke={axisColor}
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`)}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        borderColor: tooltipBorder,
                        borderRadius: '16px',
                        fontSize: '12px',
                      }}
                      formatter={(value: unknown, name: unknown) => [
                        formatCurrency(Number(value), currency),
                        name === 'cash' ? 'Espèces' : 'Carte prépayée',
                      ]}
                    />
                    <Bar dataKey="cash" name="cash" fill="#073e46" radius={[10, 10, 0, 0]} maxBarSize={32} />
                    <Bar dataKey="prepaid" name="prepaid" fill="#F88324" radius={[10, 10, 0, 0]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 flex items-center justify-center gap-6 text-xs text-slate-500">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-petrol-800" />
                  Espèces
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-apricot-500" />
                  Carte prépayée
                </span>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* Priority Alerts & Upcoming Competitions */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="bento-surface rounded-[30px] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-extrabold text-petrol-950">
              Alertes prioritaires
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              data-no-translate="true"
              className="rounded-full bg-petrol-50 px-3 py-1 text-xs font-bold text-petrol-900 hover:bg-petrol-100 cursor-pointer"
            >
              {t(`Tout voir (${unreadRoleNotifications.length})`)}
            </button>
          </div>
          {urgentAlerts.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Aucune alerte non lue pour le moment.
            </p>
          ) : (
            <div className="space-y-2.5">
              {urgentAlerts.map((alert) => (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => onNavigate((alert.actionView as AdminView) || 'notifications')}
                  className="bento-pill-row w-full flex items-start justify-between gap-3 rounded-2xl p-3.5 text-start cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-petrol-950 truncate">
                      {alert.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">
                      {alert.message}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shrink-0 whitespace-nowrap ${
                      alert.severity === 'urgent'
                        ? 'bg-rose-100 text-rose-800'
                        : alert.severity === 'warning'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-white text-slate-600'
                    }`}
                  >
                    {alert.severity === 'urgent' ? 'Urgent' : alert.severity === 'warning' ? 'À suivre' : 'Info'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bento-surface rounded-[30px] overflow-hidden flex flex-col">
          <div className="relative h-36 w-full shrink-0">
            <SafeImage
              src={CLUB_IMAGES.tournament}
              alt="Tournois inter-clubs PulseClub"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-petrol-950/85 via-petrol-950/35 to-transparent" />
            <div className="absolute bottom-3 inset-x-5 text-white">
              <div className="flex items-center gap-1.5 text-xs text-apricot-200">
                <Calendar className="h-3.5 w-3.5" />
                <span>Calendrier compétitions</span>
              </div>
              <h2 data-no-translate="true" className="font-display text-base font-extrabold mt-0.5">
                {t(`${tournaments.length} tournois programmés`)}
              </h2>
            </div>
          </div>
          <div className="p-5 flex-1 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              {tournaments.map((t) => (
                <div key={t.id} className="bento-pill-row flex items-center justify-between gap-3 rounded-full px-4 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="font-bold text-petrol-950 truncate">{t.title}</p>
                    <p className="text-xs text-slate-500">
                      {formatDateShort(t.date)} · {t.discipline}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold tabular-nums text-petrol-900 shrink-0">
                    {t.registeredMemberIds.length}/{t.capacity}
                  </span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-petrol-950 px-5 text-xs font-bold text-white hover:bg-petrol-800 transition-colors cursor-pointer"
            >
              <span>Ouvrir le planning &amp; tournois</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
