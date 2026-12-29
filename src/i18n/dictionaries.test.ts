import test from 'node:test';
import assert from 'node:assert/strict';
import { translateText } from './dictionaries';
import { LOCALE_MAP, LOCALES, type Locale } from './types';

const supportedLocales: Locale[] = ['ar', 'en', 'es', 'zh'];

test('supported locale metadata is complete and Arabic uses RTL', () => {
  assert.deepEqual(LOCALES.map(({ code }) => code), ['fr', 'ar', 'en', 'es', 'zh']);
  assert.equal(LOCALE_MAP.ar.dir, 'rtl');
  for (const locale of supportedLocales) {
    assert.ok(LOCALE_MAP[locale].nativeLabel.length > 0);
    assert.ok(LOCALE_MAP[locale].dateLocale.length > 0);
  }
});

test('core navigation labels are translated for every supported locale', () => {
  const sources = ['Accueil', 'Tableau de bord', 'Notifications', 'Tous les clubs'];
  for (const source of sources) {
    for (const locale of supportedLocales) {
      const translated = translateText(source, locale);
      assert.ok(translated.trim().length > 0, `Empty ${locale} translation for "${source}"`);
      assert.notEqual(translated, source, `Missing ${locale} translation for "${source}"`);
    }
  }
  assert.equal(translateText('Accueil', 'ar'), 'الرئيسية');
  assert.equal(translateText('Accueil', 'en'), 'Home');
  assert.equal(translateText('Accueil', 'es'), 'Inicio');
  assert.equal(translateText('Accueil', 'zh'), '首页');
});

test('French remains lossless and unknown source copy is not corrupted', () => {
  const source = 'Texte métier non encore référencé';
  assert.equal(translateText(source, 'fr'), source);
  for (const locale of supportedLocales) assert.equal(translateText(source, locale), source);
});

test('translation preserves surrounding whitespace', () => {
  assert.equal(translateText('  Accueil  ', 'en'), '  Home  ');
  assert.equal(translateText('  Accueil  ', 'fr'), '  Accueil  ');
});

test('composite labels translate known segments without dropping separators', () => {
  assert.equal(translateText('Accueil · Notifications', 'en'), 'Home · Notifications');
  assert.equal(translateText('Accueil | Notifications', 'es'), 'Inicio | Notificaciones');
});
