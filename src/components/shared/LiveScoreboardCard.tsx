import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Clock,
  Pencil,
  Share2,
  Trophy,
} from 'lucide-react';
import { getDisciplineSurface } from '../../data/courtSurfaces';
import {
  getCompetitorInitials,
  parseMatchBreakdown,
  type ScoreBreakdownColumn,
} from '../../utils/courtSurfaceLogic';
import { FittedText } from './FittedText';
import { EASE_SMOOTH } from './UiPrimitives';

export interface ScoreboardCompetitor {
  id: string;
  name: string;
  seed?: number;
  avatarUrl?: string;
  badgeText?: string;
  accentBg?: string;
}

export interface ScoreboardPreviousMatch {
  id: string;
  roundLabel: string;
  competitorA: ScoreboardCompetitor;
  competitorB: ScoreboardCompetitor;
  scoreA: number | null;
  scoreB: number | null;
  detail?: string;
  winnerId?: string | null;
  ownerId: 'A' | 'B' | 'both';
}

export interface LiveScoreboardCardProps {
  /** Sport / discipline name — automatically picks the matching generated court/arena texture */
  discipline: string;
  /** Centered top eyebrow (e.g. "Open Padel · Court Central · Finale") */
  eyebrow: string;
  /** Center status headline between the two giant scores (e.g. "Finale", "Set 3", "En cours") */
  centerStatusLabel: string;
  /** Optional secondary line under center status (e.g. "6-4, 7-5" or "40 - 0") */
  centerSubLabel?: string;
  competitorA: ScoreboardCompetitor;
  competitorB: ScoreboardCompetitor;
  scoreA: number | null;
  scoreB: number | null;
  winnerId?: string | null;
  /** Optional raw detail string (e.g. "6-2, 6-2, 5-6") parsed into set/round columns */
  detail?: string;
  /** Optional explicit breakdown columns (overrides parsing detail) */
  breakdownOverride?: ScoreBreakdownColumn[];
  /** Primary pill button label inside the card */
  primaryActionLabel?: string;
  primaryActionIcon?: 'edit' | 'trophy' | 'clock';
  onPrimaryAction?: () => void;
  /** Quiet bottom caption under the primary button */
  footerCaption?: string;
  /** Lower frosted drawer title */
  drawerTitle?: string;
  /** Previous matches / head-to-head history displayed in the lower drawer */
  previousMatches?: ScoreboardPreviousMatch[];
  /** Clicking a previous match lets the user inspect it on the scoreboard */
  onSelectMatch?: (matchId: string) => void;
  /** Optional handler for top-right quick history/cycle button */
  onCycleFeatured?: () => void;
  cycleTooltip?: string;
  /** Optional custom hero image override */
  customBackgroundUrl?: string;
  className?: string;
}

