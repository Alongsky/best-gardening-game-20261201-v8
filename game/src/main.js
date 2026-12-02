// main.js — boot: a fresh game, or one screenshot scene (?scene=cover|plant|
// harvest|autumn), rendered once and playable with mouse and keyboard.
// One clear job: starting the game.

import { newGame } from './state.js';
import { startMorning } from './actions.js';
import { renderGame } from './render.js';
import { bindInput } from './input.js';
import { buildScene } from './scenes.js';

const params = new URLSearchParams(window.location.search);
const scene = params.get('scene');
const seed = Number(params.get('seed') ?? 20261201);

const state = scene ? buildScene(scene) : newGame(seed);
if (!scene) startMorning(state);

const ui = {
  selectedBed: scene === 'cover' ? 3 : scene === 'autumn' ? 2 : 0,
  selectedSeed: scene === 'plant' ? 'tomato' : scene === 'cover' ? 'tomato' : 'tomato',
  tool: scene === 'cover' || scene === 'autumn' ? 'water' : 'plant',
};

renderGame(state, ui);
bindInput(state, ui);

// For debugging in the browser console: window.SunnyPatch.state.
window.SunnyPatch = { state, ui };
