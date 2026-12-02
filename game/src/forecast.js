// forecast.js — the 3-day weather forecast and the planning hint.
// One clear job: telling the player what is coming.

import { weatherForDay, rainToday } from './weather.js';

export function forecastFor(seed, day) {
  const out = [];
  for (let d = day; d < day + 3 && d <= 28; d++) {
    out.push({ day: d, ...weatherForDay(seed, d) });
  }
  return out;
}

// One plain-language hint per morning, so planning is a choice, not a guess.
export function hintFor(seed, day) {
  const tomorrow = day + 1;
  if (tomorrow > 28) return 'Last day of the season — harvest everything!';
  if (rainToday(seed, tomorrow)) return 'Rain tomorrow — skip watering.';
  const w = weatherForDay(seed, tomorrow);
  if (w.kind === 'heatwave') return 'Heatwave tomorrow — water everything today.';
  if (w.kind === 'snow') return 'Snow tomorrow — hardy crops only.';
  if (w.kind === 'storm') return 'Storm tomorrow — rain will soak the beds.';
  return `${w.label} tomorrow — a normal watering day.`;
}
