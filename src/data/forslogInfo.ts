import { useEffect, useState } from 'react';

export interface ForslogGithubStats {
  sinceYear: number;
  publicRepos: number;
  publicGists: number;
}

export const FORSLOG_INFO = {
  company: 'Forslog Ltd',
  address: 'Oran, Algérie',
  bio: 'Éditeur de solutions web et mobiles dédiées à la gestion des clubs sportifs, du coaching et des communautés actives.',
  email: 'forslog@gmail.com',
  phoneDisplay: '+213 550 00 00 00',
  phoneHref: '+213550000000',
  whatsappHref: 'https://wa.me/213550000000',
  playStoreUrl: 'https://play.google.com/store/apps/developer?id=Forslog+Ltd',
  playStoreApps: 8,
  githubHandle: 'forslog',
  githubUrl: 'https://github.com/forslog',
  websiteUrl: 'https://forslog.com',
  websiteLabel: 'forslog.com',
  showWebsite: true,
  avatarSrc: '/assets/forslog-avatar.png',
  legalNote: 'PulseClub est édité par Forslog Ltd · Conforme aux principes de protection des données (Loi 18-07 / Loi 25-11).',
} as const;

const DEFAULT_GITHUB_STATS: ForslogGithubStats = {
  sinceYear: 2019,
  publicRepos: 24,
  publicGists: 0,
};

export function useForslogGithubStats(): ForslogGithubStats {
  const [stats, setStats] = useState<ForslogGithubStats>(DEFAULT_GITHUB_STATS);

  useEffect(() => {
    let active = true;
    fetch(`https://api.github.com/users/${FORSLOG_INFO.githubHandle}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || typeof data !== 'object') return;
        const createdAt = typeof data.created_at === 'string' ? new Date(data.created_at) : null;
        const sinceYear =
          createdAt && !Number.isNaN(createdAt.getTime())
            ? createdAt.getFullYear()
            : DEFAULT_GITHUB_STATS.sinceYear;
        const publicRepos =
          typeof data.public_repos === 'number' && data.public_repos >= 0
            ? data.public_repos
            : DEFAULT_GITHUB_STATS.publicRepos;
        const publicGists =
          typeof data.public_gists === 'number' && data.public_gists >= 0
            ? data.public_gists
            : DEFAULT_GITHUB_STATS.publicGists;
        setStats({ sinceYear, publicRepos, publicGists });
      })
      .catch(() => {
        // Keep defaults cleanly when offline or rate-limited
      });
    return () => {
      active = false;
    };
  }, []);

  return stats;
}
