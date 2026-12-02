// festival.js — the two big days: the day-14 Harvest Festival and the
// day-28 Grand Harvest finale. One clear job: harvest-count goals.

import { FESTIVAL_DAY, FESTIVAL_GOAL, FESTIVAL_REWARD, FINALE_DAY, FINALE_GOAL, FINALE_REWARD } from './config.js';
import { addLog } from './state.js';
import { addXp } from './progress.js';

export function goalForDay(day) {
  if (day === FESTIVAL_DAY) return { name: 'Harvest Festival', goal: FESTIVAL_GOAL, reward: FESTIVAL_REWARD };
  if (day === FINALE_DAY) return { name: 'Grand Harvest', goal: FINALE_GOAL, reward: FINALE_REWARD };
  return null;
}

// Called when the day ends: a goal pays when the player harvested enough
// that day. Returns the reward paid, or null.
export function checkDayGoal(state) {
  const goal = goalForDay(state.day);
  if (!goal) return null;
  if (state.day === FESTIVAL_DAY && state.festivalDone) return null;
  if (state.day === FINALE_DAY && state.finaleDone) return null;
  if (state.harvestedToday >= goal.goal) {
    if (state.day === FESTIVAL_DAY) state.festivalDone = true;
    if (state.day === FINALE_DAY) state.finaleDone = true;
    state.coins += goal.reward.coins;
    state.stats.earned += goal.reward.coins;
    addXp(state, goal.reward.xp);
    addLog(state, `${goal.name} goal met (${state.harvestedToday} harvested)! +${goal.reward.coins} coins, +${goal.reward.xp} XP.`);
    return goal.reward;
  }
  addLog(state, `${goal.name}: harvested ${state.harvestedToday} of ${goal.goal} — goal missed.`);
  return null;
}
