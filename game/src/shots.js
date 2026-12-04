// Deterministic staged scenes for screenshots, driven by the REAL game rules:
// the autopilot plays legal words through submitWord, so every frame is a state
// a real player could reach. No Date.now, no Math.random — only the game's seed.
import { findAnyWord, submitWord, startRound, linkLetter, tick } from './chain.js';

// Play up to maxWords legal words through the real rules; return the count played.
function autoPlay(game, maxWords) {
  let played = 0;
  for (let i = 0; i < maxWords; i++) {
    const w = findAnyWord(game);
    if (!w) break;
    const res = submitWord(game, w);
    if (!res.ok) break;
    played++;
  }
  return played;
}

// Build a staged selection: the free link letter plus one real rack tile.
function pickCurrent(game, word) {
  if (!word) return [{ letter: linkLetter(game), points: 0, free: true, id: 'free' }];
  const out = [{ letter: word[0], points: 0, free: true, id: 'free' }];
  if (word.length < 2) return out;
  const want = String(word[1]).toUpperCase();
  const tiles = (game.rack && game.rack.tiles) || [];
  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i];
    if (String(t.letter).toUpperCase() === want && !out.some(function (c) { return c.id === t.id; })) {
      out.push({ letter: t.letter, points: t.points, id: t.id });
      break;
    }
  }
  return out;
}

// Stage a named, deterministic scene driven by the real game rules.
export function stageShot(name, game) {
  if (name === 'play') {
    startRound(game);
    autoPlay(game, 4);
    const w = findAnyWord(game);
    const current = w ? pickCurrent(game, w) : [];
    game.timeLeft = 62;
    return { screen: 'play', best: 0, current: current, gain: null };
  }

  if (name === 'combo') {
    startRound(game);
    let gain = null;
    for (let i = 0; i < 12; i++) {
      const w = findAnyWord(game);
      if (!w) break;
      const res = submitWord(game, w);
      if (!res.ok) break;
      gain = { text: '+' + res.gained + ' ×' + res.mult, at: 1 };
      if (game.chain.length >= 4 && w.length >= 6) break;
    }
    return { screen: 'play', best: 0, current: [], gain: gain };
  }

  if (name === 'end') {
    startRound(game);
    autoPlay(game, 14);
    game.timeLeft = 0.4;
    tick(game, 1);
    return { screen: 'over', best: game.score, current: [], gain: null };
  }

  return { screen: 'title', best: 0, current: [], gain: null };
}
