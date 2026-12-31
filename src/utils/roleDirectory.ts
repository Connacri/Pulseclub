import type {
  AppRole,
  Club,
  CoachProfile,
  Member,
  ModerationStatus,
  PulseClubDatabase,
  RoleAssignment,
  RoleProfileEntry,
} from '../types/pulseclub';
import { isCoachProfileIncomplete } from './clubScope';

export const VALID_APP_ROLES: readonly AppRole[] = [
  'admin',
  'club',
  'coach',
  'client',
  'extra',
  'visiteur',
];

const ROLE_PRIORITY: Record<AppRole, number> = {
  admin: 6,
  club: 5,
  coach: 4,
  extra: 3,
  client: 2,
  visiteur: 1,
};

const STATUS_RANK: Record<ModerationStatus, number> = {
  valide: 6,
  pause: 5,
  en_attente: 4,
  suspendu: 3,
  refusee: 2,
  revoque: 1,
};

export function normalizeTextKey(value?: string | null): string {
  return (value || '').trim().toLowerCase();
}

export function sanitizeRoleKey(raw: string): string {
  return (
    raw
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 96) || 'unknown'
  );
}

/**
 * Deterministic ID for `role_assignments/{id}` so every (user, role) pair maps
 * to a single canonical document with zero duplicates.
 */
export function buildRoleAssignmentId(identityKey: string, role: AppRole): string {
  return `${sanitizeRoleKey(identityKey)}__${role}`.slice(0, 128);
}

/**
 * Maps legacy / mixed statuses (`actif`, `active`, `acceptee`, `refuse`, etc.)
 * onto the single canonical `ModerationStatus` enum used across all collections.
 */
export function normalizeModerationStatus(
  raw: unknown,
  fallback: ModerationStatus = 'en_attente'
): ModerationStatus {
  const s = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (!s) return fallback;
  if (s === 'valide' || s === 'validé' || s === 'actif' || s === 'active' || s === 'acceptee' || s === 'acceptée' || s === 'approuve') {
    return 'valide';
  }
  if (s === 'en_attente' || s === 'en_revue' || s === 'en_attente_coach' || s === 'pending') {
    return 'en_attente';
  }
  if (s === 'pause' || s === 'en_pause') return 'pause';
  if (s === 'suspendu' || s === 'suspendue' || s === 'expire' || s === 'expire_bientot') {
    return 'suspendu';
  }
  if (s === 'refusee' || s === 'refuse' || s === 'refusée' || s === 'rejete') {
    return 'refusee';
  }
  if (s === 'revoque' || s === 'revoquee' || s === 'révoqué') return 'revoque';
  return fallback;
}

export function isRoleStatusActive(status?: string | null): boolean {
  return normalizeModerationStatus(status, 'en_attente') === 'valide';
}

/**
 * Normalizes legacy coach club affiliation (`''` vs `'independent'` vs `clubIds[]`).
 */
export function normalizeCoachAffiliation(coach: {
  primaryClubId?: string | null;
  clubIds?: ReadonlyArray<string>;
  affiliationType?: string | null;
}): {
  primaryClubId: string;
  clubIds: string[];
  affiliationType: 'club' | 'independant';
} {
  const cleanPrimary =
    coach.primaryClubId &&
    coach.primaryClubId.trim() &&
    coach.primaryClubId.trim().toLowerCase() !== 'independent'
      ? coach.primaryClubId.trim()
      : '';
  const uniqueIds = Array.from(
    new Set(
      [
        ...(cleanPrimary ? [cleanPrimary] : []),
        ...(Array.isArray(coach.clubIds) ? coach.clubIds : []),
      ]
        .map((id) => (typeof id === 'string' ? id.trim() : ''))
        .filter((id) => id.length > 0 && id.toLowerCase() !== 'independent')
    )
  ).slice(0, 12);
  const resolvedPrimary = cleanPrimary || uniqueIds[0] || '';
  const affiliationType: 'club' | 'independant' =
    resolvedPrimary.length > 0 || coach.affiliationType === 'club' || coach.affiliationType === 'mixte'
      ? 'club'
      : 'independant';

  return {
    primaryClubId: resolvedPrimary,
    clubIds: uniqueIds,
    affiliationType,
  };
}

