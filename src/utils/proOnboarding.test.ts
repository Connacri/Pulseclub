import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildAdherentPublicPreview,
  buildClubPublicPreview,
  buildCoachPublicPreview,
  buildRoleRequestPayloadFromAdherentDraft,
  buildRoleRequestPayloadFromClubDraft,
  buildRoleRequestPayloadFromCoachDraft,
  clearProDraft,
  consumePendingProTrackAfterAuth,
  createEmptyAdherentDraft,
  createEmptyClubDraft,
  createEmptyCoachDraft,
  getAdherentOnboardingChecklist,
  getClubOnboardingChecklist,
  getCoachOnboardingChecklist,
  getProAnalyticsLog,
  getResumableProTrack,
  loadProOnboardingStore,
  PRO_ONBOARDING_STORAGE_KEY,
  readPendingProTrackAfterAuth,
  sanitizeAnalyticsMeta,
  saveAdherentDraft,
  saveClubDraft,
  saveCoachDraft,
  setPendingProTrackAfterAuth,
  trackProOnboardingEvent,
  validateAdherentOnboardingStep,
  validateClubOnboardingStep,
  validateCoachOnboardingStep,
} from './proOnboarding';
import { setAnalyticsConsent } from './consent';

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

test('Club draft save, timestamp guard, and never self-assigns verified status', () => {
  const storage = createMemoryStorage();
  const newer = {
    ...createEmptyClubDraft('uid-1'),
    name: 'Pulse Arena',
    city: 'Alger',
    disciplines: ['Fitness & Cardio'],
    status: 'verifie' as const,
    updatedAt: '2026-12-27T12:00:00.000Z',
  };
  const first = saveClubDraft(newer, storage);
  assert.equal(first.saved, true);
  assert.equal(first.store.club?.status, 'brouillon');

  const older = {
    ...newer,
    name: 'Stale Name',
    updatedAt: '2026-12-27T11:00:00.000Z',
  };
  const second = saveClubDraft(older, storage);
  assert.equal(second.saved, false);
  assert.equal(loadProOnboardingStore(storage).club?.name, 'Pulse Arena');
});

test('Corrupt localStorage JSON falls back safely to empty store', () => {
  const storage = createMemoryStorage();
  storage.setItem(PRO_ONBOARDING_STORAGE_KEY, '{invalid-json');
  const loaded = loadProOnboardingStore(storage);
  assert.equal(loaded.version, 1);
  assert.equal(loaded.club, undefined);
  assert.equal(loaded.coach, undefined);
});

test('Pending track persists across auth and clears on consume', () => {
  const storage = createMemoryStorage();
  setPendingProTrackAfterAuth('coach', storage);
  assert.equal(readPendingProTrackAfterAuth(storage), 'coach');
  assert.equal(consumePendingProTrackAfterAuth(storage), 'coach');
  assert.equal(readPendingProTrackAfterAuth(storage), null);
});

test('Resume draft picks active track and respects ownerUid isolation', () => {
  const storage = createMemoryStorage();
  saveClubDraft(
    {
      ...createEmptyClubDraft('uid-1'),
      name: 'Club Atlas',
      city: 'Oran',
      disciplines: ['Padel'],
      updatedAt: '2026-12-27T10:00:00.000Z',
    },
    storage
  );
  saveCoachDraft(
    {
      ...createEmptyCoachDraft('uid-2'),
      fullName: 'Karim Benali',
      city: 'Alger',
      updatedAt: '2026-12-27T12:00:00.000Z',
    },
    storage
  );
  const store = loadProOnboardingStore(storage);
  assert.equal(getResumableProTrack(store, 'uid-1')?.track, 'club');
  assert.equal(getResumableProTrack(store, 'uid-2')?.track, 'coach');

  clearProDraft('coach', storage);
  assert.equal(getResumableProTrack(loadProOnboardingStore(storage), 'uid-1')?.track, 'club');
});

test('Club and Coach progressive validation keeps optional steps unblocked', () => {
  const club = createEmptyClubDraft();
  assert.ok(validateClubOnboardingStep(club, 0).name);
  assert.ok(validateClubOnboardingStep(club, 0).city);
  assert.ok(validateClubOnboardingStep(club, 0).disciplines);
  assert.deepEqual(validateClubOnboardingStep(club, 2), {}); // visuals optional
  assert.deepEqual(validateClubOnboardingStep(club, 3), {}); // activities optional

  const coach = createEmptyCoachDraft();
  assert.ok(validateCoachOnboardingStep(coach, 0).fullName);
  assert.ok(validateCoachOnboardingStep(coach, 0).city);
  assert.ok(validateCoachOnboardingStep(coach, 1).disciplines);
  assert.ok(validateCoachOnboardingStep(coach, 2).services);
  assert.deepEqual(validateCoachOnboardingStep(coach, 3), {}); // availability & rate optional

  const indepReady = {
    ...coach,
    fullName: 'Nadia Haddad',
    city: 'Béjaïa',
    disciplines: ['Yoga'],
    services: ['individuel' as const],
    affiliation: 'independant' as const,
  };
  assert.deepEqual(validateCoachOnboardingStep(indepReady, 4), {});
  const clubMissing = { ...indepReady, affiliation: 'club' as const, clubIds: [] };
  assert.ok(validateCoachOnboardingStep(clubMissing, 4).clubIds);
});

