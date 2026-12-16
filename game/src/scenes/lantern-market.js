// Chapter I: The Lantern Tide Market. A floating night market on a canal at dusk: a
// moonlit skyline strung with paper lanterns, a fruit boat under a woven canopy, a cat on
// the dock and a heron on its post. The canal reflects the *unchanged* skyline on both
// sides, so a changed lantern or window betrays itself against its own reflection.

import { createRng } from '../rng.js';
import { SCENE_W as W, SCENE_H as H } from '../config.js';
import {
  makeCanvas, linear, radial, glow, bloom, vignette, grain, star, cordPoint, drawCord,
  paperLantern, shade, reflect,
} from '../paint-kit.js';

const SEED = 1216;
const HORIZON = 272;
const LANTERN_HUES = ['#ff6a3d', '#ff9a3c', '#ffc857', '#ff5577'];
const CORDS = [
  { x0: -10, y0: 34, x1: 322, y1: 58, sag: 64, count: 8 },
  { x0: 300, y0: 54, x1: 626, y1: 30, sag: 56, count: 7 },
];
const JADE_LANTERN = { cord: 0, index: 5 };
const MOON = { x: 500, y: 64, r: 30 };
const CLOCK = { x: 70, y: 148, r: 15 };
const TEA_WINDOW = { x: 439, y: 206, r: 10 };

function lanternAt(cord, index) {
  const c = CORDS[cord];
  return cordPoint(c.x0, c.y0, c.x1, c.y1, c.sag, (index + 0.5) / c.count);
}

const jade = lanternAt(JADE_LANTERN.cord, JADE_LANTERN.index);

export const lanternMarket = {
  id: 'lantern-market',
  chapter: 'I',
  title: 'The Lantern Tide Market',
  blurb: 'Dusk on the canal. The water remembers the true skyline.',
  tip: 'Tip: the canal reflects the unchanged skyline on both sides.',
  timeSec: 95,
  accent: '#ffb347',
  diffs: [
    { id: 'jade-lantern', side: 'L', x: Math.round(jade.x), y: Math.round(jade.y + 17), r: 30, note: 'A lantern burns jade' },
    { id: 'clock-hands', side: 'R', x: CLOCK.x, y: CLOCK.y, r: 22, note: 'The tower clock moved on' },
    { id: 'tea-window', side: 'L', x: TEA_WINDOW.x, y: TEA_WINDOW.y, r: 20, note: 'A moon window went dark' },
    { id: 'bow-pennant', side: 'R', x: 197, y: 233, r: 22, note: 'The bow pennant is gone' },
    { id: 'top-peach', side: 'L', x: 223, y: 283, r: 18, note: 'Someone ate the top peach' },
    { id: 'cat-tail', side: 'R', x: 104, y: 381, r: 23, note: 'The cat curled its tail' },
    { id: 'heron-gaze', side: 'R', x: 566, y: 242, r: 22, note: 'The heron looks the other way' },
  ],
  paint(ctx, has) {
    const rng = createRng(SEED + 7);
    const upper = makeCanvas(W, HORIZON);
    paintSkyline(upper.getContext('2d'), has);
    const truth = makeCanvas(W, HORIZON);
    paintSkyline(truth.getContext('2d'), () => false);

    ctx.drawImage(upper, 0, 0);
    paintCanal(ctx, truth, rng);
    paintMist(ctx, rng);
    paintFarBoat(ctx);
    paintFruitBoat(ctx, has);
    paintHeronPost(ctx, has);
    paintDock(ctx, has, rng);
    paintFireflies(ctx, rng);
    bloom(ctx, W, H, 9, 0.42);
    vignette(ctx, W, H, 0.5, '8,4,20');
    grain(ctx, rng, W, H, 9);
  },
};

// ---- above the waterline (also painted once more, unchanged, for the reflection) ----

