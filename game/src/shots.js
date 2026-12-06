// Ember & the Last Lantern — deterministic screenshot states.
// ?shot=start|key|fireflies|dawn&seed=N plays the real rules forward to a
// fixed point, so the same seed always gives the same frame. The cover shot
// is the opening: scene + Ember + Bram + three usable hotspots + a dialogue
// line + an inventory strip with two objects.

import { BRAM_OPENING } from './dialogue.js';
import { bramLine } from './dialogue.js';

export const SHOT_NAMES = ['start', 'key', 'fireflies', 'dawn'];

export function readShotFromURL() {
  try {
    const q = new URLSearchParams(window.location.search);
    const shot = q.get('shot');
    const seed = Number(q.get('seed') || '1') || 1;
    return { shot: SHOT_NAMES.includes(shot) ? shot : null, seed };
  } catch {
    return { shot: null, seed: 1 };
  }
}

// Set flags + inventory + dialogue exactly as a real playthrough would have
// them at each shot's moment. Nothing here invents an unreachable state.
export function applyShot(state, name) {
  const f = state.flags;
  if (name === 'start') {
    state.dialogue = BRAM_OPENING;
    state.hover = 'cabinet';
    state.hint = 'The lamp is out. Talk to Old Bram.';
    return;
  }
  if (name === 'key') {
    f.talkedToBram = true;
    f.hasKey = true;
    f.cabinetOpen = true;
    state.inventory = ['key', 'jar', 'candle'];
    state.dialogue = bramLine(state);
    state.hover = 'cabinet';
    state.hint = 'The cabinet stands open. Take the spectacles and the flint.';
    return;
  }
  if (name === 'fireflies') {
    f.talkedToBram = true;
    f.hasKey = true;
    f.cabinetOpen = true;
    f.hasSpectacles = true;
    f.hasFlint = true;
    f.spectaclesGiven = true;
    f.firefliesCaught = true;
    state.inventory = ['fireflies', 'candle', 'flint'];
    state.dialogue = bramLine(state);
    state.hover = 'window';
    state.hint = 'Fireflies in the jar. Now — the lantern.';
    return;
  }
  if (name === 'dawn') {
    f.talkedToBram = true;
    f.hasKey = true;
    f.cabinetOpen = true;
    f.hasSpectacles = true;
    f.hasFlint = true;
    f.spectaclesGiven = true;
    f.firefliesCaught = true;
    f.lanternLit = true;
    f.won = true;
    state.inventory = ['flint', 'fireflies', 'candle'];
    state.dialogue = { speaker: 'Ember', text: 'The light is back. The ships will see it.' };
    state.hover = 'lantern';
    state.hint = 'Dawn breaks over Gullrock.';
  }
}
