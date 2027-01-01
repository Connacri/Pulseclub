import { ClubDossierSection } from './ClubDossierSection';
import type { ClubVerificationDossier } from '../../types/pulseclub';
import React, { useEffect, useMemo, useRef, useState} from'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Dumbbell,
  Eye,
  FileText,
  Image as ImageIcon,
  Info,
  Lock,
  LogIn,
  MapPin,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
} from'lucide-react';
import type {
  Club,
  CoachServiceFormat,
  PulseClubDatabase,
} from'../../types/pulseclub';
import { CITY_PRESETS, HOURS_PRESETS, STARTER_DISCIPLINES} from'../../utils/clubWizard';
import { COACH_SERVICE_FORMAT_LABELS} from'../../utils/coachProfile';
import {
  ADHERENT_GOAL_OPTIONS,
  ADHERENT_LEVEL_OPTIONS,
  ADHERENT_PRO_STEPS,
  buildAdherentPublicPreview,
  buildClubPublicPreview,
  buildCoachPublicPreview,
  buildRoleRequestPayloadFromAdherentDraft,
  buildRoleRequestPayloadFromClubDraft,
  buildRoleRequestPayloadFromCoachDraft,
  CLUB_PRO_STEPS,
  CLUB_STRUCTURE_OPTIONS,
  COACH_AUDIENCE_OPTIONS,
  COACH_PRO_STEPS,
  createEmptyAdherentDraft,
  createEmptyClubDraft,
  createEmptyCoachDraft,
  getAdherentOnboardingChecklist,
  getClubOnboardingChecklist,
  getCoachOnboardingChecklist,
  getResumableProTrack,
  INDICATIVE_DAYS,
  INDICATIVE_SLOTS,
  loadProOnboardingStore,
  PRO_STATUS_LABELS,
  saveAdherentDraft,
  saveClubDraft,
  saveCoachDraft,
  SESSION_TYPE_OPTIONS,
  trackProOnboardingEvent,
  validateAdherentOnboardingStep,
  validateClubOnboardingStep,
  validateCoachOnboardingStep,
  type AdherentOnboardingDraft,
  type ClubOnboardingDraft,
  type CoachOnboardingDraft,
  type ProOnboardingStatus,
  type ProTrack,
} from'../../utils/proOnboarding';
import { Modal} from'./UiPrimitives';
import { MediaImagePicker} from'./MediaImagePicker';
import { DisciplinePickerSection} from'./DisciplinePickerSection';
import { registerCustomDiscipline, useDisciplineCatalog} from'../../hooks/useDisciplineCatalog';
import {
  mergeDisciplineCatalog,
  normalizeDisciplineKey,
  resolveCanonicalDiscipline,
} from'../../utils/disciplineSuggestions';
import type { RoleRequestPayload} from'./RoleAssistantModal';

const STATUS_LABELS: Record<string, string> = {
  en_attente: 'En attente', valide: 'Acceptée', refusee: 'Refusée',
  pause: 'En pause', suspendu: 'Suspendue', revoque: 'Révoquée',
};

export interface ProOnboardingModalProps {
  open: boolean;
  initialTrack?: ProTrack | null;
  onClose: () => void;
  db: PulseClubDatabase;
  user: {
    uid: string;
    displayName?: string | null;
    email?: string | null;
    photoURL?: string | null;
  } | null;
  onRequireAuthForTrack: (track: ProTrack) => void;
  onSubmitRoleRequest: (payload: RoleRequestPayload) => void;
  onOpenAdminDossier?: () => void;
  onDraftChange?: () => void;
  onToast: (message: string, tone?:'success' |'info' |'error') => void;
}

const SERVICE_FORMAT_DESCRIPTIONS: Record<CoachServiceFormat, string> = {
  individuel:'Suivi personnalisé en tête-à-tête',
  duo:'Séance motivante pour 2 personnes',
  petit_groupe:'Coaching collectif en petit effectif',
  club:'Interventions au sein d’un club partenaire',
  domicile:'Déplacement à domicile ou en extérieur',
  en_ligne:'Programmes et suivi à distance',
};

const SERVICE_ORDER: CoachServiceFormat[] = [
  'individuel',
  'petit_groupe',
  'club',
  'domicile',
  'en_ligne',
  'duo',
];

