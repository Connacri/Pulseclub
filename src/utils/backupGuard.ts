/**
 * Pre-restore rollback snapshot helper so users can safely undo a backup import,
 * demo reset, or full clear in one click.
 */

import type { PulseClubDatabase } from '../types/pulseclub';
import { validateImportedDatabase } from './logic';

export const PRE_RESTORE_SNAPSHOT_KEY = 'pulseclub_pre_restore_snapshot_v1';
const MAX_SNAPSHOT_BYTES = 3_500_000;

export interface PreRestoreSnapshotMeta {
  savedAt: string;
  reason: string;
  sizeBytes: number;
}

interface StoredSnapshot extends PreRestoreSnapshotMeta {
  data: PulseClubDatabase;
}

function getStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function savePreRestoreSnapshot(
  db: PulseClubDatabase,
  reason = 'Avant restauration'
): { ok: boolean; reason?: string } {
  const storage = getStorage();
  if (!storage) return { ok: false, reason: 'Stockage local indisponible.' };
  try {
    const payload: StoredSnapshot = {
      savedAt: new Date().toISOString(),
      reason: reason.slice(0, 80),
      sizeBytes: 0,
      data: db,
    };
    const serialized = JSON.stringify(payload);
    if (serialized.length > MAX_SNAPSHOT_BYTES) {
      return {
        ok: false,
        reason: 'Instantané trop volumineux pour le cache local (exportez un fichier JSON).',
      };
    }
    payload.sizeBytes = serialized.length;
    storage.setItem(PRE_RESTORE_SNAPSHOT_KEY, JSON.stringify(payload));
    return { ok: true };
  } catch {
    return { ok: false, reason: 'Quota local atteint pour le point de restauration.' };
  }
}

export function getPreRestoreSnapshotMeta(): PreRestoreSnapshotMeta | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(PRE_RESTORE_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSnapshot>;
    if (!parsed.savedAt || !validateImportedDatabase(parsed.data)) return null;
    return {
      savedAt: parsed.savedAt,
      reason: parsed.reason || 'Avant restauration',
      sizeBytes: typeof parsed.sizeBytes === 'number' ? parsed.sizeBytes : raw.length,
    };
  } catch {
    return null;
  }
}

export function loadPreRestoreSnapshot(): PulseClubDatabase | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(PRE_RESTORE_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSnapshot>;
    return validateImportedDatabase(parsed.data) ? parsed.data : null;
  } catch {
    return null;
  }
}

export function clearPreRestoreSnapshot(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(PRE_RESTORE_SNAPSHOT_KEY);
  } catch {
    // ignore
  }
}
