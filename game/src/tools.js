// tools.js — watering cans, the sprinkler and the scarecrow, plus the v8
// durability system: every bed watered wears the can by one. A can at zero
// is broken until repaired. Upgrading buys a tougher can, fresh and full.

import { CANS, CAN_ORDER, SPRINKLER_PRICE, SCARECROW_PRICE } from './config.js';
import { addLog } from './state.js';

export function canSpec(state) {
  return CANS[state.can];
}

export function canMaxDurability(state) {
  return CANS[state.can].durability;
}

export function isCanBroken(state) {
  return state.canDurability <= 0;
}

export function buyCan(state, canId) {
  const spec = CANS[canId];
  if (!spec) return { ok: false, why: 'unknown can' };
  if (CAN_ORDER.indexOf(canId) <= CAN_ORDER.indexOf(state.can)) {
    return { ok: false, why: 'already own this can or a better one' };
  }
  if (state.coins < spec.price) return { ok: false, why: `need ${spec.price} coins` };
  state.coins -= spec.price;
  state.can = canId;
  state.canDurability = spec.durability;
  addLog(state, `Bought the ${spec.name} — waters ${spec.reach} beds, ${spec.durability} uses.`);
  return { ok: true };
}

// Repair restores the can to full durability. Cost grows with the can.
export function repairCan(state) {
  const spec = CANS[state.can];
  if (state.canDurability >= spec.durability) return { ok: false, why: 'the can is already in perfect shape' };
  if (state.coins < spec.repair) return { ok: false, why: `repair costs ${spec.repair} coins` };
  state.coins -= spec.repair;
  state.canDurability = spec.durability;
  addLog(state, `Repaired the ${spec.name} to full (${spec.durability} uses).`);
  return { ok: true };
}

export function buySprinkler(state) {
  if (state.sprinkler) return { ok: false, why: 'already own a sprinkler' };
  if (state.coins < SPRINKLER_PRICE) return { ok: false, why: `need ${SPRINKLER_PRICE} coins` };
  state.coins -= SPRINKLER_PRICE;
  state.sprinkler = true;
  addLog(state, 'Bought a sprinkler — it waters every bed each morning.');
  return { ok: true };
}

export function buyScarecrow(state) {
  if (state.scarecrow) return { ok: false, why: 'already own a scarecrow' };
  if (state.coins < SCARECROW_PRICE) return { ok: false, why: `need ${SCARECROW_PRICE} coins` };
  state.coins -= SCARECROW_PRICE;
  state.scarecrow = true;
  addLog(state, 'Bought a scarecrow — birds will not steal from this garden.');
  return { ok: true };
}