function paintSkyline(ctx, has) {
  const rng = createRng(SEED);
  ctx.fillStyle = linear(ctx, 0, 0, 0, HORIZON, [
    [0, '#0a0c2b'],
    [0.45, '#2b1a52'],
    [0.78, '#7a2f63'],
    [1, '#f0875a'],
  ]);
  ctx.fillRect(0, 0, W, HORIZON);
  for (let i = 0; i < 150; i++) {
    const x = rng.range(0, W);
    const y = rng.range(0, 175);
    star(ctx, x, y, rng.range(0.3, 1.5), rng.range(0.25, 0.95) * (1 - y / 220));
  }
  paintMoon(ctx, rng);
  paintClouds(ctx, rng);

  // Far hills, then a row of rooftops with lit windows.
  ctx.fillStyle = linear(ctx, 0, 190, 0, HORIZON, [[0, '#4a2a5e'], [1, '#2a1638']]);
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  for (let x = 0; x <= W; x += 8) ctx.lineTo(x, 214 + Math.sin(x * 0.012) * 14 + Math.sin(x * 0.041 + 1) * 6);
  ctx.lineTo(W, HORIZON);
  ctx.fill();

  let x = -10;
  while (x < W) {
    const w = rng.range(34, 62);
    const top = rng.range(178, 226);
    house(ctx, rng, x, w, top, rng.pick(['#2a1733', '#331b3d', '#251430']));
    x += w - rng.range(2, 8);
  }
  clockTower(ctx, has);
  teaHouse(ctx, has);

  // Haze where the city meets the water.
  ctx.fillStyle = linear(ctx, 0, HORIZON - 40, 0, HORIZON, [[0, 'rgba(255,140,90,0)'], [1, 'rgba(255,140,90,0.35)']]);
  ctx.fillRect(0, HORIZON - 40, W, 40);
  pennants(ctx, 150, 214, 380, 222, 22);
  pennants(ctx, 482, 220, 600, 212, 18);

  for (let ci = 0; ci < CORDS.length; ci++) {
    const c = CORDS[ci];
    drawCord(ctx, c.x0, c.y0, c.x1, c.y1, c.sag);
    for (let i = 0; i < c.count; i++) {
      const p = lanternAt(ci, i);
      const hue = rng.pick(LANTERN_HUES);
      const isJade = ci === JADE_LANTERN.cord && i === JADE_LANTERN.index && has('jade-lantern');
      paperLantern(ctx, p.x, p.y, 1, isJade ? '#38e0a0' : hue);
    }
  }
}

/** A string of little shop pennants sagging between two rooftops. */
function pennants(ctx, x0, y0, x1, y1, sag) {
  drawCord(ctx, x0, y0, x1, y1, sag, 'rgba(30,14,20,0.8)', 0.8);
  const colors = ['#ff5a5a', '#ffd166', '#5ad1c8', '#ff8fb1', '#f6f0e0'];
  const n = Math.floor((x1 - x0) / 11);
  for (let i = 1; i < n; i++) {
    const p = cordPoint(x0, y0, x1, y1, sag, i / n);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(p.x - 3.2, p.y);
    ctx.lineTo(p.x + 3.2, p.y);
    ctx.lineTo(p.x, p.y + 7);
    ctx.fill();
  }
}

