// kitchen.js — the kitchen: two harvested crops of one group cook overnight
// into a preserve worth more than the raw crops. Priced at cook time, so
// cooking on a favourite-price day pays best. Two cooking slots.

import { CROPS, PRESERVE_RECIPES } from './config.js';
import { addLog, basketCount, basketTake } from './state.js';
import { priceFor } from './market.js';

export function recipeForGroup(group) {
  return Object.entries(PRESERVE_RECIPES).find(([, r]) => r.group === group)?.[0] ?? null;
}

// Two crops of one group (any quality mix) go in; the preserve is worth the
// two crops' market value at cook time, times 1.5. Returns the preserve made.
export function cookPreserve(state, cropA, cropB) {
  if (state.cooking.length >= 2) return { ok: false, why: 'both cooking slots are full' };
  if (CROPS[cropA].family !== CROPS[cropB].family) {
    return { ok: false, why: 'a preserve needs two crops of one group' };
  }
  const need = {};
  need[cropA] = (need[cropA] ?? 0) + 1;
  need[cropB] = (need[cropB] ?? 0) + 1;
  for (const [crop, n] of Object.entries(need)) {
    if (basketCount(state, crop) < n) return { ok: false, why: `need ${n} ${CROPS[crop].name} in the basket` };
  }
  const group = CROPS[cropA].family;
  const kind = recipeForGroup(group);
  if (!kind) return { ok: false, why: 'no recipe for that group' };
  // Value is priced at cook time from the plainest stock, times the recipe mult.
  let raw = 0;
  for (const crop of [cropA, cropB]) raw += priceFor(state, crop).sell;
  const value = Math.round(raw * PRESERVE_RECIPES[kind].mult);
  for (const [crop, n] of Object.entries(need)) basketTake(state, crop, n);
  state.cooking.push({ kind, doneDay: state.day + 1, value });
  state.stats.cooked += 1;
  addLog(state, `Cooking ${PRESERVE_RECIPES[kind].name} — ready tomorrow morning, worth ${value} coins.`);
  return { ok: true, kind, value };
}

// Morning: preserves whose doneDay arrived move into the pantry.
export function finishCooking(state) {
  let finished = 0;
  const still = [];
  for (const job of state.cooking) {
    if (job.doneDay <= state.day) {
      state.preserves[job.kind] = (state.preserves[job.kind] ?? 0) + 1;
      state[`preserveValue_${job.kind}`] = job.value;
      finished += 1;
      addLog(state, `${PRESERVE_RECIPES[job.kind].name} is ready (${job.value} coins).`);
    } else still.push(job);
  }
  state.cooking = still;
  return finished;
}

// A preserve's sell price: the value locked in at cook time.
export function preservePrice(state, kind) {
  return state[`preserveValue_${kind}`] ?? 20;
}
