import { useEffect, useMemo, useState } from 'react';
import { THEME_ASSETS } from '../../data/themeAssets';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  ChevronRight,
  Clock,
  Compass,
  Dumbbell,
  ExternalLink,
  Home,
  Info,
  Lock,
  LogIn,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  MessageCircle,
  Phone,
  RotateCcw,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Tag,
  Trophy,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type {
  AdCampaign,
  CatalogItem,
  Club,
  Discipline,
  PulseClubDatabase,
  Tournament,
} from '../../types/pulseclub';
import { formatCurrency } from '../../utils/logic';
import { buildAdShareUrl, getActiveAdsForProfile, getAdDaysRemaining, getAdPlacementSpec } from '../../data/adsConfig';
import { getClubLogo } from '../../utils/seasons';
import { ProfileBanner } from '../shared/ProfileBanner';
import { isClubPubliclyVisible, isEventPubliclyVisible } from '../../utils/governance';
import { FreshnessBadge, ClubVerificationBadge } from '../shared/FreshnessBadge';
import { EASE_SMOOTH, EmptyState, Modal, SafeImage } from '../shared/UiPrimitives';
import { AutoImageCarousel } from '../shared/AutoImageCarousel';
import { LanguageSwitcher } from '../shared/LanguageSwitcher';
import { useI18n } from '../../i18n/I18nContext';
import { ClubsMapView } from '../shared/ClubsMapView';
import { CatalogView } from '../shared/CatalogView';
import { AdDetailPage } from '../shared/AdDetailPage';
import { GhibliBackdrop } from '../shared/GhibliBackdrop';
import { AboutForslogView } from '../shared/AboutForslogView';
import { PulseClubLogo } from '../shared/PulseClubLogo';
import { ShareTicketModal, type ShareTicketPayload } from '../shared/ShareTicketModal';
import { TimedAdOverlay } from '../shared/TimedAdOverlay';
import { CoCreationBanner } from '../shared/CoCreationBanner';
import { EditorialTicketCard, StyledEntityProfileCard } from '../shared/EditorialWidgets';
import { SportsGalleryCarousel } from './SportsGalleryCarousel';
import { AlgerianLawsSection } from '../shared/AlgerianLawsSection';
import { PRIVACY_CLAUSES } from '../../data/privacyClauses';
import { FORSLOG_INFO, useForslogGithubStats } from '../../data/forslogInfo';
import { useAppearance } from '../../contexts/AppearanceContext';
import { isFeatureVisibleForRole } from '../../utils/featureVisibility';
import {
  BackdropMedia,
  IllustratedCardMedia,
  LottieMotion,
} from '../shared/MediaMotion';
import { AmbientAudioToggle } from '../shared/AmbientAudioToggle';
import { preloadImages } from '../../utils/imageCache';

type VisitorTab = 'home' | 'clubs' | 'catalog' | 'schedule' | 'tournaments';

interface PublicVisitorShellProps {
  db: PulseClubDatabase;
  selectedAdId: string | null;
  onOpenAdDetail: (adId: string) => void;
  onCloseAdDetail: () => void;
  onClickAd: (adId: string) => void;
  onReportAd: (ad: AdCampaign, reason: string) => void;
  onRequestAuth: () => void;
  onSaveLocalCatalogItem: (item: CatalogItem) => void;
  onDeleteLocalCatalogItem: (itemId: string) => void;
  onToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
  onOpenCoCreation?: () => void;
  onOpenProSpace?: (track?: 'adherent' | 'club' | 'coach') => void;
  resumableProTrack?: { track: 'adherent' | 'club' | 'coach'; label: string } | null;
}

const TAB_TO_HASH: Record<VisitorTab, string> = {
  home: '#accueil',
  clubs: '#clubs',
  catalog: '#catalogue',
  schedule: '#planning',
  tournaments: '#tournois',
};

const HASH_TO_TAB: Record<string, VisitorTab> = {
  '': 'home',
  '#': 'home',
  '#accueil': 'home',
  '#clubs': 'clubs',
  '#catalogue': 'catalog',
  '#planning': 'schedule',
  '#tournois': 'tournaments',
};

function readInitialVisitorTab(): VisitorTab {
  try {
    const hash = window.location.hash.toLowerCase();
    return HASH_TO_TAB[hash] || 'home';
  } catch {
    return 'home';
  }
}

const VISITOR_TABS: Array<{ id: VisitorTab; label: string; shortLabel: string; icon: typeof Home }> = [
  { id: 'home', label: 'Accueil', shortLabel: 'Accueil', icon: Home },
  { id: 'clubs', label: 'Clubs & Carte', shortLabel: 'Clubs', icon: Compass },
  { id: 'catalog', label: 'Catalogue', shortLabel: 'Catalogue', icon: Store },
  { id: 'schedule', label: 'Planning', shortLabel: 'Planning', icon: CalendarDays },
  { id: 'tournaments', label: 'Tournois', shortLabel: 'Tournois', icon: Trophy },
];

