import React, { useId } from 'react';
import { Award, Check, Mail, Sparkles } from 'lucide-react';

function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export interface GlassGradientRingProps {
  /** Percentage from 0 to 100 for the active ring sweep */
  percent: number;
  /** Large centered metric (e.g. "78%", "4.9", "12") */
  value: string;
  /** Muted subtitle inside the ring */
  label: string;
  /** Optional diameter in px (default 148) */
  size?: number;
  className?: string;
}

/**
 * Luminous cyan -> cornflower blue -> electric violet gradient donut gauge
 * matching the soft frosted glass profile showcase reference.
 */
export function GlassGradientRing({
  percent,
  value,
  label,
  size = 148,
  className,
}: GlassGradientRingProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `glass-ring-grad-${uid}`;
  const glowId = `glass-ring-glow-${uid}`;

  const clamped = Math.max(8, Math.min(100, Number.isFinite(percent) ? percent : 75));
  const strokeWidth = 14;
  const radius = (size - strokeWidth * 2) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div
      className={cn('relative inline-flex items-center justify-center shrink-0 select-none', className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label} : ${value}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible -rotate-90"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="48%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          <filter id={glowId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle frosted track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="rgba(255,255,255,0.72)"
          stroke="rgba(148,163,184,0.18)"
          strokeWidth={strokeWidth}
        />

        {/* Soft glowing gradient arc */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          filter={`url(#${glowId})`}
          className="transition-all duration-700 ease-out"
        />
      </svg>

      {/* Crisp inner text core */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
        <span className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900 tabular-nums leading-none">
          {value}
        </span>
        <span className="mt-1 text-[11px] font-medium text-slate-500 leading-tight line-clamp-1">
          {label}
        </span>
      </div>
    </div>
  );
}

export interface GlassArcMicroWidgetProps {
  title: string;
  subtitle: string;
  /** 0 to 100 progress for the mini radial ring */
  percent: number;
  tone: 'violet' | 'cyan' | 'indigo' | 'emerald';
  icon: React.ReactNode;
  onClick?: () => void;
}

const TONE_MAP: Record<
  GlassArcMicroWidgetProps['tone'],
  { stroke: string; bg: string; text: string; track: string }
> = {
  violet: {
    stroke: '#7C3AED',
    bg: 'bg-violet-50',
    text: 'text-violet-600',
    track: 'rgba(124,58,237,0.14)',
  },
  cyan: {
    stroke: '#06B6D4',
    bg: 'bg-cyan-50',
    text: 'text-cyan-600',
    track: 'rgba(6,182,212,0.16)',
  },
  indigo: {
    stroke: '#4F46E5',
    bg: 'bg-indigo-50',
    text: 'text-indigo-600',
    track: 'rgba(79,70,229,0.15)',
  },
  emerald: {
    stroke: '#10B981',
    bg: 'bg-emerald-50',
    text: 'text-emerald-600',
    track: 'rgba(16,185,129,0.15)',
  },
};

/**
 * Rounded frosted micro-widget pill featuring a circular icon badge wrapped
 * by a miniature radial progress arc ring.
 */
export function GlassArcMicroWidget({
  title,
  subtitle,
  percent,
  tone,
  icon,
  onClick,
}: GlassArcMicroWidgetProps) {
  const palette = TONE_MAP[tone];
  const clamped = Math.max(12, Math.min(100, Number.isFinite(percent) ? percent : 60));
  const ringSize = 42;
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - clamped / 100);

  const content = (
    <>
      <div className="relative flex h-[42px] w-[42px] shrink-0 items-center justify-center">
        <svg
          width={ringSize}
          height={ringSize}
          viewBox={`0 0 ${ringSize} ${ringSize}`}
          className="absolute inset-0 -rotate-90"
        >
          <circle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={r}
            fill="none"
            stroke={palette.track}
            strokeWidth="2.6"
          />
          <circle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={r}
            fill="none"
            stroke={palette.stroke}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
          />
        </svg>
        <div
          className={cn(
            'flex h-7 w-7 items-center justify-center rounded-full',
            palette.bg,
            palette.text
          )}
        >
          {icon}
        </div>
      </div>
      <div className="min-w-0 text-left">
        <p className="truncate text-[12px] sm:text-[13px] font-bold text-slate-900 leading-tight">{title}</p>
        <p className="truncate text-[10px] sm:text-[11px] font-medium text-slate-500 leading-tight mt-0.5">
          {subtitle}
        </p>
      </div>
    </>
  );

  const baseClass =
    'flex w-[calc(50%-0.32rem)] min-w-[140px] max-w-[240px] sm:w-auto sm:min-w-[162px] items-center justify-center sm:justify-start gap-2 sm:gap-2.5 rounded-full border border-white/95 bg-white/85 px-2.5 sm:px-3 py-2 sm:pr-4 backdrop-blur-md shadow-[0_8px_22px_-12px_rgba(79,70,229,0.28)] transition-all';

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          baseClass,
          'cursor-pointer hover:bg-white hover:shadow-[0_12px_26px_-10px_rgba(79,70,229,0.34)] active:scale-[0.98]'
        )}
      >
        {content}
      </button>
    );
  }

  return <div className={baseClass}>{content}</div>;
}

