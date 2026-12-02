// state.js — the shape of a Sunny Patch save and how a new game starts.
// One clear job: state creation only. Rules live in the other modules.

import { BED_COUNT } from './config.js';

export function emptyBed() {
  return {
    crop: null, // crop id or null when the bed is empty
    growth: 0, // 0..100, ripe at 100
    moisture: 60, // 0..100, a dry bed stalls
    fertility: 70, // 0..100, rich soil grows stars
    pest: false,
    fertilised: false, // fertiliser applied this planting
    composted: false, // compost applied this planting
    lastFamily: null, // family of the last crop harvested here (rotation)
    wateredToday: false,
  };
}

export function newGame(seed = 20261201) {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) beds.push(emptyBed());
  return {
    seed,
    day: 1,
    coins: 40,
    xp: 0,
    level: 1,
    beds,
    seeds: { tomato: 3, lettuce: 3, carrot: 2, strawberry: 2, sunflower: 2 },
    basket: {}, // crop id -> { normal, gold, perfect }
    honey: 0,
    preserves: { jam: 0, pickles: 0, pie: 0 },
    compost: 0,
    fertiliser: 0,
    can: 'tin',
    canDurability: 30,
    sprinkler: false,
    scarecrow: false,
    beehive: false,
    hiveDays: 0,
    greenhouse: false,
    decorations: { flowerBorder: false, pond: false, gnome: false, lantern: false },
    streak: 0,
    bestStreak: 0,
    wateredToday: false,
    harvestedToday: 0,
    quest: null,
    questDone: false,
    traderHere: false,
    traderOffers: [],
    traderTaken: [],
    cooking: [], // { kind, doneDay, value }
    journal: {}, // crop id -> { harvested, best: 'normal'|'gold'|'perfect' }
    milestones: { collector: false, hybridMaster: false, perfectGardener: false },
    festivalDone: false,
    finaleDone: false,
    stats: { harvested: 0, earned: 0, bred: 0, watered: 0, cooked: 0, traded: 0 },
    log: ['Welcome to Sunny Patch! Plant seeds, water them, harvest by day 28.'],
    over: false,
  };
}

export function addLog(state, message) {
  state.log.push(`Day ${state.day}: ${message}`);
  if (state.log.length > 40) state.log = state.log.slice(-40);
}

// Basket helpers: the harvest inventory the judge wants to see.
export function basketAdd(state, crop, quality, count = 1) {
  const slot = state.basket[crop] ?? { normal: 0, gold: 0, perfect: 0 };
  slot[quality] = (slot[quality] ?? 0) + count;
  state.basket[crop] = slot;
}

export function basketTake(state, crop, count) {
  // Take from the plainest stock first: Normal, then Gold, then Perfect.
  const slot = state.basket[crop];
  if (!slot) return 0;
  let left = count;
  for (const q of ['normal', 'gold', 'perfect']) {
    const take = Math.min(slot[q], left);
    slot[q] -= take;
    left -= take;
    if (left === 0) break;
  }
  if (slot.normal + slot.gold + slot.perfect === 0) delete state.basket[crop];
  return count - left;
}

export function basketCount(state, crop) {
  const slot = state.basket[crop];
  return slot ? slot.normal + slot.gold + slot.perfect : 0;
}
