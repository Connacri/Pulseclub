import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Building2,
  Eye,
  EyeOff,
  MapPin,
  Megaphone,
  Monitor,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import type {
  AppRole,
  CoachProfile,
  PulseClubDatabase,
} from '../../types/pulseclub';
import { DEFAULT_COACHES } from '../../data/seedData';
import { formatCurrency } from '../../utils/logic';
import { getDisciplineColor } from '../../utils/disciplineColors';
import { getClubLogo, getCoachAvatar } from '../../utils/seasons';
import { getActiveAdsForProfile } from '../../data/adsConfig';
import { ROLE_LABELS } from '../../utils/roleAccess';
import {
  getCoachAffiliationLabel,
  getCoachStartingPrice,
  isCoachIndependant,
} from '../../utils/coachProfile';
import { CoachPublicProfilePage } from './CoachPublicProfilePage';
import { ClubPublicProfilePage } from './ClubPublicProfilePage';
import { PulseClubLogo } from './PulseClubLogo';
import { ProfileBanner, resolveProfileBannerTone } from './ProfileBanner';
import { isMemberInClub } from '../../utils/affiliations';
import { isCoachPubliclyVisible } from '../../utils/governance';
import { ModerationStatusPill } from './FreshnessBadge';
import { useMergedCoaches } from '../../hooks/useSyncClubId';

interface PublicProfilePreviewProps {
  db: PulseClubDatabase;
  role: AppRole;
  userDisplayName?: string;
  activeClubId?: string;
  activeCoachId?: string;
  activeMemberId?: string;
  initialCoachId?: string | null;
  onConsumeInitialCoach?: () => void;
  onBack?: () => void;
  onOpenAds?: () => void;
  onOpenCoachHub?: () => void;
  onRequestCoach?: (coachId: string) => void;
  onNotify?: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

export function PublicProfilePreview({
  db,
  role,
  userDisplayName,
  activeClubId,
  activeCoachId,
  activeMemberId,
  initialCoachId = null,
  onConsumeInitialCoach,
  onBack,
  onOpenAds,
  onOpenCoachHub,
  onRequestCoach,
  onNotify,
}: PublicProfilePreviewProps) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [selectedCoachId, setSelectedCoachId] = useState<string | null>(initialCoachId);
  const [selectedClubId, setSelectedClubId] = useState<string | null>(null);
  const [adminCoachFilter, setAdminCoachFilter] = useState<'all' | 'active' | 'inactive'>('all');

  useEffect(() => {
    if (initialCoachId) {
      setSelectedCoachId(initialCoachId);
      setSelectedClubId(null);
      onConsumeInitialCoach?.();
    }
  }, [initialCoachId, onConsumeInitialCoach]);

  const baseCoaches: CoachProfile[] = db.settings.isClearedEmpty
    ? db.coaches || []
    : Array.isArray(db.coaches)
    ? db.coaches
    : DEFAULT_COACHES;

  const { coaches } = useMergedCoaches(baseCoaches);
  const mergedDb = useMemo<PulseClubDatabase>(
    () => ({ ...db, coaches }),
    [db, coaches]
  );

  const isAdminView = role === 'admin';
  const activeCoachesCount = useMemo(
    () => coaches.filter((c) => isCoachPubliclyVisible(c)).length,
    [coaches]
  );
  const inactiveCoachesCount = coaches.length - activeCoachesCount;

  const publicCoaches = useMemo(
    () =>
      isAdminView
        ? coaches.filter((c) => {
            const active = isCoachPubliclyVisible(c);
            if (adminCoachFilter === 'active') return active;
            if (adminCoachFilter === 'inactive') return !active;
            return true;
          })
        : coaches.filter((c) => isCoachPubliclyVisible(c)),
    [coaches, isAdminView, adminCoachFilter]
  );

  const resolvedClubId = activeClubId !== undefined ? activeClubId : role === 'admin' ? db.settings.activeClubManagerId : undefined;
  const resolvedCoachId = activeCoachId !== undefined ? activeCoachId : role === 'admin' ? db.settings.activeCoachId : undefined;
  const resolvedMemberId = activeMemberId !== undefined ? activeMemberId : role === 'admin' ? db.settings.activeClientMemberId : undefined;