export interface GlassStepperStep {
  id: string;
  label: string;
  sublabel: string;
  tipTitle: string;
  tipLine1: string;
  tipLine2: string;
}

export interface GlassCapsuleStepperProps {
  heading?: string;
  steps: GlassStepperStep[];
  activeStepIndex: number;
  onSelectStep: (index: number) => void;
  avatarUrl?: string;
  avatarAlt: string;
  avatarFallback: string;
  compact?: boolean;
  verified?: boolean;
}

/**
 * Overlapping 3D frosted/neumorphic horizontal capsule stepper transitioning
 * from luminous white -> mint/teal -> sky/cerulean -> slate blue -> deep navy,
 * paired with a floating rounded white avatar tip card below.
 */
export function GlassCapsuleStepper({
  heading,
  steps,
  activeStepIndex,
  onSelectStep,
  avatarUrl,
  avatarAlt,
  avatarFallback,
  compact = false,
  verified = true,
}: GlassCapsuleStepperProps) {
  const safeSteps = steps.slice(0, 5);
  const clampedIdx = Math.max(0, Math.min(safeSteps.length - 1, activeStepIndex));
  const activeStep = safeSteps[clampedIdx];

  const getSegmentStyle = (index: number, isActive: boolean) => {
    switch (index) {
      case 0:
        return {
          container:
            'bg-gradient-to-r from-[#FFFFFF] via-[#F7FCFB] to-[#E3F5F2] text-slate-900',
          badge: isActive
            ? 'bg-slate-900 text-white shadow-sm'
            : 'bg-slate-800/90 text-white',
          sub: 'text-slate-600',
        };
      case 1:
        return {
          container:
            'bg-gradient-to-r from-[#9EEED6] via-[#5EEAD4] to-[#5BB9D9] text-slate-900',
          badge: isActive
            ? 'bg-[#0F4C5C] text-white shadow-sm'
            : 'bg-[#13616E]/90 text-white',
          sub: 'text-[#0E3F4A]/85',
        };
      case 2:
        return {
          container:
            'bg-gradient-to-r from-[#67B5EA] via-[#5D9CEB] to-[#637AD9] text-white',
          badge: isActive
            ? 'bg-[#1E3A8A] text-white shadow-sm'
            : 'bg-[#1E40AF]/85 text-white',
          sub: 'text-white/90',
        };
      case 3:
        return {
          container:
            'bg-gradient-to-r from-[#506584] to-[#3B4C66] text-white',
          badge: isActive
            ? 'bg-white/25 text-white ring-2 ring-white/50'
            : 'bg-white/15 text-white',
          sub: 'text-white/80',
        };
      default:
        return {
          container:
            'bg-gradient-to-r from-[#2D3B4E] to-[#172133] text-white',
          badge: isActive
            ? 'bg-white/20 text-white ring-2 ring-white/60'
            : 'bg-transparent text-white ring-1.5 ring-white/75',
          sub: 'text-white/80',
        };
    }
  };

  return (
    <div className="space-y-4">
      {heading && (
        <h3 className="text-center font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
          {heading}
        </h3>
      )}

      {/* Outer frosted thick capsule frame with soft multi-color ambient glow beneath */}
      <div className="relative mx-auto max-w-3xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2.5 left-10 right-10 h-6 rounded-full bg-gradient-to-r from-rose-200/45 via-emerald-300/55 via-55% to-indigo-400/50 blur-xl"
        />

        <div className="relative overflow-x-auto no-scrollbar rounded-full border-2 border-white bg-gradient-to-b from-white to-slate-100/90 p-1.5 sm:p-2 shadow-[0_18px_40px_-16px_rgba(15,23,42,0.22),inset_0_1px_1px_rgba(255,255,255,0.95)]">
          <div
            className={cn(
              'flex items-stretch rounded-full overflow-hidden',
              compact ? 'min-w-[460px]' : 'min-w-[520px] sm:min-w-0'
            )}
            role="tablist"
            aria-label="Étapes du profil"
          >
            {safeSteps.map((step, index) => {
              const isActive = index === clampedIdx;
              const style = getSegmentStyle(index, isActive);
              const isLast = index === safeSteps.length - 1;
              const isCheckStep = index === 3;
              const isBadgeStep = index >= 4;

              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectStep(index)}
                  style={{ zIndex: safeSteps.length - index }}
                  className={cn(
                    'relative flex min-h-[54px] flex-1 items-center justify-center gap-2 px-3 py-2 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                    style.container,
                    index > 0 ? '-ml-5 pl-7 sm:-ml-6 sm:pl-8' : 'pl-3 sm:pl-4',
                    !isLast && 'rounded-r-full shadow-[4px_0_14px_-4px_rgba(15,23,42,0.22)]',
                    isLast && 'rounded-r-full',
                    index === 0 && 'rounded-l-full',
                    isCheckStep || isBadgeStep ? 'flex-[0.68]' : 'flex-1',
                    isActive && 'brightness-[1.03]'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold transition-transform',
                      style.badge,
                      isActive && 'scale-105'
                    )}
                  >
                    {isCheckStep ? (
                      verified ? (
                        <Check className="h-4 w-4 stroke-[2.8]" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )
                    ) : isBadgeStep ? (
                      verified ? (
                        <Mail className="h-3.5 w-3.5" />
                      ) : (
                        <Award className="h-3.5 w-3.5" />
                      )
                    ) : (
                      index + 1
                    )}
                  </span>

                  {!isCheckStep && !isBadgeStep && (
                    <span className="min-w-0 leading-tight">
                      <span className="block truncate text-[12px] sm:text-[13px] font-extrabold">
                        {step.label}
                      </span>
                      <span className={cn('block truncate text-[10px] sm:text-[11px] font-medium', style.sub)}>
                        {step.sublabel}
                      </span>
                    </span>
                  )}

                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-current opacity-40"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Floating rounded white avatar tip card (centered on mobile) */}
      {activeStep && (
        <div
          key={activeStep.id}
          className="mx-auto flex max-w-xl flex-col items-center text-center sm:flex-row sm:items-center sm:text-left gap-3 sm:gap-4 rounded-[28px] border border-white bg-white/95 p-4 sm:p-4 shadow-[0_18px_38px_-14px_rgba(15,23,42,0.16),0_4px_12px_-4px_rgba(79,70,229,0.1)]"
        >
          <div className="relative h-12 w-12 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-full border-2 border-slate-100 bg-gradient-to-br from-cyan-100 via-indigo-100 to-violet-100 shadow-inner flex items-center justify-center">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={avatarAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="font-display text-sm font-extrabold text-indigo-800 uppercase">
                {avatarFallback.slice(0, 2)}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <h4 className="font-display text-[14px] sm:text-[15px] font-extrabold text-slate-900 leading-snug">
              {activeStep.tipTitle}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed line-clamp-1">
              {activeStep.tipLine1}
            </p>
            <p className="text-xs text-slate-500 leading-relaxed line-clamp-1">
              {activeStep.tipLine2}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
