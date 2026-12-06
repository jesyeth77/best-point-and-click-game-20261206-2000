// Ember & the Last Lantern — main loop.
// One canvas for the painted scene; the dialogue box and the inventory strip
// are DOM, so their text stays crisp in screenshots. In ?shot= mode the clock
// is frozen, so a shot frame is the same on every run.

import { ITEMS, SCENE_HEIGHT, VIEW } from './config.js';
import { createState, solvedCount } from './state.js';
import { drawScene } from './render.js';
import { bindInput } from './input.js';
import { applyShot, readShotFromURL } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const dialogueBox = document.getElementById('dialogue');
const dialogueSpeaker = document.getElementById('dialogue-speaker');
const dialogueText = document.getElementById('dialogue-text');
const strip = document.getElementById('inventory');
const hintLine = document.getElementById('hint');
const verbLabel = document.getElementById('verb-label');
const statusLine = document.getElementById('status');

const { shot, seed } = readShotFromURL();
const state = createState(seed);
if (shot) applyShot(state, shot);

const input = bindInput(canvas, state, { dialogueBox, verbLabel });
const SHOT_TIME = 1400; // ms: frozen clock for deterministic shots
let last = performance.now();

function renderInventory() {
  strip.innerHTML = '';
  for (const id of state.inventory) {
    const item = ITEMS[id];
    const chip = document.createElement('button');
    chip.className = `inv-item${state.selected === id ? ' selected' : ''}`;
    chip.setAttribute('aria-label', item.name);
    chip.title = item.hint;
    chip.innerHTML = `<svg class="inv-icon" aria-hidden="true"><use href="#${item.icon}"></use></svg><span>${item.name}</span>`;
    chip.addEventListener('click', () => {
      state.selected = state.selected === id ? null : id;
      renderInventory();
    });
    strip.appendChild(chip);
  }
  const count = document.createElement('div');
  count.className = 'inv-count';
  count.textContent = state.flags.won
    ? `The light is back — ${solvedCount(state)}/6 puzzles, ${Math.round(state.elapsed)}s. Press R to play again.`
    : `${solvedCount(state)}/6 puzzles solved`;
  strip.appendChild(count);
}

function renderDialogue() {
  if (state.dialogue) {
    dialogueSpeaker.textContent = state.dialogue.speaker;
    dialogueText.textContent = state.dialogue.text;
    dialogueBox.style.display = 'block';
  } else {
    dialogueBox.style.display = 'none';
  }
  hintLine.textContent = state.hint || '';
  statusLine.textContent = state.dialogue
    ? `${state.dialogue.speaker}: ${state.dialogue.text}`
    : 'Ember stands in the keeper’s cottage. The lamp is out.';
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = shot ? SHOT_TIME : now;
  if (!shot) state.elapsed += dt;
  input.update(dt);
  drawScene(ctx, state, time);
  renderInventory();
  renderDialogue();
  requestAnimationFrame(frame);
}

renderInventory();
requestAnimationFrame(frame);
