import { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Cloud,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  RefreshCw,
  Save,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import type { AppRole, PulseClubDatabase } from '../../types/pulseclub';
import { useFirebase } from '../../contexts/FirebaseContext';
import { isQuotaExceededError } from '../../lib/firebase';
import {
  fetchMyUserProfile,
  saveMyUserProfile,
  seedAllDatabasesOnce,
} from '../../lib/firestoreSync';
import { ROLE_LABELS } from '../../utils/roleAccess';
import { MediaImagePicker } from './MediaImagePicker';
import { Modal } from './UiPrimitives';
import { trackProOnboardingEvent, type ProTrack } from '../../utils/proOnboarding';
import {
  checkClientRateLimit,
  isHoneypotTriggered,
  resetClientRateLimit,
} from '../../utils/abuseGuard';

type AuthTab = 'signin' | 'signup' | 'forgot';

export interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  currentRole: AppRole;
  db: PulseClubDatabase;
  onOpenProfileView: () => void;
  onOpenRoleAssistant?: () => void;
  onOpenProOnboarding?: () => void;
  pendingProTrack?: ProTrack | null;
  onCancelProTrack?: () => void;
  onToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

export function AuthModal({
  open,
  onClose,
  currentRole,
  db,
  onOpenProfileView,
  onOpenRoleAssistant,
  onOpenProOnboarding,
  pendingProTrack = null,
  onCancelProTrack,
  onToast,
}: AuthModalProps) {
  const {
    user,
    isAdmin,
    signingIn,
    authError,
    clearAuthError,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    resendVerificationEmail,
    refreshAuthUser,
    updateAuthProfile,
    signOutUser,
  } = useFirebase();

  const [tab, setTab] = useState<AuthTab>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [websiteTrap, setWebsiteTrap] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [resetSent, setResetSent] = useState(false);
  const [seedingAll, setSeedingAll] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState(false);
  const [photoDraft, setPhotoDraft] = useState('');
  const [photoUploading, setPhotoUploading] = useState(false);
  const [savingPhoto, setSavingPhoto] = useState(false);

  useEffect(() => {
    if (open) {
      setLocalError(null);
      setFieldErrors({});
      setResetSent(false);
      setEditingPhoto(false);
      setPhotoDraft(user?.photoURL || '');
      if (pendingProTrack && !user) {
        setTab('signup');
      }
      clearAuthError();
    }
  }, [open, user?.photoURL, clearAuthError, pendingProTrack, user]);

  const switchTab = (next: AuthTab) => {
    setTab(next);
    setLocalError(null);
    setFieldErrors({});
    setResetSent(false);
    clearAuthError();
  };

  const displayError = localError || authError;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (isHoneypotTriggered(websiteTrap)) {
      setLocalError('Soumission bloquée par la protection anti-robot.');
      return;
    }
    const nextErrors: typeof fieldErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Veuillez saisir votre adresse e-mail.';
    } else if (email.trim().length > 200 || !emailRegex.test(email.trim())) {
      nextErrors.email = 'Veuillez saisir une adresse e-mail valide.';
    }
    if (!password) {
      nextErrors.password = 'Veuillez saisir votre mot de passe.';
    } else if (password.length > 128) {
      nextErrors.password = 'Mot de passe trop long (max. 128 caractères).';
    }
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setLocalError('Veuillez corriger les champs indiqués ci-dessous.');
      return;
    }
    const rl = checkClientRateLimit('auth-signin', 5, 60_000);
    if (!rl.allowed) {
      setLocalError(`Trop de tentatives. Réessayez dans ${rl.retryAfterSec} seconde(s).`);
      return;
    }
    const signed = await signInWithEmail(email.trim(), password, 'visiteur');
    if (signed) {
      resetClientRateLimit('auth-signin');
      onClose();
      onToast(`Connecté en tant que ${signed.displayName || signed.email}.`, 'success');
      setPassword('');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (isHoneypotTriggered(websiteTrap)) {
      setLocalError('Soumission bloquée par la protection anti-robot.');
      return;
    }
    const nextErrors: typeof fieldErrors = {};
    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      nextErrors.fullName = 'Veuillez indiquer votre nom complet (minimum 2 caractères).';
    } else if (trimmedName.length > 120) {
      nextErrors.fullName = 'Le nom complet ne peut pas dépasser 120 caractères.';
    }
    if (!email.trim()) {
      nextErrors.email = 'Veuillez saisir votre adresse e-mail.';
    } else if (email.trim().length > 200 || !emailRegex.test(email.trim())) {
      nextErrors.email = 'Veuillez indiquer une adresse e-mail valide.';
    }
    if (password.length < 8) {
      nextErrors.password = 'Le mot de passe doit contenir au moins 8 caractères.';
    } else if (password.length > 128) {
      nextErrors.password = 'Le mot de passe ne peut pas dépasser 128 caractères.';
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Veuillez confirmer votre mot de passe.';
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Les deux mots de passe ne correspondent pas.';
    }
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setLocalError('Veuillez corriger les champs indiqués ci-dessous.');
      return;
    }
    const rl = checkClientRateLimit('auth-signup', 4, 60_000);
    if (!rl.allowed) {
      setLocalError(`Trop de tentatives d’inscription. Réessayez dans ${rl.retryAfterSec} seconde(s).`);
      return;
    }
    const created = await signUpWithEmail(trimmedName, email.trim(), password, 'visiteur');
    if (created) {
      resetClientRateLimit('auth-signup');
      if (pendingProTrack) {
        trackProOnboardingEvent('account_created', { track: pendingProTrack });
        onToast(
          pendingProTrack === 'adherent'
            ? 'Compte créé ! Reprise de votre profil Adhérent…'
            : pendingProTrack === 'club'
            ? 'Compte créé ! Reprise de l’inscription de votre club…'
            : 'Compte créé ! Reprise de votre profil Coach…',
          'success'
        );
      } else {
        onToast(
          'Compte créé ! Vérifiez votre e-mail puis configurez votre espace si besoin.',
          'success'
        );
      }
      onClose();
      setPassword('');
      setConfirmPassword('');
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (isHoneypotTriggered(websiteTrap)) {
      setLocalError('Soumission bloquée par la protection anti-robot.');
      return;
    }
    const nextErrors: typeof fieldErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Veuillez indiquer votre adresse e-mail pour recevoir le lien.';
    } else if (email.trim().length > 200 || !emailRegex.test(email.trim())) {
      nextErrors.email = 'Veuillez saisir une adresse e-mail valide.';
    }
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setLocalError(nextErrors.email || 'Veuillez indiquer une adresse e-mail valide.');
      return;
    }
    const rl = checkClientRateLimit('auth-forgot', 3, 120_000);
    if (!rl.allowed) {
      setLocalError(`Trop de demandes. Réessayez dans ${rl.retryAfterSec} seconde(s).`);
      return;
    }
    const ok = await sendPasswordReset(email.trim());
    if (ok) {
      setResetSent(true);
      onToast('E-mail de réinitialisation envoyé.', 'success');
    }
  };

  const handleSeedAllDatabases = async () => {
    if (!user || !isAdmin) return;
    setSeedingAll(true);
    try {
      const summary = await seedAllDatabasesOnce(user, {
        clubs: db.clubs,
        coaches: db.coaches || [],
        members: db.members,
        events: db.events,
        tournaments: db.tournaments || [],
        holidays: db.holidays || [],
        payments: db.payments,
      });
      const total =
        summary.clubs +
        summary.coaches +
        summary.members +
        summary.schedule_events +
        summary.tournaments +
        summary.holidays +
        summary.payments +
        summary.role_profiles +
        summary.catalog_items;
      onToast(
        total > 0
          ? `${total} document(s) créé(s) (clubs: ${summary.clubs}, catalogue: ${summary.catalog_items}, profils: ${summary.role_profiles}, coachs: ${summary.coaches}, adhérents: ${summary.members}, séances: ${summary.schedule_events}, tournois: ${summary.tournaments}, fériés: ${summary.holidays}, paiements: ${summary.payments}).`
          : 'Toutes les collections Cloud sont déjà initialisées.',
        'success'
      );
    } catch (err) {
      onToast(
        isQuotaExceededError(err)
          ? 'Quota Cloud dépassé pour aujourd’hui.'
          : 'Impossible d’initialiser toutes les collections Cloud pour le moment.',
        'error'
      );
    } finally {
      setSeedingAll(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={user ? 'Mon compte Cloud' : 'Authentification PulseClub'}
      subtitle={
        user
          ? 'Session Cloud, vérifications et synchronisation'
          : 'Connexion, inscription ou compte Google'
      }
      maxWidth="max-w-md"
    >
      {user ? (
        <div className="space-y-4">
          <div className="rounded-2xl bg-petrol-50/80 p-3.5 space-y-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setPhotoDraft(user.photoURL || '');
                  setEditingPhoto((v) => !v);
                }}
                title="Modifier la photo de profil"
                aria-label="Modifier la photo de profil"
                className="group relative shrink-0 rounded-full cursor-pointer"
              >
                {user.photoURL ? (
                  <img
                    referrerPolicy="no-referrer"
                    src={user.photoURL}
                    alt=""
                    className="h-12 w-12 rounded-full object-cover ring-2 ring-apricot-400"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-petrol-800 text-apricot-400 font-bold text-lg">
                    {(user.displayName || user.email || 'U')[0].toUpperCase()}
                  </div>
                )}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-apricot-500 text-petrol-950 ring-2 ring-white transition-transform group-hover:scale-110"
                >
                  <Camera className="h-3 w-3" />
                </span>
              </button>
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-bold text-petrol-900 truncate">
                  {user.displayName || 'Utilisateur PulseClub'}
                </p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      isAdmin
                        ? 'bg-apricot-100 text-petrol-900'
                        : 'bg-petrol-100 text-petrol-800'
                    }`}
                  >
                    <ShieldCheck className="h-3 w-3" />
                    {isAdmin ? ROLE_LABELS.admin : ROLE_LABELS[currentRole]}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      user.emailVerified
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {user.emailVerified ? 'E-mail vérifié' : 'E-mail non vérifié'}
                  </span>
                </div>
              </div>
            </div>

            {editingPhoto && (
              <div className="pt-2 border-t border-petrol-200/60 space-y-2.5">
                <MediaImagePicker
                  label="Photo de profil"
                  helperText="Importez une image ou saisissez une URL https://…"
                  value={photoDraft}
                  onChange={setPhotoDraft}
                  folder="avatars"
                  ownerId={user.uid}
                  shape="circle"
                  compact
                  uploadLabel="Importer"
                  showUrlInput
                  onUploadingChange={setPhotoUploading}
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPhoto(false);
                      setPhotoDraft(user.photoURL || '');
                    }}
                    className="rounded-full border border-petrol-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    disabled={savingPhoto || photoUploading}
                    onClick={async () => {
                      if (!user) return;
                      setSavingPhoto(true);
                      try {
                        await updateAuthProfile(
                          user.displayName || user.email?.split('@')[0] || 'Membre',
                          photoDraft
                        );
                        if (user.emailVerified) {
                          const existing = await fetchMyUserProfile(user);
                          if (existing) {
                            await saveMyUserProfile(user, { ...existing, photoURL: photoDraft });
                          }
                        }
                        setEditingPhoto(false);
                        onToast('Photo de profil mise à jour.', 'success');
                      } catch (err) {
                        onToast(
                          isQuotaExceededError(err)
                            ? 'Quota Cloud dépassé pour aujourd’hui.'
                            : err instanceof Error
                            ? err.message
                            : 'Impossible de mettre à jour la photo.',
                          'error'
                        );
                      } finally {
                        setSavingPhoto(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-petrol-800 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-petrol-700 disabled:opacity-60 cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{savingPhoto ? 'Enregistrement…' : 'Enregistrer'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {!user.emailVerified && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 space-y-2.5">
              <p className="font-medium leading-relaxed">
                Confirmez votre adresse e-mail via le lien reçu pour activer l’enregistrement Cloud (sécurité requise).
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={async () => {
                    const ok = await resendVerificationEmail();
                    if (ok) onToast('Nouvel e-mail de vérification envoyé.', 'success');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-amber-700 cursor-pointer disabled:opacity-60"
                >
                  <Mail className="h-3 w-3" />
                  Renvoyer le lien
                </button>
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={async () => {
                    const fresh = await refreshAuthUser('visiteur');
                    if (fresh?.emailVerified) {
                      onToast('E-mail confirmé ! Synchronisation Cloud activée.', 'success');
                    } else {
                      onToast('Adresse non encore vérifiée. Ouvrez le lien reçu dans votre boîte mail.', 'info');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-white px-3 py-1.5 text-[11px] font-bold text-amber-900 hover:bg-amber-100 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className="h-3 w-3" />
                  J’ai vérifié, actualiser
                </button>
              </div>
            </div>
          )}

          {displayError && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {displayError}
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenProfileView();
            }}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-petrol-800 px-5 text-sm font-bold text-white hover:bg-petrol-700 cursor-pointer"
          >
            <UserCheck className="h-4 w-4 text-apricot-400" />
            <span>Ouvrir mon Profil &amp; Rôles (CRUD)</span>
          </button>

          {!isAdmin && onOpenProOnboarding && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenProOnboarding();
              }}
              className="btn-amber w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-apricot-500 px-5 text-sm font-bold text-petrol-950 hover:bg-apricot-400 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Créer mon profil (Adhérent / Coach / Club)</span>
            </button>
          )}

          {!isAdmin && onOpenRoleAssistant && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenRoleAssistant();
              }}
              className={`w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full px-5 text-sm font-bold cursor-pointer ${
                onOpenProOnboarding
                  ? 'border border-petrol-200 bg-white text-petrol-900 hover:bg-petrol-50'
                  : 'btn-amber bg-apricot-500 text-petrol-950 hover:bg-apricot-400'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Gérer mes accès &amp; demandes</span>
            </button>
          )}

          {isAdmin && (
            <button
              type="button"
              disabled={seedingAll}
              onClick={handleSeedAllDatabases}
              className="btn-amber w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-apricot-500 px-5 text-sm font-bold text-petrol-950 hover:bg-apricot-400 disabled:opacity-60 cursor-pointer"
            >
              <Database className="h-4 w-4" />
              <span>
                {seedingAll
                  ? 'Initialisation des bases…'
                  : 'Initialiser toutes les collections Cloud'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={async () => {
              await signOutUser();
              onClose();
              onToast('Déconnecté du compte Cloud.', 'info');
            }}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-5 text-sm font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Se déconnecter</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingProTrack && (
            <div className="rounded-2xl border border-apricot-300 bg-apricot-50 px-3.5 py-3 text-xs text-petrol-950 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold">
                  {pendingProTrack === 'adherent'
                    ? 'Parcours : Créer mon profil Adhérent'
                    : pendingProTrack === 'club'
                    ? 'Parcours : Inscrire mon club'
                    : 'Parcours : Créer mon profil Coach'}
                </span>
                {onCancelProTrack && (
                  <button
                    type="button"
                    onClick={onCancelProTrack}
                    className="text-[11px] font-bold underline opacity-80 hover:opacity-100 cursor-pointer"
                  >
                    Annuler
                  </button>
                )}
              </div>
              <p className="text-[11px] leading-relaxed opacity-90">
                Connectez-vous ou créez votre compte : vous démarrerez (ou reprendrez) automatiquement votre parcours{' '}
                {pendingProTrack === 'adherent' ? 'Adhérent' : pendingProTrack === 'club' ? 'Club' : 'Coach'}, puis votre demande sera envoyée aux personnes concernées sans mélanger vos rôles.
              </p>
            </div>
          )}

          {/* Tabs */}
          <div role="tablist" aria-label="Mode d'authentification" className="grid grid-cols-3 gap-1 rounded-2xl border border-petrol-900/8 bg-petrol-50 p-1">
            {(
              [
                { id: 'signin', label: 'Connexion' },
                { id: 'signup', label: 'Inscription' },
                { id: 'forgot', label: 'Oublié ?' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => switchTab(item.id)}
                className={`min-h-[42px] rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  tab === item.id
                    ? 'bg-petrol-800 text-white shadow-sm'
                    : 'text-petrol-800 hover:bg-white/80'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {displayError && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
            >
              {displayError}
            </p>
          )}

          {tab === 'signin' && (
            <form onSubmit={handleSignIn} noValidate className="space-y-3">
              <input
                type="text"
                name="company_website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={websiteTrap}
                onChange={(e) => setWebsiteTrap(e.target.value)}
                className="sr-only"
              />
              <div>
                <label className="field-label" htmlFor="auth-signin-email">
                  Adresse e-mail
                </label>
                <input
                  id="auth-signin-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={200}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'auth-signin-email-error' : undefined}
                  className={`field-input ${fieldErrors.email ? 'border-rose-500 focus:border-rose-500' : ''}`}
                  placeholder="vous@exemple.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                />
                {fieldErrors.email && (
                  <p id="auth-signin-email-error" role="alert" className="mt-1 text-xs font-medium text-rose-700">
                    {fieldErrors.email}
                  </p>
                )}
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="field-label mb-0" htmlFor="auth-signin-password">
                    Mot de passe
                  </label>
                  <button
                    type="button"
                    onClick={() => switchTab('forgot')}
                    className="text-xs font-semibold text-petrol-700 hover:text-petrol-900 hover:underline cursor-pointer"
                  >
                    Mot de passe oublié ?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="auth-signin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    maxLength={128}
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={fieldErrors.password ? 'auth-signin-password-error' : undefined}
                    className={`field-input pe-11 ${fieldErrors.password ? 'border-rose-500 focus:border-rose-500' : ''}`}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Masquer' : 'Afficher'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute end-1 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-xl text-petrol-800/70 hover:bg-petrol-50 hover:text-petrol-950 transition cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p id="auth-signin-password-error" role="alert" className="mt-1 text-xs font-medium text-rose-700">
                    {fieldErrors.password}
                  </p>
                )}
              </div>
              <button
                type="submit"
                data-keep-label="true"
                disabled={signingIn}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-petrol-800 px-5 text-sm font-bold text-white hover:bg-petrol-700 disabled:opacity-60 cursor-pointer"
              >
                <LogIn className="h-4 w-4 text-apricot-400 shrink-0" />
                <span>{signingIn ? 'Connexion…' : 'Se connecter'}</span>
              </button>
            </form>
          )}

          {tab === 'signup' && (
            <form onSubmit={handleSignUp} noValidate className="space-y-3">
              <input
                type="text"
                name="company_website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={websiteTrap}
                onChange={(e) => setWebsiteTrap(e.target.value)}
                className="sr-only"
              />
              <div>
                <label className="field-label" htmlFor="auth-signup-name">
                  Nom complet
                </label>
                <input
                  id="auth-signup-name"
                  type="text"
                  autoComplete="name"
                  maxLength={120}
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  aria-describedby={fieldErrors.fullName ? 'auth-signup-name-error' : undefined}
                  className={`field-input ${fieldErrors.fullName ? 'border-rose-500 focus:border-rose-500' : ''}`}
                  placeholder="Ex. Karim Benali"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (fieldErrors.fullName) setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                  }}
                />
                {fieldErrors.fullName && (
                  <p id="auth-signup-name-error" role="alert" className="mt-1 text-xs font-medium text-rose-700">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>
              <div>
                <label className="field-label" htmlFor="auth-signup-email">
                  Adresse e-mail
                </label>
                <input
                  id="auth-signup-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={200}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'auth-signup-email-error' : undefined}
                  className={`field-input ${fieldErrors.email ? 'border-rose-500 focus:border-rose-500' : ''}`}
                  placeholder="vous@exemple.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                />
                {fieldErrors.email && (
                  <p id="auth-signup-email-error" role="alert" className="mt-1 text-xs font-medium text-rose-700">
                    {fieldErrors.email}
                  </p>
                )}
              </div>
              <div className="rounded-2xl border border-petrol-200/80 bg-petrol-50/80 p-3 text-xs text-petrol-900 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">
                    {pendingProTrack
                      ? pendingProTrack === 'adherent'
                        ? 'Suite automatique : Créer mon profil Adhérent'
                        : pendingProTrack === 'club'
                        ? 'Suite automatique : Inscrire mon club'
                        : 'Suite automatique : Créer mon profil Coach'
                      : 'Votre compte PulseClub unique'}
                  </span>
                  <span className="rounded-full bg-apricot-500 px-2 py-0.5 text-[10px] font-bold text-petrol-950">
                    {pendingProTrack ? 'Conservé' : 'Rapide'}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-petrol-700">
                  {pendingProTrack
                    ? 'Un seul compte suffit pour gérer votre activité professionnelle et vos futures affiliations. Vous reprenez votre brouillon juste après.'
                    : 'Un seul compte vous permet d’explorer les clubs, ou de créer votre profil Club ou Coach à tout moment sans recréer de compte.'}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="field-label" htmlFor="auth-signup-password">
                    Mot de passe
                  </label>
                  <input
                    id="auth-signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    maxLength={128}
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={fieldErrors.password ? 'auth-signup-password-error' : undefined}
                    className={`field-input ${fieldErrors.password ? 'border-rose-500 focus:border-rose-500' : ''}`}
                    placeholder="Min. 8 caractères"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                  />
                  {fieldErrors.password && (
                    <p id="auth-signup-password-error" role="alert" className="mt-1 text-xs font-medium text-rose-700">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>
                <div>
                  <label className="field-label" htmlFor="auth-signup-confirm">
                    Confirmer
                  </label>
                  <input
                    id="auth-signup-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    maxLength={128}
                    aria-invalid={Boolean(fieldErrors.confirmPassword)}
                    aria-describedby={fieldErrors.confirmPassword ? 'auth-signup-confirm-error' : undefined}
                    className={`field-input ${fieldErrors.confirmPassword ? 'border-rose-500 focus:border-rose-500' : ''}`}
                    placeholder="Répéter"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (fieldErrors.confirmPassword) setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                    }}
                  />
                  {fieldErrors.confirmPassword && (
                    <p id="auth-signup-confirm-error" role="alert" className="mt-1 text-xs font-medium text-rose-700">
                      {fieldErrors.confirmPassword}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="submit"
                data-keep-label="true"
                disabled={signingIn}
                className="btn-amber w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-apricot-500 px-5 text-sm font-extrabold text-petrol-950 hover:bg-apricot-400 disabled:opacity-60 cursor-pointer"
              >
                <UserPlus className="h-4 w-4 shrink-0" />
                <span>{signingIn ? 'Création…' : 'Créer mon compte'}</span>
              </button>
            </form>
          )}

          {tab === 'forgot' && (
            <form onSubmit={handleForgot} noValidate className="space-y-3">
              {resetSent ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 space-y-2">
                  <p className="font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    Lien envoyé !
                  </p>
                  <p>
                    Si un compte existe pour <strong>{email}</strong>, vous recevrez un e-mail avec les instructions pour réinitialiser votre mot de passe.
                  </p>
                  <button
                    type="button"
                    onClick={() => switchTab('signin')}
                    className="mt-1 text-xs font-bold underline cursor-pointer"
                  >
                    Retour à la connexion
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Entrez votre adresse e-mail pour recevoir un lien sécurisé de réinitialisation de mot de passe.
                  </p>
                  <div>
                    <label className="field-label" htmlFor="auth-forgot-email">
                      Adresse e-mail
                    </label>
                    <input
                      id="auth-forgot-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      maxLength={200}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'auth-forgot-email-error' : undefined}
                      className={`field-input ${fieldErrors.email ? 'border-rose-500 focus:border-rose-500' : ''}`}
                      placeholder="vous@exemple.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                    />
                    {fieldErrors.email && (
                      <p id="auth-forgot-email-error" role="alert" className="mt-1 text-xs font-medium text-rose-700">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                  <button
                    type="submit"
                    data-keep-label="true"
                    disabled={signingIn}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-petrol-800 px-5 text-sm font-bold text-white hover:bg-petrol-700 disabled:opacity-60 cursor-pointer"
                  >
                    <KeyRound className="h-4 w-4 text-apricot-400 shrink-0" />
                    <span>{signingIn ? 'Envoi…' : 'Envoyer le lien de réinitialisation'}</span>
                  </button>
                </>
              )}
            </form>
          )}

          {tab !== 'forgot' && (
            <>
              <div className="relative flex items-center py-1">
                <div className="flex-1 border-t border-petrol-900/10" />
                <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-petrol-800/60">
                  ou
                </span>
                <div className="flex-1 border-t border-petrol-900/10" />
              </div>

              <button
                type="button"
                disabled={signingIn}
                onClick={async () => {
                  const signed = await signInWithGoogle('visiteur');
                  if (signed) {
                    onClose();
                    onToast(
                      `Connecté avec Google en tant que ${signed.displayName || signed.email}.`,
                      'success'
                    );
                  }
                }}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-xl border border-petrol-900/12 bg-white px-5 text-sm font-bold text-petrol-950 shadow-xs hover:bg-petrol-50 hover:border-petrol-900/20 disabled:opacity-60 transition cursor-pointer"
              >
                <Cloud className="h-4 w-4 text-apricot-600" />
                <span>{signingIn ? 'Connexion Google…' : 'Continuer avec Google'}</span>
              </button>
            </>
          )}
        </div>
      )}
    </Modal>
  );
}
