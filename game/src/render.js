// The DOM renderer: paints the whole UI from game state, screen name and transient ui.
const ANCHOR_NOTE = 'starts your next word — that letter is FREE';
const PAUSE_NOTE = 'Paused — click Resume to continue.';

// Escape a string for safe HTML interpolation.
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Format whole seconds as m:ss.
function fmtTime(total) {
  const s = Math.max(0, Math.floor(total));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m + ':' + (r < 10 ? '0' + r : String(r));
}

// Bold the link letter (first or last) of a word.
function markWord(word, which) {
  const w = String(word == null ? '' : word);
  if (!w) return '—';
  const up = w.toUpperCase();
  if (up.length === 1) return '<b class="link">' + esc(up) + '</b>';
  return which === 'last'
    ? esc(up.slice(0, -1)) + '<b class="link">' + esc(up.slice(-1)) + '</b>'
    : '<b class="link">' + esc(up[0]) + '</b>' + esc(up.slice(1));
}

// Read a word string out of a chain entry (string or object).
function wordOf(entry) {
  if (typeof entry === 'string') return entry;
  if (entry && typeof entry === 'object') return entry.word || entry.text || '';
  return '';
}

// Build the rack markup (always 7 slots).
function rackHTML(tiles, usedIds, locked) {
  let out = '';
  for (let i = 0; i < 7; i++) {
    const t = tiles[i];
    if (!t) {
      out += '<button class="tile empty" type="button" disabled aria-hidden="true"></button>';
      continue;
    }
    const letter = String(t.letter == null ? '' : t.letter).toUpperCase();
    const pts = Number(t.points) || 0;
    const used = usedIds.has(t.id);
    out +=
      '<button class="tile' + (used ? ' used' : '') + '" type="button" data-id="' + esc(t.id) +
      '" data-letter="' + esc(letter) + '"' + (locked ? ' disabled' : '') +
      ' aria-pressed="' + (used ? 'true' : 'false') + '">' +
      '<span class="ltr">' + esc(letter) + '</span><small class="pts">' + pts + '</small></button>';
  }
  return out;
}

// Create the DOM renderer with a change cache so draw() stays cheap.
export function createRenderer() {
  const cache = new Map();
  const nodes = new Map();
  let gainTimer = null;
  let gainKey = null;

  // Memoized element lookup by id.
  function el(id) {
    if (nodes.has(id)) return nodes.get(id);
    const node = document.getElementById(id);
    nodes.set(id, node);
    return node;
  }

  // Set textContent only when it changed.
  function text(id, value) {
    const v = value == null ? '' : String(value);
    const key = 't:' + id;
    if (cache.get(key) === v) return;
    const node = el(id);
    if (!node) return;
    cache.set(key, v);
    node.textContent = v;
  }

  // Set innerHTML only when it changed.
  function html(id, value) {
    const v = value == null ? '' : String(value);
    const key = 'h:' + id;
    if (cache.get(key) === v) return;
    const node = el(id);
    if (!node) return;
    cache.set(key, v);
    node.innerHTML = v;
  }

  // Toggle a class only when the state changed.
  function cls(id, name, on) {
    const v = !!on;
    const key = 'c:' + id + ':' + name;
    if (cache.get(key) === v) return;
    const node = el(id);
    if (!node) return;
    cache.set(key, v);
    node.classList.toggle(name, v);
  }

  // Toggle visibility (hidden attribute) only when it changed.
  function show(id, visible) {
    const v = !!visible;
    const key = 'v:' + id;
    if (cache.get(key) === v) return;
    const node = el(id);
    if (!node) return;
    cache.set(key, v);
    node.hidden = !v;
  }

  // Paint the whole UI from game state, screen name and transient ui state.
  function draw(game, screen, ui) {
    const g = game || {};
    const u = ui || {};
    const mode = screen || 'play';
    const cur = Array.isArray(u.current) ? u.current : [];
    const mult = Number(g.chainMult) || 1;
    const score = Number(g.score) || 0;
    const best = Number(u.best != null ? u.best : g.best) || 0;
    const rawTime = g.timeLeft != null ? g.timeLeft : g.time;
    const secs = Math.max(0, Math.ceil(Number(rawTime) || 0));
    const played = Number(
      g.played != null ? g.played : g.wordsPlayed != null ? g.wordsPlayed : Array.isArray(g.words) ? g.words.length : 0
    ) || 0;
    const chain = Array.isArray(g.chain) ? g.chain : [];
    const anchor = String(g.anchor == null ? '' : g.anchor).toUpperCase();
    const link = String(g.link || (anchor ? anchor.slice(-1) : '')).toUpperCase();

    text('score', score);
    text('mult', 'x' + mult);
    text('timer', fmtTime(secs));
    cls('timer', 'low', secs <= 10);
    text('best', best);
    text('played', played);

    html(
      'chain-bar',
      chain.length ? chain.map((w) => markWord(wordOf(w), 'first')).join(' → ') : '—'
    );

    html('anchor-word', anchor ? markWord(anchor, 'last') : '—');
    text('anchor-note', ANCHOR_NOTE);

    if (cur.length) {
      html(
        'current-word',
        cur
          .map((t) => {
            const letter = String(t && t.letter != null ? t.letter : '').toUpperCase();
            const free = !!(t && t.free);
            return '<span class="ctile' + (free ? ' free' : '') + '">' + esc(letter) + '</span>';
          })
          .join('')
      );
      let pts = 0;
      for (const t of cur) pts += t && t.free ? 0 : Number(t && t.points) || 0;
      text('current-preview', '+' + pts * mult + ' pts ×' + mult);
    } else {
      html(
        'current-word',
        '<span class="ctile ghost">' + esc(link || '?') + '</span><span class="dots">…</span>'
      );
      text('current-preview', '');
    }

    const tiles = g.rack && Array.isArray(g.rack.tiles) ? g.rack.tiles : [];
    const usedIds = new Set();
    for (const t of cur) if (t && t.id != null) usedIds.add(t.id);
    html('rack', rackHTML(tiles, usedIds, mode !== 'play'));

    const hasPausePanel = !!el('panel-pause');
    const message = mode === 'paused' && !hasPausePanel ? PAUSE_NOTE : String(g.message == null ? '' : g.message);
    text('message', message);

    // Floating gain popup, auto-hidden after 900ms.
    const gain = u.gain;
    const key = gain ? String(gain.at) + '|' + String(gain.text) : null;
    if (key && key !== gainKey) {
      gainKey = key;
      text('gain-pop', gain.text);
      cls('gain-pop', 'show', true);
      if (gainTimer) clearTimeout(gainTimer);
      gainTimer = setTimeout(() => {
        gainTimer = null;
        cls('gain-pop', 'show', false);
      }, 900);
    } else if (!gain && !gainTimer) {
      gainKey = null;
      cls('gain-pop', 'show', false);
    }

    show('overlay', mode !== 'play');
    show('panel-title', mode === 'title');
    show('panel-end', mode === 'over');
    if (hasPausePanel) show('panel-pause', mode === 'paused');

    if (mode === 'over') {
      const longest = g.longestWord != null ? g.longestWord : g.longest != null ? g.longest : '—';
      const bestChain = Number(g.bestChain != null ? g.bestChain : g.longestChain) || 0;
      text('final-score', score);
      text('final-words', played);
      text('final-chain', bestChain);
      text('final-longest', longest === '' ? '—' : longest);
      text('final-best', best);
    }

    text('status', 'Score ' + score + ', ' + fmtTime(secs) + ' left. ' + message);
  }

  return { draw };
}
