// market.js — the daily market: fluctuating prices, one favourite crop a day.
// One clear job: what a crop is worth today. Selling itself lives in actions.js.

import { CROPS, BASE_CROP_IDS, HONEY_PRICE } from './config.js';
import { dailyPick, dailyRand } from './rng.js';

export function favouriteCrop(seed, day) {
  return dailyPick(seed, day, 'favourite', BASE_CROP_IDS);
}

// Price multiplier for one day: 0.8..1.2, deterministic from the seed.
export function priceMult(seed, day, cropId) {
  return 0.8 + dailyRand(seed, day, `price:${cropId}`) * 0.4;
}

export function priceFor(state, cropId) {
  const crop = CROPS[cropId];
  const base = Math.round(crop.price * priceMult(state.seed, state.day, cropId));
  const fav = favouriteCrop(state.seed, state.day) === cropId;
  return { base, favourite: fav, sell: fav ? base * 2 : base };
}

export function honeyPrice() {
  return HONEY_PRICE;
}

export function preserveValue(state, kind, rawValue) {
  return Math.round(rawValue * 1.5);
}

// Value of everything in the basket + honey + preserves, at today's prices.
export function basketValue(state) {
  let total = 0;
  for (const [crop, slot] of Object.entries(state.basket)) {
    const { sell } = priceFor(state, crop);
    const mult = { normal: 1, gold: 2, perfect: 3 };
    for (const q of ['normal', 'gold', 'perfect']) total += slot[q] * sell * mult[q];
  }
  total += state.honey * HONEY_PRICE;
  return total;
}