function normalizeMemberClubIds(member: {
  clubId?: string | null;
  clubIds?: ReadonlyArray<string>;
}): { clubId: string; clubIds: string[] } {
  const cleanPrimary = (member.clubId || '').trim();
  const clubIds = Array.from(
    new Set(
      [
        ...(cleanPrimary ? [cleanPrimary] : []),
        ...(Array.isArray(member.clubIds) ? member.clubIds : []),
      ]
        .map((id) => (typeof id === 'string' ? id.trim() : ''))
        .filter(Boolean)
    )
  ).slice(0, 12);
  return {
    clubId: cleanPrimary || clubIds[0] || '',
    clubIds,
  };
}

function isClubRecordComplete(club: Partial<Club>): boolean {
  return Boolean((club.name || '').trim() && (club.city || '').trim() && (club.address || '').trim());
}

function mergeRoleAssignment(existing: RoleAssignment, incoming: RoleAssignment): RoleAssignment {
  const existingFromEntity = existing.entityCollection !== '' && existing.entityId !== '';
  const incomingFromEntity = incoming.entityCollection !== '' && incoming.entityId !== '';

  // Prefer entity-backed records for completeness/visibility, and latest/higher-priority status.
  const existingTime = existing.updatedAt || '';
  const incomingTime = incoming.updatedAt || '';
  const incomingNewer =
    incomingTime && existingTime
      ? incomingTime > existingTime
      : STATUS_RANK[incoming.status] >= STATUS_RANK[existing.status];

  const chosenStatus = incomingNewer
    ? incoming.status
    : existing.status;

  const isActive = chosenStatus === 'valide';
  const mergedClubIds = Array.from(new Set([...existing.clubIds, ...incoming.clubIds]))
    .filter(Boolean)
    .slice(0, 12);
  const entityCollection = incomingFromEntity
    ? incoming.entityCollection
    : existingFromEntity
    ? existing.entityCollection
    : incoming.entityCollection || existing.entityCollection;
  const entityId = incomingFromEntity
    ? incoming.entityId
    : existingFromEntity
    ? existing.entityId
    : incoming.entityId || existing.entityId;

  const isPublic =
    isActive &&
    (incoming.role === 'club' || incoming.role === 'coach') &&
    (incomingFromEntity
      ? incoming.isPublic
      : existingFromEntity
      ? existing.isPublic
      : incoming.isPublic || existing.isPublic);

  return {
    ...existing,
    ...incoming,
    id: existing.userId ? buildRoleAssignmentId(existing.userId, existing.role) : existing.id,
    userId: existing.userId || incoming.userId,
    emailLower: existing.emailLower || incoming.emailLower,
    displayName: incoming.displayName || existing.displayName,
    status: chosenStatus,
    isActive,
    isPublic,
    profileComplete: existing.profileComplete || incoming.profileComplete,
    clubId: existing.clubId || incoming.clubId || mergedClubIds[0] || '',
    clubIds: mergedClubIds,
    entityCollection,
    entityId,
    source: incomingFromEntity ? incoming.source : existing.source,
    sourceId: incomingFromEntity ? incoming.sourceId : existing.sourceId,
    reviewedBy: incoming.reviewedBy || existing.reviewedBy,
    reviewedAt: incoming.reviewedAt || existing.reviewedAt,
    moderationReason: chosenStatus === 'valide' ? undefined : incoming.moderationReason || existing.moderationReason,
    updatedAt: incomingTime >= existingTime ? incomingTime || existingTime : existingTime,
  };
}

/**
 * Derives the single canonical, deduplicated list of ALL role assignments
 * across clubs, coaches, members, role requests, club role requests, and
 * optional role_profiles. Works identically whether a coach has finished their
 * profile or not, and whether an assignment is active, pending, or inactive.
 */
