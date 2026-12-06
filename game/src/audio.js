// Ember & the Last Lantern — sound.
// Everything is synthesised with WebAudio: no audio files, no network.
// A soft chime on pickup, a shimmer at the window, a warm chord on the win,
// and a low storm rumble underneath. M mutes. All of it is guarded so the
// game still runs in a headless browser with no audio device.

let ctx = null;
let stormNodes = null;
let muted = false;

function ensureCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const c = ensureCtx();
  if (!c || muted) return;
  try {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, c.currentTime + at);
    g.gain.linearRampToValueAtTime(gain, c.currentTime + at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + dur);
    osc.connect(g).connect(c.destination);
    osc.start(c.currentTime + at);
    osc.stop(c.currentTime + at + dur + 0.05);
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}

export function setMuted(m) {
  muted = m;
  if (muted) stopStorm();
}

export function isMuted() {
  return muted;
}

// A short two-note chime when Ember picks something up.
export function playPickup() {
  tone(880, 0, 0.25, 'sine', 0.1);
  tone(1318.5, 0.09, 0.35, 'sine', 0.08);
}

// A bright shimmer when the fireflies are caught.
export function playShimmer() {
  tone(1568, 0, 0.3, 'triangle', 0.07);
  tone(2093, 0.08, 0.3, 'triangle', 0.06);
  tone(2637, 0.16, 0.45, 'triangle', 0.05);
}

// A warm major chord when the lamp relights.
export function playWin() {
  tone(523.25, 0, 0.9, 'sine', 0.1);
  tone(659.25, 0.05, 0.9, 'sine', 0.09);
  tone(783.99, 0.1, 1.1, 'sine', 0.09);
  tone(1046.5, 0.18, 1.2, 'sine', 0.07);
}

// A single soft knock when a door or cabinet opens.
export function playKnock() {
  tone(196, 0, 0.18, 'triangle', 0.12);
  tone(147, 0.08, 0.22, 'triangle', 0.09);
}

// Low storm rumble: looped filtered noise, very quiet, started on first click.
export function startStorm() {
  const c = ensureCtx();
  if (!c || muted || stormNodes) return;
  try {
    const len = c.sampleRate * 2;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 140;
    const g = c.createGain();
    g.gain.value = 0.035;
    src.connect(filter).connect(g).connect(c.destination);
    src.start();
    stormNodes = { src, g };
  } catch {
    stormNodes = null;
  }
}

export function stopStorm() {
  if (!stormNodes) return;
  try {
    stormNodes.src.stop();
  } catch {
    // Already stopped.
  }
  stormNodes = null;
}
