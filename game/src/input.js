// LINKWORD input: keyboard and mouse, one thin layer over the rules.
// Every key and click becomes a call into chain.js; the handlers decide
// what the player sees and hears after each action.
import {
  typeLetter, backspace, clearCurrent, playCurrent, passTurn, redrawRack,
} from './chain.js';

// Wire the page's keys and buttons to the game. Handlers:
//   afterAction(result) — after any move, so the page can render and sound
//   startRound()        — begin (or restart) a round
//   togglePause()       — pause or resume
//   toggleMute()        — flip the sound switch
export function attachInput(game, handlers) {
  function act(result) {
    handlers.afterAction(result);
  }

  // Clicks on rack tiles type that tile's letter.
  document.getElementById('rack').addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (!tile) return;
    act(typeLetter(game, tile.dataset.letter));
  });

  // The control buttons.
  const bind = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => act(fn()));
  };
  bind('btn-start', () => handlers.startRound());
  bind('btn-start-title', () => handlers.startRound());
  bind('btn-again', () => handlers.startRound());
  bind('btn-pass', () => passTurn(game));
  bind('btn-redraw', () => redrawRack(game));
  bind('btn-clear', () => clearCurrent(game));
  bind('btn-pause', () => handlers.togglePause());
  bind('btn-mute', () => handlers.toggleMute());

  // The keyboard. Every letter key types a letter; Enter plays the word,
  // Backspace takes one back, Escape clears the line. Pause and mute are
  // buttons only, because every letter key is already a tile.
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (game.status === 'title' || game.status === 'over') {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        handlers.startRound();
      }
      return;
    }
    if (game.status === 'paused') {
      if (key === 'Escape' || key === 'p' || key === 'P') handlers.togglePause();
      return;
    }
    if (/^[a-zA-Z]$/.test(key)) {
      event.preventDefault();
      act(typeLetter(game, key));
    } else if (key === 'Enter') {
      event.preventDefault();
      act(playCurrent(game));
    } else if (key === 'Backspace') {
      event.preventDefault();
      act(backspace(game));
    } else if (key === 'Escape') {
      event.preventDefault();
      act(clearCurrent(game));
    } else if (key === 'p' || key === 'P') {
      handlers.togglePause();
    }
  });
}
