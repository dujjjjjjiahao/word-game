// The tile bag and the 7-tile rack: drawing, refilling, redrawing, taking tiles.
import { LETTER_POINTS, BAG, RACK_SIZE } from './config.js';

let idCounter = 0;

// In-place Fisher-Yates shuffle driven by the injected random source.
function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = random.nextInt(i + 1);
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}

// Build a full shuffled bag with an empty rack and discard.
export function createRack(random) {
  const bag = [];
  for (const letter of Object.keys(BAG)) {
    for (let i = 0; i < BAG[letter]; i++) bag.push(letter);
  }
  shuffle(bag, random);
  return { bag, discard: [], tiles: [] };
}

// Draw n tiles into the rack, reshuffling the discard when the bag empties.
export function drawTiles(rack, n, random) {
  const drawn = [];
  for (let i = 0; i < n; i++) {
    if (rack.bag.length === 0) {
      if (rack.discard.length === 0) break;
      rack.bag = shuffle(rack.discard, random);
      rack.discard = [];
    }
    const letter = rack.bag.pop();
    const tile = { id: ++idCounter, letter, points: LETTER_POINTS[letter] || 0 };
    rack.tiles.push(tile);
    drawn.push(tile);
  }
  return drawn;
}

// Top the rack up to RACK_SIZE tiles.
export function refillRack(rack, random) {
  const need = RACK_SIZE - rack.tiles.length;
  return need > 0 ? drawTiles(rack, need, random) : [];
}

// Discard every rack tile and draw a fresh full rack.
export function redrawRack(rack, random) {
  for (const tile of rack.tiles) rack.discard.push(tile.letter);
  rack.tiles = [];
  return drawTiles(rack, RACK_SIZE, random);
}

// Remove and return the first tile matching each requested letter.
export function takeTiles(rack, letters) {
  const taken = [];
  for (const letter of letters) {
    const index = rack.tiles.findIndex((t) => t.letter === letter);
    if (index === -1) continue;
    taken.push(rack.tiles.splice(index, 1)[0]);
  }
  return taken;
}

// Put previously taken tiles back into the rack.
export function returnTiles(rack, tiles) {
  for (const tile of tiles) rack.tiles.push(tile);
  return rack.tiles;
}
