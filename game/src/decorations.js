// decorations.js — garden decorations: four buyable pieces, each changing how
// the beds around it play. Placement matters: every decoration names its beds.

import { DECORATIONS } from './config.js';
import { addLog } from './state.js';

export function buyDecoration(state, key) {
  const spec = DECORATIONS[key];
  if (!spec) return { ok: false, why: 'unknown decoration' };
  if (state.decorations[key]) return { ok: false, why: `already own the ${spec.name}` };
  if (state.coins < spec.price) return { ok: false, why: `need ${spec.price} coins` };
  state.coins -= spec.price;
  state.decorations[key] = true;
  addLog(state, `Bought the ${spec.name} — ${spec.blurb}.`);
  return { ok: true };
}

// The beds one decoration touches, 1-based for display.
export function bedsNearDecoration(key) {
  return DECORATIONS[key].beds.map((i) => i + 1);
}

// Which decorations touch one bed (for the bed tooltip).
export function decorationsForBed(state, bedIndex) {
  const out = [];
  for (const [key, spec] of Object.entries(DECORATIONS)) {
    if (state.decorations[key] && spec.beds.includes(bedIndex)) out.push(key);
  }
  return out;
}