export function PublicVisitorShell({
  db,
  selectedAdId,
  onOpenAdDetail,
  onCloseAdDetail,
  onClickAd,
  onReportAd,
  onRequestAuth,
  onSaveLocalCatalogItem,
  onDeleteLocalCatalogItem,
  onToast,
  onOpenCoCreation,
  onOpenProSpace,
  resumableProTrack,
}: PublicVisitorShellProps) {
  const { isRtl } = useI18n();
  const { getClubStyle } = useAppearance();
  const githubStats = useForslogGithubStats();
  const [tab, setTab] = useState<VisitorTab>(() => readInitialVisitorTab());
  const [scheduleClubFilter, setScheduleClubFilter] = useState<string>('all');
  const [scheduleDiscFilter, setScheduleDiscFilter] = useState<string>('all');
  const [shareTicket, setShareTicket] = useState<ShareTicketPayload | null>(null);

  const visibleVisitorTabs = useMemo(
    () =>
      VISITOR_TABS.filter((item) =>
        isFeatureVisibleForRole(db.settings.featureVisibility, 'visiteur', item.id)
      ),
    [db.settings.featureVisibility]
  );

  useEffect(() => {
    if (
      tab !== 'home' &&
      !isFeatureVisibleForRole(db.settings.featureVisibility, 'visiteur', tab)
    ) {
      setTab('home');
    }
  }, [tab, db.settings.featureVisibility]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#co-creation') return;
      const mapped = HASH_TO_TAB[hash];
      if (mapped) {
        setTab(mapped);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Warm key visitor hero & tab illustrations into memory/Cache API on idle
  useEffect(() => {
    void preloadImages(
      [
        THEME_ASSETS.illusHeroHorizon,
        THEME_ASSETS.illusClubsInterior,
        THEME_ASSETS.illusScheduleSession,
        THEME_ASSETS.illusTournamentsNight,
        THEME_ASSETS.themeCardMember,
        THEME_ASSETS.themeCardCoach,
        THEME_ASSETS.themeCardCatalog,
      ],
      'low'
    );
  }, []);

  const openAppShareTicket = () => {
    setShareTicket({
      kindLabel: 'Club partenaire',
      title: 'PulseClub — Multi-Clubs & Abonnements',
      subtitle: 'Découvrez nos clubs, séances publiques, tournois et offres partenaires.',
      metaLine: `${db.clubs.length} clubs · ${allDisciplines.length} disciplines · ${publishedAds.length} annonces`,
      badgeText: 'Accès libre',
      code: 'PULSECLUB-INVITE',
      shareUrl: `${window.location.origin}${window.location.pathname}`,
    });
  };

  const openAdShareTicket = (ad: AdCampaign) => {
    const club = ad.clubId ? clubMap.get(ad.clubId) : undefined;
    const daysLeft = getAdDaysRemaining(ad.endsAt);
    setShareTicket({
      kindLabel: 'Annonce publiée',
      title: ad.title,
      subtitle: ad.subtitle,
      metaLine: `${ad.advertiserName} · ${club ? club.name : 'Tout le réseau'}`,
      badgeText: daysLeft > 0 ? `Active · ${daysLeft} j` : 'Publiée',
      promoCode: ad.promoCode || undefined,
      code: ad.referenceCode,
      imageUrl: ad.imageUrl || undefined,
      shareUrl: buildAdShareUrl(ad.referenceCode),
    });
  };

  const openTournamentShareTicket = (t: Tournament) => {
    const club = clubMap.get(t.clubId);
    setShareTicket({
      kindLabel: 'Tournoi officiel',
      title: t.title,
      subtitle: `${t.discipline} · ${t.standardRef}${t.prizePool ? ` · ${t.prizePool}` : ''}`,
      metaLine: `${club?.name || 'PulseClub'} · Début : ${t.startDate}`,
      badgeText: t.entryFee > 0 ? formatCurrency(t.entryFee, currency) : 'Gratuit',
      code: `TRN-${t.id.slice(-6).toUpperCase()}`,
      imageUrl: t.imageUrl || undefined,
      shareUrl: `${window.location.origin}${window.location.pathname}?tournament=${encodeURIComponent(t.id)}`,
    });
  };

  const [aboutOpen, setAboutOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const currency = db.settings.currency;

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const mq = window.matchMedia('(min-width: 1024px)');
    const onMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    mq.addEventListener('change', onMediaChange);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      mq.removeEventListener('change', onMediaChange);
    };
  }, [mobileMenuOpen]);

  const publicClubs = useMemo(
    () => db.clubs.filter((c) => isClubPubliclyVisible(c)),
    [db.clubs]
  );

  const clubMap = useMemo(() => {
    const m = new Map<string, Club>();
    publicClubs.forEach((c) => m.set(c.id, c));
    return m;
  }, [publicClubs]);

  // Only show active, in-date ads targeting unauthenticated visitors (all or visiteur)
  const publishedAds = useMemo(
    () => getActiveAdsForProfile(db.ads, 'visiteur'),
    [db.ads]
  );

  // Top banner ads shown inline at the top of the visitor homepage
  const topBannerAds = useMemo(
    () => publishedAds.filter((ad) => !ad.displayMode || ad.displayMode === 'banner_top'),
    [publishedAds]
  );

  const selectedAd: AdCampaign | undefined = useMemo(
    () => (selectedAdId ? publishedAds.find((a) => a.id === selectedAdId) : undefined),
    [selectedAdId, publishedAds]
  );

  const allDisciplines = useMemo(() => {
    const s = new Set<Discipline>();
    publicClubs.forEach((c) => c.disciplines.forEach((d) => s.add(d)));
    db.events.forEach((e) => s.add(e.discipline));
    return Array.from(s);
  }, [publicClubs, db.events]);

  const upcomingEvents = useMemo(
    () =>
      [...db.events]
        .filter((e) => isEventPubliclyVisible(e, db.clubs))
        .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`))
        .filter((e) => {
          if (scheduleClubFilter !== 'all' && e.clubId !== scheduleClubFilter) return false;
          if (scheduleDiscFilter !== 'all' && e.discipline !== scheduleDiscFilter) return false;
          return true;
        }),
    [db.events, db.clubs, scheduleClubFilter, scheduleDiscFilter]
  );

  const publicTournaments = useMemo(
    () =>
      (db.tournaments || []).filter(
        (t) =>
          t.moderationStatus !== 'pause' &&
          t.moderationStatus !== 'suspendu' &&
          t.moderationStatus !== 'revoque'
      ),
    [db.tournaments]
  );

  const openTab = (next: VisitorTab) => {
    setMobileMenuOpen(false);
    onCloseAdDetail();
    setTab(next);
    try {
      const nextHash = TAB_TO_HASH[next];
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`);
      }
    } catch {
      // ignore history errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isLocalEmptyPreview =
    publicClubs.length === 0 &&
    upcomingEvents.length === 0 &&
    publicTournaments.length === 0;

  const renderPublishedAdCard = (ad: AdCampaign, compact = false) => {
    const daysLeft = getAdDaysRemaining(ad.endsAt);
    const club = ad.clubId ? clubMap.get(ad.clubId) : undefined;
    const spec = getAdPlacementSpec(ad.placement);
    return (
      <button
        key={ad.id}
        type="button"
        onClick={() => {
          onClickAd(ad.id);
          onOpenAdDetail(ad.id);
        }}
        className={`group text-left w-full rounded-3xl overflow-hidden bg-white dark:bg-[#073e46] border border-petrol-900/10 dark:border-white/10 shadow-sm hover:shadow-xl hover:border-apricot-400/60 transition-all cursor-pointer flex ${
          compact ? 'flex-col' : 'flex-col sm:flex-row'
        }`}
      >
        <div
          className={`relative overflow-hidden bg-petrol-900 shrink-0 ${
            compact ? 'h-44 w-full' : 'h-48 sm:h-auto sm:w-56'
          }`}
        >
          <SafeImage
            src={ad.imageUrl || THEME_ASSETS.catalogDefault}
            alt={ad.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute top-3 start-3 inline-flex items-center gap-1 rounded-full bg-petrol-950/80 px-2.5 py-1 text-[11px] font-bold text-apricot-300 backdrop-blur-sm">
            <Sparkles className="h-3 w-3" />
            <span>Sponsorisé</span>
          </span>
          {ad.promoCode && (
            <span className="absolute bottom-3 start-3 inline-flex items-center gap-1 rounded-full bg-apricot-500 px-2.5 py-1 text-[11px] font-extrabold text-petrol-950 shadow-sm">
              <Tag className="h-3 w-3" />
              <span className="font-mono">{ad.promoCode}</span>
            </span>
          )}
        </div>

        <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-petrol-600 dark:text-apricot-300">
              <span>{ad.advertiserName}</span>
              <span className="opacity-40">·</span>
              <span>{club ? club.name : 'Tout le réseau'}</span>
              <span className="opacity-40">·</span>
              <span className="text-slate-500 dark:text-slate-400">{spec.shortLabel}</span>
            </div>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-petrol-950 dark:text-white leading-snug line-clamp-2 group-hover:text-petrol-700 dark:group-hover:text-apricot-300 transition-colors">
              {ad.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
              {ad.subtitle}
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/10">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {daysLeft > 0 ? `Active · ${daysLeft} j` : 'Publiée'}
            </span>
            <div className="flex items-center gap-1.5">
              <span
                role="button"
                tabIndex={0}
                aria-label="Partager le ticket"
                onClick={(e) => {
                  e.stopPropagation();
                  openAdShareTicket(ad);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    openAdShareTicket(ad);
                  }
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-petrol-900/12 bg-white text-petrol-800 hover:bg-petrol-50 hover:text-apricot-600 transition dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
              >
                <Share2 className="h-3.5 w-3.5" />
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-apricot-100 px-3 py-1.5 text-xs font-bold text-petrol-900 group-hover:bg-apricot-500 group-hover:text-petrol-950 transition-colors dark:bg-apricot-500/20 dark:text-apricot-300">
                <span>{ad.ctaLabel || 'Voir l’offre'}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="relative min-h-dvh flex flex-col bg-[#F7F3EB] text-petrol-950 dark:bg-[#062328] dark:text-slate-100">
      <GhibliBackdrop enabled darkMode={Boolean(db.settings.darkMode)} />

      {/* Clean Public Visitor Header (NO role selector, NO internal tools) */}
      <header className="sticky top-0 z-30 h-14 sm:h-16 border-b border-petrol-900/10 bg-white/92 backdrop-blur-xl dark:border-white/10 dark:bg-[#1A1E36]/92 px-3 sm:px-6">
        <div className="max-w-[1440px] mx-auto h-full flex items-center justify-between gap-2 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={() => openTab('home')}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer shrink"
            aria-label="PulseClub — Accueil"
          >
            <div className="min-w-0 text-start">
              <PulseClubLogo className="h-[19px] min-[390px]:h-[22px] sm:h-[26px] lg:h-[28px] w-auto max-w-full" />
              <span className="hidden sm:block text-[10px] font-semibold text-petrol-600 dark:text-apricot-300 leading-none mt-1 truncate">
                Espace visiteur public
              </span>
            </div>
          </button>

          {/* Desktop Public Navigation */}
          <nav className="hidden lg:flex items-center gap-1 bg-petrol-50/80 dark:bg-white/5 p-1 rounded-2xl border border-petrol-900/8 dark:border-white/10">
            {visibleVisitorTabs.map((item) => {
              const Icon = item.icon;
              const active = !selectedAd && tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openTab(item.id)}
                  className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-petrol-800 text-white shadow-sm dark:bg-apricot-500 dark:text-petrol-950'
                      : 'text-petrol-800 hover:bg-white dark:text-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Minimalist Public Controls: Audio + Language (sm+) + Sign In CTA + Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-2">
              <AmbientAudioToggle />
              <LanguageSwitcher compact />
            </div>
            <button
              type="button"
              data-keep-label="true"
              onClick={onRequestAuth}
              aria-label="Connexion"
              title="Connexion"
              className="group inline-flex h-9 sm:h-10 items-center justify-center gap-2 rounded-xl bg-apricot-500 px-3 sm:px-4 text-xs font-extrabold tracking-wide text-petrol-950 shadow-[0_8px_18px_-8px_rgba(248,131,36,0.75)] ring-1 ring-inset ring-white/25 hover:bg-apricot-400 hover:-translate-y-[1px] hover:shadow-[0_10px_22px_-8px_rgba(248,131,36,0.85)] active:translate-y-0 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogIn className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              <span className="hidden min-[360px]:inline">Connexion</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="visitor-mobile-menu"
              className="lg:hidden inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-petrol-900/12 bg-white/85 text-petrol-900 hover:bg-petrol-50 hover:border-petrol-900/25 dark:border-white/15 dark:bg-white/8 dark:text-slate-100 dark:hover:bg-white/15 transition cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5 shrink-0" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5 shrink-0" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Slide-Over Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            <motion.button
              type="button"
              aria-label="Fermer le menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-petrol-950/45 backdrop-blur-xs cursor-pointer"
            />
            <motion.aside
              id="visitor-mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation principale"
              initial={{ x: isRtl ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? '-100%' : '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 38 }}
              className="fixed inset-y-0 end-0 flex w-[min(100vw-2.25rem,340px)] flex-col bg-[#FFFDF9] dark:bg-[#072C32] border-s border-petrol-900/10 dark:border-white/10 shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="flex h-14 sm:h-16 items-center justify-between gap-3 border-b border-petrol-900/10 dark:border-white/10 px-4 shrink-0">
                <button
                  type="button"
                  onClick={() => openTab('home')}
                  className="flex items-center min-w-0 cursor-pointer"
                  aria-label="PulseClub — Accueil"
                >
                  <PulseClubLogo className="h-[22px] w-auto max-w-full" />
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Fermer le menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-petrol-900/10 bg-petrol-50/70 text-petrol-900 hover:bg-petrol-100 dark:border-white/12 dark:bg-white/8 dark:text-slate-100 dark:hover:bg-white/15 transition cursor-pointer shrink-0"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Drawer Scrollable Links */}
              <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-6">
                <nav aria-label="Navigation principale" className="space-y-1">
                  {visibleVisitorTabs.map((item) => {
                    const Icon = item.icon;
                    const active = !selectedAd && tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-keep-label="true"
                        onClick={() => openTab(item.id)}
                        aria-current={active ? 'page' : undefined}
                        className={`w-full flex min-h-[48px] items-center justify-between gap-3 rounded-2xl px-3.5 text-sm font-bold transition cursor-pointer ${
                          active
                            ? 'bg-petrol-900 text-white shadow-sm dark:bg-apricot-500/20 dark:text-apricot-200'
                            : 'text-petrol-900 hover:bg-petrol-50 dark:text-slate-100 dark:hover:bg-white/8'
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={`h-5 w-5 shrink-0 ${
                              active ? 'text-apricot-300' : 'text-petrol-600 dark:text-slate-300'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        <ChevronRight
                          className={`h-4 w-4 shrink-0 rtl:rotate-180 ${
                            active ? 'text-apricot-300' : 'text-petrol-400 dark:text-slate-500'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </nav>

                <div className="border-t border-petrol-900/10 dark:border-white/10 pt-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-petrol-50/70 dark:bg-white/5 px-3.5 py-2">
                    <span className="text-xs font-bold text-petrol-900 dark:text-slate-200">
                      Ambiance sonore
                    </span>
                    <AmbientAudioToggle />
                  </div>
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setAboutOpen(true);
                      }}
                      className="w-full flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 text-xs font-semibold text-petrol-800 hover:bg-petrol-50 dark:text-slate-300 dark:hover:bg-white/8 transition cursor-pointer"
                    >
                      <Info className="h-4 w-4 text-petrol-500 dark:text-apricot-300 shrink-0" />
                      <span>À propos &amp; Contact</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setPrivacyOpen(true);
                      }}
                      className="w-full flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 text-xs font-semibold text-petrol-800 hover:bg-petrol-50 dark:text-slate-300 dark:hover:bg-white/8 transition cursor-pointer"
                    >
                      <Lock className="h-4 w-4 text-petrol-500 dark:text-apricot-300 shrink-0" />
                      <span>Confidentialité (18-07 / RGPD)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Drawer Footer: Language & Primary Auth CTA */}
              <div className="border-t border-petrol-900/10 dark:border-white/10 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-3 shrink-0 bg-petrol-50/40 dark:bg-[#052328]/70">
                <LanguageSwitcher placement="top" />
                <button
                  type="button"
                  data-keep-label="true"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onRequestAuth();
                  }}
                  className="btn-amber w-full inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-apricot-500 px-4 text-sm font-extrabold text-petrol-950 shadow-sm hover:bg-apricot-400 transition cursor-pointer"
                >
                  <LogIn className="h-4 w-4 shrink-0" />
                  <span>Se connecter / Créer un compte</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Public Content */}
      <main className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-8 pt-5 sm:pt-7 pb-12 lg:pb-14 min-w-0">
        <AnimatePresence mode="wait">
          {selectedAd ? (
            <AdDetailPage
              key={`visitor-ad-${selectedAd.id}`}
              ad={selectedAd}
              db={db}
              role="client"
              onBack={onCloseAdDetail}
              onOpenOtherAd={onOpenAdDetail}
              onRecordClick={onClickAd}
              onReportAd={onReportAd}
              onNotify={onToast}
            />
          ) : tab === 'home' ? (
            <motion.div
              key="visitor-home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE_SMOOTH }}
              className="space-y-8"
            >
              {/* Published Banner Ads Section at the very top of Visitor Homepage */}
              {topBannerAds.length > 0 && (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <div>
                      <p className="inline-flex items-center gap-1.5 text-xs font-bold text-apricot-600 dark:text-apricot-400">
                        <Megaphone className="h-3.5 w-3.5" />
                        <span>Sélection sponsorisée</span>
                      </p>
                      <h2 className="font-display text-xl sm:text-2xl font-extrabold text-petrol-950 dark:text-white">
                        Annonces &amp; offres publiées
                      </h2>
                    </div>
                  </div>

                  {/* Primary featured ad */}
                  {renderPublishedAdCard(topBannerAds[0], false)}

                  {/* Secondary active ads grid */}
                  {topBannerAds.length > 1 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {topBannerAds.slice(1).map((ad) => renderPublishedAdCard(ad, true))}
                    </div>
                  )}
                </section>
              )}

              {/* Public Hero with Editorial Illustration + Lottie Pulse Accent */}
              <section className="card-petrol relative overflow-hidden rounded-3xl">
                <BackdropMedia
                  imageSrc={THEME_ASSETS.illusHeroHorizon}
                  opacityClass="opacity-50"
                  overlayClass="bg-gradient-to-r from-[#052a30]/92 via-[#073E46]/74 to-[#052a30]/45"
                  eager
                />
                <div className="relative z-10">
                <ProfileBanner
                  tone="visiteur"
                  label="Réseau sportif multi-clubs"
                  affiliation="Clubs, coachs & séances ouvertes"
                  visibility="public"
                  visibilityLabel="Espace public"
                  size="hero"
                />
                <div className="p-6 sm:p-10">
                <div className="relative z-10 max-w-3xl space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 backdrop-blur-sm">
                    <LottieMotion name="pulseRings" className="h-5 w-5" />
                    <span className="text-[11px] font-bold tracking-wide text-apricot-200">
                      {`${publicClubs.length > 0 ? `${publicClubs.length} clubs` : 'Réseau actif'} · ${FORSLOG_INFO.address}`}
                    </span>
                  </div>
                  <h1 className="font-display text-[clamp(1.625rem,1.2rem+2vw,2.75rem)] font-extrabold text-white leading-tight [text-wrap:balance]">
                    Découvrez nos clubs, séances publiques, tournois et offres partenaires
                  </h1>
                  <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
                    Explorez librement le réseau sportif : trouvez une salle proche de vous, consultez les créneaux ouverts et parcourez les annonces publiées. Connectez-vous uniquement pour accéder à votre espace personnel.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      data-keep-label="true"
                      onClick={() => openTab('clubs')}
                      className="btn-amber w-full sm:w-auto max-w-full min-w-0 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-apricot-500 px-5 sm:px-6 py-2.5 text-sm font-extrabold text-petrol-950 hover:bg-apricot-400 transition cursor-pointer"
                    >
                      <Compass className="h-4 w-4 shrink-0" />
                      <span className="truncate">Découvrir les clubs</span>
                    </button>
                    <button
                      type="button"
                      data-keep-label="true"
                      onClick={onRequestAuth}
                      className="w-full sm:w-auto max-w-full min-w-0 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-white/30 bg-white/12 px-5 sm:px-6 py-2.5 text-sm font-bold text-white hover:bg-white/22 transition cursor-pointer"
                    >
                      <LogIn className="h-4 w-4 shrink-0" />
                      <span className="sm:hidden truncate">Se connecter</span>
                      <span className="hidden sm:inline">Se connecter / Créer un compte</span>
                    </button>
                    <button
                      type="button"
                      data-keep-label="true"
                      onClick={openAppShareTicket}
                      className="w-full sm:w-auto max-w-full min-w-0 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-apricot-300/50 bg-apricot-500/15 px-5 py-2.5 text-sm font-bold text-apricot-300 hover:bg-apricot-500/25 transition cursor-pointer"
                    >
                      <Share2 className="h-4 w-4 shrink-0" />
                      <span className="truncate">Partager le ticket</span>
                    </button>
                  </div>
                </div>

                {/* Public KPI Row (only cards with data > 0) */}
                {(() => {
                  const kpiCards = [
                    { label: 'Clubs ouverts', value: publicClubs.length, accent: false },
                    { label: 'Disciplines', value: allDisciplines.length, accent: true },
                    { label: 'Tournois publics', value: publicTournaments.length, accent: false },
                    { label: 'Annonces publiées', value: publishedAds.length, accent: true },
                  ].filter((card) => card.value > 0);
                  if (kpiCards.length === 0) return null;
                  const gridCols =
                    kpiCards.length === 1
                      ? 'grid-cols-1 max-w-xs'
                      : kpiCards.length === 2
                      ? 'grid-cols-2 max-w-lg'
                      : kpiCards.length === 3
                      ? 'grid-cols-2 sm:grid-cols-3'
                      : 'grid-cols-2 sm:grid-cols-4';
                  return (
                    <div className={`relative z-10 mt-8 grid gap-3 ${gridCols}`}>
                      {kpiCards.map((card) => (
                        <div
                          key={card.label}
                          className="rounded-2xl bg-white/10 border border-white/15 p-3.5 backdrop-blur-sm"
                        >
                          <p
                            className={`font-display text-2xl font-extrabold tabular-nums ${
                              card.accent ? 'text-apricot-300' : 'text-white'
                            }`}
                          >
                            {card.value}
                          </p>
                          <p className="text-xs font-semibold text-white/75">{card.label}</p>
                        </div>
                      ))}
                    </div>
                  );
                })()}
                </div>
                </div>
              </section>

              {/* Espace unifié PulseClub — Adhérent, Coach & Club */}
              {onOpenProSpace && (
                <section
                  aria-labelledby="pro-space-title"
                  className="rounded-3xl border border-petrol-200/80 bg-white p-4 sm:p-8 shadow-sm space-y-5 dark:border-white/10 dark:bg-petrol-950/50 min-w-0 max-w-full overflow-hidden"
                >
                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end justify-between gap-4 min-w-0">
                    <div className="max-w-2xl space-y-1.5 min-w-0">
                      <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-apricot-700 dark:text-apricot-300">
                        <LottieMotion name="sparkOrbit" className="h-6 w-6" />
                        <span>Inscription unifiée</span>
                      </p>
                      <h2
                        id="pro-space-title"
                        className="font-display text-xl sm:text-3xl font-extrabold text-petrol-950 dark:text-white leading-tight [text-wrap:balance]"
                      >
                        Développez votre activité sportive avec PulseClub
                      </h2>
                      <p className="text-sm leading-relaxed text-petrol-700/85 dark:text-slate-300">
                        Créez votre profil Adhérent, Coach ou Club dans un seul parcours simple et progressif.
                      </p>
                    </div>
                    {resumableProTrack && (
                      <button
                        type="button"
                        data-keep-label="true"
                        onClick={() => onOpenProSpace(resumableProTrack.track)}
                        className="w-full sm:w-auto max-w-full sm:max-w-[340px] min-w-0 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl sm:rounded-full bg-apricot-500 px-4 py-2.5 text-xs font-extrabold text-petrol-950 hover:bg-apricot-400 transition cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4 shrink-0" />
                        <span className="min-w-0 truncate">
                          Reprendre mon inscription ({resumableProTrack.label})
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-1">
                    <button
                      type="button"
                      onClick={() => onOpenProSpace('adherent')}
                      className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-petrol-200/80 bg-petrol-50/40 text-start transition hover:border-apricot-500 hover:bg-white hover:shadow-lg dark:border-white/10 dark:bg-white/5 dark:hover:border-apricot-400 cursor-pointer"
                    >
                      <div className="relative h-32 sm:h-36 w-full overflow-hidden bg-petrol-900">
                        <img
                          src={THEME_ASSETS.themeCardMember}
                          alt="Athlète souriant prêt à courir au lever du soleil en bord de mer"
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#062328]/70 via-[#062328]/15 to-transparent" />
                      </div>
                      <div className="relative flex flex-1 flex-col justify-between gap-3 p-5 pt-0">
                        <div>
                          <div className="-mt-6 mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-apricot-500 text-petrol-950 shadow-md ring-4 ring-white dark:ring-[#0b2f35] transition group-hover:scale-105">
                            <UserPlus className="h-5 w-5" />
                          </div>
                          <h3 className="font-display text-base sm:text-lg font-extrabold text-petrol-950 dark:text-white leading-snug">
                            Créer mon profil Adhérent
                          </h3>
                          <p className="mt-1 text-xs sm:text-sm leading-relaxed text-petrol-700/85 dark:text-slate-300">
                            Rejoindre des clubs, réserver mes séances et suivre mes objectifs sportifs.
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-petrol-800 group-hover:text-apricot-600 dark:text-apricot-300">
                          <span>Commencer</span>
                          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 rtl:rotate-180" />
                        </span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenProSpace('coach')}
                      className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-petrol-200/80 bg-petrol-50/40 text-start transition hover:border-apricot-500 hover:bg-white hover:shadow-lg dark:border-white/10 dark:bg-white/5 dark:hover:border-apricot-400 cursor-pointer"
                    >
                      <div className="relative h-32 sm:h-36 w-full overflow-hidden bg-petrol-900">
                        <img
                          src={THEME_ASSETS.themeCardCoach}
                          alt="Coach guidant ses sportifs sous une pergola ensoleillée"
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#062328]/70 via-[#062328]/15 to-transparent" />
                      </div>
                      <div className="relative flex flex-1 flex-col justify-between gap-3 p-5 pt-0">
                        <div>
                          <div className="-mt-6 mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-petrol-800 text-white shadow-md ring-4 ring-white dark:ring-[#0b2f35] transition group-hover:bg-apricot-500 group-hover:text-petrol-950">
                            <Dumbbell className="h-5 w-5" />
                          </div>
                          <h3 className="font-display text-base sm:text-lg font-extrabold text-petrol-950 dark:text-white leading-snug">
                            Créer mon profil Coach
                          </h3>
                          <p className="mt-1 text-xs sm:text-sm leading-relaxed text-petrol-700/85 dark:text-slate-300">
                            Présenter mes compétences, mes services et mes disponibilités.
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-petrol-800 group-hover:text-apricot-600 dark:text-apricot-300">
                          <span>Commencer</span>
                          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 rtl:rotate-180" />
                        </span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenProSpace('club')}
                      className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-petrol-200/80 bg-petrol-50/40 text-start transition hover:border-apricot-500 hover:bg-white hover:shadow-lg dark:border-white/10 dark:bg-white/5 dark:hover:border-apricot-400 cursor-pointer"
                    >
                      <div className="relative h-32 sm:h-36 w-full overflow-hidden bg-petrol-900">
                        <IllustratedCardMedia
                          imageSrc={THEME_ASSETS.illusClubsInterior}
                          alt="Intérieur lumineux d’un club multisports moderne"
                          className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#062328]/70 via-[#062328]/15 to-transparent" />
                      </div>
                      <div className="relative flex flex-1 flex-col justify-between gap-3 p-5 pt-0">
                        <div>
                          <div className="-mt-6 mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-petrol-950 text-apricot-400 shadow-md ring-4 ring-white dark:ring-[#0b2f35] transition group-hover:bg-apricot-500 group-hover:text-petrol-950">
                            <Building2 className="h-5 w-5" />
                          </div>
                          <h3 className="font-display text-base sm:text-lg font-extrabold text-petrol-950 dark:text-white leading-snug">
                            Inscrire mon club
                          </h3>
                          <p className="mt-1 text-xs sm:text-sm leading-relaxed text-petrol-700/85 dark:text-slate-300">
                            Créer la page de mon établissement, présenter ses disciplines et ses séances.
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-petrol-800 group-hover:text-apricot-600 dark:text-apricot-300">
                          <span>Commencer</span>
                          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 rtl:rotate-180" />
                        </span>
                      </div>
                    </button>
                  </div>

                  <p className="text-xs font-medium text-petrol-700/80 dark:text-slate-300 flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-apricot-600 dark:text-apricot-300" />
                    <span>Vous pourrez compléter votre profil plus tard. Votre progression sera sauvegardée.</span>
                  </p>
                </section>
              )}

              {isLocalEmptyPreview && (
                <div
                  role="status"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-apricot-400/40 bg-apricot-50 px-4 py-3 text-xs sm:text-sm text-petrol-900 dark:border-apricot-400/30 dark:bg-apricot-500/10 dark:text-apricot-200"
                >
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <Info className="h-4 w-4 shrink-0 text-apricot-700 dark:text-apricot-300" />
                    <span>Mode aperçu local — aucune donnée connectée</span>
                  </span>
                  <button
                    type="button"
                    data-keep-label="true"
                    onClick={onRequestAuth}
                    className="font-bold text-petrol-800 underline underline-offset-2 hover:text-apricot-700 dark:text-apricot-300 dark:hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    Se connecter
                  </button>
                </div>
              )}

              {/* Editorial sports discovery — local optimized artwork already shipped with the app */}
              <section aria-labelledby="sports-discovery-title" className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="max-w-2xl space-y-2">
                    <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-apricot-700 dark:text-apricot-300">
                      <LottieMotion name="energyWave" className="h-5 w-7" />
                      <span>L’esprit PulseClub</span>
                    </p>
                    <h2 id="sports-discovery-title" className="font-display text-2xl sm:text-3xl font-extrabold text-petrol-950 dark:text-white">
                      Le sport se vit ensemble.
                    </h2>
                    <p className="max-w-xl text-sm leading-relaxed text-petrol-700/80 dark:text-slate-300">
                      Découvrez les disciplines, les entraînements et les communautés qui font vivre le réseau PulseClub.
                    </p>
                  </div>
                  <button type="button" onClick={() => openTab('clubs')} className="inline-flex items-center gap-2 rounded-full border border-petrol-900/15 px-4 py-2 text-xs font-bold text-petrol-800 transition hover:border-apricot-500 hover:text-apricot-700 dark:border-white/15 dark:text-white dark:hover:text-apricot-300">
                    <span>Explorer les clubs</span>
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 py-1">
                  <article className="group relative min-h-[240px] h-full overflow-hidden rounded-3xl bg-petrol-950 shadow-md sm:col-span-2">
                    <IllustratedCardMedia imageSrc={THEME_ASSETS.illusCommunityTerrace} alt="Communauté sportive réunie sur une terrasse méditerranéenne après l’entraînement" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#051e23]/96 via-[#051e23]/42 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-apricot-300">Communauté</span>
                      <h3 className="mt-1 font-display text-xl font-extrabold text-white">Plus forts ensemble</h3>
                      <p className="mt-1 max-w-md text-xs leading-relaxed text-white/90">Des clubs, des rencontres et une dynamique collective.</p>
                    </div>
                  </article>
                  <article className="group relative min-h-[240px] h-full overflow-hidden rounded-3xl bg-petrol-950 shadow-md">
                    <img src={THEME_ASSETS.themeCardCatalog} alt="Équipements et accessoires de sport présentés en boutique de club" referrerPolicy="no-referrer" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#051e23]/96 via-[#051e23]/38 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-apricot-300">Catalogue</span>
                      <h3 className="mt-1 font-display text-lg font-extrabold text-white">Trouvez votre sport</h3>
                    </div>
                  </article>
                  <article className="group relative min-h-[240px] h-full overflow-hidden rounded-3xl bg-petrol-950 shadow-md">
                    <IllustratedCardMedia imageSrc={THEME_ASSETS.illusWellnessRecovery} alt="Espace de récupération et de mobilité face à la mer" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#051e23]/96 via-[#051e23]/38 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-apricot-300">Bien-être</span>
                      <h3 className="mt-1 font-display text-lg font-extrabold text-white">Bougez autrement</h3>
                    </div>
                  </article>
                  <article className="group relative min-h-[215px] h-full overflow-hidden rounded-3xl bg-petrol-950 shadow-md">
                    <IllustratedCardMedia imageSrc={THEME_ASSETS.illusTournamentsNight} alt="Tournoi nocturne de padel et tennis en plein air" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#051e23]/96 via-[#051e23]/36 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-apricot-300">Compétition</span>
                      <h3 className="mt-1 font-display text-lg font-extrabold text-white">Vivez les tournois</h3>
                    </div>
                  </article>
                  <article className="group relative min-h-[215px] h-full overflow-hidden rounded-3xl bg-petrol-950 shadow-md sm:col-span-2">
                    <IllustratedCardMedia imageSrc={THEME_ASSETS.illusScheduleSession} alt="Séance collective en bord de mer à l’heure dorée" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#051e23]/95 via-[#051e23]/65 to-transparent rtl:bg-gradient-to-l" />
                    <div className="absolute inset-y-0 start-0 flex max-w-sm flex-col justify-end p-5 sm:p-6">
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-apricot-300">Progression</span>
                      <h3 className="mt-1 font-display text-xl font-extrabold text-white">Chaque séance compte</h3>
                      <p className="mt-1 text-xs leading-relaxed text-white/90">Un espace pour organiser, suivre et faire progresser vos activités.</p>
                    </div>
                  </article>
                  <article className="group relative min-h-[215px] h-full overflow-hidden rounded-3xl bg-petrol-950 shadow-md">
                    <IllustratedCardMedia imageSrc={THEME_ASSETS.illusClubsInterior} alt="Club multisports moderne du réseau PulseClub" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#051e23]/96 via-[#051e23]/38 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-apricot-300">Réseau</span>
                      <h3 className="mt-1 font-display text-lg font-extrabold text-white">Une communauté qui avance</h3>
                    </div>
                  </article>
                </div>
                <div className="pt-3 space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-apricot-600 dark:text-apricot-400">En images</p>
                      <h3 className="font-display text-lg font-extrabold text-petrol-950 dark:text-white">Tous les univers sportifs</h3>
                    </div>
                    <span className="text-xs text-petrol-600/75 dark:text-slate-400">Galerie PulseClub</span>
                  </div>
                  <SportsGalleryCarousel
                    baseUrl={import.meta.env.BASE_URL}
                    images={[
                      '0aed3cc2fcb539af360554f28298a2af.jpg',
                      '0eccbe104bf70f8f02af4349d153148b.jpg',
                      '1375c4f6c6783755f390f55c29aeebc3.jpg',
                      '25fa42021db1423064c2f710b2b92a40.jpg',
                      '29eb38bcc71b7e02ed8c374305215472.jpg',
                      '2f27ebfcade7fe89c2e89e04d420dd30.jpg',
                      '31b08f4f1c030075089126748b81d884.jpg',
                      '3b1cbb097b37b5a1475c2d2f70737029.jpg',
                      '3d1d2609553bfb6daf00f36a6f434059.jpg',
                      '446c2b1ab1e0907dd6cdf64f69066be1.jpg',
                      '47feb5a65f4eefe55f574fa6585aa424.jpg',
                      '4e5d4ecf7db7f9011971c3b508d482f9.jpg',
                      '79014635c5ee2c3fdf2594679dc9b968.jpg',
                      '81e353468b8abb72d6a919bce64769e4.jpg',
                      '8291c3d601b4b90cd6c70f6857514858.jpg',
                      '93c575bf600a86c9cfeb180d78b1cd4e.jpg',
                      '941f25500505f9b35c6bb97983f8118f.jpg',
                      '96d8112a92f819bc82153fb54099eee0.jpg',
                      '9c9cb4d1fcc666428fc6d014447b29d5.jpg',
                      'a9def18f4e4d7c5726e456588236d483.jpg',
                      'c29090961e4cba9373857e430e7e42d1.jpg',
                      'e46384dc502feb635a21123765b3f16e.jpg',
                      'ec71233f757afe351df7425e92bf574d.jpg',
                      'ee020d3bbaaa22049d0d4821ef08ec3f.jpg',
                    ]}
                  />
                </div>
              </section>

              {/* Featured Clubs (hidden when empty) */}
              {publicClubs.length > 0 && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-petrol-950 dark:text-white">
                      Nos clubs du réseau
                    </h2>
                    <button
                      type="button"
                      data-keep-label="true"
                      onClick={() => openTab('clubs')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-petrol-800 hover:text-apricot-700 dark:text-apricot-300 dark:hover:text-apricot-200 cursor-pointer whitespace-nowrap"
                    >
                      <span>Voir la carte</span>
                      <ArrowRight className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {publicClubs.slice(0, 6).map((club) => (
                      <StyledEntityProfileCard
                        key={club.id}
                        styleOverride={getClubStyle(club.id)}
                        name={club.name}
                        subtitle={club.disciplines.slice(0, 4).join(' · ') || 'Club sportif'}
                        metaLine={`${club.city} · ${club.openingHours}`}
                        coverUrl={club.imageUrl}
                        avatarUrl={getClubLogo(club)}
                        avatarFallback={club.name.slice(0, 2)}
                        verified={club.isVerified}
                        stats={[
                          { label: 'Note', value: club.rating.toFixed(1) },
                          { label: 'Capacité', value: String(club.capacity) },
                        ]}
                        ctaLabel="Explorer"
                        onCta={() => openTab('clubs')}
                      />
                    ))}
                  </div>
                </section>
              )}

              {upcomingEvents.length > 0 && (
                <EditorialTicketCard
                  eyebrow="Séance à la une"
                  primaryTitle={upcomingEvents[0].title}
                  secondaryMeta={`${upcomingEvents[0].date} · ${upcomingEvents[0].startTime}–${upcomingEvents[0].endTime}`}
                  location={`${upcomingEvents[0].discipline} · ${clubMap.get(upcomingEvents[0].clubId)?.name || upcomingEvents[0].room}`}
                  ctaLabel="Planning"
                  onCta={() => openTab('schedule')}
                />
              )}

              {/* Preview: Upcoming Public Sessions & Open Tournaments (only non-empty cards) */}
              {(upcomingEvents.length > 0 || publicTournaments.length > 0) && (
                <div
                  className={`grid grid-cols-1 gap-6 ${
                    upcomingEvents.length > 0 && publicTournaments.length > 0 ? 'xl:grid-cols-2' : ''
                  }`}
                >
                  {upcomingEvents.length > 0 && (
                    <section className="card-porcelain overflow-hidden rounded-3xl flex flex-col">
                      <div className="relative h-24 overflow-hidden bg-petrol-950">
                        <BackdropMedia
                          imageSrc={THEME_ASSETS.illusScheduleSession}
                          opacityClass="opacity-70"
                          overlayClass="bg-gradient-to-r from-[#062328]/92 via-[#062328]/65 to-[#062328]/35"
                        />
                        <div className="absolute inset-0 flex items-center justify-between gap-2 px-5 sm:px-6 z-10">
                          <h2 className="font-display text-lg font-extrabold text-white flex items-center gap-2">
                            <CalendarDays className="h-5 w-5 text-apricot-400 shrink-0" />
                            <span>Prochaines séances</span>
                          </h2>
                          <button
                            type="button"
                            onClick={() => openTab('schedule')}
                            className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xs hover:bg-apricot-500 hover:text-petrol-950 transition cursor-pointer whitespace-nowrap"
                          >
                            Tout voir
                          </button>
                        </div>
                      </div>
                      <div className="p-5 sm:p-6 space-y-2.5">
                        {upcomingEvents.slice(0, 4).map((ev) => {
                          const club = clubMap.get(ev.clubId);
                          return (
                            <div
                              key={ev.id}
                              className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3.5 dark:bg-white/5"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-petrol-950 dark:text-white truncate">
                                  {ev.title}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                  {ev.discipline} · {club?.name || ''} · {ev.date} · {ev.startTime}–{ev.endTime}
                                </p>
                              </div>
                              <span className="shrink-0 rounded-full bg-petrol-100 px-2.5 py-1 text-[11px] font-bold text-petrol-900 dark:bg-apricot-500/20 dark:text-apricot-300">
                                {ev.level}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {publicTournaments.length > 0 && (
                    <section className="card-porcelain overflow-hidden rounded-3xl flex flex-col">
                      <div className="relative h-24 overflow-hidden bg-petrol-950">
                        <BackdropMedia
                          imageSrc={THEME_ASSETS.illusTournamentsNight}
                          opacityClass="opacity-70"
                          overlayClass="bg-gradient-to-r from-[#062328]/92 via-[#062328]/65 to-[#062328]/35"
                        />
                        <div className="absolute inset-0 flex items-center justify-between gap-2 px-5 sm:px-6 z-10">
                          <h2 className="font-display text-lg font-extrabold text-white flex items-center gap-2">
                            <Trophy className="h-5 w-5 text-apricot-400 shrink-0" />
                            <span>Tournois ouverts</span>
                          </h2>
                          <button
                            type="button"
                            onClick={() => openTab('tournaments')}
                            className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xs hover:bg-apricot-500 hover:text-petrol-950 transition cursor-pointer whitespace-nowrap"
                          >
                            Tout voir
                          </button>
                        </div>
                      </div>
                      <div className="p-5 sm:p-6 space-y-2.5">
                        {publicTournaments.slice(0, 4).map((t) => {
                          const club = clubMap.get(t.clubId);
                          return (
                            <div
                              key={t.id}
                              className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3.5 dark:bg-white/5"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-petrol-950 dark:text-white truncate">
                                  {t.title}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                  {t.discipline} · {club?.name || ''} · {t.startDate}
                                </p>
                              </div>
                              <span className="shrink-0 rounded-full bg-apricot-100 px-2.5 py-1 text-[11px] font-bold text-[#B04F07] dark:bg-apricot-500/20 dark:text-apricot-300">
                                {t.entryFee > 0 ? formatCurrency(t.entryFee, currency) : 'Gratuit'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}
                </div>
              )}

              {/* Illustrated Banner + Lottie Call-to-Action to Sign In */}
              <section className="card-peach relative overflow-hidden rounded-3xl grid grid-cols-1 md:grid-cols-12 items-stretch">
                <div className="md:col-span-8 p-6 sm:p-8 flex flex-col justify-center gap-4">
                  <div className="space-y-1.5 max-w-2xl">
                    <p className="inline-flex items-center gap-2 text-xs font-bold text-petrol-900 dark:text-apricot-300">
                      <LottieMotion name="pulseRings" className="h-5 w-5" />
                      <span>Accès réservé aux membres connectés</span>
                    </p>
                    <h2 className="font-display text-lg sm:text-xl font-extrabold text-petrol-950 dark:text-white">
                      Prêt à réserver vos séances ou gérer votre espace ?
                    </h2>
                    <p className="text-xs sm:text-sm text-petrol-800/90 dark:text-slate-100/90">
                      Les outils d’abonnement, de gestion, de coaching, de caisse et d’annonces apparaissent automatiquement une fois connecté à votre compte.
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      data-keep-label="true"
                      onClick={onRequestAuth}
                      className="w-full sm:w-auto max-w-full min-w-0 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-petrol-900 px-6 py-2.5 text-sm font-extrabold text-white shadow-md hover:bg-petrol-800 dark:bg-apricot-500 dark:text-petrol-950 dark:hover:bg-apricot-400 transition cursor-pointer"
                    >
                      <LogIn className="h-4 w-4 shrink-0" />
                      <span className="truncate">Se connecter</span>
                    </button>
                  </div>
                </div>
                <div className="hidden md:block md:col-span-4 relative min-h-[180px] overflow-hidden bg-petrol-900">
                  <IllustratedCardMedia
                    imageSrc={THEME_ASSETS.illusWellnessRecovery}
                    alt="Espace membres PulseClub lumineux et accueillant"
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#f4ead7]/55 via-transparent to-transparent dark:from-[#073E46]/55 rtl:bg-gradient-to-l" />
                </div>
              </section>

              {onOpenCoCreation && (
                <div className="pt-1">
                  <CoCreationBanner onOpen={onOpenCoCreation} />
                </div>
              )}
            </motion.div>
          ) : tab === 'clubs' ? (
            <motion.div
              key="visitor-clubs"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE_SMOOTH }}
            >
              <ClubsMapView
                db={db}
                heading="Clubs & Carte interactive"
                subtitle="Trouvez la salle la plus proche, consultez les horaires et connectez-vous pour finaliser votre adhésion."
                primaryActionLabel="Se connecter pour adhérer"
                onSelectClubToJoin={() => onRequestAuth()}
              />
            </motion.div>
          ) : tab === 'catalog' ? (
            <motion.div
              key="visitor-catalog"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE_SMOOTH }}
            >
              <CatalogView
                db={db}
                role="client"
                visitorMode
                onSaveLocalItem={onSaveLocalCatalogItem}
                onDeleteLocalItem={onDeleteLocalCatalogItem}
                onRequestAuth={onRequestAuth}
                onToast={onToast}
              />
            </motion.div>
          ) : tab === 'schedule' ? (
            <motion.div
              key="visitor-schedule"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE_SMOOTH }}
              className="space-y-5"
            >
              <div className="card-petrol relative overflow-hidden rounded-3xl">
                <BackdropMedia
                  imageSrc={THEME_ASSETS.illusScheduleSession}
                  opacityClass="opacity-45"
                  overlayClass="bg-gradient-to-r from-[#062328]/92 via-[#073E46]/76 to-[#062328]/55"
                  eager
                />
                <div className="relative z-10">
                  <ProfileBanner
                    tone="visiteur"
                    label="Planning public"
                    affiliation="Créneaux ouverts sans connexion"
                    visibility="public"
                    visibilityLabel="Public"
                    size="strip"
                  />
                  <div className="p-6">
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                      Planning public des séances
                    </h1>
                    <p className="text-sm text-white/85 mt-1 max-w-2xl">
                      Consultez les horaires des cours collectifs, séances libres et tournois. Connectez-vous pour réserver votre place.
                    </p>
                  </div>
                </div>
              </div>

              <div className="card-porcelain rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={scheduleClubFilter}
                  onChange={(e) => setScheduleClubFilter(e.target.value)}
                  aria-label="Filtrer planning par club"
                  className="field-select"
                >
                  <option value="all">Tous les clubs du réseau</option>
                  {publicClubs.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={scheduleDiscFilter}
                  onChange={(e) => setScheduleDiscFilter(e.target.value)}
                  aria-label="Filtrer planning par discipline"
                  className="field-select"
                >
                  <option value="all">Toutes disciplines</option>
                  {allDisciplines.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              {upcomingEvents.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="Aucune séance trouvée"
                  description={
                    scheduleClubFilter !== 'all' || scheduleDiscFilter !== 'all'
                      ? 'Aucune séance ne correspond aux filtres sélectionnés pour le moment.'
                      : 'Aucune séance publique n’est planifiée pour le moment.'
                  }
                  actionLabel={
                    scheduleClubFilter !== 'all' || scheduleDiscFilter !== 'all'
                      ? 'Réinitialiser les filtres'
                      : onOpenCoCreation
                      ? 'Rejoindre la co-création'
                      : 'Voir la carte'
                  }
                  onAction={() => {
                    if (scheduleClubFilter !== 'all' || scheduleDiscFilter !== 'all') {
                      setScheduleClubFilter('all');
                      setScheduleDiscFilter('all');
                    } else if (onOpenCoCreation) {
                      onOpenCoCreation();
                    } else {
                      openTab('clubs');
                    }
                  }}
                />
              ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {upcomingEvents.map((ev) => {
                  const club = clubMap.get(ev.clubId);
                  return (
                    <article key={ev.id} className="card-porcelain rounded-3xl p-5 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-petrol-50 px-2.5 py-0.5 text-[11px] font-bold text-petrol-800 dark:bg-white/10 dark:text-slate-200">
                            {ev.discipline}
                          </span>
                          <span className="rounded-full bg-apricot-100 px-2.5 py-0.5 text-[11px] font-bold text-[#B04F07] dark:bg-apricot-500/20 dark:text-apricot-300">
                            {ev.level}
                          </span>
                        </div>
                        <h3 className="font-display text-base font-extrabold text-petrol-950 dark:text-white">
                          {ev.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {club?.name || ''} · {ev.room}
                        </p>
                        <p className="text-xs font-semibold text-petrol-700 dark:text-apricot-300 inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 shrink-0" />
                          <span className="font-mono">{ev.date} · {ev.startTime}–{ev.endTime}</span>
                        </p>
                      </div>
                      <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-petrol-900 dark:text-white">
                          {ev.extraPrice > 0 ? formatCurrency(ev.extraPrice, currency) : 'Inclus abo'}
                        </span>
                        <button
                          type="button"
                          onClick={onRequestAuth}
                          className="rounded-full bg-petrol-800 px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-petrol-700 cursor-pointer"
                        >
                          Se connecter
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="visitor-tournaments"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE_SMOOTH }}
              className="space-y-5"
            >
              <div className="card-petrol relative overflow-hidden rounded-3xl">
                <BackdropMedia
                  imageSrc={THEME_ASSETS.illusTournamentsNight}
                  opacityClass="opacity-45"
                  overlayClass="bg-gradient-to-r from-[#062328]/92 via-[#073E46]/76 to-[#062328]/55"
                  eager
                />
                <div className="relative z-10">
                  <ProfileBanner
                    tone="visiteur"
                    label="Tournois & compétitions"
                    affiliation="Ouverts aux inscriptions"
                    visibility="public"
                    visibilityLabel="Public"
                    size="strip"
                  />
                  <div className="p-6">
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                      Tournois &amp; compétitions publiques
                    </h1>
                    <p className="text-sm text-white/85 mt-1 max-w-2xl">
                      Découvrez les tournois programmés dans nos clubs, les dotations et les formats officiels. Connectez-vous pour vous inscrire.
                    </p>
                  </div>
                </div>
              </div>

              {publicTournaments.length === 0 ? (
                <EmptyState
                  icon={Trophy}
                  title="Aucun tournoi disponible"
                  description="Les prochains tournois et compétitions apparaîtront ici dès leur publication."
                  actionLabel={onOpenCoCreation ? 'Rejoindre la co-création' : 'Voir la carte'}
                  onAction={onOpenCoCreation ? onOpenCoCreation : () => openTab('clubs')}
                />
              ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {publicTournaments.map((t) => {
                  const club = clubMap.get(t.clubId);
                  return (
                    <article key={t.id} className="card-porcelain rounded-3xl overflow-hidden flex flex-col">
                      <div className="h-44 bg-petrol-900 overflow-hidden">
                        <SafeImage
                          src={t.imageUrl || THEME_ASSETS.tournament}
                          alt={t.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-petrol-50 px-2.5 py-0.5 text-[11px] font-bold text-petrol-800 dark:bg-white/10 dark:text-slate-200">
                              {t.discipline}
                            </span>
                            <span className="rounded-full bg-apricot-100 px-2.5 py-0.5 text-[11px] font-bold text-[#B04F07] dark:bg-apricot-500/20 dark:text-apricot-300">
                              {t.standardRef}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-extrabold text-petrol-950 dark:text-white">
                            {t.title}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            {club?.name || ''} · Début : <span className="font-mono">{t.startDate}</span>
                          </p>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300 pt-1">
                            <span className="inline-flex items-center gap-1">
                              <Users className="h-3.5 w-3.5 text-apricot-600" />
                              <span className="tabular-nums">{t.participants.length} / {t.bracketSize}</span>
                            </span>
                            {t.prizePool && (
                              <span className="inline-flex items-center gap-1 font-semibold text-petrol-900 dark:text-apricot-300">
                                <Trophy className="h-3.5 w-3.5 text-apricot-600" />
                                <span>{t.prizePool}</span>
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-petrol-900 dark:text-white tabular-nums">
                            {t.entryFee > 0 ? formatCurrency(t.entryFee, currency) : 'Gratuit'}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              aria-label="Partager le ticket"
                              onClick={() => openTournamentShareTicket(t)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-petrol-900/12 bg-white text-petrol-800 hover:bg-petrol-50 hover:text-apricot-600 transition dark:border-white/15 dark:bg-white/5 dark:text-slate-200 cursor-pointer"
                            >
                              <Share2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              data-keep-label="true"
                              onClick={onRequestAuth}
                              className="btn-amber max-w-full min-w-0 rounded-full bg-apricot-500 px-4 py-2 text-xs font-extrabold text-petrol-950 hover:bg-apricot-400 cursor-pointer truncate"
                            >
                              Se connecter pour participer
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Signature Public Footer — editorial horizon illustration + Lottie glow */}
      <footer className="relative z-10 mt-auto overflow-hidden border-t border-white/10 bg-[#05292F] text-white">
        <BackdropMedia
          imageSrc={THEME_ASSETS.illusHeroHorizon}
          opacityClass="opacity-42"
          overlayClass="bg-gradient-to-b from-[#073E46]/70 via-[#05292F]/86 to-[#031A1F]/97"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-apricot-500/80 to-transparent z-10"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 pt-7 pb-5 sm:px-6 sm:pt-8 sm:pb-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-7">
            {/* Brand & Publisher Signature */}
            <div className="space-y-3 md:col-span-5">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openTab('home')}
                  className="inline-flex items-center gap-2.5 text-start group cursor-pointer"
                >
                  <img
                    src={`${import.meta.env.BASE_URL}assets/logo-pulseclub-p-dark.png?v=6`}
                    alt=""
                    className="h-8 w-8 object-contain select-none shrink-0"
                    draggable={false}
                  />
                  <span className="font-display text-xl font-extrabold tracking-tight text-white group-hover:text-apricot-300 transition-colors">
                    {db.settings.organizationName}
                  </span>
                </button>
                <LottieMotion name="horizonMotion" className="h-6 w-12 opacity-90" />
              </div>

              <p className="max-w-md text-xs sm:text-sm leading-relaxed text-white/80">
                Plateforme multi-clubs pour découvrir les salles, consulter les plannings publics et suivre les tournois en Algérie.
              </p>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-white/85">
                <span className="text-white/65">Édité par</span>
                <button
                  type="button"
                  onClick={() => setAboutOpen(true)}
                  className="inline-flex items-center gap-1.5 font-bold text-white transition hover:text-apricot-300 cursor-pointer group"
                >
                  <img
                    src={FORSLOG_INFO.avatarSrc}
                    alt=""
                    className="h-5 w-5 rounded-md bg-white object-contain p-[1px] ring-1 ring-white/25 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <span className="underline-offset-4 group-hover:underline">{FORSLOG_INFO.company}</span>
                </button>
                <span className="text-white/35" aria-hidden="true">·</span>
                <span className="text-white/80">{FORSLOG_INFO.address}</span>
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-medium text-apricot-200/90 tabular-nums">
                <span>{`Actif sur GitHub depuis ${githubStats.sinceYear}`}</span>
                <span className="text-white/30" aria-hidden="true">·</span>
                <span>{`${githubStats.publicRepos} dépôts publics`}</span>
                <span className="text-white/30" aria-hidden="true">·</span>
                <span>{`${FORSLOG_INFO.playStoreApps} apps Play Store`}</span>
              </div>
            </div>

            {/* Platform Navigation */}
            <div className="space-y-2 md:col-span-2">
              <h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-apricot-300">
                Plateforme
              </h3>
              <ul className="space-y-0.5">
                {visibleVisitorTabs.map((item) => {
                  const isActive = tab === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => openTab(item.id)}
                        className={`inline-flex min-h-[28px] items-center text-sm transition-colors cursor-pointer ${
                          isActive
                            ? 'font-bold text-white'
                            : 'font-medium text-white/75 hover:text-apricot-300'
                        }`}
                      >
                        {item.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Publisher Ecosystem */}
            <div className="space-y-2 md:col-span-2">
              <h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-apricot-300">
                Écosystème
              </h3>
              <ul className="space-y-1">
                <li>
                  <a
                    href={FORSLOG_INFO.playStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[28px] items-center gap-1.5 text-sm font-medium text-white/80 transition-colors hover:text-white"
                  >
                    <span>{`Google Play (${FORSLOG_INFO.playStoreApps} apps)`}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-apricot-300 shrink-0" />
                  </a>
                </li>
                <li>
                  <a
                    href={FORSLOG_INFO.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[28px] items-center gap-1.5 text-sm font-medium text-white/80 transition-colors hover:text-white"
                  >
                    <span>{`GitHub · ${githubStats.publicRepos} dépôts`}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-apricot-300 shrink-0" />
                  </a>
                </li>
                <li className="pt-0.5">
                  <a
                    href={FORSLOG_INFO.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/95 px-3 py-1.5 text-xs font-extrabold text-[#03211a] shadow-sm transition hover:bg-emerald-400"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>WhatsApp</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </li>
                {FORSLOG_INFO.showWebsite && (
                  <li>
                    <a
                      href={FORSLOG_INFO.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[28px] items-center gap-1.5 text-sm font-medium text-white/80 transition-colors hover:text-white"
                    >
                      <span dir="ltr">{FORSLOG_INFO.websiteLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-apricot-300 shrink-0" />
                    </a>
                  </li>
                )}
              </ul>
            </div>

            {/* Legal & Direct Contact */}
            <div className="space-y-2 md:col-span-3">
              <h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-apricot-300">
                Conformité &amp; Contact
              </h3>
              <ul className="space-y-0.5">
                <li>
                  <button
                    type="button"
                    onClick={() => setPrivacyOpen(true)}
                    className="inline-flex min-h-[28px] items-center gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white cursor-pointer"
                  >
                    <Lock className="h-3.5 w-3.5 text-apricot-400 shrink-0" />
                    <span>Confidentialité (18-07 / RGPD)</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setAboutOpen(true)}
                    className="inline-flex min-h-[28px] items-center gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white cursor-pointer"
                  >
                    <Info className="h-3.5 w-3.5 text-apricot-400 shrink-0" />
                    <span>À propos &amp; Contact</span>
                  </button>
                </li>
                <li>
                  <a
                    href={`tel:${FORSLOG_INFO.phoneHref}`}
                    className="inline-flex min-h-[28px] items-center gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white"
                  >
                    <Phone className="h-3.5 w-3.5 text-apricot-300 shrink-0" />
                    <span dir="ltr" className="font-mono tabular-nums">{FORSLOG_INFO.phoneDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${FORSLOG_INFO.email}`}
                    className="inline-flex min-h-[28px] items-center gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white"
                  >
                    <Mail className="h-3.5 w-3.5 text-apricot-300 shrink-0" />
                    <span dir="ltr">{FORSLOG_INFO.email}</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Legal Hairline Bar */}
          <div className="mt-6 flex flex-col gap-1.5 border-t border-white/12 pt-4 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between">
            <p>
              <span>{`© ${new Date().getFullYear()} `}</span>
              <span className="font-semibold text-white/95">{db.settings.organizationName}</span>
              <span className="mx-1.5 text-white/35" aria-hidden="true">·</span>
              <span>{FORSLOG_INFO.company}</span>
              <span className="mx-1.5 text-white/35" aria-hidden="true">·</span>
              <span>Tous droits réservés.</span>
            </p>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-white/70">
              <span>Oran, Algérie</span>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span>Loi 18-07 / 25-11</span>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span>ANPDP</span>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span>RGPD (UE)</span>
            </p>
          </div>
        </div>
      </footer>

      <Modal
        open={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
        title="Clauses de confidentialité & protection des données"
        subtitle="Algérie (Loi 18-07 / 25-11, décrets & ANPDP) · Union européenne (RGPD)"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-5">
          <div className="space-y-3">
            {PRIVACY_CLAUSES.map((clause) => (
              <div
                key={clause.id}
                className="rounded-2xl border border-petrol-900/10 bg-petrol-50/50 p-4 dark:border-white/10 dark:bg-white/5 space-y-1"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-petrol-900 dark:text-white leading-snug">
                    {clause.title}
                  </h3>
                  <span className="rounded-full bg-apricot-100 px-2.5 py-0.5 text-[11px] font-bold text-[#B04F07] shrink-0">
                    Obligatoire
                  </span>
                </div>
                <p className="text-xs font-semibold text-petrol-700 dark:text-apricot-300">
                  {clause.summary}
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {clause.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-petrol-900/10 pt-4 dark:border-white/10">
            <AlgerianLawsSection />
          </div>
        </div>
      </Modal>

      <Modal
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        title="À propos de Forslog Ltd"
        subtitle="Éditeur de PulseClub · Aïn El Turk, Oran, Algérie"
        maxWidth="max-w-5xl"
      >
        <AboutForslogView onNotify={onToast} />
      </Modal>

      <ShareTicketModal
        ticket={shareTicket}
        onClose={() => setShareTicket(null)}
        onToast={onToast}
      />

      {!selectedAd && !aboutOpen && !privacyOpen && (
        <TimedAdOverlay
          ads={db.ads}
          audience="visiteur"
          onClickAd={onClickAd}
          onOpenAdDetail={onOpenAdDetail}
        />
      )}
    </div>
  );
}
