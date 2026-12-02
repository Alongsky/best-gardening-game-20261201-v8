// render.js — draws the whole game into the page. One clear job: DOM only.
// Game rules never live here; it reads state and the small modules' answers.

import { CROPS, DECORATIONS, SEASON_DAYS, seasonForDay, STAGES, CANS, PRESERVE_RECIPES, JOURNAL_MILESTONES, BASE_CROP_IDS, HYBRID_CROP_IDS } from './config.js';
import { weatherForDay } from './weather.js';
import { favouriteCrop, priceFor, honeyPrice } from './market.js';
import { forecastFor, hintFor } from './forecast.js';
import { goalForDay } from './festival.js';
import { describeOffer } from './trader.js';
import { journalProgress } from './journal.js';
import { preservePrice } from './kitchen.js';
import { starsFor, qualityLabel } from './quality.js';
import { stageFor, isGreenhouseBed } from './plants.js';
import { decorationsForBed } from './decorations.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function stageIcon(bed) {
  if (!bed.crop) return '·';
  const stage = stageFor(bed.growth);
  if (stage === 4) return CROPS[bed.crop].icon;
  if (stage === 3) return '🌼';
  if (stage === 2) return CROPS[bed.crop].icon;
  if (stage === 1) return '🌿';
  return '🌱';
}

function bedHtml(state, ui, i) {
  const bed = state.beds[i];
  const selected = ui.selectedBed === i ? ' selected' : '';
  const ripe = bed.crop && bed.growth >= 100;
  const gh = isGreenhouseBed(state, i) ? ' greenhouse' : '';
  const stage = bed.crop ? STAGES[stageFor(bed.growth)] : null;
  const badges = [];
  if (bed.pest) badges.push('<span class="badge pest">PEST!</span>');
  if (ripe) badges.push('<span class="badge ready">READY!</span>');
  if (isGreenhouseBed(state, i)) badges.push('<span class="badge glass">🏠 greenhouse</span>');
  const decos = decorationsForBed(state, i)
    .map((k) => `<span title="${esc(DECORATIONS[k].name)}">${DECORATIONS[k].icon}</span>`)
    .join('');
  const canHere = ui.selectedBed === i && ui.tool === 'water'
    ? `<div class="bed-can">${CANS[state.can].icon}</div>` : '';
  const minis = [];
  if (bed.crop && state.fertiliser > 0 && !bed.fertilised) minis.push('<button data-act="use-fertiliser" data-bed="' + i + '">🌿 Fertilise</button>');
  if (bed.crop && state.compost > 0 && !bed.composted) minis.push('<button data-act="use-compost" data-bed="' + i + '">🍂 Compost</button>');
  const miniRow = minis.length ? `<div class="bed-mini">${minis.join('')}</div>` : '';
  const plantSize = bed.crop ? 18 + stageFor(bed.growth) * 4 : 20;
  const qualityText = !bed.crop ? '—' : ripe
    ? `${qualityLabel(starsFor(state, i) >= 4 ? 'perfect' : starsFor(state, i) >= 2 ? 'gold' : 'normal')}`
    : `★${starsFor(state, i)}`;
  return `<div class="bed${selected}${ripe ? ' ripe' : ''}${gh}" data-act="bed" data-bed="${i}">
    <div class="bed-badges">${badges.join('')}</div>
    <div class="bed-plant" style="font-size:${plantSize}px">${stageIcon(bed)}</div>
    <div class="bed-name">${bed.crop ? `${esc(CROPS[bed.crop].name)} · ${stage.label}` : 'Empty bed'}</div>
    <div class="bar growth" title="Growth"><i style="width:${Math.round(bed.growth)}%"></i></div>
    <div class="bar water" title="Moisture"><i style="width:${Math.round(bed.moisture)}%"></i></div>
    <div class="bed-meta">💧${Math.round(bed.moisture)} · ${qualityText} ${decos}</div>
    ${miniRow}
    ${canHere}
  </div>`;
}

function calendarHtml(state) {
  const cells = [];
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const w = weatherForDay(state.seed, d);
    const marks = [];
    if (d === 14) marks.push('🎉');
    if (d === 28) marks.push('🏆');
    if (d === state.day) marks.push('📍');
    cells.push(`<div class="cal-day${d === state.day ? ' today' : ''}" title="Day ${d} · ${w.label}"><b>${d}</b><span>${w.icon}</span><i>${marks.join('')}</i></div>`);
  }
  return `<h3>📅 Season calendar — ${seasonForDay(state.day).name}</h3><div class="calendar">${cells.join('')}</div>`;
}

