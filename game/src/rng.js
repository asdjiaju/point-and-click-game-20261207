// A tiny seeded random source, so the painted scene is identical on every load
// and every screenshot of the same seed is byte-stable. mulberry32, kept small
// and dependency-free.

/** A deterministic generator: the same seed always yields the same stream. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A float in [min, max) from a generator. */
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

/** Pick one element of an array from a generator. */
export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}
