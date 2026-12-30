import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore, initializeFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

// CRITICAL: pass firestoreDatabaseId explicitly — never rely on (default)
// experimentalAutoDetectLongPolling avoids WebChannel [code=unavailable] errors inside iframes/proxies.
export const firestoreDb = (() => {
  try {
    return initializeFirestore(
      app,
      {
        experimentalAutoDetectLongPolling: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
})();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
export const FIREBASE_DATABASE_ID = firebaseConfig.firestoreDatabaseId;
export const BOOTSTRAPPED_ADMIN_EMAIL = 'forslog@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function isQuotaExceededError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.toLowerCase().includes('quota exceeded');
}

let connectionTestPromise: Promise<boolean> | null = null;

function isOfflineError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  return msg.includes('the client is offline') || msg.includes('unavailable');
}

/**
 * Startup connectivity check against Firestore Enterprise database.
 * Uses auto-detect long polling and retries once on transient WebChannel fallback.
 */
export async function testFirestoreConnection(force = false): Promise<boolean> {
  if (connectionTestPromise && !force) return connectionTestPromise;
  connectionTestPromise = (async () => {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        await getDocFromServer(doc(firestoreDb, 'test', 'connection'));
        return true;
      } catch (error) {
        if (isOfflineError(error)) {
          if (attempt === 0 && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
            await new Promise((resolve) => setTimeout(resolve, 2000));
            continue;
          }
          console.error('Please check your Firebase configuration.');
          return false;
        }
        // Permission denied on default-deny test doc still proves the server answered
        return true;
      }
    }
    return false;
  })();
  return connectionTestPromise;
}
