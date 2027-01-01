export interface RadarPoint {
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  label: string;
  value: number;
}

/**
 * Clamps a percentage cleanly between 0 and 100.
 */
export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

/**
 * Builds SVG polygon coordinates for a centered N-axis spider/radar chart.
 */
export function buildRadarGeometry(
  axes: { label: string; value: number }[],
  cx = 120,
  cy = 104,
  radius = 66,
  labelOffset = 22
): {
  points: RadarPoint[];
  polygonPoints: string;
  gridRings: string[];
} {
  const safeAxes = axes.length >= 3 ? axes : [];
  const count = safeAxes.length;
  if (count === 0) {
    return { points: [], polygonPoints: '', gridRings: [] };
  }

  const points: RadarPoint[] = safeAxes.map((axis, idx) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
    const norm = clampPercent(axis.value) / 100;
    const r = radius * Math.max(0.08, norm);
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
      labelX: cx + Math.cos(angle) * (radius + labelOffset),
      labelY: cy + Math.sin(angle) * (radius + labelOffset),
      label: axis.label,
      value: Math.round(clampPercent(axis.value)),
    };
  });

  const gridRings = [0.33, 0.66, 1].map((scale) =>
    safeAxes
      .map((_, idx) => {
        const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
        const rx = cx + Math.cos(angle) * radius * scale;
        const ry = cy + Math.sin(angle) * radius * scale;
        return `${rx.toFixed(1)},${ry.toFixed(1)}`;
      })
      .join(' ')
  );

  return {
    points,
    polygonPoints: points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
    gridRings,
  };
}

/**
 * Formats seconds into crisp broadcast match timer format (e.g. 63' / 18").
 */
export function formatBroadcastClock(totalSeconds: number): {
  minutes: string;
  seconds: string;
} {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return {
    minutes: `${mins}'`,
    seconds: `${String(secs).padStart(2, '0')}"`,
  };
}

/**
 * Computes days remaining between today and an ISO date string (YYYY-MM-DD).
 */
export function computeDaysUntil(isoDate?: string | null, fromDate = new Date()): number {
  if (!isoDate) return 0;
  const target = new Date(`${isoDate.slice(0, 10)}T23:59:59`);
  if (Number.isNaN(target.getTime())) return 0;
  const diffMs = target.getTime() - fromDate.getTime();
  return Math.max(0, Math.ceil(diffMs / 86_400_000));
}

/**
 * Suggests real equipment hints matching a given sport/discipline label.
 */
export function getDisciplineEquipment(discipline?: string | null): {
  label: string;
  qty: string;
  icon: 'ball' | 'cones' | 'racket' | 'gloves' | 'goggles' | 'mat' | 'weights';
}[] {
  const d = (discipline || '').toLowerCase();
  if (d.includes('padel') || d.includes('tennis')) {
    return [
      { label: 'Raquette', qty: '1 raquette', icon: 'racket' },
      { label: 'Balles', qty: 'Tube de 3 balles', icon: 'ball' },
    ];
  }
  if (d.includes('natation') || d.includes('aqua')) {
    return [
      { label: 'Lunettes', qty: '1 paire', icon: 'goggles' },
      { label: 'Serviette', qty: 'Bonnet + serviette', icon: 'mat' },
    ];
  }
  if (d.includes('boxe') || d.includes('mma') || d.includes('martial')) {
    return [
      { label: 'Gants', qty: '1 paire + bandes', icon: 'gloves' },
      { label: 'Protections', qty: 'Protège-dents', icon: 'cones' },
    ];
  }
  if (d.includes('yoga') || d.includes('pilates')) {
    return [
      { label: 'Tapis', qty: '1 tapis antidérapant', icon: 'mat' },
      { label: 'Tenue', qty: 'Gourde + serviette', icon: 'goggles' },
    ];
  }
  if (d.includes('muscul') || d.includes('crossfit')) {
    return [
      { label: 'Charges', qty: 'Haltères & barres', icon: 'weights' },
      { label: 'Grip', qty: 'Sangles / magnésie', icon: 'gloves' },
    ];
  }
  return [
    { label: 'Ballon', qty: '1 ballon', icon: 'ball' },
    { label: 'Plots', qty: '8 – 12 cônes', icon: 'cones' },
  ];
}
