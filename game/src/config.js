// config.js — every number that defines Sunny Patch: crops, seasons, shop, cans.
// One clear job: the game's static data. Nothing here reads the DOM or the clock.

export const GAME_NAME = 'Sunny Patch';
export const GAME_VERSION = 'v8';
export const SEASON_DAYS = 28;
export const BED_COUNT = 12;
export const GREENHOUSE_BEDS = [8, 9, 10, 11];
export const GREENHOUSE_COST = 120;
export const GREENHOUSE_MIN_LEVEL = 3;
export const GREENHOUSE_MOISTURE_FLOOR = 30;

export const SEASONS = [
  { name: 'Spring', from: 1, to: 7, icon: '🌸' },
  { name: 'Summer', from: 8, to: 14, icon: '☀️' },
  { name: 'Autumn', from: 15, to: 21, icon: '🍂' },
  { name: 'Winter', from: 22, to: 28, icon: '❄️' },
];

export function seasonForDay(day) {
  return SEASONS.find((s) => day >= s.from && day <= s.to) ?? SEASONS[0];
}

// Growth stages: 0 seed, 1 sprout, 2 growing, 3 budding, 4 ripe.
export const STAGES = [
  { name: 'seed', icon: '🌱', label: 'Seed' },
  { name: 'sprout', icon: '🌿', label: 'Sprout' },
  { name: 'growing', icon: '🥬', label: 'Growing' },
  { name: 'budding', icon: '🌼', label: 'Budding' },
  { name: 'ripe', icon: '🍅', label: 'Ripe' },
];

export const QUALITY = {
  normal: { name: 'Normal', mult: 1, star: '☆' },
  gold: { name: 'Gold', mult: 2, star: '★' },
  perfect: { name: 'Perfect', mult: 3, star: '★★' },
};

// Crops: id, name, icon per stage is derived, family, seasons it grows in,
// days to ripen (watered), base sell price, seed price, unlock level, shop sold.
export const CROPS = {
  tomato: { name: 'Tomato', icon: '🍅', family: 'vegetable', seasons: ['Summer'], days: 4, price: 12, seedPrice: 4, level: 1, shop: true },
  lettuce: { name: 'Lettuce', icon: '🥬', family: 'vegetable', seasons: ['Spring'], days: 2, price: 6, seedPrice: 2, level: 1, shop: true },
  carrot: { name: 'Carrot', icon: '🥕', family: 'vegetable', seasons: ['Spring', 'Autumn', 'Winter'], days: 3, price: 8, seedPrice: 3, level: 1, shop: true },
  pumpkin: { name: 'Pumpkin', icon: '🎃', family: 'vegetable', seasons: ['Autumn'], days: 5, price: 18, seedPrice: 6, level: 1, shop: true },
  strawberry: { name: 'Strawberry', icon: '🍓', family: 'berry', seasons: ['Spring', 'Summer'], days: 3, price: 10, seedPrice: 4, level: 1, shop: true },
  blueberry: { name: 'Blueberry', icon: '🫐', family: 'berry', seasons: ['Summer'], days: 4, price: 14, seedPrice: 5, level: 3, shop: true },
  corn: { name: 'Corn', icon: '🌽', family: 'grain', seasons: ['Summer'], days: 3, price: 11, seedPrice: 4, level: 2, shop: true },
  sunflower: { name: 'Sunflower', icon: '🌻', family: 'grain', seasons: ['Summer', 'Autumn'], days: 4, price: 13, seedPrice: 5, level: 1, shop: true },
  // Rare crop: never sold in the shop, only Mara the trader barters its seed.
  moonmelon: { name: 'Moonmelon', icon: '🍈', family: 'berry', seasons: ['Winter'], days: 6, price: 40, seedPrice: null, level: 1, shop: false },
  // Hybrids: bred only, never sold in any shop.
  sunberry: { name: 'Sunberry', icon: '🍒', family: 'berry', seasons: ['Spring', 'Summer', 'Autumn'], days: 4, price: 25, seedPrice: null, level: 1, shop: false },
  pumpcorn: { name: 'Pumpcorn', icon: '🌽', family: 'grain', seasons: ['Summer', 'Autumn'], days: 5, price: 28, seedPrice: null, level: 1, shop: false },
  sunroot: { name: 'Sunroot', icon: '🥕', family: 'vegetable', seasons: ['Spring', 'Autumn', 'Winter'], days: 4, price: 24, seedPrice: null, level: 1, shop: false },
};

export const BASE_CROP_IDS = ['tomato', 'lettuce', 'carrot', 'pumpkin', 'strawberry', 'blueberry', 'corn', 'sunflower'];
export const HYBRID_CROP_IDS = ['sunberry', 'pumpcorn', 'sunroot'];

export const CANS = {
  tin: { name: 'Tin Can', icon: '🚰', reach: 1, durability: 30, price: 0, repair: 10 },
  brass: { name: 'Brass Can', icon: '🚿', reach: 3, durability: 60, price: 60, repair: 20 },
  golden: { name: 'Golden Can', icon: '✨', reach: 5, durability: 120, price: 150, repair: 40 },
};
export const CAN_ORDER = ['tin', 'brass', 'golden'];
export const SPRINKLER_PRICE = 150;
export const SCARECROW_PRICE = 40;
export const BEEHIVE_PRICE = 80;
export const HONEY_PRICE = 15;

export const DECORATIONS = {
  flowerBorder: { name: 'Flower Border', icon: '🌷', price: 30, beds: [0, 1, 2, 3], blurb: '+10% growth to the top row' },
  pond: { name: 'Pond', icon: '💧', price: 50, beds: [4, 5, 6, 7], blurb: 'middle row never dries below 40' },
  gnome: { name: 'Garden Gnome', icon: '🧙', price: 45, beds: [8, 9, 10, 11], blurb: 'birds never steal from the bottom row' },
  lantern: { name: 'Lantern', icon: '🏮', price: 35, beds: [0, 4, 8], blurb: '+1 quality star in the left column' },
};

export const TRADER_DAYS = [5, 12, 19, 26];
export const FESTIVAL_DAY = 14;
export const FESTIVAL_GOAL = 6;
export const FESTIVAL_REWARD = { coins: 60, xp: 30 };
export const FINALE_DAY = 28;
export const FINALE_GOAL = 8;
export const FINALE_REWARD = { coins: 100, xp: 50 };

export const LEVEL_XP = [0, 100, 250, 450, 700, 1000];
export const LEVEL_UP_COINS = 20;

export const JOURNAL_MILESTONES = {
  collector: { name: 'Seed Collector', need: 'Harvest all 8 shop crops', coins: 50, xp: 25 },
  hybridMaster: { name: 'Hybrid Master', need: 'Harvest all 3 hybrids', coins: 80, xp: 40 },
  perfectGardener: { name: 'Perfect Gardener', need: 'A Perfect harvest of 5 crops', coins: 30, xp: 20 },
};

export const PRESERVE_RECIPES = {
  jam: { name: 'Berry Jam', icon: '🍓', group: 'berry', mult: 1.5 },
  pickles: { name: 'Pickles', icon: '🥒', group: 'vegetable', mult: 1.5 },
  pie: { name: 'Corn Pie', icon: '🥧', group: 'grain', mult: 1.5 },
};