export function deriveRoleAssignments(
  db: Partial<PulseClubDatabase>,
  extraRoleProfiles: RoleProfileEntry[] = []
): RoleAssignment[] {
  const byId = new Map<string, RoleAssignment>();
  const emailRoleToId = new Map<string, string>();

  const upsert = (entry: RoleAssignment) => {
    let targetKey = entry.id;
    const emailRoleKey = entry.emailLower ? `${entry.emailLower}__${entry.role}` : '';

    if (!byId.has(targetKey) && emailRoleKey && emailRoleToId.has(emailRoleKey)) {
      targetKey = emailRoleToId.get(emailRoleKey)!;
    }

    const existing = byId.get(targetKey);
    if (existing) {
      const merged = mergeRoleAssignment(existing, entry);
      if (merged.id !== targetKey) {
        byId.delete(targetKey);
        byId.set(merged.id, merged);
        if (emailRoleKey) emailRoleToId.set(emailRoleKey, merged.id);
      } else {
        byId.set(targetKey, merged);
      }
    } else {
      byId.set(entry.id, entry);
      if (emailRoleKey) emailRoleToId.set(emailRoleKey, entry.id);
    }
  };

  // 1. Club role requests (canonical requestedRole: 'club')
  for (const cr of db.clubRoleRequests || []) {
    const emailLower = normalizeTextKey(cr.email);
    const idKey = cr.userId || emailLower || cr.id;
    const status = normalizeModerationStatus(cr.status, 'en_attente');
    const clubId = (cr.clubId || '').trim();
    upsert({
      id: buildRoleAssignmentId(idKey, 'club'),
      userId: cr.userId,
      emailLower: emailLower || undefined,
      displayName: (cr.applicantName || cr.clubName || 'Club').trim(),
      role: 'club',
      status,
      isActive: status === 'valide',
      isPublic: false,
      profileComplete: Boolean(cr.verificationDossier?.isComplete),
      clubId,
      clubIds: clubId ? [clubId] : [],
      entityCollection: clubId ? 'clubs' : '',
      entityId: clubId,
      source: 'club_role_request',
      sourceId: cr.id,
      reviewedBy: cr.reviewedBy,
      reviewedAt: cr.reviewedAt,
      moderationReason: cr.moderationReason,
      updatedAt: cr.reviewedAt || cr.requestedAt,
    });
  }

  // 2. General role requests (coach / client / extra / club)
  for (const req of db.roleRequests || []) {
    if (req.requestedRole === 'visiteur' || req.requestedRole === 'admin') continue;
    const emailLower = normalizeTextKey(req.email);
    const idKey = req.userId || emailLower || req.id;
    const status = normalizeModerationStatus(req.status, 'en_attente');
    const rawClubId =
      (req.clubId || '').trim() ||
      (req.targetType === 'club' ? (req.targetId || '').trim() : '');
    const clubId = rawClubId.toLowerCase() === 'independent' ? '' : rawClubId;
    upsert({
      id: buildRoleAssignmentId(idKey, req.requestedRole),
      userId: req.userId,
      emailLower: emailLower || undefined,
      displayName: (req.applicantName || emailLower || req.requestedRole).trim(),
      role: req.requestedRole,
      status,
      isActive: status === 'valide',
      isPublic: status === 'valide' && req.requestedRole === 'coach',
      profileComplete: false,
      clubId,
      clubIds: clubId ? [clubId] : [],
      entityCollection:
        req.requestedRole === 'coach'
          ? 'coaches'
          : req.requestedRole === 'club'
          ? 'clubs'
          : req.requestedRole === 'client'
          ? 'members'
          : '',
      entityId: '',
      source: 'role_request',
      sourceId: req.id,
      reviewedBy: req.reviewedBy,
      reviewedAt: req.reviewedAt,
      moderationReason: req.moderationReason,
      updatedAt: req.reviewedAt || req.requestedAt,
    });
  }

  // 3. Materialized Clubs
  for (const club of db.clubs || []) {
    const status = normalizeModerationStatus(
      club.moderationStatus,
      club.isPublic === false ? 'en_attente' : 'valide'
    );
    const idKey = club.ownerUid || `club_${club.id}`;
    upsert({
      id: buildRoleAssignmentId(idKey, 'club'),
      userId: club.ownerUid,
      displayName: (club.managerName || club.name || 'Club').trim(),
      role: 'club',
      status,
      isActive: status === 'valide',
      isPublic: club.isPublic !== false && status === 'valide',
      profileComplete: isClubRecordComplete(club),
      clubId: club.id,
      clubIds: [club.id],
      entityCollection: 'clubs',
      entityId: club.id,
      source: 'entity',
      sourceId: club.id,
      reviewedBy: club.validatedBy,
      reviewedAt: club.validatedAt,
      moderationReason: club.moderationReason,
      updatedAt: club.lastUpdatedAt || club.validatedAt,
    });
  }

  // 4. Materialized Coaches (active, inactive, AND incomplete profiles!)
  for (const coach of db.coaches || []) {
    const status = normalizeModerationStatus(coach.status, 'valide');
    const emailLower = normalizeTextKey(coach.email);
    const idKey = coach.ownerUid || emailLower || `coach_${coach.id}`;
    const aff = normalizeCoachAffiliation(coach);
    upsert({
      id: buildRoleAssignmentId(idKey, 'coach'),
      userId: coach.ownerUid,
      emailLower: emailLower || undefined,
      displayName: (coach.name || 'Coach').trim(),
      role: 'coach',
      status,
      isActive: status === 'valide',
      isPublic: coach.isPublic !== false && status === 'valide',
      profileComplete: !isCoachProfileIncomplete(coach),
      clubId: aff.primaryClubId,
      clubIds: aff.clubIds,
      entityCollection: 'coaches',
      entityId: coach.id,
      source: 'entity',
      sourceId: coach.id,
      reviewedBy: coach.validatedBy,
      reviewedAt: coach.validatedAt,
      moderationReason: coach.moderationReason,
      updatedAt: coach.lastUpdatedAt || coach.validatedAt,
    });
  }

  // 5. Materialized Members (`client`)
  for (const member of db.members || []) {
    const status = normalizeModerationStatus(
      member.approvalStatus || member.status,
      'valide'
    );
    const emailLower = normalizeTextKey(member.email);
    const idKey = member.ownerUid || emailLower || `member_${member.id}`;
    const clubInfo = normalizeMemberClubIds(member);
    upsert({
      id: buildRoleAssignmentId(idKey, 'client'),
      userId: member.ownerUid,
      emailLower: emailLower || undefined,
      displayName: (member.fullName || 'Adhérent').trim(),
      role: 'client',
      status,
      isActive: status === 'valide',
      isPublic: false,
      profileComplete: Boolean(member.fullName && member.clubId),
      clubId: clubInfo.clubId,
      clubIds: clubInfo.clubIds,
      entityCollection: 'members',
      entityId: member.id,
      source: 'entity',
      sourceId: member.id,
      reviewedBy: member.validatedBy,
      reviewedAt: member.validatedAt,
      moderationReason: member.moderationReason,
      updatedAt: member.updatedAt || member.validatedAt || member.createdAt,
    });
  }

  // 6. Optional legacy `role_profiles` entries
  for (const rp of extraRoleProfiles) {
    if (rp.role === 'visiteur') continue;
    const status = normalizeModerationStatus(rp.status, 'valide');
    const idKey = rp.ownerUid || `rp_${rp.id}`;
    const clubId = (rp.clubId || '').trim();
    upsert({
      id: buildRoleAssignmentId(idKey, rp.role),
      userId: rp.ownerUid || undefined,
      displayName: (rp.displayName || 'Profil').trim(),
      role: rp.role,
      status,
      isActive: status === 'valide',
      isPublic: Boolean(rp.isPublic) && status === 'valide',
      profileComplete: Boolean((rp.bio || '').trim() || (rp.disciplines && rp.disciplines.length > 0)),
      clubId,
      clubIds: clubId ? [clubId] : [],
      entityCollection:
        rp.role === 'coach'
          ? 'coaches'
          : rp.role === 'club'
          ? 'clubs'
          : rp.role === 'client'
          ? 'members'
          : 'users',
      entityId: rp.id,
      source: 'role_profile',
      sourceId: rp.id,
      updatedAt: rp.updatedAt || rp.createdAt,
    });
  }

  return Array.from(byId.values()).sort((a, b) =>
    (b.updatedAt || '').localeCompare(a.updatedAt || '')
  );
}

