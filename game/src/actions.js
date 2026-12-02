// actions.js — what the player does: plant, water, harvest, buy, sell, cook,
// trade, and end the day. One clear job: verbs. Rules live in the modules
// each verb calls; the overnight pipeline lives here because it touches all of them.

import { CROPS, SEASON_DAYS, CANS } from './config.js';
import { addLog } from './state.js';
import { plantSeed, waterBed, harvestBed, growthPerDay } from './plants.js';
import { starsFor } from './quality.js';
import { recordHarvest } from './journal.js';
import { checkQuest, questForDay } from './quests.js';
import { weatherForDay } from './weather.js';
import { applyMoistureChange } from './soil.js';
import { spawnPests, pestNightDamage, squashPest } from './pests.js';
import { visitorRoll } from './visitors.js';
import { tryBreed } from './breeding.js';
import { hiveTick } from './beehive.js';
import { finishCooking } from './kitchen.js';
import { checkDayGoal } from './festival.js';
import { rollTraderOffers, traderVisits, acceptOffer } from './trader.js';
import { priceFor, honeyPrice } from './market.js';
import { preservePrice } from './kitchen.js';
import { addXp } from './progress.js';

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (!crop) return { ok: false, why: 'unknown crop' };
  if (!crop.shop) return { ok: false, why: `${crop.name} seeds are never sold — breed or barter for them` };
  if (state.level < crop.level) return { ok: false, why: `unlocks at level ${crop.level}` };
  if (state.coins < crop.seedPrice) return { ok: false, why: `need ${crop.seedPrice} coins` };
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  return { ok: true };
}

export function plant(state, bedIndex, cropId) {
  return plantSeed(state, bedIndex, cropId);
}

// Watering with the can reaches across the row: Tin 1 bed, Brass 3, Golden 5,
// always capped at the row's end. Each bed watered wears the can by one.
export function water(state, bedIndex) {
  const reach = CANS[state.can].reach;
  const rowStart = Math.floor(bedIndex / 4) * 4;
  const rowEnd = rowStart + 3;
  let watered = 0;
  let lastError = null;
  for (let i = bedIndex; i <= rowEnd && watered < reach; i++) {
    const r = waterBed(state, i);
    if (r.ok) watered += 1;
    else lastError = r.why;
  }
  if (watered === 0) return { ok: false, why: lastError ?? 'nothing to water' };
  return { ok: true, watered };
}

export function harvest(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return { ok: false, why: 'nothing planted here' };
  const stars = starsFor(state, bedIndex);
  const result = harvestBed(state, bedIndex, stars);
  if (!result.ok) return result;
  recordHarvest(state, result.crop, result.quality);
  addXp(state, 5 * result.count);
  checkQuest(state);
  return result;
}

export function squash(state, bedIndex) {
  return squashPest(state, bedIndex);
}

export function trade(state, offerIndex) {
  return acceptOffer(state, offerIndex);
}

// Sell everything: the basket at today's prices (quality multiplies), honey
// at 15, and preserves at the value locked in when they were cooked.
export function sellAll(state) {
  let total = 0;
  for (const [crop, slot] of Object.entries(state.basket)) {
    const { sell } = priceFor(state, crop);
    const mult = { normal: 1, gold: 2, perfect: 3 };
    for (const q of ['normal', 'gold', 'perfect']) total += slot[q] * sell * mult[q];
  }
  total += state.honey * honeyPrice();
  for (const [kind, n] of Object.entries(state.preserves)) {
    total += n * preservePrice(state, kind);
  }
  if (total === 0) return { ok: false, why: 'nothing to sell' };
  state.basket = {};
  state.honey = 0;
  state.preserves = { jam: 0, pickles: 0, pie: 0 };
  state.coins += total;
  state.stats.earned += total;
  addLog(state, `Sold everything for ${total} coins.`);
  return { ok: true, total };
}

// End the day: the festival/finale goal is judged, pests eat, pairs breed,
// then morning comes — weather, sprinkler, growth, hive, new pests, a
// visitor, cooking finishes, and a fresh quest (and Mara, on her days).
export function endDay(state) {
  if (state.over) return { ok: false, why: 'the season is over' };
  checkDayGoal(state);
  pestNightDamage(state);
  tryBreed(state);
  if (state.wateredToday) {
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
  } else {
    state.streak = 0;
  }
  state.day += 1;
  if (state.day > SEASON_DAYS) {
    state.over = true;
    addLog(state, `Season over! Harvested ${state.stats.harvested} crops, earned ${state.stats.earned} coins, reached level ${state.level}.`);
    return { ok: true, over: true };
  }
  const weather = weatherForDay(state.seed, state.day);
  state.beds.forEach((bed, i) => {
    bed.wateredToday = false;
    applyMoistureChange(state, i, weather.moisture);
    if (state.sprinkler && bed.crop) applyMoistureChange(state, i, 40);
    if (bed.crop) bed.growth = Math.min(100, bed.growth + growthPerDay(state, i, weather));
  });
  hiveTick(state);
  spawnPests(state);
  visitorRoll(state);
  finishCooking(state);
  state.quest = questForDay(state.seed, state.day);
  state.questDone = false;
  state.traderHere = traderVisits(state.day);
  state.traderOffers = state.traderHere ? rollTraderOffers(state.seed, state.day) : [];
  state.traderTaken = [];
  state.harvestedToday = 0;
  state.wateredToday = false;
  addLog(state, `Day ${state.day} — ${weather.label} ${weather.icon}.`);
  return { ok: true, over: false };
}

// A morning's starting state: quest, trader and forecast for day 1.
export function startMorning(state) {
  state.quest = questForDay(state.seed, state.day);
  state.traderHere = traderVisits(state.day);
  state.traderOffers = state.traderHere ? rollTraderOffers(state.seed, state.day) : [];
}
