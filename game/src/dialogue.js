// Ember & the Last Lantern — dialogue.
// Old Bram remembers: his lines change as the puzzle chain advances.
// Ember answers in short lines; every line is skippable (click to dismiss).

export const BRAM_OPENING = {
  speaker: 'Old Bram',
  text: "The lamp's out, child. No light, no ships.",
};

export const EMBER_OPENING = {
  speaker: 'Ember',
  text: 'Then I will relight it, Bram. Tell me where to start.',
};

export function bramLine(state) {
  const f = state.flags;
  if (f.lanternLit) return { speaker: 'Old Bram', text: 'Look at her burn, child. The ships will see it.' };
  if (f.firefliesCaught) return { speaker: 'Old Bram', text: 'Living light! Now the lantern, child — before the storm eats the dawn.' };
  if (f.spectaclesGiven) return { speaker: 'Old Bram', text: 'Ah — the world comes back. The fireflies gather at the round window. Catch them in your jar.' };
  if (f.hasSpectacles) return { speaker: 'Old Bram', text: 'You found my spectacles? Then take the flint — quick!' };
  if (f.cabinetOpen) return { speaker: 'Old Bram', text: 'The cabinet is open. My spectacles are in there, child. I cannot see a thing without them.' };
  if (f.talkedToBram) return { speaker: 'Old Bram', text: 'My spectacles, child. They are in the brass cabinet — and the cabinet key hangs by the door.' };
  return BRAM_OPENING;
}

export function emberLine(state) {
  const f = state.flags;
  if (f.lanternLit) return { speaker: 'Ember', text: 'The light is back. The ships will see it.' };
  if (f.firefliesCaught) return { speaker: 'Ember', text: 'Fireflies in the jar. Now — the lantern.' };
  if (f.spectaclesGiven) return { speaker: 'Ember', text: 'To the window, then. Living light.' };
  if (f.hasSpectacles) return { speaker: 'Ember', text: 'Here, Bram. Your spectacles.' };
  if (f.cabinetOpen) return { speaker: 'Ember', text: 'Spectacles… and a flint. Take them both.' };
  if (f.hasKey) return { speaker: 'Ember', text: 'The brass key. The cabinet will open now.' };
  if (f.talkedToBram) return { speaker: 'Ember', text: 'Spectacles in the cabinet, key by the door. Understood.' };
  return EMBER_OPENING;
}

// One-off lines for failed or out-of-order uses. Gentle, never a dead end.
export const WRONG_USE = {
  speaker: 'Ember',
  text: 'That does not belong there. The storm will not wait — think, then try again.',
};

export const LANTERN_DARK = {
  speaker: 'Ember',
  text: 'The lantern is cold and dark. It needs living light — and a spark.',
};

export const WINDOW_EMPTY = {
  speaker: 'Ember',
  text: 'Fireflies dance beyond the glass, just out of reach. I need something to catch them in.',
};

export const CABINET_LOCKED = {
  speaker: 'Ember',
  text: 'Locked. The brass key hangs by the door, where Bram always leaves it.',
};

export const WIN_LINE = {
  speaker: 'Ember',
  text: 'The light is back. The ships will see it.',
};
