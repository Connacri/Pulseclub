import heroTrainingAction from '../assets/images/hero_training_action_1798728141835.jpg';
import heroCombatAction from '../assets/images/hero_combat_action_1798728157929.jpg';
import posterDuotoneBasket from '../assets/images/poster_duotone_basket_1798728142455.jpg';
import posterDuotonePadel from '../assets/images/poster_duotone_padel_1798728142352.jpg';
import posterDuotoneFitness from '../assets/images/poster_duotone_fitness_1798728161178.jpg';
import stadiumAnalyticsBg from '../assets/images/stadium_analytics_bg_1798728142220.jpg';

export const SPORTS_UI_ASSETS = {
  heroTrainingAction,
  heroCombatAction,
  posterDuotoneBasket,
  posterDuotonePadel,
  posterDuotoneFitness,
  stadiumAnalyticsBg,
} as const;

export function getTrainingHeroImage(discipline?: string | null): string {
  const d = (discipline || '').toLowerCase();
  if (d.includes('boxe') || d.includes('mma') || d.includes('martial') || d.includes('judo') || d.includes('karat')) {
    return heroCombatAction;
  }
  return heroTrainingAction;
}

export function getDuotonePosterImage(discipline?: string | null): string {
  const d = (discipline || '').toLowerCase();
  if (d.includes('padel') || d.includes('tennis') || d.includes('badminton')) {
    return posterDuotonePadel;
  }
  if (d.includes('basket') || d.includes('volley')) {
    return posterDuotoneBasket;
  }
  return posterDuotoneFitness;
}
