import React from 'react';
import { ArrowRight, Building2, Dumbbell, Users } from 'lucide-react';
import type { ProTrack, ResumableProTrack } from '../../utils/proOnboarding';

export interface ProOnboardingCardsSectionProps {
  headingId?: string;
  onOpenProSpace: (track: ProTrack) => void;
  resumableProTrack?: ResumableProTrack | null;
}

const CARDS: ReadonlyArray<{
  track: ProTrack;
  title: string;
  subtitle: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    track: 'adherent',
    title: 'Je suis Adhérent',
    subtitle: 'Rejoignez un club ou un coach, réservez vos séances et suivez vos progrès.',
    badge: 'Membre',
    icon: Users,
  },
  {
    track: 'coach',
    title: 'Je suis Coach',
    subtitle: 'Exercez en indépendant ou intégrez un club pour gérer vos créneaux et élèves.',
    badge: 'Indépendant / Club',
    icon: Dumbbell,
  },
  {
    track: 'club',
    title: 'Je gère un Club',
    subtitle: 'Ouvrez votre espace établissement, gérez vos adhérents, coachs et caisse.',
    badge: 'Organisation',
    icon: Building2,
  },
];

export function ProOnboardingCardsSection({
  headingId = 'pro-onboarding-cards-title',
  onOpenProSpace,
  resumableProTrack,
}: ProOnboardingCardsSectionProps) {
  return (
    <section aria-labelledby={headingId} className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-apricot-700 dark:text-apricot-300">
            Rejoindre PulseClub
          </p>
          <h2
            id={headingId}
            className="font-display text-xl sm:text-2xl font-extrabold text-petrol-950 dark:text-white"
          >
            Choisissez votre espace
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {CARDS.map((card) => {
          const Icon = card.icon;
          const isResumable = resumableProTrack?.track === card.track;
          return (
            <button
              key={card.track}
              type="button"
              onClick={() => onOpenProSpace(card.track)}
              className="group flex flex-col justify-between gap-4 rounded-3xl border border-petrol-200/80 bg-white p-5 text-left shadow-xs transition hover:border-apricot-400 hover:shadow-md cursor-pointer dark:border-white/10 dark:bg-petrol-900/60 dark:hover:border-apricot-400/60"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-petrol-900 text-apricot-400">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      isResumable
                        ? 'bg-apricot-500 text-petrol-950'
                        : 'bg-petrol-50 text-petrol-800 dark:bg-white/10 dark:text-slate-200'
                    }`}
                  >
                    {isResumable ? 'Reprendre' : card.badge}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-base font-extrabold text-petrol-950 dark:text-white">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {card.subtitle}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-petrol-900 group-hover:text-apricot-700 dark:text-apricot-300">
                <span>{isResumable ? 'Reprendre ma demande' : 'Commencer'}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
