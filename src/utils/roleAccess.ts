import type { AdminView, AppRole, ClientView } from '../types/pulseclub';

/**
 * Publicly selectable roles across switchers, signup, and profile preferences.
 * The 'admin' role is intentionally excluded (hidden and auto-detected via Firebase).
 * The legacy 'extra' role is excluded because every connected user can advertise/partner.
 */
export const SELECTABLE_ROLES: ReadonlyArray<AppRole> = [
  'visiteur',
  'client',
  'coach',
  'club',
];

/**
 * Instant preview roles available exclusively to the Primary Founder (no validation required).
 */
export const FOUNDER_PREVIEW_ROLES: ReadonlyArray<{
  role: Exclude<AppRole, 'extra'>;
  shortLabel: string;
}> = [
  { role: 'admin', shortLabel: 'Admin' },
  { role: 'club', shortLabel: 'Club' },
  { role: 'coach', shortLabel: 'Coach' },
  { role: 'client', shortLabel: 'Adhérent' },
  { role: 'visiteur', shortLabel: 'Visiteur' },
];

/**
 * Single canonical label source for all roles across the platform.
 * Legacy 'extra' records map to 'Utilisateur' to match 'visiteur' capabilities.
 */
export const ROLE_LABELS: Record<AppRole, string> = {
  admin: 'Administrateur',
  club: 'Club',
  coach: 'Coach',
  client: 'Adhérent',
  extra: 'Utilisateur',
  visiteur: 'Visiteur',
};

export function getRoleLabel(role?: AppRole | string | null): string {
  if (!role) return ROLE_LABELS.visiteur;
  if (role in ROLE_LABELS) return ROLE_LABELS[role as AppRole];
  return String(role);
}

/**
 * Normalizes legacy 'extra' role values into 'visiteur' (standard authenticated user).
 */
export function normalizeActiveRole(role?: AppRole | null): Exclude<AppRole, 'extra'> {
  if (!role || role === 'extra') return 'visiteur';
  return role;
}

export type WorkspaceView = AdminView | 'organizer';

export const ROLE_DEFAULT_VIEW: Record<Exclude<AppRole, 'client'>, WorkspaceView> = {
  admin: 'dashboard',
  club: 'organizer',
  coach: 'organizer',
  extra: 'ads',
  visiteur: 'schedule',
};

export const ROLE_ALLOWED_WORKSPACE_VIEWS: Record<
  Exclude<AppRole, 'client'>,
  ReadonlyArray<WorkspaceView>
> = {
  admin: [
    'dashboard',
    'organizer',
    'kiosk',
    'members',
    'enrollments',
    'clubs',
    'map_discovery',
    'payments',
    'cash_register',
    'catalog',
    'extras',
    'ads',
    'schedule',
    'tournaments',
    'groups',
    'tracking',
    'training',
    'challenges',
    'badges',
    'holidays',
    'prints',
    'feedback',
    'notifications',
    'innovation',
    'coach_hub',
    'public_preview',
    'profile',
    'governance',
    'feature_visibility',
    'founder_data',
    'settings',
    'tutorial',
    'about',
  ],
  club: [
    'organizer',
    'kiosk',
    'members',
    'clubs',
    'cash_register',
    'catalog',
    'extras',
    'ads',
    'tournaments',
    'groups',
    'tracking',
    'training',
    'challenges',
    'badges',
    'holidays',
    'prints',
    'feedback',
    'notifications',
    'coach_hub',
    'public_preview',
    'profile',
    'tutorial',
    'about',
  ],
  coach: [
    'organizer',
    'clubs',
    'training',
    'tracking',
    'prints',
    'groups',
    'tournaments',
    'challenges',
    'badges',
    'holidays',
    'ads',
    'catalog',
    'feedback',
    'notifications',
    'coach_hub',
    'public_preview',
    'profile',
    'tutorial',
    'about',
  ],
  extra: [
    'ads',
    'extras',
    'schedule',
    'catalog',
    'groups',
    'tournaments',
    'challenges',
    'badges',
    'feedback',
    'notifications',
    'public_preview',
    'profile',
    'tutorial',
    'about',
  ],
  visiteur: [
    'schedule',
    'catalog',
    'tournaments',
    'challenges',
    'ads',
    'feedback',
    'tutorial',
    'about',
    'profile',
    'notifications',
  ],
};

