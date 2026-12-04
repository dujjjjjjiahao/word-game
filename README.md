# LINKWORD — chain words, keep the link alive

[![make.fun](https://make.fun/badge.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)
[![Node.js 22+](https://img.shields.io/badge/Node-22%2B-green.svg)](https://nodejs.org/)

> A chain word game with one twist: every word must start with the anchor's last letter — and that link letter is always FREE.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080.

## The game — LINKWORD

You get a 7-tile rack and an anchor word. Every word you play must start with the anchor's last letter — the **link letter** — and that letter never costs you a tile: it is free, every time. Play a word and it becomes the new anchor, so the chain keeps moving and the link letter keeps changing. Chain words without a break and your multiplier climbs ×1 → ×5. Words of 6+ letters add +5 seconds. You have 90 seconds.

- **Play:** type letters or click tiles, Enter to play. The first letter is the free link letter (gold); the rest come from your rack. The preview shows the points before you commit.
- **Score:** each rack letter is worth its Scrabble-style points (Q/Z 10, J/X 8, K 5, F/H/V/W/Y 4, B/C/M/P 3, D/G 2, vowels and common letters 1), times the chain multiplier. Longer words score more and buy time.
- **Chain:** every word in a row raises the multiplier. Pass breaks the chain and refills your rack. One free Redraw per round keeps the chain.
- **Stuck?** If no word is possible from the link letter, the rack refills free and your chain stands — the game never hands you a dead rack.
- **Lose:** the clock hits zero. The round-over panel shows your final score, words played, best chain, longest word and best score (kept in localStorage).

The whole game fits on one screen: score, chain, time, best and words across the top; the chain history with each link letter in gold; the anchor with its free letter in gold; the word being built; the rack; and one row of controls. Dark, restrained, readable — no animation for its own sake. Sound is a few quiet WebAudio blips (good word, bad word, last-ten-seconds tick, round over) with a mute button.

## How it is built

Plain static files under `game/` — no build step, no library, no network request. The source is split into files with one clear job each:

- `game/index.html` — the page: the HUD, the chain bar, the anchor, the word being built, the rack, the controls, and the title/pause/round-over panels.
- `game/src/config.js` — every tuning number: rack size, round length, time bonus, letter points, the 98-tile bag.
- `game/src/words.js` — the dictionary: 1,667 everyday English words, 3–8 letters, frequency-ordered, every starting letter covered.
- `game/src/rack.js` — the tile bag and the 7-tile rack: drawing, refilling, redrawing, taking tiles; the discard reshuffles when the bag empties.
- `game/src/chain.js` — the rules: the link letter, scoring, the timer, passes, the one free redraw, and the check that a rack always has a word to play.
- `game/src/random.js` — a seeded mulberry32 PRNG, so a round and a screenshot are reproducible from `?seed=N`.
- `game/src/render.js` — drawing only: every DOM update, with a change cache so it stays cheap.
- `game/src/input.js` — keyboard and click input. (Every letter key types a letter, so pause and mute live on buttons only.)
- `game/src/audio.js` — sound, generated with WebAudio; nothing to download.
- `game/src/shots.js` — the four staged screenshot scenes (the cover, mid-round, a combo, round over), driven by the real rules.
- `game/src/main.js` — boot and the one loop: title, play, paused, game over.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `serve.ts` — a tiny static server for local play (`node serve.ts`).

Screenshots are real renders of the game's own code, staged deterministically with `?shot=<name>&seed=N` and captured in a headless browser (`node shoot.mjs`).

## Verification

- **Plays in a real browser:** loaded in headless Chrome, no console errors or exceptions; Start round hides the title panel; typing RUN then NONE advances the score 0 → 2 → 8 and the chain ×2 → ×3; typing the link letter then clicking a rack tile builds a two-letter word (NV); the scripted autopilot chains 14 words through to the round-over screen (score 221, 14 words, best chain 14).
- **Rules, unit-tested in Node (36 checks, all pass):** same seed gives the same anchor and rack; the link letter, free-letter scoring and the ×1→×5 multiplier; invalid words rejected with a reason; pass resets the chain; the one redraw; the timer ends the round at zero; a 6+ letter word adds +5 seconds; a 60-word marathon never hits a dead rack; 200 seeds never start a round with no word to play.
- **Screenshots:** four 1280×720 JPEGs, 35,786–60,753 bytes each (cap 256 KiB): the cover (how-to panel, twist readable), mid-round after four chained words, a combo (the 6-letter FIGURE at ×5 for +30, timer 1:35 after the +5s bonus), and the round-over panel.
- **Hand-in:** `main.ts` writes a byte-identical `dossier.json` on repeated runs (347,649 bytes, cap 1.5 MiB); `game/` is 11 files and 56,380 bytes (caps 993 and 48 MiB); `index.html` is 8,673 bytes (cap 64 KiB); no file in `game/` references anything outside it — no network, no library, no image assets.

---

<sub>Entered on [make.fun](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
