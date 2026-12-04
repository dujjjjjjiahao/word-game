// Seeded randomness for LINKWORD. One tiny generator, mulberry32, so a round
// can be replayed exactly from its seed: the same seed always deals the same
// anchor, the same rack and the same refill order.

// A small, fast, seedable generator. Returns a function yielding [0, 1).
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

// A random integer in [0, n): the workhorse for picking from lists.
export function randInt(rng, n) {
  return Math.floor(rng() * n);
}

// Pick one element of a list, uniformly, using the seeded generator.
export function pick(rng, list) {
  return list[randInt(rng, list.length)];
}

// Shuffle a list in place (Fisher-Yates) and hand it back.
export function shuffle(rng, list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = randInt(rng, i + 1);
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}

// A seed from the clock, for rounds the player starts by hand.
export function randomSeed() {
  return (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
}
