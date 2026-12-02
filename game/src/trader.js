// trader.js — Mara the travelling trader: visits on days 5, 12, 19 and 26
// with three barter offers. Crops or honey in, things coins cannot buy out.
// One clear job: barter only. The flagship Moonmelon offer is guaranteed.

import { TRADER_DAYS, CROPS } from './config.js';
import { addLog, basketCount, basketTake } from './state.js';
import { dailyPick, dailyRand } from './rng.js';

export function traderVisits(day) {
  return TRADER_DAYS.includes(day);
}

const BARTER_POOL = [
  { give: { strawberry: 3 }, get: { kind: 'coins', amount: 45 } },
  { give: { pumpkin: 2 }, get: { kind: 'coins', amount: 50 } },
  { give: { corn: 3 }, get: { kind: 'fertiliser', amount: 2 } },
  { give: { honey: 1 }, get: { kind: 'coins', amount: 40 } },
  { give: { carrot: 4 }, get: { kind: 'seeds', crop: 'sunflower', amount: 3 } },
  { give: { lettuce: 4 }, get: { kind: 'seeds', crop: 'tomato', amount: 3 } },
  { give: { sunflower: 2 }, get: { kind: 'coins', amount: 35 } },
  { give: { blueberry: 2 }, get: { kind: 'fertiliser', amount: 2 } },
];

// The flagship: Moonmelon seed, the rare Winter-hardy crop no shop sells.
// Early visits ask for tomatoes, later ones for corn.
export function flagshipOffer(day) {
  if (day <= 12) return { give: { tomato: 3 }, get: { kind: 'seeds', crop: 'moonmelon', amount: 2 }, flagship: true };
  return { give: { corn: 3 }, get: { kind: 'seeds', crop: 'moonmelon', amount: 1 }, flagship: true };
}

export function rollTraderOffers(seed, day) {
  const offers = [flagshipOffer(day)];
  const seen = new Set();
  let tries = 0;
  while (offers.length < 3 && tries < 20) {
    tries += 1;
    const pick = BARTER_POOL[Math.floor(dailyRand(seed, day, `trader:${tries}`) * BARTER_POOL.length)];
    const key = JSON.stringify(pick);
    if (seen.has(key)) continue;
    seen.add(key);
    offers.push({ ...pick, flagship: false });
  }
  return offers;
}

export function describeOffer(offer) {
  const give = Object.entries(offer.give)
    .map(([item, n]) => (item === 'honey' ? `${n} Honey` : `${n} ${CROPS[item].name}`))
    .join(' + ');
  const get = offer.get;
  let getText;
  if (get.kind === 'coins') getText = `${get.amount} coins`;
  else if (get.kind === 'fertiliser') getText = `${get.amount} fertiliser`;
  else getText = `${get.amount} ${CROPS[get.crop].name} seed${get.amount > 1 ? 's' : ''}`;
  return `${give} → ${getText}`;
}

export function acceptOffer(state, offerIndex) {
  const offer = state.traderOffers[offerIndex];
  if (!offer) return { ok: false, why: 'no such offer' };
  if (state.traderTaken.includes(offerIndex)) return { ok: false, why: 'offer already taken' };
  for (const [crop, n] of Object.entries(offer.give)) {
    if (crop === 'honey') {
      if (state.honey < n) return { ok: false, why: `need ${n} honey` };
    } else if (basketCount(state, crop) < n) {
      return { ok: false, why: `need ${n} ${CROPS[crop].name} in the basket` };
    }
  }
  for (const [crop, n] of Object.entries(offer.give)) {
    if (crop === 'honey') state.honey -= n;
    else basketTake(state, crop, n);
  }
  const get = offer.get;
  if (get.kind === 'coins') {
    state.coins += get.amount;
    state.stats.earned += get.amount;
  } else if (get.kind === 'fertiliser') state.fertiliser += get.amount;
  else state.seeds[get.crop] = (state.seeds[get.crop] ?? 0) + get.amount;
  state.traderTaken.push(offerIndex);
  state.stats.traded += 1;
  addLog(state, `Traded with Mara: ${describeOffer(offer)}.`);
  return { ok: true };
}
