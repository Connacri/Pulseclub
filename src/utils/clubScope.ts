import type { PulseClubDatabase } from '../types/pulseclub';

/**
 * Vue en lecture seule de la base pour un espace Club : seules les données des
 * clubs possédés restent visibles. Ne jamais persister le résultat.
 */
export function scopeDatabaseForClub(
  db: PulseClubDatabase,
  ownedClubIds: ReadonlySet<string>
): PulseClubDatabase {
  const own = (id?: string | null) => Boolean(id && ownedClubIds.has(id));
  const inClub = (x: { clubId?: string; clubIds?: string[] }) =>
    own(x.clubId) || (x.clubIds || []).some((id) => own(id));
  const byClub = <T extends { clubId?: string }>(list?: T[]) => (list || []).filter((x) => own(x.clubId));

  const members = (db.members || []).filter(inClub);
  const memberIds = new Set(members.map((m) => m.id));
  const byMember = <T extends { memberId?: string }>(list?: T[]) =>
    (list || []).filter((x) => Boolean(x.memberId && memberIds.has(x.memberId)));

  return {
    ...db,
    clubs: (db.clubs || []).filter((c) => own(c.id)),
    coaches: (db.coaches || []).filter(
      (c) => own(c.primaryClubId) || (c.clubIds || []).some((id) => own(id))
    ),
    members,
    events: byClub(db.events),
    tournaments: byClub(db.tournaments),
    holidays: (db.holidays || []).filter((h) => !h.clubId || own(h.clubId)),
    enrollments: byClub(db.enrollments),
    coachApplications: byClub(db.coachApplications),
    membershipCoachingRequests: byClub(db.membershipCoachingRequests),
    payments: byClub(db.payments),
    attendance: byClub(db.attendance),
    groups: byClub(db.groups),
    catalogOrders: byClub(db.catalogOrders),
    extras: byClub(db.extras),
    prepaidCards: byMember(db.prepaidCards),
    performances: byMember(db.performances),
  };
}

/** La demande Club validée fait foi pour désigner le propriétaire. */
export function backfillClubOwners(db: PulseClubDatabase): PulseClubDatabase {
  const owners = new Map<string, string>();
  (db.clubRoleRequests || []).forEach((r) => {
    if (r.status === 'valide' && r.clubId && r.userId) owners.set(r.clubId, r.userId);
  });
  if (!(db.clubs || []).some((c) => owners.has(c.id) && c.ownerUid !== owners.get(c.id))) return db;
  return {
    ...db,
    clubs: db.clubs.map((c) => (owners.has(c.id) ? { ...c, ownerUid: owners.get(c.id) } : c)),
  };
}

/** Deterministic, Firestore-safe ID for a coach materialized from a validated role request. */
export function buildApprovedCoachId(source: { userId?: string; requestId: string }): string {
  const raw = (source.userId || source.requestId || 'nouveau')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return `coach-req-${raw || 'nouveau'}`;
}

/** True when a coach exists and is counted, but has not filled out bio/specialties/services yet. */
export function isCoachProfileIncomplete(coach: {
  bio?: string;
  specialties?: ReadonlyArray<string>;
  services?: ReadonlyArray<unknown>;
}): boolean {
  const hasBio = Boolean((coach.bio || '').trim());
  const hasSpecialties = Boolean(coach.specialties && coach.specialties.length > 0);
  const hasServices = Boolean(coach.services && coach.services.length > 0);
  return !hasBio && !hasSpecialties && !hasServices;
}

/**
 * Materializes a minimal active & publicly visible CoachProfile for every validated
 * `roleRequests` entry with `requestedRole === 'coach'` — even if the user has not
 * completed their coach profile yet. Returns the exact same `db` reference if nothing changed.
 */
export function materializeApprovedCoaches(db: PulseClubDatabase): PulseClubDatabase {
  const approvedCoachReqs = (db.roleRequests || []).filter(
    (r) => r.requestedRole === 'coach' && r.status === 'valide'
  );
  if (approvedCoachReqs.length === 0) return db;

  const norm = (val?: string | null) => (val || '').trim().toLowerCase();
  const nextCoaches = [...(db.coaches || [])];
  let changed = false;

  for (const req of approvedCoachReqs) {
    const reqEmail = norm(req.email);
    const reqName = norm(req.applicantName);
    const isClubCoach = req.targetType === 'club' && Boolean(req.targetId);
    const targetClubId = isClubCoach ? req.targetId! : '';

    const matchIdx = nextCoaches.findIndex((c) => {
      if (req.userId && c.ownerUid && c.ownerUid === req.userId) return true;
      if (reqEmail && norm(c.email) === reqEmail) return true;
      if (reqName && norm(c.name) === reqName) return true;
      return false;
    });

    if (matchIdx >= 0) {
      const existing = nextCoaches[matchIdx];
      const nextOwnerUid = existing.ownerUid || req.userId || undefined;
      const existingClubIds = Array.isArray(existing.clubIds) ? existing.clubIds : [];
      const needsClubLink =
        isClubCoach &&
        Boolean(targetClubId) &&
        existing.primaryClubId !== targetClubId &&
        !existingClubIds.includes(targetClubId);
      const needsOwner = Boolean(req.userId && !existing.ownerUid);

      if (needsOwner || needsClubLink) {
        const mergedClubIds = needsClubLink
          ? Array.from(new Set([...(existing.primaryClubId ? [existing.primaryClubId] : []), ...existingClubIds, targetClubId])).filter(Boolean)
          : existing.clubIds;
        nextCoaches[matchIdx] = {
          ...existing,
          ownerUid: nextOwnerUid,
          primaryClubId:
            needsClubLink && (!existing.primaryClubId || existing.primaryClubId === 'independent')
              ? targetClubId
              : existing.primaryClubId,
          clubIds: mergedClubIds,
          affiliationType:
            needsClubLink && !existing.affiliationType ? 'club' : existing.affiliationType,
        };
        changed = true;
      }
      continue;
    }

    const fallbackName =
      (req.applicantName || '').trim() ||
      (req.email ? req.email.split('@')[0] : '') ||
      'Coach';
    const ts = req.reviewedAt || req.requestedAt || new Date().toISOString();
    const newId = buildApprovedCoachId({ userId: req.userId, requestId: req.id });
    if (nextCoaches.some((c) => c.id === newId)) continue;

    nextCoaches.push({
      id: newId,
      ownerUid: req.userId || undefined,
      name: fallbackName,
      email: req.email || '',
      phone: req.phone || '',
      primaryClubId: targetClubId,
      clubIds: targetClubId ? [targetClubId] : [],
      affiliationType: isClubCoach ? 'club' : 'independant',
      specialties: req.discipline ? [req.discipline] : [],
      weeklyHoursTarget: 16,
      bio: req.message || '',
      worksOnHolidays: false,
      acceptsNewClients: true,
      status: 'valide',
      isPublic: true,
      validatedByClubId: targetClubId || undefined,
      validatedBy: req.reviewedBy,
      validatedAt: ts,
      lastUpdatedAt: ts,
      scheduleUpdatedAt: ts,
    });
    changed = true;
  }

  return changed ? { ...db, coaches: nextCoaches } : db;
}
