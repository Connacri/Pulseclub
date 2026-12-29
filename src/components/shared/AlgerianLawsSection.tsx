import React from 'react';
import { Lock, Scale, ShieldCheck } from 'lucide-react';

export interface AlgerianLawsSectionProps {
  compact?: boolean;
}

const LEGAL_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Loi n° 18-07 (Protection des données personnelles)',
    summary:
      'Collecte loyale, finalité explicite, minimisation des données et droits d’accès, de rectification et d’opposition pour chaque adhérent.',
  },
  {
    icon: Scale,
    title: 'Loi n° 25-11 & principes de l’ANPDP',
    summary:
      'Gouvernance renforcée de la sécurité des traitements, traçabilité des accès et encadrement des transferts et durées de conservation.',
  },
  {
    icon: Lock,
    title: 'Consentement éclairé & pièces sensibles',
    summary:
      'Les documents d’inscription, selfies et dossiers de vérification sont stockés avec accès restreint et validation explicite.',
  },
] as const;

export function AlgerianLawsSection({ compact = false }: AlgerianLawsSectionProps) {
  return (
    <section
      aria-label="Cadre légal algérien et protection des données"
      className={`rounded-2xl border border-petrol-200/70 bg-petrol-50/60 dark:border-white/15 dark:bg-white/5 ${
        compact ? 'p-3.5 space-y-2.5' : 'p-5 space-y-4'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Scale className="h-4 w-4 text-apricot-600 shrink-0" />
          <h3
            className={`font-display font-extrabold text-petrol-950 dark:text-white ${
              compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
            }`}
          >
            Conformité & protection des données (Algérie)
          </h3>
        </div>
        <span className="rounded-full bg-petrol-900/10 px-2.5 py-0.5 text-[10px] font-bold text-petrol-900 dark:bg-white/10 dark:text-apricot-300">
          Loi 18-07 · Loi 25-11
        </span>
      </div>

      <div className={`grid gap-2.5 ${compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'}`}>
        {LEGAL_PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-xl border border-petrol-200/50 bg-white/80 p-3 dark:border-white/10 dark:bg-petrol-950/50"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-petrol-900 dark:text-white">
                <Icon className="h-3.5 w-3.5 text-apricot-600 shrink-0" />
                <span>{item.title}</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                {item.summary}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
