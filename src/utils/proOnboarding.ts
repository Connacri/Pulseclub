import type { CoachServiceFormat } from '../types/pulseclub';
import type { RoleRequestPayload } from '../components/shared/RoleAssistantModal';
import { hasAnalyticsConsent } from './consent';

export type ProTrack = 'adherent' | 'club' | 'coach';

export type ProOnboardingStatus = 'brouillon' | 'en_attente' | 'verifie';

export type ClubStructureType =
  | 'salle_sport'
  | 'association'
  | 'academie'
  | 'studio_prive'
  | 'complexe'
  | 'autre';

export type CoachAffiliationChoice = 'independant' | 'club';

export type AdherentLevel = 'debutant' | 'intermediaire' | 'avance';

export type AdherentAffiliationChoice = 'libre' | 'club';

export interface ProStepMeta {
  id: string;
  order: number;
  shortLabel: string;
  title: string;
  subtitle: string;
  optional?: boolean;
}

export const CLUB_STRUCTURE_OPTIONS: ReadonlyArray<{ value: ClubStructureType; label: string }> = [
  { value: 'salle_sport', label: 'Salle de sport' },
  { value: 'association', label: 'Association / Club sportif' },
  { value: 'academie', label: 'Académie / École' },
  { value: 'studio_prive', label: 'Studio privé' },
  { value: 'complexe', label: 'Complexe multisports' },
  { value: 'autre', label: 'Autre structure' },
];

export const SESSION_TYPE_OPTIONS: ReadonlyArray<string> = [
  'Cours collectifs',
  'Accès libre',
  'Coaching individuel',
  'Enfants & ados',
  'Compétition',
  'Stages & ateliers',
];

export const COACH_AUDIENCE_OPTIONS: ReadonlyArray<string> = [
  'Débutants',
  'Intermédiaires',
  'Avancés / Compétiteurs',
  'Enfants & ados',
  'Seniors',
  'Remise en forme',
];

export const ADHERENT_LEVEL_OPTIONS: ReadonlyArray<{ value: AdherentLevel; label: string; description: string }> = [
  { value: 'debutant', label: 'Débutant', description: 'Je débute ou je reprends le sport en douceur' },
  { value: 'intermediaire', label: 'Intermédiaire', description: 'Je pratique régulièrement' },
  { value: 'avance', label: 'Avancé', description: 'Je m’entraîne intensément ou en compétition' },
];

export const ADHERENT_GOAL_OPTIONS: ReadonlyArray<string> = [
  'Remise en forme',
  'Perte de poids',
  'Prise de masse',
  'Bien-être & mobilité',
  'Découvrir une discipline',
  'Compétition',
];

export const INDICATIVE_DAYS: ReadonlyArray<string> = [
  'Sam',
  'Dim',
  'Lun',
  'Mar',
  'Mer',
  'Jeu',
  'Ven',
];

export const INDICATIVE_SLOTS: ReadonlyArray<string> = [
  'Matin (7h–12h)',
  'Midi (12h–14h)',
  'Après-midi (14h–18h)',
  'Soir (18h–22h)',
];

export const PRO_STATUS_LABELS: Record<ProOnboardingStatus, { label: string; description: string }> = {
  brouillon: {
    label: 'Brouillon',
    description: 'Profil non soumis — modifiable à tout moment',
  },
  en_attente: {
    label: 'En attente de validation',
    description: 'Demande transmise — en cours de vérification par l’équipe',
  },
  verifie: {
    label: 'Vérifié',
    description: 'Contrôle effectué et validé par PulseClub',
  },
};

export const CLUB_PRO_STEPS: ReadonlyArray<ProStepMeta> = [
  {
    id: 'identity',
    order: 1,
    shortLabel: 'Identité',
    title: 'Identité du club',
    subtitle: 'Créez votre brouillon en quelques secondes avec l’essentiel.',
  },
  {
    id: 'contact',
    order: 2,
    shortLabel: 'Coordonnées',
    title: 'Comment vous joindre ?',
    subtitle: 'Ces informations permettent de vous localiser et de valider votre demande.',
  },
  {
    id: 'visuals',
    order: 3,
    shortLabel: 'Visuels',
    title: 'Identité visuelle',
    subtitle: 'Logo, couverture et galerie sont facultatifs pour démarrer.',
    optional: true,
  },
  {
    id: 'activities',
    order: 4,
    shortLabel: 'Activités',
    title: 'Disciplines et activités',
    subtitle: 'Ajoutez vos types de séances et horaires indicatifs sans planning complet.',
    optional: true,
  },
  {
    id: 'preview',
    order: 5,
    shortLabel: 'Aperçu',
    title: 'Aperçu et activation',
    subtitle: 'Vérifiez ce qui sera visible publiquement puis enregistrez ou soumettez.',
  },
];

