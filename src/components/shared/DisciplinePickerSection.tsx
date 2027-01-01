import { useId, useMemo, useRef, useState} from'react';
import { Check, Plus, Search, Sparkles, X } from 'lucide-react';
import { useI18n} from'../../i18n/I18nContext';
import {
  findDisciplineSuggestions,
  normalizeDisciplineKey,
  resolveCanonicalDiscipline,
} from '../../utils/disciplineSuggestions';
import { pickCompactVisibleDisciplines } from '../../utils/disciplineCatalogSource';

export interface DisciplinePickerSectionProps {
  label: string;
  catalog: ReadonlyArray<string>;
  selected: ReadonlyArray<string>;
  placeholder: string;
  error?: string;
  onToggle: (discipline: string) => void;
  onAddOrSelect: (discipline: string) => { label: string; isNew: boolean; alreadySelected: boolean};
}

export function DisciplinePickerSection({
  label,
  catalog,
  selected,
  placeholder,
  error,
  onToggle,
  onAddOrSelect,
}: DisciplinePickerSectionProps) {
  const { t} = useI18n();
  const inputId = useId();
  const listboxId =`${inputId}-listbox`;
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [feedback, setFeedback] = useState<string>('');
  const blurTimerRef = useRef<number | null>(null);

  const selectedKeys = useMemo(
    () => new Set(selected.map((d) => normalizeDisciplineKey(d))),
    [selected]
  );

  const suggestions = useMemo(
    () => findDisciplineSuggestions(query, catalog, selected, 10),
    [query, catalog, selected]
  );

  const visibleDisciplines = useMemo(
    () => pickCompactVisibleDisciplines({ catalog, selected, maxUnselected: 12 }),
    [catalog, selected]
  );

  const trimmedQuery = query.trim().replace(/\s+/g, ' ');
  const exactMatch = useMemo(
    () => (trimmedQuery ? resolveCanonicalDiscipline(trimmedQuery, catalog) : null),
    [trimmedQuery, catalog]
  );

  const showCreateOption = Boolean(trimmedQuery && exactMatch && !exactMatch.isExisting);
  const totalOptions = suggestions.length + (showCreateOption ? 1 : 0);

  const commitDiscipline = (raw: string) => {
    const clean = raw.trim().replace(/\s+/g, ' ');
    if (!clean) return;
    const result = onAddOrSelect(clean);
    if (!result.label) return;
    if (result.alreadySelected) {
      setFeedback(t(`« ${result.label} » est déjà sélectionnée`));
    } else if (result.isNew) {
      setFeedback(t(`« ${result.label} » ajoutée et enregistrée`));
    } else {
      setFeedback(t(`« ${result.label} » sélectionnée`));
    }
    setQuery('');
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key ==='ArrowDown') {
      if (totalOptions === 0) return;
      e.preventDefault();
      setOpen(true);
      setActiveIndex((prev) => (prev + 1) % totalOptions);
    } else if (e.key ==='ArrowUp') {
      if (totalOptions === 0) return;
      e.preventDefault();
      setOpen(true);
      setActiveIndex((prev) => (prev <= 0 ? totalOptions - 1 : prev - 1));
    } else if (e.key ==='Escape') {
      setOpen(false);
      setActiveIndex(-1);
    } else if (e.key ==='Enter') {
      e.preventDefault();
      if (open && activeIndex >= 0 && activeIndex < suggestions.length) {
        commitDiscipline(suggestions[activeIndex].label);
      } else {
        commitDiscipline(trimmedQuery);
      }
    }
  };

  return (
    <div>
      <p data-no-translate="true" className="field-label">
        {t(label)}
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {visibleDisciplines.map((disc) => {
          const isSelected = selectedKeys.has(normalizeDisciplineKey(disc));
          return (
            <button
              key={normalizeDisciplineKey(disc)}
              type="button"
              onClick={() => {
                setFeedback('');
                onToggle(disc);
              }}
              className={`flex min-h-[44px] items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-start text-xs font-bold transition cursor-pointer ${
                isSelected
                  ? 'border-petrol-900 bg-petrol-900 text-white'
                  : 'border-petrol-200/80 bg-white text-petrol-800 hover:border-apricot-400'
              }`}
            >
              <span className="truncate">{disc}</span>
              {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
            </button>
          );
        })}
      </div>
      {catalog.length > visibleDisciplines.length && (
        <p className="mt-1.5 text-[11px] font-medium text-petrol-600">
          {t('Recherchez parmi tout le catalogue ci-dessous')} ({catalog.length})
        </p>
      )}

      {selected.length > 0 && (
        <div
          className="mt-2.5 flex flex-wrap gap-1.5"
          aria-label={t('Disciplines sélectionnées')}
        >
          {selected.map((disc) => (
            <span
              key={normalizeDisciplineKey(disc)}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-petrol-900 px-3 py-1 text-xs font-semibold text-white"
            >
              <span className="truncate">{disc}</span>
              <button
                type="button"
                onClick={() => {
                  setFeedback('');
                  onToggle(disc);
                }}
                aria-label={`${t('Retirer')} ${disc}`}
                className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white/20 hover:bg-white/35 transition cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="relative mt-2.5">
        <div className="flex w-full min-w-0 gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-petrol-500/70" />
            <input
              id={inputId}
              type="text"
              role="combobox"
              aria-expanded={open && totalOptions > 0}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={
                open && activeIndex >= 0 ?`${listboxId}-opt-${activeIndex}` : undefined
              }
              autoComplete="off"
              className="field-input w-full ps-9"
              placeholder={t(placeholder)}
              value={query}
              onFocus={() => {
                if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
                if (trimmedQuery) setOpen(true);
              }}
              onBlur={() => {
                blurTimerRef.current = window.setTimeout(() => {
                  setOpen(false);
                  setActiveIndex(-1);
                }, 140);
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                setFeedback('');
                setOpen(e.target.value.trim().length > 0);
                setActiveIndex(-1);
              }}
              onKeyDown={handleKeyDown}
            />
          </div>
          <button
            type="button"
            onClick={() => commitDiscipline(trimmedQuery)}
            disabled={!trimmedQuery}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-2xl border border-petrol-200 bg-white px-3 sm:px-4 text-xs font-bold text-petrol-900 hover:border-apricot-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span data-no-translate="true">{t('Ajouter')}</span>
          </button>
        </div>

        {open && totalOptions > 0 && (
          <ul
            id={listboxId}
            role="listbox"
            className="absolute z-30 mt-1.5 w-full overflow-hidden rounded-2xl border border-petrol-200 bg-white py-1 shadow-xl"
          >
            {suggestions.map((item, idx) => {
              const highlighted = activeIndex === idx;
              return (
                <li
                  key={normalizeDisciplineKey(item.label)}
                  id={`${listboxId}-opt-${idx}`}
                  role="option"
                  aria-selected={highlighted}
                >
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      commitDiscipline(item.label);
                    }}
                    className={`flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-start text-xs font-bold transition cursor-pointer ${
                      highlighted
                        ?'bg-apricot-50 text-petrol-950'
                        :'text-petrol-900 hover:bg-petrol-50'
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    <span
                      data-no-translate="true"
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.alreadySelected
                          ?'bg-emerald-100 text-emerald-800'
                          :'bg-petrol-100 text-petrol-700'
                      }`}
                    >
                      {item.alreadySelected ? t('Déjà sélectionnée') : t('Existante')}
                    </span>
                  </button>
                </li>
              );
            })}

            {showCreateOption && (
              <li
                id={`${listboxId}-opt-${suggestions.length}`}
                role="option"
                aria-selected={activeIndex === suggestions.length}
              >
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    commitDiscipline(trimmedQuery);
                  }}
                  className={`flex w-full items-center gap-2 border-t border-petrol-100 px-3.5 py-2.5 text-start text-xs font-bold transition cursor-pointer  ${
                    activeIndex === suggestions.length
                      ?'bg-apricot-100 text-petrol-950'
                      :'text-apricot-700 hover:bg-apricot-50'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span data-no-translate="true" className="truncate">
                    {t(`Ajouter « ${trimmedQuery} »`)}
                  </span>
                </button>
              </li>
            )}
          </ul>
        )}
      </div>

      {feedback && (
        <p
          role="status"
          data-no-translate="true"
          className="mt-1.5 text-xs font-semibold text-emerald-700"
        >
          {feedback}
        </p>
      )}

      {error && (
        <p role="alert" className="mt-1 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
