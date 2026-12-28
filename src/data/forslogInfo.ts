import { useEffect, useState } from 'react';

export const FORSLOG_INFO = {
  company: 'Forslog Ltd',
  legalNote: 'Forslog SARL / Ltd · Solutions logicielles & mobilité',
  githubHandle: 'forslog',
  githubUrl: 'https://github.com/forslog',
  githubApiUrl: 'https://api.github.com/users/forslog',
  websiteUrl: 'https://forslog.dz',
  websiteLabel: 'forslog.dz',
  showWebsite: false,
  email: 'forslog@gmail.com',
  phoneDisplay: '+213 696 41 09 53',
  phoneHref: '+213696410953',
  whatsappHref:
    'https://wa.me/213696410953?text=' +
    encodeURIComponent('Bonjour Forslog Ltd, je vous contacte depuis PulseClub.'),
  address: 'Aïn El Turk, Oran, Algérie',
  sinceYear: '2015',
  publicRepos: 17,
  publicGists: 0,
  playStoreApps: 8,
  playStoreUrl: 'https://play.google.com/store/apps/dev?id=7216766428891438814',
  bio: 'Ingénierie logicielle et applications cross-platform, architecture hors-ligne prioritaire et synchronisation cloud temps réel.',
  avatarSrc: `${import.meta.env.BASE_URL}assets/logo-forslog.png`,
} as const;

export interface ForslogGithubStats {
  sinceYear: string;
  publicRepos: number;
  publicGists: number;
}

const DEFAULT_STATS: ForslogGithubStats = {
  sinceYear: FORSLOG_INFO.sinceYear,
  publicRepos: FORSLOG_INFO.publicRepos,
  publicGists: FORSLOG_INFO.publicGists,
};

let cachedStats: ForslogGithubStats | null = null;
let inflightPromise: Promise<ForslogGithubStats> | null = null;

function fetchGithubStats(): Promise<ForslogGithubStats> {
  if (cachedStats) return Promise.resolve(cachedStats);
  if (inflightPromise) return inflightPromise;
  inflightPromise = fetch(FORSLOG_INFO.githubApiUrl, {
    headers: { Accept: 'application/vnd.github+json' },
  })
    .then((res) => (res.ok ? res.json() : null))
    .then((data: { public_repos?: unknown; public_gists?: unknown; created_at?: unknown } | null) => {
      if (!data) return DEFAULT_STATS;
      const next: ForslogGithubStats = {
        publicRepos:
          typeof data.public_repos === 'number' && Number.isFinite(data.public_repos)
            ? data.public_repos
            : FORSLOG_INFO.publicRepos,
        publicGists:
          typeof data.public_gists === 'number' && Number.isFinite(data.public_gists)
            ? data.public_gists
            : FORSLOG_INFO.publicGists,
        sinceYear:
          typeof data.created_at === 'string' && /^\d{4}/.test(data.created_at)
            ? data.created_at.slice(0, 4)
            : FORSLOG_INFO.sinceYear,
      };
      cachedStats = next;
      return next;
    })
    .catch(() => DEFAULT_STATS)
    .finally(() => {
      inflightPromise = null;
    });
  return inflightPromise;
}

export function useForslogGithubStats(): ForslogGithubStats {
  const [stats, setStats] = useState<ForslogGithubStats>(() => cachedStats ?? DEFAULT_STATS);

  useEffect(() => {
    if (cachedStats) return;
    let active = true;
    void fetchGithubStats().then((next) => {
      if (active) setStats(next);
    });
    return () => {
      active = false;
    };
  }, []);

  return stats;
}
