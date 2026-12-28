import test from 'node:test';
import assert from 'node:assert/strict';
import { ALGERIAN_LAWS } from './privacyClauses';
import { translateText } from '../i18n/dictionaries';
import { computeNextCarouselIndex } from '../components/public/SportsGalleryCarousel';

test('ALGERIAN_LAWS includes core Algerian privacy and sports laws with full AR/EN/ES/ZH translations', () => {
  assert.ok(ALGERIAN_LAWS.length >= 11);
  const ids = new Set(ALGERIAN_LAWS.map((law) => law.id));
  for (const requiredId of [
    'constitution',
    'dataProtection',
    'health',
    'childProtection',
    'electronicSignature',
    'sports',
    'insurance',
    'ecommerce',
    'consumer',
    'cybercrime',
    'associations',
  ]) {
    assert.ok(ids.has(requiredId as (typeof ALGERIAN_LAWS)[number]['id']), `Missing law: ${requiredId}`);
  }

  for (const law of ALGERIAN_LAWS) {
    for (const loc of ['ar', 'en', 'es', 'zh'] as const) {
      for (const field of ['code', 'date', 'title', 'summary', 'detail'] as const) {
        const source = law[field];
        const translated = translateText(source, loc);
        assert.ok(translated.trim().length > 0, `Empty translation for ${law.id}.${field} (${loc})`);
        if (loc !== 'en' || field !== 'code' || source !== 'Constitution 2020 (Art. 46 & 47)') {
          assert.notEqual(
            translated,
            source,
            `Untranslated ${law.id}.${field} for locale ${loc}: ${source}`
          );
        }
      }
    }
  }
});

test('computeNextCarouselIndex wraps forward and backward safely', () => {
  assert.equal(computeNextCarouselIndex(0, 1, 5), 1);
  assert.equal(computeNextCarouselIndex(4, 1, 5), 0);
  assert.equal(computeNextCarouselIndex(0, -1, 5), 4);
  assert.equal(computeNextCarouselIndex(3, 4, 5), 2);
  assert.equal(computeNextCarouselIndex(0, 1, 0), 0);
});