/**
 * Single fast detector answering: "What roles does this user have right now?"
 * Always checks canonical `role_assignments` derived from every collection.
 */
export function detectUserRoles(
  db: Partial<PulseClubDatabase>,
  identity: { userId?: string; email?: string | null },
  extraAssignments: RoleAssignment[] = []
): {
  roles: AppRole[];
  activeRoles: AppRole[];
  primaryRole: AppRole;
  assignments: RoleAssignment[];
} {
  const uid = (identity.userId || '').trim();
  const emailLower = normalizeTextKey(identity.email);
  const all = [
    ...deriveRoleAssignments(db),
    ...extraAssignments,
  ];
  const matchedByRole = new Map<AppRole, RoleAssignment>();

  for (const item of all) {
    const uidMatch = Boolean(uid && item.userId && item.userId === uid);
    const emailMatch = Boolean(emailLower && item.emailLower && item.emailLower === emailLower);
    if (!uidMatch && !emailMatch) continue;
    const prev = matchedByRole.get(item.role);
    matchedByRole.set(item.role, prev ? mergeRoleAssignment(prev, item) : item);
  }

  const assignments = Array.from(matchedByRole.values()).sort(
    (a, b) => (ROLE_PRIORITY[b.role] || 0) - (ROLE_PRIORITY[a.role] || 0)
  );
  const roles = assignments.map((a) => a.role);
  const activeRoles = assignments
    .filter((a) => a.isActive && a.role !== 'admin')
    .map((a) => a.role);
  const primaryRole: AppRole = activeRoles[0] || 'visiteur';

  return { roles, activeRoles, primaryRole, assignments };
}

