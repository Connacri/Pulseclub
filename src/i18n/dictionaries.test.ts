import test from 'node:test';
import assert from 'node:assert/strict';
import { translateText } from './dictionaries';
import { LOCALE_MAP, LOCALES } from './types';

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
