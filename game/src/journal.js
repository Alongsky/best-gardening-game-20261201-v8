// journal.js — NEW in v8: the garden journal. Every harvest is written down
// (crop, best quality, day), and finishing a collection pays once: the Seed
// Collector, the Hybrid Master and the Perfect Gardener. A reason to plant
// everything, not just the most profitable crop.

import { BASE_CROP_IDS, HYBRID_CROP_IDS, JOURNAL_MILESTONES } from './config.js';
import { addLog } from './state.js';
import { addXp } from './progress.js';

const QUALITY_RANK = { normal: 0, gold: 1, perfect: 2 };

export function recordHarvest(state, crop, quality) {
  const entry = state.journal[crop] ?? { harvested: 0, best: 'normal', firstDay: state.day };
  entry.harvested += 1;
  if (QUALITY_RANK[quality] > QUALITY_RANK[entry.best]) entry.best = quality;
  entry.lastDay = state.day;
  state.journal[crop] = entry;
  checkMilestones(state);
}

export function journalProgress(state) {
  const baseDone = BASE_CROP_IDS.filter((c) => state.journal[c]?.harvested > 0).length;
  const hybridDone = HYBRID_CROP_IDS.filter((c) => state.journal[c]?.harvested > 0).length;
  const perfectCrops = Object.values(state.journal).filter((e) => e.best === 'perfect').length;
  return { baseDone, hybridDone, perfectCrops };
}

function payMilestone(state, key) {
  const m = JOURNAL_MILESTONES[key];
  state.milestones[key] = true;
  state.coins += m.coins;
  state.stats.earned += m.coins;
  addXp(state, m.xp);
  addLog(state, `Journal milestone: ${m.name}! +${m.coins} coins, +${m.xp} XP.`);
}

export function checkMilestones(state) {
  const p = journalProgress(state);
  if (!state.milestones.collector && p.baseDone >= BASE_CROP_IDS.length) payMilestone(state, 'collector');
  if (!state.milestones.hybridMaster && p.hybridDone >= HYBRID_CROP_IDS.length) payMilestone(state, 'hybridMaster');
  if (!state.milestones.perfectGardener && p.perfectCrops >= 5) payMilestone(state, 'perfectGardener');
}