function seedsHtml(state, ui) {
  const rows = Object.entries(CROPS).map(([id, crop]) => {
    const n = state.seeds[id] ?? 0;
    const locked = state.level < crop.level;
    const bred = ['sunberry', 'pumpcorn', 'sunroot'].includes(id);
    const sel = ui.selectedSeed === id ? ' selected' : '';
    const label = locked ? `🔒 Lv${crop.level}` : n > 0 ? `×${n}` : '×0';
    return `<div class="seed${sel}${locked ? ' locked' : ''}" data-act="seed" data-seed="${id}">${crop.icon} ${esc(crop.name)} <b>${label}</b>${bred && n > 0 ? ' <span class="bred">✿ bred</span>' : ''}</div>`;
  });
  return `<h3>🌰 Seed pouch</h3><div class="seeds">${rows.join('')}</div>
  <p class="hint">Click a seed, then an empty bed, to plant. Hybrids are bred, never sold.</p>`;
}

function basketHtml(state) {
  const rows = Object.entries(state.basket).map(([crop, slot]) => {
    const { sell } = priceFor(state, crop);
    const parts = [];
    if (slot.normal) parts.push(`${slot.normal} Normal`);
    if (slot.gold) parts.push(`${slot.gold} Gold`);
    if (slot.perfect) parts.push(`${slot.perfect} Perfect`);
    return `<div class="basket-row">${CROPS[crop].icon} ${esc(CROPS[crop].name)}: ${parts.join(' · ')} <span class="price">@ ${sell}🪙</span></div>`;
  });
  if (state.honey > 0) rows.push(`<div class="basket-row">🍯 Honey ×${state.honey} <span class="price">@ ${honeyPrice()}🪙</span></div>`);
  for (const [kind, n] of Object.entries(state.preserves)) {
    if (n > 0) rows.push(`<div class="basket-row">${PRESERVE_RECIPES[kind].icon} ${PRESERVE_RECIPES[kind].name} ×${n} <span class="price">@ ${preservePrice(state, kind)}🪙</span></div>`);
  }
  return `<h3>🧺 Harvest basket</h3>${rows.length ? rows.join('') : '<p class="hint">Nothing harvested yet.</p>'}
  <button data-act="sell-all">Sell all</button>`;
}

function marketHtml(state) {
  const fav = favouriteCrop(state.seed, state.day);
  const rows = BASE_CROP_IDS.map((id) => {
    const { base, sell, favourite } = priceFor(state, id);
    return `<div class="market-row">${CROPS[id].icon} ${esc(CROPS[id].name)}: ${sell}🪙${favourite ? ' <b class="fav">★ favourite 2×</b>' : ` <span class="dim">(base ${base})</span>`}</div>`;
  });
  return `<h3>🏪 Market — favourite: ${CROPS[fav].icon} ${esc(CROPS[fav].name)} pays double</h3>${rows.join('')}`;
}