export function normalizeEmail(email?: string | null): string {
  return (email || '').trim().toLowerCase();
}

export function isPrimaryAdminEmail(
  email: string | null | undefined,
  primaryEmail: string
): boolean {
  const normalized = normalizeEmail(email);
  return normalized.length > 0 && normalized === normalizeEmail(primaryEmail);
}

/**
 * Only returns true when switching to 'admin' for verified admins.
 * Every other role is always selectable.
 */
export function canSwitchToRole(target: AppRole, isAdmin: boolean): boolean {
  if (target === 'admin') return Boolean(isAdmin);
  return SELECTABLE_ROLES.includes(target);
}

/**
 * Enforces that non-admin users can only activate 'visiteur',
 * their Cloud-persisted preferredRole, or a role already approved ('valide').
 * Requesting an unapproved 'club', 'coach', or 'client' role requires validation first.
 */
export function canActivateRoleDirectly(
  target: AppRole,
  context: {
    isAdmin: boolean;
    isPrimaryAdmin?: boolean;
    approvedRole?: Exclude<AppRole, 'admin'> | null;
    cloudPreferredRole?: AppRole | null;
  }
): boolean {
  if (context.isAdmin || context.isPrimaryAdmin) return true;
  if (target === 'admin') return false;
  if (target === 'visiteur') return true;
  if (context.approvedRole && context.approvedRole === target) return true;
  if (context.cloudPreferredRole && context.cloudPreferredRole === target) return true;
  return false;
}

export interface NotificationFilterScope {
  activeClubId?: string;
  activeCoachId?: string;
  activeMemberId?: string;
  memberClubIds?: string[];
  userId?: string;
  userEmail?: string | null;
}

/**
 * Strictly isolates notifications for the active role (even when an admin switches
 * into another role workspace). Explicit targetRoles take precedence, followed by
 * club/coach/member/user scoping and tight legacy fallbacks for untagged items.
 */
export function filterNotificationsForRole<
  T extends {
    actionView?: string;
    category?: string;
    title?: string;
    message?: string;
    targetRoles?: ReadonlyArray<AppRole>;
    targetMemberId?: string;
    targetClubId?: string;
    targetCoachId?: string;
    targetUserId?: string;
    targetEmail?: string;
  }
