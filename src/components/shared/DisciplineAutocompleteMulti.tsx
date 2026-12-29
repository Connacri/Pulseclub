import React, { useId, useMemo, useRef, useState } from 'react';
import { Plus, Search, Sparkles, X } from 'lucide-react';
import {
  addDisciplineSelection,
  canCreateCustomDiscipline,
  filterDisciplineSuggestions,
  mergeUniqueDisciplineLabels,
  removeDisciplineSelection,
  sanitizeDisciplineLabel,
} from '../../utils/disciplineSuggestions';
import { registerCustomDiscipline } from '../../hooks/useDisciplineCatalog';

export interface DisciplineAutocompleteMultiProps {
  label?: string;
  helperText?: string;
  placeholder?: string;
  values: string[];
  onChange: (nextValues: string[]) => void;
  catalog: ReadonlyArray<string>;
  /** Optional extra suggestions (e.g. club/settings custom disciplines). */
  extraOptions?: ReadonlyArray<string>;
  /** Called whenever the user creates a brand-new discipline not yet in the catalog. */
  onCreateCustomDiscipline?: (label: string) => void;
  maxSelections?: number;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export function DisciplineAutocompleteMulti({
  label = 'Discipline concernée (optionnel)',
  helperText = 'Choisissez une ou plusieurs disciplines existantes ou saisissez la vôtre pour la créer.',
  placeholder = 'Ex : Padel, Escalade, CrossFit…',
  values,
  onChange,
  catalog,
  extraOptions,
  onCreateCustomDiscipline,
  maxSelections = 12,
  disabled = false,
  className = '',
  id,
}: DisciplineAutocompleteMultiProps) {
  const generatedId = useId();
  const inputId = id || `disc-auto-${generatedId}`;
  const listboxId = `${inputId}-listbox`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const blurTimerRef = useRef<number | null>(null);

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [notice, setNotice] = useState('');

  const combinedCatalog = useMemo(
    () => mergeUniqueDisciplineLabels(catalog, extraOptions),
    [catalog, extraOptions]
  );

  const suggestions = useMemo(
    () => filterDisciplineSuggestions(query, combinedCatalog, values, 8),
    [query, combinedCatalog, values]
  );

  const canCreate = useMemo(
    () => canCreateCustomDiscipline(query, combinedCatalog, values),
    [query, combinedCatalog, values]
  );

  const cleanQuery = sanitizeDisciplineLabel(query);

  type DropdownItem = { kind: 'existing' | 'create'; label: string };
  const dropdownItems: DropdownItem[] = useMemo(() => {
    const items: DropdownItem[] = suggestions.map((s) => ({ kind: 'existing', label: s }));
    if (canCreate && cleanQuery) {
      items.push({ kind: 'create', label: cleanQuery });
    }
    return items;
  }, [suggestions, canCreate, cleanQuery]);

  const commitValue = (raw: string) => {
    if (disabled) return;
    setNotice('');
    const result = addDisciplineSelection(values, raw, combinedCatalog, maxSelections);
    if (result.limitReached) {
      setNotice(`Maximum ${maxSelections} disciplines sélectionnables.`);
      return;
    }
    if (!result.added) {
      if (sanitizeDisciplineLabel(raw)) {
        setNotice(`« ${sanitizeDisciplineLabel(raw)} » est déjà sélectionnée.`);
      }
      setQuery('');
      return;
    }
    if (result.isNew) {
      const registered = registerCustomDiscipline(result.added) || result.added;
      onCreateCustomDiscipline?.(registered);
    }
    onChange(result.next);
    setQuery('');
    setActiveIndex(0);
    setOpen(false);
    inputRef.current?.focus();
  };

  const handleRemove = (target: string) => {
    if (disabled) return;
    setNotice('');
    onChange(removeDisciplineSelection(values, target));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(0);
        return;
      }
      if (dropdownItems.length > 0) {
        setActiveIndex((prev) => (prev + 1) % dropdownItems.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (dropdownItems.length > 0) {
        setActiveIndex((prev) => (prev - 1 + dropdownItems.length) % dropdownItems.length);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (open && dropdownItems[activeIndex]) {
        commitValue(dropdownItems[activeIndex].label);
      } else if (cleanQuery.length >= 2) {
        commitValue(cleanQuery);
      }
    } else if (e.key === 'Escape') {
      if (open) {
        e.preventDefault();
        setOpen(false);
      }
    } else if (e.key === 'Backspace' && !query && values.length > 0) {
      handleRemove(values[values.length - 1]);
    }
  };

  const showDropdown = open && !disabled && dropdownItems.length > 0;
  const quickPickChips = useMemo(
    () => suggestions.slice(0, 6),
    [suggestions]
  );

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label htmlFor={inputId} className="field-label block">
          {label}
        </label>
      )}
      {helperText && (
        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
          {helperText}
        </p>
      )}

