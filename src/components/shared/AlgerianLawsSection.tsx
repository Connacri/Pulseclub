import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Globe, Scale } from 'lucide-react';
import {
  ALGERIAN_LAWS,
  ALL_PRIVACY_LAWS,
  RGPD_ARTICLES,
  type LawKind,
} from '../../data/privacyClauses';
import { useI18n } from '../../i18n/I18nContext';
import { LOCALES, LOCALE_MAP, type Locale } from '../../i18n/types';
import { translateText } from '../../i18n/dictionaries';

type LawFilter = 'all' | 'dz' | 'eu';

const UI_TEXT = {
  heading: {
    fr: 'Cadre légal algérien & RGPD européen',
    ar: 'الإطار القانوني الجزائري واللائحة الأوروبية (RGPD)',
    en: 'Algerian Legal Framework & European GDPR',
    es: 'Marco legal argelino y RGPD europeo',
    zh: '阿尔及利亚法律框架与欧盟 GDPR',
  },
  subtitle: {
    fr: 'Lois, décrets, délibérations ANPDP (2023–2026) et Règlement (UE) 2016/679 (RGPD).',
    ar: 'القوانين والمراسيم ومداولات السلطة الوطنية (2023–2026) واللائحة الأوروبية 2016/679.',
    en: 'Laws, decrees, ANPDP deliberations (2023–2026), and EU Regulation 2016/679 (GDPR).',
    es: 'Leyes, decretos, deliberaciones ANPDP (2023–2026) y Reglamento (UE) 2016/679 (RGPD).',
    zh: '阿尔及利亚法律、法令、ANPDP 决议（2023–2026）及欧盟 2016/679 号条例（GDPR）。',
  },
  filterAll: {
    fr: 'Tous',
    ar: 'الكل',
    en: 'All',
    es: 'Todos',
    zh: '全部',
  },
  filterDz: {
    fr: 'Algérie (Lois & décrets)',
    ar: 'الجزائر (قوانين ومراسيم)',
    en: 'Algeria (Laws & decrees)',
    es: 'Argelia (Leyes y decretos)',
    zh: '阿尔及利亚（法律与法令）',
  },
  filterEu: {
    fr: 'RGPD (UE)',
    ar: 'RGPD (أوروبا)',
    en: 'GDPR (EU)',
    es: 'RGPD (UE)',
    zh: 'GDPR（欧盟）',
  },
  rightsNote: {
    fr: 'Pour exercer vos droits d’accès, de rectification, d’effacement, de limitation, de portabilité ou d’opposition, contactez la direction du club ou le délégué à la protection des données (DPD/DPO), sous le contrôle de l’ANPDP (Algérie) et des autorités européennes compétentes (CEPD / CNIL) dans le cadre du RGPD.',
    ar: 'لممارسة حقوقك في الاطلاع أو التصحيح أو الحذف أو التقييد أو نقل البيانات أو الاعتراض، تواصل مع إدارة النادي أو مندوب حماية البيانات (DPD/DPO)، تحت رقابة السلطة الوطنية (ANPDP) والهيئات الأوروبية المختصة في إطار RGPD.',
    en: 'To exercise your rights of access, rectification, erasure, restriction, portability, or objection, contact club management or the Data Protection Officer (DPO), under the oversight of the ANPDP (Algeria) and competent EU supervisory authorities (EDPB / CNIL) under GDPR.',
    es: 'Para ejercer tus derechos de acceso, rectificación, supresión, limitación, portabilidad u oposición, contacta con la dirección del club o el delegado de protección de datos (DPD/DPO), bajo la supervisión de la ANPDP y las autoridades europeas competentes (CEPD / CNIL).',
    zh: '如需行使查阅、更正、删除、限制处理、数据可携或反对权，请联系俱乐部管理层或数据保护官（DPO），受阿尔及利亚 ANPDP 及欧盟监管机构（EDPB / CNIL）监督。',
  },
} as const;

