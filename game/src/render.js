// Ember & the Last Lantern — painting the scene.
// Everything is drawn in code on one canvas: warm amber cottage interior
// against a deep teal storm outside the round window. No external images.

import { HOTSPOTS, PALETTE, SCENE_HEIGHT, VIEW, makeRng } from './config.js';

// --- small drawing helpers -------------------------------------------------

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
}

function vgrad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

// --- the room ---------------------------------------------------------------

function drawRoom(ctx) {
  ctx.fillStyle = vgrad(ctx, 0, 0, 0, SCENE_HEIGHT, [
    [0, PALETTE.wallTop],
    [1, PALETTE.wallBottom],
  ]);
  ctx.fillRect(0, 0, VIEW.width, SCENE_HEIGHT);
  // Wooden floor.
  ctx.fillStyle = vgrad(ctx, 0, 620, 0, SCENE_HEIGHT, [
    [0, PALETTE.floorTop],
    [1, PALETTE.floorBottom],
  ]);
  ctx.fillRect(0, 620, VIEW.width, SCENE_HEIGHT - 620);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 648; y < SCENE_HEIGHT; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  // Warm hearth glow washing the left wall.
  const glow = ctx.createRadialGradient(190, 520, 20, 190, 520, 420);
  glow.addColorStop(0, 'rgba(255, 179, 71, 0.28)');
  glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIEW.width, SCENE_HEIGHT);
}

// --- the round window: storm sea, lighthouse, rain --------------------------

