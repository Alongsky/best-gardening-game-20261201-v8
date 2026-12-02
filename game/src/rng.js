// rng.js — deterministic randomness for Sunny Patch. One clear job: every
// "random" event in the game derives from the season seed, so the same seed
// always plays the same 28 days and screenshots are reproducible.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A stable 0..1 value for one (day, salt) pair: weather, prices, quests,
// trader offers and breeding all read from this, never from Math.random.
export function dailyRand(seed, day, salt) {
  let h = seed >>> 0;
  const text = `${day}:${salt}`;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 2654435761);
    h ^= h >>> 13;
  }
  return mulberry32(h)();
}

// Pick one item from a list, deterministically, for one (day, salt) pair.
export function dailyPick(seed, day, salt, list) {
  return list[Math.floor(dailyRand(seed, day, salt) * list.length) % list.length];
}
