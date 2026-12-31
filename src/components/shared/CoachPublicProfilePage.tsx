import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart3,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flag,
  Globe,
  Home,
  Mail,
  MapPin,
  Phone,
  Plus,
  Share2,
  Sparkles,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import type { CoachProfile, PulseClubDatabase } from '../../types/pulseclub';
import {
  formatCoachServiceFormat,
  getCoachAffiliationLabel,
  getCoachStartingPrice,
  isCoachIndependant,
} from '../../utils/coachProfile';
import { getDisciplineColor } from '../../utils/disciplineColors';
import { formatCurrency, formatDateShort } from '../../utils/logic';
import { getCoachAvatar } from '../../utils/seasons';
import { FreshnessBadge, ModerationStatusPill } from './FreshnessBadge';
import {
  GlassArcMicroWidget,
  GlassCapsuleStepper,
  GlassGradientRing,
  type GlassStepperStep,
} from './GlassProfileWidgets';

interface CoachPublicProfilePageProps {
  db: PulseClubDatabase;
  coach: CoachProfile;
  device?: 'desktop' | 'mobile';
  canEdit?: boolean;
  canViewContactDetails?: boolean;
  onBack?: () => void;
  onEdit?: () => void;
  onRequestCoach?: (coachId: string) => void;
  onOpenClubProfile?: (clubId: string) => void;
  onNotify?: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

export function CoachPublicProfilePage({
  db,
  coach,
  device = 'desktop',
  canEdit = false,
  canViewContactDetails = true,
  onBack,
  onEdit,
  onRequestCoach,
  onOpenClubProfile,
  onNotify,
}: CoachPublicProfilePageProps) {
  const [dockTab, setDockTab] = useState<'overview' | 'analyze'>('overview');
  const [stepIndex, setStepIndex] = useState(0);

  const currency = db.settings.currency;
  const indep = isCoachIndependant(coach, db.clubs);
  const affiliationLabel = getCoachAffiliationLabel(coach, db.clubs);
  const startingPrice = getCoachStartingPrice(coach);
  const services = coach.services || [];
  const certifications = coach.certifications || [];
  const languages = coach.languages || [];

  const primaryClub = useMemo(
    () => (coach.primaryClubId ? db.clubs.find((c) => c.id === coach.primaryClubId) : undefined),
    [db.clubs, coach.primaryClubId]
  );

  const coachEvents = useMemo(
    () =>
      db.events
        .filter((e) => e.coach.toLowerCase() === coach.name.toLowerCase())
        .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`))
        .slice(0, 6),
    [db.events, coach.name]
  );

  const coachMasterclasses = useMemo(
    () =>
      (db.masterclasses || []).filter(
        (mc) =>
          mc.status === 'publiee' &&
          (mc.coachName.toLowerCase() === coach.name.toLowerCase() ||
            (coach.email && mc.email.toLowerCase() === coach.email.toLowerCase()))
      ),
    [db.masterclasses, coach.name, coach.email]
  );

  const avatarUrl = getCoachAvatar(coach);
  const isAvailable = coach.acceptsNewClients !== false;
  const isVerified = coach.status !== 'revoque' && coach.status !== 'suspendu';

  const profileScore = useMemo(() => {
    let score = 40;
    if (coach.bio) score += 15;
    if (coach.specialties.length > 0) score += 12;
    if (services.length > 0 || coach.hourlyRateDzd) score += 13;
    if (certifications.length > 0) score += 10;
    if (coach.experienceYears && coach.experienceYears > 0) score += 10;
    return Math.min(100, score);
  }, [coach, services.length, certifications.length]);

  const formattedToday = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date());
    } catch {
      return new Date().toISOString().slice(0, 10);
    }
  }, []);

  const stepperSteps = useMemo<GlassStepperStep[]>(() => {
    const specSummary =
      coach.specialties.length > 0
        ? coach.specialties.slice(0, 5).join(', ')
        : 'Multisport & coaching personnalisé';
    const nextEvent = coachEvents[0];

    return [
      {
        id: 'profil',
        label: 'Profil',
        sublabel: indep ? 'Free-lance' : 'Coach club',
        tipTitle: `À propos de Coach ${coach.name}`,
        tipLine1:
          coach.bio ||
          (indep
            ? 'Coach sportif indépendant disponible pour séances individuelles, petits groupes et collaborations club.'
            : `Coach certifié au sein de ${affiliationLabel}, disponible pour cours collectifs et suivi privé.`),
        tipLine2: `${coach.city || coach.serviceZone || 'Algérie'}${coach.experienceYears ? ` · ${coach.experienceYears} ans d’expérience` : ''}.`,
      },
      {
        id: 'services',
        label: 'Services',
        sublabel: `${services.length || 1} offre${(services.length || 1) > 1 ? 's' : ''}`,
        tipTitle: startingPrice
          ? `Prestations dès ${formatCurrency(startingPrice, currency)}`
          : 'Accompagnement sur mesure',
        tipLine1: `Disciplines : ${specSummary}.`,
        tipLine2:
          services.length > 0
            ? `${services.length} prestation${services.length > 1 ? 's' : ''} détaillée${services.length > 1 ? 's' : ''} consultable${services.length > 1 ? 's' : ''} ci-dessous.`
            : 'Contactez le coach via le bouton + pour convenir de votre programme.',
      },
      {
        id: 'planning',
        label: 'Planning',
        sublabel: `${coachEvents.length} créneau${coachEvents.length > 1 ? 'x' : ''}`,
        tipTitle: nextEvent ? `Prochain cours : ${nextEvent.title}` : 'Disponibilités flexibles',
        tipLine1: nextEvent
          ? `${formatDateShort(nextEvent.date)} · ${nextEvent.startTime}–${nextEvent.endTime} · ${nextEvent.room}`
          : coach.availabilitySummary || 'Créneaux flexibles en semaine et le week-end.',
        tipLine2: coach.worksOnHolidays
          ? 'Disponible également les jours fériés DZ.'
          : 'Repos les jours fériés DZ.',
      },
      {
        id: 'certifie',
        label: 'Certifié',
        sublabel: `${certifications.length} diplôme${certifications.length > 1 ? 's' : ''}`,
        tipTitle:
          certifications.length > 0
            ? 'Diplômes & qualifications'
            : 'Coach actif sur PulseClub',
        tipLine1:
          certifications.length > 0
            ? certifications.slice(0, 3).join(' · ')
            : `Indice de complétude du profil : ${profileScore}%.`,
        tipLine2: languages.length > 0 ? `Langues : ${languages.join(' · ')}.` : 'Fiche publique vérifiée.',
      },
      {
        id: 'contact',
        label: 'Réserver',
        sublabel: 'Contact',
        tipTitle: `Contacter Coach ${coach.name}`,
        tipLine1: canViewContactDetails
          ? [coach.phone, coach.email].filter(Boolean).join(' · ') || 'Sur demande via PulseClub.'
          : 'Coordonnées complètes accessibles après connexion.',
        tipLine2: 'Appuyez sur le bouton + pour envoyer une demande de coaching.',
      },
    ];
  }, [
    coach,
    indep,
    affiliationLabel,
    services.length,
    startingPrice,
    currency,
    coachEvents,
    certifications,
    profileScore,
    languages,
    canViewContactDetails,
  ]);

  const handleShare = async () => {
    const shareText = `Coach ${coach.name} (${affiliationLabel}) — ${coach.specialties.join(', ')}${
      startingPrice ? ` · Dès ${formatCurrency(startingPrice, currency)}` : ''
    }`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `Coach ${coach.name}`, text: shareText });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        onNotify?.('Résumé de la fiche copié dans le presse-papiers.', 'success');
        return;
      }
    } catch {
      // User cancelled share dialog
    }
    onNotify?.(shareText, 'info');
  };

  const handlePrimaryAction = () => {
    if (onRequestCoach) {
      onRequestCoach(coach.id);
      return;
    }
    setDockTab('analyze');
    setStepIndex(4);
    onNotify?.(`Contact de Coach ${coach.name} affiché ci-dessous.`, 'info');
  };

  return (
    <div className="space-y-6">
      {/* Compact Top Action Row */}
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
              <span>Partager la fiche</span>
            </button>
            {canEdit && onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-indigo-600 px-4 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Modifier ma fiche services</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* REFERENCE IMAGE 2: Frosted Glass Coach Profile Showcase Card */}
      <section className="relative mx-auto overflow-hidden rounded-[36px] border border-white/90 bg-gradient-to-b from-[#FFFFFF] via-[#F7F9FF] to-[#D9E2FF] p-5 sm:p-7 shadow-[0_28px_60px_-24px_rgba(79,70,229,0.28),0_8px_22px_-12px_rgba(15,23,42,0.1)]">
        {/* Soft luminous ambient bottom glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 left-1/2 h-52 w-[90%] -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-300/30 via-indigo-400/35 to-violet-400/35 blur-3xl"
        />

        {/* Top Header (centered on mobile) */}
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
              <UserCheck className="h-4 w-4 text-indigo-500 shrink-0" />
              <span className="truncate">
                {indep ? 'Coach indépendant' : `Coach · ${affiliationLabel}`}
              </span>
            </div>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 leading-tight break-words">
              Coach {coach.name}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              {coach.city || coach.serviceZone || 'Algérie'} · {formattedToday}
            </p>
          </div>

          <div className="relative shrink-0">
            <img
              referrerPolicy="no-referrer"
              src={avatarUrl}
              alt={coach.name}
              className="h-16 w-16 sm:h-16 sm:w-16 rounded-full object-cover bg-white ring-4 ring-white shadow-[0_10px_24px_-8px_rgba(15,23,42,0.22)]"
            />
            {isAvailable && (
              <span
                title="Disponible pour nouveaux élèves"
                className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white"
              >
                <CheckCircle2 className="h-3 w-3" />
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
                {startingPrice ? 'Tarif de départ' : 'Accompagnement personnalisé'}
              </p>
              <p className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 tabular-nums leading-none">
                {startingPrice ? formatCurrency(startingPrice, currency) : 'Sur devis'}
              </p>
              <div
                className={`flex flex-wrap items-center gap-2 pt-1 ${
                  device === 'mobile' ? 'justify-center' : 'justify-center sm:justify-start'
                }`}
              >
                <span className="text-sm font-medium text-slate-500">
                  {coach.experienceYears ? `${coach.experienceYears} ans d’expérience` : 'Coach certifié'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-emerald-600 shadow-[0_4px_12px_-4px_rgba(16,185,129,0.3)] border border-emerald-100">
                  <TrendingUp className="h-3.5 w-3.5" />
                  {isAvailable ? 'Disponible' : 'Complet'}
                </span>
              </div>
              <div
                className={`flex flex-wrap items-center gap-1.5 pt-1 ${
                  device === 'mobile' ? 'justify-center' : 'justify-center sm:justify-start'
                }`}
              >
                <ModerationStatusPill status={coach.status || 'valide'} size="sm" />
                {primaryClub && onOpenClubProfile && (
                  <button
                    type="button"
                    onClick={() => onOpenClubProfile(primaryClub.id)}
                    className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                  >
                    <Building2 className="h-3 w-3" />
                    <span>{primaryClub.name}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right glowing gradient ring gauge */}
            <GlassGradientRing
              percent={profileScore}
              value={coach.experienceYears ? `${coach.experienceYears} ans` : `${profileScore}%`}
              label={coach.experienceYears ? 'Expérience' : 'Profil complet'}
              size={device === 'mobile' ? 142 : 158}
            />
          </div>

          {/* Centered frosted pill micro-widgets with mini radial arcs */}
          <div className="mt-6 flex flex-wrap justify-center gap-2.5 pb-1">
            <GlassArcMicroWidget
              title={`${services.length || 1} Service${(services.length || 1) > 1 ? 's' : ''}`}
              subtitle={startingPrice ? `dès ${formatCurrency(startingPrice, currency)}` : 'Sur devis'}
              percent={Math.min(100, Math.max(25, (services.length || 1) * 28))}
              tone="violet"
              icon={<Briefcase className="h-3.5 w-3.5" />}
              onClick={() => {
                setDockTab('analyze');
                setStepIndex(1);
              }}
            />
            <GlassArcMicroWidget
              title={`${coach.specialties.length || 1} Sport${(coach.specialties.length || 1) > 1 ? 's' : ''}`}
              subtitle={coach.specialties[0] || 'Multisport'}
              percent={Math.min(100, Math.max(25, (coach.specialties.length || 1) * 22))}
              tone="cyan"
              icon={<Dumbbell className="h-3.5 w-3.5" />}
              onClick={() => {
                setDockTab('overview');
                setStepIndex(1);
              }}
            />
            <GlassArcMicroWidget
              title={`${coachEvents.length} Cours`}
              subtitle="Créneaux publics"
              percent={Math.min(100, Math.max(20, coachEvents.length * 20))}
              tone="indigo"
              icon={<CalendarDays className="h-3.5 w-3.5" />}
              onClick={() => {
                setDockTab('analyze');
                setStepIndex(2);
              }}
            />
            <GlassArcMicroWidget
              title={`${certifications.length} Diplôme${certifications.length > 1 ? 's' : ''}`}
              subtitle={languages[0] || 'Français'}
              percent={Math.min(100, Math.max(25, certifications.length * 30))}
              tone="emerald"
              icon={<Award className="h-3.5 w-3.5" />}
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
              aria-label="Demander ce coach personnel"
              title="Demander ce coach personnel"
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
              <span>Services</span>
            </button>
          </div>
        </div>
      </section>

      {/* REFERENCE IMAGE 1: Overlapping Capsule Stepper + Floating Avatar Tip Card */}
      <GlassCapsuleStepper
        heading="Parcours & accompagnement du coach"
        steps={stepperSteps}
        activeStepIndex={stepIndex}
        onSelectStep={(idx) => {
          setStepIndex(idx);
          if (idx === 1 || idx === 2 || idx === 4) setDockTab('analyze');
        }}
        avatarUrl={avatarUrl}
        avatarAlt={coach.name}
        avatarFallback={coach.name}
        compact={device === 'mobile'}
        verified={isVerified}
      />

      {/* Disciplines & Key Details Grid (centered on mobile) */}
      <div
        className={`grid gap-4 ${
          device === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-3'
        }`}
      >
        <div className="flex flex-col items-center text-center sm:items-start sm:text-left rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-xs space-y-2.5">
          <h3 className="font-display text-sm font-extrabold text-slate-900">
            Disciplines encadrées
          </h3>
          <div className="flex flex-wrap justify-center sm:justify-start gap-1.5">
            {coach.specialties.length === 0 ? (
              <span className="text-xs text-slate-500">Multisport &amp; Coaching</span>
            ) : (
              coach.specialties.map((disc) => {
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
          <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 pt-2">
            <FreshnessBadge
              label="Données"
              dateIso={coach.lastUpdatedAt}
              thresholdDays={db.settings.monthlyWarningDaysThreshold || 30}
            />
            <FreshnessBadge
              label="Planning"
              dateIso={coach.scheduleUpdatedAt || coach.lastUpdatedAt}
              thresholdDays={db.settings.monthlyWarningDaysThreshold || 30}
            />
          </div>
        </div>

        <div className="flex flex-col items-center text-center sm:items-start sm:text-left rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-xs space-y-2 text-xs text-slate-700">
          <h3 className="font-display text-sm font-extrabold text-slate-900">
            Disponibilités &amp; Zone
          </h3>
          <p className="flex items-start justify-center sm:justify-start gap-2">
            <Clock className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
            <span>
              {coach.availabilitySummary || 'Créneaux flexibles en semaine et le week-end.'}
            </span>
          </p>
          <p className="flex items-start justify-center sm:justify-start gap-2">
            <MapPin className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
            <span>
              {coach.serviceZone || coach.city || 'Intervention locale ou en ligne'}
            </span>
          </p>
          <p className="flex items-center justify-center sm:justify-start gap-2">
            <Flag className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              {coach.worksOnHolidays ? 'Disponible jours fériés DZ' : 'Repos jours fériés DZ'}
            </span>
          </p>
        </div>

        <div className="flex flex-col items-center text-center sm:items-start sm:text-left rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-xs space-y-2 text-xs text-slate-700">
          <h3 className="font-display text-sm font-extrabold text-slate-900">
            Contact &amp; Langues
          </h3>
          {canViewContactDetails ? (
            <>
              {coach.phone && (
                <p className="flex items-center justify-center sm:justify-start gap-2 font-mono">
                  <Phone className="h-4 w-4 text-indigo-500 shrink-0" />
                  <span>{coach.phone}</span>
                </p>
              )}
              {coach.email && (
                <p className="flex items-center justify-center sm:justify-start gap-2 break-all">
                  <Mail className="h-4 w-4 text-indigo-500 shrink-0" />
                  <span>{coach.email}</span>
                </p>
              )}
            </>
          ) : (
            <p className="text-slate-500">Coordonnées complètes accessibles après connexion.</p>
          )}
          {languages.length > 0 && (
            <p className="flex items-center justify-center sm:justify-start gap-2">
              <Globe className="h-4 w-4 text-indigo-500 shrink-0" />
              <span>{languages.join(' · ')}</span>
            </p>
          )}
          {onRequestCoach && (
            <button
              type="button"
              onClick={() => onRequestCoach(coach.id)}
              className="mt-2 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 text-xs font-bold text-white shadow-sm hover:brightness-105 cursor-pointer"
            >
              <UserCheck className="h-4 w-4" />
              <span>Demander ce coach</span>
            </button>
          )}
        </div>
      </div>

      {/* Certifications & Diplomas */}
      {certifications.length > 0 && (
        <div className="flex flex-col items-center text-center sm:items-start sm:text-left rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-xs space-y-2.5">
          <h3 className="font-display text-sm font-extrabold text-slate-900 flex items-center justify-center sm:justify-start gap-1.5">
            <Award className="h-4 w-4 text-indigo-500" />
            <span>Diplômes &amp; Certifications</span>
          </h3>
          <div className="flex flex-wrap justify-center sm:justify-start gap-2">
            {certifications.map((cert, i) => (
              <span
                key={`${cert}-${i}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900"
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>{cert}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Services & Pricing Catalog */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2 text-center sm:text-left">
          <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900 flex items-center justify-center sm:justify-start gap-1.5">
            <Briefcase className="h-4 w-4 text-violet-500" />
            <span>Services &amp; Prestations détaillés ({services.length})</span>
          </h3>
          {indep && (
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-800">
              Ouvert aux collaborations club &amp; suivi privé
            </span>
          )}
        </div>

        {services.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-5 text-xs text-slate-600 space-y-1">
            <p className="font-bold text-slate-900">
              Accompagnement personnalisé{' '}
              {coach.hourlyRateDzd
                ? `— ${formatCurrency(coach.hourlyRateDzd, currency)} / heure`
                : '— sur demande'}
            </p>
            <p>
              Ce coach n’a pas encore détaillé ses forfaits. Envoyez-lui une demande directe pour convenir d’un programme adapté à vos objectifs.
            </p>
          </div>
        ) : (
          <div
            className={`grid gap-3 ${
              device === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
            {(dockTab === 'analyze' ? services : services.slice(0, 6)).map((srv) => {
              const discTheme = srv.discipline ? getDisciplineColor(srv.discipline) : null;
              return (
                <article
                  key={srv.id}
                  style={discTheme ? discTheme.borderLeftStyle : undefined}
                  className={`rounded-3xl border bg-white p-4 shadow-xs space-y-2 ${
                    discTheme ? 'border-l-4 border-slate-200/80' : 'border-slate-200/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-800">
                          {formatCoachServiceFormat(srv.format)}
                        </span>
                        {srv.discipline && discTheme && (
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${discTheme.badgeClass}`}
                          >
                            {srv.discipline}
                          </span>
                        )}
                      </div>
                      <h4 className="font-display text-sm sm:text-base font-bold text-slate-900">
                        {srv.title}
                      </h4>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-sm sm:text-base font-extrabold text-indigo-700 tabular-nums">
                        {formatCurrency(srv.priceDzd, currency)}
                      </p>
                      <p className="text-[11px] text-slate-500">{srv.durationMinutes} min</p>
                    </div>
                  </div>
                  {srv.description && (
                    <p className="text-xs text-slate-600 leading-relaxed">{srv.description}</p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Published Independent Masterclasses / Stages */}
      {coachMasterclasses.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-display text-base font-extrabold text-slate-900 flex items-center justify-center sm:justify-start gap-1.5">
            <Sparkles className="h-4 w-4 text-cyan-500" />
            <span>Stages &amp; Masterclasses ouverts ({coachMasterclasses.length})</span>
          </h3>
          <div
            className={`grid gap-3 ${
              device === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
            {coachMasterclasses.map((mc) => {
              const theme = getDisciplineColor(mc.discipline);
              return (
                <div
                  key={mc.id}
                  style={theme.borderLeftStyle}
                  className="rounded-3xl border border-l-4 border-slate-200/80 bg-white p-4 shadow-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${theme.badgeClass}`}
                    >
                      {mc.format} · {mc.discipline}
                    </span>
                    <span className="font-mono text-xs font-bold text-indigo-700">
                      {formatCurrency(mc.priceDzd, currency)}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">{mc.title}</p>
                  <p className="text-xs text-slate-500">
                    {formatDateShort(mc.date)} · {mc.startTime}–{mc.endTime} · {mc.locationNote}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Club Schedule Events */}
      {coachEvents.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-display text-base font-extrabold text-slate-900 flex items-center justify-center sm:justify-start gap-1.5">
            <CalendarDays className="h-4 w-4 text-indigo-500" />
            <span>Cours &amp; créneaux publics ({coachEvents.length})</span>
          </h3>
          <div className="space-y-2">
            {coachEvents.map((ev) => {
              const theme = getDisciplineColor(ev.discipline);
              return (
                <div
                  key={ev.id}
                  style={theme.borderLeftStyle}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-l-4 border-slate-200/80 bg-white px-4 py-3 shadow-xs"
                >
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {ev.title}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {formatDateShort(ev.date)} · {ev.startTime}–{ev.endTime} · {ev.discipline} · {ev.room}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700">
                    {ev.registeredMemberIds.length}/{ev.capacity}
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
