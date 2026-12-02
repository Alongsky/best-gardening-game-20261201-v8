// quests.js — the daily neighbour quest: harvest N of one crop for coins.
// One clear job: quests only.

import { CROPS, BASE_CROP_IDS } from './config.js';
import { dailyPick } from './rng.js';
import { addLog } from './state.js';

export function questForDay(seed, day) {
  const crop = dailyPick(seed, day, 'quest-crop', BASE_CROP_IDS);
  const count = 2 + Math.floor((day % 3));
  const reward = count * CROPS[crop].price + 10;
  return { crop, count, reward, done: false };
}

// Check the quest against the basket at the moment of harvest: a quest
// completes when the basket holds enough of the crop (any quality).
export function checkQuest(state) {
  const q = state.quest;
  if (!q || q.done) return false;
  const slot = state.basket[q.crop];
  const held = slot ? slot.normal + slot.gold + slot.perfect : 0;
  if (held >= q.count) {
    q.done = true;
    state.questDone = true;
    state.coins += q.reward;
    state.stats.earned += q.reward;
    addLog(state, `Quest done: ${q.count} ${CROPS[q.crop].name} for the neighbour. +${q.reward} coins.`);
    return true;
  }
  return false;
}
