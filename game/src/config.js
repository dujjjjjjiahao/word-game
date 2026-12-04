// LINKWORD configuration: the numbers that define a round.
// One small word game: chain words off the anchor's last letter, the link
// letter is always free, and the multiplier climbs as the chain grows.
export const CONFIG = {
  // A round lasts ninety seconds; the clock is the only lose condition.
  roundSeconds: 90,
  // Seven tiles on the rack, the classic hand size.
  rackSize: 7,
  // A played word must be at least this long (the word list holds 3-8 letters).
  minWordLength: 3,
  // Words this long or longer buy five extra seconds.
  longWordLength: 6,
  longWordBonusSeconds: 5,
  // The multiplier climbs one step per word in the chain, capped here.
  maxMultiplier: 5,
  // One free rack redraw per round; the chain survives it.
  redrawsPerRound: 1,
  // How many fresh racks the rescue loop tries before it builds one by hand.
  maxRescueTries: 120,
};

// Scrabble-style letter points. The link letter is free and scores zero;
// every other letter in a played word scores its point value.
export const LETTER_POINTS = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5,
  L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4,
  W: 4, X: 8, Y: 4, Z: 10,
};

// How many of each tile the bag holds. Ninety-eight tiles, the classic mix.
export const BAG_COUNTS = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1,
  L: 4, M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2,
  W: 2, X: 1, Y: 2, Z: 1,
};

// The multiplier for the next word: one per word already chained, capped.
export function multiplierFor(chainCount) {
  return Math.min(chainCount + 1, CONFIG.maxMultiplier);
}

// Points for one letter, defaulting to one for anything unlisted.
export function letterPoints(letter) {
  return LETTER_POINTS[letter] || 1;
}