>(
  notifications: ReadonlyArray<T>,
  role: AppRole,
  isAdmin: boolean,
  scope?: NotificationFilterScope
): T[] {
  // Non-admins can never read the admin notification channel
  if (role === 'admin' && !isAdmin) return [];

  const adminOnlyViews = new Set([
    'governance',
    'feature_visibility',
    'founder_data',
    'settings',
    'payments',
    'map_discovery',
    'innovation',
  ]);
  const publicVisitorViews = new Set(['', 'schedule', 'tournaments', 'ads', 'catalog', 'holidays']);
  const userEmailNorm = normalizeEmail(scope?.userEmail);

  const matchesPersonalIdentity = (n: T): boolean => {
    if (!n.targetUserId && !n.targetEmail) return true;
    if (n.targetUserId && scope?.userId && n.targetUserId === scope.userId) return true;
    if (n.targetEmail && userEmailNorm && normalizeEmail(n.targetEmail) === userEmailNorm) {
      return true;
    }
    return false;
  };

  return notifications.filter((n) => {
    const view = n.actionView || '';
    const title = (n.title || '').toLowerCase();
    const hasPersonalTarget = Boolean(n.targetUserId || n.targetEmail);

    // 1. Admin mode: only notifications intended for 'admin' (or untagged legacy admin/ops items)
    if (role === 'admin') {
      if (n.targetRoles && n.targetRoles.length > 0) {
        if (!n.targetRoles.includes('admin')) return false;
      }
      if (hasPersonalTarget && !matchesPersonalIdentity(n)) return false;
      return true;
    }

    // 2. Non-admin active role: NEVER leak admin/governance views or founder-only titles
    if (adminOnlyViews.has(view)) return false;
    if (
      title.includes('demande de rôle club') ||
      title.includes('gouvernance') ||
      title.includes('validation fondateur')
    ) {
      return false;
    }

    // 3. Explicit targetRoles must include the active role
    const hasExplicitRoles = Boolean(n.targetRoles && n.targetRoles.length > 0);
    if (hasExplicitRoles && !n.targetRoles!.includes(role)) {
      return false;
    }

    // 4. Personal identity isolation (if targeted to a specific user/email)
    if (hasPersonalTarget) {
      if (!matchesPersonalIdentity(n)) return false;
    }

    // 5. Entity scoping per role (applies to both tagged and untagged notifications)
    if (role === 'club') {
      if (n.targetClubId && (!scope?.activeClubId || n.targetClubId !== scope.activeClubId)) {
        return false;
      }
      if (!hasExplicitRoles) {
        if (view === 'card') return false;
        if (n.category === 'carte' && n.targetMemberId) return false;
      }
      return true;
    }

    if (role === 'coach') {
      if (n.targetCoachId && (!scope?.activeCoachId || n.targetCoachId !== scope.activeCoachId)) {
        return false;
      }
      if (n.targetClubId && (!scope?.activeClubId || n.targetClubId !== scope.activeClubId)) {
        return false;
      }
      if (!hasExplicitRoles) {
        if (view === 'cash_register' || view === 'members' || view === 'kiosk' || view === 'enrollments') {
          return false;
        }
        if (n.category === 'paiement' || n.category === 'carte' || n.category === 'abonnement') {
          return false;
        }
      }
      return true;
    }

    if (role === 'client') {
      if (n.targetClubId && scope?.memberClubIds && !scope.memberClubIds.includes(n.targetClubId)) {
        return false;
      }
      if (n.targetMemberId && (!scope?.activeMemberId || n.targetMemberId !== scope.activeMemberId)) {
        return false;
      }
      if (!hasExplicitRoles) {
        if (
          view === 'cash_register' ||
          view === 'members' ||
          view === 'enrollments' ||
          view === 'coach_hub' ||
          view === 'kiosk' ||
          view === 'tracking'
        ) {
          return false;
        }
        if (n.category === 'absence') {
          return false;
        }
      }
      return true;
    }

    if (role === 'extra') {
      if (!hasExplicitRoles) {
        if (
          view === 'members' ||
          view === 'cash_register' ||
          view === 'enrollments' ||
          view === 'coach_hub' ||
          view === 'kiosk' ||
          view === 'tracking' ||
          view === 'training' ||
          view === 'card'
        ) {
          return false;
        }
        if (
          !hasPersonalTarget &&
          (n.category === 'absence' || n.category === 'paiement' || n.category === 'carte' || n.category === 'abonnement')
        ) {
          return false;
        }
        if (n.targetMemberId && !hasPersonalTarget) return false;
        if (n.targetCoachId && !hasPersonalTarget) return false;
      }
      return true;
    }

    // 'visiteur'
    if (!hasExplicitRoles) {
      if (n.targetMemberId || n.targetCoachId) return false;
      if (!publicVisitorViews.has(view) && !(hasPersonalTarget && view === 'profile')) {
        return false;
      }
      if (!hasPersonalTarget && n.category !== 'tournoi' && n.category !== 'info') {
        return false;
      }
    }
    return true;
  });
}

/**
 * Only admin, club, and coach roles may create, edit, or schedule events and tournaments.
 * Visiteur, adhérent (client), and extra are strictly read-only.
 */
export function canManageScheduleAndTournaments(role: AppRole): boolean {
  return role === 'admin' || role === 'club' || role === 'coach';
}

/**
 * Ensures non-admin sessions can never land on or stay on the hidden 'admin' role.
 */