function paintMoon(ctx, rng) {
  glow(ctx, MOON.x, MOON.y, 120, '#ffd9a8', 0.5);
  ctx.fillStyle = radial(ctx, MOON.x - 10, MOON.y - 10, 2, MOON.r * 1.3, [[0, '#fffbea'], [0.7, '#f6dfb0'], [1, '#d8b27a']]);
  ctx.beginPath();
  ctx.arc(MOON.x, MOON.y, MOON.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(170,130,90,0.22)';
  for (let i = 0; i < 7; i++) {
    const a = rng.range(0, Math.PI * 2);
    const d = rng.range(0, MOON.r * 0.7);
    ctx.beginPath();
    ctx.arc(MOON.x + Math.cos(a) * d, MOON.y + Math.sin(a) * d, rng.range(2, 6), 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintClouds(ctx, rng) {
  for (let i = 0; i < 6; i++) {
    const cx = rng.range(-40, W + 40);
    const cy = rng.range(60, 165);
    const len = rng.range(90, 190);
    ctx.fillStyle = linear(ctx, 0, cy - 8, 0, cy + 8, [[0, 'rgba(120,70,140,0.0)'], [0.6, 'rgba(150,80,150,0.32)'], [1, 'rgba(255,150,120,0.28)']]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, len, rng.range(5, 10), 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function house(ctx, rng, x, w, top, color) {
  ctx.fillStyle = linear(ctx, x, 0, x + w, 0, [[0, shade(color, 0.12)], [1, shade(color, -0.2)]]);
  ctx.fillRect(x, top, w, HORIZON - top);
  // Upturned eaves with rows of roof tiles and a rim of lantern light along the edge.
  ctx.fillStyle = shade(color, -0.4);
  ctx.beginPath();
  ctx.moveTo(x - 7, top + 3);
  ctx.quadraticCurveTo(x + w * 0.2, top - 2, x + w * 0.3, top - 11);
  ctx.lineTo(x + w * 0.7, top - 11);
  ctx.quadraticCurveTo(x + w * 0.8, top - 2, x + w + 7, top + 3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 0.6;
  for (let k = 1; k < 4; k++) {
    const yy = top - 11 + k * 3.4;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.3 - k * 3, yy);
    ctx.lineTo(x + w * 0.7 + k * 3, yy);
    ctx.stroke();
  }
  for (let tx = x + w * 0.3; tx < x + w * 0.7; tx += 3.5) {
    ctx.beginPath();
    ctx.moveTo(tx, top - 11);
    ctx.lineTo(tx + (tx - x - w / 2) * 0.25, top + 1);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,170,110,0.45)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x - 7, top + 3);
  ctx.quadraticCurveTo(x + w * 0.2, top - 2, x + w * 0.3, top - 11);
  ctx.stroke();
  // Shoji windows: lit paper panes split by dark lattice.
  for (let wy = top + 9; wy < HORIZON - 12; wy += 15) {
    for (let wx = x + 6; wx < x + w - 9; wx += 12) {
      const lit = rng.chance(0.42);
      const warm = rng.pick(['#ffcf7a', '#ffb35c', '#ffe3a3']);
      if (!lit) continue;
      ctx.fillStyle = warm;
      ctx.fillRect(wx, wy, 6, 8);
      ctx.fillStyle = 'rgba(60,24,20,0.7)';
      ctx.fillRect(wx + 2.6, wy, 0.8, 8);
      ctx.fillRect(wx, wy + 3.6, 6, 0.8);
      glow(ctx, wx + 3, wy + 4, 10, warm, 0.28);
    }
  }
  // Some houses have a wooden balcony lit from below.
  const balcony = rng.chance(0.45);
  const by = top + rng.range(16, 30);
  if (balcony && by < HORIZON - 20) {
    ctx.fillStyle = 'rgba(255,170,90,0.18)';
    ctx.fillRect(x - 2, by + 4, w + 4, 8);
    ctx.fillStyle = '#1e0e14';
    ctx.fillRect(x - 3, by, w + 6, 2);
    ctx.fillRect(x - 3, by + 7, w + 6, 1.4);
    for (let bx = x - 2; bx < x + w + 3; bx += 4) ctx.fillRect(bx, by, 1, 8);
  }
}

function clockTower(ctx, has) {
  const body = '#2b1838';
  const cx = CLOCK.x;
  const top = CLOCK.y - 24;
  ctx.fillStyle = body;
  ctx.fillRect(cx - 22, top, 44, HORIZON - top);
  ctx.fillStyle = shade(body, -0.35);
  ctx.beginPath();
  ctx.moveTo(cx - 30, top + 4);
  ctx.quadraticCurveTo(cx, top - 8, cx, top - 36);
  ctx.quadraticCurveTo(cx, top - 8, cx + 30, top + 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffcf7a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, top - 36);
  ctx.lineTo(cx, top - 48);
  ctx.stroke();
  glow(ctx, CLOCK.x, CLOCK.y, 40, '#ffe2a6', 0.5);
  ctx.fillStyle = radial(ctx, CLOCK.x - 4, CLOCK.y - 4, 1, CLOCK.r, [[0, '#fff8e2'], [1, '#e9c88a']]);
  ctx.beginPath();
  ctx.arc(CLOCK.x, CLOCK.y, CLOCK.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a3418';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#5a3418';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillRect(CLOCK.x + Math.cos(a) * 11.5 - 0.8, CLOCK.y + Math.sin(a) * 11.5 - 0.8, 1.6, 1.6);
  }
  const hour = (9 / 12) * Math.PI * 2 - Math.PI / 2;
  const minute = (has('clock-hands') ? 0.5 : 0) * Math.PI * 2 - Math.PI / 2;
  hand(ctx, hour, 7, 2.4);
  hand(ctx, minute, 11.5, 1.5);
  // Arched windows down the shaft.
  for (let y = CLOCK.y + 34; y < 250; y += 26) {
    ctx.fillStyle = '#ffcf7a';
    ctx.beginPath();
    ctx.arc(cx, y, 4, Math.PI, 0);
    ctx.lineTo(cx + 4, y + 9);
    ctx.lineTo(cx - 4, y + 9);
    ctx.fill();
    glow(ctx, cx, y + 3, 12, '#ffcf7a', 0.3);
  }
}

function hand(ctx, angle, len, width) {
  ctx.strokeStyle = '#2a160a';
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(CLOCK.x, CLOCK.y);
  ctx.lineTo(CLOCK.x + Math.cos(angle) * len, CLOCK.y + Math.sin(angle) * len);
  ctx.stroke();
}

function teaHouse(ctx, has) {
  const body = '#3a1d3a';
  ctx.fillStyle = body;
  ctx.fillRect(404, 176, 70, HORIZON - 176);
  ctx.fillStyle = '#1d0c1e';
  for (const [top, span] of [[176, 50], [150, 36]]) {
    ctx.beginPath();
    ctx.moveTo(439 - span - 8, top + 4);
    ctx.quadraticCurveTo(439 - span * 0.6, top - 1, 439 - span * 0.5, top - 14);
    ctx.lineTo(439 + span * 0.5, top - 14);
    ctx.quadraticCurveTo(439 + span * 0.6, top - 1, 439 + span + 8, top + 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = body;
  ctx.fillRect(418, 150, 42, 26);
  const dark = has('tea-window');
  ctx.fillStyle = dark ? '#1a0b1c' : '#ffd27a';
  ctx.beginPath();
  ctx.arc(TEA_WINDOW.x, TEA_WINDOW.y, TEA_WINDOW.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#140812';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(TEA_WINDOW.x - TEA_WINDOW.r, TEA_WINDOW.y);
  ctx.lineTo(TEA_WINDOW.x + TEA_WINDOW.r, TEA_WINDOW.y);
  ctx.moveTo(TEA_WINDOW.x, TEA_WINDOW.y - TEA_WINDOW.r);
  ctx.lineTo(TEA_WINDOW.x, TEA_WINDOW.y + TEA_WINDOW.r);
  ctx.stroke();
  if (!dark) glow(ctx, TEA_WINDOW.x, TEA_WINDOW.y, 26, '#ffc45e', 0.55);
  // A lit doorway and two banners.
  ctx.fillStyle = '#ffb85c';
  ctx.fillRect(431, 240, 16, 32);
  glow(ctx, 439, 258, 28, '#ffb85c', 0.4);
  ctx.fillStyle = '#c23a3a';
  ctx.fillRect(410, 186, 7, 30);
  ctx.fillRect(461, 186, 7, 30);
}

// ---- the canal ----

function paintCanal(ctx, truth, rng) {
  ctx.fillStyle = linear(ctx, 0, HORIZON, 0, H, [[0, '#3a1d4a'], [0.5, '#170f30'], [1, '#08081a']]);
  ctx.fillRect(0, HORIZON, W, H - HORIZON);
  reflect(ctx, truth, HORIZON, H - HORIZON, W, 0.7, 0.85);
  ctx.fillStyle = linear(ctx, 0, HORIZON, 0, H, [[0, 'rgba(20,10,40,0.0)'], [1, 'rgba(6,6,20,0.45)']]);
  ctx.fillRect(0, HORIZON, W, H - HORIZON);
  // Moon path and shimmer lines.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 70; i++) {
    const y = rng.range(HORIZON + 2, H);
    const spread = 8 + (y - HORIZON) * 0.35;
    const x = MOON.x + rng.range(-spread, spread);
    ctx.fillStyle = `rgba(255,226,170,${rng.range(0.15, 0.5)})`;
    ctx.fillRect(x, y, rng.range(6, 22), 1.2);
  }
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(255,150,200,${rng.range(0.03, 0.12)})`;
    ctx.fillRect(rng.range(0, W), rng.range(HORIZON, H), rng.range(10, 50), 1);
  }
  ctx.restore();
  // Floating lotus candles.
  for (let i = 0; i < 9; i++) {
    const x = rng.range(20, W - 20);
    const y = rng.range(HORIZON + 30, H - 20);
    if ((x > 140 && x < 470 && y < 380) || (x < 150 && y > 380)) continue;
    const s = 0.7 + (y - HORIZON) / 260;
    ctx.strokeStyle = 'rgba(255,200,150,0.22)';
    ctx.lineWidth = 0.8;
    for (const k of [1.6, 2.5, 3.4]) {
      ctx.beginPath();
      ctx.ellipse(x, y + 1, 9 * s * k, 2.6 * s * k, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    lotusCandle(ctx, x, y, s);
  }
}

/** Low mist drifting over the canal: soft pink-violet bands just above the water. */
function paintMist(ctx, rng) {
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const y = rng.range(HORIZON - 14, HORIZON + 40);
    const x = rng.range(-60, W);
    ctx.fillStyle = radial(ctx, x + 80, y, 4, 110, [[0, 'rgba(255,190,220,0.13)'], [1, 'rgba(255,190,220,0)']]);
    ctx.save();
    ctx.translate(x + 80, y);
    ctx.scale(1, 0.12);
    ctx.beginPath();
    ctx.arc(0, 0, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function lotusCandle(ctx, x, y, s) {
  glow(ctx, x, y - 3 * s, 30 * s, '#ffb45a', 0.6);
  ctx.fillStyle = '#ff8fb1';
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath();
    ctx.ellipse(x + k * 3.2 * s, y, 3 * s, 6 * s, k * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.ellipse(x, y - 6 * s, 1.6 * s, 3 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintFarBoat(ctx) {
  ctx.fillStyle = '#140a1f';
  ctx.beginPath();
  ctx.moveTo(488, 300);
  ctx.quadraticCurveTo(520, 312, 556, 298);
  ctx.quadraticCurveTo(540, 308, 520, 309);
  ctx.quadraticCurveTo(500, 308, 488, 300);
  ctx.fill();
  ctx.fillRect(518, 284, 3, 16);
  ctx.beginPath();
  ctx.moveTo(512, 284);
  ctx.lineTo(519.5, 276);
  ctx.lineTo(527, 284);
  ctx.fill();
  ctx.strokeStyle = '#140a1f';
  ctx.beginPath();
  ctx.moveTo(548, 300);
  ctx.lineTo(552, 278);
  ctx.stroke();
  paperLantern(ctx, 552, 278, 0.45, '#ff9a3c');
}

function paintFruitBoat(ctx, has) {
  // Hull shadow on the water.
  ctx.fillStyle = 'rgba(5,3,12,0.55)';
  ctx.beginPath();
  ctx.ellipse(306, 372, 150, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Canopy posts and woven roof.
  ctx.fillStyle = '#2a170e';
  ctx.fillRect(276, 284, 4, 50);
  ctx.fillRect(382, 284, 4, 50);
  ctx.fillStyle = linear(ctx, 0, 262, 0, 292, [[0, '#8a5a2a'], [1, '#3d2410']]);
  ctx.beginPath();
  ctx.moveTo(262, 292);
  ctx.quadraticCurveTo(331, 246, 400, 292);
  ctx.quadraticCurveTo(331, 276, 262, 292);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,120,0.35)';
  ctx.lineWidth = 0.8;
  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    ctx.beginPath();
    ctx.moveTo(262 + 138 * t, 292 - Math.sin(t * Math.PI) * 18);
    ctx.lineTo(262 + 138 * t, 292 - Math.sin(t * Math.PI) * 32);
    ctx.stroke();
  }
  paperLantern(ctx, 302, 286, 0.75, '#ff7a3d');
  paperLantern(ctx, 358, 286, 0.75, '#ffc857');

  // The boatkeeper with a conical hat and a long pole.
  ctx.strokeStyle = '#1a0c08';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(398, 246);
  ctx.lineTo(474, 430);
  ctx.stroke();
  ctx.fillStyle = '#1a0d10';
  ctx.beginPath();
  ctx.moveTo(410, 334);
  ctx.lineTo(414, 292);
  ctx.quadraticCurveTo(420, 282, 428, 292);
  ctx.lineTo(432, 334);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(421, 282, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c89a52';
  ctx.beginPath();
  ctx.moveTo(405, 280);
  ctx.lineTo(421, 266);
  ctx.lineTo(437, 280);
  ctx.closePath();
  ctx.fill();

  // Hull.
  ctx.fillStyle = linear(ctx, 0, 300, 0, 370, [[0, '#6b3a1c'], [0.4, '#3b1d0e'], [1, '#160904']]);
  ctx.beginPath();
  ctx.moveTo(160, 306);
  ctx.quadraticCurveTo(190, 334, 240, 336);
  ctx.lineTo(380, 336);
  ctx.quadraticCurveTo(430, 334, 452, 300);
  ctx.quadraticCurveTo(440, 350, 380, 366);
  ctx.lineTo(240, 368);
  ctx.quadraticCurveTo(178, 360, 160, 306);
  ctx.fill();
  ctx.strokeStyle = '#ffb46a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(160, 306);
  ctx.quadraticCurveTo(190, 334, 240, 336);
  ctx.lineTo(380, 336);
  ctx.quadraticCurveTo(430, 334, 452, 300);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,190,120,0.25)';
  ctx.beginPath();
  ctx.moveTo(196, 350);
  ctx.quadraticCurveTo(310, 358, 420, 344);
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(160, 306);
  ctx.quadraticCurveTo(190, 334, 240, 336);
  ctx.lineTo(380, 336);
  ctx.quadraticCurveTo(430, 334, 452, 300);
  ctx.quadraticCurveTo(440, 350, 380, 366);
  ctx.lineTo(240, 368);
  ctx.quadraticCurveTo(178, 360, 160, 306);
  ctx.clip();
  ctx.strokeStyle = 'rgba(20,8,2,0.55)';
  ctx.lineWidth = 0.9;
  for (let k = 1; k <= 5; k++) {
    ctx.beginPath();
    ctx.moveTo(160, 306 + k * 6);
    ctx.quadraticCurveTo(306, 342 + k * 6, 452, 300 + k * 6);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,190,120,0.18)';
  for (let k = 1; k <= 5; k++) {
    ctx.beginPath();
    ctx.moveTo(160, 307.5 + k * 6);
    ctx.quadraticCurveTo(306, 343.5 + k * 6, 452, 301.5 + k * 6);
    ctx.stroke();
  }
  for (let px = 200; px < 440; px += 46) {
    ctx.fillStyle = 'rgba(20,8,2,0.4)';
    ctx.fillRect(px, 336, 1.2, 32);
  }
  ctx.restore();
  glow(ctx, 330, 344, 96, '#ff9a4a', 0.32);
  glow(ctx, 302, 312, 40, '#ffb06a', 0.3);
  glow(ctx, 358, 312, 40, '#ffd27a', 0.3);
  // The boat's reflection: a dark wobble with lantern streaks.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [lx, c] of [[302, '255,150,80'], [358, '255,210,120']]) {
    for (let k = 0; k < 7; k++) {
      ctx.fillStyle = `rgba(${c},${0.3 - k * 0.035})`;
      ctx.fillRect(lx - 5 + Math.sin(k * 1.7) * 3, 374 + k * 5, 10 - k, 1.6);
    }
  }
  ctx.restore();

  // Bow mast and pennant.
  ctx.fillStyle = '#2a160a';
  ctx.fillRect(181, 226, 3, 92);
  if (!has('bow-pennant')) {
    ctx.fillStyle = linear(ctx, 184, 0, 214, 0, [[0, '#ff4d5e'], [1, '#ffb347']]);
    ctx.beginPath();
    ctx.moveTo(184, 226);
    ctx.quadraticCurveTo(198, 228, 214, 234);
    ctx.quadraticCurveTo(198, 238, 184, 242);
    ctx.closePath();
    ctx.fill();
  }

  // Fruit crate and pyramid of peaches.
  ctx.fillStyle = '#5a341a';
  ctx.fillRect(196, 318, 56, 18);
  ctx.strokeStyle = '#2a160a';
  ctx.strokeRect(196.5, 318.5, 55, 17);
  const rows = [[205, 217, 229, 241], [211, 223, 235], [217, 229], [223]];
  rows.forEach((row, ri) => {
    for (const fx of row) {
      if (ri === 3 && has('top-peach')) continue;
      peach(ctx, fx, 312 - ri * 9.5);
    }
  });
  // Baskets of glowing citrus at the stern.
  for (let i = 0; i < 4; i++) peach(ctx, 300 + i * 13, 326, '#ffb22e');
}

function peach(ctx, x, y, color = '#ff8a5c') {
  ctx.fillStyle = radial(ctx, x - 2, y - 2, 0.5, 7, [[0, '#ffe2c0'], [0.5, color], [1, shade(color, -0.45)]]);
  ctx.beginPath();
  ctx.arc(x, y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f7a35';
  ctx.beginPath();
  ctx.ellipse(x + 2, y - 6, 2.4, 1.2, -0.5, 0, Math.PI * 2);
  ctx.fill();
}

function paintHeronPost(ctx, has) {
  ctx.fillStyle = linear(ctx, 560, 0, 574, 0, [[0, '#2a1a12'], [0.5, '#5a3a24'], [1, '#1e120c']]);
  ctx.fillRect(560, 298, 13, 120);
  ctx.fillStyle = 'rgba(5,3,12,0.5)';
  ctx.fillRect(558, 418, 17, 30);
  // Heron: legs, body, S-neck, head and beak.
  ctx.strokeStyle = '#d9cbb8';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(563, 298);
  ctx.lineTo(564, 280);
  ctx.moveTo(569, 298);
  ctx.lineTo(567, 280);
  ctx.stroke();
  ctx.fillStyle = radial(ctx, 562, 266, 2, 18, [[0, '#f4ecdf'], [1, '#9a8f86']]);
  ctx.beginPath();
  ctx.ellipse(566, 270, 12, 9, -0.35, 0, Math.PI * 2);
  ctx.fill();
  const dir = has('heron-gaze') ? -1 : 1;
  ctx.strokeStyle = '#ebe2d4';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(570, 262);
  ctx.quadraticCurveTo(560, 252, 567, 244);
  ctx.stroke();
  ctx.fillStyle = '#f4ecdf';
  ctx.beginPath();
  ctx.arc(567, 241, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2b23c';
  ctx.beginPath();
  ctx.moveTo(567 + dir * 2, 239.5);
  ctx.lineTo(567 + dir * 15, 242);
  ctx.lineTo(567 + dir * 2, 243.5);
  ctx.fill();
  ctx.fillStyle = '#1a1010';
  ctx.fillRect(567 + dir * 1.2 - 0.6, 240, 1.4, 1.4);
}

function paintDock(ctx, has, rng) {
  ctx.fillStyle = linear(ctx, 0, 396, 0, H, [[0, '#6a4426'], [1, '#2a170c']]);
  ctx.beginPath();
  ctx.moveTo(0, 396);
  ctx.lineTo(150, 408);
  ctx.lineTo(160, H);
  ctx.lineTo(0, H);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,10,4,0.75)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    const y = 396 + i * 12;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(152 + i * 1.6, y + 12 - i * 1.5);
    ctx.stroke();
  }
  ctx.fillStyle = '#24140a';
  ctx.fillRect(140, 404, 10, 58);
  // Dock lamp.
  ctx.fillRect(14, 300, 4, 98);
  paperLantern(ctx, 16, 300, 0.95, '#ffb347');
  // Crate, fish basket and the cat.
  ctx.fillStyle = linear(ctx, 60, 380, 104, 404, [[0, '#8a5a30'], [1, '#4a2c14']]);
  ctx.fillRect(58, 380, 46, 26);
  ctx.strokeStyle = '#2a160a';
  ctx.strokeRect(58.5, 380.5, 45, 25);
  ctx.beginPath();
  ctx.moveTo(58, 380);
  ctx.lineTo(104, 406);
  ctx.stroke();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.ellipse(122, 420, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = `rgba(190,210,230,${0.6 + rng.range(0, 0.3)})`;
    ctx.beginPath();
    ctx.ellipse(114 + i * 5, 416, 5, 2, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  cat(ctx, has('cat-tail'));
}

function cat(ctx, curled) {
  const ink = '#120a10';
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.ellipse(82, 368, 11, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(82, 350, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(75, 346);
  ctx.lineTo(76, 336);
  ctx.lineTo(81, 343);
  ctx.moveTo(83, 343);
  ctx.lineTo(88, 336);
  ctx.lineTo(89, 346);
  ctx.fill();
  ctx.fillStyle = '#ffe066';
  ctx.fillRect(78, 349, 2.4, 2);
  ctx.fillRect(84, 349, 2.4, 2);
  glow(ctx, 82, 350, 10, '#ffe066', 0.35);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(91, 376);
  if (curled) ctx.bezierCurveTo(110, 376, 112, 358, 102, 360);
  else ctx.bezierCurveTo(104, 380, 108, 392, 106, 402);
  ctx.stroke();
  // Rim light from the dock lamp.
  ctx.strokeStyle = 'rgba(255,190,110,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(82, 368, 11, Math.PI * 0.9, Math.PI * 1.4);
  ctx.stroke();
}

function paintFireflies(ctx, rng) {
  for (let i = 0; i < 26; i++) {
    const x = rng.range(0, W);
    const y = rng.range(150, H - 10);
    glow(ctx, x, y, rng.range(5, 10), '#d8ff8a', rng.range(0.3, 0.7));
  }
}
