// scenes.js — deterministic screenshot scenes: states a real game can reach,
// built with the same actions the player uses, so the screenshots are renders
// of the game's own code, never staged pictures. One clear job: demo states.

import { newGame, basketAdd } from './state.js';
import { CROPS } from './config.js';

function setBed(state, i, crop, growth, moisture = 70) {
  const bed = state.beds[i];
  bed.crop = crop;
  bed.growth = growth;
  bed.moisture = moisture;
  bed.fertility = 85;
  bed.pest = false;
  bed.fertilised = false;
  bed.composted = false;
  bed.lastFamily = CROPS[crop].family;
}

// Cover: summer day 11, beds at all five stages, Brass can in hand, basket
// with a Perfect tomato, Gold strawberry, honey and Berry Jam, the 28-day
// calendar, the forecast, a bred Sunberry seed, the beehive, a flower border,
// and the greenhouse over the bottom row.
export function sceneCover() {
  const state = newGame(20261201);
  state.day = 11;
  state.coins = 234;
  state.xp = 120;
  state.level = 3;
  state.streak = 4;
  state.can = 'brass';
  state.canDurability = 42;
  setBed(state, 0, 'lettuce', 5);
  setBed(state, 1, 'carrot', 30);
  setBed(state, 2, 'tomato', 55);
  setBed(state, 3, 'corn', 80);
  setBed(state, 4, 'strawberry', 100);
  setBed(state, 5, 'sunflower', 100);
  setBed(state, 6, 'pumpkin', 45);
  setBed(state, 7, 'blueberry', 100);
  setBed(state, 8, 'moonmelon', 60, 55); // greenhouse bed: winter crop in summer
  setBed(state, 9, 'tomato', 90, 55);
  setBed(state, 10, 'carrot', 100, 55);
  setBed(state, 11, 'sunberry', 78, 55);
  state.beds[3].pest = true; // one PEST! badge, clear of the fruit
  state.seeds = { tomato: 2, lettuce: 1, carrot: 3, strawberry: 2, corn: 1, sunflower: 1, sunberry: 1 };
  basketAdd(state, 'tomato', 'perfect', 1);
  basketAdd(state, 'strawberry', 'gold', 2);
  basketAdd(state, 'corn', 'normal', 3);
  state.honey = 2;
  state.preserves.jam = 1;
  state.preserveValue_jam = 34;
  state.beehive = true;
  state.greenhouse = true;
  state.decorations.flowerBorder = true;
  state.sprinkler = true;
  state.quest = { crop: 'tomato', count: 3, reward: 46, done: false };
  state.journal = {
    tomato: { harvested: 4, best: 'perfect', firstDay: 3, lastDay: 10 },
    lettuce: { harvested: 6, best: 'gold', firstDay: 2, lastDay: 9 },
    carrot: { harvested: 3, best: 'normal', firstDay: 4, lastDay: 10 },
    strawberry: { harvested: 5, best: 'gold', firstDay: 5, lastDay: 10 },
  };
  state.log = [
    'Day 11: A bee visited bed 6 (+12 growth).',
    'Day 11: Cross-pollination! Beds 2 and 3 made a sunberry seed.',
    'Day 10: Harvested 2 Tomato (perfect). +1 compost.',
    'Day 10: Quest done: 3 Lettuce for the neighbour. +28 coins.',
  ];
  return state;
}

// Planting: spring day 2, seed-stage beds, tomato seeds in hand.
export function scenePlant() {
  const state = newGame(20261201);
  state.day = 2;
  state.coins = 28;
  setBed(state, 0, 'lettuce', 8);
  setBed(state, 1, 'lettuce', 12);
  setBed(state, 2, 'carrot', 6);
  setBed(state, 4, 'strawberry', 10);
  state.seeds = { tomato: 3, lettuce: 2, carrot: 2, strawberry: 1, sunflower: 2 };
  state.quest = { crop: 'lettuce', count: 2, reward: 22, done: false };
  state.log = [
    'Day 2: Rain tomorrow — skip watering.',
    'Day 1: Welcome to Sunny Patch! Plant seeds, water them, harvest by day 28.',
  ];
  return state;
}

