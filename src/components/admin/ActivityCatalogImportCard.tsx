import { useState } from 'react';
import { CheckCircle2, Database, List, Loader2, Sparkles } from 'lucide-react';
import { ACTIVITY_CATALOG_VERSION } from '../../data/activityCatalogV1';
import { ActivityCatalogBrowser } from './ActivityCatalogBrowser';
import {
  importFullActivityCatalogToFirestore,
  type ActivityCatalogImportProgress,
  type ActivityCatalogImportResult,
} from '../../lib/activityCatalogImport';
import { isQuotaExceededError } from '../../lib/firebase';

export interface ActivityCatalogImportCardProps {
  onImported?: (result: ActivityCatalogImportResult) => void;
  onToast?: (message: string, tone?: 'success' | 'info' | 'error') => void;
  variant?: 'card' | 'header';
}

function readableCatalogError(error: unknown): string {
  if (isQuotaExceededError(error)) {
    return 'Quota Cloud quotidien atteint. Réessayez après la réinitialisation quotidienne.';
  }
  const message = error instanceof Error ? error.message : String(error);
  const lower = message.toLowerCase();
  if (lower.includes('permission-denied') || lower.includes('missing or insufficient permissions')) {
    return 'Accès Cloud refusé : connectez-vous avec le compte Fondateur vérifié.';
  }
  return (message || 'Échec de l’import du catalogue.').replace(/Firebase|Firestore/gi, 'Cloud');
}

export function ActivityCatalogImportCard({
  onImported,
  onToast,
  variant = 'card',
}: ActivityCatalogImportCardProps) {
  const [importing, setImporting] = useState(false);
  const [showList, setShowList] = useState(false);
  const [progress, setProgress] = useState<ActivityCatalogImportProgress | null>(null);
  const [result, setResult] = useState<ActivityCatalogImportResult | null>(null);
  const [error, setError] = useState('');

  const handleImport = async () => {
    if (importing) return;
    setImporting(true);
    setError('');
    setProgress({ phase: 'auth', written: 0, totalToWrite: 0 });
    try {
      const res = await importFullActivityCatalogToFirestore({
        onProgress: (next) => setProgress(next),
      });
      setResult(res);
      onImported?.(res);
      if (res.totalCreated > 0) {
        onToast?.(
          `${res.totalCreated} éléments ajoutés au catalogue Cloud (${res.totalSkipped} déjà présents conservés).`,
          'success'
        );
      } else {
        onToast?.(
          `Catalogue déjà à jour (${res.totalSkipped} éléments présents, aucun doublon créé).`,
          'info'
        );
      }
    } catch (err) {
      const msg = readableCatalogError(err);
      setError(msg);
      onToast?.(msg, 'error');
    } finally {
      setImporting(false);
    }
  };

  const progressPct =
    progress && progress.totalToWrite > 0
      ? Math.min(100, Math.round((progress.written / progress.totalToWrite) * 100))
      : 0;

  const buttonLabel = (() => {
    if (!importing) return 'Importer le catalogue complet (530)';
    if (progress?.phase === 'scan') return 'Vérification des doublons…';
    if (progress?.phase === 'write' && progress.totalToWrite > 0) {
      return `Importation… ${progress.written}/${progress.totalToWrite}`;
    }
    return 'Vérification…';
  })();

  if (variant === 'header') {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={importing}
          onClick={() => void handleImport()}
          data-testid="import-full-activity-catalog-btn"
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 text-xs font-extrabold text-[#073E46] shadow-sm transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {importing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
          )}
          <span data-no-translate={importing && progress?.phase === 'write' ? 'true' : undefined}>
            {buttonLabel}
          </span>
        </button>
        {result && !importing && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span data-no-translate="true">
              +{result.totalCreated} / {result.totalSkipped}
            </span>
            <span>conservés</span>
          </span>
        )}
        {error && (
          <span role="alert" className="text-[11px] font-semibold text-rose-200">
            {error}
          </span>
        )}
      </div>
    );
  }

  return (
    <section
      data-testid="founder-activity-catalog-card"
      className="card-porcelain overflow-hidden rounded-3xl border border-petrol-900/10 p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-apricot-600">
            <Database className="h-3.5 w-3.5" />
            <span>Fondateur · Référentiel global</span>
            <span
              data-no-translate="true"
              className="rounded-md bg-petrol-50 px-1.5 py-0.5 text-[10px] font-bold text-petrol-800"
            >
              v{ACTIVITY_CATALOG_VERSION}
            </span>
          </div>
          <h2 className="font-display text-lg font-bold text-petrol-900">
            Catalogue complet des activités &amp; sports
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
            Ajoute les 5 catégories, 30 sous-catégories et 530 activités (FR, EN, AR) dans le Cloud sans doublons si vous recliquez.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowList((prev) => !prev)}
            data-testid="toggle-activity-catalog-list-btn"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-petrol-200 bg-white px-4 text-xs font-extrabold text-petrol-900 transition hover:bg-petrol-50 cursor-pointer"
          >
            <List className="h-4 w-4 text-petrol-700" />
            <span>{showList ? 'Masquer la liste' : 'Voir la liste (530)'}</span>
          </button>

          <button
            type="button"
            disabled={importing}
            onClick={() => void handleImport()}
            data-testid="import-full-activity-catalog-btn"
            className="btn-amber inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-apricot-500 px-5 text-xs font-extrabold text-petrol-950 shadow-sm transition hover:bg-apricot-400 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {importing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span data-no-translate={importing && progress?.phase === 'write' ? 'true' : undefined}>
              {buttonLabel}
            </span>
          </button>
        </div>
      </div>

      {importing && progress?.phase === 'write' && progress.totalToWrite > 0 && (
        <div className="space-y-1.5">
          <div className="h-2 w-full overflow-hidden rounded-full bg-petrol-100">
            <div
              className="h-full rounded-full bg-apricot-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="text-[11px] font-semibold text-petrol-800 tabular-nums" data-no-translate="true">
            {progress.written} / {progress.totalToWrite} ({progressPct}%)
          </p>
        </div>
      )}

      {result && !importing && (
        <div
          role="status"
          className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border p-3 text-xs font-semibold ${
            result.totalCreated > 0
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-petrol-200 bg-petrol-50 text-petrol-900'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            {result.totalCreated > 0
              ? 'Import terminé sans doublons :'
              : 'Catalogue déjà à jour, aucun doublon créé :'}
          </span>
          <span className="tabular-nums font-bold" data-no-translate="true">
            +{result.categoriesCreated} cat. · +{result.subcategoriesCreated} sous-cat. · +{result.activitiesCreated} act.
          </span>
          <span className="text-slate-600 font-medium">
            (<span data-no-translate="true">{result.totalSkipped}</span> déjà présents conservés)
          </span>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800"
        >
          {error}
        </p>
      )}

      {showList && (
        <div className="pt-2">
          <ActivityCatalogBrowser
            isPrimaryAdmin
            onImported={(res) => {
              setResult(res);
              onImported?.(res);
            }}
            onToast={onToast}
          />
        </div>
      )}
    </section>
  );
}
