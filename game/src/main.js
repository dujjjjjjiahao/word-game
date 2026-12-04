// LINKWORD bootstrap: build the game, wire the page, run the clock.
// The page loads this module last; everything else is already in place.
import { createGame, startRound, tick } from './chain.js';
import { attachInput } from './input.js';
import { render, showGain } from './render.js';
import { stageShot } from './shots.js';
import { randomSeed } from './random.js';
import {
  sfxType, sfxPlay, sfxBonus, sfxError, sfxEnd, isMuted, toggleMute,
} from './audio.js';

// Read a query value (?seed=12, ?shot=play) or null when it is absent.
function queryParam(name) {
  const params = new URLSearchParams(window.location.search);
  const value = params.get(name);
  return value === null || value === '' ? null : value;
}

const seedParam = queryParam('seed');
const seed = seedParam === null ? randomSeed() : Number(seedParam) >>> 0;
const shot = queryParam('shot');

const game = createGame(seed);
game._muted = isMuted();

// Start (or restart) a round and draw the fresh board.
function start() {
  startRound(game);
  game._gainAt = 0;
  render(game);
}

// Pause or resume. The clock only runs while the round is playing.
function togglePause() {
  if (game.status === 'playing') {
    game.status = 'paused';
  } else if (game.status === 'paused') {
    game.status = 'playing';
  }
  render(game);
}

// Flip the sound switch and redraw the button label.
function flipMute() {
  game._muted = toggleMute();
  render(game);
}

// After any move: sounds for what happened, then a fresh render.
function afterAction(result) {
  if (!result) {
    render(game);
    return;
  }
  if (result.ok === false) {
    if (result.reason && result.reason !== 'not playing') sfxError();
    render(game);
    return;
  }
  if (result.word) {
    if (result.bonusSeconds > 0) sfxBonus();
    else sfxPlay();
    showGain(game);
    return;
  }
  sfxType();
  render(game);
}

attachInput(game, {
  afterAction,
  startRound: start,
  togglePause,
  toggleMute: flipMute,
});

// The clock: a tick every animation frame, but the page only redraws when
// the displayed second changes, so typing never fights a rebuild.
let lastTick = performance.now();
let lastSecond = -1;
function loop(now) {
  const dt = Math.min(0.5, (now - lastTick) / 1000);
  lastTick = now;
  const wasPlaying = game.status === 'playing';
  tick(game, dt);
  if (wasPlaying && game.status === 'over') sfxEnd();
  if (game.status === 'playing') {
    const second = Math.ceil(game.timeLeft);
    if (second !== lastSecond) {
      lastSecond = second;
      render(game);
    }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// First paint: the title screen, unless a staged shot was asked for.
render(game);
if (shot) {
  // Staging drives the real game, then raises the ready flag for the
  // screenshot driver. A tick later, so the first paint has landed.
  setTimeout(() => stageShot(shot, game), 50);
}