export function resolveEffectiveRole(
  requested: AppRole | undefined | null,
  isAdmin: boolean
): AppRole {
  if (requested === 'admin') {
    return isAdmin ? 'admin' : 'visiteur';
  }
  if (requested && SELECTABLE_ROLES.includes(requested)) {
    return requested;
  }
  return isAdmin ? 'admin' : 'visiteur';
}

export function isWorkspaceViewAllowed(
  role: Exclude<AppRole, 'client'>,
  view: WorkspaceView
): boolean {
  return ROLE_ALLOWED_WORKSPACE_VIEWS[role].includes(view);
}

export function getSafeWorkspaceView(
  role: Exclude<AppRole, 'client'>,
  requested: WorkspaceView
): WorkspaceView {
  return isWorkspaceViewAllowed(role, requested) ? requested : ROLE_DEFAULT_VIEW[role];
}

export function getSelectableRoleOptions(): ReadonlyArray<{ value: AppRole; label: string }> {
  return [
    { value: 'visiteur', label: 'Rôle : Visiteur' },
    { value: 'client', label: 'Rôle : Adhérent' },
    { value: 'coach', label: 'Rôle : Coach' },
    { value: 'club', label: 'Rôle : Club' },
  ];
}

/**
 * Roles shown inside the profile directory when operating in the 'club' workspace.
 * A club only sees the admins and coaches linked to it.
 */
export const CLUB_DIRECTORY_VISIBLE_ROLES: ReadonlyArray<AppRole> = ['admin', 'coach'];

export function getVisibleDirectoryRoles(currentRole: AppRole): ReadonlyArray<AppRole> {
  return currentRole === 'club' ? CLUB_DIRECTORY_VISIBLE_ROLES : SELECTABLE_ROLES;
}

export function getCreatableDirectoryRoles(
  currentRole: AppRole,
  isAdmin: boolean
): ReadonlyArray<AppRole> {
  if (currentRole === 'club') {
    return isAdmin ? ['admin', 'coach'] : ['coach'];
  }
  return SELECTABLE_ROLES;
}

export function isRoleProfileVisibleForScope(
  entry: { role: AppRole; clubId?: string },
  currentRole: AppRole,
  scopedClubId?: string
): boolean {
  if (currentRole !== 'club') return true;
  if (!CLUB_DIRECTORY_VISIBLE_ROLES.includes(entry.role)) return false;
  if (!scopedClubId) return true;
  if (entry.role === 'admin') {
    return !entry.clubId || entry.clubId === 'all' || entry.clubId === scopedClubId;
  }
  return entry.clubId === scopedClubId;
}

export interface MobileDockItemSpec {
  id: WorkspaceView | '__menu__';
  label: string;
}

export interface MobileDockConfig {
  items: MobileDockItemSpec[];
  centerActionView?: WorkspaceView;
  centerActionLabel?: string;
}

/**
 * Defines the essential mobile bottom dock items and quick action per non-client role.
 * Secondary items (such as Feedbacks or Holidays) remain accessible in the main menu.
 */