  const activeClub = resolvedClubId
    ? db.clubs.find((c) => c.id === resolvedClubId)
    : role === 'admin'
    ? db.clubs[0]
    : undefined;
  const activeCoach = resolvedCoachId
    ? coaches.find((c) => c.id === resolvedCoachId)
    : role === 'admin'
    ? coaches[0]
    : undefined;
  const selectedCoach = selectedCoachId
    ? coaches.find((c) => c.id === selectedCoachId)
    : undefined;
  const selectedClub = selectedClubId
    ? db.clubs.find((c) => c.id === selectedClubId)
    : undefined;
  const activeMember = resolvedMemberId
    ? db.members.find((m) => m.id === resolvedMemberId)
    : role === 'admin'
    ? db.members[0]
    : undefined;
  const activeMemberClubs = activeMember
    ? db.clubs.filter((c) => isMemberInClub(activeMember, c.id))
    : [];
  const activeMemberPersonalCoach =
    activeMember?.personalCoachId
      ? coaches.find((c) => c.id === activeMember.personalCoachId)
      : undefined;
  const activeMemberAffiliation =
    activeMemberClubs.length > 0
      ? activeMemberClubs.map((c) => c.name).join(' · ')
      : activeMemberPersonalCoach
        ? `Coach indépendant · ${activeMemberPersonalCoach.name}`
        : 'PulseClub';

  const activeAds = useMemo(
    () => getActiveAdsForProfile(db.ads || [], 'all').slice(0, 4),
    [db.ads]
  );

  const publicCatalog = useMemo(
    () => (db.catalog || []).filter((it) => it.isPublic && it.isAvailable).slice(0, 4),
    [db.catalog]
  );

  const memberGroups = useMemo(
    () =>
      activeMember
        ? (db.groups || []).filter((g) => g.memberIds.includes(activeMember.id))
        : [],
    [db.groups, activeMember]
  );

  const currency = db.settings.currency;

