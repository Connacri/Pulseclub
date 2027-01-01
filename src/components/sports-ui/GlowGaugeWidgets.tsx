import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Minus, Plus, Trophy } from 'lucide-react';
import { clampPercent, formatBroadcastClock } from '../../utils/sportsWidgets';
import { EASE_SMOOTH } from '../shared/UiPrimitives';

/**
 * Image 1 Reference: Glowing Emerald Glass Capsule Countdown Gauge
 * Dark obsidian vertical pill, thick top emerald arc progress bar,
 * centered countdown number, and radiant bottom emerald-cyan glow
 * rising behind large overlapping milestone numerals.
 */
export function EmeraldCapsuleCountdownGauge({
  kicker = 'RESTANT',
  primaryValue,
  primaryUnit,
  targetLabel = 'CAP',
  targetNumber,
  targetUnit,
  percent,
  onClick,
  className = '',
}: {
  kicker?: string;
  primaryValue: number | string;
  primaryUnit: string;
  targetLabel?: string;
  targetNumber: number | string;
  targetUnit: string;
  percent: number;
  onClick?: () => void;
  className?: string;
}) {
  const safePct = clampPercent(percent);
  // Top semicircle arch path length ≈ π * r = π * 58 ≈ 182.2
  const arcRadius = 58;
  const arcLength = Math.PI * arcRadius;
  const dashOffset = arcLength * (1 - safePct / 100);

  const Tag = onClick ? motion.button : motion.div;

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      whileHover={onClick ? { y: -2, scale: 1.015 } : undefined}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      transition={{ duration: 0.2, ease: EASE_SMOOTH }}
      className={`relative mx-auto flex h-[284px] w-[166px] sm:h-[296px] sm:w-[174px] flex-col items-center justify-between overflow-hidden rounded-[999px] border border-white/14 bg-[#070A09] px-4 py-5 text-white shadow-[0_24px_48px_-20px_rgba(0,0,0,0.8)] ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {/* Subtle dark grain vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 70% at 50% 0%, rgba(255,255,255,0.06) 0%, transparent 55%)',
        }}
      />

      {/* Dramatic bottom emerald-cyan inner aura glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 left-1/2 h-[170px] w-[190px] -translate-x-1/2 rounded-full blur-[26px]"
        style={{
          background:
            'radial-gradient(circle, rgba(52,211,153,0.92) 0%, rgba(16,185,129,0.72) 42%, rgba(6,78,59,0.2) 72%, transparent 86%)',
        }}
      />
      {/* Crisp glowing bottom rim highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[999px]"
        style={{
          boxShadow:
            'inset 0 -10px 26px -6px rgba(52,211,153,0.68), inset 0 1px 0 rgba(255,255,255,0.12)',
        }}
      />

      {/* Top Semi-Circular Progress Arch */}
      <svg
        viewBox="0 0 140 76"
        className="relative z-10 w-[138px] h-[72px] shrink-0 overflow-visible"
        aria-hidden="true"
      >
        <path
          d="M 12 68 A 58 58 0 0 1 128 68"
          fill="none"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <motion.path
          d="M 12 68 A 58 58 0 0 1 128 68"
          fill="none"
          stroke="url(#pcEmeraldArchGrad)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={arcLength}
          initial={{ strokeDashoffset: arcLength }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.75, ease: EASE_SMOOTH }}
        />
        <defs>
          <linearGradient id="pcEmeraldArchGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#16A34A" />
            <stop offset="65%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#4ADE80" />
          </linearGradient>
        </defs>
      </svg>

      {/* Center Countdown Readout */}
      <div className="relative z-10 -mt-5 text-center leading-none">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
          {kicker}
        </p>
        <p className="mt-1 font-display text-[36px] font-extrabold tabular-nums tracking-tight text-white drop-shadow-xs">
          {primaryValue}
        </p>
        <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.14em] text-white/75">
          {primaryUnit}
        </p>
      </div>

      {/* Bottom Giant Glowing Milestone Numeral */}
      <div className="relative z-10 mt-auto flex flex-col items-center pb-1">
        <div className="flex items-start leading-none">
          <span className="mt-1.5 mr-1 text-[11px] font-bold uppercase tracking-[0.1em] text-white/85">
            {targetLabel}
          </span>
          <span className="font-display text-[64px] font-extrabold leading-[0.86] tabular-nums tracking-tighter text-white/92 drop-shadow-[0_4px_18px_rgba(16,185,129,0.55)]">
            {targetNumber}
          </span>
        </div>
        <span className="-mt-1 self-end pr-0.5 text-xs font-extrabold uppercase tracking-[0.16em] text-emerald-200">
          {targetUnit}
        </span>
      </div>
    </Tag>
  );
}

/**
 * Image 2 Reference: Glowing Amber Radial Precision Dial
 * Dark circular bezel with 360° hairline ticks, molten orange bottom glow,
 * curved uppercase SVG label hugging the upper rim, and giant metallic numeral.
 */
export function AmberRadialDialWidget({
  label = 'OBJECTIF / SEM',
  value,
  min = 1,
  max = 7,
  unit = 'séances',
  onChange,
  className = '',
}: {
  label?: string;
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  onChange?: (next: number) => void;
  className?: string;
}) {
  const safeValue = Math.max(min, Math.min(max, value));
  const ticks = Array.from({ length: 72 }, (_, idx) => idx);
  const innerTicks = Array.from({ length: 8 }, (_, idx) => idx);

  const handleStep = (delta: number) => {
    if (!onChange) return;
    const next = Math.max(min, Math.min(max, safeValue + delta));
    onChange(next);
  };

  return (
    <div
      className={`relative mx-auto flex flex-col items-center justify-center ${className}`}
    >
      <div className="relative flex h-[228px] w-[228px] sm:h-[244px] sm:w-[244px] items-center justify-center overflow-hidden rounded-full border border-white/12 bg-[#070707] shadow-[0_24px_48px_-20px_rgba(0,0,0,0.85)]">
        {/* Molten amber-orange glowing crescent at bottom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 left-1/2 h-[126px] w-[220px] -translate-x-1/2 rounded-full blur-[22px]"
          style={{
            background:
              'radial-gradient(ellipse at 50% 60%, rgba(254,240,138,0.92) 0%, rgba(249,115,22,0.85) 36%, rgba(194,65,12,0.45) 68%, transparent 86%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            boxShadow:
              'inset 0 -10px 24px -4px rgba(251,146,60,0.82), inset 0 1px 0 rgba(255,255,255,0.16)',
          }}
        />

        {/* Precision 360° Tick Ring + Curved Label */}
        <svg viewBox="0 0 240 240" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <path
              id="pcDialUpperArc"
              d="M 48,122 A 72,72 0 1,1 192,122"
            />
          </defs>

          {/* Outer precision ticks */}
          {ticks.map((i) => {
            const angleDeg = i * 5;
            const angleRad = (angleDeg - 90) * (Math.PI / 180);
            const r1 = 104;
            const r2 = i % 6 === 0 ? 113 : 111;
            const x1 = 120 + Math.cos(angleRad) * r1;
            const y1 = 120 + Math.sin(angleRad) * r1;
            const x2 = 120 + Math.cos(angleRad) * r2;
            const y2 = 120 + Math.sin(angleRad) * r2;
            const isLit = angleDeg >= 120 && angleDeg <= 240;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isLit ? 'rgba(255,237,213,0.72)' : 'rgba(255,255,255,0.34)'}
                strokeWidth={i % 6 === 0 ? '1.3' : '0.8'}
              />
            );
          })}

          {/* Inner subtle accent ticks around central number */}
          {innerTicks.map((i) => {
            const angleDeg = 45 + i * 45;
            const angleRad = (angleDeg - 90) * (Math.PI / 180);
            const x1 = 120 + Math.cos(angleRad) * 60;
            const y1 = 120 + Math.sin(angleRad) * 60;
            const x2 = 120 + Math.cos(angleRad) * 67;
            const y2 = 120 + Math.sin(angleRad) * 67;
            const active = i < safeValue;
            return (
              <line
                key={`in-${i}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={active ? '#FDBA74' : 'rgba(255,255,255,0.16)'}
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            );
          })}

          {/* Curved uppercase text hugging upper rim */}
          <text
            fill="rgba(255,255,255,0.9)"
            fontSize="13.5"
            fontWeight="700"
            letterSpacing="2.2"
            textAnchor="middle"
          >
            <textPath href="#pcDialUpperArc" startOffset="50%">
              {label}
            </textPath>
          </text>
        </svg>

        {/* Center Metallic Display Numeral */}
        <div className="relative z-10 flex flex-col items-center justify-center pt-5">
          <span
            className="font-display text-[78px] sm:text-[86px] font-extrabold leading-none tabular-nums tracking-tighter bg-gradient-to-b from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent drop-shadow-[0_6px_16px_rgba(0,0,0,0.65)]"
          >
            {safeValue}
          </span>
          <span className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-100/80">
            {unit}
          </span>
        </div>
      </div>

      {/* Interactive +/- Controls */}
      {onChange && (
        <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/8 px-2 py-1 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            disabled={safeValue <= min}
            aria-label="Diminuer l'objectif"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/12 text-white transition hover:bg-white/22 disabled:opacity-35 cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[66px] text-center text-xs font-semibold tabular-nums text-white/85">
            {safeValue} / {max}
          </span>
          <button
            type="button"
            onClick={() => handleStep(1)}
            disabled={safeValue >= max}
            aria-label="Augmenter l'objectif"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-500 text-white transition hover:bg-orange-400 disabled:opacity-35 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Image 7 Reference: Broadcast Live Match Pill Timer & Stacked Score Ticker
 * Left rounded white emblem pill, overlapping circular teal sweeping stopwatch,
 * and stacked two-row light scoreboard with dark tabular amber score boxes.
 */
export function BroadcastLiveTickerPill({
  teamACode,
  teamBCode,
  scoreA,
  scoreB,
  teamALogo,
  teamBLogo,
  elapsedSeconds = 0,
  isLive = false,
  badgeLabel,
  onClick,
  className = '',
}: {
  teamACode: string;
  teamBCode: string;
  scoreA: number | string;
  scoreB: number | string;
  teamALogo?: string;
  teamBLogo?: string;
  elapsedSeconds?: number;
  isLive?: boolean;
  badgeLabel?: string;
  onClick?: () => void;
  className?: string;
}) {
  const [tickSeconds, setTickSeconds] = useState(elapsedSeconds);

  useEffect(() => {
    setTickSeconds(elapsedSeconds);
  }, [elapsedSeconds]);

  useEffect(() => {
    if (!isLive) return;
    const id = window.setInterval(() => setTickSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isLive]);

  const clock = formatBroadcastClock(tickSeconds);
  const progressRatio = isLive ? ((tickSeconds % 60) / 60) : 0.42;
  const ringRadius = 32;
  const ringCirc = 2 * Math.PI * ringRadius;
  const dashOffset = ringCirc * (1 - progressRatio);

  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group relative mx-auto flex w-full max-w-[390px] items-center justify-center py-2 ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {/* Left Emblem Pill */}
      <div className="relative z-0 -mr-4 flex h-[62px] w-[76px] shrink-0 flex-col items-center justify-center rounded-l-full bg-gradient-to-b from-white to-slate-200 pr-3 pl-3 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] border border-white/80">
        <Trophy className="h-5 w-5 text-emerald-700" />
        <span className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wider text-slate-600">
          {badgeLabel || (isLive ? 'LIVE' : 'MATCH')}
        </span>
      </div>

      {/* Center Overlapping Circular Stopwatch Ring */}
      <div className="relative z-20 flex h-[84px] w-[84px] shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-white to-slate-100 shadow-[0_12px_28px_-6px_rgba(0,0,0,0.5)] border border-white">
        <svg viewBox="0 0 80 80" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
          <circle
            cx="40"
            cy="40"
            r={ringRadius}
            fill="none"
            stroke="#27272A"
            strokeWidth="7"
          />
          <circle
            cx="40"
            cy="40"
            r={ringRadius}
            fill="none"
            stroke="url(#pcBroadcastArc)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={ringCirc}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-700 ease-linear"
          />
          <defs>
            <linearGradient id="pcBroadcastArc" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>
        </svg>
        <div className="relative z-10 flex flex-col items-center leading-none">
          <span className="font-display text-xl font-extrabold tabular-nums text-zinc-900">
            {clock.minutes}
          </span>
          <span className="font-mono text-[11px] font-semibold tabular-nums text-zinc-500">
            {clock.seconds}
          </span>
        </div>
      </div>

      {/* Right Two-Row Stacked Scoreboard */}
      <div className="relative z-10 -ml-4 flex min-w-0 flex-1 flex-col overflow-hidden rounded-r-xl bg-gradient-to-b from-white to-slate-200 pl-6 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] border border-white/80 divide-y divide-slate-300/80">
        {/* Team A */}
        <div className="flex h-[31px] items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {teamALogo && (
              <img
                src={teamALogo}
                alt=""
                referrerPolicy="no-referrer"
                className="h-4 w-4 rounded-sm object-cover shrink-0 bg-white"
              />
            )}
            <span className="font-display text-xs font-extrabold uppercase tracking-wide text-zinc-900 truncate">
              {teamACode}
            </span>
          </div>
          <span className="flex h-full w-11 shrink-0 items-center justify-center bg-gradient-to-b from-zinc-700 to-zinc-900 font-display text-base font-extrabold tabular-nums text-amber-300">
            {scoreA}
          </span>
        </div>

        {/* Team B */}
        <div className="flex h-[31px] items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {teamBLogo && (
              <img
                src={teamBLogo}
                alt=""
                referrerPolicy="no-referrer"
                className="h-4 w-4 rounded-sm object-cover shrink-0 bg-white"
              />
            )}
            <span className="font-display text-xs font-extrabold uppercase tracking-wide text-zinc-900 truncate">
              {teamBCode}
            </span>
          </div>
          <span className="flex h-full w-11 shrink-0 items-center justify-center bg-gradient-to-b from-zinc-700 to-zinc-900 font-display text-base font-extrabold tabular-nums text-amber-300">
            {scoreB}
          </span>
        </div>
      </div>
    </Wrapper>
  );
}