export const COACH_PRO_STEPS: ReadonlyArray<ProStepMeta> = [
  {
    id: 'identity',
    order: 1,
    shortLabel: 'Identité',
    title: 'Identité professionnelle',
    subtitle: 'Présentez-vous simplement à la communauté sportive.',
  },
  {
    id: 'specialties',
    order: 2,
    shortLabel: 'Spécialités',
    title: 'Vos spécialités',
    subtitle: 'Disciplines, expérience et publics accompagnés. Diplômes facultatifs.',
  },
  {
    id: 'services',
    order: 3,
    shortLabel: 'Services',
    title: 'Vos formats de coaching',
    subtitle: 'Choisissez uniquement les formats que vous proposez réellement.',
  },
  {
    id: 'availability',
    order: 4,
    shortLabel: 'Dispos & tarifs',
    title: 'Disponibilités et tarifs',
    subtitle: 'Créneaux et tarif indicatifs — aucun planning complet requis.',
    optional: true,
  },
  {
    id: 'preview',
    order: 5,
    shortLabel: 'Aperçu',
    title: 'Aperçu et activation',
    subtitle: 'Choisissez votre affiliation (indépendant ou club) puis finalisez.',
  },
];

export const ADHERENT_PRO_STEPS: ReadonlyArray<ProStepMeta> = [
  {
    id: 'identity',
    order: 1,
    shortLabel: 'Identité',
    title: 'Votre profil sportif',
    subtitle: 'Présentez-vous en quelques secondes pour personnaliser votre expérience.',
  },
  {
    id: 'goals',
    order: 2,
    shortLabel: 'Sports & objectifs',
    title: 'Vos disciplines et objectifs',
    subtitle: 'Choisissez les activités qui vous intéressent et votre niveau actuel.',
  },
  {
    id: 'preferences',
    order: 3,
    shortLabel: 'Club & dispos',
    title: 'Vos préférences et club',
    subtitle: 'Rejoignez un club maintenant ou explorez librement sans obligation.',
    optional: true,
  },
  {
    id: 'preview',
    order: 4,
    shortLabel: 'Aperçu',
    title: 'Aperçu et activation',
    subtitle: 'Vérifiez votre profil public puis enregistrez ou envoyez votre demande.',
  },
];

export interface ClubOnboardingDraft {
  track: 'club';
  ownerUid?: string;
  currentStep: number;
  status: ProOnboardingStatus;
  updatedAt: string;
  name: string;
  city: string;
  structureType: ClubStructureType;
  disciplines: string[];
  phone: string;
  address: string;
  mapHint: string;
  managerName: string;
  managerRole: string;
  logoUrl: string;
  coverUrl: string;
  galleryNote: string;
  sessionTypes: string[];
  indicativeHours: string;
  associatedCoaches: string;
  hasAdminDossierLater: boolean;
  publicNote: string;
}

export interface CoachOnboardingDraft {
  track: 'coach';
  ownerUid?: string;
  currentStep: number;
  status: ProOnboardingStatus;
  updatedAt: string;
  fullName: string;
  photoUrl: string;
  city: string;
  shortBio: string;
  disciplines: string[];
  yearsExperience: string;
  audiences: string[];
  certifications: string;
  services: CoachServiceFormat[];
  availableDays: string[];
  availableSlots: string[];
  indicativeRateDzd: string;
  contactMode: 'message' | 'telephone' | 'club';
  affiliation: CoachAffiliationChoice;
  clubIds: string[];
  primaryClubName: string;
}

export interface AdherentOnboardingDraft {
  track: 'adherent';
  ownerUid?: string;
  currentStep: number;
  status: ProOnboardingStatus;
  updatedAt: string;
  fullName: string;
  photoUrl: string;
  city: string;
  disciplines: string[];
  level: AdherentLevel;
  goals: string[];
  preferredDays: string[];
  preferredSlots: string[];
  affiliation: AdherentAffiliationChoice;
  clubIds: string[];
  primaryClubName: string;
  phone: string;
  note: string;
}

export interface ProOnboardingStore {
  version: 1;
  lastActiveTrack: ProTrack | null;
  adherent?: AdherentOnboardingDraft;
  club?: ClubOnboardingDraft;
  coach?: CoachOnboardingDraft;
}

export const PRO_ONBOARDING_STORAGE_KEY = 'pulseclub_pro_onboarding_draft_v1';
export const PENDING_PRO_TRACK_STORAGE_KEY = 'pulseclub_pending_pro_track_v1';
export const PRO_ANALYTICS_STORAGE_KEY = 'pulseclub_pro_analytics_v1';

export type ProOnboardingEventName =
  | 'professional_signup_started'
  | 'professional_type_selected'
  | 'account_created'
  | 'professional_profile_started'
  | 'professional_profile_saved'
  | 'professional_profile_completed'
  | 'verification_submitted'
  | 'professional_published';

