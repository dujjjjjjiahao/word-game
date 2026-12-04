// The rack: a hand of tiles drawn from the letter bag, and the question the
// game asks after every deal — can this rack play any word at all?
import { BAG_COUNTS, CONFIG } from './config.js';
import { shuffle } from './random.js';
import { wordsStartingWith } from './words.js';

// Build a fresh bag: every tile the counts call for, shuffled.
export function buildBag(rng) {
  const bag = [];
  for (const [letter, count] of Object.entries(BAG_COUNTS)) {
    for (let i = 0; i < count; i++) bag.push(letter);
  }
  return shuffle(rng, bag);
}

// Draw up to n tiles from the bag; the bag shrinks as tiles leave it.
export function drawTiles(bag, n) {
  const drawn = [];
  while (drawn.length < n && bag.length > 0) drawn.push(bag.pop());
  return drawn;
}

// Deal a full rack from a fresh bag. Returns { rack, bag }.
export function dealRack(rng) {
  const bag = buildBag(rng);
  const rack = drawTiles(bag, CONFIG.rackSize);
  return { rack, bag };
}

// Count how many of each letter a list of tiles holds.
export function letterCounts(tiles) {
  const counts = {};
  for (const t of tiles) counts[t] = (counts[t] || 0) + 1;
  return counts;
}

// Can this rack form the tail of a word (everything after its first letter)?
// The first letter is the link letter: free, never a rack tile.
export function canFormTail(rack, word) {
  const counts = letterCounts(rack);
  for (const letter of word.slice(1).toUpperCase()) {
    if (!counts[letter]) return false;
    counts[letter]--;
  }
  return true;
}

// The longest word this rack can play off the given link letter, or null
// when the rack is dead. Longest first, so the autopilot plays big.
export function findPlayableWord(rack, linkLetter) {
  const candidates = wordsStartingWith(linkLetter);
  let best = null;
  for (const word of candidates) {
    if (word.length < CONFIG.minWordLength) continue;
    if (!canFormTail(rack, word)) continue;
    if (!best || word.length > best.length) best = word;
  }
  return best;
}

// Any word at all for this rack and link letter?
export function hasPlayableWord(rack, linkLetter) {
  return findPlayableWord(rack, linkLetter) !== null;
}

// Refill the rack to full size after tiles were spent, drawing from the bag.
// When the bag runs dry, the spent tiles are shuffled back in as a new bag.
export function refillRack(rack, spent, bag, rng) {
  const fresh = drawTiles(bag, CONFIG.rackSize - rack.length);
  const next = rack.concat(fresh);
  if (next.length < CONFIG.rackSize && bag.length === 0) {
    // Out of tiles entirely: recycle the spent ones.
    const recycled = shuffle(rng, spent.slice());
    while (next.length < CONFIG.rackSize && recycled.length > 0) {
      next.push(recycled.pop());
    }
  }
  return next;
}

// Keep redrawing the whole rack until one can play, or give up and build a
// rack around a real word instead. The game never hands the player a dead
// rack: a round always opens with a word to play.
export function ensurePlayable(rack, linkLetter, rng) {
  let current = rack.slice();
  for (let attempt = 0; attempt < CONFIG.maxRescueTries; attempt++) {
    if (hasPlayableWord(current, linkLetter)) return current;
    current = drawTiles(buildBag(rng), CONFIG.rackSize);
  }
  // Last resort: pick a word for this link letter and seed the rack with it.
  const starters = wordsStartingWith(linkLetter);
  const word = starters[Math.floor(rng() * starters.length)];
  const seeded = word.slice(1).toUpperCase().split('');
  while (seeded.length < CONFIG.rackSize) {
    seeded.push('AEIOULNRST'[Math.floor(rng() * 10)]);
  }
  return seeded.slice(0, CONFIG.rackSize);
}
