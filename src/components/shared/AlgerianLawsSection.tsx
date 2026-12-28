import React, { useEffect, useState } from 'react';
import { ChevronDown, Globe, Scale } from 'lucide-react';
import { ALGERIAN_LAWS } from '../../data/privacyClauses';
import { useI18n } from '../../i18n/I18nContext';
import { LOCALES, LOCALE_MAP, type Locale } from '../../i18n/types';
import { translateText } from '../../i18n/dictionaries';

function localizeLawField(text: string, targetLocale: Locale): string {
  return targetLocale === 'fr' ? text : translateText(text, targetLocale);
}

export function AlgerianLawsSection({
  compact = false,
  className = '',
}: {
  compact?: boolean;
  className?: string;
}) {
  const { locale } = useI18n();
  const [lawLocale, setLawLocale] = useState<Locale>(locale);

  useEffect(() => {
    setLawLocale(locale);
  }, [locale]);

  const activeDir = LOCALE_MAP[lawLocale].dir;
  const isArabic = lawLocale === 'ar';
  const secondaryLocale: Locale = isArabic ? 'fr' : 'ar';

  return (
    <div
      data-no-translate="true"
      dir={activeDir}
      className={`space-y-3 ${className}`}
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-petrol-950/8 text-petrol-900 dark:bg-white/10 dark:text-apricot-300">
            <Scale className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-sm font-extrabold text-petrol-950 dark:text-white">
              {localizeLawField('Cadre légal algérien applicable', lawLocale)}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {localizeLawField(
                'Textes officiels régissant les données personnelles, le sport, les assurances, le commerce en ligne et la cybersécurité en Algérie.',
                lawLocale
              )}
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label={localizeLawField('Langue d’affichage des lois', lawLocale)}
          dir="ltr"
          className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-petrol-900/10 bg-petrol-50/70 p-0.5 dark:border-white/12 dark:bg-white/8 self-start"
        >
          <Globe className="mx-1.5 h-3.5 w-3.5 text-petrol-700 dark:text-apricot-300 shrink-0" aria-hidden="true" />
          {LOCALES.map((item) => {
            const active = item.code === lawLocale;
            return (
              <button
                key={item.code}
                type="button"
                aria-pressed={active}
                onClick={() => setLawLocale(item.code)}
                className={`rounded-full px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-petrol-950 text-white dark:bg-apricot-500 dark:text-petrol-950'
                    : 'text-petrol-800 hover:bg-white/80 dark:text-slate-300 dark:hover:bg-white/10'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="divide-y divide-petrol-900/10 rounded-2xl border border-petrol-900/10 bg-white/75 dark:divide-white/10 dark:border-white/10 dark:bg-white/4 overflow-hidden">
        {ALGERIAN_LAWS.map((law) => {
          const code = localizeLawField(law.code, lawLocale);
          const date = localizeLawField(law.date, lawLocale);
          const title = localizeLawField(law.title, lawLocale);
          const summary = localizeLawField(law.summary, lawLocale);
          const detail = localizeLawField(law.detail, lawLocale);
          const secondaryTitle = localizeLawField(law.title, secondaryLocale);

          return (
            <details key={law.id} className={`group ${compact ? 'p-3' : 'p-3.5 sm:p-4'}`}>
              <summary className="flex items-start justify-between gap-3 cursor-pointer list-none">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-mono text-[11px] font-bold text-[#B04F07] dark:text-apricot-300">
                      {code}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {date}
                    </span>
                    {law.authority && (
                      <span className="rounded-md bg-petrol-900/6 px-1.5 py-0.5 text-[10px] font-bold text-petrol-800 dark:bg-white/10 dark:text-apricot-200">
                        {law.authority}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-petrol-950 dark:text-white leading-snug">
                    {title}
                  </p>
                  <p
                    dir={LOCALE_MAP[secondaryLocale].dir}
                    className="text-[11px] font-medium text-petrol-700/80 dark:text-apricot-200/80 leading-snug"
                  >
                    {secondaryTitle}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {summary}
                  </p>
                </div>
                <ChevronDown
                  className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-2.5 border-t border-petrol-900/8 pt-2.5 text-xs leading-relaxed text-slate-600 dark:border-white/8 dark:text-slate-300">
                {detail}
              </p>
            </details>
          );
        })}
      </div>

      <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        {localizeLawField(
          'Pour exercer vos droits d’accès, de rectification ou d’effacement, adressez une demande à la direction du club ou au délégué à la protection des données (DPD), sous le contrôle de l’Autorité Nationale de Protection des Données à Caractère Personnel (ANPDP).',
          lawLocale
        )}
      </p>
    </div>
  );
}
