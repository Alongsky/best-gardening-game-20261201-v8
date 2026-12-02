// breeding.js — seed breeding: two budding neighbours cross overnight into a
// hybrid seed. One clear job: cross-pollination only. Hybrids are bred, never sold.

import { addLog } from './state.js';
import { dailyRand } from './rng.js';

// Adjacent budding pairs (same row, neighbours) and the hybrid they make.
// Sunberry: strawberry + blueberry. Pumpcorn: pumpkin + corn.
// Sunroot: sunflower + carrot.
export const BREED_RECIPES = [
  { a: 'strawberry', b: 'blueberry', hybrid: 'sunberry' },
  { a: 'pumpkin', b: 'corn', hybrid: 'pumpcorn' },
  { a: 'sunflower', b: 'carrot', hybrid: 'sunroot' },
];

function recipeFor(a, b) {
  return BREED_RECIPES.find(
    (r) => (r.a === a && r.b === b) || (r.a === b && r.b === a),
  );
}

// Overnight: every adjacent pair of budding beds (stages 3, growth 75..99)
// has a 25% chance to cross (50% with a beehive). One hybrid seed per pair.
export function tryBreed(state) {
  let bred = 0;
  const pairs = [
    [0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [8, 9], [9, 10], [10, 11],
  ];
  for (const [i, j] of pairs) {
    const bi = state.beds[i];
    const bj = state.beds[j];
    if (!bi.crop || !bj.crop) continue;
    if (bi.growth < 75 || bi.growth >= 100) continue;
    if (bj.growth < 75 || bj.growth >= 100) continue;
    const recipe = recipeFor(bi.crop, bj.crop);
    if (!recipe) continue;
    let chance = 0.25;
    if (state.beehive) chance += 0.25;
    if (dailyRand(state.seed, state.day, `breed:${i}:${j}`) < chance) {
      state.seeds[recipe.hybrid] = (state.seeds[recipe.hybrid] ?? 0) + 1;
      state.stats.bred += 1;
      bred += 1;
      addLog(state, `Cross-pollination! Beds ${i + 1} and ${j + 1} made a ${recipe.hybrid} seed.`);
    }
  }
  return bred;
}
