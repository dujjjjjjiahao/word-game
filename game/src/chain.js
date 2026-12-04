// LINKWORD rules: the chain, the scoring, the clock. Pure logic, no DOM:
// a game state goes in, a verdict comes out, and the renderer shows it.
import { CONFIG, letterPoints, multiplierFor } from './config.js';
import { mulberry32, pick } from './random.js';
import { WORDS, isWord } from './words.js';
import {
  dealRack, refillRack, ensurePlayable, findPlayableWord, canFormTail,
} from './rack.js';

// A fresh game, unstarted, waiting on the title screen.
export function createGame(seed) {
  return {
    seed,
    rng: mulberry32(seed),
    status: 'title', // title | playing | paused | over
    timeLeft: CONFIG.roundSeconds,
    anchor: '',
    rack: [],
    bag: [],
    current: [], // entries { letter, tileIndex } ; tileIndex -1 is the free link
    score: 0,
    chain: 0,
    words: [],
    best: 0,
    longest: '',
    bestChain: 0,
    redrawsLeft: CONFIG.redrawsPerRound,
    log: [],
    lastGain: null, // { word, points, mult, bonusSeconds }
  };
}

// The link letter: the last letter of the anchor. Every word must start here.
export function linkLetter(game) {
  return game.anchor ? game.anchor.slice(-1) : '';
}

// The word the player is building right now, as a string.
export function currentWord(game) {
  return game.current.map((e) => e.letter).join('');
}

// Anchor words open gently: short everyday words, three to five letters.
function pickAnchor(rng, except) {
  const short = WORDS.filter((w) => w.length >= 3 && w.length <= 5);
  let word = pick(rng, short);
  for (let i = 0; word === except && i < 10; i++) word = pick(rng, short);
  return word.toUpperCase();
}

// Start a round: fresh anchor, fresh rack, ninety seconds, score at zero.
export function startRound(game) {
  game.status = 'playing';
  game.timeLeft = CONFIG.roundSeconds;
  game.score = 0;
  game.chain = 0;
  game.words = [];
  game.best = 0;
  game.longest = '';
  game.bestChain = 0;
  game.redrawsLeft = CONFIG.redrawsPerRound;
  game.log = [];
  game.lastGain = null;
  game.current = [];
  game.anchor = pickAnchor(game.rng, '');
  const dealt = dealRack(game.rng);
  game.rack = dealt.rack;
  game.bag = dealt.bag;
  game.rack = ensurePlayable(game.rack, linkLetter(game), game.rng);
  note(game, `Round started — anchor is ${game.anchor}`);
  return game;
}

// One line in the game's feedback log, newest last, kept short.
export function note(game, text) {
  game.log.push(text);
  if (game.log.length > 5) game.log.shift();
}

// Type a letter. The first letter of a word is always the free link letter;
// later letters must come from an unused rack tile.
export function typeLetter(game, letter) {
  if (game.status !== 'playing') return { ok: false, reason: 'not playing' };
  const upper = String(letter).toUpperCase();
  if (!/^[A-Z]$/.test(upper)) return { ok: false, reason: 'not a letter' };
  if (game.current.length === 0) {
    if (upper !== linkLetter(game)) {
      return { ok: false, reason: `words must start with ${linkLetter(game)}` };
    }
    game.current.push({ letter: upper, tileIndex: -1 });
    return { ok: true };
  }
  const used = new Set(game.current.map((e) => e.tileIndex));
  const tileIndex = game.rack.findIndex(
    (tile, i) => tile === upper && !used.has(i),
  );
  if (tileIndex < 0) return { ok: false, reason: 'no such tile in your rack' };
  game.current.push({ letter: upper, tileIndex });
  return { ok: true };
}

// Take back the last typed letter.
export function backspace(game) {
  game.current.pop();
  return { ok: true };
}

// Throw the whole half-built word away.
export function clearCurrent(game) {
  game.current = [];
  return { ok: true };
}

// Base points for a word: every letter after the free link letter scores.
export function basePoints(word) {
  let total = 0;
  for (const letter of word.slice(1)) total += letterPoints(letter);
  return total;
}

