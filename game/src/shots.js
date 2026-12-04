// LINKWORD staged screenshots: drive the real game into four readable
// scenes — title, mid-round, a long word at full multiplier, round over —
// and raise window.__shotReady when the scene is set. Every move here goes
// through the same rules the player uses, so the pictures are honest.
import { CONFIG } from './config.js';
import {
  startRound, endRound, findWord, typeLetter, playCurrent,
  linkLetter,
} from './chain.js';
import { wordsStartingWith } from './words.js';
import { showGain, render } from './render.js';

// Play the longest word the rack allows right now. Returns the word, or
// null when the rack is dead (the rules rescue it, so this is rare).
function playOneWord(game) {
  const word = findWord(game);
  if (!word) return null;
  for (const letter of word) typeLetter(game, letter);
  const result = playCurrent(game);
  return result.ok ? result.word : null;
}

// Type the first n letters of a word without playing it, so the line shows
// a word half built. Used by the mid-round shot.
function buildPartial(game, word, count) {
  for (const letter of word.slice(0, count)) typeLetter(game, letter);
}

// The title screen: the how-to panel, the twist readable, Start waiting.
function stageCover(game) {
  render(game);
}

// Mid-round: three words chained, a fourth half built on the line.
function stagePlay(game) {
  startRound(game);
  for (let i = 0; i < 3; i++) {
    if (!playOneWord(game)) break;
  }
  const next = findWord(game);
  if (next) buildPartial(game, next, 3);
  render(game);
}

// Set the rack around one word's tail, so that word is certainly playable.
// Staging only: the shot then plays a real word through the real rules.
function seedRackForWord(game, word) {
  const tail = word.slice(1).toUpperCase().split('');
  const fillers = 'AEIOULNRST';
  const rack = tail.slice();
  while (rack.length < CONFIG.rackSize) {
    rack.push(fillers[Math.floor(game.rng() * fillers.length)]);
  }
  game.rack = rack.slice(0, CONFIG.rackSize);
}

// The combo: chain up to the full x5 multiplier, then land a long word.
// The rack is seeded around a six-letter word for the current link letter,
// so the shot is certain; the gain popup stays in the picture.
function stageCombo(game) {
  startRound(game);
  let guard = 0;
  while (game.chain < 4 && guard < 12) {
    if (!playOneWord(game)) break;
    guard++;
  }
  const link = linkLetter(game);
  const longWords = wordsStartingWith(link)
    .filter((w) => w.length >= CONFIG.longWordLength);
  if (longWords.length > 0) {
    const word = longWords[0];
    seedRackForWord(game, word);
    for (const letter of word) typeLetter(game, letter);
    if (playCurrent(game).ok) {
      showGain(game);
      render(game);
      return;
    }
  }
  // Fallback: whatever the longest word is, still at x5.
  const word = findWord(game);
  if (word) {
    for (const letter of word) typeLetter(game, letter);
    if (playCurrent(game).ok) showGain(game);
  }
  render(game);
}

// Round over: a short autopilot run, then the clock runs out and the
// final panel shows the score, the words and the best chain.
function stageEnd(game) {
  startRound(game);
  let guard = 0;
  while (guard < 6) {
    if (!playOneWord(game)) break;
    guard++;
  }
  endRound(game);
  render(game);
}

// Stage one named scene, then signal the screenshot driver.
export function stageShot(name, game) {
  if (name === 'cover') stageCover(game);
  else if (name === 'play') stagePlay(game);
  else if (name === 'combo') stageCombo(game);
  else if (name === 'end') stageEnd(game);
  else stageCover(game);
  window.__shotReady = true;
}