test('Public previews omit private contact info and verification docs', () => {
  const clubPreview = buildClubPublicPreview({
    ...createEmptyClubDraft(),
    name: 'Apex Club',
    city: 'Alger',
    phone: '0555123456',
    address: '12 Rue Privée',
    managerName: 'Directeur Privé',
    disciplines: ['CrossFit'],
  }) as Record<string, unknown>;
  assert.equal('phone' in clubPreview, false);
  assert.equal('address' in clubPreview, false);
  assert.equal('managerName' in clubPreview, false);
  assert.equal('verificationDossier' in clubPreview, false);

  const coachPreview = buildCoachPublicPreview({
    ...createEmptyCoachDraft(),
    fullName: 'Sami Coach',
    city: 'Constantine',
    disciplines: ['Boxe'],
    services: ['individuel'],
    certifications: 'Diplôme d’État secret',
  }) as Record<string, unknown>;
  assert.equal('certifications' in coachPreview, false);
  assert.equal('email' in coachPreview, false);
  assert.equal('phone' in coachPreview, false);
});

test('Checklists and RoleRequest payloads map accurately for both independent coach and club', () => {
  const clubDraft = {
    ...createEmptyClubDraft('uid-1'),
    name: 'Énergie Sport',
    city: 'Setif',
    disciplines: ['Fitness & Cardio', 'Natation'],
    phone: '0550112233',
  };
  const clubChecklist = getClubOnboardingChecklist(clubDraft);
  assert.equal(clubChecklist.requiredDone, true);
  assert.ok(clubChecklist.percent >= 40);
  const clubPayload = buildRoleRequestPayloadFromClubDraft(clubDraft, { email: 'club@example.com' });
  assert.equal(clubPayload.requestedRole, 'club');
  assert.equal(clubPayload.targetType, 'admin');
  assert.equal(clubPayload.clubName, 'Énergie Sport');
  assert.equal(clubPayload.phone, '0550112233');

  const coachDraft = {
    ...createEmptyCoachDraft('uid-2'),
    fullName: 'Lina Mansouri',
    city: 'Alger',
    disciplines: ['Pilates'],
    services: ['individuel' as const, 'en_ligne' as const],
    affiliation: 'independant' as const,
  };
  const coachChecklist = getCoachOnboardingChecklist(coachDraft);
  assert.equal(coachChecklist.requiredDone, true);
  const coachPayload = buildRoleRequestPayloadFromCoachDraft(coachDraft, { email: 'lina@example.com' });
  assert.equal(coachPayload.requestedRole, 'coach');
  assert.equal(coachPayload.targetType, 'admin');
  assert.equal(coachPayload.clubId, undefined);
});

test('Privacy-safe analytics strips PII, passwords, docs, and coordinates', () => {
  const storage = createMemoryStorage();
  const clean = sanitizeAnalyticsMeta({
    track: 'coach',
    step: 2,
    disciplinesCount: 3,
    email: 'secret@example.com',
    phone: '0555998877',
    password: 'super-secret-password',
    lat: 36.75,
    lng: 3.05,
    documentUrl: 'https://private.example/doc.pdf',
  });
  assert.deepEqual(clean, { track: 'coach', step: 2, disciplinesCount: 3 });

  // Before consent is granted, no analytics event should be persisted.
  trackProOnboardingEvent('professional_profile_saved', { track: 'club', step: 1 }, storage);
  assert.equal(getProAnalyticsLog(storage).length, 0);

  setAnalyticsConsent('denied', storage);
  trackProOnboardingEvent('professional_profile_saved', { track: 'club', step: 1 }, storage);
  assert.equal(getProAnalyticsLog(storage).length, 0);

  setAnalyticsConsent('granted', storage);
  trackProOnboardingEvent(
    'professional_profile_saved',
    { track: 'club', step: 1, email: 'hidden@test.com', hasDraft: true },
    storage
  );
  const log = getProAnalyticsLog(storage);
  assert.equal(log.length, 1);
  assert.equal(log[0].event, 'professional_profile_saved');
  assert.equal('email' in log[0], false);
  assert.equal(log[0].hasDraft, true);
});

test('Adhérent draft persists safely, validates progressively, hides phone, and maps to client request', () => {
  const storage = createMemoryStorage();
  const empty = createEmptyAdherentDraft('uid-a');
  assert.ok(validateAdherentOnboardingStep(empty, 0).fullName);
  assert.ok(validateAdherentOnboardingStep(empty, 0).city);
  assert.ok(validateAdherentOnboardingStep(empty, 1).disciplines);
  assert.deepEqual(validateAdherentOnboardingStep(empty, 2), {}); // preferences optional

  const draft = {
    ...empty,
    fullName: 'Yasmine Kaci',
    city: 'Alger',
    disciplines: ['Fitness & Cardio'],
    goals: ['Remise en forme'],
    phone: '0555001122',
    updatedAt: '2026-12-27T13:00:00.000Z',
  };
  assert.equal(saveAdherentDraft(draft, storage).saved, true);
  assert.equal(getResumableProTrack(loadProOnboardingStore(storage), 'uid-a')?.track, 'adherent');

  const preview = buildAdherentPublicPreview(draft) as Record<string, unknown>;
  assert.equal('phone' in preview, false);
  assert.equal('email' in preview, false);

  const checklist = getAdherentOnboardingChecklist(draft);
  assert.equal(checklist.requiredDone, true);
  assert.ok(checklist.percent >= 60);

  const payloadFree = buildRoleRequestPayloadFromAdherentDraft(draft, { email: 'yasmine@example.com' });
  assert.equal(payloadFree.requestedRole, 'client');
  assert.equal(payloadFree.targetType, 'admin');

  const payloadClub = buildRoleRequestPayloadFromAdherentDraft({
    ...draft,
    affiliation: 'club',
    clubIds: ['club-1'],
    primaryClubName: 'Atlas Arena',
  });
  assert.equal(payloadClub.requestedRole, 'client');
  assert.equal(payloadClub.targetType, 'club');
  assert.equal(payloadClub.clubId, 'club-1');
});
