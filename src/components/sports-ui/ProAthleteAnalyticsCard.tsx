import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { Member, PulseClubDatabase } from '../../types/pulseclub';
import { getDisciplineSurface } from '../../data/courtSurfaces';
import { SPORTS_UI_ASSETS } from '../../data/sportsUiAssets';
import { buildRadarGeometry } from '../../utils/sportsWidgets';
import { getMemberAvatar } from '../../utils/seasons';
import { FittedText } from '../shared/FittedText';
import { EASE_SMOOTH } from '../shared/UiPrimitives';

type CourtTab = 'presences' | 'seances' | 'records' | 'zones';

/**
 * Image 4 Reference: Deep Ocean Pro Athlete Analytics Sheet
 * Moody stadium backdrop, big athlete jersey/code number + name,
 * 5 circular stat rings, interactive 5-axis SVG spider radar chart,
 * mini discipline court zone map with tabs, stacked horizontal bars,
 * and recent clubmates/partners strip.
 */
export function ProAthleteAnalyticsCard({
  db,
  member,
  attendanceRate,
  totalSessions,
  totalMinutes,
  loyaltyPoints,
  streakCount,
  className = '',
}: {
  db: PulseClubDatabase;
  member: Member;
  attendanceRate: number;
  totalSessions: number;
  totalMinutes: number;
  loyaltyPoints: number;
  streakCount: number;
  className?: string;
}) {
  const [courtTab, setCourtTab] = useState<CourtTab>('presences');
  const primaryDiscipline = member.disciplines?.[0] || 'Padel';
  const surface = getDisciplineSurface(primaryDiscipline);

  const memberRecords = (db.personalRecords || []).filter((pr) => pr.memberId === member.id);
  const memberAttendance = db.attendance.filter((a) => a.memberId === member.id);
  const goalPct = member.sessionsGoalPerWeek > 0
    ? Math.min(100, Math.round((totalSessions / Math.max(1, member.sessionsGoalPerWeek * 4)) * 100))
    : 0;

  // Build real 5-axis radar from actual member stats
  const radarAxes = useMemo(() => {
    const perfScore = Math.min(100, Math.max(10, Math.round(member.performanceScore || 0)));
    const consistency = Math.min(100, Math.max(10, attendanceRate));
    const intensity = Math.min(100, Math.max(10, Math.round((totalMinutes / 360) * 100)));
    const recordsAxis = Math.min(100, Math.max(10, memberRecords.length * 22 + 20));
    const engagement = Math.min(100, Math.max(10, Math.round((streakCount / 10) * 100 + 18)));
    return [
      { label: 'Forme', value: perfScore },
      { label: 'Assiduité', value: consistency },
      { label: 'Volume', value: intensity },
      { label: 'Records', value: recordsAxis },
      { label: 'Série', value: engagement },
    ];
  }, [member.performanceScore, attendanceRate, totalMinutes, memberRecords.length, streakCount]);

  const radar = useMemo(() => buildRadarGeometry(radarAxes, 120, 102, 58, 22), [radarAxes]);

  // Real deterministic zone markers plotted on mini court (derived from attendance/sessions indices)
  const courtMarkers = useMemo(() => {
    const count =
      courtTab === 'presences'
        ? Math.min(8, Math.max(2, memberAttendance.length || 2))
        : courtTab === 'records'
        ? Math.min(6, Math.max(1, memberRecords.length || 1))
        : courtTab === 'seances'
        ? Math.min(7, Math.max(2, totalSessions || 2))
        : 5;
    return Array.from({ length: count }, (_, i) => {
      const seed = (i + 1) * 37 + (member.fullName.charCodeAt(0) || 7);
      const x = 14 + ((seed * 19 + i * 29) % 72);
      const y = 18 + ((seed * 13 + i * 23) % 64);
      const isHighlight = i % 2 === 0;
      return { id: `${courtTab}-${i}`, x, y, isHighlight };
    });
  }, [courtTab, memberAttendance.length, memberRecords.length, totalSessions, member.fullName]);

  // Clubmates strip (real members from same club)
  const teammates = useMemo(
    () =>
      db.members
        .filter((m) => m.clubId === member.clubId)
        .slice(0, 7),
    [db.members, member.clubId]
  );

  const memberCodeDigits = member.memberCode.replace(/\D/g, '').slice(-2) || '09';

  const statRings = [
    { value: `${attendanceRate}%`, label: 'PRÉS.' },
    { value: String(totalSessions), label: 'SÉANCES' },
    { value: String(totalMinutes), label: 'MINUTES' },
    { value: String(loyaltyPoints), label: 'POINTS' },
    { value: String(streakCount), label: 'SÉRIE' },
  ];

  const barMetrics = [
    { label: 'ASSIDUITÉ', pct: attendanceRate, value: `${attendanceRate}%` },
    { label: 'OBJECTIF MOIS', pct: goalPct, value: `${goalPct}%` },
    { label: 'INDICE FORME', pct: Math.min(100, Math.round(member.performanceScore || 0)), value: `${Math.round(member.performanceScore || 0)}` },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE_SMOOTH }}
      className={`relative overflow-hidden rounded-[28px] border border-sky-400/20 text-white shadow-[0_24px_56px_-22px_rgba(3,20,38,0.85)] ${className}`}
      style={{ backgroundColor: '#051624' }}
    >
      {/* Stadium Bokeh Night Backdrop */}
      <img
        src={SPORTS_UI_ASSETS.stadiumAnalyticsBg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,28,46,0.72) 0%, rgba(4,20,34,0.84) 55%, rgba(3,14,24,0.96) 100%)',
        }}
      />

      <div className="relative z-10 p-4 sm:p-6 space-y-5">
        {/* Top Athlete Hero Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src={getMemberAvatar(member)}
              alt={member.fullName}
              referrerPolicy="no-referrer"
              className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-2xl object-cover ring-2 ring-sky-300/45 shadow-lg bg-slate-900"
            />
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-4xl sm:text-5xl font-extrabold leading-none tabular-nums text-white drop-shadow-xs">
                  {memberCodeDigits}
                </span>
                <span className="rounded-full border border-sky-300/40 bg-sky-400/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-200">
                  {member.status === 'actif' ? 'Actif' : member.status || 'Athlète'}
                </span>
              </div>
              <FittedText
                as="h3"
                className="mt-1 font-display text-lg sm:text-xl font-extrabold uppercase tracking-tight text-white"
                minScale={0.78}
              >
                {member.fullName}
              </FittedText>
              <p className="text-xs text-sky-200/75 truncate">
                {member.disciplines.join(' · ') || 'Multi-sports'}
              </p>
            </div>
          </div>

          {/* 5 Circular Stat Rings */}
          <div className="grid grid-cols-5 gap-2 shrink-0">
            {statRings.map((ring) => (
              <div key={ring.label} className="flex flex-col items-center gap-1">
                <div className="flex h-12 w-12 sm:h-[52px] sm:w-[52px] items-center justify-center rounded-full border-2 border-sky-200/65 bg-sky-950/55 shadow-inner">
                  <span className="font-display text-xs sm:text-sm font-extrabold tabular-nums text-white">
                    {ring.value}
                  </span>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wider text-sky-100/75">
                  {ring.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Radar Chart + Mini Discipline Court Zone Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Interactive SVG Radar */}
          <div className="lg:col-span-5 rounded-2xl border border-white/12 bg-white/6 p-3.5 backdrop-blur-md flex flex-col items-center justify-between">
            <p className="self-start text-[11px] font-bold uppercase tracking-[0.14em] text-sky-200/80">
              Profil athlétique
            </p>
            <svg
              viewBox="0 0 240 206"
              className="w-full max-w-[238px] h-auto"
              aria-label="Graphique radar des performances"
            >
              {/* Concentric polygon grid rings */}
              {radar.gridRings.map((pts, idx) => (
                <polygon
                  key={`ring-${idx}`}
                  points={pts}
                  fill="none"
                  stroke="rgba(186,230,253,0.22)"
                  strokeWidth="1"
                />
              ))}
              {/* Axes spokes */}
              {radar.points.map((pt, idx) => (
                <line
                  key={`spoke-${idx}`}
                  x1="120"
                  y1="102"
                  x2={120 + Math.cos(-Math.PI / 2 + (idx * 2 * Math.PI) / radar.points.length) * 58}
                  y2={102 + Math.sin(-Math.PI / 2 + (idx * 2 * Math.PI) / radar.points.length) * 58}
                  stroke="rgba(186,230,253,0.18)"
                  strokeWidth="1"
                />
              ))}
              {/* Filled stat polygon */}
              <polygon
                points={radar.polygonPoints}
                fill="rgba(56,189,248,0.28)"
                stroke="#7DD3FC"
                strokeWidth="2"
              />
              {/* Vertex dots */}
              {radar.points.map((pt) => (
                <circle
                  key={`dot-${pt.label}`}
                  cx={pt.x}
                  cy={pt.y}
                  r="3.2"
                  fill="#E0F2FE"
                />
              ))}
              {/* Axis labels */}
              {radar.points.map((pt) => (
                <text
                  key={`lbl-${pt.label}`}
                  x={pt.labelX}
                  y={pt.labelY}
                  fill="rgba(224,242,254,0.88)"
                  fontSize="9.5"
                  fontWeight="700"
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {pt.label}
                </text>
              ))}
            </svg>
            <div className="flex w-full items-center justify-between text-[11px] text-sky-200/75 border-t border-white/10 pt-2">
              <span>Records validés</span>
              <span className="font-mono font-bold text-white tabular-nums">{memberRecords.length}</span>
            </div>
          </div>

          {/* Mini Discipline Court Zone Map + Bars */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="rounded-2xl border border-white/12 bg-white/6 overflow-hidden backdrop-blur-md">
              {/* Filter Tabs */}
              <div className="grid grid-cols-4 border-b border-white/10 text-[11px] font-bold">
                {(
                  [
                    ['presences', 'Présences'],
                    ['seances', 'Séances'],
                    ['records', 'Records'],
                    ['zones', 'Zones'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCourtTab(id)}
                    className={`min-h-[36px] px-2 transition cursor-pointer ${
                      courtTab === id
                        ? 'bg-sky-400/20 text-white border-b-2 border-sky-300'
                        : 'text-sky-100/65 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Discipline Court Surface with Plotted Markers */}
              <div className="relative h-[146px] w-full overflow-hidden">
                <img
                  src={surface.image}
                  alt={`Terrain ${surface.label}`}
                  className="h-full w-full object-cover opacity-75"
                />
                <div className="absolute inset-0 bg-[#051B2E]/50" />
                {courtMarkers.map((mk) => (
                  <span
                    key={mk.id}
                    className={`absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white shadow-md ${
                      mk.isHighlight ? 'bg-amber-400' : 'bg-sky-400'
                    }`}
                    style={{ left: `${mk.x}%`, top: `${mk.y}%` }}
                  />
                ))}
                <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-[10px] font-semibold text-white/85">
                  <span>{surface.label}</span>
                  <span className="inline-flex items-center gap-2">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-amber-400" /> Validé
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-sky-400" /> Activité
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {/* Stacked Horizontal Progress Bars */}
            <div className="rounded-2xl border border-white/12 bg-white/6 p-3.5 backdrop-blur-md space-y-2.5">
              {barMetrics.map((bar) => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="tracking-wider text-sky-100/80">{bar.label}</span>
                    <span className="font-mono tabular-nums text-white">{bar.value}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/12">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(4, bar.pct)}%` }}
                      transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                      className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-300"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Clubmates / Partners Avatar Strip */}
        {teammates.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-2 border-t border-white/10">
            <span className="text-[10px] font-bold uppercase tracking-wider text-sky-200/70 shrink-0 mr-1">
              Club
            </span>
            {teammates.map((mate) => {
              const isSelf = mate.id === member.id;
              return (
                <div
                  key={mate.id}
                  className="flex flex-col items-center gap-1 shrink-0"
                  title={mate.fullName}
                >
                  <img
                    src={getMemberAvatar(mate)}
                    alt={mate.fullName}
                    referrerPolicy="no-referrer"
                    className={`h-9 w-9 rounded-full object-cover bg-slate-900 ${
                      isSelf
                        ? 'ring-2 ring-sky-300 opacity-100'
                        : 'ring-1 ring-white/25 opacity-65 hover:opacity-100 transition'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </motion.section>
  );
}
