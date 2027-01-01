import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Bike,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Flame,
  Footprints,
  HeartPulse,
  MessageCircle,
  Music,
  Sparkles,
  Swords,
  Target,
  ThumbsUp,
  Trophy,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import type { Club, CoachProfile, CurrencyCode } from '../../types/pulseclub';
import { getCoachAffiliationLabel, getCoachStartingPrice } from '../../utils/coachProfile';
import { getDisciplineColor } from '../../utils/disciplineColors';
import { formatCurrency } from '../../utils/logic';
import { getCoachAvatar } from '../../utils/seasons';
import { EASE_SMOOTH, SafeImage } from './UiPrimitives';

interface CoachArcCarouselProps {
  coaches: CoachProfile[];
  clubs?: Club[];
  currency?: CurrencyCode;
  onOpenFullProfile?: (coach: CoachProfile) => void;
  onRequestCoach?: (coach: CoachProfile) => void;
  autoPlayIntervalMs?: number;
  className?: string;
}

function getDisciplineIcon(specialty: string): React.ComponentType<{ className?: string }> {
  const s = (specialty || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (s.includes('natation') || s.includes('aqua') || s.includes('swim') || s.includes('piscine')) {
    return Waves;
  }
  if (s.includes('boxe') || s.includes('combat') || s.includes('mma') || s.includes('karate') || s.includes('judo') || s.includes('taekwondo')) {
    return Swords;
  }
  if (s.includes('cross') || s.includes('hiit') || s.includes('cardio') || s.includes('burn')) {
    return Flame;
  }
  if (s.includes('yoga') || s.includes('pilates') || s.includes('stretch') || s.includes('sante') || s.includes('rehab')) {
    return HeartPulse;
  }
  if (s.includes('danse') || s.includes('zumba') || s.includes('music')) {
    return Music;
  }
  if (s.includes('velo') || s.includes('cycl') || s.includes('spin')) {
    return Bike;
  }
  if (s.includes('run') || s.includes('course') || s.includes('athle') || s.includes('foot')) {
    return Footprints;
  }
  if (s.includes('padel') || s.includes('tennis') || s.includes('basket') || s.includes('volley') || s.includes('tournoi')) {
    return Trophy;
  }
  if (s.includes('tir') || s.includes('precision') || s.includes('arc')) {
    return Target;
  }
  if (s.includes('muscu') || s.includes('force') || s.includes('halter') || s.includes('body')) {
    return Dumbbell;
  }
  if (s.includes('fitness') || s.includes('gym') || s.includes('perf')) {
    return Zap;
  }
  return Activity;
}

function getShortCoachName(name: string): string {
  const clean = (name || 'Coach').replace(/^coach\s+/i, '').trim();
  if (!clean) return 'Coach';
  return clean.split(/\s+/)[0] || clean;
}

function getWrappedOffset(index: number, activeIndex: number, length: number): number {
  if (length <= 1) return 0;
  let diff = index - activeIndex;
  const half = length / 2;
  while (diff > half) diff -= length;
  while (diff < -half) diff += length;
  return diff;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);
  return reduced;
}

/**
 * Minimalist floating Coach detail dialog inspired by Image 2:
 * compact pill header (avatar + name + soft action pill) over a clean white card
 * with a pastel sky-blue overlapping showcase and highlighted discipline phrase.
 */
