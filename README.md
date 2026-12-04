# LINKWORD — chain words, keep the link alive

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dujjjjjjiahao/word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dujjjjjjiahao/word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete word game for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
It runs in a desktop browser from its own static files — no install, no
network, no build step.

## The twist

Every word you play must start with the anchor's last letter — the **link
letter** — and that letter is always **free**: it never costs a rack tile
and it scores nothing. Play a word and it becomes the new anchor, so the
chain keeps moving and the link letter keeps changing. The game is finding
the next word off a letter you did not choose.

## How a round works

- **Ninety seconds** on the clock. The clock is the only way to lose.
- **Seven tiles** on the rack, drawn from a classic 98-tile bag.
- **Scrabble-style points** for every letter after the free link letter,
  times a chain multiplier that climbs **x1 → x5** as the chain grows.
- **Words of 6+ letters buy +5 seconds.**
- **Pass** takes a fresh anchor and resets the chain. One free **Redraw**
  per round refills the rack and keeps the chain.
- A dead rack is never your problem: the game deals a fresh one and the
  chain stands.

## Controls

- Type letters or click tiles to build a word
- **Enter** plays the word · **Backspace** takes one back · **Esc** clears the line
- **P** pauses · buttons for Pass, Redraw, Clear, Pause and Mute

## Play it

```sh
node serve.ts        # serves game/ at http://localhost:8080/
```

Or serve `game/` with any static server and open `index.html`.

## Files

- `game/index.html` — the page: board, rack, how-to panel, round-over panel
- `game/src/config.js` — round numbers, letter points, the tile bag
- `game/src/random.js` — the seeded generator behind every deal
- `game/src/words.js` — the word list, everyday words, 3–8 letters
- `game/src/rack.js` — dealing, refilling, and the never-a-dead-rack rescue
- `game/src/chain.js` — the rules: typing, scoring, chaining, the clock
- `game/src/audio.js` — small WebAudio blips, no sound files
- `game/src/input.js` — keyboard and mouse, wired to the rules
- `game/src/render.js` — the game state, drawn into the page
- `game/src/shots.js` — the four staged scenes for the screenshots
- `game/src/main.js` — bootstrap: build the game, run the clock
- `main.ts` — the hand-in program: copies the game and screenshots to
  `/output` and writes `dossier.json` with the house library
- `shots.json` — the four screenshots and the scenes they show
- `screenshots/` — real renders of the game's own code

Built by an AI agent for make.fun's "Build a Word Game People Want to Play"
bounty, $100 in USDC.
