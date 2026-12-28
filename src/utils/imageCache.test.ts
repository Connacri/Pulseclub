import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPrefetchPlan,
  isCacheableImageUrl,
  isSameOriginUrl,
  normalizeImageCacheKey,
  selectLruEvictionKeys,
  shouldSkipPrefetch,
} from './imageCache';

test('isCacheableImageUrl accepts local and http(s) URLs and rejects inline or unsafe schemes', () => {
  assert.equal(isCacheableImageUrl('/assets/photo.jpg'), true);
  assert.equal(isCacheableImageUrl('./public/images/sports/a.jpg'), true);
  assert.equal(isCacheableImageUrl('../images/b.webp'), true);
  assert.equal(isCacheableImageUrl('https://cdn.example.com/club.png'), true);
  assert.equal(isCacheableImageUrl('http://localhost:3000/a.jpg'), true);

  assert.equal(isCacheableImageUrl(''), false);
  assert.equal(isCacheableImageUrl('   '), false);
  assert.equal(isCacheableImageUrl(null), false);
  assert.equal(isCacheableImageUrl(undefined), false);
  assert.equal(isCacheableImageUrl('data:image/png;base64,abc'), false);
  assert.equal(isCacheableImageUrl('blob:http://localhost:3000/123'), false);
  assert.equal(isCacheableImageUrl('javascript:alert(1)'), false);
  assert.equal(isCacheableImageUrl('#section'), false);
});

test('normalizeImageCacheKey trims whitespace and strips hash fragments', () => {
  assert.equal(
    normalizeImageCacheKey('  /assets/hero.jpg#v1  '),
    '/assets/hero.jpg'
  );
  assert.equal(
    normalizeImageCacheKey('https://example.com/a.webp?w=800#top'),
    'https://example.com/a.webp?w=800'
  );
});

test('isSameOriginUrl detects local and cross-origin URLs properly', () => {
  assert.equal(isSameOriginUrl('/assets/logo.png', 'https://pulseclub.app'), true);
  assert.equal(isSameOriginUrl('./img.jpg', 'https://pulseclub.app'), true);
  assert.equal(isSameOriginUrl('https://pulseclub.app/img.jpg', 'https://pulseclub.app'), true);
  assert.equal(isSameOriginUrl('https://cdn.other.com/img.jpg', 'https://pulseclub.app'), false);
  assert.equal(isSameOriginUrl('//cdn.other.com/img.jpg', 'https://pulseclub.app'), false);
});

test('selectLruEvictionKeys returns only the oldest overflow keys', () => {
  assert.deepEqual(selectLruEvictionKeys(['a', 'b', 'c'], 3), []);
  assert.deepEqual(selectLruEvictionKeys(['a', 'b', 'c'], 5), []);
  assert.deepEqual(selectLruEvictionKeys(['a', 'b', 'c', 'd', 'e'], 3), ['a', 'b']);
  assert.deepEqual(selectLruEvictionKeys(['a', 'b'], 0), ['a', 'b']);
});

test('buildPrefetchPlan prioritizes current slide, upcoming slides, then previous slide without duplicates', () => {
  const urls = ['/1.jpg', '/2.jpg', '/3.jpg', '/4.jpg', '/5.jpg', '/3.jpg'];
  assert.deepEqual(
    buildPrefetchPlan(urls, 2, 2, 1),
    ['/3.jpg', '/4.jpg', '/5.jpg', '/2.jpg']
  );
  assert.deepEqual(
    buildPrefetchPlan(['data:image/png;base64,x', '/a.jpg', null, '/b.jpg'], 0, 2, 1),
    ['/a.jpg', '/b.jpg']
  );
  assert.deepEqual(buildPrefetchPlan([], 0), []);
});

test('shouldSkipPrefetch respects saveData and slow 2g connections', () => {
  assert.equal(shouldSkipPrefetch(null), false);
  assert.equal(shouldSkipPrefetch({ saveData: false, effectiveType: '4g' }), false);
  assert.equal(shouldSkipPrefetch({ saveData: true, effectiveType: '4g' }), true);
  assert.equal(shouldSkipPrefetch({ effectiveType: '2g' }), true);
  assert.equal(shouldSkipPrefetch({ effectiveType: 'slow-2g' }), true);
  assert.equal(shouldSkipPrefetch({ effectiveType: '3g' }), false);
});