export interface ProOnboardingEvent {
  event: ProOnboardingEventName;
  ts: string;
  track?: ProTrack;
  step?: number;
  device?: 'mobile' | 'desktop';
  affiliation?: CoachAffiliationChoice;
  hasDraft?: boolean;
  disciplinesCount?: number;
  servicesCount?: number;
  errorCode?: string;
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function getBrowserStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function createEmptyClubDraft(ownerUid?: string): ClubOnboardingDraft {
  return {
    track: 'club',
    ownerUid,
    currentStep: 0,
    status: 'brouillon',
    updatedAt: new Date(0).toISOString(),
    name: '',
    city: '',
    structureType: 'salle_sport',
    disciplines: [],
    phone: '',
    address: '',
    mapHint: '',
    managerName: '',
    managerRole: 'Responsable',
    logoUrl: '',
    coverUrl: '',
    galleryNote: '',
    sessionTypes: [],
    indicativeHours: '',
    associatedCoaches: '',
    hasAdminDossierLater: true,
    publicNote: '',
  };
}

export function createEmptyCoachDraft(
  ownerUid?: string,
  defaults?: { fullName?: string | null; photoUrl?: string | null }
): CoachOnboardingDraft {
  return {
    track: 'coach',
    ownerUid,
    currentStep: 0,
    status: 'brouillon',
    updatedAt: new Date(0).toISOString(),
    fullName: (defaults?.fullName || '').trim(),
    photoUrl: (defaults?.photoUrl || '').trim(),
    city: '',
    shortBio: '',
    disciplines: [],
    yearsExperience: '',
    audiences: [],
    certifications: '',
    services: [],
    availableDays: [],
    availableSlots: [],
    indicativeRateDzd: '',
    contactMode: 'message',
    affiliation: 'independant',
    clubIds: [],
    primaryClubName: '',
  };
}

export function createEmptyAdherentDraft(
  ownerUid?: string,
  defaults?: { fullName?: string | null; photoUrl?: string | null }
): AdherentOnboardingDraft {
  return {
    track: 'adherent',
    ownerUid,
    currentStep: 0,
    status: 'brouillon',
    updatedAt: new Date(0).toISOString(),
    fullName: (defaults?.fullName || '').trim(),
    photoUrl: (defaults?.photoUrl || '').trim(),
    city: '',
    disciplines: [],
    level: 'debutant',
    goals: [],
    preferredDays: [],
    preferredSlots: [],
    affiliation: 'libre',
    clubIds: [],
    primaryClubName: '',
    phone: '',
    note: '',
  };
}

function emptyStore(): ProOnboardingStore {
  return { version: 1, lastActiveTrack: null };
}

export function loadProOnboardingStore(storage: StorageLike | null = getBrowserStorage()): ProOnboardingStore {
  if (!storage) return emptyStore();
  try {
    const raw = storage.getItem(PRO_ONBOARDING_STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<ProOnboardingStore>;
    if (!parsed || parsed.version !== 1) return emptyStore();
    const lastActiveTrack =
      parsed.lastActiveTrack === 'adherent' ||
      parsed.lastActiveTrack === 'club' ||
      parsed.lastActiveTrack === 'coach'
        ? parsed.lastActiveTrack
        : null;
    return {
      version: 1,
      lastActiveTrack,
      adherent:
        parsed.adherent && parsed.adherent.track === 'adherent'
          ? { ...createEmptyAdherentDraft(), ...parsed.adherent }
          : undefined,
      club: parsed.club && parsed.club.track === 'club' ? { ...createEmptyClubDraft(), ...parsed.club } : undefined,
      coach: parsed.coach && parsed.coach.track === 'coach' ? { ...createEmptyCoachDraft(), ...parsed.coach } : undefined,
    };
  } catch {
    return emptyStore();
  }
}

function writeStore(store: ProOnboardingStore, storage: StorageLike | null): void {
  if (!storage) return;
  try {
    storage.setItem(PRO_ONBOARDING_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function parseTimestamp(iso?: string): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

/**
 * Saves a Club draft only if it is at least as recent as the stored draft,
 * preventing stale tabs/sessions from overwriting newer progress.
 */
export function saveClubDraft(
  draft: ClubOnboardingDraft,
  storage: StorageLike | null = getBrowserStorage()
): { saved: boolean; store: ProOnboardingStore } {
  const store = loadProOnboardingStore(storage);
  const existingTs = parseTimestamp(store.club?.updatedAt);
  const incomingTs = parseTimestamp(draft.updatedAt);
  if (store.club && existingTs > incomingTs) {
    return { saved: false, store };
  }
  const normalized: ClubOnboardingDraft = {
    ...createEmptyClubDraft(draft.ownerUid),
    ...draft,
    track: 'club',
    // Never allow client draft persistence to self-assign verified status
    status: draft.status === 'en_attente' ? 'en_attente' : 'brouillon',
    updatedAt: incomingTs > 0 ? draft.updatedAt : new Date().toISOString(),
  };
  const next: ProOnboardingStore = {
    ...store,
    lastActiveTrack: 'club',
    club: normalized,
  };
  writeStore(next, storage);
  return { saved: true, store: next };
}

/**
 * Saves a Coach draft only if it is at least as recent as the stored draft,
 * preventing stale tabs/sessions from overwriting newer progress.
 */
export function saveCoachDraft(
  draft: CoachOnboardingDraft,
  storage: StorageLike | null = getBrowserStorage()
): { saved: boolean; store: ProOnboardingStore } {
  const store = loadProOnboardingStore(storage);
  const existingTs = parseTimestamp(store.coach?.updatedAt);
  const incomingTs = parseTimestamp(draft.updatedAt);
  if (store.coach && existingTs > incomingTs) {
    return { saved: false, store };
  }
  const normalized: CoachOnboardingDraft = {
    ...createEmptyCoachDraft(draft.ownerUid),
    ...draft,
    track: 'coach',
    status: draft.status === 'en_attente' ? 'en_attente' : 'brouillon',
    updatedAt: incomingTs > 0 ? draft.updatedAt : new Date().toISOString(),
  };
  const next: ProOnboardingStore = {
    ...store,
    lastActiveTrack: 'coach',
    coach: normalized,
  };
  writeStore(next, storage);
  return { saved: true, store: next };
}

export function saveAdherentDraft(
  draft: AdherentOnboardingDraft,
  storage: StorageLike | null = getBrowserStorage()
): { saved: boolean; store: ProOnboardingStore } {
  const store = loadProOnboardingStore(storage);
  const existingTs = parseTimestamp(store.adherent?.updatedAt);
  const incomingTs = parseTimestamp(draft.updatedAt);
  if (store.adherent && existingTs > incomingTs) {
    return { saved: false, store };
  }
  const normalized: AdherentOnboardingDraft = {
    ...createEmptyAdherentDraft(draft.ownerUid),
    ...draft,
    track: 'adherent',
    status: draft.status === 'en_attente' ? 'en_attente' : 'brouillon',
    updatedAt: incomingTs > 0 ? draft.updatedAt : new Date().toISOString(),
  };
  const next: ProOnboardingStore = {
    ...store,
    lastActiveTrack: 'adherent',
    adherent: normalized,
  };
  writeStore(next, storage);
  return { saved: true, store: next };
}

export function hasMeaningfulAdherentDraft(draft?: AdherentOnboardingDraft): boolean {
  if (!draft) return false;
  return Boolean(
    draft.fullName.trim() ||
      draft.city.trim() ||
      draft.disciplines.length > 0 ||
      draft.goals.length > 0 ||
      draft.photoUrl.trim()
  );
}

export function hasMeaningfulClubDraft(draft?: ClubOnboardingDraft): boolean {
  if (!draft) return false;
  return Boolean(
    draft.name.trim() ||
      draft.city.trim() ||
      draft.disciplines.length > 0 ||
      draft.phone.trim() ||
      draft.address.trim() ||
      draft.logoUrl.trim() ||
      draft.coverUrl.trim()
  );
}

export function hasMeaningfulCoachDraft(draft?: CoachOnboardingDraft): boolean {
  if (!draft) return false;
  return Boolean(
    draft.fullName.trim() ||
      draft.city.trim() ||
      draft.shortBio.trim() ||
      draft.disciplines.length > 0 ||
      draft.services.length > 0 ||
      draft.photoUrl.trim()
  );
}

export function getResumableProTrack(
  store: ProOnboardingStore,
  ownerUid?: string
): { track: ProTrack; label: string; status: ProOnboardingStatus; updatedAt: string } | null {
  const candidates: Array<{ track: ProTrack; label: string; status: ProOnboardingStatus; updatedAt: string }> = [];
  if (
    store.adherent &&
    hasMeaningfulAdherentDraft(store.adherent) &&
    (!store.adherent.ownerUid || !ownerUid || store.adherent.ownerUid === ownerUid)
  ) {
    candidates.push({
      track: 'adherent',
      label: store.adherent.fullName.trim() || 'Mon profil Adhérent',
      status: store.adherent.status,
      updatedAt: store.adherent.updatedAt,
    });
  }
  if (
    store.club &&
    hasMeaningfulClubDraft(store.club) &&
    (!store.club.ownerUid || !ownerUid || store.club.ownerUid === ownerUid)
  ) {
    candidates.push({
      track: 'club',
      label: store.club.name.trim() || 'Mon club',
      status: store.club.status,
      updatedAt: store.club.updatedAt,
    });
  }
  if (
    store.coach &&
    hasMeaningfulCoachDraft(store.coach) &&
    (!store.coach.ownerUid || !ownerUid || store.coach.ownerUid === ownerUid)
  ) {
    candidates.push({
      track: 'coach',
      label: store.coach.fullName.trim() || 'Mon profil Coach',
      status: store.coach.status,
      updatedAt: store.coach.updatedAt,
    });
  }
  if (candidates.length === 0) return null;
  if (store.lastActiveTrack) {
    const preferred = candidates.find((c) => c.track === store.lastActiveTrack);
    if (preferred) return preferred;
  }
  return candidates.sort((a, b) => parseTimestamp(b.updatedAt) - parseTimestamp(a.updatedAt))[0];
}

export function clearProDraft(
  track: ProTrack,
  storage: StorageLike | null = getBrowserStorage()
): ProOnboardingStore {
  const store = loadProOnboardingStore(storage);
  const next: ProOnboardingStore = {
    ...store,
    [track]: undefined,
  };
  if (next.lastActiveTrack === track) {
    next.lastActiveTrack = next.adherent ? 'adherent' : next.club ? 'club' : next.coach ? 'coach' : null;
  }
  writeStore(next, storage);
  return next;
}

export function setPendingProTrackAfterAuth(
  track: ProTrack | null,
  storage: StorageLike | null = getBrowserStorage()
): void {
  if (!storage) return;
  try {
    if (!track) {
      storage.removeItem(PENDING_PRO_TRACK_STORAGE_KEY);
    } else {
      storage.setItem(PENDING_PRO_TRACK_STORAGE_KEY, track);
    }
  } catch {
    // ignore
  }
}

export function readPendingProTrackAfterAuth(
  storage: StorageLike | null = getBrowserStorage()
): ProTrack | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(PENDING_PRO_TRACK_STORAGE_KEY);
    return raw === 'adherent' || raw === 'club' || raw === 'coach' ? raw : null;
  } catch {
    return null;
  }
}

export function consumePendingProTrackAfterAuth(
  storage: StorageLike | null = getBrowserStorage()
): ProTrack | null {
  const value = readPendingProTrackAfterAuth(storage);
  if (value) setPendingProTrackAfterAuth(null, storage);
  return value;
}

export function validateClubOnboardingStep(
  draft: ClubOnboardingDraft,
  stepIndex: number
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (stepIndex === 0) {
    if (draft.name.trim().length < 2) {
      errors.name = 'Indiquez le nom de votre club (2 caractères minimum).';
    }
    if (!draft.city.trim()) {
      errors.city = 'Précisez votre ville pour être trouvé facilement.';
    }
    if (draft.disciplines.length === 0) {
      errors.disciplines = 'Sélectionnez au moins une discipline principale.';
    }
  } else if (stepIndex === 1) {
    if (draft.phone.trim() && draft.phone.replace(/\D/g, '').length < 8) {
      errors.phone = 'Vérifiez le numéro de téléphone (au moins 8 chiffres).';
    }
  } else if (stepIndex === 4) {
    if (draft.name.trim().length < 2) {
      errors.name = 'Le nom du club est requis avant envoi.';
    }
    if (!draft.city.trim()) {
      errors.city = 'La ville est requise avant envoi.';
    }
    if (draft.disciplines.length === 0) {
      errors.disciplines = 'Ajoutez au moins une discipline avant envoi.';
    }
  }
  return errors;
}

export function validateCoachOnboardingStep(
  draft: CoachOnboardingDraft,
  stepIndex: number
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (stepIndex === 0) {
    if (draft.fullName.trim().length < 2) {
      errors.fullName = 'Indiquez votre nom complet (2 caractères minimum).';
    }
    if (!draft.city.trim()) {
      errors.city = 'Précisez votre ville d’exercice.';
    }
  } else if (stepIndex === 1) {
    if (draft.disciplines.length === 0) {
      errors.disciplines = 'Choisissez au moins une spécialité sportive.';
    }
  } else if (stepIndex === 2) {
    if (draft.services.length === 0) {
      errors.services = 'Sélectionnez au moins un format de coaching.';
    }
  } else if (stepIndex === 4) {
    if (draft.fullName.trim().length < 2) {
      errors.fullName = 'Votre nom complet est requis avant envoi.';
    }
    if (!draft.city.trim()) {
      errors.city = 'Votre ville est requise avant envoi.';
    }
    if (draft.disciplines.length === 0) {
      errors.disciplines = 'Ajoutez au moins une discipline avant envoi.';
    }
    if (draft.services.length === 0) {
      errors.services = 'Ajoutez au moins un format de coaching avant envoi.';
    }
    if (draft.affiliation === 'club' && draft.clubIds.length === 0) {
      errors.clubIds = 'Sélectionnez un club ou choisissez « Coach indépendant ».';
    }
  }
  return errors;
}

export interface OnboardingChecklistItem {
  id: string;
  label: string;
  done: boolean;
  optional: boolean;
}

export function getClubOnboardingChecklist(draft: ClubOnboardingDraft): {
  items: OnboardingChecklistItem[];
  percent: number;
  requiredDone: boolean;
} {
  const items: OnboardingChecklistItem[] = [
    {
      id: 'identity',
      label: 'Nom, ville et discipline principale',
      done: draft.name.trim().length >= 2 && Boolean(draft.city.trim()) && draft.disciplines.length > 0,
      optional: false,
    },
    {
      id: 'contact',
      label: 'Téléphone ou adresse de contact',
      done: Boolean(draft.phone.trim() || draft.address.trim()),
      optional: true,
    },
    {
      id: 'visuals',
      label: 'Logo ou photo de couverture',
      done: Boolean(draft.logoUrl.trim() || draft.coverUrl.trim()),
      optional: true,
    },
    {
      id: 'activities',
      label: 'Types de séances et horaires indicatifs',
      done: draft.sessionTypes.length > 0 || Boolean(draft.indicativeHours.trim()),
      optional: true,
    },
    {
      id: 'manager',
      label: 'Nom du responsable',
      done: Boolean(draft.managerName.trim()),
      optional: true,
    },
  ];
  const doneCount = items.filter((item) => item.done).length;
  return {
    items,
    percent: Math.round((doneCount / items.length) * 100),
    requiredDone: items.filter((i) => !i.optional).every((i) => i.done),
  };
}

export function getCoachOnboardingChecklist(draft: CoachOnboardingDraft): {
  items: OnboardingChecklistItem[];
  percent: number;
  requiredDone: boolean;
} {
  const items: OnboardingChecklistItem[] = [
    {
      id: 'identity',
      label: 'Nom complet et ville',
      done: draft.fullName.trim().length >= 2 && Boolean(draft.city.trim()),
      optional: false,
    },
    {
      id: 'specialties',
      label: 'Discipline(s) et spécialités',
      done: draft.disciplines.length > 0,
      optional: false,
    },
    {
      id: 'services',
      label: 'Format(s) de coaching',
      done: draft.services.length > 0,
      optional: false,
    },
    {
      id: 'bio',
      label: 'Présentation courte ou photo',
      done: Boolean(draft.shortBio.trim() || draft.photoUrl.trim()),
      optional: true,
    },
    {
      id: 'availability',
      label: 'Disponibilités ou tarif indicatif',
      done: draft.availableDays.length > 0 || draft.availableSlots.length > 0 || Boolean(draft.indicativeRateDzd.trim()),
      optional: true,
    },
  ];
  const doneCount = items.filter((item) => item.done).length;
  return {
    items,
    percent: Math.round((doneCount / items.length) * 100),
    requiredDone: items.filter((i) => !i.optional).every((i) => i.done),
  };
}

export function buildClubPublicPreview(draft: ClubOnboardingDraft): {
  name: string;
  city: string;
  structureLabel: string;
  disciplines: string[];
  logoUrl: string;
  coverUrl: string;
  sessionTypes: string[];
  indicativeHours: string;
  publicNote: string;
  status: ProOnboardingStatus;
  initials: string;
} {
  const name = draft.name.trim() || 'Nom de votre club';
  const words = name.split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();
  const structureLabel =
    CLUB_STRUCTURE_OPTIONS.find((o) => o.value === draft.structureType)?.label || 'Structure sportive';
  return {
    name,
    city: draft.city.trim() || 'Ville à préciser',
    structureLabel,
    disciplines: draft.disciplines,
    logoUrl: draft.logoUrl.trim(),
    coverUrl: draft.coverUrl.trim(),
    sessionTypes: draft.sessionTypes,
    indicativeHours: draft.indicativeHours.trim(),
    publicNote: draft.publicNote.trim(),
    status: draft.status,
    initials,
  };
}

export function buildCoachPublicPreview(draft: CoachOnboardingDraft): {
  fullName: string;
  city: string;
  photoUrl: string;
  shortBio: string;
  disciplines: string[];
  yearsExperience: string;
  audiences: string[];
  services: CoachServiceFormat[];
  availableDays: string[];
  availableSlots: string[];
  indicativeRateDzd: string;
  affiliationLabel: string;
  status: ProOnboardingStatus;
  initials: string;
} {
  const fullName = draft.fullName.trim() || 'Votre nom complet';
  const words = fullName.split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : fullName.slice(0, 2).toUpperCase();
  const affiliationLabel =
    draft.affiliation === 'independant'
      ? 'Coach indépendant'
      : draft.primaryClubName.trim() || 'Affilié à un club';
  return {
    fullName,
    city: draft.city.trim() || 'Ville à préciser',
    photoUrl: draft.photoUrl.trim(),
    shortBio: draft.shortBio.trim(),
    disciplines: draft.disciplines,
    yearsExperience: draft.yearsExperience.trim(),
    audiences: draft.audiences,
    services: draft.services,
    availableDays: draft.availableDays,
    availableSlots: draft.availableSlots,
    indicativeRateDzd: draft.indicativeRateDzd.trim(),
    affiliationLabel,
    status: draft.status,
    initials,
  };
}

export function buildRoleRequestPayloadFromClubDraft(
  draft: ClubOnboardingDraft,
  fallbackUser?: { displayName?: string | null; email?: string | null }
): RoleRequestPayload {
  const structureLabel =
    CLUB_STRUCTURE_OPTIONS.find((o) => o.value === draft.structureType)?.label || 'Structure sportive';
  const lines = [
    `Structure : ${structureLabel}`,
    draft.address.trim() ? `Adresse : ${draft.address.trim()}` : '',
    draft.managerName.trim()
      ? `Responsable : ${draft.managerName.trim()}${draft.managerRole.trim() ? ` (${draft.managerRole.trim()})` : ''}`
      : '',
    draft.sessionTypes.length > 0 ? `Séances : ${draft.sessionTypes.join(', ')}` : '',
    draft.indicativeHours.trim() ? `Horaires indicatifs : ${draft.indicativeHours.trim()}` : '',
    draft.associatedCoaches.trim() ? `Coachs associés : ${draft.associatedCoaches.trim()}` : '',
    draft.publicNote.trim() ? `Présentation : ${draft.publicNote.trim()}` : '',
    draft.hasAdminDossierLater ? 'Dossier administratif : à compléter ultérieurement.' : '',
  ].filter(Boolean);

  return {
    requestedRole: 'club',
    targetType: 'admin',
    targetName: draft.name.trim(),
    clubName: draft.name.trim(),
    city: draft.city.trim(),
    discipline: draft.disciplines.join(', '),
    message: lines.join('\n'),
    logoUrl: draft.logoUrl.trim() || undefined,
    imageUrl: draft.coverUrl.trim() || undefined,
    applicantName: draft.managerName.trim() || fallbackUser?.displayName || undefined,
    email: fallbackUser?.email || undefined,
    phone: draft.phone.trim() || undefined,
  };
}

export function buildRoleRequestPayloadFromCoachDraft(
  draft: CoachOnboardingDraft,
  fallbackUser?: { displayName?: string | null; email?: string | null }
): RoleRequestPayload {
  const isClub = draft.affiliation === 'club' && draft.clubIds.length > 0;
  const lines = [
    `Affiliation : ${isClub ? draft.primaryClubName.trim() || draft.clubIds.join(', ') : 'Coach indépendant'}`,
    draft.yearsExperience.trim() ? `Expérience : ${draft.yearsExperience.trim()} an(s)` : '',
    draft.audiences.length > 0 ? `Publics : ${draft.audiences.join(', ')}` : '',
    draft.services.length > 0 ? `Formats : ${draft.services.join(', ')}` : '',
    draft.availableDays.length > 0 ? `Jours : ${draft.availableDays.join(', ')}` : '',
    draft.availableSlots.length > 0 ? `Créneaux : ${draft.availableSlots.join(', ')}` : '',
    draft.indicativeRateDzd.trim() ? `Tarif indicatif : ${draft.indicativeRateDzd.trim()} DA` : '',
    draft.certifications.trim() ? `Diplômes / certifications : ${draft.certifications.trim()}` : '',
    draft.shortBio.trim() ? `Présentation : ${draft.shortBio.trim()}` : '',
  ].filter(Boolean);

  return {
    requestedRole: 'coach',
    targetType: isClub ? 'club' : 'admin',
    targetId: isClub ? draft.clubIds[0] : undefined,
    targetName: isClub ? draft.primaryClubName.trim() || undefined : 'PulseClub (Coach indépendant)',
    clubId: isClub ? draft.clubIds[0] : undefined,
    clubName: isClub ? draft.primaryClubName.trim() || undefined : undefined,
    city: draft.city.trim(),
    discipline: draft.disciplines.join(', '),
    message: lines.join('\n'),
    logoUrl: draft.photoUrl.trim() || undefined,
    applicantName: draft.fullName.trim() || fallbackUser?.displayName || undefined,
    email: fallbackUser?.email || undefined,
  };
}

export function validateAdherentOnboardingStep(
  draft: AdherentOnboardingDraft,
  stepIndex: number
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (stepIndex === 0) {
    if (draft.fullName.trim().length < 2) {
      errors.fullName = 'Indiquez votre nom complet (2 caractères minimum).';
    }
    if (!draft.city.trim()) {
      errors.city = 'Précisez votre ville pour trouver des clubs proches.';
    }
  } else if (stepIndex === 1) {
    if (draft.disciplines.length === 0) {
      errors.disciplines = 'Sélectionnez au moins une discipline qui vous intéresse.';
    }
  } else if (stepIndex === 2) {
    if (draft.phone.trim() && draft.phone.replace(/\D/g, '').length < 8) {
      errors.phone = 'Vérifiez le numéro de téléphone (au moins 8 chiffres).';
    }
    if (draft.affiliation === 'club' && draft.clubIds.length === 0) {
      errors.clubIds = 'Choisissez un club ou sélectionnez « Explorer librement ».';
    }
  } else if (stepIndex === 3) {
    if (draft.fullName.trim().length < 2) {
      errors.fullName = 'Votre nom complet est requis avant envoi.';
    }
    if (!draft.city.trim()) {
      errors.city = 'Votre ville est requise avant envoi.';
    }
    if (draft.disciplines.length === 0) {
      errors.disciplines = 'Sélectionnez au moins une discipline avant envoi.';
    }
    if (draft.affiliation === 'club' && draft.clubIds.length === 0) {
      errors.clubIds = 'Choisissez un club ou sélectionnez « Explorer librement ».';
    }
  }
  return errors;
}

export function getAdherentOnboardingChecklist(draft: AdherentOnboardingDraft): {
  items: OnboardingChecklistItem[];
  percent: number;
  requiredDone: boolean;
} {
  const items: OnboardingChecklistItem[] = [
    {
      id: 'identity',
      label: 'Nom complet et ville',
      done: draft.fullName.trim().length >= 2 && Boolean(draft.city.trim()),
      optional: false,
    },
    {
      id: 'disciplines',
      label: 'Discipline(s) souhaitée(s)',
      done: draft.disciplines.length > 0,
      optional: false,
    },
    {
      id: 'goals',
      label: 'Objectifs sportifs',
      done: draft.goals.length > 0,
      optional: true,
    },
    {
      id: 'photo',
      label: 'Photo de profil',
      done: Boolean(draft.photoUrl.trim()),
      optional: true,
    },
    {
      id: 'preferences',
      label: 'Club ou créneaux préférés',
      done: draft.clubIds.length > 0 || draft.preferredDays.length > 0 || draft.preferredSlots.length > 0,
      optional: true,
    },
  ];
  const doneCount = items.filter((item) => item.done).length;
  return {
    items,
    percent: Math.round((doneCount / items.length) * 100),
    requiredDone: items.filter((i) => !i.optional).every((i) => i.done),
  };
}

export function buildAdherentPublicPreview(draft: AdherentOnboardingDraft): {
  fullName: string;
  city: string;
  photoUrl: string;
  disciplines: string[];
  levelLabel: string;
  goals: string[];
  preferredDays: string[];
  preferredSlots: string[];
  affiliationLabel: string;
  status: ProOnboardingStatus;
  initials: string;
} {
  const fullName = draft.fullName.trim() || 'Votre nom complet';
  const words = fullName.split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : fullName.slice(0, 2).toUpperCase();
  const levelLabel =
    ADHERENT_LEVEL_OPTIONS.find((o) => o.value === draft.level)?.label || 'Débutant';
  const affiliationLabel =
    draft.affiliation === 'club' && draft.primaryClubName.trim()
      ? draft.primaryClubName.trim()
      : 'Membre libre du réseau';
  return {
    fullName,
    city: draft.city.trim() || 'Ville à préciser',
    photoUrl: draft.photoUrl.trim(),
    disciplines: draft.disciplines,
    levelLabel,
    goals: draft.goals,
    preferredDays: draft.preferredDays,
    preferredSlots: draft.preferredSlots,
    affiliationLabel,
    status: draft.status,
    initials,
  };
}

export function buildRoleRequestPayloadFromAdherentDraft(
  draft: AdherentOnboardingDraft,
  fallbackUser?: { displayName?: string | null; email?: string | null }
): RoleRequestPayload {
  const isClub = draft.affiliation === 'club' && draft.clubIds.length > 0;
  const levelLabel =
    ADHERENT_LEVEL_OPTIONS.find((o) => o.value === draft.level)?.label || 'Débutant';
  const lines = [
    `Niveau : ${levelLabel}`,
    draft.goals.length > 0 ? `Objectifs : ${draft.goals.join(', ')}` : '',
    draft.preferredDays.length > 0 ? `Jours souhaités : ${draft.preferredDays.join(', ')}` : '',
    draft.preferredSlots.length > 0 ? `Créneaux souhaités : ${draft.preferredSlots.join(', ')}` : '',
    isClub ? `Club demandé : ${draft.primaryClubName.trim() || draft.clubIds[0]}` : 'Inscription libre (sans club précis)',
    draft.note.trim() ? `Message : ${draft.note.trim()}` : '',
  ].filter(Boolean);

  return {
    requestedRole: 'client',
    targetType: isClub ? 'club' : 'admin',
    targetId: isClub ? draft.clubIds[0] : undefined,
    targetName: isClub ? draft.primaryClubName.trim() || undefined : 'PulseClub (Adhérent)',
    clubId: isClub ? draft.clubIds[0] : undefined,
    clubName: isClub ? draft.primaryClubName.trim() || undefined : undefined,
    city: draft.city.trim(),
    discipline: draft.disciplines.join(', '),
    message: lines.join('\n'),
    logoUrl: draft.photoUrl.trim() || undefined,
    applicantName: draft.fullName.trim() || fallbackUser?.displayName || undefined,
    email: fallbackUser?.email || undefined,
    phone: draft.phone.trim() || undefined,
  };
}

/**
 * Strips any unexpected/sensitive field so onboarding analytics never store
 * PII, passwords, documents, emails, phones, or exact GPS coordinates.
 */
export function sanitizeAnalyticsMeta(raw?: Record<string, unknown>): Omit<ProOnboardingEvent, 'event' | 'ts'> {
  if (!raw) return {};
  const clean: Omit<ProOnboardingEvent, 'event' | 'ts'> = {};
  if (raw.track === 'adherent' || raw.track === 'club' || raw.track === 'coach') clean.track = raw.track;
  if (typeof raw.step === 'number' && Number.isFinite(raw.step)) clean.step = raw.step;
  if (raw.device === 'mobile' || raw.device === 'desktop') clean.device = raw.device;
  if (raw.affiliation === 'independant' || raw.affiliation === 'club') clean.affiliation = raw.affiliation;
  if (typeof raw.hasDraft === 'boolean') clean.hasDraft = raw.hasDraft;
  if (typeof raw.disciplinesCount === 'number' && Number.isFinite(raw.disciplinesCount)) {
    clean.disciplinesCount = Math.max(0, Math.round(raw.disciplinesCount));
  }
  if (typeof raw.servicesCount === 'number' && Number.isFinite(raw.servicesCount)) {
    clean.servicesCount = Math.max(0, Math.round(raw.servicesCount));
  }
  if (typeof raw.errorCode === 'string' && /^[a-zA-Z0-9_-]{1,40}$/.test(raw.errorCode)) {
    clean.errorCode = raw.errorCode;
  }
  return clean;
}

export function trackProOnboardingEvent(
  event: ProOnboardingEventName,
  meta?: Record<string, unknown>,
  storage: StorageLike | null = getBrowserStorage()
): ProOnboardingEvent {
  const autoDevice: 'mobile' | 'desktop' | undefined =
    typeof window !== 'undefined' && typeof window.innerWidth === 'number'
      ? window.innerWidth < 768
        ? 'mobile'
        : 'desktop'
      : undefined;
  const entry: ProOnboardingEvent = {
    event,
    ts: new Date().toISOString(),
    device: autoDevice,
    ...sanitizeAnalyticsMeta(meta),
  };
  if (storage && hasAnalyticsConsent(storage)) {
    try {
      const existingRaw = storage.getItem(PRO_ANALYTICS_STORAGE_KEY);
      const parsed = existingRaw ? (JSON.parse(existingRaw) as ProOnboardingEvent[]) : [];
      const next = [...(Array.isArray(parsed) ? parsed : []).slice(-49), entry];
      storage.setItem(PRO_ANALYTICS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  return entry;
}

export function getProAnalyticsLog(storage: StorageLike | null = getBrowserStorage()): ProOnboardingEvent[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(PRO_ANALYTICS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
