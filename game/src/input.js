// Ember & the Last Lantern — input.
// Click a hotspot and Ember WALKS to it, then the action fires: walking and
// using answer at once. The cursor always says what answers back (verb label
// + hotspot name). Click an inventory object, then a hotspot, to use it.

import { HOTSPOTS, ITEMS, SCENE_HEIGHT } from './config.js';
import { addItem, hasItem, removeItem, replaceItem } from './state.js';
import {
  CABINET_LOCKED, LANTERN_DARK, WINDOW_EMPTY, WRONG_USE, bramLine, emberLine,
} from './dialogue.js';
import { playKnock, playPickup, playShimmer, playWin, setMuted, startStorm } from './audio.js';

export function hotspotAt(x, y) {
  for (const hs of HOTSPOTS) {
    if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
  }
  return null;
}

// The verb the cursor shows for a hotspot in the current context.
export function verbFor(state, hs) {
  if (state.selected) return `Use ${ITEMS[state.selected].name}`;
  if (hs.id === 'bram') return 'Talk';
  if (hs.id === 'keyhook' && !state.flags.hasKey) return 'Take';
  if (hs.id === 'cabinet' && state.flags.cabinetOpen && !state.flags.hasSpectacles) return 'Take';
  if (hs.id === 'lantern') return 'Look';
  return 'Look';
}

function say(state, line) {
  state.dialogue = line;
}

// --- the puzzle chain: what happens when Ember reaches a hotspot -----------

function doAction(state, hs) {
  const f = state.flags;
  const sel = state.selected;
  state.selected = null;

  if (hs.id === 'bram') {
    if (sel === 'spectacles') {
      removeItem(state, 'spectacles');
      f.spectaclesGiven = true;
      playPickup();
      say(state, bramLine(state));
      state.hint = 'Bram can see again. He points at the round window.';
      return;
    }
    if (sel) {
      say(state, WRONG_USE);
      return;
    }
    f.talkedToBram = true;
    say(state, bramLine(state));
    state.hint = 'Bram needs his spectacles. They are in the brass cabinet.';
    return;
  }

  if (hs.id === 'keyhook') {
    if (sel) {
      say(state, WRONG_USE);
      return;
    }
    if (!f.hasKey) {
      f.hasKey = true;
      addItem(state, 'key');
      playPickup();
      say(state, emberLine(state));
      state.hint = 'The brass key. The cabinet will open now.';
    } else {
      say(state, { speaker: 'Ember', text: 'The hook is empty now. The key is in my pocket.' });
    }
    return;
  }

  if (hs.id === 'cabinet') {
    if (sel === 'key') {
      f.cabinetOpen = true;
      playKnock();
      say(state, emberLine(state));
      state.hint = 'The cabinet stands open. Take the spectacles and the flint.';
      return;
    }
    if (sel) {
      say(state, WRONG_USE);
      return;
    }
    if (!f.cabinetOpen) {
      if (f.hasKey) {
        // Helpful nudge: the player owns the key, so arm it for them.
        state.selected = 'key';
        say(state, { speaker: 'Ember', text: 'Locked. The brass key in my pocket should open it.' });
      } else {
        say(state, CABINET_LOCKED);
      }
      return;
    }
    if (!f.hasSpectacles) {
      f.hasSpectacles = true;
      f.hasFlint = true;
      addItem(state, 'spectacles');
      addItem(state, 'flint');
      playPickup();
      say(state, bramLine(state));
      state.hint = 'Spectacles and flint. Give the spectacles to Bram.';
      return;
    }
    say(state, { speaker: 'Ember', text: 'The cabinet stands open and empty.' });
    return;
  }

  if (hs.id === 'window') {
    if (sel === 'jar') {
      replaceItem(state, 'jar', 'fireflies');
      f.firefliesCaught = true;
      playShimmer();
      say(state, emberLine(state));
      state.hint = 'Fireflies in the jar. Now — the lantern.';
      return;
    }
    if (sel) {
      say(state, WRONG_USE);
      return;
    }
    if (f.firefliesCaught) {
      say(state, { speaker: 'Ember', text: 'The jar glows on the sill. Living light, bottled.' });
    } else {
      say(state, WINDOW_EMPTY);
      state.hint = 'Fireflies gather at the window. I need something to catch them in.';
    }
    return;
  }

  if (hs.id === 'lantern') {
    if (f.lanternLit) {
      say(state, { speaker: 'Ember', text: 'The light is back. The ships will see it.' });
      return;
    }
    if (sel === 'flint' && f.firefliesCaught) {
      f.lanternLit = true;
      f.won = true;
      playWin();
      say(state, { speaker: 'Ember', text: 'The light is back. The ships will see it.' });
      state.hint = 'Dawn breaks over Gullrock. Press R to play again.';
      return;
    }
    if (sel === 'flint') {
      say(state, { speaker: 'Ember', text: 'The flint sparks — but there is nothing living here to catch.' });
      return;
    }
    if (sel === 'fireflies') {
      say(state, { speaker: 'Ember', text: 'Living light, but no spark. I need the flint as well.' });
      return;
    }
    if (sel) {
      say(state, WRONG_USE);
      return;
    }
    say(state, LANTERN_DARK);
    return;
  }
}