function shopHtml(state) {
  const seedBtns = Object.entries(CROPS)
    .filter(([, c]) => c.shop)
    .map(([id, c]) => {
      const locked = state.level < c.level;
      return `<button data-act="buy-seed" data-seed="${id}" ${locked ? 'disabled' : ''}>${c.icon} ${esc(c.name)} seed — ${c.seedPrice}🪙${locked ? ` (Lv${c.level})` : ''}</button>`;
    })
    .join('');
  const canBtns = Object.entries(CANS).map(([id, c]) => {
    const owned = state.can === id;
    const better = ['tin', 'brass', 'golden'].indexOf(id) > ['tin', 'brass', 'golden'].indexOf(state.can);
    return `<button data-act="buy-can" data-can="${id}" ${owned || !better ? 'disabled' : ''}>${c.icon} ${c.name} — ${c.price}🪙 (waters ${c.reach}, ${c.durability} uses)</button>`;
  }).join('');
  const decorBtns = Object.entries(DECORATIONS).map(([key, d]) => (
    `<button data-act="buy-decor" data-decor="${key}" ${state.decorations[key] ? 'disabled' : ''}>${d.icon} ${d.name} — ${d.price}🪙${state.decorations[key] ? ' ✓ owned' : ''}<br><span class="dim">${d.blurb}</span></button>`
  )).join('');
  const can = CANS[state.can];
  return `<h3>🛒 Shop</h3>
  <div class="shop-sec"><b>Seeds</b>${seedBtns}</div>
  <div class="shop-sec"><b>Tools</b>
    <div class="tool-line">${can.icon} ${can.name} in hand — durability ${state.canDurability}/${can.durability} ${state.canDurability <= 0 ? '<b class="broken">BROKEN — repair it!</b>' : ''}</div>
    ${canBtns}
    <button data-act="repair-can" ${state.canDurability >= can.durability ? 'disabled' : ''}>🔧 Repair ${can.name} — ${can.repair}🪙</button>
    <button data-act="buy-sprinkler" ${state.sprinkler ? 'disabled' : ''}>💦 Sprinkler — 150🪙${state.sprinkler ? ' ✓ owned' : ''}</button>
    <button data-act="buy-scarecrow" ${state.scarecrow ? 'disabled' : ''}>🎃 Scarecrow — 40🪙${state.scarecrow ? ' ✓ owned' : ''}</button>
    <button data-act="buy-hive" ${state.beehive ? 'disabled' : ''}>🐝 Beehive — 80🪙${state.beehive ? ' ✓ owned' : ''}</button>
    <button data-act="buy-greenhouse" ${state.greenhouse ? 'disabled' : ''}>🏠 Greenhouse — 120🪙 (Lv3)${state.greenhouse ? ' ✓ owned — beds 9–12 grow any season' : ''}</button>
  </div>
  <div class="shop-sec"><b>Decorations</b>${decorBtns}</div>
  <div class="shop-sec"><b>Compost bin</b>
    <div class="tool-line">🍂 Compost: ${state.compost} · 🌿 Fertiliser: ${state.fertiliser}</div>
    <button data-act="make-fertiliser" ${state.compost < 3 ? 'disabled' : ''}>Turn 3 compost → 1 fertiliser</button>
  </div>`;
}

function traderHtml(state) {
  if (!state.traderHere) return '';
  const offers = state.traderOffers.map((offer, i) => {
    const taken = state.traderTaken.includes(i);
    return `<div class="offer${taken ? ' taken' : ''}">${offer.flagship ? '🌙 ' : ''}${esc(describeOffer(offer))}
      <button data-act="trade" data-offer="${i}" ${taken ? 'disabled' : ''}>${taken ? '✓ Taken' : 'TRADE'}</button></div>`;
  }).join('');
  return `<h3>🧕 Mara the trader is here!</h3><p class="hint">Barter, not coins — she leaves tomorrow. Moonmelon seed, the rare Winter-hardy crop, is hers alone.</p>${offers}`;
}

function kitchenHtml(state) {
  const cooking = state.cooking.map((job) => (
    `<div class="cook-row">${PRESERVE_RECIPES[job.kind].icon} ${PRESERVE_RECIPES[job.kind].name} — ready day ${job.doneDay} (${job.value}🪙)</div>`
  )).join('');
  const groups = ['berry', 'vegetable', 'grain'].map((group) => {
    const kind = Object.entries(PRESERVE_RECIPES).find(([, r]) => r.group === group)[0];
    const recipe = PRESERVE_RECIPES[kind];
    const have = Object.entries(state.basket)
      .filter(([crop]) => CROPS[crop].family === group)
      .reduce((n, [, slot]) => n + slot.normal + slot.gold + slot.perfect, 0);
    return `<button data-act="cook" data-group="${group}" ${have < 2 || state.cooking.length >= 2 ? 'disabled' : ''}>${recipe.icon} Cook ${recipe.name} (2 ${group} crops, ×1.5 value)</button>`;
  }).join('');
  return `<h3>🍳 Kitchen — preserves</h3>${cooking || '<p class="hint">Nothing cooking. Two slots, ready next morning.</p>'}${groups}`;
}

function journalHtml(state) {
  const p = journalProgress(state);
  const rows = [...BASE_CROP_IDS, ...HYBRID_CROP_IDS, 'moonmelon'].map((id) => {
    const e = state.journal[id];
    const best = e ? (e.best === 'perfect' ? '★★ Perfect' : e.best === 'gold' ? '★ Gold' : '☆ Normal') : '— not yet —';
    return `<div class="journal-row">${CROPS[id].icon} ${esc(CROPS[id].name)}: ${e ? `✓ ×${e.harvested}` : '·'} <span class="dim">${best}</span></div>`;
  }).join('');
  const miles = Object.entries(JOURNAL_MILESTONES).map(([key, m]) => {
    const done = state.milestones[key];
    const prog = key === 'collector' ? `${p.baseDone}/8` : key === 'hybridMaster' ? `${p.hybridDone}/3` : `${p.perfectCrops}/5`;
    return `<div class="mile ${done ? 'done' : ''}">${done ? '✓' : '○'} <b>${m.name}</b> — ${m.need} (${prog}) +${m.coins}🪙 +${m.xp} XP</div>`;
  }).join('');
  return `<h3>📖 Garden journal</h3>${rows}${miles}`;
}