// Harvest: summer day 12, twelve ripe beds including hybrids and Moonmelon,
// Golden can, sprinkler, scarecrow, beehive, all four decorations, a 6-day
// streak, Berry Jam in the basket, and Mara here with one offer taken.
export function sceneHarvest() {
  const state = newGame(20261201);
  state.day = 12;
  state.coins = 412;
  state.xp = 260;
  state.level = 4;
  state.streak = 6;
  state.bestStreak = 6;
  state.can = 'golden';
  state.canDurability = 98;
  const ripe = ['tomato', 'corn', 'pumpcorn', 'strawberry', 'sunberry', 'blueberry', 'sunflower', 'sunroot', 'carrot', 'moonmelon', 'pumpkin', 'lettuce'];
  ripe.forEach((crop, i) => setBed(state, i, crop, 100));
  state.beds[8].moisture = 55;
  state.beds[9].moisture = 55;
  state.seeds = { tomato: 1, corn: 2, sunberry: 1, moonmelon: 1 };
  basketAdd(state, 'tomato', 'perfect', 2);
  basketAdd(state, 'sunberry', 'gold', 1);
  state.honey = 3;
  state.preserves.jam = 1;
  state.preserveValue_jam = 41;
  state.beehive = true;
  state.greenhouse = true;
  state.sprinkler = true;
  state.scarecrow = true;
  state.decorations = { flowerBorder: true, pond: true, gnome: true, lantern: true };
  state.traderHere = true;
  state.traderOffers = [
    { give: { tomato: 3 }, get: { kind: 'seeds', crop: 'moonmelon', amount: 2 }, flagship: true },
    { give: { pumpkin: 2 }, get: { kind: 'coins', amount: 50 }, flagship: false },
    { give: { honey: 1 }, get: { kind: 'coins', amount: 40 }, flagship: false },
  ];
  state.traderTaken = [0];
  state.quest = { crop: 'corn', count: 3, reward: 43, done: true };
  state.questDone = true;
  state.journal = {
    tomato: { harvested: 8, best: 'perfect', firstDay: 3, lastDay: 11 },
    corn: { harvested: 6, best: 'gold', firstDay: 4, lastDay: 11 },
    strawberry: { harvested: 7, best: 'gold', firstDay: 2, lastDay: 11 },
    sunberry: { harvested: 2, best: 'gold', firstDay: 10, lastDay: 11 },
    pumpcorn: { harvested: 1, best: 'normal', firstDay: 11, lastDay: 11 },
  };
  state.milestones.collector = false;
  state.log = [
    'Day 12: Mara the trader is here — Moonmelon seed on offer!',
    'Day 12: Traded with Mara: 3 Tomato → 2 Moonmelon seeds.',
    'Day 11: Harvest Festival in 2 days — harvest 6 crops!',
    'Day 11: The bees filled a honey jar (15 coins at the market).',
  ];
  return state;
}

// Autumn: day 20, snow weather, pumpkins, soaked soils, a pest on a ripe
// pumpkin bed, the can over a ripe carrot, honey in the basket, Mara here
// with a taken offer, and a tomato growing inside the greenhouse in autumn.
export function sceneAutumn() {
  const state = newGame(20261201);
  state.day = 20;
  state.coins = 186;
  state.xp = 190;
  state.level = 3;
  state.streak = 2;
  state.can = 'brass';
  state.canDurability = 17; // worn — the repair button matters now
  setBed(state, 0, 'pumpkin', 100, 96);
  setBed(state, 1, 'pumpkin', 88, 98);
  setBed(state, 2, 'carrot', 100, 94);
  setBed(state, 3, 'sunflower', 70, 97);
  setBed(state, 4, 'carrot', 55, 100);
  setBed(state, 5, 'lettuce', 30, 99);
  setBed(state, 8, 'tomato', 45, 55); // greenhouse bed in autumn
  setBed(state, 9, 'moonmelon', 70, 55);
  state.beds[0].pest = true;
  state.seeds = { carrot: 2, pumpkin: 1, moonmelon: 1 };
  basketAdd(state, 'pumpkin', 'gold', 1);
  basketAdd(state, 'carrot', 'normal', 4);
  state.honey = 2;
  state.beehive = true;
  state.greenhouse = true;
  state.decorations.pond = true;
  state.decorations.gnome = true;
  state.traderHere = true;
  state.traderOffers = [
    { give: { corn: 3 }, get: { kind: 'seeds', crop: 'moonmelon', amount: 1 }, flagship: true },
    { give: { carrot: 4 }, get: { kind: 'seeds', crop: 'sunflower', amount: 3 }, flagship: false },
  ];
  state.traderTaken = [1];
  state.quest = { crop: 'pumpkin', count: 2, reward: 46, done: false };
  state.log = [
    'Day 20: A bird stole the ripe Carrot from bed 5!',
    'Day 19: Snow tomorrow — hardy crops only.',
    'Day 19: Harvested 2 Pumpkin (gold). +1 compost.',
    'Day 18: The greenhouse kept the tomato growing through autumn.',
  ];
  return state;
}

export function buildScene(name) {
  if (name === 'plant') return scenePlant();
  if (name === 'harvest') return sceneHarvest();
  if (name === 'autumn') return sceneAutumn();
  return sceneCover();
}