const KIND_LABELS: Record<LawKind, Record<Locale, string>> = {
  constitution: {
    fr: 'Constitution',
    ar: 'دستور',
    en: 'Constitution',
    es: 'Constitución',
    zh: '宪法',
  },
  loi: {
    fr: 'Loi',
    ar: 'قانون',
    en: 'Law',
    es: 'Ley',
    zh: '法律',
  },
  ordonnance: {
    fr: 'Ordonnance',
    ar: 'أمر',
    en: 'Ordinance',
    es: 'Ordenanza',
    zh: '法令',
  },
  decret: {
    fr: 'Décret',
    ar: 'مرسوم',
    en: 'Decree',
    es: 'Decreto',
    zh: '政令',
  },
  deliberation: {
    fr: 'Délibération ANPDP',
    ar: 'مداولة ANPDP',
    en: 'ANPDP Deliberation',
    es: 'Deliberación ANPDP',
    zh: 'ANPDP 决议',
  },
  rgpd: {
    fr: 'RGPD (UE)',
    ar: 'RGPD (أوروبا)',
    en: 'GDPR (EU)',
    es: 'RGPD (UE)',
    zh: 'GDPR（欧盟）',
  },
};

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
  const [filter, setFilter] = useState<LawFilter>('all');

  useEffect(() => {
    setLawLocale(locale);
  }, [locale]);

  const activeDir = LOCALE_MAP[lawLocale].dir;
  const isArabic = lawLocale === 'ar';
  const secondaryLocale: Locale = isArabic ? 'fr' : 'ar';

  const visibleLaws = useMemo(() => {
    if (filter === 'dz') return ALGERIAN_LAWS;
    if (filter === 'eu') return RGPD_ARTICLES;
    return ALL_PRIVACY_LAWS;
  }, [filter]);

  const filterTabs: Array<{ id: LawFilter; label: string; count: number }> = [
    { id: 'all', label: UI_TEXT.filterAll[lawLocale], count: ALL_PRIVACY_LAWS.length },
    { id: 'dz', label: UI_TEXT.filterDz[lawLocale], count: ALGERIAN_LAWS.length },
    { id: 'eu', label: UI_TEXT.filterEu[lawLocale], count: RGPD_ARTICLES.length },
  ];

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
              {UI_TEXT.heading[lawLocale]}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {UI_TEXT.subtitle[lawLocale]}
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

      {/* Jurisdiction Filter Tabs */}
      <div
        role="tablist"
        aria-label={UI_TEXT.heading[lawLocale]}
        className="flex flex-wrap items-center gap-1 rounded-xl bg-petrol-50/80 p-1 border border-petrol-900/8 dark:bg-white/5 dark:border-white/10"
      >
        {filterTabs.map((tabItem) => {
          const active = filter === tabItem.id;
          return (
            <button
              key={tabItem.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tabItem.id)}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-white text-petrol-950 shadow-xs dark:bg-apricot-500 dark:text-petrol-950'
                  : 'text-petrol-700 hover:text-petrol-950 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <span>{tabItem.label}</span>
              <span
                className={`text-[11px] tabular-nums ${
                  active ? 'text-petrol-600 dark:text-petrol-900' : 'text-slate-400 dark:text-slate-400'
                }`}
              >
                {tabItem.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="divide-y divide-petrol-900/10 rounded-2xl border border-petrol-900/10 bg-white/75 dark:divide-white/10 dark:border-white/10 dark:bg-white/4 overflow-hidden">
        {visibleLaws.map((law) => {
          const code = localizeLawField(law.code, lawLocale);
          const date = localizeLawField(law.date, lawLocale);
          const title = localizeLawField(law.title, lawLocale);
          const summary = localizeLawField(law.summary, lawLocale);
          const detail = localizeLawField(law.detail, lawLocale);
          const secondaryTitle = localizeLawField(law.title, secondaryLocale);
          const kindLabel = law.kind ? KIND_LABELS[law.kind][lawLocale] : undefined;

          return (
            <details key={law.id} className={`group ${compact ? 'p-3' : 'p-3.5 sm:p-4'}`}>
              <summary className="flex items-start justify-between gap-3 cursor-pointer list-none">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                    <span className="font-mono font-bold text-[#B04F07] dark:text-apricot-300">
                      {code}
                    </span>
                    {kindLabel && (
                      <>
                        <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                        <span className="font-semibold text-petrol-700 dark:text-apricot-200">
                          {kindLabel}
                        </span>
                      </>
                    )}
                    <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {date}
                    </span>
                    {law.authority && (
                      <>
                        <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                        <span className="font-semibold text-petrol-800 dark:text-slate-200">
                          {law.authority}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-petrol-950 dark:text-white leading-snug">
                    {title}
                  </p>
                  {secondaryTitle !== title && (
                    <p
                      dir={LOCALE_MAP[secondaryLocale].dir}
                      className={`text-[11px] font-medium text-petrol-700/80 dark:text-apricot-200/80 leading-snug ${
                        isArabic ? 'text-right' : 'text-left'
                      }`}
                    >
                      {secondaryTitle}
                    </p>
                  )}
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
        {UI_TEXT.rightsNote[lawLocale]}
      </p>
    </div>
  );
}
