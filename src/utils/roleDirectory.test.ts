import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRoleAssignmentId,
  buildRoleSummaryCounts,
  deriveRoleAssignments,
  detectUserRoles,
  filterRoleAssignments,
  normalizeCoachAffiliation,
  normalizeModerationStatus,
} from './roleDirectory';
import type { PulseClubDatabase } from '../types/pulseclub';

test('normalizeModerationStatus unifie les statuts hétérogènes', () => {
  assert.equal(normalizeModerationStatus('actif'), 'valide');
  assert.equal(normalizeModerationStatus('active'), 'valide');
  assert.equal(normalizeModerationStatus('acceptee'), 'valide');
  assert.equal(normalizeModerationStatus('refuse'), 'refusee');
  assert.equal(normalizeModerationStatus('en_revue'), 'en_attente');
  assert.equal(normalizeModerationStatus('expire_bientot'), 'suspendu');
  assert.equal(normalizeModerationStatus(undefined, 'valide'), 'valide');
});

test('normalizeCoachAffiliation unifie primaryClubId empty vs independent et clubIds', () => {
  assert.deepEqual(
    normalizeCoachAffiliation({ primaryClubId: 'independent', clubIds: [], affiliationType: 'independant' }),
    { primaryClubId: '', clubIds: [], affiliationType: 'independant' }
  );
  assert.deepEqual(
    normalizeCoachAffiliation({ primaryClubId: '', clubIds: ['club-a', 'club-a', 'club-b'] }),
    { primaryClubId: 'club-a', clubIds: ['club-a', 'club-b'], affiliationType: 'club' }
  );
});

test('deriveRoleAssignments fusionne demandes et entités sans doublons et garde les coachs incomplets', () => {
  const db = {
    clubs: [
      {
        id: 'club-1',
        ownerUid: 'u-club',
        name: 'Pulse Alger',
        city: 'Alger',
        address: 'Rue Didouche',
        phone: '+213 21 00 00 00',
        capacity: 150,
        disciplines: ['Fitness'],
        openingHours: '06h-23h',
        imageUrl: '',
        managerName: 'Karim',
        rating: 4.8,
        isPublic: true,
        moderationStatus: 'valide',
      },
    ],
    coaches: [
      {
        id: 'coach-1',
        ownerUid: 'u-coach-complete',
        name: 'Nadia',
        email: 'nadia@example.com',
        phone: '',
        primaryClubId: 'club-1',
        clubIds: ['club-1'],
        specialties: ['Yoga'],
        weeklyHoursTarget: 15,
        bio: 'Coach certifiée',
        status: 'valide',
        isPublic: true,
      },
      {
        id: 'coach-2',
        ownerUid: 'u-coach-paused',
        name: 'Yacine',
        email: 'yacine@example.com',
        phone: '',
        primaryClubId: 'independent',
        specialties: [],
        weeklyHoursTarget: 10,
        status: 'pause',
        isPublic: false,
      },
    ],
    roleRequests: [
      {
        id: 'rr-1',
        userId: 'u-coach-incomplete',
        applicantName: 'Amine',
        email: 'amine@example.com',
        currentRole: 'visiteur',
        requestedRole: 'coach',
        targetType: 'club',
        targetId: 'club-1',
        clubId: 'club-1',
        status: 'valide',
        requestedAt: '2026-12-01T10:00:00Z',
        reviewedAt: '2026-12-02T10:00:00Z',
      },
      {
        id: 'rr-2',
        userId: 'u-coach-complete',
        applicantName: 'Nadia',
        email: 'nadia@example.com',
        currentRole: 'client',
        requestedRole: 'coach',
        targetType: 'club',
        targetId: 'club-1',
        status: 'valide',
        requestedAt: '2026-11-01T10:00:00Z',
      },
    ],
    clubRoleRequests: [
      {
        id: 'cr-1',
        userId: 'u-club',
        applicantName: 'Karim',
        email: 'karim@example.com',
        clubId: 'club-1',
        clubName: 'Pulse Alger',
        status: 'valide',
        requestedAt: '2026-10-01T10:00:00Z',
      },
    ],
    members: [
      {
        id: 'mb-1',
        ownerUid: 'u-client',
        memberCode: 'MB-100',
        fullName: 'Sara',
        email: 'sara@example.com',
        phone: '',
        emergencyContact: '',
        clubId: 'club-1',
        disciplines: ['Fitness'],
        planType: 'mensuel',
        startDate: '2026-12-01',
        endDate: '2027-01-01',
        status: 'actif',
        approvalStatus: 'valide',
        performanceScore: 80,
        sessionsGoalPerWeek: 3,
        createdAt: '2026-12-01T00:00:00Z',
      },
    ],
  } as unknown as Partial<PulseClubDatabase>;

  const assignments = deriveRoleAssignments(db);
  // Nadia (entity + roleRequest) and Karim (entity + clubRoleRequest) are deduplicated
  const nadiaRows = assignments.filter((a) => a.userId === 'u-coach-complete' && a.role === 'coach');
  assert.equal(nadiaRows.length, 1);
  assert.equal(nadiaRows[0].entityId, 'coach-1');
  assert.equal(nadiaRows[0].profileComplete, true);

  const summary = buildRoleSummaryCounts(assignments);
  assert.equal(summary.byRole.coach, 3); // Nadia, Yacine (pause), Amine (incomplet)
  assert.equal(summary.activeByRole.coach, 2); // Nadia & Amine
  assert.equal(summary.incompleteCoaches, 1); // Amine
  assert.equal(summary.byRole.club, 1);
  assert.equal(summary.byRole.client, 1);

  // Filter checks
  const clubCoaches = filterRoleAssignments(assignments, { role: 'coach', clubId: 'club-1', onlyActive: true });
  assert.equal(clubCoaches.length, 2);

  const inactiveCoaches = filterRoleAssignments(assignments, { role: 'coach', onlyInactive: true });
  assert.equal(inactiveCoaches.length, 1);
  assert.equal(inactiveCoaches[0].displayName, 'Yacine');

  // Direct user role detection
  const detectedAmine = detectUserRoles(db, { userId: 'u-coach-incomplete' });
  assert.deepEqual(detectedAmine.activeRoles, ['coach']);
  assert.equal(detectedAmine.primaryRole, 'coach');

  // Deterministic ID
  assert.equal(buildRoleAssignmentId('u-coach-incomplete', 'coach'), 'u-coach-incomplete__coach');
});
