export type SurfaceKey =
  | 'tennis'
  | 'padel'
  | 'football'
  | 'basketball'
  | 'swimming'
  | 'boxing'
  | 'crossfit'
  | 'musculation'
  | 'yoga'
  | 'martial_arts'
  | 'fitness'
  | 'dance';

export interface ScoreBreakdownColumn {
  label: string;
  a: string;
  b: string;
}

function normalizeText(value?: string | null): string {
  if (!value) return '';
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Resolves any French/English sport or discipline label to its matching generated surface key.
 */
export function resolveSurfaceKey(discipline?: string | null): SurfaceKey {
  const s = normalizeText(discipline);
  if (!s) return 'padel';

  if (/(padel)/.test(s)) return 'padel';
  if (/(tennis|badminton|squash|pickleball|ping|table)/.test(s)) return 'tennis';
  if (/(foot|futsal|five|soccer|handball|rugby)/.test(s)) return 'football';
  if (/(basket|volley|netball)/.test(s)) return 'basketball';
  if (/(natation|swim|piscine|aqua|water|plongee|triathlon)/.test(s)) return 'swimming';
  if (/(boxe|box|mma|kick|muay|grappling|lutte|wrestl|combat|ufc)/.test(s)) return 'boxing';
  if (/(judo|karate|taekwondo|aikido|kung|arts? martiaux|martial|jiu|bjj|dojo|escrime)/.test(s)) {
    return 'martial_arts';
  }
  if (/(crossfit|cross|wod|hyrox|functional|fonctionnel|kettlebell|calisthen)/.test(s)) {
    return 'crossfit';
  }
  if (/(muscul|powerlift|halt|force|body|strength|iron|gym)/.test(s)) return 'musculation';
  if (/(yoga|pilates|stretch|mobil|zen|respir|medit|bien-?etre|wellness)/.test(s)) return 'yoga';
  if (/(danse|dance|zumba|salsa|hip|chore|step|ballet)/.test(s)) return 'dance';
  if (/(fitness|cardio|running|course|sprint|athlet|cycling|spinning|velo|hiit|endurance|escalade)/.test(s)) {
    return 'fitness';
  }
  return 'padel';
}

/**
 * Parses an optional match detail string (e.g. "6-2, 6-2, 5-6" or "10-9 / 9-10 / 10-9")
 * into scoreboard breakdown columns. Falls back cleanly to a single "Final" column
 * when no multi-period breakdown is provided — never fabricates data.
 */
export function parseMatchBreakdown(
  detail?: string | null,
  scoreA?: number | null,
  scoreB?: number | null,
  periodPrefix = 'P'
): ScoreBreakdownColumn[] {
  const cleaned = (detail || '').trim();
  if (cleaned) {
    const pairRegex = /(\d{1,3})\s*[-–:]\s*(\d{1,3})/g;
    const matches = [...cleaned.matchAll(pairRegex)];
    if (matches.length >= 2) {
      return matches.slice(0, 5).map((m, idx) => ({
        label: String(idx + 1),
        a: m[1],
        b: m[2],
      }));
    }
    if (matches.length === 1 && scoreA !== null && scoreB !== null) {
      return [
        { label: `${periodPrefix}1`, a: matches[0][1], b: matches[0][2] },
        { label: 'Tot', a: String(scoreA), b: String(scoreB) },
      ];
    }
  }

  return [
    {
      label: 'Final',
      a: scoreA !== null && scoreA !== undefined ? String(scoreA) : '–',
      b: scoreB !== null && scoreB !== undefined ? String(scoreB) : '–',
    },
  ];
}

/**
 * Computes compact uppercase initials for avatar fallbacks.
 */
export function getCompetitorInitials(name?: string | null): string {
  if (!name) return '?';
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
