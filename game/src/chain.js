// The chain rules: the link letter, scoring, the timer, passes and stuck detection.
// Everything is uppercase internally: the rack tiles are uppercase, the dictionary is
// uppercased once here, and words are uppercased on entry.
import { WORDS } from './words.js';
import { LETTER_POINTS, ROUND_SECONDS, TIME_BONUS_SECONDS, TIME_CAP, MAX_MULTIPLIER } from './config.js';
import { createRack, refillRack, redrawRack, takeTiles } from './rack.js';

// Uppercase dictionary set, built once from the word list.
const DICT = new Set(WORDS.map((w) => w.toUpperCase()));

// Ordered word list, uppercased, used for anchor picking and stuck detection.
function wordList(words) {
  const src = Array.isArray(words) && words.length > 0 ? words : WORDS;
  return src.map((w) => w.toUpperCase());
}

// Pick a random 3-letter dictionary word as the starting anchor.
function pickAnchor(game) {
  const threes = game.words.filter((w) => w.length === 3);
  if (threes.length === 0) return 'THE';
  return threes[game.random.nextInt(threes.length)];
}

// Multiplier that the next word will earn.
function nextMult(streak) {
  return Math.min(streak + 1, MAX_MULTIPLIER);
}

// Create a fresh game state with a rack and a random anchor.
export function createGame(random, words) {
  const game = {
    random,
    words: wordList(words),
    rack: createRack(random),
    anchor: '',
    streak: 0,
    chain: [],
    chainMult: 1,
    score: 0,
    timeLeft: ROUND_SECONDS,
    wordsPlayed: 0,
    bestChain: 0,
    longestWord: '',
    redrawsLeft: 1,
    status: 'title',
    message: '',
    lastGain: 0,
    lastWord: ''
  };
  game.anchor = pickAnchor(game);
  refillRack(game.rack, random);
  ensurePlayable(game);
  return game;
}

// The free linking letter every next word must start with.
export function linkLetter(game) {
  return game.anchor.charAt(game.anchor.length - 1);
}

// True when the word links and its non-free letters exist in the rack.
export function canForm(game, word) {
  if (!word || word.charAt(0) !== linkLetter(game)) return false;
  const counts = Object.create(null);
  for (const tile of game.rack.tiles) {
    counts[tile.letter] = (counts[tile.letter] || 0) + 1;
  }
  for (const letter of word.slice(1)) {
    if (!counts[letter]) return false;
    counts[letter] -= 1;
  }
  return true;
}

// Redraw the rack until some word is possible from the link letter (up to 20
// tries), so the player is never handed a rack with nothing to play. Returns
// true when a word is now possible.
function ensurePlayable(game) {
  for (let i = 0; i < 20; i++) {
    if (findAnyWord(game)) return true;
    redrawRack(game.rack, game.random);
  }
  return !!findAnyWord(game);
}
export function findAnyWord(game) {
  const link = linkLetter(game);
  let best = null;
  let seen = 0;
  for (const word of game.words) {
    if (word.charAt(0) !== link) continue;
    seen += 1;
    if (seen > 400) break;
    if (word.length < 3) continue;
    if (!canForm(game, word)) continue;
    if (!best || word.length > best.length) best = word;
  }
  return best;
}

// Validate and play a word, scoring rack letters times the chain multiplier.
export function submitWord(game, word) {
  const w = String(word == null ? '' : word).toUpperCase();
  if (w.length < 3 || !DICT.has(w)) return { ok: false, reason: 'not-word' };
  if (w.charAt(0) !== linkLetter(game)) return { ok: false, reason: 'wrong-start' };
  if (!canForm(game, w)) return { ok: false, reason: 'not-in-rack' };

  const taken = takeTiles(game.rack, w.slice(1));
  let base = 0;
  for (const tile of taken) {
    base += tile.points == null ? (LETTER_POINTS[tile.letter] || 0) : tile.points;
  }
  for (const tile of taken) game.rack.discard.push(tile.letter);

  game.streak += 1;
  const mult = Math.min(game.streak, MAX_MULTIPLIER);
  const gained = base * mult;

  game.score += gained;
  game.chain.push(w);
  game.chainMult = nextMult(game.streak);
  game.wordsPlayed += 1;
  if (game.streak > game.bestChain) game.bestChain = game.streak;
  if (w.length > game.longestWord.length) game.longestWord = w;
  if (w.length >= 6) game.timeLeft = Math.min(TIME_CAP, game.timeLeft + TIME_BONUS_SECONDS);
  game.anchor = w;
  game.lastWord = w;
  game.lastGain = gained;
  game.message = '';

  refillRack(game.rack, game.random);
  if (!findAnyWord(game)) {
    ensurePlayable(game);
    game.message = 'No word possible — fresh rack, chain stands.';
  }
  return { ok: true, gained, mult };
}

// Pass: reset the streak and redraw the whole rack, keeping history.
export function passTurn(game) {
  game.streak = 0;
  game.chainMult = 1;
  game.lastGain = 0;
  redrawRack(game.rack, game.random);
  ensurePlayable(game);
  game.message = 'Passed — chain reset, fresh rack.';
  return true;
}

// Spend the single free redraw; the chain stands.
export function redrawOnce(game) {
  if (game.redrawsLeft <= 0) return false;
  game.redrawsLeft -= 1;
  redrawRack(game.rack, game.random);
  ensurePlayable(game);
  game.message = 'Rack redrawn — chain stands.';
  return true;
}

// Advance the clock; true once the round is over.
export function tick(game, dt) {
  if (game.status !== 'play') return false;
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.status = 'over';
    return true;
  }
  return false;
}

// Reset everything and begin a new round.
export function startRound(game) {
  game.score = 0;
  game.streak = 0;
  game.chainMult = 1;
  game.chain = [];
  game.timeLeft = ROUND_SECONDS;
  game.wordsPlayed = 0;
  game.bestChain = 0;
  game.longestWord = '';
  game.redrawsLeft = 1;
  game.lastGain = 0;
  game.lastWord = '';
  game.message = '';
  game.anchor = pickAnchor(game);
  for (const tile of game.rack.tiles) game.rack.discard.push(tile.letter);
  game.rack.tiles = [];
  refillRack(game.rack, game.random);
  ensurePlayable(game);
  game.status = 'play';
  return game;
}
