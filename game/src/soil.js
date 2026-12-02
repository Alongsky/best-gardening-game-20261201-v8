// soil.js — moisture, fertility and crop rotation for one bed.
// One clear job: what the soil does. Growth itself lives in plants.js.

import { GREENHOUSE_BEDS, GREENHOUSE_MOISTURE_FLOOR } from './config.js';

export function clamp01(n) {
  return Math.max(0, Math.min(100, n));
}

// A bed's moisture floor: the pond holds neighbouring beds at 40, the
// greenhouse holds its own beds at 30. Floors never add water, they stop drying.
export function moistureFloor(state, bedIndex) {
  let floor = 0;
  if (state.greenhouse && GREENHOUSE_BEDS.includes(bedIndex)) {
    floor = Math.max(floor, GREENHOUSE_MOISTURE_FLOOR);
  }
  if (state.decorations.pond && bedIndex >= 4 && bedIndex <= 7) {
    floor = Math.max(floor, 40);
  }
  return floor;
}

export function applyMoistureChange(state, bedIndex, delta) {
  const bed = state.beds[bedIndex];
  bed.moisture = clamp01(bed.moisture + delta);
  const floor = moistureFloor(state, bedIndex);
  if (bed.moisture < floor) bed.moisture = floor;
}

// Planting the same family twice in a row drains the bed a star's worth of
// fertility; rotating to another family feeds it back. Returns the fertility
// change so the caller can log it.
export function rotationDelta(bed, family) {
  if (bed.lastFamily === null) return 0;
  if (bed.lastFamily === family) return -20;
  return 10;
}

export function isRichSoil(bed) {
  return bed.fertility >= 80;
}
