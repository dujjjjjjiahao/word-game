// LINKWORD renderer: the game state, drawn into the page. One render call
// redraws every readout from the state, so the page can never disagree
// with the rules.
import { CONFIG, letterPoints, multiplierFor } from './config.js';
import { currentWord, currentPreview, linkLetter } from './chain.js';

// Shortcuts to the page's live elements.
function el(id) {
  return document.getElementById(id);
}

// Seconds as m:ss: 90 reads 1:30, 62 reads 1:02.
export function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

// The gain popup: "+N xM", shown briefly after a word lands. Staged shots
// call this right after their combo word so the popup is in the picture.
export function showGain(game) {
  game._gainAt = Date.now();
  render(game);
}

// Draw the whole page from the game state.
export function render(game) {
  el('score').textContent = String(game.score);
  el('mult').textContent = `x${multiplierFor(game.chain)}`;
  el('timer').textContent = formatTime(game.timeLeft);

  // The anchor, with its last letter — the link letter — in gold.
  const anchor = el('anchor-word');
  anchor.innerHTML = '';
  const word = game.anchor || '';
  for (let i = 0; i < word.length; i++) {
    const span = document.createElement('span');
    span.textContent = word[i];
    if (i === word.length - 1) span.className = 'link';
    anchor.appendChild(span);
  }

  // The chain so far, newest last, joined by arrows.
  el('chain-bar').textContent = game.words.length > 0
    ? game.words.join(' → ')
    : '—';

  // The word on the line: the free link letter in gold, then the tiles.
  const current = el('current-word');
  current.innerHTML = '';
  game.current.forEach((entry, i) => {
    const span = document.createElement('span');
    span.textContent = entry.letter;
    if (i === 0) span.className = 'free';
    current.appendChild(span);
  });

  // A live preview of what the word on the line would score.
  const preview = currentPreview(game);
  el('preview').textContent = preview
    ? `+${preview.points} pts x${preview.mult}`
    : '';

  // The rack: each tile shows its letter and its point value, and tiles
  // already spent on the line read as used.
  const rackEl = el('rack');
  rackEl.innerHTML = '';
  const usedTiles = new Set(
    game.current.filter((e) => e.tileIndex >= 0).map((e) => e.tileIndex),
  );
  game.rack.forEach((letter, i) => {
    const tile = document.createElement('button');
    tile.className = 'tile' + (usedTiles.has(i) ? ' used' : '');
    tile.dataset.letter = letter;
    tile.type = 'button';
    const face = document.createElement('span');
    face.className = 'face';
    face.textContent = letter;
    const points = document.createElement('span');
    points.className = 'points';
    points.textContent = String(letterPoints(letter));
    tile.appendChild(face);
    tile.appendChild(points);
    rackEl.appendChild(tile);
  });

  // The latest feedback line, and the short log beneath it.
  el('message').textContent = game.log.length > 0
    ? game.log[game.log.length - 1]
    : '';
  const logEl = el('log');
  logEl.innerHTML = '';
  for (const line of game.log) {
    const div = document.createElement('div');
    div.className = 'log-line';
    div.textContent = line;
    logEl.appendChild(div);
  }

  // The gain popup, alive for a little over a second after a word lands.
  const popup = el('gain-popup');
  const gain = game.lastGain;
  if (gain && game._gainAt && Date.now() - game._gainAt < 1600) {
    popup.hidden = false;
    popup.textContent = gain.bonusSeconds > 0
      ? `+${gain.points} x${gain.mult}  +${gain.bonusSeconds}s`
      : `+${gain.points} x${gain.mult}`;
  } else {
    popup.hidden = true;
  }

  // Buttons that only make sense mid-round.
  el('btn-pass').disabled = game.status !== 'playing';
  el('btn-redraw').disabled = game.status !== 'playing' || game.redrawsLeft <= 0;
  el('btn-clear').disabled = game.status !== 'playing' || game.current.length === 0;
  el('btn-pause').disabled = game.status !== 'playing' && game.status !== 'paused';
  el('btn-redraw').textContent = game.redrawsLeft > 0
    ? 'Redraw (1 left)'
    : 'Redraw (used)';
  el('btn-mute').textContent = game._muted ? 'Sound: off' : 'Sound: on';

  // The overlay: title, pause and round-over panels, one at a time.
  const overlay = el('overlay');
  el('panel-title').hidden = game.status !== 'title';
  el('panel-pause').hidden = game.status !== 'paused';
  el('panel-over').hidden = game.status !== 'over';
  if (game.status === 'over') {
    el('final-score').textContent = String(game.score);
    el('final-words').textContent = String(game.words.length);
    el('final-chain').textContent = String(game.bestChain);
    el('final-longest').textContent = game.longest || '—';
    el('final-best').textContent = String(game.best);
  }
  overlay.hidden = game.status === 'playing';
}
