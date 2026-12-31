import React, { useId, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, BadgeCheck, Bookmark, Eye, EyeOff, Zap } from 'lucide-react';
import { useAppearance } from '../../contexts/AppearanceContext';
import type { AdAppearanceId, ProfileAppearanceId } from '../../utils/appearancePresets';
import { EASE_SMOOTH } from './UiPrimitives';
import { FittedPhrase, FittedText } from './FittedText';

/* ============================================================================
 * 1. Liquid Area KPI Card (Ref Image 1 — Balance / Metric + Area Curve + 24H/7D/30D)
 * ============================================================================ */
export interface AreaTimeframeSeries {
  id: string;
  label: string;
  value: string;
  delta: string;
  trend: string;
  points: number[];
}

export function LiquidAreaKpiCard({
  title,
  unitLabel,
  series,
  onUnitClick,
  allowHide = true,
  className = '',
}: {
  title: string;
  unitLabel?: string;
  series: AreaTimeframeSeries[];
  onUnitClick?: () => void;
  allowHide?: boolean;
  className?: string;
}) {
  const { prefs } = useAppearance();
  const [activeId, setActiveId] = useState(series[1]?.id || series[0]?.id || '7d');
  const [hidden, setHidden] = useState(false);
  const gradId = useId();
  const active = series.find((s) => s.id === activeId) || series[0];
  const pts = active.points;
  const hasData = pts.length >= 2 && pts.some((v) => Number.isFinite(v) && v > 0);
  const min = hasData ? Math.min(...pts) : 0;
  const max = hasData ? Math.max(...pts) : 0;
  const span = Math.max(1, max - min);
  const W = 360;
  const H = 128;

  const coords = hasData
    ? pts.map((val, idx) => ({
        x: (idx / (pts.length - 1)) * W,
        y: H - 22 - ((val - min) / span) * (H - 42),
      }))
    : [];

  const linePath = hasData
    ? coords
        .map((pt, i) => {
          if (i === 0) return `M ${pt.x} ${pt.y}`;
          const prev = coords[i - 1];
          const cx = (prev.x + pt.x) / 2;
          return `C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
        })
        .join(' ')
    : '';
  const areaPath = hasData ? `${linePath} L ${W} ${H} L 0 ${H} Z` : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE_SMOOTH }}
      className={`bento-dark-card relative overflow-hidden rounded-[30px] pt-5 flex flex-col justify-between min-w-0 border border-[#E6D5B7]/14 ${className}`}
    >
      <div className="relative z-10 px-5 sm:px-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <FittedPhrase
              text={title}
              className="text-sm font-medium text-[#E6D5B7]/80 leading-snug"
            />
            {allowHide && (
              <button
                type="button"
                onClick={() => setHidden((h) => !h)}
                aria-label={hidden ? 'Afficher la valeur' : 'Masquer la valeur'}
                className="p-1 shrink-0 rounded-full text-[#E6D5B7]/65 hover:text-[#E6D5B7] hover:bg-white/10 transition-colors cursor-pointer"
              >
                {hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            )}
          </div>
          {unitLabel && (
            <button
              type="button"
              onClick={onUnitClick}
              className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#E6D5B7] ring-1 ring-[#E6D5B7]/15 hover:bg-white/16 transition-colors cursor-pointer whitespace-nowrap"
            >
              {unitLabel}
            </button>
          )}
        </div>

        <FittedText
          as="p"
          className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white tabular-nums leading-none"
        >
          {hidden ? '••••••' : active.value}
        </FittedText>

        <div className="mt-2.5 flex flex-wrap items-center gap-2.5 text-xs font-semibold tabular-nums">
          <span className="text-[#FA9D52]">{hidden ? '•••' : active.delta}</span>
          <span className="text-[#E6D5B7]/50" aria-hidden="true">·</span>
          <span className="inline-flex items-center rounded-md bg-[#F88324]/20 px-2 py-0.5 text-[11px] font-bold text-[#FA9D52]">
            {active.trend}
          </span>
        </div>
      </div>

      <div className={`relative w-full ${hasData ? 'mt-4 h-32' : 'mt-4 h-24'}`}>
        {prefs.animatedBg && (
          <div
            aria-hidden="true"
            className="pc-aura-animate pointer-events-none absolute -bottom-10 left-1/4 h-28 w-1/2 rounded-full bg-[#F88324]/24 blur-2xl"
          />
        )}
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full w-full block">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F88324" stopOpacity={hasData ? '0.52' : '0.26'} />
              <stop offset="65%" stopColor="#F88324" stopOpacity={hasData ? '0.16' : '0.09'} />
              <stop offset="100%" stopColor="#062328" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {hasData ? (
            <>
              <path d={areaPath} fill={`url(#${gradId})`} />
              <path
                d={linePath}
                fill="none"
                stroke="#FA9D52"
                strokeWidth="2.8"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </>
          ) : (
            <>
              <path d={`M 0 ${H - 18} L ${W} ${H - 18} L ${W} ${H} L 0 ${H} Z`} fill={`url(#${gradId})`} />
              <path
                d={`M 0 ${H - 18} L ${W} ${H - 18}`}
                fill="none"
                stroke="#FA9D52"
                strokeOpacity="0.55"
                strokeWidth="2.2"
                strokeDasharray="6 6"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </>
          )}
        </svg>

        {/* Segmented timeframe controls */}
        <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5 px-3">
          {series.map((item) => {
            const isActive = item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#062328]/90 text-[#E6D5B7] ring-1 ring-[#E6D5B7]/25 shadow-sm'
                    : 'text-[#E6D5B7]/75 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

/* ============================================================================
 * 2. Hatched Spark Widget Card (Ref Image 2 top-left)
 * Dark Space Cadet card with diagonal hatched area under vibrant Orange curve + marker dot.
 * ============================================================================ */
export function HatchedSparkWidgetCard({
  title,
  value,
  points,
  icon: Icon,
  onClick,
  tone = 'dark',
}: {
  title: string;
  value?: string;
  points: number[];
  icon: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
  tone?: 'dark' | 'light';
}) {
  const { prefs } = useAppearance();
  const hatchId = useId();
  const clipId = useId();
  const pts = points;
  const hasData = pts.length >= 2 && pts.some((v) => Number.isFinite(v) && v > 0);
  const max = hasData ? Math.max(...pts, 1) : 1;
  const min = hasData ? Math.min(...pts, 0) : 0;
  const span = Math.max(1, max - min);
  const W = 220;
  const H = 104;
  const coords = hasData
    ? pts.map((val, i) => ({
        x: (i / (pts.length - 1)) * W,
        y: H - 14 - ((val - min) / span) * (H - 30),
      }))
    : [];
  const linePath = hasData
    ? coords
        .map((pt, i) => {
          if (i === 0) return `M ${pt.x} ${pt.y}`;
          const p = coords[i - 1];
          const cx = (p.x + pt.x) / 2;
          return `C ${cx} ${p.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
        })
        .join(' ')
    : `M 0 ${H - 22} L ${W} ${H - 22}`;
  const areaPath = hasData
    ? `${linePath} L ${W} ${H} L 0 ${H} Z`
    : `M 0 ${H - 22} L ${W} ${H - 22} L ${W} ${H} L 0 ${H} Z`;
  const focusPt = hasData ? coords[Math.floor(coords.length * 0.45)] : { x: W * 0.45, y: H - 22 };
  const isDark = tone === 'dark';
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={`relative overflow-hidden rounded-[28px] p-4 sm:p-5 flex flex-col justify-between text-start min-h-[168px] min-w-0 transition-transform ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
      } ${
        isDark
          ? 'bg-[#073E46] pc-hatch-surface-dark text-[#E6D5B7] border border-[#E6D5B7]/16 shadow-md'
          : 'bento-surface pc-hatch-surface text-[#073E46]'
      }`}
    >
      {prefs.animatedBg && (
        <span
          aria-hidden="true"
          className={`pc-aura-animate pointer-events-none absolute -end-8 -top-8 h-28 w-28 rounded-full blur-2xl ${
            isDark ? 'bg-[#F88324]/24' : 'bg-[#F88324]/16'
          }`}
        />
      )}

      <div className="relative z-10 flex items-start justify-between gap-2 w-full">
        <div className="min-w-0 flex-1">
          <FittedPhrase
            as="p"
            text={title}
            className={`font-display text-sm sm:text-base font-extrabold leading-tight ${isDark ? 'text-white' : 'text-[#073E46]'}`}
          />
          {value && (
            <FittedPhrase
              as="p"
              text={value}
              className={`mt-1 text-xs font-bold tabular-nums leading-snug ${isDark ? 'text-[#FA9D52]' : 'text-[#F88324]'}`}
            />
          )}
        </div>
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-xs ${
            isDark
              ? 'bg-[#E6D5B7] text-[#073E46]'
              : 'bg-[#F4EAD7] text-[#073E46]'
          }`}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>

      <div className="relative z-10 -mx-4 sm:-mx-5 -mb-4 sm:-mb-5 mt-2 h-20 w-[calc(100%+2rem)] sm:w-[calc(100%+2.5rem)] flex items-end justify-center">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full w-full block">
          <defs>
            <pattern id={hatchId} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="8"
                stroke={isDark ? '#E6D5B7' : '#073E46'}
                strokeOpacity={isDark ? '0.32' : '0.18'}
                strokeWidth="2.2"
              />
            </pattern>
            <clipPath id={clipId}>
              <path d={areaPath} />
            </clipPath>
          </defs>
          <rect width={W} height={H} fill={`url(#${hatchId})`} clipPath={`url(#${clipId})`} />
          <path
            d={linePath}
            fill="none"
            stroke="#F88324"
            strokeOpacity={hasData ? '1' : '0.72'}
            strokeWidth="3.2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx={focusPt.x}
            cy={focusPt.y}
            r="5.5"
            fill="#F88324"
            stroke={isDark ? '#E6D5B7' : '#FFFDF9'}
            strokeWidth="2.5"
          />
        </svg>
      </div>
    </Tag>
  );
}

/* ============================================================================
 * 3. Silhouette Progress Widget Card (Ref Image 2 top-right)
 * Soft wave/mountain backdrop + bold Orange capsule progress bar + percentage.
 * ============================================================================ */
export function SilhouetteProgressWidgetCard({
  title,
  progressLabel,
  percent,
  icon: Icon,
  onClick,
}: {
  title: string;
  progressLabel: string;
  percent: number;
  icon: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
}) {
  const { prefs } = useAppearance();
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={`bento-surface relative overflow-hidden rounded-[28px] p-4 sm:p-5 flex flex-col justify-between text-start min-h-[168px] min-w-0 transition-transform ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
      }`}
    >
      {/* Animated soft wave/mountain silhouette backdrop (always visible, calm opacity at 0%) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-28 overflow-hidden ${
          clamped > 0 ? 'opacity-70' : 'opacity-45'
        }`}
      >
        <div
          className={`h-full w-[200%] ${prefs.animatedBg ? 'pc-wave-animate-slow' : ''}`}
        >
          <svg
            viewBox="0 0 880 120"
            preserveAspectRatio="none"
            className="h-full w-full block"
          >
            <path
              d="M0 95 C55 48, 110 88, 165 44 C220 12, 275 68, 330 36 C385 16, 440 95, 495 48 C550 88, 605 44, 660 12 C715 68, 770 36, 825 16 L880 95 L880 120 L0 120 Z"
              fill="#E6D5B7"
              fillOpacity="0.65"
            />
          </svg>
        </div>
      </div>

      <div className="relative z-10 flex items-start justify-between gap-2 w-full">
        <FittedPhrase
          as="p"
          text={title}
          className="flex-1 font-display text-sm sm:text-base font-extrabold text-[#073E46] leading-tight"
        />
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4EAD7] text-[#073E46]">
          <Icon className="h-4 w-4" />
        </span>
      </div>

      <div className="relative z-10 space-y-2.5 pt-4 w-full">
        <div className="flex items-end justify-between gap-2">
          <FittedPhrase
            text={progressLabel}
            className="flex-1 text-xs font-semibold text-[#6A6D85] leading-snug"
          />
          <span className="shrink-0 font-display text-lg font-extrabold text-[#073E46] tabular-nums leading-none whitespace-nowrap">
            {clamped}%
          </span>
        </div>

        <div className="flex items-center gap-1.5 w-full">
          <div className="h-5 flex-1 overflow-hidden rounded-full pc-hatch-surface">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: clamped === 0 ? 0 : Math.max(0.04, clamped / 100) }}
              transition={{ duration: 0.65, ease: EASE_SMOOTH }}
              style={{ transformOrigin: 'left center' }}
              className="h-full w-full rounded-full bg-[#F88324]"
            />
          </div>
          <span className="h-5 w-1 rounded-full bg-[#073E46] shrink-0" />
        </div>
      </div>
    </Tag>
  );
}

/* ============================================================================
 * 4. Dot Matrix Percent Card (Ref Image 2 bottom-left)
 * Large % headline + 4x7 dot grid (Orange filled + hatched remaining dots).
 * ============================================================================ */
export function DotMatrixPercentCard({
  percent,
  title,
  icon: Icon,
  onClick,
}: {
  percent: number;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
}) {
  const { prefs } = useAppearance();
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const totalDots = 24;
  const filledDots = Math.round((clamped / 100) * totalDots);
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={`bento-surface relative overflow-hidden rounded-[28px] p-4 sm:p-5 flex flex-col justify-between text-start min-h-[168px] min-w-0 transition-transform ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
      }`}
    >
      {prefs.animatedBg && (
        <span
          aria-hidden="true"
          className="pc-aura-animate pointer-events-none absolute -bottom-10 -start-10 h-28 w-28 rounded-full bg-[#F88324]/14 blur-2xl"
        />
      )}

      <div className="relative z-10 flex items-start justify-between gap-2 w-full">
        <div className="min-w-0 flex-1">
          <FittedText
            as="p"
            className="font-display text-2xl sm:text-3xl font-extrabold text-[#073E46] tabular-nums leading-none"
          >
            {clamped}%
          </FittedText>
          <FittedPhrase
            as="p"
            text={title}
            className="mt-1 text-xs font-semibold text-[#6A6D85] leading-snug"
          />
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4EAD7] text-[#073E46]">
          <Icon className="h-4 w-4" />
        </span>
      </div>

      <div className="relative z-10 grid grid-cols-6 gap-1.5 pt-3 w-full" aria-hidden="true">
        {Array.from({ length: totalDots }).map((_, idx) => {
          const filled = idx < filledDots;
          return (
            <span
              key={idx}
              className={`aspect-square w-full rounded-full transition-colors ${
                filled
                  ? 'bg-[#F88324]'
                  : 'pc-hatch-surface border border-[#073E46]/15'
              }`}
            />
          );
        })}
      </div>
    </Tag>
  );
}

/* ============================================================================
 * 5. Hatched Radial Split Card (Ref Image 2 bottom-right)
 * Hatched circular ring with bold Orange + Space Cadet wedge percentages.
 * ============================================================================ */
export function HatchedRadialSplitCard({
  title,
  primaryPercent,
  secondaryPercent,
  primaryLabel,
  secondaryLabel,
  icon: Icon,
  onClick,
}: {
  title: string;
  primaryPercent: number;
  secondaryPercent: number;
  primaryLabel?: string;
  secondaryLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
}) {
  const { prefs } = useAppearance();
  const hatchId = useId();
  const p1 = Math.max(0, Math.min(100, Math.round(Number.isFinite(primaryPercent) ? primaryPercent : 0)));
  const p2 = Math.max(0, Math.min(100 - p1, Math.round(Number.isFinite(secondaryPercent) ? secondaryPercent : 0)));
  const r = 42;
  const c = 2 * Math.PI * r;
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={`bento-surface relative overflow-hidden rounded-[28px] p-4 sm:p-5 flex flex-col justify-between text-start min-h-[168px] min-w-0 transition-transform ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
      }`}
    >
      {prefs.animatedBg && (
        <span
          aria-hidden="true"
          className="pc-aura-animate pointer-events-none absolute -bottom-10 -end-10 h-28 w-28 rounded-full bg-[#1398A3]/14 blur-2xl"
        />
      )}

      <div className="relative z-10 flex items-start justify-between gap-2 w-full">
        <FittedPhrase
          as="p"
          text={title}
          className="flex-1 font-display text-xs sm:text-sm font-extrabold text-[#073E46] leading-tight"
        />
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4EAD7] text-[#073E46]">
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>

      <div className="relative z-10 flex items-center gap-2 sm:gap-3 pt-2 w-full">
        <div className="relative h-16 w-16 sm:h-20 sm:w-20 xl:h-24 xl:w-24 shrink-0">
          <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
            <defs>
              <pattern id={hatchId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
                <line x1="0" y1="0" x2="0" y2="6" stroke="#073E46" strokeOpacity="0.32" strokeWidth="1.8" />
              </pattern>
            </defs>
            <circle cx="56" cy="56" r={r} fill="none" stroke={`url(#${hatchId})`} strokeWidth="14" />
            {p2 > 0 && (
              <circle
                cx="56"
                cy="56"
                r={r}
                fill="none"
                stroke="#E6D5B7"
                strokeWidth="16"
                strokeDasharray={`${(p2 / 100) * c} ${c}`}
                strokeDashoffset="0"
              />
            )}
            {p1 > 0 && (
              <circle
                cx="56"
                cy="56"
                r={r}
                fill="none"
                stroke="#F88324"
                strokeWidth="18"
                strokeDasharray={`${(p1 / 100) * c} ${c}`}
                strokeDashoffset={`${-((p2 > 0 ? p2 + 4 : 0) / 100) * c}`}
              />
            )}
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-display text-sm font-extrabold text-[#073E46] tabular-nums">
            {p1}%
          </span>
        </div>

        <div className="min-w-0 flex-1 space-y-1.5 text-xs">
          <div>
            <span className="font-bold text-[#F88324] tabular-nums whitespace-nowrap">{p1}%</span>
            <FittedText as="p" className="text-[11px] text-[#6A6D85]">
              {primaryLabel || 'Actif'}
            </FittedText>
          </div>
          <div>
            <span className="font-bold text-[#073E46] tabular-nums whitespace-nowrap">{p2}%</span>
            <FittedText as="p" className="text-[11px] text-[#6A6D85]">
              {secondaryLabel || 'En cours'}
            </FittedText>
          </div>
        </div>
      </div>
    </Tag>
  );
}

/* ============================================================================
 * 6. Animated Wave Fill Card (Ref Image 6 — Battery / Liquid Charge Level)
 * Dark Space Cadet shell with rising dual animated wave layers + bold % badge.
 * ============================================================================ */
export function AnimatedWaveFillCard({
  label,
  percent,
  subLabel,
  tone = 'orange',
  onClick,
}: {
  label: string;
  percent: number;
  subLabel?: string;
  tone?: 'orange' | 'gargoyle' | 'indigo';
  onClick?: () => void;
}) {
  const { prefs } = useAppearance();
  const clamped = Math.max(0, Math.min(100, Math.round(Number.isFinite(percent) ? percent : 0)));
  const waveColor =
    tone === 'gargoyle' ? '#E6D5B7' : tone === 'indigo' ? '#39BFBF' : '#F88324';
  const waveBack =
    tone === 'gargoyle' ? '#C7B492' : tone === 'indigo' ? '#0B7F8C' : '#CC380B';
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={`relative overflow-hidden rounded-[28px] bg-[#062328] text-white min-h-[156px] p-4 flex flex-col justify-between text-start border border-[#E6D5B7]/14 min-w-0 ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5 transition-transform' : ''
      }`}
    >
      {/* Rising liquid wave fill (always alive with subtle low tide when 0% so design & motion stay intact) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 transition-all duration-700 ${
          clamped > 0 ? 'opacity-100' : 'opacity-50'
        }`}
        style={{ height: clamped > 0 ? `${Math.min(82, Math.max(18, clamped * 0.8))}%` : '15%' }}
      >
        <div
          className={`absolute inset-x-0 -top-4 h-8 w-[200%] ${
            prefs.animatedBg ? 'pc-wave-animate-slow' : ''
          }`}
        >
          <svg viewBox="0 0 800 40" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M0 22 Q100 4 200 22 T400 22 T600 22 T800 22 L800 40 L0 40 Z"
              fill={waveBack}
              fillOpacity="0.65"
            />
          </svg>
        </div>
        <div
          className={`absolute inset-x-0 -top-3 h-7 w-[200%] ${
            prefs.animatedBg ? 'pc-wave-animate' : ''
          }`}
        >
          <svg viewBox="0 0 800 40" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M0 18 Q100 34 200 18 T400 18 T600 18 T800 18 L800 40 L0 40 Z"
              fill={waveColor}
            />
          </svg>
        </div>
        <div className="absolute inset-x-0 top-3 bottom-0" style={{ backgroundColor: waveColor }} />
      </div>

      <FittedPhrase
        as="p"
        text={label}
        className="relative z-10 text-xs font-semibold text-[#E6D5B7] leading-snug"
      />

      <div className="relative z-10 flex flex-col items-center justify-center py-2 w-full">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#062328]/80 backdrop-blur-xs px-3.5 py-1.5 font-display text-lg font-extrabold text-[#E6D5B7] ring-1 ring-white/15 tabular-nums shadow-md whitespace-nowrap">
          <Zap className="h-4 w-4 text-[#F88324]" />
          {clamped}%
        </span>
        {subLabel && (
          <FittedPhrase
            text={subLabel}
            align="center"
            className="mt-1.5 text-[11px] font-semibold text-white/90 drop-shadow-xs leading-snug"
          />
        )}
      </div>
    </Tag>
  );
}

/* ============================================================================
 * 7. Editorial Split Ticket Card (Ref Image 5 — Event / Campaign / Ad Ticket)
 * ============================================================================ */
export function EditorialTicketCard({
  primaryTitle,
  secondaryMeta,
  eyebrow,
  location,
  ctaLabel,
  onCta,
  imageUrl,
  className = '',
}: {
  primaryTitle: string;
  secondaryMeta: string;
  eyebrow?: string;
  location?: string;
  ctaLabel: string;
  onCta: () => void;
  imageUrl?: string;
  className?: string;
}) {
  const { prefs } = useAppearance();
  return (
    <article
      className={`bento-surface relative overflow-hidden rounded-[28px] grid grid-cols-12 items-stretch min-w-0 ${className}`}
    >
      <div className="col-span-7 p-4 sm:p-5 flex flex-col justify-between gap-4 border-e border-[#073E46]/10 min-w-0">
        <div>
          {eyebrow && (
            <p className="text-[11px] font-semibold text-[#F88324] truncate">{eyebrow}</p>
          )}
          <h3 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#073E46] leading-tight line-clamp-2">
            {primaryTitle}
          </h3>
        </div>
        <div className="space-y-0.5 text-xs text-[#6A6D85]">
          <p className="font-semibold text-[#073E46] line-clamp-1">{secondaryMeta}</p>
          {location && <p className="line-clamp-1">{location}</p>}
        </div>
      </div>

      <div className="col-span-5 relative overflow-hidden p-4 flex flex-col justify-end items-end min-h-[146px] bg-[#FAF5EB]">
        {imageUrl ? (
          <>
            <img
              src={imageUrl}
              alt={primaryTitle}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#062328]/80 via-[#062328]/25 to-transparent" />
          </>
        ) : (
          <div
            aria-hidden="true"
            className={`absolute -end-8 top-1/2 -translate-y-1/2 h-36 w-36 rounded-full bg-gradient-to-br from-[#F88324] via-[#FA9D52] to-[#E6D5B7] blur-sm opacity-90 ${
              prefs.animatedBg ? 'pc-aura-animate' : ''
            }`}
          />
        )}
        <button
          type="button"
          onClick={onCta}
          className="relative z-10 inline-flex min-h-[38px] items-center gap-1 rounded-full bg-[#073E46] px-4 text-xs font-bold text-[#E6D5B7] hover:bg-[#0D0F11] transition-colors whitespace-nowrap cursor-pointer shadow-sm"
        >
          <span>{ctaLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
        </button>
      </div>
    </article>
  );
}

/* ============================================================================
 * 8. Compact Pulse Wave & Track Progress Micro-Widgets (Ref Image 4)
 * ============================================================================ */
export function PulseWaveMicroCard({
  value,
  unit,
  points,
  onClick,
}: {
  value: string;
  unit: string;
  points?: number[];
  onClick?: () => void;
}) {
  const gradId = useId();
  const pts = points || [];
  const hasData = pts.length >= 2 && pts.some((v) => Number.isFinite(v) && v > 0);
  const W = 180;
  const H = 64;
  const coords = hasData
    ? pts.map((val, i) => ({
        x: (i / (pts.length - 1)) * W,
        y: H - 10 - (Math.max(0, Math.min(100, val)) / 100) * (H - 18),
      }))
    : [];
  const line = hasData
    ? coords
        .map((pt, i) => {
          if (i === 0) return `M ${pt.x} ${pt.y}`;
          const p = coords[i - 1];
          const cx = (p.x + pt.x) / 2;
          return `C ${cx} ${p.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
        })
        .join(' ')
    : '';
  const area = hasData ? `${line} L ${W} ${H} L 0 ${H} Z` : '';
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={`bento-surface overflow-hidden rounded-[26px] pt-4 flex flex-col justify-between text-center min-w-0 ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5 transition-transform' : ''
      }`}
    >
      <div className="px-4 w-full">
        <FittedText
          as="p"
          align="center"
          className="font-display text-2xl font-extrabold text-[#073E46] tabular-nums leading-none"
        >
          {value}
        </FittedText>
        <FittedPhrase
          as="p"
          align="center"
          text={unit}
          className="mt-1 text-[11px] font-semibold text-[#6A6D85]"
        />
      </div>
      {hasData && (
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="mt-2 h-16 w-full block">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F88324" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F88324" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={area} fill={`url(#${gradId})`} />
          <path d={line} fill="none" stroke="#F88324" strokeWidth="2.4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </Tag>
  );
}

/* ============================================================================
 * 9. Styled Entity Profile Card (Ref Images 3 & 7 — User-Selectable Layout!)
 * Supports: 'top_fade' | 'split_blur' | 'framed_card' | 'glass_immersive'
 * ============================================================================ */
export interface ProfileCardStat {
  label: string;
  value: string;
}

export function StyledEntityProfileCard({
  styleOverride,
  name,
  subtitle,
  metaLine,
  coverUrl,
  avatarUrl,
  avatarFallback,
  verified = false,
  stats = [],
  ctaLabel,
  onCta,
  onBookmark,
  bookmarked = false,
  className = '',
}: {
  styleOverride?: ProfileAppearanceId;
  name: string;
  subtitle: string;
  metaLine?: string;
  coverUrl?: string;
  avatarUrl?: string;
  avatarFallback?: string;
  verified?: boolean;
  stats?: ProfileCardStat[];
  ctaLabel: string;
  onCta: () => void;
  onBookmark?: () => void;
  bookmarked?: boolean;
  className?: string;
}) {
  const { prefs } = useAppearance();
  const mode: ProfileAppearanceId = styleOverride || prefs.profileStyle;
  const heroSrc = coverUrl || avatarUrl;
  const initials = (avatarFallback || name.slice(0, 2)).toUpperCase();

  const BookmarkBtn = onBookmark ? (
    <button
      type="button"
      onClick={onBookmark}
      aria-label={bookmarked ? 'Retirer des favoris' : 'Enregistrer'}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFDF9]/90 text-[#073E46] shadow-sm backdrop-blur-xs hover:bg-white cursor-pointer"
    >
      <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-[#F88324] text-[#F88324]' : ''}`} />
    </button>
  ) : null;

  if (mode === 'split_blur') {
    return (
      <article className={`bento-surface relative overflow-hidden rounded-[28px] min-h-[250px] grid grid-cols-12 items-stretch ${className}`}>
        <div className="col-span-7 relative z-10 p-5 flex flex-col justify-between gap-4 bg-gradient-to-r from-[#FFFDF9] via-[#FFFDF9]/95 to-transparent">
          <div className="space-y-3">
            <div className="h-14 w-14 overflow-hidden rounded-full ring-2 ring-[#E6D5B7] bg-[#F4EAD7] shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt={name} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center font-display text-base font-extrabold text-[#073E46]">{initials}</span>
              )}
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#073E46] flex items-center gap-1.5 leading-snug">
                <span className="truncate">{name}</span>
                {verified && <BadgeCheck className="h-4 w-4 shrink-0 text-[#F88324]" />}
              </h3>
              <p className="mt-0.5 text-xs text-[#6A6D85] line-clamp-2">{subtitle}</p>
              {metaLine && <p className="mt-1 text-[11px] font-medium text-[#6A6D85] truncate">{metaLine}</p>}
            </div>
          </div>

          {stats.length > 0 && (
            <div className="flex flex-wrap items-center gap-4 border-t border-[#073E46]/10 pt-3">
              {stats.slice(0, 3).map((s) => (
                <div key={s.label}>
                  <p className="font-display text-sm font-extrabold text-[#073E46] tabular-nums">{s.value}</p>
                  <p className="text-[11px] text-[#6A6D85]">{s.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="col-span-5 relative min-h-[220px]">
          {heroSrc ? (
            <img src={heroSrc} alt={name} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#073E46] via-[#0B7F8C] to-[#F88324]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#FFFDF9] via-transparent to-transparent" />
          {BookmarkBtn && <div className="absolute top-3 end-3 z-10">{BookmarkBtn}</div>}
          <button
            type="button"
            onClick={onCta}
            className="absolute bottom-3 end-3 z-10 rounded-full bg-[#FFFDF9] px-4 py-2 text-xs font-extrabold text-[#073E46] shadow-md hover:bg-[#E6D5B7] transition-colors whitespace-nowrap cursor-pointer"
          >
            {ctaLabel}
          </button>
        </div>
      </article>
    );
  }

  if (mode === 'framed_card') {
    return (
      <article className={`bento-surface overflow-hidden rounded-[28px] p-3 flex flex-col gap-3.5 ${className}`}>
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[22px] bg-[#073E46]">
          {heroSrc ? (
            <img src={heroSrc} alt={name} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#073E46] to-[#0B7F8C] font-display text-3xl font-extrabold text-[#E6D5B7]">
              {initials}
            </div>
          )}
          {BookmarkBtn && <div className="absolute top-3 end-3">{BookmarkBtn}</div>}
        </div>
        <div className="px-2 pb-2 space-y-3">
          <div>
            <h3 className="font-display text-lg font-extrabold text-[#073E46] flex items-center gap-1.5">
              <span className="truncate">{name}</span>
              {verified && <BadgeCheck className="h-4 w-4 shrink-0 text-[#F88324]" />}
            </h3>
            <p className="mt-0.5 text-xs text-[#6A6D85] line-clamp-2">{subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#6A6D85] tabular-nums min-w-0">
              {stats.slice(0, 2).map((s) => (
                <span key={s.label} className="truncate">
                  <strong className="text-[#073E46]">{s.value}</strong> {s.label}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={onCta}
              className="max-w-full min-w-0 rounded-full bg-[#073E46] px-4 py-2 text-xs font-bold text-[#E6D5B7] hover:bg-[#0D0F11] transition-colors truncate cursor-pointer"
            >
              {ctaLabel}
            </button>
          </div>
        </div>
      </article>
    );
  }

  if (mode === 'glass_immersive') {
    return (
      <article className={`relative overflow-hidden rounded-[28px] min-h-[290px] flex flex-col justify-end border border-[#E6D5B7]/18 shadow-lg ${className}`}>
        {heroSrc ? (
          <img src={heroSrc} alt={name} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#073E46] via-[#095863] to-[#F88324]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#062328]/92 via-[#062328]/42 to-transparent" />
        {BookmarkBtn && <div className="absolute top-3.5 end-3.5 z-10">{BookmarkBtn}</div>}
        <div className="relative z-10 p-5 backdrop-blur-[6px] bg-[#062328]/28 space-y-3">
          <div>
            <h3 className="font-display text-xl font-extrabold text-white flex items-center gap-1.5">
              <span className="truncate">{name}</span>
              {verified && <BadgeCheck className="h-4.5 w-4.5 shrink-0 text-[#E6D5B7]" />}
            </h3>
            <p className="mt-1 text-xs text-[#E6D5B7]/90 line-clamp-2">{subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#E6D5B7]/85 tabular-nums min-w-0">
              {stats.slice(0, 2).map((s) => (
                <span key={s.label} className="truncate">
                  <strong className="text-white">{s.value}</strong> {s.label}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={onCta}
              className="max-w-full min-w-0 rounded-full bg-[#E6D5B7] px-4 py-2 text-xs font-extrabold text-[#073E46] hover:bg-white transition-colors truncate cursor-pointer shadow-sm"
            >
              {ctaLabel}
            </button>
          </div>
        </div>
      </article>
    );
  }

  // Default: 'top_fade' (Ref Image 3 top)
  return (
    <article className={`bento-surface overflow-hidden rounded-[28px] flex flex-col ${className}`}>
      <div className="relative h-32 w-full bg-[#073E46]">
        {heroSrc ? (
          <img src={heroSrc} alt={name} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full bg-gradient-to-r from-[#073E46] via-[#0B7F8C] to-[#F88324]/80" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#FFFDF9] via-[#FFFDF9]/25 to-transparent" />
        {BookmarkBtn && <div className="absolute top-3 end-3">{BookmarkBtn}</div>}
      </div>
      <div className="relative px-5 pb-5 -mt-8 space-y-3">
        <div className="h-14 w-14 overflow-hidden rounded-full ring-4 ring-[#FFFDF9] bg-[#F4EAD7] shadow-sm">
          {avatarUrl ? (
            <img src={avatarUrl} alt={name} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-display text-base font-extrabold text-[#073E46]">
              {initials}
            </span>
          )}
        </div>
        <div>
          <h3 className="font-display text-lg font-extrabold text-[#073E46] flex items-center gap-1.5">
            <span className="truncate">{name}</span>
            {verified && <BadgeCheck className="h-4 w-4 shrink-0 text-[#F88324]" />}
          </h3>
          <p className="mt-0.5 text-xs text-[#6A6D85] line-clamp-2">{subtitle}</p>
          {metaLine && <p className="mt-1 text-[11px] font-medium text-[#6A6D85] truncate">{metaLine}</p>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#073E46]/8">
          <div className="flex flex-wrap items-center gap-3.5 min-w-0">
            {stats.slice(0, 3).map((s) => (
              <div key={s.label}>
                <p className="font-display text-xs sm:text-sm font-extrabold text-[#073E46] tabular-nums">{s.value}</p>
                <p className="text-[10px] text-[#6A6D85]">{s.label}</p>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={onCta}
            className="max-w-full min-w-0 rounded-full bg-[#073E46] px-4 py-2 text-xs font-bold text-[#E6D5B7] hover:bg-[#0D0F11] transition-colors truncate cursor-pointer"
          >
            {ctaLabel}
          </button>
        </div>
      </div>
    </article>
  );
}

/* ============================================================================
 * 10. Styled Ad Card (User-Selectable Layout for Ads & Sponsored Cards!)
 * Supports: 'ticket_split' | 'glass_overlay' | 'bold_orange' | 'framed_media'
 * ============================================================================ */
export function StyledAdCard({
  styleOverride,
  eyebrow,
  title,
  subtitle,
  advertiserName,
  promoCode,
  ctaLabel,
  imageUrl,
  onClick,
}: {
  styleOverride?: AdAppearanceId;
  eyebrow: string;
  title: string;
  subtitle: string;
  advertiserName: string;
  promoCode?: string;
  ctaLabel: string;
  imageUrl?: string;
  onClick: () => void;
}) {
  const { prefs } = useAppearance();
  const mode: AdAppearanceId = styleOverride || prefs.adStyle;

  if (mode === 'ticket_split') {
    return (
      <EditorialTicketCard
        eyebrow={eyebrow}
        primaryTitle={title}
        secondaryMeta={advertiserName}
        location={promoCode ? `Code ${promoCode}` : subtitle}
        ctaLabel={ctaLabel}
        imageUrl={imageUrl}
        onCta={onClick}
      />
    );
  }

  if (mode === 'glass_overlay') {
    return (
      <article className="relative overflow-hidden rounded-[28px] min-h-[180px] flex flex-col justify-end border border-[#E6D5B7]/16 shadow-md">
        {imageUrl ? (
          <img src={imageUrl} alt={title} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#073E46] to-[#F88324]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#062328]/92 via-[#062328]/48 to-transparent" />
        <div className="relative z-10 p-5 backdrop-blur-[4px] bg-[#062328]/25 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-[11px] font-bold text-[#FA9D52]">{eyebrow} · {advertiserName}</p>
            <h3 className="font-display text-lg font-extrabold text-white leading-snug">{title}</h3>
            <p className="text-xs text-[#E6D5B7]/85 line-clamp-2">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClick}
            className="self-start sm:self-auto max-w-full min-w-0 inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#E6D5B7] px-4 text-xs font-extrabold text-[#073E46] hover:bg-white cursor-pointer"
          >
            <span className="truncate">{ctaLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
          </button>
        </div>
      </article>
    );
  }

  if (mode === 'bold_orange') {
    return (
      <article className="bento-accent-card overflow-hidden rounded-[28px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          {imageUrl && (
            <img
              src={imageUrl}
              alt={title}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-20 w-20 shrink-0 rounded-2xl object-cover ring-2 ring-[#0D0F11]/15"
            />
          )}
          <div className="min-w-0 space-y-1">
            <p className="text-[11px] font-bold text-[#0D0F11]/80">{eyebrow} · {advertiserName}</p>
            <h3 className="font-display text-lg font-extrabold text-[#0D0F11] leading-snug">{title}</h3>
            <p className="text-xs font-medium text-[#0D0F11]/80 line-clamp-2">{subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClick}
          className="self-start sm:self-auto max-w-full min-w-0 inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#073E46] px-5 text-xs font-extrabold text-[#E6D5B7] hover:bg-[#0D0F11] cursor-pointer"
        >
          <span className="truncate">{ctaLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
        </button>
      </article>
    );
  }

  // 'framed_media'
  return (
    <article className="bento-surface overflow-hidden rounded-[26px] grid grid-cols-1 md:grid-cols-12 items-stretch min-w-0">
      <div className="md:col-span-7 p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0">
        <div className="space-y-1">
          <p className="text-[11px] font-bold text-[#F88324]">{eyebrow} · {advertiserName}</p>
          <h3 className="font-display text-base sm:text-lg font-extrabold text-[#073E46] leading-snug">
            {title}
          </h3>
          <p className="text-xs text-[#6A6D85] line-clamp-2">{subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onClick}
            className="max-w-full min-w-0 inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#F88324] px-4 text-xs font-extrabold text-[#0D0F11] hover:brightness-105 cursor-pointer"
          >
            <span className="truncate">{ctaLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
          </button>
          {promoCode && (
            <span className="font-mono text-xs font-bold text-[#073E46]">
              Code {promoCode}
            </span>
          )}
        </div>
      </div>
      {imageUrl && (
        <button
          type="button"
          onClick={onClick}
          className="md:col-span-5 relative min-h-[140px] md:min-h-0 cursor-pointer bg-[#073E46]"
          aria-label={title}
        >
          <img src={imageUrl} alt={title} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />
        </button>
      )}
    </article>
  );
}
