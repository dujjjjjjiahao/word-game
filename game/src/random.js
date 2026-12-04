// A deterministic mulberry32 PRNG from a 32-bit integer seed.
export function createRandom(seed) {
  let a = (seed >>> 0) || 0x9e3779b9;

  // Return the next float in [0,1).
  function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // Return an integer in [0,n); 0 for invalid n.
  function nextInt(n) {
    const m = Math.floor(Number(n));
    if (!Number.isFinite(m) || m <= 0) return 0;
    return Math.floor(next() * m);
  }

  return { next, nextInt };
}