function MinimalCoachDetailDialog({
  coach,
  clubs,
  currency,
  onClose,
  onOpenFullProfile,
  onRequestCoach,
}: {
  coach: CoachProfile | null;
  clubs: Club[];
  currency: CurrencyCode;
  onClose: () => void;
  onOpenFullProfile?: (coach: CoachProfile) => void;
  onRequestCoach?: (coach: CoachProfile) => void;
}) {
  useEffect(() => {
    if (!coach) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [coach, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {coach && (
        <motion.div
          key="minimal-coach-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-label={`Détails de ${coach.name}`}
          onClick={onClose}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/38 px-4 py-6 backdrop-blur-[4px]"
        >
          <motion.div
            key={coach.id}
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.24, ease: EASE_SMOOTH }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[348px] space-y-3"
          >
            {/* Top floating compact pill bar (Image 2 style) */}
            <div className="flex items-center justify-between gap-3 rounded-full bg-white p-2 pe-2.5 shadow-[0_18px_42px_-12px_rgba(15,23,42,0.28)] border border-slate-100">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-2 ring-white shadow-xs">
                  <SafeImage
                    src={getCoachAvatar(coach)}
                    alt={coach.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="truncate font-display text-base font-bold text-slate-900">
                  {getShortCoachName(coach.name)}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onRequestCoach) onRequestCoach(coach);
                    else if (onOpenFullProfile) onOpenFullProfile(coach);
                  }}
                  className="min-h-[38px] rounded-full bg-[#EAF3FF] px-4 text-xs font-bold text-[#2563EB] hover:bg-[#DBEAFE] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Contacter
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fermer"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Minimalist white card with pastel blue showcase (Image 2 style) */}
            <div className="rounded-[28px] bg-white p-3 shadow-[0_26px_64px_-16px_rgba(15,23,42,0.32)] border border-slate-100">
              {(() => {
                const specs = coach.specialties?.length ? coach.specialties : ['Multisport'];
                const leftSpec = specs[0];
                const rightSpec = specs[1];
                const extraCount = Math.max(0, specs.length - 2);
                const LeftIcon = getDisciplineIcon(leftSpec);
                const RightIcon = rightSpec ? getDisciplineIcon(rightSpec) : Sparkles;
                const leftColor = getDisciplineColor(leftSpec);
                const rightColor = rightSpec ? getDisciplineColor(rightSpec) : null;
                const startingPrice = getCoachStartingPrice(coach);
                const affiliation = getCoachAffiliationLabel(coach, clubs);

                return (
                  <>
                    <div className="relative h-[152px] w-full overflow-hidden rounded-[22px] bg-gradient-to-b from-[#C7E2FF] via-[#DCEEFF] to-[#F3F8FF] flex items-center justify-center">
                      {/* Soft floating micro-bubbles (Image 2 motif) */}
                      <span
                        aria-hidden="true"
                        className="absolute top-6 start-6 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute top-6 end-6 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#F59E0B] shadow-sm"
                      >
                        <ThumbsUp className="h-4 w-4" />
                      </span>

                      {/* Overlapping 3-circle cluster: discipline icon — coach photo — discipline icon */}
                      <div className="relative flex items-center justify-center">
                        <span
                          title={leftSpec}
                          className={`-me-4 z-10 flex h-14 w-14 items-center justify-center rounded-full bg-white ring-4 ring-white shadow-md ${leftColor.cardText}`}
                        >
                          <LeftIcon className="h-6 w-6" />
                        </span>

                        <div className="relative z-20 h-24 w-24 overflow-hidden rounded-full bg-white ring-4 ring-white shadow-lg">
                          <SafeImage
                            src={getCoachAvatar(coach)}
                            alt={coach.name}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <span
                          title={rightSpec || 'Coach certifié'}
                          className={`-ms-4 z-10 flex h-14 w-14 items-center justify-center rounded-full bg-white ring-4 ring-white shadow-md ${
                            rightColor ? rightColor.cardText : 'text-[#0B7F8C]'
                          }`}
                        >
                          <RightIcon className="h-6 w-6" />
                        </span>

                        {extraCount > 0 && (
                          <span className="absolute -bottom-1 start-1 z-30 flex h-7 w-7 items-center justify-center rounded-full bg-white text-[11px] font-extrabold text-petrol-950 ring-2 ring-[#DCEEFF] shadow-sm">
                            +{extraCount}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Centered minimalist sentence with soft blue highlighted phrase */}
                    <div className="px-3 pt-5 pb-3 text-center space-y-2">
                      <p className="font-display text-[17px] font-bold leading-snug text-slate-900">
                        Coach <span className="font-extrabold">{coach.name}</span> ·{' '}
                        <span className="inline-block rounded-lg bg-[#E4F0FF] px-2 py-0.5 text-[#0F172A]">
                          {specs.slice(0, 2).join(' · ')}
                        </span>
                      </p>

                      <p className="text-xs font-medium text-slate-500">
                        {affiliation}
                        {coach.city ? ` · ${coach.city}` : ''}
                        {coach.experienceYears ? ` · ${coach.experienceYears} ans` : ''}
                        {startingPrice ? ` · dès ${formatCurrency(startingPrice, currency)}` : ''}
                      </p>

                      {coach.bio && (
                        <p className="text-xs text-slate-600 line-clamp-2 pt-0.5">
                          {coach.bio}
                        </p>
                      )}
                    </div>

                    {onOpenFullProfile && (
                      <div className="px-1.5 pb-1 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenFullProfile(coach);
                          }}
                          className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-full bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <span>Voir le profil complet</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

/**
 * Minimalist auto-scrolling curved arc carousel of coach photo widgets
 * with small discipline icon badges (Image 1 right-side screen motif).
 * Tapping any side avatar centers it; tapping the active avatar or arrow
 * opens the minimalist floating detail dialog (Image 2 motif).
 */
export function CoachArcCarousel({
  coaches,
  clubs = [],
  currency = 'DZD',
  onOpenFullProfile,
  onRequestCoach,
  autoPlayIntervalMs = 3400,
  className = '',
}: CoachArcCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [selectedCoach, setSelectedCoach] = useState<CoachProfile | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const count = coaches.length;
  const safeActive = count > 0 ? ((activeIndex % count) + count) % count : 0;
  const activeCoach = count > 0 ? coaches[safeActive] : null;

  useEffect(() => {
    if (safeActive !== activeIndex && count > 0) {
      setActiveIndex(safeActive);
    }
  }, [count, safeActive, activeIndex]);

  useEffect(() => {
    if (count <= 1 || paused || selectedCoach || reducedMotion) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, autoPlayIntervalMs);
    return () => window.clearInterval(id);
  }, [count, paused, selectedCoach, reducedMotion, autoPlayIntervalMs]);

  const visibleCoaches = useMemo(() => {
    if (count === 0) return [];
    const maxOffset = count <= 3 ? 1 : 2;
    return coaches
      .map((coach, idx) => ({
        coach,
        idx,
        offset: getWrappedOffset(idx, safeActive, count),
      }))
      .filter((entry) => Math.abs(entry.offset) <= maxOffset);
  }, [coaches, count, safeActive]);

  if (count === 0 || !activeCoach) return null;

  const stepPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const stepNext = () => setActiveIndex((prev) => (prev + 1) % count);

  return (
    <>
      <div
        className={`relative overflow-hidden rounded-[32px] border border-petrol-900/8 bg-gradient-to-b from-white via-[#FFFDF9] to-[#FAF5EB] px-3 pt-5 pb-6 sm:px-6 sm:pt-7 sm:pb-7 shadow-[0_18px_42px_-26px_rgba(7,62,70,0.22)] ${className}`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
      >
        {/* Left/Right discrete controls when multiple coaches */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={stepPrev}
              aria-label="Coach précédent"
              className="absolute start-3 top-1/2 -translate-y-1/2 z-30 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm ring-1 ring-slate-200/80 hover:bg-white hover:text-petrol-950 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={stepNext}
              aria-label="Coach suivant"
              className="absolute end-3 top-1/2 -translate-y-1/2 z-30 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm ring-1 ring-slate-200/80 hover:bg-white hover:text-petrol-950 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Curved Arc Stage (swipeable) */}
        <motion.div
          className="relative mx-auto h-[156px] sm:h-[176px] w-full max-w-[540px] select-none touch-pan-y"
          drag={count > 1 ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.12}
          onDragEnd={(_, info) => {
            if (info.offset.x < -38) stepNext();
            else if (info.offset.x > 38) stepPrev();
          }}
        >
          {visibleCoaches.map(({ coach, idx, offset }) => {
            const abs = Math.abs(offset);
            const isCenter = offset === 0;
            // Responsive gentle arc positions (in % from center)
            const xPct = offset * 24;
            const yPx = abs === 0 ? 4 : abs === 1 ? 26 : 62;
            const scale = isCenter ? 1 : abs === 1 ? 0.72 : 0.54;
            const opacity = isCenter ? 1 : abs === 1 ? 0.85 : 0.5;
            const specs = coach.specialties?.length ? coach.specialties : ['Multisport'];
            const visibleSpecs = specs.slice(0, isCenter ? 3 : 2);
            const extraCount = Math.max(0, specs.length - visibleSpecs.length);

            return (
              <motion.button
                key={coach.id}
                type="button"
                onClick={() => {
                  if (isCenter) setSelectedCoach(coach);
                  else setActiveIndex(idx);
                }}
                aria-label={
                  isCenter
                    ? `Voir les détails de ${coach.name}`
                    : `Centrer ${coach.name}`
                }
                animate={{
                  left: `${50 + xPct}%`,
                  top: `${yPx}px`,
                  scale,
                  opacity,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 240,
                  damping: 26,
                }}
                style={{
                  x: '-50%',
                  zIndex: isCenter ? 20 : 10 - abs,
                }}
                className="absolute flex flex-col items-center cursor-pointer focus:outline-none group"
              >
                {/* Warm halo around active center avatar */}
                {isCenter && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-3 rounded-full bg-gradient-to-b from-[#FA9D52]/28 to-[#F88324]/10 blur-md"
                  />
                )}

                {/* Pure circular photo widget */}
                <div
                  className={`relative h-[92px] w-[92px] sm:h-[104px] sm:w-[104px] rounded-full bg-white p-1 transition-shadow ${
                    isCenter
                      ? 'ring-2 ring-[#F88324]/60 shadow-[0_16px_34px_-10px_rgba(7,62,70,0.3)]'
                      : 'ring-1 ring-slate-200/80 shadow-md group-hover:ring-[#F88324]/40'
                  }`}
                >
                  <div className="h-full w-full overflow-hidden rounded-full bg-petrol-50">
                    <SafeImage
                      src={getCoachAvatar(coach)}
                      alt={coach.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Tiny floating discipline icon badge(s) — 1 or more */}
                  <div className="pointer-events-none absolute -bottom-1 -end-1 flex items-center -space-x-1 rtl:space-x-reverse">
                    {visibleSpecs.map((spec) => {
                      const DiscIcon = getDisciplineIcon(spec);
                      const color = getDisciplineColor(spec);
                      return (
                        <span
                          key={spec}
                          title={spec}
                          className={`flex h-7 w-7 sm:h-7.5 sm:w-7.5 items-center justify-center rounded-full bg-white ring-2 ring-white shadow-sm ${color.cardText}`}
                        >
                          <DiscIcon className="h-3.5 w-3.5" />
                        </span>
                      );
                    })}
                    {extraCount > 0 && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-petrol-950 text-[10px] font-extrabold text-white ring-2 ring-white shadow-xs">
                        +{extraCount}
                      </span>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Active coach minimalist name pill */}
        <div className="relative z-20 -mt-3 flex justify-center">
          <AnimatePresence mode="wait">
            <motion.button
              key={activeCoach.id}
              type="button"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelectedCoach(activeCoach)}
              className="rounded-full bg-white px-4 py-1 text-xs font-bold text-slate-900 shadow-[0_6px_18px_-6px_rgba(15,23,42,0.18)] border border-slate-100 hover:border-[#F88324]/40 cursor-pointer transition-colors"
            >
              {getShortCoachName(activeCoach.name)}
            </motion.button>
          </AnimatePresence>
        </div>

        {/* Curved dotted orange dial arc + circular arrow CTA (Image 1 right screen) */}
        <div className="relative mx-auto -mt-1 flex flex-col items-center max-w-[340px]">
          <svg
            viewBox="0 0 320 68"
            className="w-full h-[54px] sm:h-[62px] block overflow-visible pointer-events-none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="coach-arc-glow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F88324" stopOpacity="0" />
                <stop offset="50%" stopColor="#F88324" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#F88324" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="coach-arc-dots" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#D6D3D1" stopOpacity="0.25" />
                <stop offset="50%" stopColor="#EA580C" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#D6D3D1" stopOpacity="0.25" />
              </linearGradient>
            </defs>
            {/* Soft top orange ribbon */}
            <path
              d="M 16 62 Q 160 -2 304 62"
              fill="none"
              stroke="url(#coach-arc-glow)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Dotted precision ruler arc */}
            <path
              d="M 16 66 Q 160 6 304 66"
              fill="none"
              stroke="url(#coach-arc-dots)"
              strokeWidth="3.5"
              strokeDasharray="2 9"
              strokeLinecap="round"
            />
            {/* Active center orange pin dot */}
            <circle cx="160" cy="30" r="4.5" fill="#EA580C" />
          </svg>

          {/* Circular dark action button with subtle golden ring */}
          <button
            type="button"
            onClick={() => setSelectedCoach(activeCoach)}
            aria-label={`Ouvrir les détails de ${activeCoach.name}`}
            className="relative -mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-white p-1 shadow-[0_12px_28px_-10px_rgba(15,23,42,0.3)] cursor-pointer group"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#EAB308]/30 border-t-[#EAB308] border-e-[#EAB308]"
            />
            <span className="flex h-full w-full items-center justify-center rounded-full bg-[#0D0F11] text-white transition-transform group-hover:scale-105">
              <ArrowRight className="h-4.5 w-4.5" />
            </span>
          </button>
        </div>

        {/* Subtle progress indicator dots */}
        {count > 1 && (
          <div className="mt-3 flex items-center justify-center gap-1.5" aria-hidden="true">
            {coaches.slice(0, 8).map((c, idx) => (
              <span
                key={c.id}
                className={`h-1.5 rounded-full transition-all ${
                  idx === safeActive % 8
                    ? 'w-5 bg-[#F88324]'
                    : 'w-1.5 bg-slate-300/80'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Minimalist floating detail dialog (Image 2) */}
      <MinimalCoachDetailDialog
        coach={selectedCoach}
        clubs={clubs}
        currency={currency}
        onClose={() => setSelectedCoach(null)}
        onOpenFullProfile={onOpenFullProfile}
        onRequestCoach={onRequestCoach}
      />
    </>
  );
}
