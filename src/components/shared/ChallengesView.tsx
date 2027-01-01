import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Flame, Medal, Sparkles, Trophy, Users } from 'lucide-react';
import type { Member, PulseClubDatabase } from '../../types/pulseclub';
import { THEME_ASSETS } from '../../data/themeAssets';
import { getDisciplineSurface } from '../../data/courtSurfaces';
import { getClubLogo, getMemberAvatar } from '../../utils/seasons';
import {
  LiveScoreboardCard,
  type ScoreboardPreviousMatch,
} from './LiveScoreboardCard';
import { BroadcastLiveTickerPill } from '../sports-ui/GlowGaugeWidgets';

interface ChallengesViewProps {
  db: PulseClubDatabase;
  activeMember?: Member;
  onClaimChallenge: (challengeId: string, title: string, pointsReward: number) => void;
}

interface ChallengeCard {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  rewardPts: number;
  category: string;
  disciplineHint: string;
}

export function ChallengesView({
  db,
  activeMember,
  onClaimChallenge,
}: ChallengesViewProps) {
  const memberId = activeMember?.id || db.members[0]?.id || 'guest';
  const claimedIds = useMemo(
    () => new Set(db.claimedChallenges?.[memberId] || []),
    [db.claimedChallenges, memberId]
  );

  const [duelMode, setDuelMode] = useState<'clubs' | 'members'>('clubs');

  // Gather real disciplines present across clubs/members so the terrain selector stays grounded
  const availableDisciplines = useMemo(() => {
    const set = new Set<string>();
    if (activeMember?.disciplines?.length) {
      activeMember.disciplines.forEach((d) => set.add(d));
    }
    db.clubs.forEach((c) => (c.disciplines || []).forEach((d) => set.add(d)));
    if (set.size === 0) {
      ['Padel', 'Tennis', 'Football en salle', 'Basket-ball', 'Natation', 'Boxe & MMA'].forEach((d) =>
        set.add(d)
      );
    }
    return Array.from(set).slice(0, 8);
  }, [activeMember, db.clubs]);

  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('');
  const activeDiscipline = selectedDiscipline || availableDisciplines[0] || 'Padel';
  const activeSurface = getDisciplineSurface(activeDiscipline);

  const currentMonth = new Date().toISOString().slice(0, 7);

  const challenges = useMemo<ChallengeCard[]>(() => {
    const myMonthlyAttendance = db.attendance.filter(
      (a) => a.memberId === memberId && a.date.startsWith(currentMonth)
    ).length;
    const totalMyAttendance = db.attendance.filter((a) => a.memberId === memberId).length;
    const myOrders = (db.catalogOrders || []).filter(
      (o) => o.memberId === memberId || o.buyerName === activeMember?.fullName
    ).length;
    const referralsCount = Object.values(db.referredBy || {}).filter((code) =>
      code.startsWith('REF-')
    ).length;

    return [
      {
        id: `chg-regularite-${currentMonth}`,
        title: 'Assiduité Mensuelle',
        description: 'Cumulez 4 présences validées au club ce mois-ci.',
        progress: Math.min(4, Math.max(myMonthlyAttendance, totalMyAttendance > 0 ? 1 : 0)),
        target: 4,
        rewardPts: 60,
        category: 'Présences',
        disciplineHint: availableDisciplines[0] || 'CrossFit',
      },
      {
        id: `chg-multi-club-${currentMonth}`,
        title: 'Explorateur Multi-Clubs',
        description: 'Participez à 2 séances planifiées ou tournois du réseau.',
        progress: Math.min(
          2,
          db.events.filter((e) => e.registeredMemberIds.includes(memberId)).length
        ),
        target: 2,
        rewardPts: 80,
        category: 'Communauté',
        disciplineHint: availableDisciplines[1] || 'Padel',
      },
      {
        id: `chg-boutique-${currentMonth}`,
        title: 'Actif Boutique & Extras',
        description: 'Effectuez au moins 1 commande ou réservation via le catalogue.',
        progress: Math.min(1, myOrders),
        target: 1,
        rewardPts: 40,
        category: 'Catalogue',
        disciplineHint: availableDisciplines[2] || 'Basket-ball',
      },
      {
        id: `chg-ambassadeur-${currentMonth}`,
        title: 'Ambassadeur PulseClub',
        description: 'Faites rejoindre 1 proche via un code de parrainage.',
        progress: Math.min(1, referralsCount),
        target: 1,
        rewardPts: 100,
        category: 'Parrainage',
        disciplineHint: availableDisciplines[3] || 'Natation',
      },
    ];
  }, [db, memberId, activeMember?.fullName, currentMonth, availableDisciplines]);

  const clubLeaderboard = useMemo(() => {
    const scores = db.clubs.map((club) => {
      const clubMembers = db.members.filter((m) => m.clubId === club.id);
      const clubAtt = db.attendance.filter((a) => a.clubId === club.id).length;
      const clubPts = clubMembers.reduce(
        (sum, m) => sum + (db.loyaltyPoints?.[m.id] || 0),
        0
      );
      const score = clubAtt * 20 + clubPts + clubMembers.length * 15;
      return {
        id: club.id,
        name: club.name,
        shortName: club.name.replace(/^PulseClub\s+/i, ''),
        city: club.city,
        logo: getClubLogo(club),
        membersCount: clubMembers.length,
        attendanceCount: clubAtt,
        loyaltyPts: clubPts,
        score,
      };
    });
    return scores.sort((a, b) => b.score - a.score);
  }, [db]);

  const memberLeaderboard = useMemo(() => {
    return db.members
      .map((m) => {
        const att = db.attendance.filter((a) => a.memberId === m.id).length;
        const pts = db.loyaltyPoints?.[m.id] || 0;
        return {
          id: m.id,
          name: m.fullName,
          clubName: db.clubs.find((c) => c.id === m.clubId)?.name || 'Club',
          avatarUrl: getMemberAvatar(m),
          loyaltyPts: pts,
          points: pts + att * 15,
          attendance: att,
        };
      })
      .sort((a, b) => b.points - a.points)
      .slice(0, 6);
  }, [db]);

  const myPoints = db.loyaltyPoints?.[memberId] || 0;

  // Build live Apple-Sports duel scoreboard data from REAL club / athlete leaderboards
  const topClubA = clubLeaderboard[0];
  const topClubB = clubLeaderboard[1];
  const topMemA = memberLeaderboard[0];
  const topMemB = memberLeaderboard[1];

  const hasDuel = duelMode === 'clubs' ? Boolean(topClubA && topClubB) : Boolean(topMemA && topMemB);

  const duelHistoryRows = useMemo<ScoreboardPreviousMatch[]>(() => {
    if (duelMode === 'clubs') {
      const pairs: ScoreboardPreviousMatch[] = [];
      for (let i = 0; i < clubLeaderboard.length - 1; i += 1) {
        const a = clubLeaderboard[i];
        const b = clubLeaderboard[i + 1];
        if (!a || !b) continue;
        pairs.push({
          id: `club-duel-${i}`,
          roundLabel: `Face-à-face #${i + 1} · ${b.city}`,
          competitorA: {
            id: a.id,
            name: a.shortName,
            seed: i + 1,
            avatarUrl: a.logo,
            accentBg: '#073E46',
          },
          competitorB: {
            id: b.id,
            name: b.shortName,
            seed: i + 2,
            avatarUrl: b.logo,
            accentBg: '#EA580C',
          },
          scoreA: a.score,
          scoreB: b.score,
          winnerId: a.score >= b.score ? a.id : b.id,
          ownerId: i === 0 ? 'both' : i % 2 === 0 ? 'A' : 'B',
        });
      }
      return pairs.slice(0, 4);
    }
    const pairs: ScoreboardPreviousMatch[] = [];
    for (let i = 0; i < memberLeaderboard.length - 1; i += 2) {
      const a = memberLeaderboard[i];
      const b = memberLeaderboard[i + 1];
      if (!a || !b) continue;
      pairs.push({
        id: `mem-duel-${i}`,
        roundLabel: `Duel mensuel #${i / 2 + 1}`,
        competitorA: {
          id: a.id,
          name: a.name,
          seed: i + 1,
          avatarUrl: a.avatarUrl,
          accentBg: '#073E46',
        },
        competitorB: {
          id: b.id,
          name: b.name,
          seed: i + 2,
          avatarUrl: b.avatarUrl,
          accentBg: '#2563EB',
        },
        scoreA: a.points,
        scoreB: b.points,
        winnerId: a.points >= b.points ? a.id : b.id,
        ownerId: i === 0 ? 'both' : 'A',
      });
    }
    return pairs.slice(0, 4);
  }, [duelMode, clubLeaderboard, memberLeaderboard]);

  const claimableChallenge = challenges.find((c) => c.progress >= c.target && !claimedIds.has(c.id));

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-[#073E46] p-6 text-white shadow-lg">
        <img
          src={activeSurface.image || THEME_ASSETS.challengesHero}
          alt={`Surface ${activeSurface.label}`}
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0D0F11]/92 via-[#073E46]/78 to-[#073E46]/35" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#F88324]">
              Défis Inter-Clubs · {activeSurface.label}
            </p>
            <h2 className="mt-1 text-2xl font-bold">
              Challenges &amp; classement mensuel
            </h2>
            <p className="mt-1 text-sm text-white/85">
              Relevez les défis du mois pour gagner des points fidélité et hisser votre club en tête.
            </p>
          </div>
          <div className="rounded-2xl bg-white/12 px-5 py-3 text-center backdrop-blur-sm border border-white/15 shrink-0">
            <div className="text-2xl font-extrabold text-[#F88324] tabular-nums">{myPoints} pts</div>
            <div className="text-[11px] uppercase tracking-wider text-white/80">
              Solde fidélité
            </div>
          </div>
        </div>
      </div>

      {/* Discipline Terrain Selector */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 mr-1">Terrain :</span>
        {availableDisciplines.map((disc) => {
          const active = disc === activeDiscipline;
          return (
            <button
              key={disc}
              type="button"
              onClick={() => setSelectedDiscipline(disc)}
              className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition cursor-pointer ${
                active
                  ? 'bg-petrol-900 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {disc}
            </button>
          );
        })}
      </div>

      {/* Featured Apple-Sports Live Scoreboard Duel + Challenges Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        {hasDuel && (
          <div className="xl:col-span-5 2xl:col-span-4 min-w-0 max-w-lg mx-auto w-full xl:max-w-none space-y-3">
            {duelMode === 'clubs' && topClubA && topClubB ? (
              <BroadcastLiveTickerPill
                teamACode={topClubA.shortName.slice(0, 6).toUpperCase()}
                teamBCode={topClubB.shortName.slice(0, 6).toUpperCase()}
                scoreA={topClubA.score}
                scoreB={topClubB.score}
                teamALogo={topClubA.logo}
                teamBLogo={topClubB.logo}
                elapsedSeconds={(topClubA.attendanceCount + topClubB.attendanceCount) * 60}
                isLive={false}
                badgeLabel="DUEL"
                onClick={() => setDuelMode('members')}
              />
            ) : topMemA && topMemB ? (
              <BroadcastLiveTickerPill
                teamACode={topMemA.name.split(' ')[0].slice(0, 6).toUpperCase()}
                teamBCode={topMemB.name.split(' ')[0].slice(0, 6).toUpperCase()}
                scoreA={topMemA.points}
                scoreB={topMemB.points}
                teamALogo={topMemA.avatarUrl}
                teamBLogo={topMemB.avatarUrl}
                elapsedSeconds={(topMemA.attendance + topMemB.attendance) * 60}
                isLive={false}
                badgeLabel="TOP"
                onClick={() => setDuelMode('clubs')}
              />
            ) : null}
            {duelMode === 'clubs' && topClubA && topClubB ? (
              <LiveScoreboardCard
                discipline={activeDiscipline}
                eyebrow={`Duel Inter-Clubs · ${activeDiscipline} · ${currentMonth}`}
                centerStatusLabel="Classement"
                centerSubLabel={`${topClubA.attendanceCount + topClubB.attendanceCount} prés.`}
                competitorA={{
                  id: topClubA.id,
                  name: topClubA.shortName,
                  seed: 1,
                  avatarUrl: topClubA.logo,
                  badgeText: '1er',
                  accentBg: '#073E46',
                }}
                competitorB={{
                  id: topClubB.id,
                  name: topClubB.shortName,
                  seed: 2,
                  avatarUrl: topClubB.logo,
                  badgeText: '2e',
                  accentBg: '#EA580C',
                }}
                scoreA={topClubA.score}
                scoreB={topClubB.score}
                winnerId={topClubA.score >= topClubB.score ? topClubA.id : topClubB.id}
                breakdownOverride={[
                  { label: 'Mbr', a: String(topClubA.membersCount), b: String(topClubB.membersCount) },
                  { label: 'Prés', a: String(topClubA.attendanceCount), b: String(topClubB.attendanceCount) },
                  { label: 'Pts', a: String(topClubA.loyaltyPts), b: String(topClubB.loyaltyPts) },
                  { label: 'Tot', a: String(topClubA.score), b: String(topClubB.score) },
                ]}
                primaryActionLabel={
                  claimableChallenge
                    ? `Réclamer +${claimableChallenge.rewardPts} pts`
                    : 'Voir le duel athlètes'
                }
                primaryActionIcon="trophy"
                onPrimaryAction={() => {
                  if (claimableChallenge) {
                    onClaimChallenge(
                      claimableChallenge.id,
                      claimableChallenge.title,
                      claimableChallenge.rewardPts
                    );
                  } else {
                    setDuelMode('members');
                  }
                }}
                footerCaption={`${activeSurface.label} · Présences & fidélité cumulées`}
                drawerTitle="Confrontations clubs"
                previousMatches={duelHistoryRows}
                onCycleFeatured={() => setDuelMode('members')}
                cycleTooltip="Basculer vers le duel top membres"
              />
            ) : topMemA && topMemB ? (
              <LiveScoreboardCard
                discipline={activeDiscipline}
                eyebrow={`Duel Top Membres · ${activeDiscipline} · ${currentMonth}`}
                centerStatusLabel="Mois en cours"
                centerSubLabel={`${topMemA.attendance + topMemB.attendance} prés.`}
                competitorA={{
                  id: topMemA.id,
                  name: topMemA.name,
                  seed: 1,
                  avatarUrl: topMemA.avatarUrl,
                  badgeText: '1er',
                  accentBg: '#073E46',
                }}
                competitorB={{
                  id: topMemB.id,
                  name: topMemB.name,
                  seed: 2,
                  avatarUrl: topMemB.avatarUrl,
                  badgeText: '2e',
                  accentBg: '#2563EB',
                }}
                scoreA={topMemA.points}
                scoreB={topMemB.points}
                winnerId={topMemA.points >= topMemB.points ? topMemA.id : topMemB.id}
                breakdownOverride={[
                  { label: 'Prés', a: String(topMemA.attendance), b: String(topMemB.attendance) },
                  { label: 'Pts', a: String(topMemA.loyaltyPts), b: String(topMemB.loyaltyPts) },
                  { label: 'Tot', a: String(topMemA.points), b: String(topMemB.points) },
                ]}
                primaryActionLabel="Voir le duel clubs"
                primaryActionIcon="trophy"
                onPrimaryAction={() => setDuelMode('clubs')}
                footerCaption={`${activeSurface.label} · Classement mensuel individuel`}
                drawerTitle="Duels du mois"
                previousMatches={duelHistoryRows}
                onCycleFeatured={() => setDuelMode('clubs')}
                cycleTooltip="Basculer vers le duel clubs"
              />
            ) : null}
          </div>
        )}

        {/* Challenges Grid */}
        <div
          className={`${
            hasDuel ? 'xl:col-span-7 2xl:col-span-8' : 'xl:col-span-12'
          } grid gap-4 md:grid-cols-2 min-w-0`}
        >
          {challenges.map((chg) => {
            const pct = Math.min(100, Math.round((chg.progress / chg.target) * 100));
            const done = chg.progress >= chg.target;
            const claimed = claimedIds.has(chg.id);
            const cardSurface = getDisciplineSurface(chg.disciplineHint);
            return (
              <div
                key={chg.id}
                className="overflow-hidden flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white shadow-sm"
              >
                <div className="relative h-20 w-full overflow-hidden">
                  <img
                    src={cardSurface.image}
                    alt={`Terrain ${cardSurface.label}`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />
                  <div className="absolute inset-x-4 bottom-2.5 flex items-center justify-between gap-2 text-white">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-white/85">
                      {chg.category} · {cardSurface.label}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/18 px-2.5 py-0.5 text-xs font-extrabold backdrop-blur-sm">
                      <Sparkles className="h-3 w-3 text-[#F88324]" />+{chg.rewardPts} pts
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#073E46]">{chg.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{chg.description}</p>

                    <div className="mt-4">
                      <div className="mb-1 flex justify-between text-xs font-semibold text-slate-500">
                        <span>Progression</span>
                        <span className="tabular-nums">
                          {chg.progress} / {chg.target} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            done ? 'bg-emerald-500' : 'bg-[#F88324]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    {claimed ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        Récompense réclamée
                      </span>
                    ) : done ? (
                      <button
                        type="button"
                        onClick={() => onClaimChallenge(chg.id, chg.title, chg.rewardPts)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#F88324] px-4 py-2 text-xs font-bold text-[#073E46] shadow-sm transition hover:bg-[#e59933] cursor-pointer"
                      >
                        <Award className="h-4 w-4" />
                        Réclamer +{chg.rewardPts} pts
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-500">
                        <Flame className="h-3.5 w-3.5 text-[#F88324]" />
                        En cours
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Leaderboards */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#073E46]/10 text-[#073E46]">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-[#073E46]">Classement des clubs</h3>
              <p className="text-xs text-slate-500">Présences + fidélité cumulées</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {clubLeaderboard.map((club, idx) => (
              <div
                key={club.id}
                className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${
                  idx === 0
                    ? 'border-[#F88324]/60 bg-[#F88324]/10'
                    : 'border-slate-200 bg-slate-50/40'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${
                      idx === 0
                        ? 'bg-[#F88324] text-[#073E46]'
                        : idx === 1
                        ? 'bg-[#073E46] text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#073E46] truncate">{club.name}</div>
                    <div className="text-xs text-slate-500 truncate">
                      {club.city} · {club.membersCount} membre(s) · {club.attendanceCount} passage(s)
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-2">
                  <div className="text-sm font-extrabold text-[#073E46] tabular-nums">{club.score}</div>
                  <div className="text-[11px] uppercase text-slate-400">score</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F88324]/20 text-[#073E46]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-[#073E46]">Top membres du mois</h3>
              <p className="text-xs text-slate-500">Adhérents les plus engagés</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {memberLeaderboard.map((m, idx) => (
              <div
                key={m.id}
                className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${
                  m.id === memberId
                    ? 'border-[#073E46] bg-[#073E46]/5'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Medal
                    className={`h-5 w-5 shrink-0 ${
                      idx === 0
                        ? 'text-amber-500'
                        : idx === 1
                        ? 'text-slate-400'
                        : idx === 2
                        ? 'text-orange-500'
                        : 'text-slate-300'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#073E46] truncate">
                      {m.name}{' '}
                      {m.id === memberId && (
                        <span className="text-[11px] font-semibold text-[#F88324]">(vous)</span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {m.clubName} · {m.attendance} présence(s)
                    </div>
                  </div>
                </div>
                <span className="text-sm font-extrabold text-[#073E46] tabular-nums shrink-0 ml-2">
                  {m.points} pts
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