function drawWindow(ctx, state, time, rng) {
  const cx = 880;
  const cy = 298;
  const r = 170;
  const dawn = state.flags.lanternLit;
  // Storm sky (or dawn gold once the lamp is lit).
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = dawn
    ? vgrad(ctx, cx, cy - r, cx, cy + r, [[0, PALETTE.dawnSkyTop], [1, PALETTE.dawnSkyBottom]])
    : vgrad(ctx, cx, cy - r, cx, cy + r, [[0, PALETTE.stormSkyTop], [1, PALETTE.stormSkyBottom]]);
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Clouds.
  ctx.fillStyle = dawn ? 'rgba(255, 220, 150, 0.5)' : 'rgba(6, 20, 30, 0.55)';
  for (let i = 0; i < 5; i += 1) {
    const bx = cx - 150 + i * 62 + Math.sin(time * 0.0002 + i * 2.1) * 8;
    const by = cy - 118 + (i % 2) * 26;
    ellipse(ctx, bx, by, 52, 18);
    ctx.fill();
  }
  // Sea.
  ctx.fillStyle = dawn ? '#e8873a' : PALETTE.stormSea;
  ctx.fillRect(cx - r, cy + 62, r * 2, r);
  ctx.strokeStyle = dawn ? 'rgba(255, 240, 200, 0.7)' : 'rgba(140, 200, 220, 0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    const wy = cy + 84 + i * 24;
    ctx.beginPath();
    for (let x = cx - r; x <= cx + r; x += 14) {
      const yy = wy + Math.sin(x * 0.045 + time * 0.0016 + i * 1.7) * 5;
      if (x === cx - r) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Lighthouse on its rock, dark against the sky.
  ctx.fillStyle = dawn ? '#5a2d12' : '#06121c';
  ctx.beginPath();
  ctx.moveTo(cx - 92, cy + 150);
  ctx.lineTo(cx - 58, cy + 96);
  ctx.lineTo(cx - 46, cy + 96);
  ctx.lineTo(cx - 40, cy + 30);
  ctx.lineTo(cx - 18, cy + 30);
  ctx.lineTo(cx - 12, cy + 96);
  ctx.lineTo(cx + 6, cy + 96);
  ctx.lineTo(cx + 34, cy + 150);
  ctx.closePath();
  ctx.fill();
  // The lamp room: dark while the lamp is out, blazing once lit.
  ctx.fillStyle = dawn ? '#fff3b0' : '#0a1a26';
  ctx.fillRect(cx - 36, cy + 8, 30, 22);
  if (dawn) {
    const beam = ctx.createRadialGradient(cx - 21, cy + 19, 4, cx - 21, cy + 19, 120);
    beam.addColorStop(0, 'rgba(255, 240, 170, 0.9)');
    beam.addColorStop(1, 'rgba(255, 240, 170, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  // Rain, seeded so a shot frame is always the same.
  if (!dawn) {
    ctx.strokeStyle = PALETTE.rain;
    ctx.lineWidth = 2;
    const rainRng = makeRng(state.seed * 7919 + 13);
    for (let i = 0; i < 42; i += 1) {
      const rx = cx - r + rainRng() * r * 2;
      const ry = cy - r + rainRng() * r * 2;
      const fall = (time * 0.55 + i * 37) % 340;
      const y = cy - r + ((ry - (cy - r) + fall) % 340);
      if (Math.abs(rx - cx) > 165 || Math.abs(y - cy) > 165) continue;
      ctx.beginPath();
      ctx.moveTo(rx, y);
      ctx.lineTo(rx - 5, y + 16);
      ctx.stroke();
    }
  }
  ctx.restore();
  // Brass window frame + crossbars.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
}

// --- the hearth ---------------------------------------------------------------

function drawHearth(ctx, time) {
  // Stone surround.
  ctx.fillStyle = '#4c4a48';
  rr(ctx, 96, 400, 210, 220, 10);
  ctx.fill();
  ctx.fillStyle = '#33312f';
  rr(ctx, 128, 448, 146, 172, 8);
  ctx.fill();
  // Fire: layered teardrops that flicker with time.
  const flick = Math.sin(time * 0.012) * 6 + Math.sin(time * 0.029 + 1.3) * 4;
  const fx = 201;
  const fy = 600;
  ctx.fillStyle = '#ff6b1a';
  ctx.beginPath();
  ctx.moveTo(fx - 42, fy);
  ctx.quadraticCurveTo(fx - 46, fy - 74 + flick, fx, fy - 108 + flick);
  ctx.quadraticCurveTo(fx + 46, fy - 74 + flick, fx + 42, fy);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffc93c';
  ctx.beginPath();
  ctx.moveTo(fx - 26, fy);
  ctx.quadraticCurveTo(fx - 28, fy - 52 + flick, fx, fy - 76 + flick);
  ctx.quadraticCurveTo(fx + 28, fy - 52 + flick, fx + 26, fy);
  ctx.closePath();
  ctx.fill();
  // Logs.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(fx - 38, fy - 4);
  ctx.lineTo(fx + 38, fy - 14);
  ctx.moveTo(fx - 38, fy - 14);
  ctx.lineTo(fx + 38, fy - 4);
  ctx.stroke();
  ctx.lineCap = 'butt';
}

// --- the brass cabinet ---------------------------------------------------------

function drawCabinet(ctx, state) {
  const open = state.flags.cabinetOpen;
  ctx.fillStyle = PALETTE.woodMid;
  rr(ctx, 1046, 176, 190, 386, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  rr(ctx, 1046, 176, 190, 386, 8);
  ctx.stroke();
  if (!open) {
    // Closed doors + brass padlock.
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1141, 176);
    ctx.lineTo(1141, 562);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    rr(ctx, 1126, 356, 30, 36, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(1141, 356, 11, Math.PI, 0);
    ctx.stroke();
  } else {
    // Open: shelves with the spectacles and the flint, glowing faintly.
    ctx.fillStyle = '#1d1208';
    rr(ctx, 1058, 190, 166, 358, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(1058, 320, 166, 8);
    ctx.fillRect(1058, 448, 166, 8);
    // Spectacles on the top shelf, until Ember takes them.
    if (!state.flags.hasSpectacles) {
      ctx.strokeStyle = '#d8c98a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(1108, 272, 17, 0, Math.PI * 2);
      ctx.arc(1152, 272, 17, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(1125, 272);
      ctx.lineTo(1135, 272);
      ctx.stroke();
    }
    // Flint on the middle shelf, until Ember takes it.
    if (!state.flags.hasFlint) {
      ctx.fillStyle = '#6f6f6f';
      ctx.beginPath();
      ctx.moveTo(1100, 420);
      ctx.lineTo(1136, 404);
      ctx.lineTo(1152, 430);
      ctx.lineTo(1112, 440);
      ctx.closePath();
      ctx.fill();
    }
    const glow = ctx.createRadialGradient(1141, 370, 10, 1141, 370, 130);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.22)');
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(1046, 176, 190, 386);
  }
}

// --- the door and the brass key hook -------------------------------------------

function drawDoor(ctx, state) {
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, 28, 196, 128, 372, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    rr(ctx, 44, 220 + i * 116, 96, 92, 6);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, 140, 390, 7, 7);
  ctx.fill();
  // The hook beside the door — and the key, while it still hangs there.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(191, 296, 12, Math.PI * 0.15, Math.PI * 1.15);
  ctx.stroke();
  if (!state.flags.hasKey) {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(191, 318, 8, 0, Math.PI * 2);
    ctx.moveTo(191, 326);
    ctx.lineTo(191, 346);
    ctx.moveTo(183, 338);
    ctx.lineTo(191, 338);
    ctx.moveTo(183, 346);
    ctx.lineTo(191, 346);
    ctx.stroke();
  }
}

// --- the table and the lantern ---------------------------------------------------

function drawTableLantern(ctx, state) {
  // Table.
  ctx.fillStyle = PALETTE.woodMid;
  rr(ctx, 540, 600, 260, 26, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(566, 626, 16, 94);
  ctx.fillRect(758, 626, 16, 94);
  const lit = state.flags.lanternLit;
  const lx = 668;
  const ly = 528;
  if (lit) {
    const glow = ctx.createRadialGradient(lx, ly, 8, lx, ly, 240);
    glow.addColorStop(0, 'rgba(255, 210, 125, 0.55)');
    glow.addColorStop(1, 'rgba(255, 210, 125, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(380, 280, 580, 440);
  }
  // Lantern body.
  ctx.fillStyle = '#20262b';
  rr(ctx, lx - 34, ly - 6, 68, 74, 10);
  ctx.fill();
  ctx.fillStyle = lit ? '#ffe9a8' : '#3a444c';
  rr(ctx, lx - 24, ly + 6, 48, 48, 8);
  ctx.fill();
  if (lit) {
    ctx.fillStyle = '#fff6cf';
    ellipse(ctx, lx, ly + 30, 10, 18);
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(lx, ly - 8, 16, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  rr(ctx, lx - 40, ly + 68, 80, 8, 4);
  ctx.fill();
}

// --- Old Bram, asleep in his chair ----------------------------------------------

function drawBram(ctx, state, time) {
  const awake = state.flags.talkedToBram;
  // Armchair.
  ctx.fillStyle = '#5d2f1d';
  rr(ctx, 326, 520, 210, 140, 16);
  ctx.fill();
  ctx.fillStyle = '#6e3a24';
  rr(ctx, 326, 452, 210, 110, 16);
  ctx.fill();
  ctx.fillStyle = '#4a2415';
  rr(ctx, 326, 520, 24, 140, 10);
  ctx.fill();
  rr(ctx, 512, 520, 24, 140, 10);
  ctx.fill();
  // Hunched body, shawl over the shoulders.
  ctx.fillStyle = '#7a6a58';
  ellipse(ctx, 431, 560, 62, 58);
  ctx.fill();
  ctx.fillStyle = '#8a7a66';
  ellipse(ctx, 431, 596, 56, 40);
  ctx.fill();
  // Head + nightcap.
  ctx.fillStyle = '#d9b48f';
  ellipse(ctx, 431, 500, 34, 36);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(397, 492);
  ctx.quadraticCurveTo(431, 452, 465, 492);
  ctx.quadraticCurveTo(448, 470, 431, 476);
  ctx.quadraticCurveTo(414, 470, 397, 492);
  ctx.closePath();
  ctx.fill();
  // The great white beard.
  ctx.fillStyle = PALETTE.beard;
  ctx.beginPath();
  ctx.moveTo(404, 516);
  ctx.quadraticCurveTo(431, 512, 458, 516);
  ctx.quadraticCurveTo(452, 566, 431, 584);
  ctx.quadraticCurveTo(410, 566, 404, 516);
  ctx.closePath();
  ctx.fill();
  if (awake) {
    // Awake: eyes open, looking at Ember.
    ctx.fillStyle = '#1c1c1c';
    ellipse(ctx, 419, 498, 4, 5);
    ctx.fill();
    ellipse(ctx, 443, 498, 4, 5);
    ctx.fill();
  } else {
    // Asleep: closed eyes + a slow floating "Z".
    ctx.strokeStyle = '#1c1c1c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(413, 498);
    ctx.lineTo(425, 498);
    ctx.moveTo(437, 498);
    ctx.lineTo(449, 498);
    ctx.stroke();
    const zFloat = Math.sin(time * 0.0012) * 6;
    ctx.fillStyle = 'rgba(220, 225, 235, 0.85)';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('z', 486, 452 + zFloat);
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText('z', 500, 428 + zFloat);
  }
}

// --- Ember, the player ------------------------------------------------------------

function drawEmber(ctx, state, time) {
  const e = state.ember;
  const bob = e.walking ? Math.sin(time * 0.02) * 3 : Math.sin(time * 0.002) * 1.5;
  const x = e.x;
  const y = e.y + bob;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, x, 668, 44, 10);
  ctx.fill();
  // Cloak.
  ctx.fillStyle = '#2f5d5a';
  ctx.beginPath();
  ctx.moveTo(x - 34, 664);
  ctx.quadraticCurveTo(x - 40, 596, x - 16, 578);
  ctx.lineTo(x + 16, 578);
  ctx.quadraticCurveTo(x + 40, 596, x + 34, 664);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = PALETTE.apron;
  ctx.beginPath();
  ctx.moveTo(x - 18, 596);
  ctx.lineTo(x + 18, 596);
  ctx.lineTo(x + 24, 664);
  ctx.lineTo(x - 24, 664);
  ctx.closePath();
  ctx.fill();
  // Head + hair bun.
  ctx.fillStyle = '#d9b48f';
  ellipse(ctx, x, 556, 22, 24);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(x, 548, 22, Math.PI, 0);
  ctx.fill();
  ellipse(ctx, x, 528, 9, 9);
  ctx.fill();
  // The red scarf — Ember's signature.
  ctx.fillStyle = PALETTE.scarf;
  ctx.beginPath();
  ctx.moveTo(x - 24, 574);
  ctx.quadraticCurveTo(x, 566, x + 24, 574);
  ctx.lineTo(x + 20, 590);
  ctx.quadraticCurveTo(x, 584, x - 20, 590);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.scarf;
  ctx.beginPath();
  ctx.moveTo(x + 14 * e.facing, 584);
  ctx.quadraticCurveTo(x + 34 * e.facing, 596 + bob * 2, x + 26 * e.facing, 616);
  ctx.quadraticCurveTo(x + 12 * e.facing, 604, x + 14 * e.facing, 584);
  ctx.closePath();
  ctx.fill();
}

// --- fireflies at the window ---------------------------------------------------------

function drawFireflies(ctx, state, time) {
  const cx = 880;
  const cy = 298;
  const rng = makeRng(state.seed * 31 + 7);
  const count = state.flags.firefliesCaught ? 9 : 14;
  for (let i = 0; i < count; i += 1) {
    const ang = rng() * Math.PI * 2;
    const rad = 40 + rng() * 110;
    const px = cx + Math.cos(ang) * rad + Math.sin(time * 0.001 + i * 1.9) * 10;
    const py = cy + Math.sin(ang) * rad * 0.8 + Math.cos(time * 0.0013 + i * 2.7) * 8;
    if (Math.abs(px - cx) > 160 || Math.abs(py - cy) > 160) continue;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(time * 0.002 + i));
    const glow = ctx.createRadialGradient(px, py, 1, px, py, 16);
    glow.addColorStop(0, `rgba(190, 255, 120, ${0.9 * tw})`);
    glow.addColorStop(1, 'rgba(190, 255, 120, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8ff9e';
    ellipse(ctx, px, py, 3, 3);
    ctx.fill();
  }
  // The jar, glowing on the sill, once the fireflies are caught.
  if (state.flags.firefliesCaught) {
    const jx = cx - 14;
    const jy = cy + 128;
    ctx.fillStyle = 'rgba(190, 255, 120, 0.35)';
    ellipse(ctx, jx, jy, 26, 30);
    ctx.fill();
    ctx.strokeStyle = '#e8f5d0';
    ctx.lineWidth = 3;
    rr(ctx, jx - 18, jy - 26, 36, 52, 8);
    ctx.stroke();
  }
}

// --- dawn wash + hover glow + the full frame --------------------------------------------

function drawDawnWash(ctx, state) {
  if (!state.flags.lanternLit) return;
  const wash = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wash.addColorStop(0, 'rgba(255, 210, 125, 0.16)');
  wash.addColorStop(1, 'rgba(255, 180, 90, 0.10)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, VIEW.width, SCENE_HEIGHT);
}

function drawHoverGlow(ctx, state) {
  if (!state.hover) return;
  const hs = HOTSPOTS.find((h) => h.id === state.hover);
  if (!hs) return;
  const cx = hs.x + hs.w / 2;
  const cy = hs.y + hs.h / 2;
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(hs.w, hs.h) * 0.7);
  glow.addColorStop(0, 'rgba(255, 210, 125, 0.30)');
  glow.addColorStop(1, 'rgba(255, 210, 125, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(hs.x - 40, hs.y - 40, hs.w + 80, hs.h + 80);
  ctx.strokeStyle = 'rgba(255, 220, 140, 0.85)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  rr(ctx, hs.x, hs.y, hs.w, hs.h, 12);
  ctx.stroke();
  ctx.setLineDash([]);
}

// The whole painted frame, in draw order: room, window, hearth, furniture,
// characters, fireflies, dawn wash, hover glow.
export function drawScene(ctx, state, time) {
  ctx.clearRect(0, 0, VIEW.width, SCENE_HEIGHT);
  drawRoom(ctx);
  drawWindow(ctx, state, time);
  drawHearth(ctx, time);
  drawDoor(ctx, state);
  drawCabinet(ctx, state);
  drawTableLantern(ctx, state);
  drawBram(ctx, state, time);
  drawEmber(ctx, state, time);
  drawFireflies(ctx, state, time);
  drawDawnWash(ctx, state);
  drawHoverGlow(ctx, state);
}
