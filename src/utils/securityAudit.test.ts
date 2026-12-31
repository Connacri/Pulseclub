import assert from 'node:assert/strict';
import test from 'node:test';
import { isSafeMediaUrl, isValidExternalUrl } from './urlSafety';
import {
  checkClientRateLimit,
  isHoneypotTriggered,
  resetClientRateLimit,
} from './abuseGuard';
import {
  getAnalyticsConsent,
  hasAnalyticsConsent,
  setAnalyticsConsent,
} from './consent';
import { buildMembersCsv, validateImportedDatabase } from './logic';
import type { Member } from '../types/pulseclub';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
}

test('buildMembersCsv neutralizes formula injection payloads', () => {
  const members: Member[] = [
    {
      id: 'm1',
      memberCode: '=1+1',
      fullName: '@SUM(A1:A2)',
      email: '+malicious@example.com',
      phone: '-0555123456',
      emergencyContact: 'test',
      clubId: 'c1',
      disciplines: ['Fitness'],
      planType: 'mensuel',
      startDate: '2026-01-01',
      endDate: '2026-02-01',
      status: 'actif',
      performanceScore: 80,
      sessionsGoalPerWeek: 3,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
  ];
  const csv = buildMembersCsv(members, { c1: '\tClub' });
  assert.ok(csv.includes('"\'=1+1"'));
  assert.ok(csv.includes('"\'@SUM(A1:A2)"'));
  assert.ok(csv.includes('"\'+malicious@example.com"'));
  assert.ok(csv.includes('"\'-0555123456"'));
  assert.ok(csv.includes('"\'\tClub"'));
});

test('isValidExternalUrl strictly requires https:// and blocks unsafe schemes', () => {
  assert.equal(isValidExternalUrl('https://pulseclub.example/promo'), true);
  assert.equal(isValidExternalUrl('http://insecure.example/promo'), false);
  assert.equal(isValidExternalUrl('javascript:alert(1)'), false);
  assert.equal(isValidExternalUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isValidExternalUrl('#section'), false);
  assert.equal(isValidExternalUrl(''), false);
  assert.equal(isSafeMediaUrl('/images/sports/ok.webp'), true);
  assert.equal(isSafeMediaUrl('//evil.example/x.png'), false);
  assert.equal(isSafeMediaUrl('http://insecure.example/x.png'), false);
});

test('validateImportedDatabase rejects non-object elements, arrays, and bad settings', () => {
  assert.equal(validateImportedDatabase([]), false);
  assert.equal(
    validateImportedDatabase({
      clubs: ['bad'],
      members: [],
      payments: [],
      events: [],
      prepaidCards: [],
      settings: {},
    }),
    false
  );
  assert.equal(
    validateImportedDatabase({
      clubs: [],
      members: [null],
      payments: [],
      events: [],
      prepaidCards: [],
      settings: {},
    }),
    false
  );
  assert.equal(
    validateImportedDatabase({
      clubs: [],
      members: [],
      payments: [],
      events: [],
      prepaidCards: [],
      settings: [],
    }),
    false
  );
  assert.equal(
    validateImportedDatabase({
      clubs: [{ id: 'c1' }],
      members: [],
      payments: [],
      events: [],
      prepaidCards: [],
      settings: { currency: 'DZD' },
    }),
    true
  );
});

test('abuseGuard rate-limits rapid submissions and detects honeypots', () => {
  const key = 'test-bucket-audit';
  resetClientRateLimit(key);
  const t0 = 1_000_000;
  assert.equal(checkClientRateLimit(key, 3, 60_000, t0).allowed, true);
  assert.equal(checkClientRateLimit(key, 3, 60_000, t0 + 100).allowed, true);
  assert.equal(checkClientRateLimit(key, 3, 60_000, t0 + 200).allowed, true);
  const blocked = checkClientRateLimit(key, 3, 60_000, t0 + 300);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec > 0);
  assert.equal(checkClientRateLimit(key, 3, 60_000, t0 + 61_000).allowed, true);

  assert.equal(isHoneypotTriggered(''), false);
  assert.equal(isHoneypotTriggered('   '), false);
  assert.equal(isHoneypotTriggered('https://spam-bot.example'), true);
});

test('consent manager defaults to pending and gates analytics strictly', () => {
  const storage = createMemoryStorage();
  assert.equal(getAnalyticsConsent(storage), 'pending');
  assert.equal(hasAnalyticsConsent(storage), false);

  setAnalyticsConsent('denied', storage);
  assert.equal(getAnalyticsConsent(storage), 'denied');
  assert.equal(hasAnalyticsConsent(storage), false);

  setAnalyticsConsent('granted', storage);
  assert.equal(getAnalyticsConsent(storage), 'granted');
  assert.equal(hasAnalyticsConsent(storage), true);
});
