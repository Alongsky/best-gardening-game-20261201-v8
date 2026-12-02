// quality.js — crop quality stars: what makes a harvest Normal, Gold or Perfect.
// One clear job: stars only. A star is earned, never bought, except the lantern's.

import { isRichSoil } from './soil.js';
import { isInSeason } from './plants.js';

// Stars (0..5): rich soil, a 3+ day watering streak, fertiliser on this bed,
// the lantern shining on this column, and growing in season.
export function starsFor(state, bedIndex) {
  const bed = state.beds[bedIndex];
  let stars = 0;
  if (isRichSoil(bed)) stars += 1;
  if (state.streak >= 3) stars += 1;
  if (bed.fertilised) stars += 1;
  if (state.decorations.lantern && [0, 4, 8].includes(bedIndex)) stars += 1;
  if (bed.crop && isInSeason(state, bed.crop, bedIndex)) stars += 1;
  return stars;
}

export function qualityFor(stars) {
  if (stars >= 4) return 'perfect';
  if (stars >= 2) return 'gold';
  return 'normal';
}

export function qualityLabel(quality) {
  return quality === 'perfect' ? 'Perfect ★★' : quality === 'gold' ? 'Gold ★' : 'Normal';
}
