import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeExchangeNotifications } from './exchangeNotifications';
import {
  backfillClubOwners,
  isCoachProfileIncomplete,
  materializeApprovedCoaches,
} from './clubScope';

test('notifications cloud : bon destinataire, sans doublon', () => {
  const data: any = {
    stages: [{ id: 's1', creatorUid: 'org', title: 'T', format: 'stage', clubName: 'C', date: 'd', createdAt: 'c' }],
    applications: [{ id: 'a1', organizerUid: 'org', applicantUid: 'x', status: 'en_attente', stageTitle: 'T', applicantName: 'N', createdAt: 'c' }],
    notices: [],
  };
  const organizer = mergeExchangeNotifications({ notifications: [] } as any, 'org', data);
  assert.deepEqual(organizer.notifications.map((n) => n.id), ['ap:a1:new']);
  assert.equal(mergeExchangeNotifications(organizer, 'org', data), organizer);
});

test('la demande validée fait foi pour le propriétaire du club', () => {
  const db: any = { clubs: [{ id: 'c', ownerUid: 'admin' }], clubRoleRequests: [{ status: 'valide', clubId: 'c', userId: 'gerant' }] };
  assert.equal(backfillClubOwners(db).clubs[0].ownerUid, 'gerant');
});

test('materializeApprovedCoaches crée une fiche coach active même si le profil est incomplet et reste idempotent', () => {
  const db: any = {
    coaches: [],
    roleRequests: [
      {
        id: 'rr-1',
        userId: 'uid-coach-1',
        applicantName: 'Nadia Test',
        email: 'nadia@example.com',
        currentRole: 'visiteur',
        requestedRole: 'coach',
        targetType: 'club',
        targetId: 'club-oran',
        status: 'valide',
        requestedAt: '2026-12-30T10:00:00.000Z',
        reviewedAt: '2026-12-30T11:00:00.000Z',
        reviewedBy: 'club@example.com',
      },
      {
        id: 'rr-2',
        userId: 'uid-coach-2',
        applicantName: 'Karim Indep',
        email: 'karim@example.com',
        currentRole: 'visiteur',
        requestedRole: 'coach',
        status: 'valide',
        requestedAt: '2026-12-30T10:00:00.000Z',
      },
      {
        id: 'rr-pending',
        userId: 'uid-pending',
        applicantName: 'En Attente',
        email: 'wait@example.com',
        currentRole: 'visiteur',
        requestedRole: 'coach',
        status: 'en_attente',
        requestedAt: '2026-12-30T10:00:00.000Z',
      },
    ],
  };

  const materialized = materializeApprovedCoaches(db);
  const coaches = materialized.coaches || [];
  assert.equal(coaches.length, 2);
  assert.equal(coaches[0].ownerUid, 'uid-coach-1');
  assert.equal(coaches[0].primaryClubId, 'club-oran');
  assert.deepEqual(coaches[0].clubIds, ['club-oran']);
  assert.equal(coaches[0].affiliationType, 'club');
  assert.equal(coaches[0].status, 'valide');
  assert.equal(coaches[0].isPublic, true);
  assert.equal(isCoachProfileIncomplete(coaches[0]), true);

  assert.equal(coaches[1].ownerUid, 'uid-coach-2');
  assert.equal(coaches[1].affiliationType, 'independant');
  assert.equal(coaches[1].status, 'valide');
  assert.equal(coaches[1].isPublic, true);

  // Strictly idempotent (exact same reference)
  assert.equal(materializeApprovedCoaches(materialized), materialized);
});

test('materializeApprovedCoaches complète ownerUid et affiliation sans écraser le statut ou la bio', () => {
  const db: any = {
    coaches: [
      {
        id: 'coach-existing',
        name: 'Yacine',
        email: 'yacine@example.com',
        phone: '',
        primaryClubId: '',
        specialties: ['Boxe'],
        weeklyHoursTarget: 16,
        bio: 'Coach certifié',
        worksOnHolidays: false,
        status: 'suspendu',
        isPublic: false,
      },
    ],
    roleRequests: [
      {
        id: 'rr-3',
        userId: 'uid-yacine',
        applicantName: 'Yacine',
        email: 'yacine@example.com',
        currentRole: 'visiteur',
        requestedRole: 'coach',
        targetType: 'club',
        targetId: 'club-oran',
        status: 'valide',
        requestedAt: '2026-12-30T10:00:00.000Z',
      },
    ],
  };

  const next = materializeApprovedCoaches(db);
  const nextCoaches = next.coaches || [];
  assert.equal(nextCoaches.length, 1);
  assert.equal(nextCoaches[0].ownerUid, 'uid-yacine');
  assert.deepEqual(nextCoaches[0].clubIds, ['club-oran']);
  assert.equal(nextCoaches[0].primaryClubId, 'club-oran');
  assert.equal(nextCoaches[0].bio, 'Coach certifié');
  assert.equal(nextCoaches[0].status, 'suspendu');
  assert.equal(nextCoaches[0].isPublic, false);
  assert.equal(isCoachProfileIncomplete(nextCoaches[0]), false);
});

