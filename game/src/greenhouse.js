// greenhouse.js — NEW in v8: the greenhouse. A glasshouse over the bottom
// row of beds (beds 9–12) where any crop grows in any season, and the soil
// never dries below 30. It costs real coins and needs level 3: depth that
// trades money for a longer growing year, not free income.

import { GREENHOUSE_COST, GREENHOUSE_MIN_LEVEL, GREENHOUSE_BEDS } from './config.js';
import { addLog } from './state.js';

export function buyGreenhouse(state) {
  if (state.greenhouse) return { ok: false, why: 'already own a greenhouse' };
  if (state.level < GREENHOUSE_MIN_LEVEL) {
    return { ok: false, why: `the greenhouse needs level ${GREENHOUSE_MIN_LEVEL}` };
  }
  if (state.coins < GREENHOUSE_COST) return { ok: false, why: `need ${GREENHOUSE_COST} coins` };
  state.coins -= GREENHOUSE_COST;
  state.greenhouse = true;
  addLog(state, `Built a greenhouse over beds ${GREENHOUSE_BEDS.map((i) => i + 1).join(', ')} — any crop grows there, any season.`);
  return { ok: true };
}

export function isGreenhouseBedIndex(index) {
  return GREENHOUSE_BEDS.includes(index);
}

export function greenhouseBeds() {
  return [...GREENHOUSE_BEDS];
}
