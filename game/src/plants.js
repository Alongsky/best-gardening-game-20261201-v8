// plants.js — planting, watering, growing and harvesting.
// One clear job: the crop lifecycle. Prices live in market.js, stars in quality.js.

import { CROPS, GREENHOUSE_BEDS, SEASONS, seasonForDay } from './config.js';
import { addLog, basketAdd } from './state.js';
import { applyMoistureChange, clamp01, rotationDelta } from './soil.js';

export function stageFor(growth) {
  if (growth >= 100) return 4;
  if (growth >= 75) return 3;
  if (growth >= 50) return 2;
  if (growth >= 25) return 1;
  return 0;
}

export function isRipe(bed) {
  return bed.crop !== null && bed.growth >= 100;
}

// A crop grows in a season if the season is in its list — or if the bed sits
// inside the greenhouse, where any season is a growing season.
export function isInSeason(state, cropId, bedIndex) {
  if (state.greenhouse && GREENHOUSE_BEDS.includes(bedIndex)) return true;
  const season = seasonForDay(state.day).name;
  return CROPS[cropId].seasons.includes(season);
}

export function isGreenhouseBed(state, bedIndex) {
  return state.greenhouse && GREENHOUSE_BEDS.includes(bedIndex);
}

// Growth per day for one bed: base pace, faster in season, slower when dry
// or out of season, boosted by the flower border and compost.
export function growthPerDay(state, bedIndex, weather) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return 0;
  const crop = CROPS[bed.crop];
  if (bed.moisture <= 0) return 0; // a dry bed stalls completely
  let pace = 100 / crop.days;
  if (!isInSeason(state, bed.crop, bedIndex)) pace *= 0.35; // out of season crawls
  else pace *= 1.5; // in season thrives
  if (state.decorations.flowerBorder && bedIndex <= 3) pace *= 1.1;
  if (bed.composted) pace *= 1.5;
  if (weather) pace *= weather.growth;
  if (bed.pest) pace *= 0.5;
  return pace;
}

export function plantSeed(state, bedIndex, cropId) {
  const bed = state.beds[bedIndex];
  const crop = CROPS[cropId];
  if (!crop) return { ok: false, why: 'unknown crop' };
  if (bed.crop) return { ok: false, why: 'bed is already planted' };
  if (state.level < crop.level) return { ok: false, why: `unlocks at level ${crop.level}` };
  if ((state.seeds[cropId] ?? 0) < 1) return { ok: false, why: 'no seed in the pouch' };
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.growth = 0;
  bed.moisture = Math.max(bed.moisture, 40);
  bed.pest = false;
  bed.fertilised = false;
  bed.composted = false;
  bed.wateredToday = false;
  bed.fertility = clamp01(bed.fertility + rotationDelta(bed, crop.family));
  if (!isInSeason(state, cropId, bedIndex)) {
    addLog(state, `${crop.name} planted out of season — it will grow slowly.`);
  }
  return { ok: true };
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return { ok: false, why: 'nothing planted here' };
  if (state.canDurability <= 0) return { ok: false, why: 'the watering can is broken — repair it in the shop' };
  applyMoistureChange(state, bedIndex, 45);
  bed.wateredToday = true;
  state.wateredToday = true;
  state.canDurability -= 1;
  state.stats.watered += 1;
  return { ok: true };
}

// Harvest a ripe bed. Yield: 1, +1 in season, +1 when composted. Quality
// stars are computed by quality.js at harvest time.
export function harvestBed(state, bedIndex, stars) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return { ok: false, why: 'nothing planted here' };
  if (!isRipe(bed)) return { ok: false, why: 'not ripe yet' };
  const crop = CROPS[bed.crop];
  let yieldCount = 1;
  if (isInSeason(state, bed.crop, bedIndex)) yieldCount += 1;
  if (bed.composted) yieldCount += 1;
  const quality = stars >= 4 ? 'perfect' : stars >= 2 ? 'gold' : 'normal';
  basketAdd(state, bed.crop, quality, yieldCount);
  state.compost += 1; // every harvest leaves a stem for the compost bin
  state.stats.harvested += yieldCount;
  state.harvestedToday += yieldCount;
  const harvestedCrop = bed.crop;
  bed.lastFamily = crop.family;
  bed.crop = null;
  bed.growth = 0;
  bed.pest = false;
  bed.fertilised = false;
  bed.composted = false;
  bed.wateredToday = false;
  addLog(state, `Harvested ${yieldCount} ${crop.name} (${quality}). +1 compost.`);
  return { ok: true, crop: harvestedCrop, quality, count: yieldCount };
}
