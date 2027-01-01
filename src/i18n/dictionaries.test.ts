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
import { TUTORIAL_ROLE_ALIGNED_DICT } from './tutorialRoleAlignedDict';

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

test('horizontal calendar, months, holidays, and relative dates translate cleanly across all locales', () => {
  // HorizontalPillCalendar session counts
  assert.equal(translateText('0 séance(s)', 'en'), '0 sessions');
  assert.equal(translateText('1 séance(s)', 'en'), '1 session');
  assert.equal(translateText('3 séance(s)', 'zh'), '3 节课');
  assert.equal(translateText('3 séance(s)', 'ar'), '3 حصة');
  assert.equal(translateText('3 séance(s)', 'es'), '3 sesiones');
  assert.equal(translateText('3 séance(s) · 2026-12-29', 'zh'), '3 节课 · 2026-12-29');
  assert.equal(translateText('3 séance(s) · 2026-12-29', 'en'), '3 sessions · 2026-12-29');

  // Holiday tooltips
  assert.equal(translateText('Fête du Travail (jour férié)', 'zh'), '劳动节（法定节假日）');
  assert.equal(translateText('Fête du Travail (jour férié)', 'en'), 'Labour Day (public holiday)');
  assert.equal(translateText('Mawlid Ennabaoui*', 'en'), 'Mawlid (Prophet’s Birthday)*');
  assert.equal(translateText('Mawlid Ennabaoui*', 'es'), 'Mawlid (Natalicio del Profeta)*');

  // Short months & calendar controls
  const allowCognates = new Set(['en::Oct', 'es::Oct', 'en::Nov', 'es::Nov']);
  for (const m of ['Janv', 'Fév', 'Févr', 'Avr', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc', 'janv.', 'déc.', 'Hier', 'Semaine précédente', 'Semaine suivante']) {
    for (const loc of ['ar', 'en', 'es', 'zh'] as const) {
      if (allowCognates.has(`${loc}::${m}`)) continue;
      assert.notEqual(translateText(m, loc), m, `Missing ${loc} translation for "${m}"`);
    }
  }

  // Relative dates & governance patterns
  assert.equal(translateText('à l’instant', 'zh'), '刚刚');
  assert.equal(translateText('il y a 3 min', 'en'), '3m ago');
  assert.equal(translateText('En retard (5 j)', 'zh'), '已逾期（5 天）');
  assert.equal(translateText('Synchro 14:30', 'zh'), '同步于 14:30');
  assert.equal(translateText('Modifier le club Alpha', 'zh'), '编辑俱乐部 Alpha');
  assert.equal(translateText('Modifier le club Alpha', 'en'), 'Edit club Alpha');
});

test('all role labels, spaces, views, and switchers translate across all locales', () => {
  const phrases = [
    'Membres',
    'Gérant de club',
    'Entraîneur',
    'Rôle : Utilisateur',
    'Rôle : Extra',
    'Rôle Admin',
    'Espace Admin',
    'Espace Club',
    'Espace Coach',
    'Espace Visiteur',
    'Vue Administrateur',
    'Vue Club',
    'Vue Coach',
    'Vue Adhérent',
    'Vue Visiteur',
    'Basculer vers Admin',
    'Basculer vers Club',
    'Basculer vers Coach',
    'Basculer vers Adhérent',
    'Basculer vers Visiteur',
    'Aperçu fondateur',
    'Changer de rôle',
  ];
  for (const phrase of phrases) {
    for (const loc of ['ar', 'en', 'es', 'zh'] as const) {
      assert.notEqual(translateText(phrase, loc), phrase, `Missing ${loc} translation for "${phrase}"`);
    }
  }
  assert.equal(translateText('Espace Coach', 'zh'), '教练空间');
  assert.equal(translateText('Vue Adhérent', 'en'), 'Member view');
  assert.equal(translateText('Basculer vers Club', 'es'), 'Cambiar a Club');
});

test('split-JSX counters, ad banner copy, and visitor onboarding cards translate cleanly in all locales', () => {
  const phrases = [
    'Démarrage rapide (0/4)',
    'Aucune publicité active pour le profil visiteur · Publiez une campagne',
    'Aucune publicité active pour le profil admin · Publiez une campagne',
    'Aucune publicité active pour le profil club · Publiez une campagne',
    'Aucune publicité active pour le profil coach · Publiez une campagne',
    'Aucune publicité active pour le profil client · Publiez une campagne',
    'Annoncer ici',
    'Partenaires & Annonces (2)',
    'Relancer (3)',
    'Tout voir (5)',
    'Total journée (4)',
    'Liste des jours fériés (9)',
    'Cartes prépayées (2)',
    'Journal des paiements (10)',
    '2 adhérent(s) à relancer',
    '3 tournois programmés',
    '12 adhérents / 40 places',
    'Disciplines (4)',
    'Inscription unifiée',
    'Développez votre activité sportive avec PulseClub',
    'Créer mon profil Adhérent',
    'Créer mon profil Coach',
    'Inscrire mon club',
    'Reprendre mon inscription (Coach)',
  ];
  const allowCognates = new Set(['en::Disciplines (4)']);
  for (const phrase of phrases) {
    for (const loc of ['ar', 'en', 'es', 'zh'] as const) {
      if (allowCognates.has(`${loc}::${phrase}`)) continue;
      const translated = translateText(phrase, loc);
      assert.notEqual(translated, phrase, `Missing ${loc} translation for "${phrase}"`);
      if (loc === 'zh') {
        assert.ok(
          !/(Aucune publicité|Démarrage rapide|Publiez une campagne|adhérent\(s\)|tournois programmés|Liste des jours fériés|Cartes prépayées|Journal des paiements|Total journée)/i.test(translated),
          `Chinese translation still contains French fragment for "${phrase}" -> "${translated}"`
        );
      }
    }
  }
});

test('all role-aligned tutorial and help phrases translate cleanly in ar, en, es, zh', () => {
  const targetLocales = ['ar', 'en', 'es', 'zh'] as const;
  const untranslated: string[] = [];
  for (const phrase of Object.keys(TUTORIAL_ROLE_ALIGNED_DICT)) {
    for (const loc of targetLocales) {
      const translated = translateText(phrase, loc);
      if (!translated || translated === phrase) {
        untranslated.push(`[${loc}] ${phrase}`);
      }
    }
  }
  assert.deepEqual(untranslated, []);
});