// --- wiring: canvas clicks, hover, keyboard ----------------------------------

export function bindInput(canvas, state, dom) {
  let pending = null; // hotspot waiting for Ember to arrive

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * SCENE_HEIGHT,
    };
  }

  canvas.addEventListener('click', (event) => {
    startStorm();
    const { x, y } = toGameCoords(event);
    if (y > 740) return; // the inventory strip handles its own clicks
    const hs = hotspotAt(x, y);
    if (!hs) {
      state.dialogue = null;
      return;
    }
    // Walk to the hotspot, then act.
    state.ember.targetX = hs.walkX;
    state.ember.walking = true;
    state.ember.facing = hs.walkX >= state.ember.x ? 1 : -1;
    pending = hs;
  });

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toGameCoords(event);
    const hs = y <= 740 ? hotspotAt(x, y) : null;
    state.hover = hs ? hs.id : null;
    if (hs) {
      dom.verbLabel.textContent = `${verbFor(state, hs)} — ${hs.name}`;
      dom.verbLabel.style.left = `${event.clientX + 14}px`;
      dom.verbLabel.style.top = `${event.clientY + 10}px`;
      dom.verbLabel.style.display = 'block';
      canvas.style.cursor = 'pointer';
    } else {
      dom.verbLabel.style.display = 'none';
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('mouseleave', () => {
    state.hover = null;
    dom.verbLabel.style.display = 'none';
  });

  // Dialogue box: click to dismiss (dialogue is short and skippable).
  dom.dialogueBox.addEventListener('click', () => {
    state.dialogue = null;
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') {
      const next = !state.muted;
      state.muted = next;
      setMuted(next);
      state.hint = next ? 'Sound off. Press M to hear the storm again.' : 'Sound on.';
    }
    if (event.key === 'Escape') {
      state.selected = null;
      state.dialogue = null;
    }
    if ((event.key === 'r' || event.key === 'R') && state.flags.won) {
      window.location.reload();
    }
  });

  // Called every frame by the main loop: arrive, then act.
  function update(dt) {
    const e = state.ember;
    if (!e.walking || e.targetX === null) return;
    const speed = 340; // px per second
    const dx = e.targetX - e.x;
    const step = speed * dt;
    if (Math.abs(dx) <= step) {
      e.x = e.targetX;
      e.walking = false;
      e.targetX = null;
      if (pending) {
        const hs = pending;
        pending = null;
        doAction(state, hs);
      }
    } else {
      e.x += Math.sign(dx) * step;
      e.facing = Math.sign(dx);
    }
  }

  return { update };
}
