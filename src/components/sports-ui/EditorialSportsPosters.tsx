import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ScheduleEvent } from '../../types/pulseclub';
import { getDuotonePosterImage } from '../../data/sportsUiAssets';
import { FittedText } from '../shared/FittedText';
import { EASE_SMOOTH } from '../shared/UiPrimitives';

/**
 * Image 3 Left: Editorial Cream Sports Poster Card ("Daily basket" style)
 * Warm cream canvas, bold two-tone title, duotone teal/black athlete art,
 * frosted club highlight carousel pill, big news/events count + frosted square CTA tile.
 */
export function EditorialClubPosterCard({
  titleDark = 'Vie',
  titleLight = 'du club',
  subtitle = 'Clubs & créneaux',
  statValue,
  statLabel,
  discipline = 'Basket-ball',
  featuredClubName,
  featuredClubMeta,
  featuredClubLogo,
  onPrevClub,
  onNextClub,
  bottomNumber,
  bottomKicker = 'créneaux ouverts',
  ctaLabel = 'Planning',
  onCta,
}: {
  titleDark?: string;
  titleLight?: string;
  subtitle?: string;
  statValue: string | number;
  statLabel: string;
  discipline?: string;
  featuredClubName: string;
  featuredClubMeta: string;
  featuredClubLogo?: string;
  onPrevClub?: () => void;
  onNextClub?: () => void;
  bottomNumber: string | number;
  bottomKicker?: string;
  ctaLabel?: string;
  onCta?: () => void;
}) {
  const art = getDuotonePosterImage(discipline);

  return (
    <section className="relative overflow-hidden rounded-[28px] bg-[#EDE4D3] border border-[#D8CCB8] shadow-sm min-h-[390px] flex flex-col justify-between p-5 text-[#0F1414]">
      {/* Duotone athlete illustration layered cleanly from bottom-right */}
      <img
        src={art}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 -right-3 h-[84%] w-auto max-w-none object-contain scale-[1.08] mix-blend-multiply opacity-95"
      />
      {/* Soft cream fade along bottom for white text readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#3F6362]/72 via-[#3F6362]/28 to-transparent"
      />

      {/* Header */}
      <div className="relative z-10 flex flex-col items-end text-right">
        <h3 className="font-display text-[36px] sm:text-[40px] font-extrabold leading-[0.95] tracking-tight">
          <span className="text-[#0F1414] block">{titleDark}</span>
          <span className="text-white drop-shadow-[0_2px_10px_rgba(15,20,20,0.3)] block">
            {titleLight}
          </span>
        </h3>
        <span className="mt-1.5 text-[11px] font-semibold text-[#1E2B2A]/80">
          {subtitle}
        </span>
      </div>

      {/* Left Mini Stat */}
      <div className="relative z-10 my-4 max-w-[110px]">
        <p className="font-display text-3xl font-extrabold tabular-nums leading-none text-[#0F1414]">
          {statValue}
        </p>
        <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-[#0F1414]/80 leading-tight">
          {statLabel}
        </p>
      </div>

      {/* Center Frosted Club Highlight Strip */}
      <div className="relative z-10 flex items-center justify-between gap-2 rounded-2xl border border-white/35 bg-[#468E8C]/78 px-3 py-3 text-white backdrop-blur-md shadow-md">
        {onPrevClub ? (
          <button
            type="button"
            onClick={onPrevClub}
            aria-label="Club précédent"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-white/15 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        ) : <span className="w-2" />}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {featuredClubLogo && (
            <img
              src={featuredClubLogo}
              alt={featuredClubName}
              referrerPolicy="no-referrer"
              className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-white/80 bg-white"
            />
          )}
          <div className="min-w-0">
            <FittedText as="p" className="font-display text-sm font-extrabold text-white" minScale={0.75}>
              {featuredClubName}
            </FittedText>
            <p className="text-[11px] text-white/85 truncate">{featuredClubMeta}</p>
          </div>
        </div>
        {onNextClub ? (
          <button
            type="button"
            onClick={onNextClub}
            aria-label="Club suivant"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-white/15 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : <span className="w-2" />}
      </div>

      {/* Bottom Row: Giant Number + Frosted Square CTA */}
      <div className="relative z-10 mt-4 flex items-end justify-between gap-3">
        <div className="text-white">
          <p className="text-[11px] font-medium text-white/85">{bottomKicker}</p>
          <p className="font-display text-5xl font-extrabold leading-none tabular-nums tracking-tight drop-shadow-sm">
            {bottomNumber}
          </p>
        </div>
        {onCta && (
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            onClick={onCta}
            className="flex h-[82px] w-[108px] shrink-0 flex-col items-center justify-center gap-1 rounded-2xl border border-white/45 bg-white/75 text-[#0F1414] backdrop-blur-md shadow-sm cursor-pointer"
          >
            <span className="inline-flex items-center gap-1 font-display text-xs font-extrabold">
              {ctaLabel}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </motion.button>
        )}
      </div>
    </section>
  );
}

/**
 * Image 3 Center: Teal-Mint Interlocking Circular Booking Calendar Card
 * Two-tone giant header, discount/availability % badge, interlocking circular
 * date bubbles + time bubbles, and twin giant circular Details / Reserve buttons.
 */
export function CircularBookingCalendarCard({
  events,
  registeredIds,
  onInspectEvent,
  onToggleRegister,
  memberId,
  onBack,
}: {
  events: ScheduleEvent[];
  registeredIds?: Set<string>;
  onInspectEvent: (ev: ScheduleEvent) => void;
  onToggleRegister: (eventId: string, memberId: string) => void;
  memberId: string;
  onBack?: () => void;
}) {
  const uniqueDates = useMemo(() => {
    const map = new Map<string, ScheduleEvent[]>();
    for (const ev of events) {
      const key = ev.date.slice(0, 10);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(ev);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(0, 6);
  }, [events]);

  const [selectedDate, setSelectedDate] = useState<string>('');
  const activeDate =
    selectedDate && uniqueDates.some(([d]) => d === selectedDate)
      ? selectedDate
      : uniqueDates[0]?.[0] || '';

  const dayEvents = useMemo(
    () => uniqueDates.find(([d]) => d === activeDate)?.[1] || [],
    [uniqueDates, activeDate]
  );

  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const activeEvent =
    dayEvents.find((e) => e.id === selectedEventId) || dayEvents[0] || null;

  const isBooked = Boolean(
    activeEvent && (registeredIds?.has(activeEvent.id) || activeEvent.registeredMemberIds.includes(memberId))
  );

  const seatsPct = activeEvent && activeEvent.capacity > 0
    ? Math.max(0, Math.round(((activeEvent.capacity - activeEvent.registeredMemberIds.length) / activeEvent.capacity) * 100))
    : 0;

  if (events.length === 0) return null;

  const formatBubbleDate = (iso: string) => {
    const d = new Date(`${iso}T12:00:00`);
    if (Number.isNaN(d.getTime())) return { day: iso.slice(8, 10), month: '' };
    return {
      day: String(d.getDate()),
      month: d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', ''),
    };
  };

  return (
    <section className="relative overflow-hidden rounded-[28px] bg-[#49A09D] p-5 sm:p-6 text-white shadow-md">
      {/* Subtle radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(90% 60% at 85% 10%, rgba(255,255,255,0.22) 0%, transparent 60%)',
        }}
      />

      <div className="relative z-10 flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Retour"
                className="mb-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h3 className="font-display text-3xl sm:text-[34px] font-extrabold leading-[0.98] tracking-tight">
              <span className="text-white block">Réservez</span>
              <span className="text-[#0E1E1E] block">vos séances</span>
            </h3>
          </div>
          <div className="text-right shrink-0 pt-2">
            <p className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums text-white leading-none">
              {seatsPct}%
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-white/85">
              places libres
            </p>
          </div>
        </div>

        <p className="text-xs text-white/90 max-w-[260px] leading-relaxed">
          {activeEvent
            ? `${activeEvent.title} · ${activeEvent.discipline} · ${activeEvent.room}`
            : 'Choisissez un jour puis un horaire disponible.'}
        </p>

        {/* Interlocking Circular Date Bubbles */}
        <div className="flex flex-col items-center gap-2 py-1">
          <div className="flex items-center justify-center overflow-x-auto no-scrollbar max-w-full px-1 py-1">
            {uniqueDates.map(([iso], idx) => {
              const b = formatBubbleDate(iso);
              const active = iso === activeDate;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => {
                    setSelectedDate(iso);
                    setSelectedEventId('');
                  }}
                  className={`relative flex h-[62px] w-[62px] shrink-0 flex-col items-center justify-center rounded-full transition-all cursor-pointer ${
                    idx > 0 ? '-ml-1.5' : ''
                  } ${
                    active
                      ? 'z-20 bg-white text-[#0E1E1E] shadow-lg scale-105'
                      : 'z-10 bg-white/30 text-white hover:bg-white/42 backdrop-blur-sm'
                  }`}
                >
                  <span className="font-display text-xl font-extrabold leading-none tabular-nums">
                    {b.day}
                  </span>
                  <span className="mt-0.5 text-[10px] font-semibold capitalize leading-none opacity-85">
                    {b.month}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interlocking Circular Time-Slot Bubbles */}
          <div className="flex items-center justify-center overflow-x-auto no-scrollbar max-w-full px-1 py-1">
            {dayEvents.slice(0, 6).map((ev, idx) => {
              const active = activeEvent?.id === ev.id;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedEventId(ev.id)}
                  className={`relative flex h-[62px] w-[62px] shrink-0 flex-col items-center justify-center rounded-full transition-all cursor-pointer ${
                    idx > 0 ? '-ml-1.5' : ''
                  } ${
                    active
                      ? 'z-20 bg-white text-[#0E1E1E] shadow-lg scale-105'
                      : 'z-10 bg-white/25 text-white hover:bg-white/38 backdrop-blur-sm'
                  }`}
                >
                  <span className="font-display text-sm font-extrabold leading-none tabular-nums">
                    {ev.startTime}
                  </span>
                  <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wide leading-none opacity-80 truncate max-w-[48px]">
                    {ev.discipline.slice(0, 5)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Twin Giant Circular CTA Buttons */}
        {activeEvent && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.16, ease: EASE_SMOOTH }}
              onClick={() => onInspectEvent(activeEvent)}
              className="mx-auto flex aspect-square w-full max-w-[144px] items-center justify-center rounded-full border border-white/75 bg-transparent text-sm font-bold text-white transition hover:bg-white/12 cursor-pointer"
            >
              <span className="inline-flex items-center gap-1">
                Détails
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.16, ease: EASE_SMOOTH }}
              onClick={() => onToggleRegister(activeEvent.id, memberId)}
              className={`mx-auto flex aspect-square w-full max-w-[144px] items-center justify-center rounded-full text-sm font-extrabold shadow-md transition cursor-pointer ${
                isBooked
                  ? 'bg-[#0E1E1E] text-white hover:bg-[#193030]'
                  : 'bg-white/88 text-[#0E1E1E] hover:bg-white'
              }`}
            >
              <span className="inline-flex items-center gap-1">
                {isBooked ? 'Annuler' : 'Réserver'}
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </motion.button>
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Image 3 Right: Editorial Cream Season Stats Poster ("Team details" style)
 * Warm cream canvas, duotone athlete silhouette, halo circle behind subject,
 * and stacked frosted label pills paired with crisp tabular numbers column.
 */
export function EditorialSeasonStatsCard({
  titleLight = 'Détails',
  titleDark = 'athlète',
  subtitle = 'saison en chiffres',
  discipline = 'Basket-ball',
  rows,
  className = '',
}: {
  titleLight?: string;
  titleDark?: string;
  subtitle?: string;
  discipline?: string;
  rows: { labelTop: string; labelMain: string; value: string | number }[];
  className?: string;
}) {
  const art = getDuotonePosterImage(discipline);

  return (
    <section
      className={`relative overflow-hidden rounded-[28px] bg-[#EDE4D3] border border-[#D8CCB8] shadow-sm min-h-[370px] flex flex-col justify-between p-5 text-[#0F1414] ${className}`}
    >
      {/* White halo circle behind athlete */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-20 h-32 w-32 rounded-full bg-white/80"
      />
      {/* Duotone athlete silhouette */}
      <img
        src={art}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 -right-4 h-[88%] w-auto max-w-none object-contain scale-[1.08] mix-blend-multiply opacity-95"
      />

      {/* Top Two-Tone Header */}
      <div className="relative z-10 flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F1414]/75">
            {subtitle}
          </p>
        </div>
        <div className="text-right">
          <h3 className="font-display text-3xl sm:text-[34px] font-extrabold leading-[0.94] tracking-tight">
            <span className="text-white drop-shadow-[0_2px_10px_rgba(15,20,20,0.22)] block">
              {titleLight}
            </span>
            <span className="text-[#0F1414] block">{titleDark}</span>
          </h3>
        </div>
      </div>

      {/* Stacked Frosted Pills + Right Tabular Column */}
      <div className="relative z-10 mt-10 flex items-end justify-between gap-3">
        <div className="flex flex-col gap-2.5 min-w-0 flex-1 max-w-[190px]">
          {rows.slice(0, 4).map((row) => (
            <div
              key={`${row.labelTop}-${row.labelMain}`}
              className="rounded-2xl border border-white/60 bg-white/78 px-4 py-2 backdrop-blur-md shadow-xs"
            >
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#0F1414]/55 leading-none">
                {row.labelTop}
              </p>
              <p className="mt-0.5 font-display text-sm font-extrabold text-[#0F1414] leading-tight truncate">
                {row.labelMain}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 shrink-0">
          {rows.slice(0, 4).map((row) => (
            <div
              key={`val-${row.labelMain}`}
              className="flex h-[46px] min-w-[68px] items-center justify-center rounded-2xl border border-white/55 bg-white/72 px-3 backdrop-blur-md shadow-xs"
            >
              <span className="font-display text-xl font-extrabold tabular-nums text-[#0F1414]">
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
