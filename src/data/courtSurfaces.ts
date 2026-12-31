import courtTennisGrass from '../assets/images/court_tennis_grass_1798726291477.jpg';
import courtPadelBlue from '../assets/images/court_padel_blue_1798726291927.jpg';
import courtFootballTurf from '../assets/images/court_football_turf_1798726292517.jpg';
import courtBasketballWood from '../assets/images/court_basketball_wood_1798726292840.jpg';
import courtSwimmingPool from '../assets/images/court_swimming_pool_1798726293640.jpg';
import courtBoxingRing from '../assets/images/court_boxing_ring_1798726294009.jpg';
import courtCrossfitTurf from '../assets/images/court_crossfit_turf_1798726308078.jpg';
import courtMusculationFloor from '../assets/images/court_musculation_floor_1798726308474.jpg';
import courtYogaStudio from '../assets/images/court_yoga_studio_1798726308676.jpg';
import courtMartialArtsDojo from '../assets/images/court_martial_arts_dojo_1798726308364.jpg';
import courtFitnessTrack from '../assets/images/court_fitness_track_1798726308135.jpg';
import courtDanceFloor from '../assets/images/court_dance_floor_1798726309323.jpg';
import { resolveSurfaceKey, type SurfaceKey } from '../utils/courtSurfaceLogic';

export interface DisciplineSurfaceTheme {
  key: SurfaceKey;
  label: string;
  image: string;
  /** Deep RGB triplet matching the turf/floor for the lower frosted drawer & vignettes */
  drawerBg: string;
  drawerBorder: string;
  pillBg: string;
  pillActiveBg: string;
  accentHex: string;
  periodLabel: string;
  periodPrefix: string;
}