function questHtml(state) {
  const q = state.quest;
  const goal = goalForDay(state.day);
  const questLine = q
    ? `<div class="quest">🧑‍🌾 Neighbour wants <b>${q.count} ${esc(CROPS[q.crop].name)}</b> — ${q.reward}🪙 ${q.done ? '✓ done' : ''}</div>`
    : '';
  const goalLine = goal
    ? `<div class="goal">🎯 ${goal.name} today: harvest ${goal.goal} crops — ${goal.reward.coins}🪙 + ${goal.reward.xp} XP</div>`
    : '';
  return `${questLine}${goalLine}`;
}

function topbarHtml(state, ui) {
  const weather = weatherForDay(state.seed, state.day);
  const can = CANS[state.can];
  const season = seasonForDay(state.day);
  return `<div class="top-left"><span class="title">🌻 Sunny Patch ${state.over ? '— season over' : ''}</span>
    <span>Day ${state.day}/28 · ${season.icon} ${season.name}</span>
    <span>${weather.icon} ${weather.label}</span></div>
  <div class="top-right">
    <span>🪙 <b>${state.coins}</b></span>
    <span>⭐ Lv ${state.level} (${state.xp} XP)</span>
    <span>🔥 ${state.streak}d streak</span>
    <span title="Watering can in hand">${can.icon} ${can.name} ${state.canDurability}/${can.durability}</span>
    <button data-act="end-day" ${state.over ? 'disabled' : ''}>🌙 End day →</button>
  </div>`;
}

export function renderGame(state, ui) {
  const root = document.getElementById('app');
  if (!root) return;
  const forecast = forecastFor(state.seed, state.day);
  const forecastLine = forecast.map((f) => `D${f.day} ${f.icon} ${f.label}`).join(' · ');
  const decorOwned = Object.entries(DECORATIONS)
    .filter(([k]) => state.decorations[k])
    .map(([, d]) => `${d.icon} ${d.name}`)
    .join(' · ');
  root.innerHTML = `
  <header class="topbar">${topbarHtml(state, ui)}</header>
  <div class="layout">
    <main class="garden-col">
      <div class="tool-row">
        <button data-act="tool" data-tool="plant" class="${ui.tool === 'plant' ? 'active' : ''}">🌱 Plant ${ui.selectedSeed ? CROPS[ui.selectedSeed].name : ''}</button>
        <button data-act="tool" data-tool="water" class="${ui.tool === 'water' ? 'active' : ''}">${CANS[state.can].icon} Water (${CANS[state.can].reach} bed${CANS[state.can].reach > 1 ? 's' : ''})</button>
        <button data-act="tool" data-tool="harvest" class="${ui.tool === 'harvest' ? 'active' : ''}">🧺 Harvest</button>
        <span class="hint">Click a bed: plant a seed, water it, harvest it when ripe, squash its bugs.</span>
      </div>
      <div class="decor-strip">${decorOwned ? `Decorations: ${decorOwned}` : 'No decorations yet — buy them in the shop.'}${state.greenhouse ? ' · 🏠 Greenhouse over beds 9–12' : ''}${state.beehive ? ' · 🐝 Beehive' : ''}${state.sprinkler ? ' · 💦 Sprinkler' : ''}${state.scarecrow ? ' · 🎃 Scarecrow' : ''}</div>
      <div class="beds">${state.beds.map((_, i) => bedHtml(state, ui, i)).join('')}</div>
      <div class="under-row">
        <section>${seedsHtml(state, ui)}</section>
        <section>${basketHtml(state)}</section>
      </div>
      <div class="log"><h3>📜 Garden log</h3>${state.log.slice(-5).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    </main>
    <aside class="side">
      <section>${calendarHtml(state)}</section>
      <section><h3>🔮 3-day forecast</h3><div>${forecastLine}</div><p class="hint">${esc(hintFor(state.seed, state.day))}</p></section>
      <section>${questHtml(state)}</section>
      <section>${marketHtml(state)}</section>
      <section>${shopHtml(state)}</section>
      ${state.traderHere ? `<section>${traderHtml(state)}</section>` : ''}
      <section>${kitchenHtml(state)}</section>
      <section>${journalHtml(state)}</section>
    </aside>
  </div>`;
}