export function getWorkspaceMobileDockConfig(
  role: Exclude<AppRole, 'client'>,
  options?: { isVisible?: (viewId: WorkspaceView) => boolean }
): MobileDockConfig {
  const isVisible = options?.isVisible;
  let base: MobileDockConfig;

  if (role === 'admin') {
    base = {
      items: [
        { id: 'dashboard', label: 'Accueil' },
        { id: 'clubs', label: 'Clubs' },
        { id: 'coach_hub', label: 'Coachs' },
        { id: '__menu__', label: 'Menu' },
      ],
      centerActionView: 'schedule',
      centerActionLabel: 'Ouvrir le planning',
    };
  } else if (role === 'club') {
    base = {
      items: [
        { id: 'organizer', label: 'Horaires' },
        { id: 'coach_hub', label: 'Coachs' },
        { id: 'tracking', label: 'Suivi' },
        { id: '__menu__', label: 'Menu' },
      ],
      centerActionView: 'kiosk',
      centerActionLabel: 'Ouvrir le mode kiosque QR',
    };
  } else if (role === 'coach') {
    base = {
      items: [
        { id: 'organizer', label: 'Horaires' },
        { id: 'tracking', label: 'Suivi' },
        { id: 'training', label: 'Carnet' },
        { id: '__menu__', label: 'Menu' },
      ],
      centerActionView: 'groups',
      centerActionLabel: 'Ouvrir les groupes',
    };
  } else {
    base = {
      items: [
        { id: 'schedule', label: 'Planning' },
        { id: 'tournaments', label: 'Tournois' },
        { id: 'catalog', label: 'Catalogue' },
        { id: '__menu__', label: 'Menu' },
      ],
    };
  }

  if (!isVisible) return base;

  return {
    items: base.items.filter((item) => item.id === '__menu__' || isVisible(item.id)),
    centerActionView:
      base.centerActionView && isVisible(base.centerActionView)
        ? base.centerActionView
        : undefined,
    centerActionLabel:
      base.centerActionView && isVisible(base.centerActionView)
        ? base.centerActionLabel
        : undefined,
  };
}

export type QuickActionIconId =
  | 'qr'
  | 'kiosk'
  | 'governance'
  | 'cash_register'
  | 'members'
  | 'organizer'
  | 'schedule'
  | 'tracking'
  | 'training'
  | 'groups'
  | 'catalog'
  | 'tournaments'
  | 'challenges'
  | 'feedback'
  | 'ads';

export interface RoleQuickActionSpec {
  id: string;
  label: string;
  subtitle: string;
  icon: QuickActionIconId;
  target:
    | { kind: 'qr' }
    | { kind: 'workspace'; view: WorkspaceView }
    | { kind: 'client'; view: ClientView };
}

/**
 * Essential quick actions strictly curated per role.
 * Drives both the mobile header "Actions rapides" menu (below Recherche)
 * and the CommandPalette "Actions rapides" group with zero bloat or duplicates.
 */
