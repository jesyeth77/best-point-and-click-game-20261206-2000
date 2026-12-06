// Ember & the Last Lantern — configuration.
// One painted cottage scene, five hotspots, a short story-driven puzzle chain.
// All geometry is in the 1280x860 logical view; the scene occupies the top 740
// pixels and the inventory strip the bottom 120.

export const VIEW = { width: 1280, height: 860 };
export const SCENE_HEIGHT = 740;
export const STRIP_HEIGHT = 120;

export const PALETTE = {
  wallTop: '#5a3d24',
  wallBottom: '#3c2716',
  floorTop: '#4a2f1a',
  floorBottom: '#2a1a0d',
  amberGlow: '#ffb347',
  emberWarm: '#ff8c42',
  stormSkyTop: '#0d2b3d',
  stormSkyBottom: '#123f52',
  stormSea: '#0a2233',
  rain: 'rgba(180, 220, 235, 0.45)',
  woodDark: '#2e1c0e',
  woodMid: '#5b3a1e',
  brass: '#c9a227',
  brassDark: '#8a6d1f',
  candle: '#f5e6c8',
  scarf: '#c0392b',
  apron: '#7d8c99',
  beard: '#e8e4da',
  dawnGold: '#ffd27d',
  dawnSkyTop: '#f7b733',
  dawnSkyBottom: '#fc4a1a',
};

// Hotspots. x/y/w/h is the click box; walkX is where Ember stops to use it.
export const HOTSPOTS = [
  {
    id: 'cabinet',
    name: 'Brass cabinet',
    x: 1046, y: 176, w: 190, h: 386,
    walkX: 1010,
    verbs: { look: 'Look', take: 'Open', talk: 'Look', use: 'Use' },
  },
  {
    id: 'window',
    name: 'Round window',
    x: 700, y: 118, w: 360, h: 360,
    walkX: 880,
    verbs: { look: 'Look', take: 'Look', talk: 'Look', use: 'Use' },
  },
  {
    id: 'lantern',
    name: 'Unlit lantern',
    x: 556, y: 528, w: 220, h: 130,
    walkX: 640,
    verbs: { look: 'Look', take: 'Take', talk: 'Look', use: 'Use' },
  },
  {
    id: 'keyhook',
    name: 'Brass key hook',
    x: 158, y: 268, w: 66, h: 66,
    walkX: 210,
    verbs: { look: 'Look', take: 'Take', talk: 'Look', use: 'Use' },
  },
  {
    id: 'bram',
    name: 'Old Bram',
    x: 326, y: 452, w: 210, h: 210,
    walkX: 560,
    verbs: { look: 'Look', take: 'Look', talk: 'Talk', use: 'Use' },
  },
];

// Inventory items. `icon` names the inline SVG symbol in index.html.
export const ITEMS = {
  jar: { id: 'jar', name: 'Empty Jar', icon: 'icon-jar', hint: 'Something living could fit in here.' },
  candle: { id: 'candle', name: 'Tallow Candle', icon: 'icon-candle', hint: 'A stub of candle. It will not light a lighthouse.' },
  key: { id: 'key', name: 'Brass Key', icon: 'icon-key', hint: 'Heavy, warm from the hook by the door.' },
  spectacles: { id: 'spectacles', name: 'Spectacles', icon: 'icon-spectacles', hint: "Bram's spectacles, round and smudged." },
  flint: { id: 'flint', name: 'Flint', icon: 'icon-flint', hint: 'A good flint. It only needs a spark and something to catch.' },
  fireflies: { id: 'fireflies', name: 'Jar of Fireflies', icon: 'icon-fireflies', hint: 'Living light, bottled. It hums against the glass.' },
};

// Where the characters stand when idle.
export const EMBER_HOME = { x: 640, y: 596 };
export const BRAM_SEAT = { x: 420, y: 560 };

// Seeded random (mulberry32) so ?shot= frames are deterministic.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
