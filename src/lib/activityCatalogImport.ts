import {
  addDoc,
  collection,
  doc,
  getDocs,
  serverTimestamp,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore';
import { auth, firestoreDb } from './firebase';
import { PRIMARY_ADMIN_EMAIL } from '../utils/governance';
import {
  ACTIVITY_CATEGORIES_V1,
  ACTIVITY_CATALOG_SOURCE,
  ACTIVITY_CATALOG_VERSION,
  ACTIVITY_ITEMS_V1,
  ACTIVITY_SUBCATEGORIES_V1,
} from '../data/activityCatalogV1';
import {
  ACTIVITIES_CATALOG_ID,
  ACTIVITY_CATEGORIES_CATALOG_ID,
  ACTIVITY_SUBCATEGORIES_CATALOG_ID,
  FIRESTORE_BATCH_LIMIT,
  chunkForFirestoreBatch,
  planActivityCatalogImport,
  type ExistingCatalogDocSnapshot,
} from '../utils/activityCatalogImportPlan';

export interface ActivityCatalogImportProgress {
  phase: 'auth' | 'scan' | 'write' | 'done';
  written: number;
  totalToWrite: number;
}

export interface ActivityCatalogImportResult {
  categoriesCreated: number;
  subcategoriesCreated: number;
  activitiesCreated: number;
  totalCreated: number;
  skippedCategories: number;
  skippedSubcategories: number;
  skippedActivities: number;
  totalSkipped: number;
  catalogVersion: string;
}

async function requireVerifiedFounderActor() {
  const actor = auth.currentUser;
  if (!actor) {
    throw new Error('Votre session a expiré. Reconnectez-vous avec le compte Fondateur.');
  }
  await actor.reload();
  await actor.getIdToken(true);
  if (!actor.emailVerified || actor.email?.trim().toLowerCase() !== PRIMARY_ADMIN_EMAIL) {
    throw new Error(
      `Accès refusé : connectez-vous avec ${PRIMARY_ADMIN_EMAIL} (e-mail vérifié) pour importer le catalogue global.`
    );
  }
  return actor;
}

function toExistingSnapshot(id: string, data: DocumentData): ExistingCatalogDocSnapshot {
  const name = data.name as Record<string, unknown> | undefined;
  return {
    id,
    slug: typeof data.slug === 'string' ? data.slug : undefined,
    label: typeof data.label === 'string' ? data.label : undefined,
    nameFr: typeof name?.fr === 'string' ? name.fr : undefined,
  };
}

/**
 * Idempotently imports all 5 categories, 28 subcategories, and 422 activities from the PulseClub v1.0.0 catalog
 * into Firestore `platform_catalogs/*\/items`.
 * - Strictly restricted to the verified Primary Founder account.
 * - Uses 3 collection reads (instead of 455 per-document reads).
 * - Deduplicates against existing doc IDs, slugs, and accent/case-insensitive French labels.
 * - Never overwrites existing documents.
 * - Commits writes in batches of <= 400 documents.
 */
export async function importFullActivityCatalogToFirestore(options?: {
  onProgress?: (progress: ActivityCatalogImportProgress) => void;
}): Promise<ActivityCatalogImportResult> {
  const onProgress = options?.onProgress;
  onProgress?.({ phase: 'auth', written: 0, totalToWrite: 0 });
  const actor = await requireVerifiedFounderActor();

  onProgress?.({ phase: 'scan', written: 0, totalToWrite: 0 });
  const [catSnap, subSnap, actSnap] = await Promise.all([
    getDocs(collection(firestoreDb, 'platform_catalogs', ACTIVITY_CATEGORIES_CATALOG_ID, 'items')),
    getDocs(collection(firestoreDb, 'platform_catalogs', ACTIVITY_SUBCATEGORIES_CATALOG_ID, 'items')),
    getDocs(collection(firestoreDb, 'platform_catalogs', ACTIVITIES_CATALOG_ID, 'items')),
  ]);

  const plan = planActivityCatalogImport({
    categories: ACTIVITY_CATEGORIES_V1,
    subcategories: ACTIVITY_SUBCATEGORIES_V1,
    activities: ACTIVITY_ITEMS_V1,
    existing: {
      categories: catSnap.docs.map((d) => toExistingSnapshot(d.id, d.data())),
      subcategories: subSnap.docs.map((d) => toExistingSnapshot(d.id, d.data())),
      activities: actSnap.docs.map((d) => toExistingSnapshot(d.id, d.data())),
    },
    catalogVersion: ACTIVITY_CATALOG_VERSION,
    source: ACTIVITY_CATALOG_SOURCE,
  });

  const totalToWrite = plan.totalToCreate;
  let written = 0;

  if (totalToWrite > 0) {
    onProgress?.({ phase: 'write', written: 0, totalToWrite });
    const chunks = chunkForFirestoreBatch(plan.allDocsToCreate, FIRESTORE_BATCH_LIMIT);
    for (const chunk of chunks) {
      const batch = writeBatch(firestoreDb);
      for (const entry of chunk) {
        const ref = doc(
          firestoreDb,
          'platform_catalogs',
          entry.categoryCollectionId,
          'items',
          entry.docId
        );
        batch.set(ref, {
          ...entry.payload,
          createdBy: actor.uid,
          updatedBy: actor.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      written += chunk.length;
      onProgress?.({ phase: 'write', written, totalToWrite });
    }

    await addDoc(collection(firestoreDb, 'platform_catalog_audit'), {
      categoryId: ACTIVITIES_CATALOG_ID,
      itemId: `catalog_v${ACTIVITY_CATALOG_VERSION.replace(/\./g, '_')}`,
      action: 'full_activity_catalog_import',
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      label: `Catalogue v${ACTIVITY_CATALOG_VERSION} (${plan.totalToCreate} créés, ${plan.totalSkipped} conservés)`,
      categoriesCreated: plan.categoriesToCreate.length,
      subcategoriesCreated: plan.subcategoriesToCreate.length,
      activitiesCreated: plan.activitiesToCreate.length,
      skippedCount: plan.totalSkipped,
      createdAt: serverTimestamp(),
    });
  }

  onProgress?.({ phase: 'done', written, totalToWrite });

  return {
    categoriesCreated: plan.categoriesToCreate.length,
    subcategoriesCreated: plan.subcategoriesToCreate.length,
    activitiesCreated: plan.activitiesToCreate.length,
    totalCreated: plan.totalToCreate,
    skippedCategories: plan.skippedCategories,
    skippedSubcategories: plan.skippedSubcategories,
    skippedActivities: plan.skippedActivities,
    totalSkipped: plan.totalSkipped,
    catalogVersion: ACTIVITY_CATALOG_VERSION,
  };
}
