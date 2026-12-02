// compost.js — the compost bin: harvests leave stems, stems become fertiliser.
// One clear job: compost only. Three compost makes one fertiliser.

import { addLog } from './state.js';

export function makeFertiliser(state) {
  if (state.compost < 3) return { ok: false, why: 'need 3 compost' };
  state.compost -= 3;
  state.fertiliser += 1;
  addLog(state, 'Turned 3 compost into 1 fertiliser.');
  return { ok: true };
}

// Fertiliser on a planted bed: +1 quality star and +20 growth right away.
export function useFertiliser(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return { ok: false, why: 'nothing planted here' };
  if (bed.fertilised) return { ok: false, why: 'already fertilised' };
  if (state.fertiliser < 1) return { ok: false, why: 'no fertiliser — make some from compost' };
  state.fertiliser -= 1;
  bed.fertilised = true;
  bed.growth = Math.min(100, bed.growth + 20);
  addLog(state, `Fertilised bed ${bedIndex + 1} (+1 star, +20 growth).`);
  return { ok: true };
}

// Compost spread on a bed: 1.5x growth and +1 yield at harvest.
export function useCompost(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return { ok: false, why: 'nothing planted here' };
  if (bed.composted) return { ok: false, why: 'already composted' };
  if (state.compost < 1) return { ok: false, why: 'no compost — harvest something first' };
  state.compost -= 1;
  bed.composted = true;
  addLog(state, `Composted bed ${bedIndex + 1} (1.5x growth, +1 yield).`);
  return { ok: true };
}