      {/* Selected chips */}
      {values.length > 0 && (
        <div
          className="flex flex-wrap gap-1.5"
          aria-label="Disciplines sélectionnées"
        >
          {values.map((disc) => (
            <span
              key={disc}
              className="inline-flex items-center gap-1.5 rounded-full bg-petrol-800 px-3 py-1 text-xs font-semibold text-white dark:bg-apricot-500 dark:text-petrol-950"
            >
              <span>{disc}</span>
              <button
                type="button"
                disabled={disabled}
                onClick={() => handleRemove(disc)}
                aria-label={`Retirer la discipline ${disc}`}
                className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white/20 hover:bg-white/35 transition cursor-pointer disabled:opacity-50 dark:bg-petrol-950/15 dark:hover:bg-petrol-950/30"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Autocomplete input + explicit Add/Create button */}
      <div className="relative">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={showDropdown}
              aria-controls={listboxId}
              aria-activedescendant={
                showDropdown && dropdownItems[activeIndex]
                  ? `${listboxId}-opt-${activeIndex}`
                  : undefined
              }
              autoComplete="off"
              disabled={disabled || values.length >= maxSelections}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
                setNotice('');
                setOpen(true);
              }}
              onFocus={() => {
                if (blurTimerRef.current) {
                  window.clearTimeout(blurTimerRef.current);
                  blurTimerRef.current = null;
                }
                setOpen(true);
              }}
              onBlur={() => {
                blurTimerRef.current = window.setTimeout(() => {
                  setOpen(false);
                }, 150);
              }}
              onKeyDown={handleKeyDown}
              placeholder={
                values.length >= maxSelections
                  ? `Limite atteinte (${maxSelections})`
                  : placeholder
              }
              className="field-input w-full pl-9 pr-3 text-sm"
            />
          </div>
          <button
            type="button"
            disabled={disabled || cleanQuery.length < 2 || values.length >= maxSelections}
            onClick={() => commitValue(cleanQuery)}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full bg-petrol-900 px-4 text-xs font-bold text-white transition hover:bg-petrol-800 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer dark:bg-apricot-500 dark:text-petrol-950 dark:hover:bg-apricot-400"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{canCreate ? 'Créer' : 'Ajouter'}</span>
          </button>
        </div>

        {/* Autocomplete dropdown */}
        {showDropdown && (
          <ul
            id={listboxId}
            role="listbox"
            className="absolute left-0 right-0 z-30 mt-1.5 max-h-56 overflow-y-auto rounded-2xl border border-petrol-200 bg-white p-1.5 shadow-lg dark:border-white/15 dark:bg-petrol-950"
          >
            {dropdownItems.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <li
                  key={`${item.kind}-${item.label}`}
                  id={`${listboxId}-opt-${idx}`}
                  role="option"
                  aria-selected={isActive}
                >
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      commitValue(item.label);
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                      isActive
                        ? item.kind === 'create'
                          ? 'bg-apricot-100 text-petrol-950 dark:bg-apricot-500/25 dark:text-apricot-200'
                          : 'bg-petrol-100 text-petrol-950 dark:bg-white/15 dark:text-white'
                        : 'text-slate-700 hover:bg-petrol-50 dark:text-slate-200 dark:hover:bg-white/10'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {item.kind === 'create' ? (
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-apricot-600 dark:text-apricot-400" />
                      ) : (
                        <Plus className="h-3.5 w-3.5 shrink-0 text-petrol-500 dark:text-slate-400" />
                      )}
                      <span className="truncate">
                        {item.kind === 'create'
                          ? `Créer « ${item.label} »`
                          : item.label}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.kind === 'create'
                          ? 'bg-apricot-500/20 text-apricot-900 dark:text-apricot-200'
                          : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                      }`}
                    >
                      {item.kind === 'create' ? 'Nouvelle' : 'Existante'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Quick suggestions row when closed and input empty */}
      {!open && !query && quickPickChips.length > 0 && values.length < maxSelections && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mr-0.5">
            Suggestions :
          </span>
          {quickPickChips.map((disc) => (
            <button
              key={disc}
              type="button"
              disabled={disabled}
              onClick={() => commitValue(disc)}
              className="rounded-full bg-petrol-50 px-2.5 py-1 text-[11px] font-semibold text-petrol-800 hover:bg-petrol-100 transition cursor-pointer dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/20"
            >
              + {disc}
            </button>
          ))}
        </div>
      )}

      {notice && (
        <p role="status" className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
          {notice}
        </p>
      )}
    </div>
  );
}
