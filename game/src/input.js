// Wire keyboard + click controls to game callbacks; returns { detach() }.
// Note: every letter key types a letter, so pause and mute live on buttons only
// (a P or M keypress is a letter tile, never a shortcut).
export function createInput(callbacks) {
  const cb = callbacks || {};
  const bound = [];

  // Invoke a callback if it exists.
  function fire(name, arg) {
    const fn = cb[name];
    if (typeof fn === 'function') fn(arg);
  }

  // Attach a listener and remember it for detach().
  function on(target, type, fn, opts) {
    if (!target || !target.addEventListener) return;
    target.addEventListener(type, fn, opts);
    bound.push([target, type, fn, opts]);
  }

  // Attach a click handler to an element by id, skipping missing ones.
  function click(id, name) {
    const el = document.getElementById(id);
    if (!el) return;
    on(el, 'click', (e) => {
      e.preventDefault();
      fire(name);
    });
  }

  // True when the event target is a text entry field.
  function isTyping(target) {
    if (!target) return false;
    const tag = (target.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable === true;
  }

  // Global keyboard shortcuts: letters type, Backspace/Enter/Escape edit and submit.
  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isTyping(e.target)) return;
    const k = e.key;
    if (k === 'Backspace') {
      e.preventDefault();
      fire('onBackspace');
      return;
    }
    if (k === 'Enter') {
      e.preventDefault();
      fire('onSubmit');
      return;
    }
    if (k === 'Escape') {
      e.preventDefault();
      fire('onClear');
      return;
    }
    if (typeof k !== 'string' || k.length !== 1) return;
    if (!/^[a-zA-Z]$/.test(k)) return;
    e.preventDefault();
    fire('onLetter', k.toUpperCase());
  }

  on(window, 'keydown', onKey);

  // Delegated rack clicks survive rack rebuilds.
  const rack = document.getElementById('rack');
  if (rack) {
    on(rack, 'click', (e) => {
      const tile = e.target && e.target.closest ? e.target.closest('.tile') : null;
      if (!tile || !rack.contains(tile) || tile.disabled) return;
      const letter = tile.getAttribute('data-letter');
      if (!letter) return;
      e.preventDefault();
      fire('onLetter', letter.toUpperCase());
    });
  }

  click('btn-submit', 'onSubmit');
  click('btn-clear', 'onClear');
  click('btn-pass', 'onPass');
  click('btn-redraw', 'onRedraw');
  click('btn-pause', 'onPause');
  click('btn-resume', 'onPause');
  click('btn-resume-round', 'onResume');
  click('btn-mute', 'onMute');
  click('btn-start', 'onStart');
  click('btn-again', 'onAgain');
  click('btn-howto', 'onHowto');

  // Remove every listener attached here.
  function detach() {
    for (const [target, type, fn, opts] of bound) {
      try {
        target.removeEventListener(type, fn, opts);
      } catch (e) {
        /* ignore */
      }
    }
    bound.length = 0;
  }

  return { detach };
}
