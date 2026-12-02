// input.js — mouse and keyboard. One clear job: turning clicks and keys into
// actions. It never decides game rules; it asks actions.js.

import { plant, water, harvest, squash, buySeed, sellAll, endDay, trade } from './actions.js';
import { buyCan, repairCan, buySprinkler, buyScarecrow } from './tools.js';
import { buyHive } from './beehive.js';
import { buyGreenhouse } from './greenhouse.js';
import { buyDecoration } from './decorations.js';
import { cookPreserve } from './kitchen.js';
import { makeFertiliser, useFertiliser, useCompost } from './compost.js';
import { CROPS } from './config.js';
import { renderGame } from './render.js';

// A bed click is smart: squash a pest, harvest a ripe crop, plant the
// selected seed in an empty bed, or water a planted one. The tool buttons
// override the smart choice.
function bedAction(state, ui, bedIndex) {
  const bed = state.beds[bedIndex];
  if (ui.tool === 'water') return water(state, bedIndex);
  if (ui.tool === 'harvest') return harvest(state, bedIndex);
  if (bed.pest) return squash(state, bedIndex);
  if (bed.crop && bed.growth >= 100) return harvest(state, bedIndex);
  if (!bed.crop && ui.selectedSeed) return plant(state, bedIndex, ui.selectedSeed);
  if (bed.crop) return water(state, bedIndex);
  return { ok: false, why: 'pick a seed first, then click an empty bed' };
}

function cookGroup(state, group) {
  // Two crops of the group from the basket, plainest first: the first two
  // crops (by basket order) that belong to the group.
  const have = Object.entries(state.basket)
    .filter(([crop]) => CROPS[crop].family === group)
    .flatMap(([crop, slot]) => Array(slot.normal + slot.gold + slot.perfect).fill(crop));
  if (have.length < 2) return { ok: false, why: 'need two crops of that group in the basket' };
  return cookPreserve(state, have[0], have[1]);
}

export function bindInput(state, ui) {
  const root = document.getElementById('app');
  root.addEventListener('click', (event) => {
    const el = event.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    let result = null;
    if (act === 'bed') {
      ui.selectedBed = Number(el.dataset.bed);
      result = bedAction(state, ui, ui.selectedBed);
    } else if (act === 'seed') {
      ui.selectedSeed = el.dataset.seed;
      ui.tool = 'plant';
    } else if (act === 'tool') {
      ui.tool = el.dataset.tool;
    } else if (act === 'buy-seed') result = buySeed(state, el.dataset.seed);
    else if (act === 'buy-can') result = buyCan(state, el.dataset.can);
    else if (act === 'repair-can') result = repairCan(state);
    else if (act === 'buy-sprinkler') result = buySprinkler(state);
    else if (act === 'buy-scarecrow') result = buyScarecrow(state);
    else if (act === 'buy-hive') result = buyHive(state);
    else if (act === 'buy-greenhouse') result = buyGreenhouse(state);
    else if (act === 'buy-decor') result = buyDecoration(state, el.dataset.decor);
    else if (act === 'sell-all') result = sellAll(state);
    else if (act === 'end-day') result = endDay(state);
    else if (act === 'trade') result = trade(state, Number(el.dataset.offer));
    else if (act === 'cook') result = cookGroup(state, el.dataset.group);
    else if (act === 'make-fertiliser') result = makeFertiliser(state);
    else if (act === 'use-fertiliser') result = useFertiliser(state, Number(el.dataset.bed));
    else if (act === 'use-compost') result = useCompost(state, Number(el.dataset.bed));
    if (result && !result.ok) {
      const note = document.getElementById('notice');
      if (note) note.textContent = result.why;
    }
    renderGame(state, ui);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      endDay(state);
      renderGame(state, ui);
    } else if (event.key.toLowerCase() === 'w') {
      ui.tool = 'water';
      renderGame(state, ui);
    } else if (event.key.toLowerCase() === 'h') {
      ui.tool = 'harvest';
      renderGame(state, ui);
    }
  });
}
