// Seeded RNG: the same seed always paints the same frame.
// Mulberry32 — tiny, deterministic, no Math.random anywhere in the game.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick a stable value in [min, max) from a seeded stream.
export function range(random, min, max) {
  return min + random() * (max - min);
}

// Stable integer in [min, max] from a seeded stream.
export function intIn(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}
