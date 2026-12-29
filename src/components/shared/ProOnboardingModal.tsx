import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, Dumbbell, Users } from 'lucide-react';
import type { AppRole, PulseClubDatabase } from '../../types/pulseclub';
import { useDisciplineCatalog } from '../../hooks/useDisciplineCatalog';
import {
  clearProOnboardingDraft,
  loadProOnboardingStore,
  saveProOnboardingDraft,
  type ProTrack,
} from '../../utils/proOnboarding';
import {
  formatDisciplinesSummary,
  mergeUniqueDisciplineLabels,
} from '../../utils/disciplineSuggestions';
import { Modal } from './UiPrimitives';
import { DisciplineAutocompleteMulti } from './DisciplineAutocompleteMulti';
import { MediaImagePicker } from './MediaImagePicker';
import type { RoleRequestPayload } from './RoleAssistantModal';

export interface ProOnboardingModalProps {
  open: boolean;
  initialTrack: ProTrack | null;
  onClose: () => void;
  db: PulseClubDatabase;
  user: User | null;
  onRequireAuthForTrack?: (track: ProTrack) => void;
  onSubmitRoleRequest: (payload: RoleRequestPayload) => void;
  onOpenAdminDossier?: () => void;
  onDraftChange?: () => void;
  onToast?: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const TRACK_META: Record<
  ProTrack,
  { role: Exclude<AppRole, 'admin' | 'visiteur' | 'extra'>; title: string; subtitle: string; icon: React.ComponentType<{ className?: string }> }
> = {
  adherent: {
    role: 'client',
    title: 'Parcours Adhérent',
    subtitle: 'Rejoignez un club ou un coach et indiquez vos disciplines favorites.',
    icon: Users,
  },
  coach: {
    role: 'coach',
    title: 'Parcours Coach',
    subtitle: 'Présentez vos spécialités en indépendant ou auprès d’un club du réseau.',
    icon: Dumbbell,
  },
  club: {
    role: 'club',
    title: 'Parcours Club',
    subtitle: 'Créez la fiche de votre établissement pour validation par l’administrateur.',
    icon: Building2,
  },
};

export function ProOnboardingModal({
  open,
  initialTrack,
  onClose,
  db,
  user,
  onRequireAuthForTrack,
  onSubmitRoleRequest,
  onOpenAdminDossier,
  onDraftChange,
  onToast,
}: ProOnboardingModalProps) {
  const catalog = useDisciplineCatalog();
  const [track, setTrack] = useState<ProTrack | null>(initialTrack);
  const [applicantName, setApplicantName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [clubName, setClubName] = useState('');
  const [city, setCity] = useState('');
  const [disciplines, setDisciplines] = useState<string[]>([]);
  const [logoUrl, setLogoUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!open) return;
    setTrack(initialTrack);
    const store = loadProOnboardingStore();
    const draft = initialTrack ? store.drafts[initialTrack] : undefined;
    setApplicantName(draft?.applicantName || user?.displayName || '');
    setEmail(draft?.email || user?.email || '');
    setPhone(draft?.phone || '');
    setClubName(draft?.clubName || '');
    setCity(draft?.city || '');
    setDisciplines(draft?.disciplines || []);
    setMessage(draft?.message || '');
    setLogoUrl('');
    setCoverUrl('');
  }, [open, initialTrack, user?.displayName, user?.email]);

  const extraDisciplines = useMemo(
    () =>
      mergeUniqueDisciplineLabels(
        db.settings.customDisciplines,
        db.clubs.flatMap((c) => c.disciplines || []),
        (db.coaches || []).flatMap((co) => co.specialties || [])
      ),
    [db.settings.customDisciplines, db.clubs, db.coaches]
  );

  const persistDraft = (targetTrack: ProTrack) => {
    saveProOnboardingDraft({
      track: targetTrack,
      userId: user?.uid,
      clubName,
      city,
      applicantName,
      email,
      phone,
      disciplines,
      message,
    });
    onDraftChange?.();
  };