function CompetitorAvatar({
  competitor,
  size = 'lg',
}: {
  competitor: ScoreboardCompetitor;
  size?: 'sm' | 'lg';
}) {
  const dim = size === 'lg' ? 'h-14 w-14 sm:h-16 sm:w-16 text-base' : 'h-8 w-8 text-[11px]';
  const badgeDim = size === 'lg' ? 'min-w-[20px] h-5 text-[10px] px-1' : 'min-w-[14px] h-3.5 text-[9px] px-0.5';
  const bg = competitor.accentBg || '#1E293B';

  return (
    <div className="relative shrink-0 inline-flex items-center justify-center">
      {competitor.avatarUrl ? (
        <img
          src={competitor.avatarUrl}
          alt={competitor.name}
          referrerPolicy="no-referrer"
          className={`${dim} rounded-full object-cover ring-2 ring-white/25 shadow-md bg-slate-900`}
        />
      ) : (
        <div
          style={{ backgroundColor: bg }}
          className={`${dim} rounded-full flex items-center justify-center font-display font-extrabold text-white ring-2 ring-white/25 shadow-md select-none`}
        >
          {getCompetitorInitials(competitor.name)}
        </div>
      )}
      {competitor.badgeText && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 inline-flex items-center justify-center rounded-full bg-white text-slate-950 font-bold ring-1 ring-black/30 shadow-xs leading-none ${badgeDim}`}
        >
          {competitor.badgeText}
        </span>
      )}
    </div>
  );
}

export function LiveScoreboardCard({
  discipline,
  eyebrow,
  centerStatusLabel,
  centerSubLabel,
  competitorA,
  competitorB,
  scoreA,
  scoreB,
  winnerId,
  detail,
  breakdownOverride,
  primaryActionLabel,
  primaryActionIcon = 'edit',
  onPrimaryAction,
  footerCaption,
  drawerTitle = 'Matchs précédents',
  previousMatches = [],
  onSelectMatch,
  onCycleFeatured,
  cycleTooltip = 'Voir un autre match',
  customBackgroundUrl,
  className = '',
}: LiveScoreboardCardProps) {
  const surface = useMemo(() => getDisciplineSurface(discipline), [discipline]);
  const [selectedSide, setSelectedSide] = useState<'A' | 'B'>('A');
  const [copied, setCopied] = useState(false);

  const columns = useMemo<ScoreBreakdownColumn[]>(
    () =>
      breakdownOverride && breakdownOverride.length > 0
        ? breakdownOverride
        : parseMatchBreakdown(detail, scoreA, scoreB, surface.periodPrefix),
    [breakdownOverride, detail, scoreA, scoreB, surface.periodPrefix]
  );

  const aWon = Boolean(winnerId && winnerId === competitorA.id);
  const bWon = Boolean(winnerId && winnerId === competitorB.id);
  const aLeading =
    aWon || (!bWon && scoreA !== null && scoreB !== null && scoreA > scoreB);
  const bLeading =
    bWon || (!aWon && scoreA !== null && scoreB !== null && scoreB > scoreA);

  const visibleHistory = useMemo(() => {
    const filtered = previousMatches.filter(
      (m) => m.ownerId === selectedSide || m.ownerId === 'both'
    );
    return filtered.length > 0 ? filtered : previousMatches;
  }, [previousMatches, selectedSide]);

  const handleShare = async () => {
    const summary = `${eyebrow}\n${competitorA.name} ${scoreA ?? '–'} - ${scoreB ?? '–'} ${competitorB.name}${detail ? ` (${detail})` : ''}`;
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: eyebrow, text: summary });
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(summary);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // User dismissed share sheet — safe no-op
    }
  };

  const ActionIcon =
    primaryActionIcon === 'trophy'
      ? Trophy
      : primaryActionIcon === 'clock'
      ? Clock
      : Pencil;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE_SMOOTH }}
      className={`relative overflow-hidden rounded-[28px] border border-white/15 shadow-[0_24px_56px_-24px_rgba(0,0,0,0.65)] text-white select-none ${className}`}
      style={{ backgroundColor: '#121512' }}
      aria-label={`Tableau des scores : ${competitorA.name} contre ${competitorB.name}`}
    >
      {/* Overhead Discipline Surface Background */}
      <img
        src={customBackgroundUrl || surface.image}
        alt={`Surface ${surface.label}`}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center scale-[1.01]"
      />
      {/* Cinematic readability vignettes matching the reference screenshot */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.46) 0%, rgba(0,0,0,0.12) 28%, rgba(0,0,0,0.28) 54%, rgba(0,0,0,0.72) 100%)',
        }}
      />

      <div className="relative z-10 flex flex-col">
        {/* Top Handle & Translucent Action Circles */}
        <div className="relative flex items-center justify-center px-4 pt-3 pb-1">
          <span
            aria-hidden="true"
            className="h-1 w-10 rounded-full bg-white/35"
          />
          <div className="absolute right-4 top-2.5 flex items-center gap-2">
            {onCycleFeatured && (
              <button
                type="button"
                onClick={onCycleFeatured}
                title={cycleTooltip}
                aria-label={cycleTooltip}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/18 text-white backdrop-blur-md transition hover:bg-white/28 cursor-pointer"
              >
                <Clock className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleShare}
              title={copied ? 'Score copié' : 'Partager le score'}
              aria-label={copied ? 'Score copié' : 'Partager le score'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/18 text-white backdrop-blur-md transition hover:bg-white/28 cursor-pointer"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Share2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Centered Eyebrow (Tournament · Venue · Round) */}
        <p className="mt-2 px-14 text-center text-xs font-medium tracking-wide text-white/90 drop-shadow-xs">
          {eyebrow}
        </p>

        {/* Big Scoreboard Hero */}
        <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-5 sm:px-8">
          {/* Score A */}
          <div className="flex items-center justify-center gap-2 min-w-0">
            <span className="font-display text-6xl sm:text-7xl font-bold leading-none tabular-nums tracking-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]">
              {scoreA !== null ? scoreA : '–'}
            </span>
            {aLeading && (
              <span
                aria-label="En tête"
                className="h-2.5 w-2.5 shrink-0 rounded-full shadow-xs"
                style={{ backgroundColor: surface.accentHex }}
              />
            )}
          </div>

          {/* Center Status */}
          <div className="text-center px-2 min-w-[76px]">
            <p className="text-sm sm:text-base font-semibold leading-tight text-white/95 drop-shadow-xs">
              {centerStatusLabel}
            </p>
            {centerSubLabel && (
              <p className="mt-0.5 font-mono text-xs font-medium tabular-nums text-white/80">
                {centerSubLabel}
              </p>
            )}
          </div>

          {/* Score B */}
          <div className="flex items-center justify-center gap-2 min-w-0">
            {bLeading && (
              <span
                aria-label="En tête"
                className="h-2.5 w-2.5 shrink-0 rounded-full shadow-xs"
                style={{ backgroundColor: surface.accentHex }}
              />
            )}
            <span className="font-display text-6xl sm:text-7xl font-bold leading-none tabular-nums tracking-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]">
              {scoreB !== null ? scoreB : '–'}
            </span>
          </div>
        </div>

        {/* Circular Competitor Avatars & Names */}
        <div className="mt-4 grid grid-cols-2 gap-4 px-5 sm:px-8">
          <div className="flex flex-col items-center gap-2 min-w-0">
            <CompetitorAvatar competitor={competitorA} size="lg" />
            <div className="w-full max-w-[180px] text-center">
              <FittedText
                as="p"
                align="center"
                className="text-sm font-semibold text-white drop-shadow-xs"
                minScale={0.72}
              >
                {`${competitorA.seed ? `${competitorA.seed} ` : ''}${competitorA.name}`}
              </FittedText>
            </div>
          </div>
          <div className="flex flex-col items-center gap-2 min-w-0">
            <CompetitorAvatar competitor={competitorB} size="lg" />
            <div className="w-full max-w-[180px] text-center">
              <FittedText
                as="p"
                align="center"
                className="text-sm font-semibold text-white drop-shadow-xs"
                minScale={0.72}
              >
                {`${competitorB.seed ? `${competitorB.seed} ` : ''}${competitorB.name}`}
              </FittedText>
            </div>
          </div>
        </div>

        {/* Hairline Box-Score Breakdown Table */}
        <div className="mt-6 px-5 sm:px-8">
          <div className="grid items-center gap-2 pb-1.5 border-b border-white/18 text-[11px] font-medium text-white/65" style={{ gridTemplateColumns: `minmax(0, 1fr) repeat(${columns.length}, minmax(26px, auto))` }}>
            <span>{winnerId ? 'Final' : centerStatusLabel}</span>
            {columns.map((col, idx) => (
              <span key={`${col.label}-${idx}`} className="text-center font-mono tabular-nums">
                {col.label}
              </span>
            ))}
          </div>
          {/* Row A */}
          <div className="grid items-center gap-2 py-2 border-b border-white/12 text-xs sm:text-sm" style={{ gridTemplateColumns: `minmax(0, 1fr) repeat(${columns.length}, minmax(26px, auto))` }}>
            <div className="flex items-center gap-1.5 min-w-0">
              {competitorA.seed && (
                <span className="font-mono text-[11px] text-white/55 shrink-0">{competitorA.seed}</span>
              )}
              <span className={`truncate ${aWon ? 'font-bold text-white' : 'font-medium text-white/85'}`}>
                {competitorA.name}
              </span>
              {aWon && (
                <span
                  aria-label="Vainqueur"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: surface.accentHex }}
                />
              )}
            </div>
            {columns.map((col, idx) => (
              <span
                key={`a-${idx}`}
                className={`text-center font-mono tabular-nums ${
                  Number(col.a) > Number(col.b) ? 'font-bold text-white' : 'text-white/75'
                }`}
              >
                {col.a}
              </span>
            ))}
          </div>
          {/* Row B */}
          <div className="grid items-center gap-2 py-2 text-xs sm:text-sm" style={{ gridTemplateColumns: `minmax(0, 1fr) repeat(${columns.length}, minmax(26px, auto))` }}>
            <div className="flex items-center gap-1.5 min-w-0">
              {competitorB.seed && (
                <span className="font-mono text-[11px] text-white/55 shrink-0">{competitorB.seed}</span>
              )}
              <span className={`truncate ${bWon ? 'font-bold text-white' : 'font-medium text-white/85'}`}>
                {competitorB.name}
              </span>
              {bWon && (
                <span
                  aria-label="Vainqueur"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: surface.accentHex }}
                />
              )}
            </div>
            {columns.map((col, idx) => (
              <span
                key={`b-${idx}`}
                className={`text-center font-mono tabular-nums ${
                  Number(col.b) > Number(col.a) ? 'font-bold text-white' : 'text-white/75'
                }`}
              >
                {col.b}
              </span>
            ))}
          </div>
        </div>

        {/* Centered Frosted Pill Action + Quiet Footer Caption */}
        <div className="mt-5 px-5 sm:px-8 flex flex-col items-center gap-2">
          {primaryActionLabel && onPrimaryAction && (
            <button
              type="button"
              onClick={onPrimaryAction}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/20 bg-white/18 px-7 text-sm font-semibold text-white backdrop-blur-md shadow-sm transition hover:bg-white/28 active:scale-[0.98] cursor-pointer"
            >
              <ActionIcon className="h-4 w-4 shrink-0" />
              <span>{primaryActionLabel}</span>
            </button>
          )}
          <p className="text-center text-xs text-white/65">
            {footerCaption || `Surface : ${surface.label}`}
          </p>
        </div>

        {/* Deep Frosted Lower Drawer: Previous Matches / History */}
        {previousMatches.length > 0 && (
          <div
            className="mt-6 mx-2 mb-2 sm:mx-3 sm:mb-3 rounded-[22px] border p-4 backdrop-blur-xl"
            style={{
              backgroundColor: surface.drawerBg,
              borderColor: surface.drawerBorder,
            }}
          >
            <h3 className="text-center font-display text-sm font-bold text-white tracking-tight">
              {drawerTitle}
            </h3>

            {/* Segmented Toggle between Competitor A & Competitor B */}
            <div
              className="mt-3 grid grid-cols-2 gap-1 rounded-full p-1"
              style={{ backgroundColor: surface.pillBg }}
              role="tablist"
              aria-label="Filtrer les résultats par adversaire"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedSide === 'A'}
                onClick={() => setSelectedSide('A')}
                className="min-h-[36px] rounded-full px-3 text-xs font-semibold text-white truncate transition cursor-pointer"
                style={{
                  backgroundColor: selectedSide === 'A' ? surface.pillActiveBg : 'transparent',
                }}
              >
                {competitorA.name}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={selectedSide === 'B'}
                onClick={() => setSelectedSide('B')}
                className="min-h-[36px] rounded-full px-3 text-xs font-semibold text-white truncate transition cursor-pointer"
                style={{
                  backgroundColor: selectedSide === 'B' ? surface.pillActiveBg : 'transparent',
                }}
              >
                {competitorB.name}
              </button>
            </div>

            {/* Previous Matches Rows */}
            <div className="mt-3 divide-y divide-white/10">
              {visibleHistory.map((item) => {
                const rowCols = parseMatchBreakdown(
                  item.detail,
                  item.scoreA,
                  item.scoreB,
                  surface.periodPrefix
                );
                const itemAWon = Boolean(item.winnerId && item.winnerId === item.competitorA.id);
                const itemBWon = Boolean(item.winnerId && item.winnerId === item.competitorB.id);
                const interactive = Boolean(onSelectMatch);

                const content = (
                  <div className="w-full py-3 space-y-1.5 text-left">
                    <p className="text-[11px] font-medium text-white/60">
                      {item.roundLabel}
                    </p>
                    {/* Competitor A row */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <CompetitorAvatar competitor={item.competitorA} size="sm" />
                        <span className={`text-xs sm:text-sm truncate ${itemAWon ? 'font-bold text-white' : 'text-white/75'}`}>
                          {item.competitorA.seed ? (
                            <span className="mr-1 font-mono text-[11px] text-white/50">
                              {item.competitorA.seed}
                            </span>
                          ) : null}
                          {item.competitorA.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center gap-1.5 font-mono text-sm tabular-nums">
                          {rowCols.map((c, idx) => (
                            <span
                              key={`ha-${idx}`}
                              className={
                                Number(c.a) > Number(c.b)
                                  ? 'font-bold text-white min-w-[14px] text-center'
                                  : 'text-white/60 min-w-[14px] text-center'
                              }
                            >
                              {c.a}
                            </span>
                          ))}
                        </div>
                        <span className="w-2.5 flex justify-center">
                          {itemAWon && (
                            <span
                              aria-label="Vainqueur"
                              className="inline-block h-0 w-0 border-y-[4px] border-y-transparent border-r-[5px]"
                              style={{ borderRightColor: '#FFFFFF' }}
                            />
                          )}
                        </span>
                      </div>
                    </div>
                    {/* Competitor B row */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <CompetitorAvatar competitor={item.competitorB} size="sm" />
                        <span className={`text-xs sm:text-sm truncate ${itemBWon ? 'font-bold text-white' : 'text-white/75'}`}>
                          {item.competitorB.seed ? (
                            <span className="mr-1 font-mono text-[11px] text-white/50">
                              {item.competitorB.seed}
                            </span>
                          ) : null}
                          {item.competitorB.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center gap-1.5 font-mono text-sm tabular-nums">
                          {rowCols.map((c, idx) => (
                            <span
                              key={`hb-${idx}`}
                              className={
                                Number(c.b) > Number(c.a)
                                  ? 'font-bold text-white min-w-[14px] text-center'
                                  : 'text-white/60 min-w-[14px] text-center'
                              }
                            >
                              {c.b}
                            </span>
                          ))}
                        </div>
                        <span className="w-2.5 flex justify-center">
                          {itemBWon && (
                            <span
                              aria-label="Vainqueur"
                              className="inline-block h-0 w-0 border-y-[4px] border-y-transparent border-r-[5px]"
                              style={{ borderRightColor: '#FFFFFF' }}
                            />
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                );

                return interactive ? (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectMatch?.(item.id)}
                    className="block w-full rounded-xl px-1.5 -mx-1.5 transition hover:bg-white/8 cursor-pointer"
                  >
                    {content}
                  </button>
                ) : (
                  <div key={item.id}>{content}</div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </motion.section>
  );
}
