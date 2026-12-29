import React from 'react';

const PETALS = [
  { left: '6%', duration: '18s', delay: '-2s', size: 11, color: '#E6D5B7' },
  { left: '19%', duration: '23s', delay: '-9s', size: 9, color: '#F8A07E' },
  { left: '34%', duration: '20s', delay: '-4s', size: 12, color: '#EFE5D3' },
  { left: '49%', duration: '25s', delay: '-14s', size: 10, color: '#E6D5B7' },
  { left: '64%', duration: '19s', delay: '-7s', size: 11, color: '#D8CCBB' },
  { left: '78%', duration: '22s', delay: '-11s', size: 10, color: '#F8A07E' },
  { left: '91%', duration: '21s', delay: '-3s', size: 12, color: '#E6D5B7' },
];

/**
 * Painterly Studio Ghibli-inspired animated sky/meadow backdrop (light theme).
 * Uses compositor-only CSS transforms and opacity so main content stays ultra-responsive.
 */
export function GhibliBackdrop({ enabled }: { enabled: boolean }) {
  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Atmospheric Gargoyle Gas light gradient */}
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(230,213,183,0.52),transparent_50%),radial-gradient(ellipse_at_top_right,rgba(248,131,36,0.08),transparent_44%),radial-gradient(ellipse_at_bottom_left,rgba(230,213,183,0.34),transparent_48%),linear-gradient(180deg,#F7F3EB_0%,#FAF7F1_55%,#F4EEE1_100%)]"
      />

      {/* Soft drifting painterly clouds */}
      <svg
        className="animate-ghibli-cloud-slow absolute top-10 left-0 w-72 opacity-55 text-white"
        viewBox="0 0 280 96"
        fill="currentColor"
      >
        <path d="M26 78h224c16 0 26-10 26-22 0-12-9-21-21-22-4-16-19-28-38-28-11 0-21 4-28 11-7-11-19-17-33-17-22 0-40 16-43 37-11-4-24 0-32 9-4-1-8-2-12-2-18 0-33 12-36 28-5 1-7 4-7 6z" />
      </svg>
      <svg
        className="animate-ghibli-cloud-mid absolute top-44 left-0 w-56 opacity-40 text-white"
        style={{ animationDelay: '-26s' }}
        viewBox="0 0 280 96"
        fill="currentColor"
      >
        <path d="M26 78h224c16 0 26-10 26-22 0-12-9-21-21-22-4-16-19-28-38-28-11 0-21 4-28 11-7-11-19-17-33-17-22 0-40 16-43 37-11-4-24 0-32 9-4-1-8-2-12-2-18 0-33 12-36 28-5 1-7 4-7 6z" />
      </svg>

      {/* Gentle drifting sunlit sakura petals / pollen */}
      {PETALS.map((p, i) => (
        <span
          key={i}
          className="animate-ghibli-petal absolute top-0 rounded-[70%_30%_70%_30%]"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size * 0.72}px`,
            backgroundColor: p.color,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