  const handleClose = () => {
    if (track) persistDraft(track);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!track) return;
    if (!user && onRequireAuthForTrack) {
      persistDraft(track);
      onRequireAuthForTrack(track);
      return;
    }
    const meta = TRACK_META[track];
    onSubmitRoleRequest({
      requestedRole: meta.role,
      targetType: 'admin',
      clubName: track === 'club' ? clubName.trim() || undefined : undefined,
      city: track === 'club' ? city.trim() || undefined : undefined,
      discipline: formatDisciplinesSummary(disciplines),
      disciplines: disciplines.length > 0 ? disciplines : undefined,
      logoUrl: track === 'club' ? logoUrl || undefined : undefined,
      imageUrl: track === 'club' ? coverUrl || undefined : undefined,
      applicantName: applicantName.trim() || user?.displayName || 'Utilisateur PulseClub',
      email: email.trim() || user?.email || '',
      phone: phone.trim() || undefined,
      message: message.trim() || undefined,
    });
    clearProOnboardingDraft(track);
    onDraftChange?.();
    onToast?.('Votre demande a bien été transmise.', 'success');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={track ? TRACK_META[track].title : 'Démarrer sur PulseClub'}
      subtitle={
        track
          ? TRACK_META[track].subtitle
          : 'Choisissez le profil correspondant à votre activité sportive.'
      }
      maxWidth="max-w-2xl"
    >
      {!track ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(['adherent', 'coach', 'club'] as const).map((key) => {
            const meta = TRACK_META[key];
            const Icon = meta.icon;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTrack(key)}
                className="flex flex-col gap-3 rounded-2xl border border-petrol-200 bg-white p-4 text-left transition hover:border-apricot-400 cursor-pointer dark:border-white/15 dark:bg-white/5"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-petrol-900 text-apricot-400">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-sm font-extrabold text-petrol-950 dark:text-white">
                    {meta.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {meta.subtitle}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-petrol-800 dark:text-apricot-300">
                  Choisir <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <button
            type="button"
            onClick={() => setTrack(null)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-petrol-700 hover:text-petrol-950 dark:text-apricot-300 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Changer de parcours
          </button>

          {track === 'club' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="field-label" htmlFor="pro-club-name">Nom du club</label>
                  <input
                    id="pro-club-name"
                    type="text"
                    required
                    value={clubName}
                    onChange={(e) => setClubName(e.target.value)}
                    placeholder="Ex : Atlas Gym Oran"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="pro-club-city">Ville</label>
                  <input
                    id="pro-club-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ex : Oran, Alger…"
                    className="field-input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <MediaImagePicker
                  label="Logo du club (optionnel)"
                  value={logoUrl}
                  onChange={setLogoUrl}
                  folder="clubs"
                  ownerId={clubName || user?.uid || 'pro-club-logo'}
                  shape="circle"
                  compact
                  uploadLabel="Logo"
                />
                <MediaImagePicker
                  label="Couverture (optionnel)"
                  value={coverUrl}
                  onChange={setCoverUrl}
                  folder="clubs"
                  ownerId={clubName || user?.uid || 'pro-club-cover'}
                  shape="landscape"
                  compact
                  uploadLabel="Photo"
                />
              </div>
            </div>
          )}

          <DisciplineAutocompleteMulti
            id="pro-onboarding-disciplines"
            label="Discipline concernée (optionnel)"
            helperText="Recherchez une discipline existante (autocomplétion) ou créez la vôtre."
            placeholder="Ex : Padel, Escalade, CrossFit…"
            values={disciplines}
            onChange={setDisciplines}
            catalog={catalog}
            extraOptions={extraDisciplines}
            maxSelections={12}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="field-label" htmlFor="pro-applicant-name">Nom complet</label>
              <input
                id="pro-applicant-name"
                type="text"
                required
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                placeholder="Votre nom"
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="pro-applicant-email">E-mail</label>
              <input
                id="pro-applicant-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.dz"
                className="field-input"
              />
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="pro-applicant-phone">Téléphone (optionnel)</label>
            <input
              id="pro-applicant-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+213 550 00 00 00"
              className="field-input"
            />
          </div>

          <div>
            <label className="field-label" htmlFor="pro-message">Présentation (optionnel)</label>
            <textarea
              id="pro-message"
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Décrivez vos objectifs, spécialités ou votre établissement…"
              className="field-input"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {onOpenAdminDossier ? (
              <button
                type="button"
                onClick={() => {
                  persistDraft(track);
                  onClose();
                  onOpenAdminDossier();
                }}
                className="text-xs font-bold text-petrol-700 underline hover:text-apricot-700 dark:text-apricot-300 cursor-pointer"
              >
                Ouvrir l’assistant complet
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="min-h-[40px] rounded-full border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer dark:border-white/15 dark:bg-transparent dark:text-slate-200"
              >
                Plus tard
              </button>
              <button
                type="submit"
                className="btn-amber inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-apricot-500 px-5 text-xs font-bold text-petrol-950 hover:bg-apricot-400 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{user ? 'Envoyer la demande' : 'Continuer & se connecter'}</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
}
