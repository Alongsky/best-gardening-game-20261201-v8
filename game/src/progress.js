// progress.js — XP and levels. One clear job: levelling only.

import { LEVEL_XP, LEVEL_UP_COINS } from './config.js';
import { addLog } from './state.js';

export function xpForLevel(level) {
  return LEVEL_XP[level - 1] ?? 1000;
}

export function addXp(state, amount) {
  state.xp += amount;
  while (state.level < LEVEL_XP.length && state.xp >= xpForLevel(state.level + 1)) {
    state.level += 1;
    state.coins += LEVEL_UP_COINS;
    addLog(state, `Level ${state.level}! +${LEVEL_UP_COINS} coins. New seeds unlocked.`);
  }
}