  return (
    <div className="space-y-5">
      {/* Control Banner (hidden in visitor mode — visitors are already viewing publicly) */}
      {role !== 'visiteur' && (
      <div className="rounded-3xl border border-petrol-200/80 bg-gradient-to-r from-petrol-900 via-petrol-800 to-petrol-700 p-4 sm:p-5 text-white shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-apricot-500 text-petrol-950">
              <Eye className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-apricot-300">
                Aperçu visiteur en direct
              </p>
              <h1 className="font-display text-lg sm:text-xl font-extrabold leading-tight">
                Comme le public me voit · {ROLE_LABELS[role]}
              </h1>
              <p className="mt-0.5 text-xs text-white/80">
                Cette vue montre exactement ce qu’un visiteur non connecté voit de votre profil public. Les données privées restent masquées.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center rounded-xl bg-white/10 p-1">
              <button
                type="button"
                onClick={() => setDevice('desktop')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  device === 'desktop'
                    ? 'bg-white text-petrol-900'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Ordi</span>
              </button>
              <button
                type="button"
                onClick={() => setDevice('mobile')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  device === 'mobile'
                    ? 'bg-white text-petrol-900'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Mobile</span>
              </button>
            </div>

            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-apricot-500 px-3.5 text-xs font-bold text-petrol-950 hover:bg-apricot-400 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Retour espace</span>
              </button>
            )}
          </div>
        </div>
      </div>
      )}

      {/* Simulated Public Frame */}
      <div
        className={`mx-auto transition-all duration-300 ${
          device === 'mobile'
            ? 'max-w-[390px] rounded-[36px] border-[8px] border-petrol-950 bg-[#F8F6F2] p-3 shadow-2xl'
            : 'w-full'
        }`}
      >
        <div className="space-y-5 rounded-3xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-xs">
          {/* Tiny browser/visitor badge */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Fiche publique vérifiée PulseClub
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
              <EyeOff className="h-3.5 w-3.5" />
              Données privées protégées
            </span>
          </div>

          {/* 0. SELECTED COACH OR CLUB DETAILED GLASS PROFILE */}
          {selectedCoach ? (
            <CoachPublicProfilePage
              db={mergedDb}
              coach={selectedCoach}
              device={device}
              canEdit={role === 'coach' && selectedCoach.id === activeCoach?.id}
              canViewContactDetails={role !== 'visiteur'}
              onBack={() => setSelectedCoachId(null)}
              onEdit={onOpenCoachHub}
              onRequestCoach={onRequestCoach}
              onOpenClubProfile={(clubId) => {
                setSelectedCoachId(null);
                setSelectedClubId(clubId);
              }}
              onNotify={onNotify}
            />
          ) : selectedClub ? (
            <ClubPublicProfilePage
              db={mergedDb}
              club={selectedClub}
              device={device}
              canEdit={role === 'admin' || (role === 'club' && selectedClub.id === activeClub?.id)}
              canViewContactDetails={role !== 'visiteur'}
              onBack={() => setSelectedClubId(null)}
              onOpenCoachProfile={(coachId) => {
                setSelectedClubId(null);
                setSelectedCoachId(coachId);
              }}
              onNotify={onNotify}
            />
          ) : (
            <>
              {/* 1. CLUB PUBLIC PREVIEW (EXACT GLASS DESIGN) */}
              {role === 'club' && activeClub && (
                <ClubPublicProfilePage
                  db={mergedDb}
                  club={activeClub}
                  device={device}
                  canEdit
                  canViewContactDetails
                  onOpenCoachProfile={(coachId) => {
                    setSelectedClubId(null);
                    setSelectedCoachId(coachId);
                  }}
                  onNotify={onNotify}
                />
              )}

          {/* 2. COACH PUBLIC PREVIEW */}
          {role === 'coach' && activeCoach && (
            <CoachPublicProfilePage
              db={mergedDb}
              coach={activeCoach}
              device={device}
              canEdit
              onEdit={onOpenCoachHub}
              onRequestCoach={onRequestCoach}
              onOpenClubProfile={(clubId) => {
                setSelectedCoachId(null);
                setSelectedClubId(clubId);
              }}
              onNotify={onNotify}
            />
          )}

          {/* 3. CLIENT / ADHERENT PUBLIC PREVIEW */}
          {role === 'client' && activeMember && (
            <div className="space-y-5">
              <div className="overflow-hidden rounded-3xl border border-slate-200">
                <ProfileBanner
                  tone="client"
                  label="Adhérent"
                  affiliation={activeMemberAffiliation}
                  visibility="public"
                  size="hero"
                />
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-petrol-800 to-petrol-600 font-display text-2xl font-extrabold text-apricot-300 ring-4 ring-apricot-100">
                  {activeMember.fullName
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w) => w[0]?.toUpperCase() || '')
                    .join('')}
                </div>
                <div className="space-y-1.5 min-w-0">
                  <h2 className="font-display text-2xl font-extrabold text-petrol-900">
                    {activeMember.fullName}
                  </h2>
                  <p className="text-sm text-slate-600">
                    Athlète membre · {activeMemberAffiliation}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {activeMember.disciplines.map((disc) => {
                      const theme = getDisciplineColor(disc);
                      return (
                        <span
                          key={disc}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${theme.badgeClass}`}
                        >
                          <span className={`h-2 w-2 rounded-full ${theme.dotClass}`} />
                          {disc}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
              </div>

              {(() => {
                const memberKpis = [
                  {
                    key: 'score',
                    label: 'Indice sportif public',
                    value: activeMember.performanceScore,
                    icon: Award,
                    iconClass: 'text-apricot-500',
                  },
                  {
                    key: 'groups',
                    label: 'Groupes rejoints',
                    value: memberGroups.length,
                    icon: Users,
                    iconClass: 'text-emerald-600',
                  },
                  {
                    key: 'goal',
                    label: 'Objectif / semaine',
                    value: activeMember.sessionsGoalPerWeek,
                    icon: Trophy,
                    iconClass: 'text-amber-500',
                  },
                ].filter((item) => item.value > 0);
                if (memberKpis.length === 0) return null;
                const gridCols =
                  memberKpis.length === 1
                    ? 'grid-cols-1 max-w-xs'
                    : device === 'mobile' || memberKpis.length === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-3';
                return (
                  <div className={`grid gap-3 ${gridCols}`}>
                    {memberKpis.map((item) => {
                      const Icon = item.icon;
                      return (
                        <div key={item.key} className="rounded-2xl bg-slate-50 p-3.5">
                          <Icon className={`h-4 w-4 ${item.iconClass}`} />
                          <p className="mt-1 font-display text-xl font-extrabold text-petrol-900 tabular-nums">
                            {item.value}
                          </p>
                          <p className="text-[11px] text-slate-500">{item.label}</p>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900 flex items-start gap-2">
                <EyeOff className="h-4 w-4 shrink-0 mt-0.5" />
                <p>
                  <strong>Toujours masqués au public :</strong> votre numéro de téléphone, email, contact d’urgence, code QR d’accès, solde carte prépayée et historique de paiements.
                </p>
              </div>
            </div>
          )}

          {/* 4. EXTRA / PARTNER PUBLIC PREVIEW */}
          {role === 'extra' && (
            <div className="space-y-5">
              <div className="overflow-hidden rounded-3xl border border-slate-200">
                <ProfileBanner
                  tone="visiteur"
                  label="Utilisateur & Annonceur"
                  affiliation={userDisplayName || 'PulseClub'}
                  visibility="public"
                  size="hero"
                />
                <div className="p-4 sm:p-5 space-y-1.5">
                  <h2 className="font-display text-2xl font-extrabold text-petrol-900">
                    {userDisplayName || 'Utilisateur PulseClub'}
                  </h2>
                  <p className="text-sm text-slate-600">
                    Voici vos offres, annonces sponsorisées et articles visibles par les visiteurs, clubs et adhérents.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-petrol-900 flex items-center gap-1.5">
                    <Megaphone className="h-4 w-4 text-apricot-500" />
                    Annonces visibles ({activeAds.length})
                  </h3>
                  {onOpenAds && (
                    <button
                      type="button"
                      onClick={onOpenAds}
                      className="text-xs font-bold text-apricot-600 hover:underline cursor-pointer"
                    >
                      Gérer mes pubs
                    </button>
                  )}
                </div>
                <div className={`grid gap-2.5 ${device === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                  {activeAds.map((ad) => (
                    <div key={ad.id} className="rounded-2xl border border-slate-200 p-3.5">
                      <span className="text-[10px] font-bold uppercase text-apricot-600">Sponsorisé</span>
                      <p className="mt-0.5 text-sm font-bold text-slate-900">{ad.title}</p>
                      <p className="text-xs text-slate-500">{ad.subtitle}</p>
                    </div>
                  ))}
                </div>
              </div>

              {publicCatalog.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="font-display text-sm font-bold text-petrol-900 flex items-center gap-1.5">
                    <ShoppingBag className="h-4 w-4 text-apricot-500" />
                    Catalogue public ({publicCatalog.length})
                  </h3>
                  <div className={`grid gap-2.5 ${device === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                    {publicCatalog.map((it) => (
                      <div key={it.id} className="rounded-2xl border border-slate-200 p-3 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{it.title}</p>
                          <p className="text-[11px] text-slate-500 capitalize">{it.category}</p>
                        </div>
                        <span className="font-mono text-xs font-bold text-petrol-800 whitespace-nowrap">
                          {formatCurrency(it.price, it.currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. ADMIN & VISITEUR PUBLIC OVERVIEW */}
          {(role === 'admin' || role === 'visiteur') && (
            <div className="space-y-5">
              <div className="overflow-hidden rounded-3xl bg-petrol-900 text-white">
                <ProfileBanner
                  tone={resolveProfileBannerTone(role)}
                  label={role === 'visiteur' ? 'Visiteur' : 'Réseau PulseClub'}
                  affiliation={role === 'visiteur' ? 'Découvrir clubs & coachs' : 'Vitrine publique du réseau'}
                  visibility="public"
                  size="hero"
                  className="border-b border-white/10"
                />
                <div className="p-5">
                <PulseClubLogo variant="dark" className="h-[26px] sm:h-[30px] w-auto" alt={db.settings.organizationName} />
                <p className="mt-1.5 text-xs text-white/80">
                  {role === 'visiteur'
                    ? 'Consultez librement les clubs ouverts et les fiches détaillées des coachs de club ou indépendants.'
                    : 'Aperçu exact de ce qu’un visiteur non connecté consulte avant inscription.'}
                </p>
                {(() => {
                  const overviewKpis = [
                    { label: 'Clubs ouverts', value: db.clubs.length },
                    { label: 'Séances publiques', value: db.events.length },
                    { label: 'Coachs', value: publicCoaches.length },
                    { label: 'Annonces actives', value: activeAds.length },
                  ].filter((item) => item.value > 0);
                  if (overviewKpis.length === 0) return null;
                  const gridCols =
                    overviewKpis.length === 1
                      ? 'grid-cols-1 max-w-xs'
                      : device === 'mobile' || overviewKpis.length === 2
                      ? 'grid-cols-2'
                      : overviewKpis.length === 3
                      ? 'grid-cols-3'
                      : 'grid-cols-4';
                  return (
                    <div className={`mt-4 grid gap-2.5 ${gridCols}`}>
                      {overviewKpis.map((item) => (
                        <div key={item.label} className="rounded-2xl bg-white/10 p-3">
                          <p className="font-display text-xl font-extrabold tabular-nums">{item.value}</p>
                          <p className="text-[11px] text-white/75">{item.label}</p>
                        </div>
                      ))}
                    </div>
                  );
                })()}
                </div>
              </div>

              {db.clubs.length > 0 && (
              <div className={`grid gap-3 ${device === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'}`}>
                {db.clubs.map((club) => (
                  <button
                    key={club.id}
                    type="button"
                    onClick={() => {
                      setSelectedCoachId(null);
                      setSelectedClubId(club.id);
                    }}
                    className="overflow-hidden rounded-2xl border border-slate-200 flex flex-col text-left bg-white hover:border-indigo-300 hover:shadow-md transition cursor-pointer"
                  >
                    <ProfileBanner
                      tone="club"
                      label="Club"
                      affiliation={club.city}
                      visibility="public"
                      visibilityLabel="Public"
                      size="compact"
                    />
                    <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between w-full">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2.5">
                          <img
                            referrerPolicy="no-referrer"
                            src={getClubLogo(club)}
                            alt={club.name}
                            className="h-10 w-10 rounded-full object-cover bg-white shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{club.name}</p>
                            <p className="text-[11px] text-slate-500 flex items-center gap-1">
                              <Building2 className="h-3 w-3" />
                              {club.city}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {club.disciplines.slice(0, 3).map((d) => (
                            <span key={d} className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${getDisciplineColor(d).badgeClass}`}>
                              {d}
                            </span>
                          ))}
                        </div>
                      </div>
                      <span className="mt-2 inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3 text-[11px] font-bold text-white">
                        <span>Voir le profil</span>
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
              )}
            </div>
          )}

          {/* 5b. PUBLIC CLUBS DIRECTORY (accessible to ALL roles except admin/visiteur who already see it above) */}
          {role !== 'admin' && role !== 'visiteur' && db.clubs.length > 0 && (
            <div className="space-y-3 border-t border-slate-100 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-extrabold text-petrol-900 flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-indigo-500" />
                  <span>Clubs du réseau ({db.clubs.length})</span>
                </h3>
                <span className="text-[11px] text-slate-500">
                  Consultable par tous les profils
                </span>
              </div>
              <div className={`grid gap-3 ${device === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
                {db.clubs.map((club) => (
                  <button
                    key={club.id}
                    type="button"
                    onClick={() => {
                      setSelectedCoachId(null);
                      setSelectedClubId(club.id);
                    }}
                    className="overflow-hidden rounded-2xl border border-slate-200 flex flex-col text-left bg-white hover:border-indigo-300 hover:shadow-md transition cursor-pointer"
                  >
                    <ProfileBanner
                      tone="club"
                      label="Club"
                      affiliation={club.city}
                      visibility="public"
                      visibilityLabel="Public"
                      size="compact"
                    />
                    <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between w-full">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2.5">
                          <img
                            referrerPolicy="no-referrer"
                            src={getClubLogo(club)}
                            alt={club.name}
                            className="h-10 w-10 rounded-full object-cover bg-white shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{club.name}</p>
                            <p className="text-[11px] text-slate-500 truncate">{club.city}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {club.disciplines.slice(0, 3).map((d) => (
                            <span key={d} className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${getDisciplineColor(d).badgeClass}`}>
                              {d}
                            </span>
                          ))}
                        </div>
                      </div>
                      <span className="mt-2 inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3 text-[11px] font-bold text-white">
                        <span>Voir le profil</span>
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 6. PUBLIC COACHES & SERVICES DIRECTORY (for ALL roles; Admin sees active & inactive) */}
          {(publicCoaches.length > 0 || (isAdminView && coaches.length > 0)) && (
            <div className="space-y-3 border-t border-slate-100 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-extrabold text-petrol-900 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-apricot-500" />
                  <span>
                    {isAdminView
                      ? `Coachs actifs & inactifs (${publicCoaches.length})`
                      : `Coachs & Services publics (${publicCoaches.length})`}
                  </span>
                </h3>
                {isAdminView ? (
                  <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-slate-100 p-1">
                    {(
                      [
                        { id: 'all', label: `Tous (${coaches.length})` },
                        { id: 'active', label: `Actifs (${activeCoachesCount})` },
                        { id: 'inactive', label: `Inactifs (${inactiveCoachesCount})` },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAdminCoachFilter(opt.id)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                          adminCoachFilter === opt.id
                            ? 'bg-petrol-900 text-white'
                            : 'text-slate-600 hover:text-petrol-950'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <span className="text-[11px] text-slate-500">
                    Club & Indépendants free-lance
                  </span>
                )}
              </div>
              {publicCoaches.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-center text-xs font-semibold text-slate-500">
                  Aucun coach dans cette catégorie.
                </p>
              ) : (
              <div className={`grid gap-3 ${device === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
                {publicCoaches.map((coach) => {
                  const indep = isCoachIndependant(coach, db.clubs);
                  const affiliation = getCoachAffiliationLabel(coach, db.clubs);
                  const startingPrice = getCoachStartingPrice(coach);
                  const serviceCount = coach.services?.length || 0;
                  const coachActive = isCoachPubliclyVisible(coach);
                  return (
                    <div
                      key={coach.id}
                      className={`overflow-hidden flex flex-col justify-between rounded-2xl border ${
                        coachActive
                          ? 'border-slate-200 bg-slate-50/60'
                          : 'border-amber-200 bg-amber-50/50'
                      }`}
                    >
                      <ProfileBanner
                        tone={indep ? 'coach_indep' : 'coach'}
                        label={indep ? 'Coach indépendant' : 'Coach rattaché'}
                        affiliation={indep ? undefined : affiliation}
                        visibility={coach.isPublic !== false ? 'public' : 'private'}
                        visibilityLabel={coach.isPublic !== false ? 'Public' : 'Privé'}
                        size="compact"
                      />
                      {isAdminView && (
                        <div className="flex flex-wrap items-center gap-1.5 px-4 pt-3">
                          <ModerationStatusPill
                            status={coach.status || (coach.isPublic === false ? 'en_attente' : 'valide')}
                          />
                        </div>
                      )}
                      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-3">
                          <img
                            referrerPolicy="no-referrer"
                            src={getCoachAvatar(coach)}
                            alt={coach.name}
                            className="h-12 w-12 rounded-full object-cover ring-2 ring-apricot-200 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-petrol-950 truncate">
                              Coach {coach.name}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {affiliation}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1">
                          {coach.specialties.slice(0, 3).map((d) => (
                            <span
                              key={d}
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${getDisciplineColor(d).badgeClass}`}
                            >
                              {d}
                            </span>
                          ))}
                        </div>

                        <p className="line-clamp-2 text-xs text-slate-600">
                          {coach.bio || 'Accompagnement personnalisé et séances adaptées à votre niveau.'}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                          {coach.city && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-apricot-500" />
                              {coach.city}
                            </span>
                          )}
                          {startingPrice && (
                            <span className="font-mono font-bold text-petrol-900">
                              dès {formatCurrency(startingPrice, currency)}
                            </span>
                          )}
                          {serviceCount > 0 && (
                            <span>{serviceCount} service{serviceCount > 1 ? 's' : ''}</span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedCoachId(coach.id)}
                        className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-petrol-900 px-3 text-xs font-bold text-white hover:bg-petrol-800 cursor-pointer"
                      >
                        <span>Voir la fiche services</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              )}
            </div>
          )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
