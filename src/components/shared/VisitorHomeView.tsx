import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Flame,
  Building2,
  CalendarDays,
  MapPin,
  Megaphone,
  Plus,
  Search,
  ShoppingBag,
  Trophy,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type {
  AdminView,
  AdCampaign,
  Club,
  CoachProfile,
  PulseClubDatabase,
  ScheduleEvent,
  Tournament,
} from '../../types/pulseclub';
import { getDisciplineSurface } from '../../data/courtSurfaces';
import { THEME_ASSETS } from '../../data/themeAssets';
import heroArenaImg from '../../assets/images/visitor_hero_arena_1798806397774.jpg';
import upcomingTournamentImg from '../../assets/images/visitor_upcoming_tournament_1798806396938.jpg';
import upcomingProgramImg from '../../assets/images/visitor_upcoming_program_1798806398602.jpg';
import upcomingChallengeImg from '../../assets/images/visitor_upcoming_challenge_1798806398954.jpg';
import { getDisciplineColor } from '../../utils/disciplineColors';
import { fuzzyFilterByFields } from '../../utils/fuzzySearch';
import { getClubLiveStatus } from '../../utils/geo';
import { isCoachPubliclyVisible } from '../../utils/governance';
import { getHolidayForDate } from '../../utils/holidays';
import { formatCurrency, formatDateShort } from '../../utils/logic';
import { getClubLogo } from '../../utils/seasons';
import { getTodayIsoLocal } from '../../utils/smartReminders';
import { getFormatLabel, getTournamentProgress } from '../../utils/tournaments';
import {
  collectUpcomingDiscoveryItems,
  formatCountdownParts,
} from '../../utils/upcomingCountdown';
import { useMergedClubs, useMergedCoaches } from '../../hooks/useSyncClubId';
import type { ProTrack } from '../../utils/proOnboarding';
import { EntityProfileModal, type ProfileModalTarget } from './EntityProfileModal';
import { FittedText } from './FittedText';
import { ProfileHomeAds } from './AdSlotBanner';
import { ProOnboardingCardsSection } from './ProOnboardingCardsSection';
import { CoachArcCarousel } from './CoachArcCarousel';
import { SafeImage } from './UiPrimitives';

type VisitorSectionFilter =
  | 'all'
  | 'clubs'
  | 'ads'
  | 'coaches'
  | 'programmes'
  | 'tournaments'
  | 'challenges'
  | 'catalog';

