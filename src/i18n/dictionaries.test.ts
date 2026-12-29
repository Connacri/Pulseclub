import test from 'node:test';
import assert from 'node:assert/strict';
import { translateText } from './dictionaries';
import { LOCALE_MAP, LOCALES } from './types';
import {
  ALGERIAN_LAWS,
  DOC_SLOTS,
  INSURANCE_PLANS,
  PRIVACY_CLAUSES,
  RGPD_ARTICLES,
} from '../data/privacyClauses';
import { getWorkspaceMobileDockConfig } from '../utils/roleAccess';

test('all supported locales expose consistent language metadata', () => {
  assert.deepEqual(LOCALES.map(({ code }) => code), ['fr', 'ar', 'en', 'es', 'zh']);
  assert.equal(LOCALE_MAP.ar.dir, 'rtl');
  assert.equal(LOCALE_MAP.fr.dir, 'ltr');
  assert.equal(LOCALE_MAP.en.dir, 'ltr');
  assert.equal(LOCALE_MAP.es.dir, 'ltr');
  assert.equal(LOCALE_MAP.zh.dir, 'ltr');
});

test('core navigation labels are translated in every supported locale', () => {
  const expected = {
    fr: 'Tableau de bord',
    ar: 'لوحة القيادة',
    en: 'Dashboard',
    es: 'Panel principal',
    zh: '仪表盘',
  } as const;

  for (const [locale, value] of Object.entries(expected)) {
    assert.equal(translateText('Tableau de bord', locale as keyof typeof expected), value);
  }
});

test('common actions are translated without losing surrounding whitespace', () => {
  assert.equal(translateText('  Enregistrer  ', 'en'), '  Save  ');
  assert.equal(translateText('Enregistrer', 'ar'), 'حفظ');
  assert.equal(translateText('Enregistrer', 'es'), 'Guardar');
  assert.equal(translateText('Enregistrer', 'zh'), '保存');
});

test('dynamic role breadcrumbs preserve their value while translating the label', () => {
  assert.equal(translateText('Parcours : Coach', 'en'), 'Track: Coach');
  assert.equal(translateText('Parcours : Coach', 'es'), 'Recorrido: Entrenador');
  assert.equal(translateText('Parcours : Coach', 'zh'), '路径：教练');
});

test('French remains the lossless source and unknown phrases are not corrupted', () => {
  const source = 'Une expression métier non répertoriée';
  assert.equal(translateText(source, 'fr'), source);
  assert.equal(translateText(source, 'ar'), source);
  assert.equal(translateText(source, 'en'), source);
  assert.equal(translateText(source, 'es'), source);
  assert.equal(translateText(source, 'zh'), source);
});

test('all privacy clauses, Algerian laws, GDPR articles, insurance plans, and doc slots are translated in ar, en, es, zh', () => {
  const targetLocales = ['ar', 'en', 'es', 'zh'] as const;
  const entries = [
    ...PRIVACY_CLAUSES.flatMap((c) => [c.title, c.summary, c.detail]),
    ...ALGERIAN_LAWS.flatMap((l) => [l.code, l.date, l.title, l.summary, l.detail]),
    ...RGPD_ARTICLES.flatMap((l) => [l.code, l.date, l.title, l.summary, l.detail]),
    ...INSURANCE_PLANS.flatMap((p) => [p.label, p.coverageSummary, ...p.highlights]),
    ...DOC_SLOTS.flatMap((d) => [d.label, d.description]),
  ];

  const allowIdentical = new Set(['es::RGPD — Art. 9', 'es::RGPD (UE)']);
  const untranslated: string[] = [];
  for (const text of entries) {
    for (const locale of targetLocales) {
      if (allowIdentical.has(`${locale}::${text}`)) continue;
      if (translateText(text, locale) === text) {
        untranslated.push(`[${locale}] ${text}`);
      }
    }
  }
  assert.deepEqual(untranslated, []);
});

test('mobile dock quick actions, gallery slides, and dynamic labels translate across all locales', () => {
  const targetLocales = ['ar', 'en', 'es', 'zh'] as const;
  const allowIdentical = new Set(['es::RGPD (UE)']);
  const roles = ['admin', 'club', 'coach', 'visiteur', 'extra'] as const;
  const phrases = new Set<string>([
    'Action rapide',
    'Ouvrir ma carte et mon QR pass',
    'Confidentialité (18-07 / RGPD)',
    'Algérie (Loi 18-07 / 25-11, décrets & ANPDP) · Union européenne (RGPD)',
    'RGPD (UE)',
    'Carte OpenStreetMap interactive des clubs et coachs',
    'Carte OpenStreetMap interactive',
  ]);
  for (const role of roles) {
    const cfg = getWorkspaceMobileDockConfig(role);
    if (cfg.centerActionLabel) phrases.add(cfg.centerActionLabel);
    phrases.add(`Navigation mobile ${role}`);
  }
  phrases.add('Navigation mobile client');

  for (const phrase of phrases) {
    for (const locale of targetLocales) {
      if (allowIdentical.has(`${locale}::${phrase}`)) continue;
      assert.notEqual(
        translateText(phrase, locale),
        phrase,
        `Missing ${locale} translation for "${phrase}"`
      );
    }
  }

  assert.equal(translateText('Illustration sportive PulseClub 12', 'en'), 'PulseClub sports illustration 12');
  assert.equal(translateText('Illustration sportive PulseClub 12', 'ar'), 'صورة رياضية PulseClub 12');
  assert.equal(translateText('Illustration sportive PulseClub 12', 'es'), 'Ilustración deportiva PulseClub 12');
  assert.equal(translateText('Illustration sportive PulseClub 12', 'zh'), 'PulseClub 运动图集 12');
  assert.equal(translateText('Ex : 08h00 – 22h00', 'en'), 'e.g. 08h00 – 22h00');
  assert.equal(translateText('Ex. 2500', 'zh'), '例：2500');
});
