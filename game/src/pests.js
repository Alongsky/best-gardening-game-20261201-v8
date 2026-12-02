// pests.js — garden pests: bugs that eat growth overnight until clicked away.
// One clear job: pests only. Birds live in visitors.js.

import { addLog } from './state.js';
import { dailyRand } from './rng.js';

// Each planted bed has a small nightly chance of a bug. A bug eats 15 growth
// every night until the player squashes it (click the bed).
export function spawnPests(state) {
  let spawned = 0;
  state.beds.forEach((bed, i) => {
    if (!bed.crop || bed.pest) return;
    if (dailyRand(state.seed, state.day, `pest:${i}`) < 0.12) {
      bed.pest = true;
      spawned += 1;
    }
  });
  if (spawned > 0) addLog(state, `Pests! ${spawned} bed${spawned > 1 ? 's' : ''} got bugs — click them away.`);
  return spawned;
}

export function pestNightDamage(state) {
  let eaten = 0;
  state.beds.forEach((bed) => {
    if (bed.pest && bed.crop) {
      bed.growth = Math.max(0, bed.growth - 15);
      eaten += 1;
    }
  });
  return eaten;
}

export function squashPest(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.pest) return { ok: false, why: 'no pest here' };
  bed.pest = false;
  addLog(state, `Squashed the bug on bed ${bedIndex + 1}.`);
  return { ok: true };
}
