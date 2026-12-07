// Bromo Derby — deterministic random numbers (mulberry32) so the screenshot
// scenes and the crowd always play out the same way from the same seed.
export function makeSeededRandom(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A tiny helper that hands out the next value in [min, max). */
export function seededRange(random, min, max) {
  return min + random() * (max - min);
}

/** Pick one entry of `list` with the seeded stream. */
export function seededPick(random, list) {
  return list[Math.floor(random() * list.length) % list.length];
}
