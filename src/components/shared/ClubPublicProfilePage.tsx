import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Building2,
  CalendarDays,
  Clock,
  Dumbbell,
  ExternalLink,
  Flag,
  Home,
  MapPin,
  Phone,
  Plus,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Wand2,
} from 'lucide-react';
import type { Club, CoachProfile, PulseClubDatabase } from '../../types/pulseclub';
import { useMergedCoaches } from '../../hooks/useSyncClubId';
import { getDisciplineColor } from '../../utils/disciplineColors';
import { formatDateShort } from '../../utils/logic';
import { getClubLogo, getCoachAvatar } from '../../utils/seasons';
import { getClubCoords } from '../../utils/geo';
import { getHolidayForDate, getClubHolidayStatus } from '../../utils/holidays';
import { isCoachInClub, isMemberInClub } from '../../utils/affiliations';
import { ClubVerificationBadge, FreshnessBadge, ModerationStatusPill } from './FreshnessBadge';
import {
  GlassArcMicroWidget,
  GlassCapsuleStepper,
  GlassGradientRing,
  type GlassStepperStep,
} from './GlassProfileWidgets';

interface ClubPublicProfilePageProps {
  db: PulseClubDatabase;
  club: Club;
  device?: 'desktop' | 'mobile';
  canEdit?: boolean;
  canViewContactDetails?: boolean;
  joinLabel?: string;
  onBack?: () => void;
  onEdit?: () => void;
  onJoinClub?: (club: Club) => void;
  onOpenCoachProfile?: (coachId: string) => void;
  onNotify?: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

export function ClubPublicProfilePage({
  db,
  club,
  device = 'desktop',
  canEdit = false,
  canViewContactDetails = true,
  joinLabel = 'Rejoindre ce club',
  onBack,
  onEdit,
  onJoinClub,
  onOpenCoachProfile,
  onNotify,
}: ClubPublicProfilePageProps) {
  const [dockTab, setDockTab] = useState<'overview' | 'analyze'>('overview');
  const [stepIndex, setStepIndex] = useState(0);
  const today = new Date().toISOString().slice(0, 10);

  const memberCount = useMemo(
    () => (db.members || []).filter((m) => isMemberInClub(m, club.id)).length,
    [db.members, club.id]
  );

  const clubEvents = useMemo(
    () =>
      (db.events || [])
        .filter((e) => e.clubId === club.id)
        .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`))
        .slice(0, 8),
    [db.events, club.id]
  );

  const { coaches: mergedCoaches } = useMergedCoaches(db.coaches || []);

  const clubCoaches = useMemo<CoachProfile[]>(
    () =>
      mergedCoaches.filter(
        (c) => c.isPublic !== false && isCoachInClub(c, club.id)
      ),
    [mergedCoaches, club.id]
  );

  const occupancyPct = useMemo(() => {
    if (!club.capacity || club.capacity <= 0) return 0;
    return Math.min(100, Math.round((memberCount / club.capacity) * 100));
  }, [memberCount, club.capacity]);

  const ratingPct = Math.min(100, Math.round((club.rating / 5) * 100));
  const todayHoliday = getHolidayForDate(db.holidays || [], today, club.id);
  const coords = getClubCoords(club);
  const directionsUrl = `https://www.openstreetmap.org/?mlat=${coords.lat}&mlon=${coords.lng}#map=16/${coords.lat}/${coords.lng}`;
  const isVerified = Boolean(club.isVerified || club.verificationStatus === 'verifie');

  const stepperSteps = useMemo<GlassStepperStep[]>(() => {
    const discSummary =
      club.disciplines.length > 0
        ? club.disciplines.slice(0, 5).join(', ')
        : 'Multisport & remise en forme';
    const nextSession = clubEvents[0];

    return [
      {
        id: 'identity',
        label: 'Identité',
        sublabel: club.city,
        tipTitle: `À propos de ${club.name}`,
        tipLine1: `Club sportif basé à ${club.address}, ${club.city}.`,
        tipLine2: club.openingHours
          ? `Ouvert : ${club.openingHours}${club.worksOnHolidays !== false ? ' · Jours fériés ouverts' : ' · Fermé jours fériés'}.`
          : 'Horaires mis à jour par la direction du club.',
      },
      {
        id: 'disciplines',
        label: 'Disciplines',
        sublabel: `${club.disciplines.length} sport${club.disciplines.length > 1 ? 's' : ''}`,
        tipTitle: `${club.disciplines.length} discipline${club.disciplines.length > 1 ? 's' : ''} encadrée${club.disciplines.length > 1 ? 's' : ''}`,
        tipLine1: discSummary,
        tipLine2:
          clubCoaches.length > 0
            ? `Encadrées par ${clubCoaches.length} coach${clubCoaches.length > 1 ? 's' : ''} actif${clubCoaches.length > 1 ? 's' : ''} sur la plateforme.`
            : 'Encadrement assuré par l’équipe technique du club.',
      },
      {
        id: 'schedule',
        label: 'Planning',
        sublabel: `${clubEvents.length} créneau${clubEvents.length > 1 ? 'x' : ''}`,
        tipTitle: nextSession ? `Prochaine séance : ${nextSession.title}` : 'Planning hebdomadaire',
        tipLine1: nextSession
          ? `${formatDateShort(nextSession.date)} · ${nextSession.startTime}–${nextSession.endTime} · Coach ${nextSession.coach}`
          : 'Les nouveaux créneaux collectifs sont publiés régulièrement.',
        tipLine2: `${memberCount} adhérent${memberCount > 1 ? 's' : ''} inscrit${memberCount > 1 ? 's' : ''} pour une capacité de ${club.capacity} places.`,
      },
      {
        id: 'verified',
        label: isVerified ? 'Vérifié' : 'Actif',
        sublabel: isVerified ? 'Label' : 'Réseau',
        tipTitle: isVerified ? 'Club vérifié PulseClub' : 'Club présent sur le réseau PulseClub',
        tipLine1: isVerified
          ? `Fiche authentifiée avec une note moyenne de ${club.rating.toFixed(1)}/5.`
          : `Note moyenne de la communauté : ${club.rating.toFixed(1)}/5.`,
        tipLine2: todayHoliday
          ? `Aujourd’hui (${todayHoliday.title}) : ${getClubHolidayStatus(club, todayHoliday).label}.`
          : 'Données privées et documents internes toujours protégés.',
      },
      {
        id: 'contact',
        label: 'Rejoindre',
        sublabel: 'Contact',
        tipTitle: `Contacter ${club.name}`,
        tipLine1: canViewContactDetails
          ? `${club.address}, ${club.city}${club.phone ? ` · Tél : ${club.phone}` : ''}`
          : `${club.city} · Coordonnées complètes après connexion.`,
        tipLine2: 'Cliquez sur le bouton + ci-dessous pour demander votre adhésion.',
      },
    ];
  }, [club, clubEvents, clubCoaches.length, memberCount, isVerified, todayHoliday, canViewContactDetails]);

  const handleShare = async () => {
    const text = `${club.name} (${club.city}) — ${club.disciplines.join(', ')} · Note ${club.rating.toFixed(1)}/5`;
    try {
      if (navigator.share) {
        await navigator.share({ title: club.name, text });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        onNotify?.('Fiche du club copiée dans le presse-papiers.', 'success');
        return;
      }
    } catch {
      // User cancelled share sheet
    }
    onNotify?.(text, 'info');
  };

  const handlePrimaryAction = () => {
    if (onJoinClub) {
      onJoinClub(club);
      return;
    }
    setDockTab('analyze');
    setStepIndex(4);
    onNotify?.(`Contact ${club.name} affiché ci-dessous.`, 'info');
  };

  const clubLogoUrl = getClubLogo(club);
  const formattedToday = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date());
    } catch {
      return today;
    }
  }, [today]);

  return (
    <div className="space-y-6">
      {/* Compact top navigation bar */}
      {(onBack || onEdit) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-4 text-xs font-bold text-slate-800 shadow-xs hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Retour</span>
            </button>
          ) : (
            <span />
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-4 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Partager</span>
            </button>
            {canEdit && onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-indigo-600 px-4 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 cursor-pointer"
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span>Modifier mon club</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* REFERENCE IMAGE 2: Frosted Glass Profile Showcase Card */}
      <section className="relative mx-auto overflow-hidden rounded-[36px] border border-white/90 bg-gradient-to-b from-[#FFFFFF] via-[#F7F9FF] to-[#D9E2FF] p-5 sm:p-7 shadow-[0_28px_60px_-24px_rgba(79,70,229,0.28),0_8px_22px_-12px_rgba(15,23,42,0.1)]">
        {/* Soft luminous ambient bottom glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 left-1/2 h-52 w-[90%] -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-300/30 via-indigo-400/35 to-violet-400/35 blur-3xl"
        />

        {/* Top header bar (centered on mobile) */}
        <div
          className={`relative z-10 flex gap-3 sm:gap-4 ${
            device === 'mobile'
              ? 'flex-col-reverse items-center text-center'
              : 'flex-col-reverse items-center text-center sm:flex-row sm:items-start sm:justify-between sm:text-left'
          }`}
        >
          <div className="min-w-0">
            <div
              className={`flex items-center gap-1.5 text-sm font-semibold text-slate-500 ${
                device === 'mobile' ? 'justify-center' : 'justify-center sm:justify-start'
              }`}
            >
              <Building2 className="h-4 w-4 text-indigo-500 shrink-0" />
              <span className="truncate">Club sportif · {club.city}</span>
            </div>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 leading-tight break-words">
              {club.name}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">{formattedToday}</p>
          </div>

          <div className="relative shrink-0">
            <img
              referrerPolicy="no-referrer"
              src={clubLogoUrl}
              alt={`Logo ${club.name}`}
              className="h-16 w-16 sm:h-16 sm:w-16 rounded-full object-cover bg-white ring-4 ring-white shadow-[0_10px_24px_-8px_rgba(15,23,42,0.22)]"
            />
            {isVerified && (
              <span
                title="Club vérifié"
                className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white ring-2 ring-white"
              >
                <ShieldCheck className="h-3 w-3" />
              </span>
            )}
          </div>
        </div>

        {/* Main elevated frosted glass summary card */}
        <div className="relative z-10 mt-5 rounded-[30px] border border-white/95 bg-white/75 p-5 sm:p-6 backdrop-blur-xl shadow-[0_20px_42px_-18px_rgba(79,70,229,0.22),inset_0_1px_0_rgba(255,255,255,0.95)]">
          <div
            className={`flex gap-6 ${
              device === 'mobile'
                ? 'flex-col items-center text-center'
                : 'flex-col items-center text-center sm:flex-row sm:items-center sm:justify-between sm:text-left'
            }`}
          >
            {/* Left hero KPI block */}
            <div className="min-w-0 space-y-2">
              <p className="text-xs sm:text-sm font-semibold text-slate-600">
                Capacité &amp; communauté
              </p>
              <p className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 tabular-nums leading-none">
                {club.capacity}
                <span className="ml-2 text-base font-semibold text-slate-400">places</span>
              </p>
              <div
                className={`flex flex-wrap items-center gap-2 pt-1 ${
                  device === 'mobile' ? 'justify-center' : 'justify-center sm:justify-start'
                }`}
              >
                <span className="text-sm font-medium text-slate-500">
                  {memberCount} adhérent{memberCount > 1 ? 's' : ''} actif{memberCount > 1 ? 's' : ''}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-emerald-600 shadow-[0_4px_12px_-4px_rgba(16,185,129,0.3)] border border-emerald-100">
                  <TrendingUp className="h-3.5 w-3.5" />
                  {club.rating.toFixed(1)} / 5
                </span>
              </div>
              <div
                className={`flex flex-wrap items-center gap-1.5 pt-1 ${
                  device === 'mobile' ? 'justify-center' : 'justify-center sm:justify-start'
                }`}
              >
                <ClubVerificationBadge
                  isVerified={club.isVerified}
                  verificationStatus={club.verificationStatus}
                  size="sm"
                />
                <ModerationStatusPill status={club.moderationStatus || 'valide'} size="sm" />
              </div>
            </div>

            {/* Right glowing gradient ring gauge */}
            <GlassGradientRing
              percent={occupancyPct > 0 ? occupancyPct : ratingPct}
              value={occupancyPct > 0 ? `${occupancyPct}%` : `${club.rating.toFixed(1)}`}
              label={occupancyPct > 0 ? 'Occupation' : 'Note globale'}
              size={device === 'mobile' ? 142 : 158}
            />
          </div>

          {/* Centered frosted pill micro-widgets with mini radial arcs */}
          <div className="mt-6 flex flex-wrap justify-center gap-2.5 pb-1">
            <GlassArcMicroWidget
              title={`${club.disciplines.length} Sport${club.disciplines.length > 1 ? 's' : ''}`}
              subtitle={club.disciplines[0] || 'Multisport'}
              percent={Math.min(100, Math.max(25, club.disciplines.length * 18))}
              tone="violet"
              icon={<Dumbbell className="h-3.5 w-3.5" />}
              onClick={() => {
                setDockTab('analyze');
                setStepIndex(1);
              }}
            />
            <GlassArcMicroWidget
              title={`${clubEvents.length} Séance${clubEvents.length > 1 ? 's' : ''}`}
              subtitle="Planning public"
              percent={Math.min(100, Math.max(22, clubEvents.length * 14))}
              tone="cyan"
              icon={<CalendarDays className="h-3.5 w-3.5" />}
              onClick={() => {
                setDockTab('analyze');
                setStepIndex(2);
              }}
            />
            <GlassArcMicroWidget
              title={`${clubCoaches.length} Coach${clubCoaches.length > 1 ? 's' : ''}`}
              subtitle="Équipe affiliée"
              percent={Math.min(100, Math.max(25, clubCoaches.length * 25))}
              tone="indigo"
              icon={<Users className="h-3.5 w-3.5" />}
              onClick={() => {
                setDockTab('analyze');
                setStepIndex(3);
              }}
            />
            <GlassArcMicroWidget
              title={`${club.rating.toFixed(1)} / 5`}
              subtitle="Satisfaction"
              percent={ratingPct}
              tone="emerald"
              icon={<Star className="h-3.5 w-3.5" />}
              onClick={() => {
                setDockTab('overview');
                setStepIndex(3);
              }}
            />
          </div>
        </div>

        {/* Floating translucent bottom pill action dock */}
        <div className="relative z-10 mt-6 flex justify-center">
          <div className="inline-flex items-center gap-6 sm:gap-9 rounded-full border border-white/80 bg-white/45 px-6 sm:px-8 py-2 backdrop-blur-xl shadow-[0_14px_34px_-12px_rgba(79,70,229,0.32),inset_0_1px_0_rgba(255,255,255,0.85)]">
            <button
              type="button"
              onClick={() => setDockTab('overview')}
              className={`flex min-h-[46px] min-w-[60px] flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition cursor-pointer ${
                dockTab === 'overview'
                  ? 'text-indigo-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Home className={`h-5 w-5 ${dockTab === 'overview' ? 'fill-indigo-100' : ''}`} />
              <span>Aperçu</span>
            </button>

            <button
              type="button"
              onClick={handlePrimaryAction}
              aria-label={joinLabel}
              title={joinLabel}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-slate-900 shadow-[0_12px_28px_-8px_rgba(79,70,229,0.45),inset_0_1px_2px_rgba(255,255,255,1)] border border-white transition hover:scale-105 hover:text-indigo-600 active:scale-95 cursor-pointer"
            >
              <Plus className="h-6 w-6 stroke-[2.4]" />
            </button>

            <button
              type="button"
              onClick={() => setDockTab('analyze')}
              className={`flex min-h-[46px] min-w-[60px] flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition cursor-pointer ${
                dockTab === 'analyze'
                  ? 'text-indigo-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className={`h-5 w-5 ${dockTab === 'analyze' ? 'fill-indigo-100' : ''}`} />
              <span>Détails</span>
            </button>
          </div>
        </div>
      </section>

      {/* REFERENCE IMAGE 1: Overlapping Capsule Stepper + Floating Avatar Tip Card */}
      <GlassCapsuleStepper
        heading="Découvrir ce club étape par étape"
        steps={stepperSteps}
        activeStepIndex={stepIndex}
        onSelectStep={(idx) => {
          setStepIndex(idx);
          if (idx === 1 || idx === 2 || idx === 4) setDockTab('analyze');
        }}
        avatarUrl={clubLogoUrl}
        avatarAlt={club.name}
        avatarFallback={club.name}
        compact={device === 'mobile'}
        verified={isVerified}
      />

      {/* Contextual detail sections centered cleanly on mobile */}
      <div
        className={`grid gap-4 ${
          device === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-3'
        }`}
      >
        <div className="flex flex-col items-center text-center sm:items-start sm:text-left rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-xs space-y-3">
          <h3 className="font-display text-sm font-extrabold text-slate-900 flex items-center justify-center sm:justify-start gap-2">
            <Dumbbell className="h-4 w-4 text-violet-500" />
            <span>Disciplines ({club.disciplines.length})</span>
          </h3>
          <div className="flex flex-wrap justify-center sm:justify-start gap-1.5">
            {club.disciplines.length === 0 ? (
              <span className="text-xs text-slate-500">Multisport &amp; Remise en forme</span>
            ) : (
              club.disciplines.map((disc) => {
                const theme = getDisciplineColor(disc);
                return (
                  <span
                    key={disc}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${theme.badgeClass}`}
                  >
                    <span className={`h-2 w-2 rounded-full ${theme.dotClass}`} />
                    {disc}
                  </span>
                );
              })
            )}
          </div>
        </div>

        <div className="flex flex-col items-center text-center sm:items-start sm:text-left rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-xs space-y-2.5 text-xs text-slate-700">
          <h3 className="font-display text-sm font-extrabold text-slate-900 flex items-center justify-center sm:justify-start gap-2">
            <Clock className="h-4 w-4 text-cyan-500" />
            <span>Horaires &amp; Localisation</span>
          </h3>
          <p className="flex items-start justify-center sm:justify-start gap-2">
            <MapPin className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
            <span>
              {club.address}, {club.city}
            </span>
          </p>
          <p className="flex items-start justify-center sm:justify-start gap-2">
            <Clock className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
            <span>{club.openingHours}</span>
          </p>
          <p className="flex items-center justify-center sm:justify-start gap-2">
            <Flag className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              {club.worksOnHolidays !== false
                ? `Ouvert jours fériés (${club.holidayHours || 'horaires réduits'})`
                : 'Fermé jours fériés DZ'}
            </span>
          </p>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline"
          >
            <span>Ouvrir sur la carte</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <div className="flex flex-col items-center text-center sm:items-start sm:text-left rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-xs space-y-2.5 text-xs text-slate-700">
          <h3 className="font-display text-sm font-extrabold text-slate-900 flex items-center justify-center sm:justify-start gap-2">
            <Sparkles className="h-4 w-4 text-indigo-500" />
            <span>Contact &amp; Fiabilité</span>
          </h3>
          {canViewContactDetails && club.phone ? (
            <p className="flex items-center justify-center sm:justify-start gap-2 font-mono">
              <Phone className="h-4 w-4 text-indigo-500 shrink-0" />
              <span>{club.phone}</span>
            </p>
          ) : (
            <p className="text-slate-500">Coordonnées accessibles après connexion.</p>
          )}
          <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 pt-1">
            <FreshnessBadge
              label="Données"
              dateIso={club.lastUpdatedAt}
              thresholdDays={db.settings.monthlyWarningDaysThreshold || 30}
            />
            <FreshnessBadge
              label="Planning"
              dateIso={club.scheduleUpdatedAt || club.lastUpdatedAt}
              thresholdDays={db.settings.monthlyWarningDaysThreshold || 30}
            />
          </div>
          {onJoinClub && (
            <button
              type="button"
              onClick={() => onJoinClub(club)}
              className="mt-2 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 text-xs font-bold text-white shadow-sm hover:brightness-105 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{joinLabel}</span>
            </button>
          )}
        </div>
      </div>

      {/* Affiliated coaches (clickable!) */}
      {clubCoaches.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-display text-base font-extrabold text-slate-900 flex items-center justify-center sm:justify-start gap-2">
            <Users className="h-4 w-4 text-indigo-500" />
            <span>Coachs du club ({clubCoaches.length})</span>
          </h3>
          <div
            className={`grid gap-3 ${
              device === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {clubCoaches.map((coach) => (
              <button
                key={coach.id}
                type="button"
                onClick={() => onOpenCoachProfile?.(coach.id)}
                disabled={!onOpenCoachProfile}
                className={`flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-xs transition ${
                  onOpenCoachProfile
                    ? 'cursor-pointer hover:border-indigo-300 hover:shadow-md'
                    : 'cursor-default'
                }`}
              >
                <img
                  referrerPolicy="no-referrer"
                  src={getCoachAvatar(coach)}
                  alt={coach.name}
                  className="h-12 w-12 rounded-full object-cover ring-2 ring-indigo-100 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">Coach {coach.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {coach.specialties.slice(0, 2).join(' · ') || 'Coaching sportif'}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Public schedule events (expanded automatically on Détails tab or overview preview) */}
      {clubEvents.length > 0 && (dockTab === 'analyze' || clubEvents.length > 0) && (
        <div className="space-y-3">
          <h3 className="font-display text-base font-extrabold text-slate-900 flex items-center justify-center sm:justify-start gap-2">
            <CalendarDays className="h-4 w-4 text-cyan-500" />
            <span>Séances &amp; créneaux publics ({clubEvents.length})</span>
          </h3>
          <div
            className={`grid gap-2.5 ${
              device === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
            {(dockTab === 'analyze' ? clubEvents : clubEvents.slice(0, 4)).map((ev) => {
              const theme = getDisciplineColor(ev.discipline);
              const seatsLeft = Math.max(0, ev.capacity - ev.registeredMemberIds.length);
              return (
                <div
                  key={ev.id}
                  style={theme.borderLeftStyle}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-l-4 border-slate-200/80 bg-white px-4 py-3 shadow-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{ev.title}</p>
                    <p className="truncate text-[11px] text-slate-500">
                      {formatDateShort(ev.date)} · {ev.startTime}–{ev.endTime} · {ev.discipline} · Coach {ev.coach}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-700">
                    {seatsLeft} pl.
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
