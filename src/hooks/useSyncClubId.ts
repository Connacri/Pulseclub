import { useEffect, useMemo, useState } from 'react';
import type { Club, CoachProfile, Member } from '../types/pulseclub';
import { useFirebase } from '../contexts/FirebaseContext';
import {
  fetchAccessibleClubs,
  fetchAccessibleCoaches,
  fetchAccessibleMembers,
  fetchPublicClubs,
} from '../lib/firestoreSync';

/**
 * Fetches accessible clubs from Firestore (public clubs even for visitors)
 * and merges them with local `db.clubs`.
 * Guarantees every role and dropdown sees real persisted clubs even on cold load.
 */
export function useMergedClubs(
  localClubs: Club[] = [],
  options?: { enabled?: boolean; maxCount?: number; refreshKey?: unknown }
): { clubs: Club[]; loading: boolean } {
  const { user, authReady, isAdmin } = useFirebase();
  const enabled = options?.enabled !== false;
  const maxCount = options?.maxCount ?? 50;
  const [cloudClubs, setCloudClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled || !authReady) return;
    let active = true;
    setLoading(true);
    const req = user
      ? fetchAccessibleClubs(user, isAdmin, maxCount)
      : fetchPublicClubs(maxCount);
    void req
      .then((list) => {
        if (active && list.length > 0) {
          setCloudClubs(list);
        }
      })
      .catch(() => {
        // Fallback silently to localClubs when offline or quota-limited.
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [enabled, authReady, user, isAdmin, maxCount, options?.refreshKey]);

  const clubs = useMemo(() => {
    const byId = new Map<string, Club>();
    localClubs.forEach((c) => byId.set(c.id, c));
    cloudClubs.forEach((c) => {
      const existing = byId.get(c.id);
      byId.set(
        c.id,
        existing
          ? {
              ...existing,
              ...c,
              logoUrl: existing.logoUrl || c.logoUrl,
              imageUrl: existing.imageUrl || c.imageUrl,
            }
          : c
      );
    });
    return Array.from(byId.values());
  }, [localClubs, cloudClubs]);

  return { clubs, loading };
}

/**
 * Fetches persisted coaches (from `coaches` and coach `role_profiles` collections)
 * and merges them with local `db.coaches` so coach dropdowns are never empty when
 * persisted coaches exist in Firestore.
 */
export function useMergedCoaches(
  localCoaches: CoachProfile[] = [],
  options?: { enabled?: boolean; maxCount?: number; refreshKey?: unknown }
): { coaches: CoachProfile[]; loading: boolean } {
  const { user, authReady, isAdmin, isPrimaryAdmin, adminResolved } = useFirebase();
  const effectiveAdmin = isAdmin || isPrimaryAdmin;
  const enabled = options?.enabled !== false;
  const maxCount = options?.maxCount ?? 80;
  const [cloudCoaches, setCloudCoaches] = useState<CoachProfile[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled || !authReady) return;
    let active = true;
    setLoading(true);
    void fetchAccessibleCoaches(user, effectiveAdmin, maxCount)
      .then((list) => {
        if (active && list.length > 0) {
          setCloudCoaches(list);
        }
      })
      .catch(() => {
        // Fallback silently to localCoaches when offline or restricted.
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [enabled, authReady, adminResolved, user, effectiveAdmin, maxCount, options?.refreshKey]);

  const coaches = useMemo(() => {
    const byId = new Map<string, CoachProfile>();
    const seenNames = new Set<string>();
    localCoaches.forEach((c) => {
      byId.set(c.id, c);
      seenNames.add(c.name.trim().toLowerCase());
    });
    cloudCoaches.forEach((c) => {
      const existing = byId.get(c.id);
      if (existing) {
        const mergedClubIds = Array.from(
          new Set([...(existing.clubIds || []), ...(c.clubIds || [])])
        ).filter((id) => id && id !== 'independent');
        byId.set(c.id, {
          ...existing,
          ...c,
          avatarUrl: c.avatarUrl || existing.avatarUrl,
          bio: c.bio || existing.bio,
          city: c.city || existing.city,
          email: existing.email || c.email,
          phone: existing.phone || c.phone,
          clubIds: mergedClubIds.length > 0 ? mergedClubIds : existing.clubIds || c.clubIds,
          primaryClubId:
            c.primaryClubId && c.primaryClubId !== 'independent'
              ? c.primaryClubId
              : existing.primaryClubId || c.primaryClubId,
          affiliationType: c.affiliationType || existing.affiliationType,
          specialties: c.specialties.length > 0 ? c.specialties : existing.specialties,
        });
      } else if (!seenNames.has(c.name.trim().toLowerCase())) {
        byId.set(c.id, c);
        seenNames.add(c.name.trim().toLowerCase());
      } else {
        const match = Array.from(byId.values()).find(
          (item) => item.name.trim().toLowerCase() === c.name.trim().toLowerCase()
        );
        if (match) {
          const mergedClubIds = Array.from(
            new Set([...(match.clubIds || []), ...(c.clubIds || [])])
          ).filter((id) => id && id !== 'independent');
          byId.set(match.id, {
            ...match,
            avatarUrl: match.avatarUrl || c.avatarUrl,
            bio: match.bio || c.bio,
            city: match.city || c.city,
            clubIds: mergedClubIds.length > 0 ? mergedClubIds : match.clubIds || c.clubIds,
            primaryClubId:
              match.primaryClubId && match.primaryClubId !== 'independent'
                ? match.primaryClubId
                : c.primaryClubId || match.primaryClubId,
            affiliationType:
              match.affiliationType ||
              c.affiliationType ||
              (mergedClubIds.length > 0 ? 'club' : undefined),
            specialties: match.specialties.length > 0 ? match.specialties : c.specialties,
          });
        }
      }
    });
    return Array.from(byId.values());
  }, [localCoaches, cloudCoaches]);

  return { coaches, loading };
}

/**
 * Fetches persisted members from Firestore (all for admin, own for signed-in users)
 * and merges them with local `db.members` so member dropdowns stay populated.
 */
export function useMergedMembers(
  localMembers: Member[] = [],
  options?: { enabled?: boolean; maxCount?: number; refreshKey?: unknown }
): { members: Member[]; loading: boolean } {
  const { user, authReady, isAdmin } = useFirebase();
  const enabled = options?.enabled !== false;
  const maxCount = options?.maxCount ?? 120;
  const [cloudMembers, setCloudMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled || !authReady || !user) return;
    let active = true;
    setLoading(true);
    void fetchAccessibleMembers(user, isAdmin, maxCount)
      .then((list) => {
        if (active && list.length > 0) {
          setCloudMembers(list);
        }
      })
      .catch(() => {
        // Fallback silently to localMembers when offline or restricted.
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [enabled, authReady, user, isAdmin, maxCount, options?.refreshKey]);

  const members = useMemo(() => {
    const byId = new Map<string, Member>();
    localMembers.forEach((m) => byId.set(m.id, m));
    cloudMembers.forEach((m) => {
      const existing = byId.get(m.id);
      byId.set(m.id, existing ? { ...existing, ...m } : m);
    });
    return Array.from(byId.values());
  }, [localMembers, cloudMembers]);

  return { members, loading };
}

/**
 * Keeps a form's selected `clubId` synchronized when `clubs` loads asynchronously
 * or when the previous value points to a stale/non-existent club ID (e.g. 'club-centre').
 */
export function useSyncClubId(
  clubs: Club[],
  clubId: string,
  setClubId: (id: string) => void,
  preferredId?: string,
  options?: { allowEmpty?: boolean }
): void {
  const allowEmpty = Boolean(options?.allowEmpty);
  useEffect(() => {
    if (clubs.length === 0) return;
    const isCurrentValid = Boolean(clubId && clubs.some((c) => c.id === clubId));
    if (isCurrentValid) return;
    if (allowEmpty && clubId === '') return;

    const isPreferredValid = Boolean(
      preferredId && clubs.some((c) => c.id === preferredId)
    );
    const nextId = isPreferredValid ? (preferredId as string) : clubs[0].id;
    if (nextId !== clubId) {
      setClubId(nextId);
    }
  }, [clubs, clubId, setClubId, preferredId, allowEmpty]);
}
