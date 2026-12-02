// visitors.js — garden visitors: a bee that helps, a ladybug that hunts
// pests, and a bird that steals ripe crops unless guarded.
// One clear job: visitors only.

import { CROPS } from './config.js';
import { addLog, basketAdd } from './state.js';
import { dailyRand } from './rng.js';

// One visitor roll each morning. A bird only steals when a ripe crop is
// unguarded: the scarecrow guards the whole garden, the gnome its own row.
export function birdGuarded(state, bedIndex) {
  if (state.scarecrow) return true;
  if (state.decorations.gnome && bedIndex >= 8) return true;
  return false;
}

export function visitorRoll(state) {
  const roll = dailyRand(state.seed, state.day, 'visitor');
  if (roll < 0.3) {
    // Bee: +12 growth on a random planted bed.
    const planted = state.beds.map((b, i) => (b.crop ? i : -1)).filter((i) => i >= 0);
    if (planted.length === 0) return 'none';
    const pick = planted[Math.floor(dailyRand(state.seed, state.day, 'bee') * planted.length)];
    state.beds[pick].growth = Math.min(100, state.beds[pick].growth + 12);
    addLog(state, `A bee visited bed ${pick + 1} (+12 growth).`);
    return 'bee';
  }
  if (roll < 0.5) {
    // Ladybug: eats one pest.
    const pested = state.beds.map((b, i) => (b.pest ? i : -1)).filter((i) => i >= 0);
    if (pested.length === 0) return 'none';
    const pick = pested[0];
    state.beds[pick].pest = false;
    addLog(state, `A ladybug ate the bug on bed ${pick + 1}.`);
    return 'ladybug';
  }
  if (roll < 0.65) {
    // Bird: steals one ripe crop from an unguarded bed.
    const ripe = state.beds.map((b, i) => (b.crop && b.growth >= 100 && !birdGuarded(state, i) ? i : -1)).filter((i) => i >= 0);
    if (ripe.length === 0) return 'none';
    const pick = ripe[Math.floor(dailyRand(state.seed, state.day, 'bird') * ripe.length)];
    const crop = CROPS[state.beds[pick].crop];
    state.beds[pick].crop = null;
    state.beds[pick].growth = 0;
    addLog(state, `A bird stole the ripe ${crop.name} from bed ${pick + 1}!`);
    return 'bird';
  }
  return 'none';
}