interface VisitorHomeViewProps {
  db: PulseClubDatabase;
  resumableProTrack?: { track: ProTrack; label: string } | null;
  onNavigate: (view: AdminView) => void;
  onOpenProOnboarding: (track: ProTrack) => void;
  onOpenMembershipModal: () => void;
  onClickAd: (adId: string) => void;
  onOpenAdDetail: (adId: string) => void;
  onNotify?: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const SECTION_TABS: { id: VisitorSectionFilter; label: string }[] = [
  { id: 'all', label: 'Tout' },
  { id: 'clubs', label: 'Clubs' },
  { id: 'ads', label: 'Annonces' },
  { id: 'coaches', label: 'Coachs' },
  { id: 'programmes', label: 'Programmes' },
  { id: 'tournaments', label: 'Tournois' },
  { id: 'challenges', label: 'Défis' },
  { id: 'catalog', label: 'Catalogue' },
];

export function VisitorHomeView({
  db,
  resumableProTrack,
  onNavigate,
  onOpenProOnboarding,
  onOpenMembershipModal,
  onClickAd,
  onOpenAdDetail,
  onNotify,
}: VisitorHomeViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<VisitorSectionFilter>('all');
  const [profileTarget, setProfileTarget] = useState<ProfileModalTarget>(null);

  const { clubs: mergedClubs } = useMergedClubs(db.clubs || []);
  const { coaches: mergedCoaches } = useMergedCoaches(db.coaches || []);

  const todayIso = useMemo(() => getTodayIsoLocal(), []);
  const now = useMemo(() => new Date(), []);
  const [tickNow, setTickNow] = useState<number>(() => Date.now());

  const clubMap = useMemo(() => {
    const map = new Map<string, Club>();
    mergedClubs.forEach((c) => map.set(c.id, c));
    return map;
  }, [mergedClubs]);

  const publicCoaches = useMemo<CoachProfile[]>(() => {
    return mergedCoaches.filter((c) => isCoachPubliclyVisible(c));
  }, [mergedCoaches]);

  const publicAds = useMemo<AdCampaign[]>(() => {
    return (db.ads || []).filter(
      (ad) =>
        ad.status === 'active' &&
        (!ad.targetAudience?.length ||
          ad.targetAudience.includes('all') ||
          ad.targetAudience.includes('visiteur'))
    );
  }, [db.ads]);

  const upcomingEvents = useMemo<ScheduleEvent[]>(() => {
    return [...(db.events || [])].sort((a, b) =>
      `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
    );
  }, [db.events]);

  const tournaments = useMemo<Tournament[]>(() => db.tournaments || [], [db.tournaments]);

  const publicCatalog = useMemo(() => {
    return (db.catalog || []).filter((item) => item.isPublic !== false);
  }, [db.catalog]);

  // MiniSearch-powered zero-cost fuzzy filtering across all visitor sections
  const filteredClubs = useMemo(() => {
    if (!searchQuery.trim()) return mergedClubs;
    return fuzzyFilterByFields(
      mergedClubs,
      searchQuery,
      (c) => ({
        name: c.name || '',
        city: c.city || '',
        address: c.address || '',
        disciplines: (c.disciplines || []).join(' '),
      }),
      { boost: { name: 4, disciplines: 3, city: 2, address: 1 } }
    );
  }, [mergedClubs, searchQuery]);

  const filteredCoaches = useMemo(() => {
    if (!searchQuery.trim()) return publicCoaches;
    return fuzzyFilterByFields(
      publicCoaches,
      searchQuery,
      (c) => ({
        name: c.name || '',
        specialties: (c.specialties || []).join(' '),
        city: c.city || '',
        bio: c.bio || '',
      }),
      { boost: { name: 4, specialties: 3, city: 2, bio: 1 } }
    );
  }, [publicCoaches, searchQuery]);

  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) return upcomingEvents;
    return fuzzyFilterByFields(
      upcomingEvents,
      searchQuery,
      (ev) => ({
        title: ev.title || '',
        discipline: ev.discipline || '',
        coach: ev.coach || '',
        club: clubMap.get(ev.clubId)?.name || '',
        room: ev.room || '',
      }),
      { boost: { title: 4, discipline: 3, coach: 2, club: 2, room: 1 } }
    );
  }, [upcomingEvents, searchQuery, clubMap]);

  const filteredTournaments = useMemo(() => {
    if (!searchQuery.trim()) return tournaments;
    return fuzzyFilterByFields(
      tournaments,
      searchQuery,
      (t) => ({
        title: t.title || '',
        discipline: t.discipline || '',
        club: clubMap.get(t.clubId)?.name || '',
      }),
      { boost: { title: 4, discipline: 3, club: 2 } }
    );
  }, [tournaments, searchQuery, clubMap]);

  const filteredCatalog = useMemo(() => {
    if (!searchQuery.trim()) return publicCatalog;
    return fuzzyFilterByFields(
      publicCatalog,
      searchQuery,
      (it) => ({
        title: it.title || '',
        category: it.category || '',
        club: clubMap.get(it.clubId)?.name || '',
        creator: it.creatorName || '',
        description: it.description || '',
      }),
      { boost: { title: 4, category: 2, club: 2, creator: 1.5, description: 1 } }
    );
  }, [publicCatalog, searchQuery, clubMap]);

  const showSection = (id: Exclude<VisitorSectionFilter, 'all'>) =>
    activeTab === 'all' || activeTab === id;

  const hasSearch = Boolean(searchQuery.trim());
  const totalSearchHits =
    filteredClubs.length +
    filteredCoaches.length +
    filteredEvents.length +
    filteredTournaments.length +
    filteredCatalog.length;

  const upcomingDiscovery = useMemo(
    () =>
      collectUpcomingDiscoveryItems({
        events: db.events || [],
        tournaments,
        clubs: mergedClubs,
        nowMs: tickNow,
        maxVisible: 2,
      }),
    [db.events, tournaments, mergedClubs, tickNow]
  );

  useEffect(() => {
    if (upcomingDiscovery.totalCount === 0) return;
    const id = window.setInterval(() => {
      setTickNow(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [upcomingDiscovery.totalCount]);

  const scrollToSection = (sectionId: string) => {
    window.requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const scrollToSchedule = () => scrollToSection('visitor-full-schedule');

  const categoryTiles: {
    id: string;
    label: string;
    meta: string;
    image: string;
    onClick: () => void;
    spanMobile?: boolean;
  }[] = [
    {
      id: 'clubs',
      label: 'Clubs',
      meta: `${mergedClubs.length} salle${mergedClubs.length > 1 ? 's' : ''}`,
      image: THEME_ASSETS.themeCardClubs,
      onClick: () => {
        setActiveTab('clubs');
        scrollToSection('visitor-section-clubs');
      },
    },
    {
      id: 'coaches',
      label: 'Coachs',
      meta: `${publicCoaches.length} profil${publicCoaches.length > 1 ? 's' : ''}`,
      image: THEME_ASSETS.themeCardCoach,
      onClick: () => {
        setActiveTab('coaches');
        scrollToSection('visitor-section-coaches');
      },
    },
    {
      id: 'programmes',
      label: 'Programmes',
      meta: `${upcomingEvents.length} séance${upcomingEvents.length > 1 ? 's' : ''}`,
      image: upcomingProgramImg,
      onClick: () => {
        setActiveTab('programmes');
        scrollToSection('visitor-section-programmes');
      },
    },
    {
      id: 'tournaments',
      label: 'Tournois',
      meta: `${tournaments.length} tournoi${tournaments.length > 1 ? 's' : ''}`,
      image: upcomingTournamentImg,
      onClick: () => onNavigate('tournaments'),
    },
    {
      id: 'challenges',
      label: 'Défis',
      meta: 'Classement live',
      image: upcomingChallengeImg,
      onClick: () => onNavigate('challenges'),
      spanMobile: true,
    },
  ];

  const handleOpenMoreUpcoming = () => {
    const nextExtra = upcomingDiscovery.all[upcomingDiscovery.visible.length];
    if (nextExtra?.kind === 'tournoi') {
      onNavigate('tournaments');
      return;
    }
    setActiveTab('programmes');
    scrollToSchedule();
  };

  return (
    <div className="space-y-6">
      {/* 1. Illustrated Visitor Discovery Hero + 5 Category Gateways + 2 Live Countdowns (+N) */}
      <section className="relative overflow-hidden rounded-[28px] bg-[#073E46] text-white shadow-[0_24px_60px_-24px_rgba(7,62,70,0.45)]">
        {/* Generated atmospheric hero illustration blended into deep petrol teal */}
        <img
          src={heroArenaImg}
          alt=""
          referrerPolicy="no-referrer"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-85"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#073E46] via-[#073E46]/88 to-[#073E46]/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#073E46] via-[#073E46]/45 to-[#073E46]/25"
        />

        <div className="relative z-10 p-4 sm:p-6 lg:p-7 space-y-5">
          {/* Editorial title row */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5 min-w-0 max-w-2xl">
              <p className="text-[11px] font-semibold tracking-wide text-[#E6D5B7]">
                Découverte publique · PulseClub
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight [text-wrap:balance]">
                Clubs, coachs, programmes, tournois &amp; défis
              </h1>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-xl">
                Accédez en un geste à tout le réseau public : salles ouvertes, coachs certifiés, séances à venir et compétitions.
              </p>
            </div>
            <p className="text-xs font-medium text-white/75 tabular-nums shrink-0">
              {mergedClubs.length} club{mergedClubs.length > 1 ? 's' : ''} · {publicCoaches.length} coach{publicCoaches.length > 1 ? 's' : ''} · {tournaments.length} tournoi{tournaments.length > 1 ? 's' : ''}
            </p>
          </div>

          {/* 5 Illustrated Quick-Access Gateways to global pages */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 sm:gap-3">
            {categoryTiles.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={tile.onClick}
                className={`group relative overflow-hidden rounded-2xl bg-[#0B4A53]/90 text-left ring-1 ring-white/15 hover:ring-[#FA9D52]/70 transition-all duration-200 cursor-pointer min-h-[96px] sm:min-h-[112px] flex flex-col justify-end p-3 ${
                  tile.spanMobile ? 'col-span-2 sm:col-span-1 min-h-[76px]' : ''
                }`}
              >
                <img
                  src={tile.image}
                  alt={tile.label}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#05292F]/95 via-[#05292F]/55 to-[#05292F]/15"
                />
                <div className="relative z-10 flex items-end justify-between gap-2 w-full">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-extrabold text-white leading-tight truncate">
                      {tile.label}
                    </p>
                    <p className="text-[11px] font-medium text-white/80 tabular-nums truncate mt-0.5">
                      {tile.meta}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#FA9D52] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>

          {/* Upcoming real events/tournaments with live countdowns (max 2 + "+N" overflow gateway) */}
          {upcomingDiscovery.visible.length > 0 && (
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-[#E6D5B7]">
                  Prochainement en direct
                </p>
                <button
                  type="button"
                  onClick={handleOpenMoreUpcoming}
                  className="inline-flex min-h-[32px] items-center gap-1 text-xs font-bold text-white/90 hover:text-[#FA9D52] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Tout le calendrier</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div
                className={`grid gap-2.5 ${
                  upcomingDiscovery.remainingCount > 0
                    ? 'grid-cols-1 md:grid-cols-[1fr_1fr_auto]'
                    : upcomingDiscovery.visible.length === 1
                    ? 'grid-cols-1'
                    : 'grid-cols-1 md:grid-cols-2'
                }`}
              >
                {upcomingDiscovery.visible.map((item) => {
                  const cd = formatCountdownParts(item.targetTimestamp, tickNow);
                  const fallbackArtwork =
                    item.kind === 'tournoi' ? upcomingTournamentImg : upcomingProgramImg;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        item.kind === 'tournoi'
                          ? onNavigate('tournaments')
                          : scrollToSchedule()
                      }
                      className="group relative overflow-hidden rounded-2xl bg-[#05292F]/90 text-left ring-1 ring-white/15 hover:ring-[#FA9D52]/80 transition-all cursor-pointer min-h-[104px] flex items-center gap-3 p-3"
                    >
                      <div className="relative h-20 w-20 sm:h-20 sm:w-24 shrink-0 overflow-hidden rounded-xl bg-[#0B4A53]">
                        <img
                          src={item.imageUrl || fallbackArtwork}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-[11px] font-medium text-[#E6D5B7] truncate">
                          {item.kind === 'tournoi' ? 'Tournoi' : 'Programme'} · {item.discipline}
                          {item.clubName ? ` · ${item.clubName}` : ''}
                        </p>
                        <p className="font-display text-sm sm:text-[15px] font-extrabold text-white leading-snug line-clamp-1">
                          {item.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs pt-0.5">
                          <span
                            className={`inline-flex items-center gap-1 font-mono font-bold tabular-nums ${
                              cd.isLive
                                ? 'text-emerald-300'
                                : cd.isUrgent
                                ? 'text-[#FA9D52]'
                                : 'text-white'
                            }`}
                          >
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                            <span>{cd.compact}</span>
                          </span>
                          <span className="text-white/70 tabular-nums text-[11px]">
                            {formatDateShort(item.dateIso)}
                            {item.timeLabel ? ` · ${item.timeLabel}` : ''}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}

                {upcomingDiscovery.remainingCount > 0 && (
                  <button
                    type="button"
                    onClick={handleOpenMoreUpcoming}
                    aria-label={`Voir les ${upcomingDiscovery.remainingCount} autres événements à venir`}
                    className="group relative overflow-hidden rounded-2xl bg-[#F88324] text-[#0D0F11] hover:bg-[#FA9D52] transition-colors cursor-pointer min-h-[64px] md:min-h-[104px] md:min-w-[126px] px-4 py-3 flex md:flex-col items-center justify-between md:justify-center gap-1.5 shadow-sm"
                  >
                    <img
                      src={THEME_ASSETS.illusHeroHorizon}
                      alt=""
                      referrerPolicy="no-referrer"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
                    />
                    <div className="relative z-10 flex items-center gap-1.5 md:flex-col md:gap-0.5">
                      <span className="inline-flex items-center font-display text-2xl font-extrabold leading-none tabular-nums">
                        <Plus className="h-4.5 w-4.5 stroke-[3]" />
                        {upcomingDiscovery.remainingCount}
                      </span>
                      <span className="text-xs font-extrabold whitespace-nowrap">
                        à venir
                      </span>
                    </div>
                    <ArrowRight className="relative z-10 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Zero-cost MiniSearch Discovery Bar */}
          <div className="flex items-center gap-2.5 rounded-2xl bg-white/95 px-4 py-2.5 text-petrol-950 shadow-md">
            <Search className="h-4.5 w-4.5 shrink-0 text-[#F88324]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un club, un coach, une discipline, une séance, un tournoi…"
              aria-label="Rechercher dans la découverte publique"
              className="flex-1 min-w-0 bg-transparent text-sm font-medium text-petrol-950 placeholder:text-slate-400 outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Effacer la recherche"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Section Filter Tabs */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {SECTION_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 min-h-[38px] rounded-full px-4 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#F88324] text-[#0D0F11] shadow-sm'
                      : 'bg-white/12 text-white/90 hover:bg-white/20 ring-1 ring-white/15'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {hasSearch && totalSearchHits === 0 && (
        <div className="rounded-2xl border border-dashed border-petrol-200 bg-white/80 px-5 py-8 text-center">
          <p className="font-display text-base font-bold text-petrol-950">
            Aucun résultat pour « {searchQuery} »
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Essayez un autre mot-clé, une ville ou une discipline sportive.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-3 min-h-[38px] rounded-full bg-petrol-900 px-4 text-xs font-bold text-white hover:bg-petrol-800 cursor-pointer"
          >
            Réinitialiser la recherche
          </button>
        </div>
      )}

      {/* 2. Annonces & Offres des clubs et partenaires */}
      {showSection('ads') && !hasSearch && (
        <section className="space-y-3">
          {publicAds.length > 0 ? (
            <ProfileHomeAds
              ads={db.ads}
              audience="visiteur"
              heading="Annonces & offres des clubs"
              onClickAd={onClickAd}
              onOpenAdDetail={onOpenAdDetail}
              onOpenAdsSpace={() => onNavigate('ads')}
            />
          ) : (
            <div className="rounded-2xl border border-petrol-200/70 bg-white/90 px-4 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-apricot-100 text-apricot-700">
                  <Megaphone className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-sm sm:text-base font-extrabold text-petrol-950">
                    Annonces &amp; offres partenaires
                  </h2>
                  <p className="text-xs text-slate-500">
                    Consultez l’espace annonces pour voir les promotions publiées par les clubs et sponsors.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('ads')}
                className="shrink-0 min-h-[38px] inline-flex items-center gap-1.5 rounded-full bg-petrol-900 px-4 text-xs font-bold text-white hover:bg-petrol-800 cursor-pointer whitespace-nowrap"
              >
                <span>Voir les annonces</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* 3. Clubs du réseau */}
      {showSection('clubs') && (!hasSearch || filteredClubs.length > 0) && (
        <section id="visitor-section-clubs" className="space-y-3.5 scroll-mt-20">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Building2 className="h-5 w-5 shrink-0 text-[#0B7F8C]" />
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-petrol-950 truncate">
                Clubs du réseau
              </h2>
              <span className="rounded-full bg-petrol-100 px-2.5 py-0.5 text-[11px] font-bold text-petrol-900 tabular-nums">
                {filteredClubs.length}
              </span>
            </div>
          </div>

          {filteredClubs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-petrol-200 bg-white/80 p-6 text-center text-xs text-slate-500">
              Aucun club publié pour le moment.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredClubs.slice(0, activeTab === 'clubs' || hasSearch ? 24 : 6).map((club) => {
                const holiday = getHolidayForDate(db.holidays, todayIso, club.id);
                const live = getClubLiveStatus(club, holiday, now);
                return (
                  <article
                    key={club.id}
                    className="bento-surface group flex flex-col justify-between gap-4 rounded-[26px] p-4 sm:p-5 transition-transform hover:-translate-y-0.5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-petrol-900/10 bg-petrol-50">
                          <SafeImage
                            src={getClubLogo(club)}
                            alt={club.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <h3 className="font-display text-base font-extrabold text-petrol-950 leading-snug line-clamp-1">
                            {club.name}
                          </h3>
                          <p className="flex items-center gap-1 text-xs text-slate-600 truncate">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F88324]" />
                            <span className="truncate">{club.city || 'Ville non précisée'}</span>
                          </p>
                          <div className="flex items-center gap-2 text-[11px] font-bold">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${
                                live.isOpen
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  live.isOpen ? 'bg-emerald-500' : 'bg-slate-400'
                                }`}
                              />
                              {live.isOpen ? 'Ouvert' : 'Fermé'}
                            </span>
                            {club.openingHours && (
                              <span className="truncate text-slate-500 font-medium">
                                {club.openingHours}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {club.disciplines && club.disciplines.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {club.disciplines.slice(0, 3).map((disc) => (
                            <span
                              key={disc}
                              className="rounded-lg bg-petrol-50 px-2.5 py-1 text-[11px] font-bold text-petrol-900"
                            >
                              {disc}
                            </span>
                          ))}
                          {club.disciplines.length > 3 && (
                            <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-600">
                              +{club.disciplines.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setProfileTarget({ kind: 'club', clubId: club.id })}
                        className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-full bg-petrol-900 px-3.5 text-xs font-bold text-white hover:bg-petrol-800 cursor-pointer whitespace-nowrap"
                      >
                        <span>Voir le club</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={onOpenMembershipModal}
                        className="min-h-[40px] inline-flex items-center justify-center rounded-full border border-apricot-300 bg-apricot-50 px-3.5 text-xs font-bold text-petrol-950 hover:bg-apricot-100 cursor-pointer whitespace-nowrap"
                      >
                        Adhérer
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 4. Nos coachs */}
      {showSection('coaches') && (!hasSearch || filteredCoaches.length > 0) && (
        <section id="visitor-section-coaches" className="space-y-3.5 scroll-mt-20">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <UserCheck className="h-5 w-5 shrink-0 text-[#F88324]" />
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-petrol-950 truncate">
                Nos coachs
              </h2>
              <span className="rounded-full bg-apricot-100 px-2.5 py-0.5 text-[11px] font-bold text-petrol-950 tabular-nums">
                {filteredCoaches.length}
              </span>
            </div>
          </div>

          {filteredCoaches.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-petrol-200 bg-white/80 p-6 text-center text-xs text-slate-500">
              Aucun coach publié pour le moment.
            </div>
          ) : (
            <CoachArcCarousel
              coaches={filteredCoaches}
              clubs={mergedClubs}
              currency={db.settings.currency}
              onOpenFullProfile={(coach) =>
                setProfileTarget({ kind: 'coach', coachId: coach.id })
              }
              onRequestCoach={() => onOpenMembershipModal()}
            />
          )}
        </section>
      )}

      {/* 5. Tournois & Compétitions (with overhead sport terrain visuals) */}
      {showSection('tournaments') && (!hasSearch || filteredTournaments.length > 0) && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Trophy className="h-5 w-5 shrink-0 text-[#F88324]" />
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-petrol-950 truncate">
                Tournois &amp; compétitions
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tournaments')}
              className="shrink-0 min-h-[36px] inline-flex items-center gap-1 rounded-full bg-petrol-100 px-3.5 text-xs font-bold text-petrol-900 hover:bg-petrol-200 cursor-pointer whitespace-nowrap"
            >
              <span>Tout voir</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {filteredTournaments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-petrol-200 bg-white/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-slate-600">
                Aucun tournoi programmé pour l’instant. Consultez la page Tournois pour suivre les prochains brackets en direct.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('tournaments')}
                className="shrink-0 min-h-[38px] rounded-full bg-petrol-900 px-4 text-xs font-bold text-white hover:bg-petrol-800 cursor-pointer whitespace-nowrap"
              >
                Ouvrir les tournois
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTournaments.slice(0, activeTab === 'tournaments' || hasSearch ? 12 : 3).map((t) => {
                const surface = getDisciplineSurface(t.discipline);
                const progress = getTournamentProgress(t);
                const club = clubMap.get(t.clubId);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onNavigate('tournaments')}
                    className="group relative overflow-hidden rounded-[26px] text-left shadow-md transition-transform hover:-translate-y-0.5 cursor-pointer min-h-[190px] flex flex-col justify-between p-5 border border-white/15"
                  >
                    <img
                      src={surface.image}
                      alt={t.discipline}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-slate-950/30" />

                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-white/18 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                        {t.discipline}
                      </span>
                      <span className="rounded-lg bg-[#F88324] px-2.5 py-1 text-[11px] font-extrabold text-[#0D0F11]">
                        {getFormatLabel(t.format)}
                      </span>
                    </div>

                    <div className="relative z-10 space-y-1.5 text-white">
                      <h3 className="font-display text-lg font-extrabold leading-tight line-clamp-2">
                        {t.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/85">
                        {club && <span className="truncate">{club.name}</span>}
                        {t.startDate && <span>{formatDateShort(t.startDate)}</span>}
                        <span className="tabular-nums font-bold">
                          {progress.completedMatches}/{progress.totalMatches} matchs
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 6. Défis & Communauté */}
      {showSection('challenges') && !hasSearch && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Flame className="h-5 w-5 shrink-0 text-[#F88324]" />
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-petrol-950 truncate">
                Défis &amp; classement inter-clubs
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('challenges')}
              className="shrink-0 min-h-[36px] inline-flex items-center gap-1 rounded-full bg-petrol-100 px-3.5 text-xs font-bold text-petrol-900 hover:bg-petrol-200 cursor-pointer whitespace-nowrap"
            >
              <span>Explorer</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <button
              type="button"
              onClick={() => onNavigate('challenges')}
              className="bento-surface rounded-[24px] p-4 sm:p-5 text-left space-y-2 hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0B7F8C]">Assiduité mensuelle</span>
                <span className="font-display text-sm font-extrabold text-[#F88324]">+60 pts</span>
              </div>
              <p className="font-display text-base font-extrabold text-petrol-950">
                4 présences validées ce mois-ci
              </p>
              <p className="text-xs text-slate-500">
                Rejoignez un club en tant qu’adhérent pour suivre votre progression et débloquer des récompenses.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('challenges')}
              className="bento-surface rounded-[24px] p-4 sm:p-5 text-left space-y-2 hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0B7F8C]">Multi-clubs</span>
                <span className="font-display text-sm font-extrabold text-[#F88324]">+80 pts</span>
              </div>
              <p className="font-display text-base font-extrabold text-petrol-950">
                Explorateur du réseau
              </p>
              <p className="text-xs text-slate-500">
                {mergedClubs.length} club{mergedClubs.length > 1 ? 's' : ''} et {upcomingEvents.length} séance{upcomingEvents.length > 1 ? 's' : ''} à découvrir.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('challenges')}
              className="relative overflow-hidden rounded-[24px] bg-[#073E46] p-4 sm:p-5 text-left text-white space-y-2 hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#E6D5B7]">Classement live</span>
                <Trophy className="h-4 w-4 text-[#FA9D52]" />
              </div>
              <FittedText
                as="p"
                className="font-display text-base font-extrabold text-white"
              >
                Voir le podium des clubs
              </FittedText>
              <p className="text-xs text-white/75">
                Comparez les performances collectives et les duels en direct.
              </p>
            </button>
          </div>
        </section>
      )}

      {/* 7. Programmes & Séances publiques (aperçu rapide) */}
      {showSection('programmes') && (!hasSearch || filteredEvents.length > 0) && (
        <section id="visitor-section-programmes" className="space-y-3.5 scroll-mt-20">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <CalendarDays className="h-5 w-5 shrink-0 text-[#0B7F8C]" />
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-petrol-950 truncate">
                Programmes &amp; séances à venir
              </h2>
              <span className="rounded-full bg-petrol-100 px-2.5 py-0.5 text-[11px] font-bold text-petrol-900 tabular-nums">
                {filteredEvents.length}
              </span>
            </div>
            <button
              type="button"
              onClick={scrollToSchedule}
              className="shrink-0 min-h-[36px] inline-flex items-center gap-1 rounded-full bg-petrol-100 px-3.5 text-xs font-bold text-petrol-900 hover:bg-petrol-200 cursor-pointer whitespace-nowrap"
            >
              <span>Planning complet</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-petrol-200 bg-white/80 p-6 text-center text-xs text-slate-500">
              Aucune séance publique programmée pour le moment.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.slice(0, activeTab === 'programmes' || hasSearch ? 18 : 6).map((ev) => {
                const club = clubMap.get(ev.clubId);
                const discTheme = getDisciplineColor(ev.discipline);
                const spotsLeft = Math.max(0, (ev.capacity || 0) - (ev.registeredMemberIds?.length || 0));
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={scrollToSchedule}
                    className="bento-surface rounded-[22px] p-4 text-left space-y-2.5 hover:-translate-y-0.5 transition-transform cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${discTheme.badgeClass}`}
                      >
                        {ev.discipline}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 tabular-nums">
                        <Users className="h-3.5 w-3.5" />
                        {spotsLeft} place{spotsLeft > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display text-sm sm:text-base font-extrabold text-petrol-950 line-clamp-1">
                        {ev.title}
                      </h3>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {club?.name || 'Club PulseClub'} · Coach {ev.coach || 'Équipe'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-petrol-900 tabular-nums pt-0.5">
                      <Clock className="h-3.5 w-3.5 text-[#F88324] shrink-0" />
                      <span>
                        {formatDateShort(ev.date)} · {ev.startTime}–{ev.endTime}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 8. Catalogue & offres publiques */}
      {showSection('catalog') && (!hasSearch || filteredCatalog.length > 0) && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <ShoppingBag className="h-5 w-5 shrink-0 text-[#F88324]" />
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-petrol-950 truncate">
                Offres &amp; catalogue
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="shrink-0 min-h-[36px] inline-flex items-center gap-1 rounded-full bg-petrol-100 px-3.5 text-xs font-bold text-petrol-900 hover:bg-petrol-200 cursor-pointer whitespace-nowrap"
            >
              <span>Tout le catalogue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-petrol-200 bg-white/80 p-6 text-center text-xs text-slate-500">
              Aucune offre publique disponible pour le moment.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCatalog.slice(0, activeTab === 'catalog' || hasSearch ? 12 : 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="bento-surface rounded-[22px] p-4 text-left flex flex-col justify-between gap-3 hover:-translate-y-0.5 transition-transform cursor-pointer"
                >
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B7F8C]">
                      {item.category}
                    </span>
                    <h3 className="font-display text-base font-extrabold text-petrol-950 line-clamp-1">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="font-display text-base font-extrabold text-petrol-950 tabular-nums">
                      {formatCurrency(item.price, item.currency)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F88324]">
                      Voir <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 9. Pro onboarding cards cleanly placed after public discovery */}
      {!hasSearch && activeTab === 'all' && (
        <ProOnboardingCardsSection
          headingId="visitor-pro-space-title"
          onOpenProSpace={(track) => onOpenProOnboarding(track)}
          resumableProTrack={resumableProTrack}
        />
      )}

      {/* Full-screen Club / Coach public profile sheet */}
      <EntityProfileModal
        db={db}
        target={profileTarget}
        onClose={() => setProfileTarget(null)}
        canViewContactDetails={true}
        joinClubLabel="Demander une adhésion"
        onJoinClub={() => {
          setProfileTarget(null);
          onOpenMembershipModal();
        }}
        onRequestCoach={() => {
          setProfileTarget(null);
          onOpenMembershipModal();
        }}
        onNotify={onNotify}
      />
    </div>
  );
}