function StatusPill({ status}: { status: ProOnboardingStatus}) {
  const styles: Record<ProOnboardingStatus, string> = {
    brouillon:
      'border-slate-300 bg-slate-100 text-slate-700',
    en_attente:
      'border-apricot-300 bg-apricot-50 text-petrol-950',
    verifie:
      'border-emerald-300 bg-emerald-50 text-emerald-800',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${styles[status]}`}
    >
      {status ==='brouillon' && <FileText className="h-3 w-3 shrink-0" />}
      {status ==='en_attente' && <Clock3 className="h-3 w-3 shrink-0" />}
      {status ==='verifie' && <ShieldCheck className="h-3 w-3 shrink-0" />}
      <span>{PRO_STATUS_LABELS[status].label}</span>
    </span>
  );
}

function toggleInList(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function ProOnboardingModal({
  open,
  initialTrack = null,
  onClose,
  db,
  user,
  onRequireAuthForTrack,
  onSubmitRoleRequest,
  onOpenAdminDossier,
  onDraftChange,
  onToast,
}: ProOnboardingModalProps) {
  const [activeTrack, setActiveTrack] = useState<ProTrack | null>(initialTrack);
  const [adherentDraft, setAdherentDraft] = useState<AdherentOnboardingDraft>(() =>
    createEmptyAdherentDraft(user?.uid, {
      fullName: user?.displayName,
      photoUrl: user?.photoURL,
    })
  );
  const [clubDraft, setClubDraft] = useState<ClubOnboardingDraft>(() => createEmptyClubDraft(user?.uid));
  const [coachDraft, setCoachDraft] = useState<CoachOnboardingDraft>(() =>
    createEmptyCoachDraft(user?.uid, {
      fullName: user?.displayName,
      photoUrl: user?.photoURL,
    })
  );
  const [step, setStep] = useState<number>(0);
  const [dossier, setDossier] = useState<ClubVerificationDossier>({ documents: [], isComplete: false });
  useEffect(() => {
    if (!open) return;
    const prev = (db.clubRoleRequests || []).find((r) => user && r.userId === user.uid)?.verificationDossier;
    setDossier(prev || { documents: [], isComplete: false });
  }, [open, user?.uid]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedNotice, setSavedNotice] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);
  const savedTimerRef = useRef<number | null>(null);
  const profileSavedTrackedRef = useRef<{ adherent: boolean; club: boolean; coach: boolean}>({
    adherent: false,
    club: false,
    coach: false,
  });

  const flashSaved = () => {
    setSavedNotice(true);
    if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current);
    savedTimerRef.current = window.setTimeout(() => setSavedNotice(false), 2600);
  };

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const store = loadProOnboardingStore();
    const isDraftForCurrentUser = (draft?: { ownerUid?: string}) =>
      Boolean(draft && (!draft.ownerUid || (user?.uid && draft.ownerUid === user.uid)));

    const storedAdherent = isDraftForCurrentUser(store.adherent) ? store.adherent : undefined;
    const storedClub = isDraftForCurrentUser(store.club) ? store.club : undefined;
    const storedCoach = isDraftForCurrentUser(store.coach) ? store.coach : undefined;

    const loadedAdherent: AdherentOnboardingDraft = storedAdherent
      ? {
          ...createEmptyAdherentDraft(user?.uid, {
            fullName: user?.displayName,
            photoUrl: user?.photoURL,
          }),
          ...storedAdherent,
          ownerUid: storedAdherent.ownerUid || user?.uid,
          fullName: storedAdherent.fullName || (user?.displayName ||'').trim(),
          photoUrl: storedAdherent.photoUrl || (user?.photoURL ||'').trim(),
        }
      : createEmptyAdherentDraft(user?.uid, {
          fullName: user?.displayName,
          photoUrl: user?.photoURL,
        });
    const loadedClub: ClubOnboardingDraft = storedClub
      ? {
          ...createEmptyClubDraft(user?.uid),
          ...storedClub,
          ownerUid: storedClub.ownerUid || user?.uid,
        }
      : createEmptyClubDraft(user?.uid);
    const loadedCoach: CoachOnboardingDraft = storedCoach
      ? {
          ...createEmptyCoachDraft(user?.uid, {
            fullName: user?.displayName,
            photoUrl: user?.photoURL,
          }),
          ...storedCoach,
          ownerUid: storedCoach.ownerUid || user?.uid,
          fullName: storedCoach.fullName || (user?.displayName ||'').trim(),
          photoUrl: storedCoach.photoUrl || (user?.photoURL ||'').trim(),
        }
      : createEmptyCoachDraft(user?.uid, {
          fullName: user?.displayName,
          photoUrl: user?.photoURL,
        });

    // Pas de double saisie : on reprend l’identité déjà saisie dans un autre parcours.
    loadedAdherent.city ||= loadedCoach.city;
    loadedCoach.city ||= loadedAdherent.city;

    setAdherentDraft(loadedAdherent);
    setClubDraft(loadedClub);
    setCoachDraft(loadedCoach);
    setErrors({});
    setSavedNotice(false);

    const nextTrack = initialTrack ?? null;
    setActiveTrack(nextTrack);
    if (nextTrack ==='adherent') {
      setStep(Math.min(Math.max(loadedAdherent.currentStep || 0, 0), ADHERENT_PRO_STEPS.length - 1));
      trackProOnboardingEvent('professional_profile_started', {
        track:'adherent',
        step: loadedAdherent.currentStep || 0,
        hasDraft: Boolean(loadedAdherent.fullName.trim()),
      });
    } else if (nextTrack ==='club') {
      setStep(Math.min(Math.max(loadedClub.currentStep || 0, 0), CLUB_PRO_STEPS.length - 1));
      trackProOnboardingEvent('professional_profile_started', {
        track:'club',
        step: loadedClub.currentStep || 0,
        hasDraft: Boolean(loadedClub.name.trim()),
      });
    } else if (nextTrack ==='coach') {
      setStep(Math.min(Math.max(loadedCoach.currentStep || 0, 0), COACH_PRO_STEPS.length - 1));
      trackProOnboardingEvent('professional_profile_started', {
        track:'coach',
        step: loadedCoach.currentStep || 0,
        hasDraft: Boolean(loadedCoach.fullName.trim()),
      });
    } else {
      setStep(0);
      trackProOnboardingEvent('professional_signup_started', {
        hasDraft: Boolean(getResumableProTrack(store, user?.uid)),
      });
    }
  }, [open, initialTrack, user?.uid, user?.displayName, user?.photoURL]);

  const resumable = useMemo(() => {
    if (!open) return null;
    return getResumableProTrack(loadProOnboardingStore(), user?.uid);
  }, [open, user?.uid, savedNotice, activeTrack]);

  const existingClubs: Club[] = useMemo(
    () => (db.clubs || []).filter((c) => c.moderationStatus !=='refusee'),
    [db.clubs]
  );

  const catalogDisciplines = useDisciplineCatalog();

  const disciplineNames = useMemo(
    () =>
      mergeDisciplineCatalog([
        STARTER_DISCIPLINES.map((d) => d.name),
        catalogDisciplines,
        db.settings.customDisciplines || [],
        (db.clubs || []).flatMap((c) => c.disciplines || []),
        adherentDraft.disciplines,
        clubDraft.disciplines,
        coachDraft.disciplines,
      ]),
    [
      catalogDisciplines,
      db.settings.customDisciplines,
      db.clubs,
      adherentDraft.disciplines,
      clubDraft.disciplines,
      coachDraft.disciplines,
    ]
  );

  const persistClub = (next: ClubOnboardingDraft, nextStep?: number) => {
    const stamped: ClubOnboardingDraft = {
      ...next,
      ownerUid: next.ownerUid || user?.uid,
      currentStep: nextStep ?? next.currentStep,
      updatedAt: new Date().toISOString(),
    };
    setClubDraft(stamped);
    const { saved} = saveClubDraft(stamped);
    if (saved) {
      flashSaved();
      onDraftChange?.();
      if (!profileSavedTrackedRef.current.club) {
        profileSavedTrackedRef.current.club = true;
        trackProOnboardingEvent('professional_profile_saved', {
          track:'club',
          step: stamped.currentStep,
          disciplinesCount: stamped.disciplines.length,
        });
      }
    }
  };

  const persistCoach = (next: CoachOnboardingDraft, nextStep?: number) => {
    const stamped: CoachOnboardingDraft = {
      ...next,
      ownerUid: next.ownerUid || user?.uid,
      currentStep: nextStep ?? next.currentStep,
      updatedAt: new Date().toISOString(),
    };
    setCoachDraft(stamped);
    const { saved} = saveCoachDraft(stamped);
    if (saved) {
      flashSaved();
      onDraftChange?.();
      if (!profileSavedTrackedRef.current.coach) {
        profileSavedTrackedRef.current.coach = true;
        trackProOnboardingEvent('professional_profile_saved', {
          track:'coach',
          step: stamped.currentStep,
          disciplinesCount: stamped.disciplines.length,
          servicesCount: stamped.services.length,
          affiliation: stamped.affiliation,
        });
      }
    }
  };

  const persistAdherent = (next: AdherentOnboardingDraft, nextStep?: number) => {
    const stamped: AdherentOnboardingDraft = {
      ...next,
      ownerUid: next.ownerUid || user?.uid,
      currentStep: nextStep ?? next.currentStep,
      updatedAt: new Date().toISOString(),
    };
    setAdherentDraft(stamped);
    const { saved} = saveAdherentDraft(stamped);
    if (saved) {
      flashSaved();
      onDraftChange?.();
      if (!profileSavedTrackedRef.current.adherent) {
        profileSavedTrackedRef.current.adherent = true;
        trackProOnboardingEvent('professional_profile_saved', {
          track:'adherent',
          step: stamped.currentStep,
          disciplinesCount: stamped.disciplines.length,
        });
      }
    }
  };

  const handleSelectTrack = (track: ProTrack) => {
    if (!user) {
      trackProOnboardingEvent('professional_type_selected', { track});
      onRequireAuthForTrack(track);
      return;
    }
    setErrors({});
    setActiveTrack(track);
    trackProOnboardingEvent('professional_type_selected', { track});
    const targetStep =
      track ==='adherent'
        ? Math.min(Math.max(adherentDraft.currentStep || 0, 0), ADHERENT_PRO_STEPS.length - 1)
        : track ==='club'
        ? Math.min(Math.max(clubDraft.currentStep || 0, 0), CLUB_PRO_STEPS.length - 1)
        : Math.min(Math.max(coachDraft.currentStep || 0, 0), COACH_PRO_STEPS.length - 1);
    setStep(targetStep);
    trackProOnboardingEvent('professional_profile_started', {
      track,
      step: targetStep,
    });
  };

  const steps =
    activeTrack ==='adherent'
      ? ADHERENT_PRO_STEPS
      : activeTrack ==='club'
      ? CLUB_PRO_STEPS
      : COACH_PRO_STEPS;
  const currentMeta = steps[step] || steps[0];
  const progressPercent = activeTrack ? Math.round(((step + 1) / steps.length) * 100) : 0;

  const adherentPreview = useMemo(() => buildAdherentPublicPreview(adherentDraft), [adherentDraft]);
  const clubPreview = useMemo(() => buildClubPublicPreview(clubDraft), [clubDraft]);
  const coachPreview = useMemo(() => buildCoachPublicPreview(coachDraft), [coachDraft]);
  const adherentChecklist = useMemo(() => getAdherentOnboardingChecklist(adherentDraft), [adherentDraft]);
  const clubChecklist = useMemo(() => getClubOnboardingChecklist(clubDraft), [clubDraft]);
  const coachChecklist = useMemo(() => getCoachOnboardingChecklist(coachDraft), [coachDraft]);

  const handleNext = () => {
    if (!activeTrack) return;
    if (activeTrack ==='adherent') {
      const stepErrors = validateAdherentOnboardingStep(adherentDraft, step);
      setErrors(stepErrors);
      if (Object.keys(stepErrors).length > 0) return;
      const nextStep = Math.min(step + 1, ADHERENT_PRO_STEPS.length - 1);
      persistAdherent(adherentDraft, nextStep);
      setStep(nextStep);
    } else if (activeTrack ==='club') {
      const stepErrors = validateClubOnboardingStep(clubDraft, step);
      setErrors(stepErrors);
      if (Object.keys(stepErrors).length > 0) return;
      const nextStep = Math.min(step + 1, CLUB_PRO_STEPS.length - 1);
      persistClub(clubDraft, nextStep);
      setStep(nextStep);
    } else {
      const stepErrors = validateCoachOnboardingStep(coachDraft, step);
      setErrors(stepErrors);
      if (Object.keys(stepErrors).length > 0) return;
      const nextStep = Math.min(step + 1, COACH_PRO_STEPS.length - 1);
      persistCoach(coachDraft, nextStep);
      setStep(nextStep);
    }
  };

  const handleBack = () => {
    setErrors({});
    if (step === 0) {
      if (activeTrack ==='adherent') persistAdherent(adherentDraft, 0);
      if (activeTrack ==='club') persistClub(clubDraft, 0);
      if (activeTrack ==='coach') persistCoach(coachDraft, 0);
      setActiveTrack(null);
      return;
    }
    const prevStep = step - 1;
    if (activeTrack ==='adherent') persistAdherent(adherentDraft, prevStep);
    if (activeTrack ==='club') persistClub(clubDraft, prevStep);
    if (activeTrack ==='coach') persistCoach(coachDraft, prevStep);
    setStep(prevStep);
  };

  const handleSaveAndExit = () => {
    if (activeTrack ==='adherent') {
      persistAdherent(adherentDraft, step);
      onToast('Brouillon Adhérent enregistré. Vous pourrez reprendre à tout moment.','success');
    } else if (activeTrack ==='club') {
      persistClub(clubDraft, step);
      onToast('Brouillon Club enregistré. Vous pourrez reprendre à tout moment.','success');
    } else if (activeTrack ==='coach') {
      persistCoach(coachDraft, step);
      onToast('Brouillon Coach enregistré. Vous pourrez reprendre à tout moment.','success');
    }
    onClose();
  };

  const myRequests = [
    ...(db.clubRoleRequests || [])
      .filter((r) => user && r.userId === user.uid)
      .map((r) => ({ id: r.id, label: `Club · ${r.clubName}`, status: r.status as string,
        reason: r.moderationReason, track: 'club' as ProTrack | null })),
    ...(db.roleRequests || [])
      .filter((r) => user && r.userId === user.uid)
      .map((r) => ({ id: r.id,
        label: r.requestedRole === 'client' ? 'Adhérent' : r.requestedRole === 'coach' ? 'Coach' : r.requestedRole,
        status: r.status as string, reason: r.moderationReason,
        track: (r.requestedRole === 'client' ? 'adherent' : r.requestedRole === 'coach' ? 'coach' : null) as ProTrack | null })),
  ];

  const handleSubmit = () => {
    if (!activeTrack) return;
    if (activeTrack ==='adherent') {
      const finalErrors = validateAdherentOnboardingStep(adherentDraft, 3);
      setErrors(finalErrors);
      if (Object.keys(finalErrors).length > 0) {
        onToast('Complétez votre nom, ville et au moins une discipline avant d’envoyer.','error');
        return;
      }
      persistAdherent(adherentDraft, 3);
      if (!user) {
        onToast('Créez ou connectez votre compte pour finaliser votre profil Adhérent.','info');
        onRequireAuthForTrack('adherent');
        return;
      }
      const payload = buildRoleRequestPayloadFromAdherentDraft(adherentDraft, user);
      onSubmitRoleRequest(payload);
      persistAdherent({ ...adherentDraft, status:'en_attente'}, 3);
      trackProOnboardingEvent('professional_profile_completed', {
        track:'adherent',
        disciplinesCount: adherentDraft.disciplines.length,
      });
      trackProOnboardingEvent('verification_submitted', {
        track:'adherent',
        disciplinesCount: adherentDraft.disciplines.length,
      });
      onClose();
    } else if (activeTrack ==='club') {
      const finalErrors = validateClubOnboardingStep(clubDraft, 4);
      setErrors(finalErrors);
      if (Object.keys(finalErrors).length > 0) {
        onToast('Complétez le nom, la ville et au moins une discipline avant d’envoyer.','error');
        return;
      }
      persistClub(clubDraft, 4);
      if (!user) {
        onToast('Créez ou connectez votre compte pour envoyer votre club en validation.','info');
        onRequireAuthForTrack('club');
        return;
      }
      const payload = buildRoleRequestPayloadFromClubDraft(clubDraft, user);
      const hasDossier = dossier.documents.length > 0
        || [dossier.registrationNumber, dossier.taxId, dossier.address, dossier.phone].some(Boolean);
      if (hasDossier) payload.verificationDossier = dossier;
      onSubmitRoleRequest(payload);
      persistClub({ ...clubDraft, status:'en_attente'}, 4);
      trackProOnboardingEvent('professional_profile_completed', {
        track:'club',
        disciplinesCount: clubDraft.disciplines.length,
      });
      trackProOnboardingEvent('verification_submitted', {
        track:'club',
        disciplinesCount: clubDraft.disciplines.length,
      });
      onClose();
    } else {
      const finalErrors = validateCoachOnboardingStep(coachDraft, 4);
      setErrors(finalErrors);
      if (Object.keys(finalErrors).length > 0) {
        onToast('Vérifiez les informations obligatoires avant d’envoyer votre profil.','error');
        return;
      }
      persistCoach(coachDraft, 4);
      if (!user) {
        onToast('Créez ou connectez votre compte pour soumettre votre profil Coach.','info');
        onRequireAuthForTrack('coach');
        return;
      }
      const payload = buildRoleRequestPayloadFromCoachDraft(coachDraft, user);
      onSubmitRoleRequest(payload);
      persistCoach({ ...coachDraft, status:'en_attente'}, 4);
      trackProOnboardingEvent('professional_profile_completed', {
        track:'coach',
        disciplinesCount: coachDraft.disciplines.length,
        servicesCount: coachDraft.services.length,
        affiliation: coachDraft.affiliation,
      });
      trackProOnboardingEvent('verification_submitted', {
        track:'coach',
        disciplinesCount: coachDraft.disciplines.length,
        servicesCount: coachDraft.services.length,
        affiliation: coachDraft.affiliation,
      });
      onClose();
    }
  };

  const handleAddOrSelectDiscipline = (
    rawInput: string
  ): { label: string; isNew: boolean; alreadySelected: boolean} => {
    const resolved = resolveCanonicalDiscipline(rawInput, disciplineNames);
    if (!resolved.label) {
      return { label:'', isNew: false, alreadySelected: false};
    }

    // Always persist newly created disciplines to the shared catalog cache so
    // they appear immediately alongside existing disciplines and survive reloads.
    const label = resolved.isExisting
      ? resolved.label
      : registerCustomDiscipline(resolved.label) || resolved.label;
    const targetKey = normalizeDisciplineKey(label);

    if (activeTrack ==='adherent') {
      const alreadySelected = adherentDraft.disciplines.some(
        (d) => normalizeDisciplineKey(d) === targetKey
      );
      if (!alreadySelected) {
        persistAdherent({ ...adherentDraft, disciplines: [...adherentDraft.disciplines, label]});
        if (errors.disciplines) setErrors((prev) => ({ ...prev, disciplines:''}));
      }
      return { label, isNew: !resolved.isExisting, alreadySelected};
    }
    if (activeTrack ==='club') {
      const alreadySelected = clubDraft.disciplines.some(
        (d) => normalizeDisciplineKey(d) === targetKey
      );
      if (!alreadySelected) {
        persistClub({ ...clubDraft, disciplines: [...clubDraft.disciplines, label]});
        if (errors.disciplines) setErrors((prev) => ({ ...prev, disciplines:''}));
      }
      return { label, isNew: !resolved.isExisting, alreadySelected};
    }
    if (activeTrack ==='coach') {
      const alreadySelected = coachDraft.disciplines.some(
        (d) => normalizeDisciplineKey(d) === targetKey
      );
      if (!alreadySelected) {
        persistCoach({ ...coachDraft, disciplines: [...coachDraft.disciplines, label]});
        if (errors.disciplines) setErrors((prev) => ({ ...prev, disciplines:''}));
      }
      return { label, isNew: !resolved.isExisting, alreadySelected};
    }
    return { label, isNew: !resolved.isExisting, alreadySelected: false};
  };

  const modalTitle = !activeTrack
    ?'Créez votre espace PulseClub'
    : activeTrack ==='adherent'
    ?'Créer mon profil Adhérent'
    : activeTrack ==='club'
    ?'Inscrire mon club'
    :'Créer mon profil Coach';

  const modalSubtitle = !activeTrack
    ?'Choisissez votre profil en un geste : adhérent, coach ou club.'
    : currentMeta.subtitle;

  return (
    <Modal
      open={open}
      onClose={handleSaveAndExit}
      title={modalTitle}
      subtitle={modalSubtitle}
      maxWidth="max-w-2xl"
    >
      {!activeTrack ? (
        <div className="space-y-5">
          {user && myRequests.length > 0 && (
            <section aria-label="Mes demandes" className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-extrabold text-petrol-950">Mes demandes</h3>
                <span className="text-xs font-semibold text-petrol-800/70 tabular-nums">
                  {myRequests.length}
                </span>
              </div>
              <div className="space-y-2">
                {myRequests.map((r) => {
                  const isAccepted = r.status === 'valide';
                  const isRejected = r.status === 'refusee' || r.status === 'revoque';
                  const statusTone = isAccepted
                    ? 'text-emerald-700'
                    : isRejected
                    ? 'text-rose-700'
                    : 'text-apricot-700';
                  const cardTone = isAccepted
                    ? 'border-emerald-200 bg-emerald-50/45'
                    : isRejected
                    ? 'border-rose-200 bg-rose-50/45'
                    : 'border-petrol-900/10 bg-white';
                  return (
                    <div
                      key={r.id}
                      className={`rounded-2xl border p-3.5 text-sm text-petrol-950 space-y-2 ${cardTone}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold leading-snug">{r.label}</span>
                        <span className={`inline-flex items-center gap-1.5 text-xs font-bold whitespace-nowrap ${statusTone}`}>
                          {isAccepted ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          ) : isRejected ? (
                            <Info className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <Clock3 className="h-3.5 w-3.5 shrink-0" />
                          )}
                          {STATUS_LABELS[r.status] || r.status}
                        </span>
                      </div>
                      {r.reason && (
                        <p className="text-xs leading-relaxed text-petrol-900/80">
                          Motif : {r.reason}
                        </p>
                      )}
                      {r.track && r.status === 'refusee' && (
                        <button
                          type="button"
                          onClick={() => { setErrors({}); setStep(0); setActiveTrack(r.track); }}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 text-xs font-extrabold text-rose-800 hover:bg-rose-50 transition cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                          <span>Corriger et renvoyer</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
          {onOpenAdminDossier && user && (
            <button
              type="button"
              onClick={() => { onClose(); onOpenAdminDossier(); }}
              className="flex min-h-[46px] w-full items-center justify-between gap-3 rounded-2xl border border-petrol-900/12 bg-white px-4 text-sm font-bold text-petrol-950 hover:bg-petrol-50 hover:border-petrol-700/30 transition cursor-pointer"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <ShieldCheck className="h-4.5 w-4.5 text-petrol-700 shrink-0" />
                <span className="truncate">Mon dossier et les autres rôles</span>
              </span>
              <ArrowRight className="h-4 w-4 text-petrol-500 shrink-0 rtl:rotate-180" />
            </button>
          )}
          {resumable && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-apricot-300 bg-apricot-50 p-4">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-petrol-950">
                    Brouillon retrouvé : {resumable.label}
                  </span>
                  <StatusPill status={resumable.status} />
                </div>
                <p className="text-xs text-petrol-800">
                  Votre saisie précédente est prête à être reprise sans rien perdre.
                </p>
              </div>
              <button
                type="button"
                data-keep-label="true"
                onClick={() => handleSelectTrack(resumable.track)}
                className="w-full sm:w-auto max-w-full min-w-0 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-apricot-500 px-4 py-2 text-xs font-extrabold text-petrol-950 hover:bg-apricot-400 transition cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Reprendre mon inscription</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <button
              type="button"
              onClick={() => handleSelectTrack('adherent')}
              className="group flex flex-col justify-between gap-3.5 rounded-3xl border-2 border-petrol-200/80 bg-white p-4 text-start shadow-sm transition hover:border-apricot-500 hover:shadow-md  cursor-pointer"
            >
              <div className="space-y-2.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-apricot-500 text-petrol-950 transition group-hover:scale-105">
                  <UserPlus className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-extrabold text-petrol-950  leading-snug">
                    Créer mon profil Adhérent
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-petrol-700/80">
                    Rejoindre des clubs, réserver mes séances et suivre mes objectifs.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-petrol-800 group-hover:text-apricot-600">
                <span>Commencer</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTrack('coach')}
              className="group flex flex-col justify-between gap-3.5 rounded-3xl border-2 border-petrol-200/80 bg-white p-4 text-start shadow-sm transition hover:border-apricot-500 hover:shadow-md  cursor-pointer"
            >
              <div className="space-y-2.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-petrol-700 text-white group-hover:bg-apricot-500 group-hover:text-petrol-950 transition">
                  <Dumbbell className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-extrabold text-petrol-950  leading-snug">
                    Créer mon profil Coach
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-petrol-700/80">
                    Présenter mes compétences, mes services et mes disponibilités.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-petrol-800 group-hover:text-apricot-600">
                <span>Commencer</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTrack('club')}
              className="group flex flex-col justify-between gap-3.5 rounded-3xl border-2 border-petrol-200/80 bg-white p-4 text-start shadow-sm transition hover:border-apricot-500 hover:shadow-md  cursor-pointer"
            >
              <div className="space-y-2.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-petrol-900 text-apricot-400 group-hover:bg-apricot-500 group-hover:text-petrol-950 transition">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-extrabold text-petrol-950  leading-snug">
                    Inscrire mon club
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-petrol-700/80">
                    Créer la page de mon établissement, présenter ses disciplines et ses séances.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-petrol-800 group-hover:text-apricot-600">
                <span>Commencer</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>

          <div className="rounded-2xl border border-petrol-200/70 bg-petrol-50/70 px-4 py-3 text-xs text-petrol-800  flex items-start gap-2.5">
            <Sparkles className="h-4 w-4 text-apricot-600  shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">
                Vous pourrez compléter votre profil plus tard. Votre progression sera sauvegardée.
              </p>
              <p className="text-petrol-700/80">
                {user
                  ?`Votre compte existant (${user.email || user.displayName ||'connecté'}) sera réutilisé — aucun second compte nécessaire.`
                  :'Commencez librement sans rien perdre : nous vous proposerons de vous connecter uniquement au moment d’envoyer votre demande.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full min-w-0 space-y-4 sm:space-y-5">
          {/* Progress header + autosave badge */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="font-extrabold text-petrol-900">
                  Étape {step + 1} sur {steps.length} · {currentMeta.shortLabel}
                </span>
                {currentMeta.optional && (
                  <span className="rounded-full bg-petrol-100 px-2 py-0.5 text-[10px] font-bold text-petrol-700 whitespace-nowrap">
                    Facultatif
                  </span>
                )}
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
                {savedNotice && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700"
                  >
                    <Check className="h-3 w-3" />
                    <span>Progression enregistrée</span>
                  </span>
                )}
                <StatusPill
                  status={
                    activeTrack ==='adherent'
                      ? adherentDraft.status
                      : activeTrack ==='club'
                      ? clubDraft.status
                      : coachDraft.status
                  }
                />
              </div>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-petrol-100"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
              aria-label={`Progression ${progressPercent}%`}
            >
              <div
                className="h-full rounded-full bg-apricot-500 transition-all duration-300"
                style={{ width:`${progressPercent}%`}}
              />
            </div>
            <div
              className={
                steps.length === 4
                  ? 'grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap'
                  : 'flex flex-wrap gap-1.5'
              }
            >
              {steps.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    if (idx <= step) {
                      setErrors({});
                      setStep(idx);
                    }
                  }}
                  className={`min-w-0 truncate rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                    steps.length === 4 ? 'w-full sm:w-auto text-center' : 'shrink-0'
                  } ${
                    idx === step
                      ?'bg-petrol-900 text-white'
                      : idx < step
                      ?'bg-petrol-100 text-petrol-800 hover:bg-petrol-200 cursor-pointer'
                      :'bg-slate-100 text-slate-400 cursor-default'
                  }`}
                >
                  {idx + 1}. {s.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Instant live public preview reward banner (before final preview step) */}
          {step < steps.length - 1 && (
            <div className="rounded-2xl border border-petrol-200/70 bg-petrol-50/60 p-3.5">
              <div className="flex items-center gap-3">
                {activeTrack ==='adherent' ? (
                  adherentPreview.photoUrl ? (
                    <img
                      src={adherentPreview.photoUrl}
                      alt=""
                      className="h-11 w-11 rounded-full object-cover shrink-0 border border-petrol-200"
                    />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-apricot-500 text-petrol-950 font-display text-sm font-extrabold">
                      {adherentPreview.initials}
                    </div>
                  )
                ) : activeTrack ==='club' ? (
                  clubPreview.logoUrl ? (
                    <img
                      src={clubPreview.logoUrl}
                      alt=""
                      className="h-11 w-11 rounded-2xl object-cover shrink-0 border border-petrol-200"
                    />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-petrol-900 text-apricot-400 font-display text-sm font-extrabold">
                      {clubPreview.initials}
                    </div>
                  )
                ) : coachPreview.photoUrl ? (
                  <img
                    src={coachPreview.photoUrl}
                    alt=""
                    className="h-11 w-11 rounded-full object-cover shrink-0 border border-petrol-200"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-petrol-800 text-apricot-400 font-display text-sm font-extrabold">
                    {coachPreview.initials}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Eye className="h-3 w-3 text-petrol-600  shrink-0" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-petrol-600">
                      Aperçu public en direct
                    </span>
                  </div>
                  <p className="font-display text-sm font-extrabold text-petrol-950  truncate">
                    {activeTrack ==='adherent'
                      ? adherentPreview.fullName
                      : activeTrack ==='club'
                      ? clubPreview.name
                      : coachPreview.fullName}
                  </p>
                  <p className="text-xs text-petrol-700/80  truncate">
                    {activeTrack ==='adherent'
                      ?`${adherentPreview.levelLabel} · ${adherentPreview.city}${
                          adherentPreview.disciplines.length > 0
                            ?` · ${adherentPreview.disciplines.slice(0, 2).join(',')}`
                            :''
                        }`
                      : activeTrack ==='club'
                      ?`${clubPreview.structureLabel} · ${clubPreview.city}${
                          clubPreview.disciplines.length > 0
                            ?` · ${clubPreview.disciplines.slice(0, 2).join(',')}`
                            :''
                        }`
                      :`${coachPreview.affiliationLabel} · ${coachPreview.city}${
                          coachPreview.disciplines.length > 0
                            ?` · ${coachPreview.disciplines.slice(0, 2).join(',')}`
                            :''
                        }`}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ADHERENT FLOW */}
          {activeTrack ==='adherent' && (
            <div className="space-y-4">
              {step === 0 && (
                <>
                  <div>
                    <label className="field-label" htmlFor="pro-adherent-name">
                      Nom et prénom *
                    </label>
                    <input
                      id="pro-adherent-name"
                      type="text"
                      className={`field-input ${errors.fullName ?'border-rose-500' :''}`}
                      placeholder="Ex. Yasmine Kaci"
                      value={adherentDraft.fullName}
                      onChange={(e) => {
                        setAdherentDraft((prev) => ({ ...prev, fullName: e.target.value}));
                        if (errors.fullName) setErrors((prev) => ({ ...prev, fullName:''}));
                      }}
                    />
                    {errors.fullName && (
                      <p role="alert" className="mt-1 text-xs font-medium text-rose-700">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="field-label" htmlFor="pro-adherent-city">
                      Ville *
                    </label>
                    <input
                      id="pro-adherent-city"
                      type="text"
                      className={`field-input ${errors.city ?'border-rose-500' :''}`}
                      placeholder="Ex. Alger, Oran, Constantine…"
                      value={adherentDraft.city}
                      onChange={(e) => {
                        setAdherentDraft((prev) => ({ ...prev, city: e.target.value}));
                        if (errors.city) setErrors((prev) => ({ ...prev, city:''}));
                      }}
                    />
                    <div className="mt-2 grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap">
                      {CITY_PRESETS.slice(0, 6).map((preset) => {
                        const cityLabel = preset.label.replace(/\s*\(\d+\)\s*$/,'');
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                              setAdherentDraft((prev) => ({ ...prev, city: cityLabel}));
                              if (errors.city) setErrors((prev) => ({ ...prev, city:''}));
                            }}
                            className={`min-h-[38px] min-w-0 truncate rounded-full px-2.5 sm:px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                              adherentDraft.city === cityLabel
                                ?'bg-petrol-900 text-white'
                                :'bg-petrol-50 text-petrol-800 hover:bg-petrol-100'
                            }`}
                          >
                            {cityLabel}
                          </button>
                        );
                      })}
                    </div>
                    {errors.city && (
                      <p role="alert" className="mt-1 text-xs font-medium text-rose-700">
                        {errors.city}
                      </p>
                    )}
                  </div>

                  <MediaImagePicker
                    label="Photo de profil (facultative)"
                    helperText="Vous pourrez la modifier plus tard."
                    value={adherentDraft.photoUrl}
                    onChange={(url) => setAdherentDraft((prev) => ({ ...prev, photoUrl: url}))}
                    folder="avatars"
                    ownerId={user?.uid}
                    shape="circle"
                    compact
                    uploadLabel="Importer une photo"
                    showUrlInput
                  />
                </>
              )}

              {step === 1 && (
                <>
                  <DisciplinePickerSection
                    label="Disciplines qui vous intéressent *"
                    catalog={disciplineNames}
                    selected={adherentDraft.disciplines}
                    placeholder="Ajouter ou rechercher une discipline…"
                    error={errors.disciplines}
                    onToggle={(disc) => {
                      persistAdherent({
                        ...adherentDraft,
                        disciplines: toggleInList(adherentDraft.disciplines, disc),
                      });
                      if (errors.disciplines) setErrors((prev) => ({ ...prev, disciplines:''}));
                    }}
                    onAddOrSelect={handleAddOrSelectDiscipline}
                  />

                  <div>
                    <p className="field-label">Votre niveau actuel</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {ADHERENT_LEVEL_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setAdherentDraft((prev) => ({ ...prev, level: opt.value}))}
                          className={`flex flex-col gap-0.5 rounded-2xl border-2 p-3 text-start transition cursor-pointer ${
                            adherentDraft.level === opt.value
                              ?'border-apricot-500 bg-apricot-50 text-petrol-950'
                              :'border-petrol-200/80 bg-white text-petrol-900'
                          }`}
                        >
                          <span className="text-xs font-extrabold">{opt.label}</span>
                          <span className="text-[11px] text-petrol-700/80  leading-snug">
                            {opt.description}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="field-label">Vos objectifs (facultatif)</p>
                    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                      {ADHERENT_GOAL_OPTIONS.map((goal) => {
                        const selected = adherentDraft.goals.includes(goal);
                        return (
                          <button
                            key={goal}
                            type="button"
                            onClick={() =>
                              setAdherentDraft((prev) => ({
                                ...prev,
                                goals: toggleInList(prev.goals, goal),
                              }))
                            }
                            className={`min-h-[40px] w-full sm:w-auto min-w-0 rounded-full px-2.5 sm:px-3.5 py-1.5 text-center text-[11px] sm:text-xs font-bold leading-tight transition cursor-pointer ${
                              selected
                                ?'bg-apricot-500 text-petrol-950'
                                :'bg-petrol-50 text-petrol-800 hover:bg-petrol-100'
                            }`}
                          >
                            {goal}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="space-y-2.5">
                    <p className="field-label">Souhaitez-vous rejoindre un club ? (facultatif)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setAdherentDraft((prev) => ({
                            ...prev,
                            affiliation:'libre',
                            clubIds: [],
                            primaryClubName:'',
                          }));
                          if (errors.clubIds) setErrors((prev) => ({ ...prev, clubIds:''}));
                        }}
                        className={`flex flex-col gap-1 rounded-2xl border-2 p-4 text-start transition cursor-pointer ${
                          adherentDraft.affiliation ==='libre'
                            ?'border-apricot-500 bg-apricot-50 text-petrol-950'
                            :'border-petrol-200/80 bg-white text-petrol-900'
                        }`}
                      >
                        <span className="font-display text-sm font-extrabold">Explorer librement</span>
                        <span className="text-xs text-petrol-700/80">
                          Je choisirai un club ou un coach plus tard.
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setAdherentDraft((prev) => ({ ...prev, affiliation:'club'}))}
                        className={`flex flex-col gap-1 rounded-2xl border-2 p-4 text-start transition cursor-pointer ${
                          adherentDraft.affiliation ==='club'
                            ?'border-apricot-500 bg-apricot-50 text-petrol-950'
                            :'border-petrol-200/80 bg-white text-petrol-900'
                        }`}
                      >
                        <span className="font-display text-sm font-extrabold">Rejoindre un club</span>
                        <span className="text-xs text-petrol-700/80">
                          Envoyer une demande au club sélectionné.
                        </span>
                      </button>
                    </div>

                    {adherentDraft.affiliation ==='club' && (
                      <div className="space-y-2">
                        {existingClubs.length === 0 ? (
                          <p className="rounded-xl bg-petrol-50 p-3 text-xs text-petrol-800">
                            Aucun club n’est encore listé dans ce réseau. Choisissez « Explorer librement » pour démarrer.
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {existingClubs.slice(0, 8).map((club) => {
                              const selected = adherentDraft.clubIds.includes(club.id);
                              return (
                                <button
                                  key={club.id}
                                  type="button"
                                  onClick={() => {
                                    setAdherentDraft((prev) => ({
                                      ...prev,
                                      clubIds: [club.id],
                                      primaryClubName: club.name,
                                    }));
                                    if (errors.clubIds) setErrors((prev) => ({ ...prev, clubIds:''}));
                                  }}
                                  className={`flex min-h-[44px] items-center justify-between rounded-2xl border px-3.5 text-xs font-bold transition cursor-pointer ${
                                    selected
                                      ?'border-petrol-900 bg-petrol-900 text-white'
                                      :'border-petrol-200/80 bg-white text-petrol-800'
                                  }`}
                                >
                                  <span className="truncate">{club.name}</span>
                                  {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                                </button>
                              );
                            })}
                          </div>
                        )}
                        {errors.clubIds && (
                          <p role="alert" className="text-xs font-medium text-rose-700">
                            {errors.clubIds}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="field-label">Jours préférés (facultatif)</p>
                    <div className="grid grid-cols-4 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                      {INDICATIVE_DAYS.map((day) => {
                        const selected = adherentDraft.preferredDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() =>
                              setAdherentDraft((prev) => ({
                                ...prev,
                                preferredDays: toggleInList(prev.preferredDays, day),
                              }))
                            }
                            className={`min-h-[40px] w-full sm:w-auto min-w-0 sm:min-w-[48px] rounded-full px-2 sm:px-3 text-xs font-bold transition cursor-pointer ${
                              selected
                                ?'bg-petrol-900 text-white'
                                :'bg-petrol-50 text-petrol-800 hover:bg-petrol-100'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="field-label" htmlFor="pro-adherent-phone">
                        Téléphone (privé, facultatif)
                      </label>
                      <input
                        id="pro-adherent-phone"
                        type="tel"
                        className={`field-input ${errors.phone ?'border-rose-500' :''}`}
                        placeholder="Ex. 0555 12 34 56"
                        value={adherentDraft.phone}
                        onChange={(e) => {
                          setAdherentDraft((prev) => ({ ...prev, phone: e.target.value}));
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone:''}));
                        }}
                      />
                      {errors.phone && (
                        <p role="alert" className="mt-1 text-xs font-medium text-rose-700">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="field-label" htmlFor="pro-adherent-note">
                        Note au club (facultatif)
                      </label>
                      <input
                        id="pro-adherent-note"
                        type="text"
                        className="field-input"
                        placeholder="Ex. Disponible en soirée"
                        value={adherentDraft.note}
                        onChange={(e) => setAdherentDraft((prev) => ({ ...prev, note: e.target.value}))}
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="rounded-3xl border border-petrol-200/80 bg-white p-4 sm:p-5 shadow-sm space-y-3 overflow-hidden">
                    <div className="flex flex-col-reverse sm:flex-row sm:items-start sm:justify-between gap-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        {adherentPreview.photoUrl ? (
                          <img
                            src={adherentPreview.photoUrl}
                            alt=""
                            className="h-12 w-12 sm:h-14 sm:w-14 rounded-full object-cover border-2 border-apricot-400 shrink-0"
                          />
                        ) : (
                          <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-full bg-apricot-500 text-petrol-950 font-display text-base sm:text-lg font-extrabold">
                            {adherentPreview.initials}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-base sm:text-lg font-extrabold text-petrol-950 truncate">
                            {adherentPreview.fullName}
                          </h3>
                          <p className="text-xs font-semibold text-petrol-700 break-words">
                            {adherentPreview.levelLabel} · {adherentPreview.city} · {adherentPreview.affiliationLabel}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 self-start">
                        <StatusPill status={adherentPreview.status} />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {adherentPreview.disciplines.map((d) => (
                        <span
                          key={d}
                          className="rounded-full bg-petrol-100 px-2.5 py-0.5 text-[11px] font-bold text-petrol-900"
                        >
                          {d}
                        </span>
                      ))}
                      {adherentPreview.goals.map((g) => (
                        <span
                          key={g}
                          className="rounded-full bg-apricot-100 px-2.5 py-0.5 text-[11px] font-bold text-petrol-950"
                        >
                          {g}
                        </span>
                      ))}
                    </div>

                    <p className="text-[11px] text-slate-500  flex items-center gap-1.5">
                      <Lock className="h-3 w-3 shrink-0" />
                      <span>Aperçu public : votre téléphone et votre e-mail restent privés.</span>
                    </p>
                  </div>

                  <div className="rounded-2xl border border-petrol-200/70 bg-white p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-petrol-950">
                        Checklist de complétion (non bloquante)
                      </span>
                      <span className="font-bold text-apricot-600  tabular-nums">
                        {adherentChecklist.percent}%
                      </span>
                    </div>
                    <ul className="space-y-1.5">
                      {adherentChecklist.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-2 text-xs text-petrol-800"
                        >
                          <span className="flex items-center gap-2">
                            <CheckCircle2
                              className={`h-4 w-4 shrink-0 ${
                                item.done ?'text-emerald-600' :'text-slate-300'
                              }`}
                            />
                            <span className={item.done ?'font-semibold' :'text-slate-500'}>
                              {item.label}
                            </span>
                          </span>
                          {item.optional && (
                            <span className="text-[10px] font-semibold text-slate-400">Facultatif</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CLUB FLOW */}
          {activeTrack ==='club' && (
            <div className="space-y-4">
              {step === 0 && (
                <>
                  <div>
                    <label className="field-label" htmlFor="pro-club-name">
                      Nom du club *
                    </label>
                    <input
                      id="pro-club-name"
                      type="text"
                      className={`field-input ${errors.name ?'border-rose-500' :''}`}
                      placeholder="Ex. Pulse Arena Hydra"
                      value={clubDraft.name}
                      onChange={(e) => {
                        setClubDraft((prev) => ({ ...prev, name: e.target.value}));
                        if (errors.name) setErrors((prev) => ({ ...prev, name:''}));
                      }}
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1 text-xs font-medium text-rose-700">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="field-label" htmlFor="pro-club-city">
                      Ville *
                    </label>
                    <input
                      id="pro-club-city"
                      type="text"
                      className={`field-input ${errors.city ?'border-rose-500' :''}`}
                      placeholder="Ex. Alger, Oran, Constantine…"
                      value={clubDraft.city}
                      onChange={(e) => {
                        setClubDraft((prev) => ({ ...prev, city: e.target.value}));
                        if (errors.city) setErrors((prev) => ({ ...prev, city:''}));
                      }}
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {CITY_PRESETS.slice(0, 6).map((preset) => {
                        const cityLabel = preset.label.replace(/\s*\(\d+\)\s*$/,'');
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                              setClubDraft((prev) => ({ ...prev, city: cityLabel}));
                              if (errors.city) setErrors((prev) => ({ ...prev, city:''}));
                            }}
                            className={`rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                              clubDraft.city === cityLabel
                                ?'bg-petrol-900 text-white'
                                :'bg-petrol-50 text-petrol-800 hover:bg-petrol-100'
                            }`}
                          >
                            {cityLabel}
                          </button>
                        );
                      })}
                    </div>
                    {errors.city && (
                      <p role="alert" className="mt-1 text-xs font-medium text-rose-700">
                        {errors.city}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="field-label">Type de structure</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {CLUB_STRUCTURE_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setClubDraft((prev) => ({ ...prev, structureType: opt.value}))}
                          className={`flex min-h-[44px] items-center justify-between rounded-2xl border px-3.5 py-2.5 text-start text-xs font-bold transition cursor-pointer ${
                            clubDraft.structureType === opt.value
                              ?'border-apricot-500 bg-apricot-50 text-petrol-950'
                              :'border-petrol-200/80 bg-white text-petrol-800 hover:border-petrol-400'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {clubDraft.structureType === opt.value && (
                            <CheckCircle2 className="h-4 w-4 text-apricot-600  shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <DisciplinePickerSection
                    label="Disciplines principales *"
                    catalog={disciplineNames}
                    selected={clubDraft.disciplines}
                    placeholder="Ajouter ou rechercher une discipline…"
                    error={errors.disciplines}
                    onToggle={(disc) => {
                      persistClub({
                        ...clubDraft,
                        disciplines: toggleInList(clubDraft.disciplines, disc),
                      });
                      if (errors.disciplines) setErrors((prev) => ({ ...prev, disciplines:''}));
                    }}
                    onAddOrSelect={handleAddOrSelectDiscipline}
                  />
                </>
              )}

              {step === 1 && (
                <>
                  <div className="rounded-2xl border border-petrol-200/70 bg-petrol-50/70 px-3.5 py-2.5 text-xs text-petrol-800  flex items-start gap-2">
                    <Lock className="h-3.5 w-3.5 text-apricot-600  shrink-0 mt-0.5" />
                    <span>
                      Votre téléphone et les coordonnées du responsable ne sont pas affichés dans l’aperçu public.
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="field-label" htmlFor="pro-club-phone">
                        Téléphone de contact (facultatif)
                      </label>
                      <input
                        id="pro-club-phone"
                        type="tel"
                        className={`field-input ${errors.phone ?'border-rose-500' :''}`}
                        placeholder="Ex. 0555 12 34 56"
                        value={clubDraft.phone}
                        onChange={(e) => {
                          setClubDraft((prev) => ({ ...prev, phone: e.target.value}));
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone:''}));
                        }}
                      />
                      {errors.phone && (
                        <p role="alert" className="mt-1 text-xs font-medium text-rose-700">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="field-label" htmlFor="pro-club-manager">
                        Nom du responsable (facultatif)
                      </label>
                      <input
                        id="pro-club-manager"
                        type="text"
                        className="field-input"
                        placeholder="Ex. Amine Boudiaf"
                        value={clubDraft.managerName}
                        onChange={(e) => setClubDraft((prev) => ({ ...prev, managerName: e.target.value}))}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="field-label" htmlFor="pro-club-address">
                        Adresse (saisie manuelle)
                      </label>
                      <input
                        id="pro-club-address"
                        type="text"
                        className="field-input"
                        placeholder="Rue, quartier, point de repère…"
                        value={clubDraft.address}
                        onChange={(e) => setClubDraft((prev) => ({ ...prev, address: e.target.value}))}
                      />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="pro-club-role">
                        Fonction du responsable (facultatif)
                      </label>
                      <input
                        id="pro-club-role"
                        type="text"
                        className="field-input"
                        placeholder="Gérant, Président, Manager…"
                        value={clubDraft.managerRole}
                        onChange={(e) => setClubDraft((prev) => ({ ...prev, managerRole: e.target.value}))}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="pro-club-map">
                      Repère ou lien carte (facultatif)
                    </label>
                    <input
                      id="pro-club-map"
                      type="text"
                      className="field-input"
                      placeholder="La géolocalisation n’est pas obligatoire pour commencer."
                      value={clubDraft.mapHint}
                      onChange={(e) => setClubDraft((prev) => ({ ...prev, mapHint: e.target.value}))}
                    />
                  </div>
                </>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-petrol-200/70 bg-petrol-50/70 px-3.5 py-2.5 text-xs text-petrol-800  flex items-start gap-2">
                    <ImageIcon className="h-4 w-4 text-apricot-600  shrink-0 mt-0.5" />
                    <span>
                      Toutes les images sont facultatives au démarrage : un avatar aux initiales de votre club est généré automatiquement si vous passez cette étape.
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <MediaImagePicker
                      label="Logo du club (facultatif)"
                      helperText="Format carré recommandé"
                      value={clubDraft.logoUrl}
                      onChange={(url) => setClubDraft((prev) => ({ ...prev, logoUrl: url}))}
                      folder="clubs"
                      ownerId={user?.uid}
                      shape="square"
                      compact
                      uploadLabel="Importer un logo"
                      showUrlInput
                      onUploadingChange={setLogoUploading}
                    />
                    <MediaImagePicker
                      label="Photo de couverture (facultatif)"
                      helperText="Format paysage recommandé"
                      value={clubDraft.coverUrl}
                      onChange={(url) => setClubDraft((prev) => ({ ...prev, coverUrl: url}))}
                      folder="clubs"
                      ownerId={user?.uid}
                      shape="landscape"
                      compact
                      uploadLabel="Importer une couverture"
                      showUrlInput
                      onUploadingChange={setCoverUploading}
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="pro-club-gallery">
                      Note galerie photo (facultatif)
                    </label>
                    <input
                      id="pro-club-gallery"
                      type="text"
                      className="field-input"
                      placeholder="Vous pourrez enrichir votre galerie depuis l’espace Club."
                      value={clubDraft.galleryNote}
                      onChange={(e) => setClubDraft((prev) => ({ ...prev, galleryNote: e.target.value}))}
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <p className="field-label">Types de séances proposées (facultatif)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {SESSION_TYPE_OPTIONS.map((type) => {
                        const selected = clubDraft.sessionTypes.includes(type);
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() =>
                              setClubDraft((prev) => ({
                                ...prev,
                                sessionTypes: toggleInList(prev.sessionTypes, type),
                              }))
                            }
                            className={`flex min-h-[44px] items-center justify-between rounded-2xl border px-3.5 py-2 text-start text-xs font-bold transition cursor-pointer ${
                              selected
                                ?'border-apricot-500 bg-apricot-50 text-petrol-950'
                                :'border-petrol-200/80 bg-white text-petrol-800 hover:border-petrol-400'
                            }`}
                          >
                            <span>{type}</span>
                            {selected && <Check className="h-4 w-4 text-apricot-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="field-label" htmlFor="pro-club-hours">
                      Horaires indicatifs (pas de planning complet requis)
                    </label>
                    <input
                      id="pro-club-hours"
                      type="text"
                      className="field-input"
                      placeholder="Ex. Sam–Jeu : 07h00 – 22h00"
                      value={clubDraft.indicativeHours}
                      onChange={(e) => setClubDraft((prev) => ({ ...prev, indicativeHours: e.target.value}))}
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {HOURS_PRESETS.slice(0, 3).map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            setClubDraft((prev) => ({ ...prev, indicativeHours: preset.value}))
                          }
                          className="rounded-full bg-petrol-50 px-3 py-1 text-[11px] font-bold text-petrol-800 hover:bg-petrol-100 cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="field-label" htmlFor="pro-club-coaches">
                      Coachs associés (si connus, facultatif)
                    </label>
                    <input
                      id="pro-club-coaches"
                      type="text"
                      className="field-input"
                      placeholder="Ex. Karim Benali, Nadia Haddad"
                      value={clubDraft.associatedCoaches}
                      onChange={(e) =>
                        setClubDraft((prev) => ({ ...prev, associatedCoaches: e.target.value}))
                      }
                    />
                  </div>

                  <div>
                    <label className="field-label" htmlFor="pro-club-note">
                      Présentation courte (facultatif)
                    </label>
                    <textarea
                      id="pro-club-note"
                      rows={2}
                      className="field-input resize-none"
                      placeholder="Ce qui rend votre club accueillant pour les membres…"
                      value={clubDraft.publicNote}
                      onChange={(e) => setClubDraft((prev) => ({ ...prev, publicNote: e.target.value}))}
                    />
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  {/* Public preview card */}
                  <div className="overflow-hidden rounded-3xl border border-petrol-200/80 bg-white shadow-sm">
                    <div className="relative h-28 bg-gradient-to-br from-petrol-900 via-petrol-700 to-petrol-600">
                      {clubPreview.coverUrl && (
                        <img
                          src={clubPreview.coverUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      )}
                      <div className="absolute top-3 end-3">
                        <StatusPill status={clubPreview.status} />
                      </div>
                    </div>
                    <div className="relative z-10 p-4 pt-0">
                      <div className="-mt-8 mb-3 flex items-end gap-3">
                        {clubPreview.logoUrl ? (
                          <img
                            src={clubPreview.logoUrl}
                            alt=""
                            className="relative z-10 h-16 w-16 shrink-0 rounded-2xl border-4 border-white object-cover shadow-sm"
                          />
                        ) : (
                          <div className="relative z-10 flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-petrol-900 text-apricot-400 font-display text-lg font-extrabold shadow-sm">
                            {clubPreview.initials}
                          </div>
                        )}
                        <div className="min-w-0 flex-1 pt-9 pb-0.5">
                          <h3 className="font-display text-lg font-extrabold leading-tight text-petrol-950  truncate">
                            {clubPreview.name}
                          </h3>
                          <p className="text-xs font-semibold text-petrol-700  flex items-center gap-1">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span>
                              {clubPreview.structureLabel} · {clubPreview.city}
                            </span>
                          </p>
                        </div>
                      </div>

                      {clubPreview.disciplines.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-2.5">
                          {clubPreview.disciplines.map((d) => (
                            <span
                              key={d}
                              className="rounded-full bg-petrol-100 px-2.5 py-0.5 text-[11px] font-bold text-petrol-900"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      )}
                      {clubPreview.indicativeHours && (
                        <p className="text-xs text-petrol-700  flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-apricot-600" />
                          <span>{clubPreview.indicativeHours}</span>
                        </p>
                      )}
                      {clubPreview.publicNote && (
                        <p className="mt-2 text-xs leading-relaxed text-slate-600">
                          {clubPreview.publicNote}
                        </p>
                      )}
                      <p className="mt-3 text-[11px] text-slate-500  flex items-center gap-1.5">
                        <Lock className="h-3 w-3 shrink-0" />
                        <span>
                          Aperçu public : téléphone, adresse détaillée, e-mail et justificatifs restent privés.
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Administrative verification explanation (separate & optional) */}
                  <div className="rounded-2xl border border-petrol-200/80 bg-petrol-50/70 p-4 space-y-2.5">
                    <div className="flex items-start gap-2">
                      <Info className="h-4 w-4 text-petrol-700  shrink-0 mt-0.5" />
                      <div className="space-y-1 text-xs text-petrol-900">
                        <p className="font-extrabold">Vérification administrative séparée et facultative</p>
                        <p className="leading-relaxed text-petrol-700">
                          Ce brouillon ne constitue pas une preuve de vérification juridique. Trois statuts clairs existent : <strong>Brouillon</strong> (non soumis), <strong>En attente de validation</strong> (demande transmise) et <strong>Vérifié</strong> (contrôle accepté). Vos justificatifs restent privés et accessibles uniquement aux personnes autorisées.
                        </p>
                      </div>
                    </div>
                    {user && <ClubDossierSection value={dossier} ownerId={user.uid} onChange={setDossier} />}
                    {onOpenAdminDossier && user && (
                      <button
                        type="button"
                        onClick={() => {
                          persistClub(clubDraft, 4);
                          onClose();
                          onOpenAdminDossier();
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-petrol-300 bg-white px-3.5 text-[11px] font-bold text-petrol-900 hover:border-apricot-500 cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>Joindre le dossier administratif maintenant (facultatif)</span>
                      </button>
                    )}
                  </div>

                  {/* Non-blocking completion checklist */}
                  <div className="rounded-2xl border border-petrol-200/70 bg-white p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-petrol-950">
                        Checklist de complétion (non bloquante)
                      </span>
                      <span className="font-bold text-apricot-600  tabular-nums">
                        {clubChecklist.percent}%
                      </span>
                    </div>
                    <ul className="space-y-1.5">
                      {clubChecklist.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-2 text-xs text-petrol-800"
                        >
                          <span className="flex items-center gap-2">
                            <CheckCircle2
                              className={`h-4 w-4 shrink-0 ${
                                item.done ?'text-emerald-600' :'text-slate-300'
                              }`}
                            />
                            <span className={item.done ?'font-semibold' :'text-slate-500'}>
                              {item.label}
                            </span>
                          </span>
                          {item.optional && (
                            <span className="text-[10px] font-semibold text-slate-400">Facultatif</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* COACH FLOW */}
          {activeTrack ==='coach' && (
            <div className="space-y-4">
              {step === 0 && (
                <>
                  <div>
                    <label className="field-label" htmlFor="pro-coach-name">
                      Nom et prénom *
                    </label>
                    <input
                      id="pro-coach-name"
                      type="text"
                      className={`field-input ${errors.fullName ?'border-rose-500' :''}`}
                      placeholder="Ex. Karim Benali"
                      value={coachDraft.fullName}
                      onChange={(e) => {
                        setCoachDraft((prev) => ({ ...prev, fullName: e.target.value}));
                        if (errors.fullName) setErrors((prev) => ({ ...prev, fullName:''}));
                      }}
                    />
                    {errors.fullName && (
                      <p role="alert" className="mt-1 text-xs font-medium text-rose-700">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="field-label" htmlFor="pro-coach-city">
                      Ville *
                    </label>
                    <input
                      id="pro-coach-city"
                      type="text"
                      className={`field-input ${errors.city ?'border-rose-500' :''}`}
                      placeholder="Ex. Alger, Oran, Béjaïa…"
                      value={coachDraft.city}
                      onChange={(e) => {
                        setCoachDraft((prev) => ({ ...prev, city: e.target.value}));
                        if (errors.city) setErrors((prev) => ({ ...prev, city:''}));
                      }}
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {CITY_PRESETS.slice(0, 6).map((preset) => {
                        const cityLabel = preset.label.replace(/\s*\(\d+\)\s*$/,'');
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                              setCoachDraft((prev) => ({ ...prev, city: cityLabel}));
                              if (errors.city) setErrors((prev) => ({ ...prev, city:''}));
                            }}
                            className={`rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                              coachDraft.city === cityLabel
                                ?'bg-petrol-900 text-white'
                                :'bg-petrol-50 text-petrol-800 hover:bg-petrol-100'
                            }`}
                          >
                            {cityLabel}
                          </button>
                        );
                      })}
                    </div>
                    {errors.city && (
                      <p role="alert" className="mt-1 text-xs font-medium text-rose-700">
                        {errors.city}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="field-label" htmlFor="pro-coach-bio">
                      Présentation courte (facultatif)
                    </label>
                    <textarea
                      id="pro-coach-bio"
                      rows={2}
                      className="field-input resize-none"
                      placeholder="Votre approche, votre énergie et ce que vous aimez transmettre…"
                      value={coachDraft.shortBio}
                      onChange={(e) => setCoachDraft((prev) => ({ ...prev, shortBio: e.target.value}))}
                    />
                  </div>

                  <MediaImagePicker
                    label="Photo de profil (facultative au départ)"
                    helperText="Vous pourrez l’ajouter ou la changer plus tard."
                    value={coachDraft.photoUrl}
                    onChange={(url) => setCoachDraft((prev) => ({ ...prev, photoUrl: url}))}
                    folder="avatars"
                    ownerId={user?.uid}
                    shape="circle"
                    compact
                    uploadLabel="Importer une photo"
                    showUrlInput
                  />
                </>
              )}

              {step === 1 && (
                <>
                  <DisciplinePickerSection
                    label="Disciplines & spécialités *"
                    catalog={disciplineNames}
                    selected={coachDraft.disciplines}
                    placeholder="Ajouter ou rechercher une spécialité…"
                    error={errors.disciplines}
                    onToggle={(disc) => {
                      persistCoach({
                        ...coachDraft,
                        disciplines: toggleInList(coachDraft.disciplines, disc),
                      });
                      if (errors.disciplines) setErrors((prev) => ({ ...prev, disciplines:''}));
                    }}
                    onAddOrSelect={handleAddOrSelectDiscipline}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="field-label" htmlFor="pro-coach-exp">
                        Années d’expérience (facultatif)
                      </label>
                      <input
                        id="pro-coach-exp"
                        type="number"
                        min={0}
                        max={60}
                        className="field-input"
                        placeholder="Ex. 5"
                        value={coachDraft.yearsExperience}
                        onChange={(e) =>
                          setCoachDraft((prev) => ({ ...prev, yearsExperience: e.target.value}))
                        }
                      />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="pro-coach-certs">
                        Diplômes & certifications (facultatif)
                      </label>
                      <input
                        id="pro-coach-certs"
                        type="text"
                        className="field-input"
                        placeholder="Non requis pour démarrer"
                        value={coachDraft.certifications}
                        onChange={(e) =>
                          setCoachDraft((prev) => ({ ...prev, certifications: e.target.value}))
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <p className="field-label">Publics / niveaux encadrés (facultatif)</p>
                    <div className="flex flex-wrap gap-2">
                      {COACH_AUDIENCE_OPTIONS.map((aud) => {
                        const selected = coachDraft.audiences.includes(aud);
                        return (
                          <button
                            key={aud}
                            type="button"
                            onClick={() =>
                              setCoachDraft((prev) => ({
                                ...prev,
                                audiences: toggleInList(prev.audiences, aud),
                              }))
                            }
                            className={`min-h-[38px] rounded-full px-3.5 text-xs font-bold transition cursor-pointer ${
                              selected
                                ?'bg-apricot-500 text-petrol-950'
                                :'bg-petrol-50 text-petrol-800 hover:bg-petrol-100'
                            }`}
                          >
                            {aud}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {step === 2 && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SERVICE_ORDER.map((format) => {
                      const selected = coachDraft.services.includes(format);
                      return (
                        <button
                          key={format}
                          type="button"
                          onClick={() => {
                            setCoachDraft((prev) => ({
                              ...prev,
                              services: selected
                                ? prev.services.filter((f) => f !== format)
                                : [...prev.services, format],
                            }));
                            if (errors.services) setErrors((prev) => ({ ...prev, services:''}));
                          }}
                          className={`flex min-h-[72px] flex-col justify-between gap-1 rounded-2xl border-2 p-4 text-start transition cursor-pointer ${
                            selected
                              ?'border-apricot-500 bg-apricot-50 text-petrol-950'
                              :'border-petrol-200/80 bg-white text-petrol-900 hover:border-petrol-400'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm font-extrabold">
                              {COACH_SERVICE_FORMAT_LABELS[format]}
                            </span>
                            {selected && (
                              <CheckCircle2 className="h-4 w-4 text-apricot-600  shrink-0" />
                            )}
                          </div>
                          <span className="text-xs text-petrol-700/80">
                            {SERVICE_FORMAT_DESCRIPTIONS[format]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.services && (
                    <p role="alert" className="text-xs font-medium text-rose-700">
                      {errors.services}
                    </p>
                  )}
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <p className="field-label">Jours indicatifs (facultatif)</p>
                    <div className="flex flex-wrap gap-2">
                      {INDICATIVE_DAYS.map((day) => {
                        const selected = coachDraft.availableDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() =>
                              setCoachDraft((prev) => ({
                                ...prev,
                                availableDays: toggleInList(prev.availableDays, day),
                              }))
                            }
                            className={`min-h-[40px] min-w-[48px] rounded-full px-3 text-xs font-bold transition cursor-pointer ${
                              selected
                                ?'bg-petrol-900 text-white'
                                :'bg-petrol-50 text-petrol-800 hover:bg-petrol-100'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="field-label">Créneaux indicatifs (facultatif)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {INDICATIVE_SLOTS.map((slot) => {
                        const selected = coachDraft.availableSlots.includes(slot);
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() =>
                              setCoachDraft((prev) => ({
                                ...prev,
                                availableSlots: toggleInList(prev.availableSlots, slot),
                              }))
                            }
                            className={`flex min-h-[44px] items-center justify-between rounded-2xl border px-3.5 text-xs font-bold transition cursor-pointer ${
                              selected
                                ?'border-apricot-500 bg-apricot-50 text-petrol-950'
                                :'border-petrol-200/80 bg-white text-petrol-800 hover:border-petrol-400'
                            }`}
                          >
                            <span>{slot}</span>
                            {selected && <Check className="h-4 w-4 text-apricot-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="field-label" htmlFor="pro-coach-rate">
                        Tarif indicatif (DA, facultatif)
                      </label>
                      <input
                        id="pro-coach-rate"
                        type="number"
                        min={0}
                        className="field-input"
                        placeholder="Ex. 2500"
                        value={coachDraft.indicativeRateDzd}
                        onChange={(e) =>
                          setCoachDraft((prev) => ({ ...prev, indicativeRateDzd: e.target.value}))
                        }
                      />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="pro-coach-contact-mode">
                        Modalité de contact préférée
                      </label>
                      <select
                        id="pro-coach-contact-mode"
                        className="field-input"
                        value={coachDraft.contactMode}
                        onChange={(e) =>
                          setCoachDraft((prev) => ({
                            ...prev,
                            contactMode: e.target.value as CoachOnboardingDraft['contactMode'],
                          }))
                        }
                      >
                        <option value="message">Message PulseClub</option>
                        <option value="telephone">Téléphone (après validation)</option>
                        <option value="club">Via mon club partenaire</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  {/* Affiliation selector */}
                  <div className="space-y-2.5">
                    <p className="field-label">Affiliation (modifiable à tout moment)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setCoachDraft((prev) => ({
                            ...prev,
                            affiliation:'independant',
                            clubIds: [],
                            primaryClubName:'',
                          }));
                          if (errors.clubIds) setErrors((prev) => ({ ...prev, clubIds:''}));
                        }}
                        className={`flex flex-col gap-1 rounded-2xl border-2 p-4 text-start transition cursor-pointer ${
                          coachDraft.affiliation ==='independant'
                            ?'border-apricot-500 bg-apricot-50 text-petrol-950'
                            :'border-petrol-200/80 bg-white text-petrol-900'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 font-display text-sm font-extrabold">
                          <UserCheck className="h-4 w-4 text-apricot-600" />
                          <span>Coach indépendant</span>
                        </span>
                        <span className="text-xs text-petrol-700/80">
                          Aucun club requis pour créer mon profil.
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setCoachDraft((prev) => ({ ...prev, affiliation:'club'}));
                        }}
                        className={`flex flex-col gap-1 rounded-2xl border-2 p-4 text-start transition cursor-pointer ${
                          coachDraft.affiliation ==='club'
                            ?'border-apricot-500 bg-apricot-50 text-petrol-950'
                            :'border-petrol-200/80 bg-white text-petrol-900'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 font-display text-sm font-extrabold">
                          <Users className="h-4 w-4 text-petrol-700" />
                          <span>Je travaille avec un ou plusieurs clubs</span>
                        </span>
                        <span className="text-xs text-petrol-700/80">
                          Envoyer une demande au club choisi (et à l’admin).
                        </span>
                      </button>
                    </div>

                    {coachDraft.affiliation ==='club' && (
                      <div className="space-y-2">
                        {existingClubs.length === 0 ? (
                          <p className="rounded-xl bg-petrol-50 p-3 text-xs text-petrol-800">
                            Aucun club n’est encore listé dans ce réseau. Choisissez « Coach indépendant » pour démarrer tout de suite.
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {existingClubs.slice(0, 8).map((club) => {
                              const selected = coachDraft.clubIds.includes(club.id);
                              return (
                                <button
                                  key={club.id}
                                  type="button"
                                  onClick={() => {
                                    setCoachDraft((prev) => ({
                                      ...prev,
                                      clubIds: [club.id],
                                      primaryClubName: club.name,
                                    }));
                                    if (errors.clubIds) setErrors((prev) => ({ ...prev, clubIds:''}));
                                  }}
                                  className={`flex min-h-[44px] items-center justify-between rounded-2xl border px-3.5 text-xs font-bold transition cursor-pointer ${
                                    selected
                                      ?'border-petrol-900 bg-petrol-900 text-white'
                                      :'border-petrol-200/80 bg-white text-petrol-800'
                                  }`}
                                >
                                  <span className="truncate">{club.name}</span>
                                  {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                                </button>
                              );
                            })}
                          </div>
                        )}
                        {errors.clubIds && (
                          <p role="alert" className="text-xs font-medium text-rose-700">
                            {errors.clubIds}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Coach public preview card */}
                  <div className="rounded-3xl border border-petrol-200/80 bg-white p-4 sm:p-5 shadow-sm space-y-3 overflow-hidden">
                    <div className="flex flex-col-reverse sm:flex-row sm:items-start sm:justify-between gap-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        {coachPreview.photoUrl ? (
                          <img
                            src={coachPreview.photoUrl}
                            alt=""
                            className="h-12 w-12 sm:h-14 sm:w-14 rounded-full object-cover border-2 border-apricot-400 shrink-0"
                          />
                        ) : (
                          <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-full bg-petrol-900 text-apricot-400 font-display text-base sm:text-lg font-extrabold">
                            {coachPreview.initials}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-base sm:text-lg font-extrabold text-petrol-950 truncate">
                            {coachPreview.fullName}
                          </h3>
                          <p className="text-xs font-semibold text-petrol-700 break-words">
                            {coachPreview.affiliationLabel} · {coachPreview.city}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 self-start">
                        <StatusPill status={coachPreview.status} />
                      </div>
                    </div>

                    {coachPreview.shortBio && (
                      <p className="text-xs leading-relaxed text-slate-600">
                        {coachPreview.shortBio}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-1.5">
                      {coachPreview.disciplines.map((d) => (
                        <span
                          key={d}
                          className="rounded-full bg-petrol-100 px-2.5 py-0.5 text-[11px] font-bold text-petrol-900"
                        >
                          {d}
                        </span>
                      ))}
                      {coachPreview.services.map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-apricot-100 px-2.5 py-0.5 text-[11px] font-bold text-petrol-950"
                        >
                          {COACH_SERVICE_FORMAT_LABELS[s]}
                        </span>
                      ))}
                    </div>

                    {(coachPreview.indicativeRateDzd || coachPreview.availableDays.length > 0) && (
                      <p className="text-xs font-semibold text-petrol-800">
                        {coachPreview.indicativeRateDzd ?`À partir de ${coachPreview.indicativeRateDzd} DA` :''}
                        {coachPreview.indicativeRateDzd && coachPreview.availableDays.length > 0 ?' ·' :''}
                        {coachPreview.availableDays.length > 0
                          ? coachPreview.availableDays.join(',')
                          :''}
                      </p>
                    )}

                    <p className="text-[11px] text-slate-500  flex items-center gap-1.5">
                      <Lock className="h-3 w-3 shrink-0" />
                      <span>
                        Aperçu public : votre e-mail, téléphone et diplômes ne sont pas affichés publiquement.
                      </span>
                    </p>
                  </div>

                  {/* Non-blocking completion checklist */}
                  <div className="rounded-2xl border border-petrol-200/70 bg-white p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-petrol-950">
                        Checklist de complétion (non bloquante)
                      </span>
                      <span className="font-bold text-apricot-600  tabular-nums">
                        {coachChecklist.percent}%
                      </span>
                    </div>
                    <ul className="space-y-1.5">
                      {coachChecklist.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-2 text-xs text-petrol-800"
                        >
                          <span className="flex items-center gap-2">
                            <CheckCircle2
                              className={`h-4 w-4 shrink-0 ${
                                item.done ?'text-emerald-600' :'text-slate-300'
                              }`}
                            />
                            <span className={item.done ?'font-semibold' :'text-slate-500'}>
                              {item.label}
                            </span>
                          </span>
                          {item.optional && (
                            <span className="text-[10px] font-semibold text-slate-400">Facultatif</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Sticky mobile-friendly footer */}
          <div className="sticky -bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 -mx-4 sm:-mx-6 -mb-[max(1.75rem,calc(env(safe-area-inset-bottom)+1rem))] mt-3 border-t border-petrol-900/10 bg-[#FFFDF9]/95 backdrop-blur-md px-4 sm:px-6 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-10px_24px_-14px_rgba(7,62,70,0.2)]">
            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 w-full min-w-0">
              <div className="grid grid-cols-2 gap-2 w-full sm:flex sm:w-auto sm:items-center min-w-0">
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex min-h-[44px] w-full sm:w-auto min-w-0 items-center justify-center gap-1.5 rounded-xl border border-petrol-900/12 bg-white px-3 sm:px-4 text-xs font-bold text-petrol-900 hover:bg-petrol-50 transition cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" />
                  <span className="truncate">Retour</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveAndExit}
                  title="Enregistrer le brouillon"
                  aria-label="Enregistrer le brouillon"
                  className="inline-flex min-h-[44px] w-full sm:w-auto min-w-0 items-center justify-center gap-1.5 rounded-xl border border-petrol-900/10 bg-petrol-50/90 px-3 sm:px-4 text-xs font-bold text-petrol-900 hover:bg-petrol-100 transition cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5 shrink-0" />
                  <span className="sm:hidden truncate">Brouillon</span>
                  <span className="hidden sm:inline whitespace-nowrap">Enregistrer le brouillon</span>
                </button>
              </div>

              {step < steps.length - 1 ? (
                <button
                  type="button"
                  disabled={logoUploading || coverUploading}
                  onClick={handleNext}
                  className="btn-amber inline-flex min-h-[46px] w-full sm:w-auto min-w-0 items-center justify-center gap-2 rounded-xl bg-apricot-500 px-4 sm:px-6 text-sm font-extrabold text-petrol-950 hover:bg-apricot-400 disabled:opacity-60 cursor-pointer text-center leading-snug"
                >
                  <span className="truncate">{currentMeta.optional ?'Continuer / Passer' :'Continuer'}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="btn-amber inline-flex min-h-[46px] w-full sm:w-auto min-w-0 items-center justify-center gap-2 rounded-xl bg-apricot-500 px-4 sm:px-6 text-sm font-extrabold text-petrol-950 hover:bg-apricot-400 cursor-pointer text-center leading-snug"
                >
                  {user ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>Envoyer pour validation</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="h-4 w-4 shrink-0" />
                      <span>Continuer et créer mon compte</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