export const DISCIPLINE_SURFACES: Record<SurfaceKey, DisciplineSurfaceTheme> = {
  tennis: {
    key: 'tennis',
    label: 'Gazon central',
    image: courtTennisGrass,
    drawerBg: 'rgba(20, 34, 15, 0.88)',
    drawerBorder: 'rgba(184, 219, 148, 0.16)',
    pillBg: 'rgba(255, 255, 255, 0.14)',
    pillActiveBg: 'rgba(255, 255, 255, 0.28)',
    accentHex: '#A3E635',
    periodLabel: 'Set',
    periodPrefix: 'S',
  },
  padel: {
    key: 'padel',
    label: 'Court panoramique bleu',
    image: courtPadelBlue,
    drawerBg: 'rgba(9, 25, 56, 0.88)',
    drawerBorder: 'rgba(147, 197, 253, 0.18)',
    pillBg: 'rgba(255, 255, 255, 0.14)',
    pillActiveBg: 'rgba(255, 255, 255, 0.28)',
    accentHex: '#60A5FA',
    periodLabel: 'Set',
    periodPrefix: 'S',
  },
  football: {
    key: 'football',
    label: 'Pelouse terrain',
    image: courtFootballTurf,
    drawerBg: 'rgba(14, 32, 18, 0.88)',
    drawerBorder: 'rgba(134, 239, 172, 0.16)',
    pillBg: 'rgba(255, 255, 255, 0.14)',
    pillActiveBg: 'rgba(255, 255, 255, 0.28)',
    accentHex: '#4ADE80',
    periodLabel: 'MT',
    periodPrefix: 'MT',
  },
  basketball: {
    key: 'basketball',
    label: 'Parquet érable',
    image: courtBasketballWood,
    drawerBg: 'rgba(42, 24, 11, 0.88)',
    drawerBorder: 'rgba(253, 186, 116, 0.2)',
    pillBg: 'rgba(255, 255, 255, 0.15)',
    pillActiveBg: 'rgba(255, 255, 255, 0.3)',
    accentHex: '#FB923C',
    periodLabel: 'QT',
    periodPrefix: 'Q',
  },
  swimming: {
    key: 'swimming',
    label: 'Bassin olympique',
    image: courtSwimmingPool,
    drawerBg: 'rgba(6, 36, 48, 0.88)',
    drawerBorder: 'rgba(103, 232, 249, 0.18)',
    pillBg: 'rgba(255, 255, 255, 0.14)',
    pillActiveBg: 'rgba(255, 255, 255, 0.28)',
    accentHex: '#38BDF8',
    periodLabel: 'Série',
    periodPrefix: 'S',
  },
  boxing: {
    key: 'boxing',
    label: 'Ring & octogone',
    image: courtBoxingRing,
    drawerBg: 'rgba(28, 14, 18, 0.9)',
    drawerBorder: 'rgba(252, 165, 165, 0.16)',
    pillBg: 'rgba(255, 255, 255, 0.13)',
    pillActiveBg: 'rgba(255, 255, 255, 0.27)',
    accentHex: '#FB7185',
    periodLabel: 'Round',
    periodPrefix: 'R',
  },
  crossfit: {
    key: 'crossfit',
    label: 'Piste CrossFit',
    image: courtCrossfitTurf,
    drawerBg: 'rgba(22, 24, 27, 0.9)',
    drawerBorder: 'rgba(253, 186, 116, 0.18)',
    pillBg: 'rgba(255, 255, 255, 0.13)',
    pillActiveBg: 'rgba(255, 255, 255, 0.27)',
    accentHex: '#F97316',
    periodLabel: 'WOD',
    periodPrefix: 'W',
  },
  musculation: {
    key: 'musculation',
    label: 'Plateforme force',
    image: courtMusculationFloor,
    drawerBg: 'rgba(26, 22, 18, 0.9)',
    drawerBorder: 'rgba(214, 211, 209, 0.18)',
    pillBg: 'rgba(255, 255, 255, 0.13)',
    pillActiveBg: 'rgba(255, 255, 255, 0.27)',
    accentHex: '#E5E7EB',
    periodLabel: 'Essai',
    periodPrefix: 'E',
  },
  yoga: {
    key: 'yoga',
    label: 'Studio zen bambou',
    image: courtYogaStudio,
    drawerBg: 'rgba(22, 33, 25, 0.88)',
    drawerBorder: 'rgba(167, 243, 208, 0.18)',
    pillBg: 'rgba(255, 255, 255, 0.14)',
    pillActiveBg: 'rgba(255, 255, 255, 0.28)',
    accentHex: '#86EFAC',
    periodLabel: 'Passage',
    periodPrefix: 'P',
  },
  martial_arts: {
    key: 'martial_arts',
    label: 'Tatami dojo',
    image: courtMartialArtsDojo,
    drawerBg: 'rgba(28, 33, 22, 0.9)',
    drawerBorder: 'rgba(217, 249, 157, 0.16)',
    pillBg: 'rgba(255, 255, 255, 0.14)',
    pillActiveBg: 'rgba(255, 255, 255, 0.28)',
    accentHex: '#BEF264',
    periodLabel: 'Manche',
    periodPrefix: 'M',
  },
  fitness: {
    key: 'fitness',
    label: 'Piste athlétique',
    image: courtFitnessTrack,
    drawerBg: 'rgba(42, 17, 20, 0.9)',
    drawerBorder: 'rgba(253, 164, 175, 0.18)',
    pillBg: 'rgba(255, 255, 255, 0.14)',
    pillActiveBg: 'rgba(255, 255, 255, 0.28)',
    accentHex: '#FCA5A5',
    periodLabel: 'Tour',
    periodPrefix: 'T',
  },
  dance: {
    key: 'dance',
    label: 'Parquet studio danse',
    image: courtDanceFloor,
    drawerBg: 'rgba(36, 22, 32, 0.9)',
    drawerBorder: 'rgba(216, 180, 254, 0.18)',
    pillBg: 'rgba(255, 255, 255, 0.14)',
    pillActiveBg: 'rgba(255, 255, 255, 0.28)',
    accentHex: '#C084FC',
    periodLabel: 'Passage',
    periodPrefix: 'P',
  },
};

export function getDisciplineSurface(discipline?: string | null): DisciplineSurfaceTheme {
  return DISCIPLINE_SURFACES[resolveSurfaceKey(discipline)];
}

export const ALL_SURFACE_KEYS = Object.keys(DISCIPLINE_SURFACES) as SurfaceKey[];