export function getRoleQuickActions(
  role: AppRole,
  options?: { isVisible?: (viewId: WorkspaceView) => boolean }
): RoleQuickActionSpec[] {
  const isVisible = options?.isVisible;
  let base: RoleQuickActionSpec[];

  if (role === 'admin') {
    base = [
      {
        id: 'qa-kiosk',
        label: 'Kiosque QR',
        subtitle: 'Badgeage caméra / QR à l’accueil',
        icon: 'kiosk',
        target: { kind: 'workspace', view: 'kiosk' },
      },
      {
        id: 'qa-governance',
        label: 'Gouvernance',
        subtitle: 'Demandes de rôles, validations & audit',
        icon: 'governance',
        target: { kind: 'workspace', view: 'governance' },
      },
      {
        id: 'qa-cash',
        label: 'Caisse & Z',
        subtitle: 'Encaissements du jour & clôture CSV',
        icon: 'cash_register',
        target: { kind: 'workspace', view: 'cash_register' },
      },
      {
        id: 'qa-members',
        label: 'Adhérents',
        subtitle: 'Fiches membres, statuts & renouvellements',
        icon: 'members',
        target: { kind: 'workspace', view: 'members' },
      },
    ];
  } else if (role === 'club') {
    base = [
      {
        id: 'qa-kiosk',
        label: 'Kiosque QR',
        subtitle: 'Scan QR / caméra à l’accueil du club',
        icon: 'kiosk',
        target: { kind: 'workspace', view: 'kiosk' },
      },
      {
        id: 'qa-members',
        label: 'Adhérents',
        subtitle: 'Gérer les membres & abonnements du club',
        icon: 'members',
        target: { kind: 'workspace', view: 'members' },
      },
      {
        id: 'qa-organizer',
        label: 'Horaires',
        subtitle: 'Planning, créneaux & séances du club',
        icon: 'organizer',
        target: { kind: 'workspace', view: 'organizer' },
      },
      {
        id: 'qa-cash',
        label: 'Caisse & Z',
        subtitle: 'Encaissements & clôture journalière',
        icon: 'cash_register',
        target: { kind: 'workspace', view: 'cash_register' },
      },
    ];
  } else if (role === 'coach') {
    base = [
      {
        id: 'qa-organizer',
        label: 'Horaires',
        subtitle: 'Vos créneaux & séances à animer',
        icon: 'organizer',
        target: { kind: 'workspace', view: 'organizer' },
      },
      {
        id: 'qa-tracking',
        label: 'Suivi',
        subtitle: 'Présences, absences & assiduité',
        icon: 'tracking',
        target: { kind: 'workspace', view: 'tracking' },
      },
      {
        id: 'qa-training',
        label: 'Carnet',
        subtitle: 'Programmes, séances & records personnels',
        icon: 'training',
        target: { kind: 'workspace', view: 'training' },
      },
      {
        id: 'qa-groups',
        label: 'Groupes',
        subtitle: 'Vos groupes & participants',
        icon: 'groups',
        target: { kind: 'workspace', view: 'groups' },
      },
    ];
  } else if (role === 'client') {
    base = [
      {
        id: 'qa-qr',
        label: 'Pass QR',
        subtitle: 'Pass tourniquet dynamique plein écran',
        icon: 'qr',
        target: { kind: 'qr' },
      },
      {
        id: 'qa-schedule',
        label: 'Planning',
        subtitle: 'Réserver une séance ou liste d’attente',
        icon: 'schedule',
        target: { kind: 'client', view: 'schedule' },
      },
      {
        id: 'qa-training',
        label: 'Carnet',
        subtitle: 'Séances, objectifs & records personnels',
        icon: 'training',
        target: { kind: 'client', view: 'training' },
      },
      {
        id: 'qa-catalog',
        label: 'Catalogue',
        subtitle: 'Packs, coaching & commandes',
        icon: 'catalog',
        target: { kind: 'client', view: 'catalog' },
      },
    ];
  } else if (role === 'extra') {
    base = [
      {
        id: 'qa-ads',
        label: 'Annonces',
        subtitle: 'Offres & campagnes partenaires',
        icon: 'ads',
        target: { kind: 'workspace', view: 'ads' },
      },
      {
        id: 'qa-tournaments',
        label: 'Tournois',
        subtitle: 'Compétitions ouvertes & classements',
        icon: 'tournaments',
        target: { kind: 'workspace', view: 'tournaments' },
      },
      {
        id: 'qa-catalog',
        label: 'Catalogue',
        subtitle: 'Offres, abonnements & équipements',
        icon: 'catalog',
        target: { kind: 'workspace', view: 'catalog' },
      },
      {
        id: 'qa-feedback',
        label: 'Votes & Feedbacks',
        subtitle: 'Voter ou partager un avis',
        icon: 'feedback',
        target: { kind: 'workspace', view: 'feedback' },
      },
    ];
  } else {
    base = [
      {
        id: 'qa-tournaments',
        label: 'Tournois',
        subtitle: 'Compétitions ouvertes & classements',
        icon: 'tournaments',
        target: { kind: 'workspace', view: 'tournaments' },
      },
      {
        id: 'qa-catalog',
        label: 'Catalogue',
        subtitle: 'Offres, abonnements & équipements',
        icon: 'catalog',
        target: { kind: 'workspace', view: 'catalog' },
      },
      {
        id: 'qa-challenges',
        label: 'Défis',
        subtitle: 'Challenges & récompenses du réseau',
        icon: 'challenges',
        target: { kind: 'workspace', view: 'challenges' },
      },
      {
        id: 'qa-feedback',
        label: 'Votes & Feedbacks',
        subtitle: 'Voter ou partager un avis',
        icon: 'feedback',
        target: { kind: 'workspace', view: 'feedback' },
      },
    ];
  }

  return base.filter((item) => {
    if (item.target.kind === 'workspace') {
      if (role !== 'client' && !isWorkspaceViewAllowed(role, item.target.view)) {
        return false;
      }
      if (isVisible && !isVisible(item.target.view)) {
        return false;
      }
    }
    return true;
  });
}
