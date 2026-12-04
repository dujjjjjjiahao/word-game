// Boot and the one loop: input is read as events, the clock advances in the frame
// loop only on the play screen, and the renderer paints what is there. The game
// moves between four screens: title, play, paused and game over.
//
// ?seed=N fixes the tile bag and anchors. ?shot=cover|play|combo|end (with &seed=N)
// stages that scene instead of running the loop, paints it and sets
// window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { WORDS } from './words.js';
import { createGame, linkLetter, submitWord, passTurn, redrawOnce, tick, startRound } from './chain.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

// Read a query parameter, or null when absent.
function param(name) {
  try {
    return new URLSearchParams(location.search).get(name);
  } catch (e) {
    return null;
  }
}

// Load the stored best score, tolerating blocked storage.
function readBest() {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    const n = parseInt(raw, 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch (e) {
    return 0;
  }
}

// Store a new best score, tolerating blocked storage.
function saveBest(value) {
  try {
    localStorage.setItem(BEST_KEY, String(value));
  } catch (e) {
    /* storage unavailable */
  }
}

const shot = param('shot');
const seedParam = param('seed');
const parsedSeed = seedParam != null ? parseInt(seedParam, 10) : NaN;
const seed = Number.isFinite(parsedSeed) ? (parsedSeed >>> 0) : ((Math.random() * 0x100000000) >>> 0);

const game = createGame(createRandom(seed), WORDS);
const renderer = createRenderer();
const audio = createAudio();

const ui = { current: [], gain: null, best: readBest() };
let screen = 'title';
let lastFrame = (typeof performance !== 'undefined' ? performance.now() : Date.now());

// Reflect the audio mute state on the sound button, if it exists.
function syncMuteLabel() {
  const btn = document.getElementById('btn-mute');
  if (btn) btn.textContent = audio.muted ? 'Sound: off' : 'Sound: on';
}

// Show the title panel's Resume button only while a round is in progress.
function syncResumeButton() {
  const btn = document.getElementById('btn-resume-round');
  if (btn) btn.hidden = !(screen === 'title' && game.status === 'play');
}

// Begin (or restart) a round and clear the staged selection.
function beginRound() {
  startRound(game);
  ui.current = [];
  ui.gain = null;
  screen = 'play';
}

const input = createInput({
  onLetter(letter) {
    if (screen !== 'play' || game.status !== 'play') return;
    const L = String(letter).toUpperCase();
    if (ui.current.length === 0) {
      // A word must open with the link letter, which is free.
      if (L !== String(linkLetter(game)).toUpperCase()) {
        game.message = 'Words must start with ' + linkLetter(game) + '.';
        audio.bad();
        return;
      }
      ui.current.push({ letter: letter, points: 0, free: true, id: 'free' });
      return;
    }
    const tiles = (game.rack && game.rack.tiles) || [];
    const tile = tiles.find(function (t) {
      return String(t.letter).toUpperCase() === L && !ui.current.some(function (c) { return c.id === t.id; });
    });
    if (tile) {
      ui.current.push(tile);
      return;
    }
    // No free tile left: tapping the letter again takes it back out.
    for (let i = ui.current.length - 1; i >= 0; i--) {
      if (String(ui.current[i].letter).toUpperCase() === L) {
        ui.current.splice(i, 1);
        return;
      }
    }
    audio.bad();
    game.message = 'No ' + letter + ' tile in your rack.';
  },
  onBackspace() {
    ui.current.pop();
  },
  onSubmit() {
    if (screen !== 'play' || game.status !== 'play') return;
    const word = ui.current.map(function (t) { return t.letter; }).join('');
    if (word.length < 3) {
      game.message = 'Words need at least 3 letters.';
      audio.bad();
      return;
    }
    const res = submitWord(game, word);
    if (res.ok) {
      audio.good();
      ui.gain = { text: '+' + res.gained + ' ×' + res.mult, at: Date.now() };
      ui.current = [];
      return;
    }
    audio.bad();
    if (res.reason === 'not-word') game.message = 'Not in the dictionary.';
    else if (res.reason === 'wrong-start') game.message = 'Must start with ' + linkLetter(game) + '.';
    else if (res.reason === 'not-in-rack') game.message = 'Those letters are not in your rack.';
  },
  onClear() {
    ui.current = [];
  },
  onPass() {
    if (screen !== 'play' || game.status !== 'play') return;
    passTurn(game);
    ui.current = [];
  },
  onRedraw() {
    if (screen !== 'play' || game.status !== 'play') return;
    if (redrawOnce(game) === false) {
      game.message = 'Redraw already used.';
      audio.bad();
    }
  },
  onPause() {
    if (game.status !== 'play') return;
    if (screen === 'play') screen = 'paused';
    else if (screen === 'paused') screen = 'play';
  },
  onMute() {
    audio.toggleMute();
    syncMuteLabel();
  },
  onStart() {
    beginRound();
  },
  onAgain() {
    beginRound();
  },
  onResume() {
    if (game.status === 'play') screen = 'play';
  },
  onHowto() {
    if (game.status === 'play' || game.status === 'over') screen = 'title';
  }
});

// One animation frame: advance the clock only on the play screen, then paint.
function frame(now) {
  const dt = Math.min(0.25, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;
  if (screen === 'play' && game.status === 'play') {
    const before = Math.ceil(game.timeLeft);
    const over = tick(game, dt);
    const after = Math.ceil(game.timeLeft);
    if (after < before && game.timeLeft <= 10) audio.tick();
    if (over) {
      screen = 'over';
      audio.win();
      if (game.score > ui.best) {
        ui.best = game.score;
        saveBest(ui.best);
      }
      ui.gain = null;
    }
  }
  renderer.draw(game, screen, ui);
  syncResumeButton();
  requestAnimationFrame(frame);
}

// Stage a screenshot scene, paint it, then flag readiness.
function runShot(name) {
  const scene = stageShot(name, game);
  screen = scene.screen;
  ui.current = scene.current || [];
  ui.gain = scene.gain || null;
  ui.best = scene.best != null ? scene.best : ui.best;
  renderer.draw(game, screen, ui);
  syncResumeButton();
  requestAnimationFrame(function () {
    renderer.draw(game, screen, ui);
    requestAnimationFrame(function () {
      renderer.draw(game, screen, ui);
      window.__shotReady = true;
    });
  });
}

syncMuteLabel();
syncResumeButton();
renderer.draw(game, screen, ui);

if (shot) {
  runShot(shot);
} else {
  lastFrame = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  requestAnimationFrame(frame);
}
