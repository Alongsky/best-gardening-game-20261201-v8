// beehive.js — the beehive: pollination, better breeding odds, and honey.
// One clear job: the hive only. Breeding odds live in breeding.js.

import { BEEHIVE_PRICE, HONEY_PRICE } from './config.js';
import { addLog } from './state.js';

export function buyHive(state) {
  if (state.beehive) return { ok: false, why: 'already own a beehive' };
  if (state.coins < BEEHIVE_PRICE) return { ok: false, why: `need ${BEEHIVE_PRICE} coins` };
  state.coins -= BEEHIVE_PRICE;
  state.beehive = true;
  state.hiveDays = 0;
  addLog(state, 'Bought a beehive — bees pollinate 3 beds a day and make honey.');
  return { ok: true };
}

// Each hive morning: 3 planted beds gain +8 growth, and every 3rd hive day
// the bees fill one honey jar (worth 15 coins at the market).
export function hiveTick(state) {
  if (!state.beehive) return 0;
  state.hiveDays += 1;
  const planted = state.beds.map((b, i) => (b.crop ? i : -1)).filter((i) => i >= 0);
  for (let k = 0; k < Math.min(3, planted.length); k++) {
    const pick = planted[(state.hiveDays * 3 + k) % planted.length];
    state.beds[pick].growth = Math.min(100, state.beds[pick].growth + 8);
  }
  if (state.hiveDays % 3 === 0) {
    state.honey += 1;
    addLog(state, `The bees filled a honey jar (${HONEY_PRICE} coins at the market).`);
    return 1;
  }
  return 0;
}
