import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  collectUpcomingDiscoveryItems,
  formatCountdownParts,
  parseUpcomingTargetDate,
} from './upcomingCountdown';

describe('upcomingCountdown helpers', () => {
  it('parses local ISO dates and optional HH:MM times safely', () => {
    const ts = parseUpcomingTargetDate('2027-01-05', '18:30');
    assert.ok(ts !== null);
    const d = new Date(ts);
    assert.equal(d.getFullYear(), 2027);
    assert.equal(d.getMonth(), 0);
    assert.equal(d.getDate(), 5);
    assert.equal(d.getHours(), 18);
    assert.equal(d.getMinutes(), 30);
    assert.equal(parseUpcomingTargetDate(''), null);
  });

  it('formats countdowns cleanly with days vs hours/minutes/seconds and live state', () => {
    const now = Date.UTC(2027, 0, 1, 10, 0, 0);
    const inDays = formatCountdownParts(now + (2 * 86400 + 5 * 3600 + 18 * 60) * 1000, now);
    assert.equal(inDays.isLive, false);
    assert.equal(inDays.isUrgent, false);
    assert.equal(inDays.compact, '2j 05h 18m');

    const inHours = formatCountdownParts(now + (3 * 3600 + 7 * 60 + 9) * 1000, now);
    assert.equal(inHours.isLive, false);
    assert.equal(inHours.isUrgent, true);
    assert.equal(inHours.compact, '03h 07m 09s');

    const live = formatCountdownParts(now - 5000, now);
    assert.equal(live.isLive, true);
    assert.equal(live.compact, 'En cours');
  });

  it('sorts real upcoming tournaments and events soonest first, caps visible at 2 and computes +N', () => {
    const now = new Date(2027, 0, 1, 12, 0, 0).getTime();
    const clubs = [{ id: 'c1', name: 'VIZIR' }, { id: 'c2', name: 'ASAMO' }];

    const result = collectUpcomingDiscoveryItems({
      nowMs: now,
      maxVisible: 2,
      clubs,
      tournaments: [
        {
          id: 't1',
          title: 'Open Padel',
          clubId: 'c1',
          discipline: 'Padel',
          format: 'elimination',
          bracketSize: 8,
          includeThirdPlace: false,
          standardRef: 'FIP',
          scoringRule: '2 sets',
          matchDurationLabel: '60 min',
          restMinutes: 15,
          prizePool: '50 000 DA',
          entryFee: 1500,
          startDate: '2027-01-03',
          startTime: '14:00',
          participants: [],
          matches: [],
          status: 'en_cours',
        } as never,
        {
          id: 't-done',
          title: 'Ancien Tournoi',
          clubId: 'c2',
          discipline: 'Tennis',
          format: 'elimination',
          bracketSize: 4,
          includeThirdPlace: false,
          standardRef: 'ITF',
          scoringRule: '2 sets',
          matchDurationLabel: '60 min',
          restMinutes: 15,
          prizePool: '',
          entryFee: 0,
          startDate: '2027-01-02',
          participants: [],
          matches: [],
          status: 'termine',
        } as never,
      ],
      events: [
        {
          id: 'e1',
          title: 'CrossFit Morning',
          clubId: 'c2',
          discipline: 'CrossFit',
          kind: 'cours',
          coach: 'Amine',
          room: 'Box A',
          date: '2027-01-01',
          startTime: '18:00',
          endTime: '19:00',
          capacity: 15,
          registeredMemberIds: [],
          extraPrice: 500,
          level: 'Tous niveaux',
        },
        {
          id: 'e2',
          title: 'Session Boxe',
          clubId: 'c1',
          discipline: 'Boxe',
          kind: 'cours',
          coach: 'Karim',
          room: 'Ring',
          date: '2027-01-05',
          startTime: '19:00',
          endTime: '20:00',
          capacity: 12,
          registeredMemberIds: [],
          extraPrice: 700,
          level: 'Tous niveaux',
        },
        {
          id: 'e-past',
          title: 'Cours passé',
          clubId: 'c1',
          discipline: 'Fitness',
          kind: 'cours',
          coach: 'Lina',
          room: 'Salle 1',
          date: '2026-12-20',
          startTime: '10:00',
          endTime: '11:00',
          capacity: 12,
          registeredMemberIds: [],
          extraPrice: 0,
          level: 'Tous niveaux',
        },
      ],
    });

    assert.equal(result.totalCount, 3);
    assert.equal(result.visible.length, 2);
    assert.equal(result.remainingCount, 1);
    assert.equal(result.visible[0].id, 'event-e1');
    assert.equal(result.visible[1].id, 'tournoi-t1');
    assert.equal(result.visible[0].clubName, 'ASAMO');
    assert.equal(result.visible[1].clubName, 'VIZIR');
  });
});