// What the current word would score if played now, or null when it is not
// a word at all. The renderer shows this as a live preview.
export function currentPreview(game) {
  const word = currentWord(game);
  if (word.length < CONFIG.minWordLength) return null;
  if (word[0] !== linkLetter(game)) return null;
  if (!isWord(word)) return null;
  const mult = multiplierFor(game.chain);
  return { word, points: basePoints(word) * mult, mult };
}

// Play the word on the line. Validates, scores, chains, refills the rack,
// and rescues a dead rack without breaking the chain.
export function playCurrent(game) {
  if (game.status !== 'playing') return { ok: false, reason: 'not playing' };
  const word = currentWord(game);
  if (word.length < CONFIG.minWordLength) {
    return { ok: false, reason: `words need at least ${CONFIG.minWordLength} letters` };
  }
  if (word[0] !== linkLetter(game)) {
    return { ok: false, reason: `words must start with ${linkLetter(game)}` };
  }
  if (!isWord(word)) return { ok: false, reason: `${word} is not in the word list` };
  const spent = game.current
    .filter((e) => e.tileIndex >= 0)
    .map((e) => e.tileIndex);
  if (!canFormTail(game.rack, word)) {
    return { ok: false, reason: 'those tiles are not in your rack' };
  }
  const mult = multiplierFor(game.chain);
  const points = basePoints(word) * mult;
  const bonus = word.length >= CONFIG.longWordLength
    ? CONFIG.longWordBonusSeconds
    : 0;
  game.score += points;
  game.chain += 1;
  game.bestChain = Math.max(game.bestChain, game.chain);
  game.best = Math.max(game.best, points);
  if (word.length > game.longest.length) game.longest = word;
  game.words.push(word);
  game.timeLeft += bonus;
  game.lastGain = { word, points, mult, bonusSeconds: bonus };
  note(game, bonus > 0
    ? `${word} +${points} x${mult} — long word, +${bonus}s`
    : `${word} +${points} x${mult}`);
  // Spend the tiles, refill, and keep the round alive.
  const spentTiles = spent.map((i) => game.rack[i]);
  game.rack = game.rack.filter((_, i) => !spent.includes(i));
  game.rack = refillRack(game.rack, spentTiles, game.bag, game.rng);
  game.anchor = word;
  game.current = [];
  if (!findPlayableWord(game.rack, linkLetter(game))) {
    game.rack = ensurePlayable(dealRack(game.rng).rack, linkLetter(game), game.rng);
    note(game, 'No word possible — fresh rack, chain stands');
  }
  return { ok: true, word, points, mult, bonusSeconds: bonus };
}

// Pass: give up on this anchor, take a fresh one, and lose the chain.
export function passTurn(game) {
  if (game.status !== 'playing') return { ok: false, reason: 'not playing' };
  game.anchor = pickAnchor(game.rng, game.anchor);
  game.chain = 0;
  game.current = [];
  const dealt = dealRack(game.rng);
  game.rack = dealt.rack;
  game.bag = dealt.bag;
  game.rack = ensurePlayable(game.rack, linkLetter(game), game.rng);
  note(game, `Passed — fresh anchor ${game.anchor}, chain reset`);
  return { ok: true };
}

// Redraw the rack once per round. The chain and the anchor survive.
export function redrawRack(game) {
  if (game.status !== 'playing') return { ok: false, reason: 'not playing' };
  if (game.redrawsLeft <= 0) return { ok: false, reason: 'redraw already used' };
  game.redrawsLeft -= 1;
  game.current = [];
  const dealt = dealRack(game.rng);
  game.rack = dealt.rack;
  game.bag = dealt.bag;
  game.rack = ensurePlayable(game.rack, linkLetter(game), game.rng);
  note(game, 'Rack redrawn — chain kept');
  return { ok: true };
}

// The clock: one tick of dt seconds. At zero the round is over.
export function tick(game, dtSeconds) {
  if (game.status !== 'playing') return;
  game.timeLeft -= dtSeconds;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.status = 'over';
    note(game, `Time! Final score ${game.score}`);
  }
}

// End the round right now (used by the staged end screenshot).
export function endRound(game) {
  game.timeLeft = 0;
  game.status = 'over';
  note(game, `Time! Final score ${game.score}`);
}

// The longest word this rack can play right now, or null. The autopilot
// and the staged screenshots play through this helper.
export function findWord(game) {
  return findPlayableWord(game.rack, linkLetter(game));
}
