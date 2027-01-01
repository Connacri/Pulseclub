import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Clock,
  Dumbbell,
  MapPin,
  Shield,
  Trophy,
  User,
  X,
} from 'lucide-react';
import type { ScheduleEvent } from '../../types/pulseclub';
import { getTrainingHeroImage } from '../../data/sportsUiAssets';
import { getDisciplineEquipment } from '../../utils/sportsWidgets';
import { computeEventMinutes } from '../../utils/athleteTheme';
import { formatDateShort } from '../../utils/logic';
import { EASE_SMOOTH } from '../shared/UiPrimitives';

function EquipmentGlyph({ icon }: { icon: string }) {
  const cls = 'h-10 w-10 text-white/45 stroke-[1.4]';
  switch (icon) {
    case 'racket':
      return <Shield className={cls} />;
    case 'goggles':
      return <Activity className={cls} />;
    case 'gloves':
      return <Dumbbell className={cls} />;
    case 'weights':
      return <Dumbbell className={cls} />;
    case 'mat':
      return <BarChart3 className={cls} />;
    case 'cones':
      return (
        <svg viewBox="0 0 48 48" className={cls} fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M24 8L12 38h24L24 8Z" strokeLinejoin="round" />
          <path d="M16 26h16M19 18h10M8 38h32" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className={cls} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="24" cy="24" r="16" />
          <polygon points="24,15 31,20 28,28 20,28 17,20" />
          <path d="M24 8v7M31 20l8-2M28 28l6 7M20 28l-6 7M17 20l-8-2" strokeLinecap="round" />
        </svg>
      );
  }
}

/**
 * Image 5 Reference: Dark Action Training / Session Detail Sheet ("WEAK FOOT WORKOUT")
 * Dramatic crimson-lit athlete action hero fading into obsidian,
 * vivid red rounded square icon, bold condensed uppercase title,
 * mint-green XP pill + duration, vivid red circular tag pills,
 * "À SAVOIR" info strip, and 2-column "ÉQUIPEMENT" cards.
 */
export function TrainingDetailSheet({
  open,
  event,
  clubName,
  isBooked,
  onClose,
  onToggleRegister,
}: {
  open: boolean;
  event: ScheduleEvent | null;
  clubName?: string;
  isBooked?: boolean;
  onClose: () => void;
  onToggleRegister?: (event: ScheduleEvent) => void;
}) {
  if (!event) return null;

  const heroImage = getTrainingHeroImage(event.discipline);
  const durationMin = computeEventMinutes(event);
  const estimatedXp = Math.max(80, durationMin * 10);
  const equipment = getDisciplineEquipment(event.discipline);

  const shortTags = [
    event.discipline.slice(0, 3).toUpperCase(),
    event.kind === 'tournoi' ? 'CMP' : event.kind === 'libre' ? 'LIB' : 'CRS',
    event.level.slice(0, 3).toUpperCase(),
    `${event.capacity}P`,
  ];

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[1100] flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="training-sheet-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          {/* Dark Sheet Container */}
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.98 }}
            transition={{ duration: 0.24, ease: EASE_SMOOTH }}
            className="relative z-10 w-full max-w-[440px] max-h-[92vh] overflow-y-auto rounded-t-[30px] sm:rounded-[30px] bg-[#161719] text-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] border border-white/10"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="absolute right-4 top-4 z-30 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md hover:bg-black/70 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Dramatic Crimson-Lit Athlete Hero */}
            <div className="relative overflow-hidden px-5 pt-12 pb-5 min-h-[296px] flex flex-col justify-end rounded-b-[26px]">
              <img
                src={event.imageUrl || heroImage}
                alt={event.title}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
              />
              {/* Dark left scrim + vivid crimson glow along bottom */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(95deg, rgba(14,15,17,0.94) 0%, rgba(14,15,17,0.68) 48%, rgba(14,15,17,0.18) 100%)',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 0%, rgba(220,38,38,0.52) 100%)',
                }}
              />

              <div className="relative z-10 space-y-3">
                {/* Vivid Red Rounded Square Icon + Category Kicker */}
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F52D2D] shadow-md">
                    <Activity className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/95">
                    {event.discipline}
                  </span>
                </div>

                {/* Bold Condensed Uppercase Title */}
                <h2
                  id="training-sheet-title"
                  className="font-display text-3xl sm:text-[36px] font-black uppercase leading-[0.96] tracking-tight text-white max-w-[300px]"
                >
                  {event.title}
                </h2>

                {/* Mint Green XP Pill + Duration */}
                <div className="flex items-center gap-3 pt-0.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-extrabold tabular-nums text-[#166534]">
                    <Trophy className="h-3.5 w-3.5" />
                    {estimatedXp}XP
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums text-white/90">
                    <Clock className="h-3.5 w-3.5" />
                    {durationMin} MIN
                  </span>
                </div>

                {/* Vivid Red Circular Tags */}
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {shortTags.map((tag, idx) => (
                    <span
                      key={`${tag}-${idx}`}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F52D2D] text-[10px] font-extrabold uppercase text-white shadow-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Content Section */}
            <div className="px-5 py-5 space-y-5">
              {/* À SAVOIR */}
              <div className="space-y-2.5">
                <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-white/90">
                  À savoir
                </h3>
                <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
                  <div className="inline-flex shrink-0 items-center gap-2.5 rounded-2xl bg-[#25272B] px-3 py-2.5 border border-white/8">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#161719]">
                      <BarChart3 className="h-4 w-4" />
                    </span>
                    <span className="text-xs text-white/75 whitespace-nowrap">
                      Niveau : <strong className="text-white">{event.level}</strong>
                    </span>
                  </div>
                  <div className="inline-flex shrink-0 items-center gap-2.5 rounded-2xl bg-[#25272B] px-3 py-2.5 border border-white/8">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#161719]">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <span className="text-xs text-white/75 whitespace-nowrap">
                      {event.room}{clubName ? ` · ${clubName.replace(/^PulseClub\s+/i, '')}` : ''}
                    </span>
                  </div>
                  <div className="inline-flex shrink-0 items-center gap-2.5 rounded-2xl bg-[#25272B] px-3 py-2.5 border border-white/8">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#161719]">
                      <User className="h-4 w-4" />
                    </span>
                    <span className="text-xs text-white/75 whitespace-nowrap">
                      {formatDateShort(event.date)} · {event.startTime}–{event.endTime}
                    </span>
                  </div>
                </div>
              </div>

              {/* ÉQUIPEMENT */}
              <div className="space-y-2.5">
                <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-white/90">
                  Équipement
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {equipment.map((eq) => (
                    <div
                      key={eq.label}
                      className="flex flex-col justify-between rounded-2xl bg-[#25272B] border border-white/8 p-4 min-h-[112px]"
                    >
                      <span className="font-display text-sm font-extrabold uppercase tracking-wide text-white">
                        {eq.label}
                      </span>
                      <div className="mt-2 flex items-end justify-between gap-2">
                        <span className="text-[11px] font-medium text-white/55">
                          {eq.qty}
                        </span>
                        <EquipmentGlyph icon={eq.icon} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              {onToggleRegister && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleRegister(event);
                    onClose();
                  }}
                  className={`w-full min-h-[48px] rounded-full text-sm font-extrabold uppercase tracking-wider transition cursor-pointer shadow-lg ${
                    isBooked
                      ? 'border border-white/20 bg-white/10 text-white hover:bg-white/18'
                      : 'bg-[#F52D2D] text-white hover:bg-[#e12424]'
                  }`}
                >
                  {isBooked ? 'Annuler la réservation' : 'Réserver cette séance'}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
