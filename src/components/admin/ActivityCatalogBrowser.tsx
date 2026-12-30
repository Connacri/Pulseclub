import { useCallback, useEffect, useMemo, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ACTIVITY_CATEGORIES_V1,
  ACTIVITY_CATALOG_VERSION,
  ACTIVITY_ITEMS_V1,
  ACTIVITY_SUBCATEGORIES_V1,
} from '../../data/activityCatalogV1';
import { firestoreDb } from '../../lib/firebase';
import {
  importFullActivityCatalogToFirestore,
  type ActivityCatalogImportProgress,
  type ActivityCatalogImportResult,
} from '../../lib/activityCatalogImport';
import { normalizeDisciplineKey } from '../../utils/disciplineSuggestions';
import {
  ACTIVITIES_CATALOG_ID,
} from '../../utils/activityCatalogImportPlan';
import {
  filterAndGroupCatalog,
  type CatalogSyncFilter,
} from '../../utils/activityCatalogBrowser';

export interface ActivityCatalogBrowserProps {
  isPrimaryAdmin?: boolean;
  onImported?: (result: ActivityCatalogImportResult) => void;
  onToast?: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

export function ActivityCatalogBrowser({
  isPrimaryAdmin = false,
  onImported,
  onToast,
}: ActivityCatalogBrowserProps) {
  const [search, setSearch] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<string>('all');
  const [syncFilter, setSyncFilter] = useState<CatalogSyncFilter>('all');
  const [expandedSubs, setExpandedSubs] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const sub of ACTIVITY_SUBCATEGORIES_V1.slice(0, 3)) {
      initial[sub.id] = true;
    }
    return initial;
  });

  const [checkingCloud, setCheckingCloud] = useState(false);
  const [cloudChecked, setCloudChecked] = useState(false);
  const [existingIds, setExistingIds] = useState<Set<string>>(() => new Set());
  const [existingFrLabels, setExistingFrLabels] = useState<Set<string>>(() => new Set());
  const [cloudError, setCloudError] = useState('');

  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState<ActivityCatalogImportProgress | null>(null);

  const checkCloudStatus = useCallback(async () => {
    if (checkingCloud) return;
    setCheckingCloud(true);
    setCloudError('');
    try {
      const snap = await getDocs(
        collection(firestoreDb, 'platform_catalogs', ACTIVITIES_CATALOG_ID, 'items')
      );
      const ids = new Set<string>();
      const labels = new Set<string>();
      for (const docSnap of snap.docs) {
        const data = docSnap.data();
        ids.add(docSnap.id.trim().toLowerCase());
        if (typeof data.slug === 'string' && data.slug.trim()) {
          ids.add(data.slug.trim().toLowerCase());
        }
        if (typeof data.label === 'string' && data.label.trim()) {
          const k = normalizeDisciplineKey(data.label);
          if (k) labels.add(k);
        }
        const nameObj = data.name as Record<string, unknown> | undefined;
        if (typeof nameObj?.fr === 'string' && nameObj.fr.trim()) {
          const k = normalizeDisciplineKey(nameObj.fr);
          if (k) labels.add(k);
        }
      }
      setExistingIds(ids);
      setExistingFrLabels(labels);
      setCloudChecked(true);
    } catch {
      setCloudError('Impossible de vérifier l’état Cloud pour le moment.');
    } finally {
      setCheckingCloud(false);
    }
  }, [checkingCloud]);

  // One-time read on mount when Founder opens the catalog list (never a continuous listener).
  useEffect(() => {
    if (!isPrimaryAdmin) return;
    void checkCloudStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPrimaryAdmin]);

  const filtered = useMemo(
    () =>
      filterAndGroupCatalog({
        categories: ACTIVITY_CATEGORIES_V1,
        subcategories: ACTIVITY_SUBCATEGORIES_V1,
        activities: ACTIVITY_ITEMS_V1,
        search,
        selectedCategoryId,
        selectedSubcategoryId,
        syncFilter: cloudChecked ? syncFilter : 'all',
        existingIds,
        existingFrLabels,
      }),
    [search, selectedCategoryId, selectedSubcategoryId, syncFilter, cloudChecked, existingIds, existingFrLabels]
  );

  // Also compute global sync summary independent of search/category filters.
  const globalSync = useMemo(() => {
    if (!cloudChecked) return { synced: 0, missing: ACTIVITY_ITEMS_V1.length };
    const summary = filterAndGroupCatalog({
      categories: ACTIVITY_CATEGORIES_V1,
      subcategories: ACTIVITY_SUBCATEGORIES_V1,
      activities: ACTIVITY_ITEMS_V1,
      existingIds,
      existingFrLabels,
    });
    return { synced: summary.totalSynced, missing: summary.totalMissing };
  }, [cloudChecked, existingIds, existingFrLabels]);

  const isFiltered =
    search.trim().length > 0 ||
    selectedCategoryId !== 'all' ||
    selectedSubcategoryId !== 'all' ||
    syncFilter !== 'all';

  const handleCategoryChange = (catId: string) => {
    setSelectedCategoryId(catId);
    setSelectedSubcategoryId('all');
  };

  const toggleSub = (subId: string) => {
    setExpandedSubs((prev) => ({ ...prev, [subId]: !prev[subId] }));
  };

  const expandAllVisible = () => {
    const next: Record<string, boolean> = { ...expandedSubs };
    for (const g of filtered.groups) {
      for (const s of g.subcategories) {
        next[s.subcategory.id] = true;
      }
    }
    setExpandedSubs(next);
  };

  const collapseAllVisible = () => {
    const next: Record<string, boolean> = { ...expandedSubs };
    for (const g of filtered.groups) {
      for (const s of g.subcategories) {
        next[s.subcategory.id] = false;
      }
    }
    setExpandedSubs(next);
  };

  const handleImportMissing = async () => {
    if (importing || !isPrimaryAdmin) return;
    setImporting(true);
    setCloudError('');
    setProgress({ phase: 'auth', written: 0, totalToWrite: 0 });
    try {
      const res = await importFullActivityCatalogToFirestore({
        onProgress: (p) => setProgress(p),
      });
      onImported?.(res);
      onToast?.(
        res.totalCreated > 0
          ? `${res.totalCreated} éléments ajoutés au catalogue Cloud (${res.totalSkipped} déjà présents conservés).`
          : `Catalogue déjà à jour (${res.totalSkipped} éléments présents, aucun doublon créé).`,
        res.totalCreated > 0 ? 'success' : 'info'
      );
      await checkCloudStatus();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Échec de l’import du catalogue.';
      const clean = msg.replace(/Firebase|Firestore/gi, 'Cloud');
      setCloudError(clean);
      onToast?.(clean, 'error');
    } finally {
      setImporting(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setSelectedCategoryId('all');
    setSelectedSubcategoryId('all');
    setSyncFilter('all');
  };

  return (
    <section
      data-testid="founder-activity-catalog-browser"
      className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
    >
      {/* Top header & actions */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-lg font-extrabold text-petrol-900 sm:text-xl">
              Référentiel complet des activités
            </h2>
            <span
              data-no-translate="true"
              className="rounded-md bg-petrol-50 px-2 py-0.5 text-[11px] font-bold text-petrol-800"
            >
              v{ACTIVITY_CATALOG_VERSION}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            5 catégories · 30 sous-catégories · 530 activités (FR / EN / AR)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPrimaryAdmin && (
            <>
              <button
                type="button"
                disabled={checkingCloud}
                onClick={() => void checkCloudStatus()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${checkingCloud ? 'animate-spin' : ''}`} />
                <span>Vérifier Cloud</span>
              </button>
              <button
                type="button"
                disabled={importing}
                onClick={() => void handleImportMissing()}
                className="btn-amber inline-flex min-h-10 items-center gap-1.5 rounded-full bg-apricot-500 px-4 text-xs font-extrabold text-petrol-950 hover:bg-apricot-400 disabled:opacity-60 cursor-pointer"
              >
                {importing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                <span data-no-translate={importing && progress?.phase === 'write' ? 'true' : undefined}>
                  {importing && progress?.phase === 'write' && progress.totalToWrite > 0
                    ? `Importation… ${progress.written}/${progress.totalToWrite}`
                    : importing
                      ? 'Vérification…'
                      : 'Importer le catalogue complet (530)'}
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Sync summary strip (when Cloud checked) */}
      {cloudChecked && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-xs">
          <div className="inline-flex items-center gap-1.5 font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span data-no-translate="true" className="tabular-nums">{globalSync.synced}</span>
            <span>dans le Cloud</span>
          </div>
          <span className="text-slate-300">|</span>
          <div className="inline-flex items-center gap-1.5 font-bold text-amber-800">
            <CircleDashed className="h-4 w-4 text-amber-600" />
            <span data-no-translate="true" className="tabular-nums">{globalSync.missing}</span>
            <span>à importer</span>
          </div>
          <div className="ml-auto flex flex-wrap gap-1.5">
            {(['all', 'synced', 'missing'] as const).map((filterId) => (
              <button
                key={filterId}
                type="button"
                onClick={() => setSyncFilter(filterId)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                  syncFilter === filterId
                    ? 'bg-petrol-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {filterId === 'all' ? 'Toutes' : filterId === 'synced' ? 'Dans Cloud' : 'À importer'}
              </button>
            ))}
          </div>
        </div>
      )}

      {cloudError && (
        <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
          {cloudError}
        </p>
      )}

      {/* Search + Subcategory filter */}
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_280px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher en français, anglais, arabe ou identifiant…"
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-9 text-sm text-slate-900 outline-none focus:border-amber-400 focus:bg-white"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Effacer la recherche"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <select
          value={selectedSubcategoryId}
          onChange={(e) => setSelectedSubcategoryId(e.target.value)}
          aria-label="Filtrer par sous-catégorie"
          className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-800 outline-none focus:border-amber-400"
        >
          <option value="all">Toutes les sous-catégories</option>
          {filtered.availableSubcategories.map((sub) => (
            <option key={sub.id} value={sub.id}>
              {sub.fr}
            </option>
          ))}
        </select>
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleCategoryChange('all')}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
            selectedCategoryId === 'all'
              ? 'bg-[#073E46] text-white shadow-sm'
              : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
          }`}
        >
          <span>Toutes</span>
          <span
            data-no-translate="true"
            className={`rounded-full px-1.5 py-0.5 text-[10px] font-black tabular-nums ${
              selectedCategoryId === 'all' ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
            }`}
          >
            {filtered.categoryCounts.all}
          </span>
        </button>

        {ACTIVITY_CATEGORIES_V1.map((cat) => {
          const active = selectedCategoryId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                active
                  ? 'bg-[#073E46] text-white shadow-sm'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span data-no-translate="true">{cat.fr}</span>
              <span
                data-no-translate="true"
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-black tabular-nums ${
                  active ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                }`}
              >
                {filtered.categoryCounts[cat.id] || 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Results toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <p className="inline-flex items-center gap-1.5 font-semibold">
          <span data-no-translate="true" className="font-extrabold text-petrol-900 tabular-nums">
            {filtered.totalMatched}
          </span>
          <span>activité(s) affichée(s)</span>
          {isFiltered && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-2 font-bold text-amber-700 underline hover:text-amber-800 cursor-pointer"
            >
              Réinitialiser
            </button>
          )}
        </p>

        <div className="flex items-center gap-3 font-bold">
          <button
            type="button"
            onClick={expandAllVisible}
            className="text-petrol-800 hover:underline cursor-pointer"
          >
            Tout déplier
          </button>
          <span className="text-slate-300">·</span>
          <button
            type="button"
            onClick={collapseAllVisible}
            className="text-slate-600 hover:underline cursor-pointer"
          >
            Tout replier
          </button>
        </div>
      </div>

      {/* Hierarchical groups */}
      {filtered.groups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center space-y-2">
          <p className="text-sm font-bold text-slate-700">Aucune activité trouvée.</p>
          <p className="text-xs text-slate-500">Modifiez votre recherche ou réinitialisez les filtres.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.groups.map(({ category, subcategories, totalActivities, syncedActivities }) => (
            <div
              key={category.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/40"
            >
              {/* Category header */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#073E46] px-4 py-3 text-white">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5" data-no-translate="true">
                    <h3 className="font-display text-sm font-extrabold sm:text-base">{category.fr}</h3>
                    <span className="text-xs text-white/70">{category.en}</span>
                    <span className="text-xs text-amber-300" dir="rtl">{category.ar}</span>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-white/60" data-no-translate="true">
                    id: {category.id}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-bold" data-no-translate="true">
                  {cloudChecked && (
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-emerald-200 tabular-nums">
                      {syncedActivities}/{totalActivities} Cloud
                    </span>
                  )}
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-white tabular-nums">
                    {totalActivities}
                  </span>
                </div>
              </div>

              {/* Subcategories */}
              <div className="divide-y divide-slate-200 bg-white">
                {subcategories.map(({ subcategory, activities }) => {
                  const isOpen = isFiltered || Boolean(expandedSubs[subcategory.id]);
                  const subSynced = activities.filter((a) => a.isSynced).length;
                  return (
                    <div key={subcategory.id}>
                      <button
                        type="button"
                        onClick={() => toggleSub(subcategory.id)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-slate-50 cursor-pointer"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {isOpen ? (
                            <ChevronDown className="h-4 w-4 shrink-0 text-petrol-700" />
                          ) : (
                            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                          )}
                          <div className="min-w-0" data-no-translate="true">
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                              <span className="text-sm font-bold text-slate-900">{subcategory.fr}</span>
                              <span className="text-xs text-slate-500">{subcategory.en}</span>
                              <span className="text-xs text-petrol-700" dir="rtl">{subcategory.ar}</span>
                            </div>
                            <p className="font-mono text-[10px] text-slate-400">id: {subcategory.id}</p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 text-[11px] font-bold" data-no-translate="true">
                          {cloudChecked && (
                            <span
                              className={`tabular-nums ${
                                subSynced === activities.length ? 'text-emerald-700' : 'text-amber-700'
                              }`}
                            >
                              {subSynced}/{activities.length}
                            </span>
                          )}
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700 tabular-nums">
                            {activities.length}
                          </span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="overflow-x-auto border-t border-slate-100 bg-slate-50/40">
                          <table className="w-full min-w-[640px] text-left text-xs">
                            <thead>
                              <tr className="border-b border-slate-200/80 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                                <th className="px-4 py-2">ID</th>
                                <th className="px-4 py-2">Français</th>
                                <th className="px-4 py-2">English</th>
                                <th className="px-4 py-2 text-right">العربية</th>
                                {cloudChecked && <th className="px-4 py-2 text-center">Cloud</th>}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                              {activities.map((act) => (
                                <tr key={act.id} className="hover:bg-petrol-50/40 transition-colors">
                                  <td className="px-4 py-2 font-mono text-[11px] text-slate-500 whitespace-nowrap" data-no-translate="true">
                                    {act.id}
                                  </td>
                                  <td className="px-4 py-2 font-semibold text-slate-900" data-no-translate="true">
                                    {act.fr}
                                  </td>
                                  <td className="px-4 py-2 text-slate-600" data-no-translate="true">
                                    {act.en}
                                  </td>
                                  <td className="px-4 py-2 text-right font-medium text-petrol-900" dir="rtl" data-no-translate="true">
                                    {act.ar}
                                  </td>
                                  {cloudChecked && (
                                    <td className="px-4 py-2 text-center whitespace-nowrap">
                                      {act.isSynced ? (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                          <CheckCircle2 className="h-3 w-3" />
                                          OK
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                          <CircleDashed className="h-3 w-3" />
                                          À importer
                                        </span>
                                      )}
                                    </td>
                                  )}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