export interface RoleAssignmentFilter {
  role?: AppRole | 'all';
  status?: ModerationStatus | 'all';
  onlyActive?: boolean;
  onlyInactive?: boolean;
  onlyPublic?: boolean;
  clubId?: string;
  profileComplete?: boolean;
  search?: string;
}

export function filterRoleAssignments(
  assignments: ReadonlyArray<RoleAssignment>,
  filter: RoleAssignmentFilter
): RoleAssignment[] {
  const q = normalizeTextKey(filter.search);
  return assignments.filter((a) => {
    if (filter.role && filter.role !== 'all' && a.role !== filter.role) return false;
    if (filter.status && filter.status !== 'all' && a.status !== filter.status) return false;
    if (filter.onlyActive && !a.isActive) return false;
    if (filter.onlyInactive && a.isActive) return false;
    if (filter.onlyPublic && !a.isPublic) return false;
    if (
      filter.clubId &&
      a.clubId !== filter.clubId &&
      !a.clubIds.includes(filter.clubId)
    ) {
      return false;
    }
    if (
      typeof filter.profileComplete === 'boolean' &&
      a.profileComplete !== filter.profileComplete
    ) {
      return false;
    }
    if (q) {
      const hay = `${a.displayName} ${a.emailLower || ''} ${a.role} ${a.clubId} ${a.entityId}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export interface RoleSummaryCounts {
  total: number;
  byRole: Record<AppRole, number>;
  activeByRole: Record<AppRole, number>;
  pendingTotal: number;
  inactiveTotal: number;
  incompleteCoaches: number;
}

export function buildRoleSummaryCounts(
  assignments: ReadonlyArray<RoleAssignment>
): RoleSummaryCounts {
  const empty = (): Record<AppRole, number> => ({
    admin: 0,
    club: 0,
    coach: 0,
    client: 0,
    extra: 0,
    visiteur: 0,
  });
  const byRole = empty();
  const activeByRole = empty();
  let pendingTotal = 0;
  let inactiveTotal = 0;
  let incompleteCoaches = 0;

  for (const a of assignments) {
    byRole[a.role] = (byRole[a.role] || 0) + 1;
    if (a.isActive) {
      activeByRole[a.role] = (activeByRole[a.role] || 0) + 1;
    } else {
      inactiveTotal += 1;
    }
    if (a.status === 'en_attente') pendingTotal += 1;
    if (a.role === 'coach' && a.isActive && !a.profileComplete) {
      incompleteCoaches += 1;
    }
  }

  return {
    total: assignments.length,
    byRole,
    activeByRole,
    pendingTotal,
    inactiveTotal,
    incompleteCoaches,
  };
}

/**
 * Helper to build a single canonical RoleAssignment payload from a CoachProfile.
 */
export function buildRoleAssignmentFromCoach(coach: CoachProfile): RoleAssignment {
  const status = normalizeModerationStatus(coach.status, 'valide');
  const emailLower = normalizeTextKey(coach.email);
  const idKey = coach.ownerUid || emailLower || `coach_${coach.id}`;
  const aff = normalizeCoachAffiliation(coach);
  return {
    id: buildRoleAssignmentId(idKey, 'coach'),
    userId: coach.ownerUid,
    emailLower: emailLower || undefined,
    displayName: (coach.name || 'Coach').trim(),
    role: 'coach',
    status,
    isActive: status === 'valide',
    isPublic: coach.isPublic !== false && status === 'valide',
    profileComplete: !isCoachProfileIncomplete(coach),
    clubId: aff.primaryClubId,
    clubIds: aff.clubIds,
    entityCollection: 'coaches',
    entityId: coach.id,
    source: 'entity',
    sourceId: coach.id,
    reviewedBy: coach.validatedBy,
    reviewedAt: coach.validatedAt,
    moderationReason: coach.moderationReason,
    updatedAt: coach.lastUpdatedAt || coach.validatedAt || new Date().toISOString(),
  };
}

/**
 * Helper to build a single canonical RoleAssignment payload from a Club.
 */
export function buildRoleAssignmentFromClub(club: Club): RoleAssignment {
  const status = normalizeModerationStatus(
    club.moderationStatus,
    club.isPublic === false ? 'en_attente' : 'valide'
  );
  const idKey = club.ownerUid || `club_${club.id}`;
  return {
    id: buildRoleAssignmentId(idKey, 'club'),
    userId: club.ownerUid,
    displayName: (club.managerName || club.name || 'Club').trim(),
    role: 'club',
    status,
    isActive: status === 'valide',
    isPublic: club.isPublic !== false && status === 'valide',
    profileComplete: isClubRecordComplete(club),
    clubId: club.id,
    clubIds: [club.id],
    entityCollection: 'clubs',
    entityId: club.id,
    source: 'entity',
    sourceId: club.id,
    reviewedBy: club.validatedBy,
    reviewedAt: club.validatedAt,
    moderationReason: club.moderationReason,
    updatedAt: club.lastUpdatedAt || club.validatedAt || new Date().toISOString(),
  };
}

/**
 * Helper to build a single canonical RoleAssignment payload from a Member.
 */
export function buildRoleAssignmentFromMember(member: Member): RoleAssignment {
  const status = normalizeModerationStatus(member.approvalStatus || member.status, 'valide');
  const emailLower = normalizeTextKey(member.email);
  const idKey = member.ownerUid || emailLower || `member_${member.id}`;
  const clubInfo = normalizeMemberClubIds(member);
  return {
    id: buildRoleAssignmentId(idKey, 'client'),
    userId: member.ownerUid,
    emailLower: emailLower || undefined,
    displayName: (member.fullName || 'Adhérent').trim(),
    role: 'client',
    status,
    isActive: status === 'valide',
    isPublic: false,
    profileComplete: Boolean(member.fullName && clubInfo.clubId),
    clubId: clubInfo.clubId,
    clubIds: clubInfo.clubIds,
    entityCollection: 'members',
    entityId: member.id,
    source: 'entity',
    sourceId: member.id,
    reviewedBy: member.validatedBy,
    reviewedAt: member.validatedAt,
    moderationReason: member.moderationReason,
    updatedAt: member.updatedAt || member.validatedAt || member.createdAt || new Date().toISOString(),
  };
}
