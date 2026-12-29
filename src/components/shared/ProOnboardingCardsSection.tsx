import {
  ArrowRight,
  Building2,
  Dumbbell,
  RotateCcw,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { THEME_ASSETS } from '../../data/themeAssets';
import { useI18n } from '../../i18n/I18nContext';
import { IllustratedCardMedia, LottieMotion } from './MediaMotion';

export type ProOnboardingTrack = 'adherent' | 'club' | 'coach';

export interface ProOnboardingCardsSectionProps {
  onOpenProSpace: (track: ProOnboardingTrack) => void;
  resumableProTrack?: { track: ProOnboardingTrack; label: string } | null;
  className?: string;
  headingId?: string;
}

/**
 * Shared Adhérent / Coach / Club onboarding cards used on both the public
 * home page (unauthenticated) and the connected Visiteur home workspace.
 */
export function ProOnboardingCardsSection({
  onOpenProSpace,
  resumableProTrack,
  className = '',
  headingId = 'pro-space-title',
}: ProOnboardingCardsSectionProps) {
  const { t } = useI18n();

  return (
    <section
      aria-labelledby={headingId}
      data-testid="pro-onboarding-cards"
      className={`rounded-3xl border border-petrol-200/80 bg-white p-4 sm:p-8 shadow-sm space-y-5 dark:border-white/10 dark:bg-petrol-950/50 min-w-0 max-w-full overflow-hidden ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end justify-between gap-4 min-w-0">
        <div className="max-w-2xl space-y-1.5 min-w-0">
          <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-apricot-700 dark:text-apricot-300">
            <LottieMotion name="sparkOrbit" className="h-6 w-6" />
            <span data-no-translate="true">{t('Inscription unifiée')}</span>
          </p>
          <h2
            id={headingId}
            data-no-translate="true"
            className="font-display text-xl sm:text-3xl font-extrabold text-petrol-950 dark:text-white leading-tight [text-wrap:balance]"
          >
            {t('Développez votre activité sportive avec PulseClub')}
          </h2>
          <p
            data-no-translate="true"
            className="text-sm leading-relaxed text-petrol-700/85 dark:text-slate-300"
          >
            {t('Créez votre profil Adhérent, Coach ou Club dans un seul parcours simple et progressif.')}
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
            <span data-no-translate="true" className="min-w-0 truncate">
              {t(`Reprendre mon inscription (${resumableProTrack.label})`)}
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
              alt={t('Athlète souriant prêt à courir au lever du soleil en bord de mer')}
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
              <h3
                data-no-translate="true"
                className="font-display text-base sm:text-lg font-extrabold text-petrol-950 dark:text-white leading-snug"
              >
                {t('Créer mon profil Adhérent')}
              </h3>
              <p
                data-no-translate="true"
                className="mt-1 text-xs sm:text-sm leading-relaxed text-petrol-700/85 dark:text-slate-300"
              >
                {t('Rejoindre des clubs, réserver mes séances et suivre mes objectifs sportifs.')}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-petrol-800 group-hover:text-apricot-600 dark:text-apricot-300">
              <span data-no-translate="true">{t('Commencer')}</span>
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
              alt={t('Coach guidant ses sportifs sous une pergola ensoleillée')}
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
              <h3
                data-no-translate="true"
                className="font-display text-base sm:text-lg font-extrabold text-petrol-950 dark:text-white leading-snug"
              >
                {t('Créer mon profil Coach')}
              </h3>
              <p
                data-no-translate="true"
                className="mt-1 text-xs sm:text-sm leading-relaxed text-petrol-700/85 dark:text-slate-300"
              >
                {t('Présenter mes compétences, mes services et mes disponibilités.')}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-petrol-800 group-hover:text-apricot-600 dark:text-apricot-300">
              <span data-no-translate="true">{t('Commencer')}</span>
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
              alt={t('Intérieur lumineux d’un club multisports moderne')}
              className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#062328]/70 via-[#062328]/15 to-transparent" />
          </div>
          <div className="relative flex flex-1 flex-col justify-between gap-3 p-5 pt-0">
            <div>
              <div className="-mt-6 mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-petrol-950 text-apricot-400 shadow-md ring-4 ring-white dark:ring-[#0b2f35] transition group-hover:bg-apricot-500 group-hover:text-petrol-950">
                <Building2 className="h-5 w-5" />
              </div>
              <h3
                data-no-translate="true"
                className="font-display text-base sm:text-lg font-extrabold text-petrol-950 dark:text-white leading-snug"
              >
                {t('Inscrire mon club')}
              </h3>
              <p
                data-no-translate="true"
                className="mt-1 text-xs sm:text-sm leading-relaxed text-petrol-700/85 dark:text-slate-300"
              >
                {t('Créer la page de mon établissement, présenter ses disciplines et ses séances.')}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-petrol-800 group-hover:text-apricot-600 dark:text-apricot-300">
              <span data-no-translate="true">{t('Commencer')}</span>
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 rtl:rotate-180" />
            </span>
          </div>
        </button>
      </div>

      <p className="text-xs font-medium text-petrol-700/80 dark:text-slate-300 flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 shrink-0 text-apricot-600 dark:text-apricot-300" />
        <span data-no-translate="true">
          {t('Vous pourrez compléter votre profil plus tard. Votre progression sera sauvegardée.')}
        </span>
      </p>
    </section>
  );
}
