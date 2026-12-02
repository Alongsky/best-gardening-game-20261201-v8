// weather.js — one day's weather, deterministic from the season seed.
// One clear job: weather only. Rain waters, heatwaves dry, snow falls in winter.

import { dailyRand, dailyPick } from './rng.js';
import { seasonForDay } from './config.js';

const KINDS = {
  sunny: { label: 'Sunny', icon: '☀️', moisture: -25, growth: 1 },
  cloudy: { label: 'Cloudy', icon: '⛅', moisture: -15, growth: 1 },
  rain: { label: 'Rain', icon: '🌧️', moisture: 50, growth: 1 },
  storm: { label: 'Storm', icon: '⛈️', moisture: 60, growth: 0.8 },
  heatwave: { label: 'Heatwave', icon: '🥵', moisture: -45, growth: 1.1 },
  snow: { label: 'Snow', icon: '❄️', moisture: 20, growth: 0.7 },
};

export function weatherForDay(seed, day) {
  const season = seasonForDay(day).name;
  let pool;
  if (season === 'Winter') pool = ['snow', 'snow', 'cloudy', 'sunny', 'rain'];
  else if (season === 'Summer') pool = ['sunny', 'sunny', 'cloudy', 'rain', 'heatwave', 'storm'];
  else if (season === 'Autumn') pool = ['cloudy', 'rain', 'sunny', 'storm', 'cloudy'];
  else pool = ['sunny', 'cloudy', 'rain', 'sunny', 'cloudy'];
  const kind = dailyPick(seed, day, 'weather', pool);
  return { kind, ...KINDS[kind] };
}

// Is it raining hard enough that watering can be skipped today?
export function rainToday(seed, day) {
  const kind = weatherForDay(seed, day).kind;
  return kind === 'rain' || kind === 'storm';
}
