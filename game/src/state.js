// Ember & the Last Lantern — game state.
// A fresh state is one storm night in the cottage. The puzzle chain advances
// through flags; the inventory always starts with the same two objects.

import { EMBER_HOME, ITEMS } from './config.js';

export function createState(seed = 1) {
  return {
    seed,
    // Ember, the player character.
    ember: { x: EMBER_HOME.x, y: EMBER_HOME.y, walking: false, targetX: null, facing: 1 },
    // Puzzle flags, in story order.
    flags: {
      talkedToBram: false,
      hasKey: false,
      cabinetOpen: false,
      hasSpectacles: false,
      hasFlint: false,
      spectaclesGiven: false,
      firefliesCaught: false,
      lanternLit: false,
      won: false,
    },
    // Inventory: ids in display order. Always starts with exactly two objects.
    inventory: [ITEMS.jar.id, ITEMS.candle.id],
    selected: null, // id of the inventory item armed for use, or null
    dialogue: null, // { speaker, text } shown in the dialogue box, or null
    hint: '', // gentle one-line hint under the scene
    solved: 0, // puzzle steps solved (0..6)
    startedAt: Date.now(),
    elapsed: 0, // seconds since the game started (set by main loop)
    muted: false,
    hover: null, // hotspot id under the cursor, or null
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at !== -1) state.inventory.splice(at, 1);
}

export function replaceItem(state, from, to) {
  const at = state.inventory.indexOf(from);
  if (at !== -1) state.inventory[at] = to;
  else addItem(state, to);
}

// How far along the chain the player is, for the win screen score.
export function solvedCount(state) {
  const f = state.flags;
  return (
    (f.talkedToBram ? 1 : 0) +
    (f.hasKey ? 1 : 0) +
    (f.cabinetOpen ? 1 : 0) +
    (f.spectaclesGiven ? 1 : 0) +
    (f.firefliesCaught ? 1 : 0) +
    (f.lanternLit ? 1 : 0)
  );
}
