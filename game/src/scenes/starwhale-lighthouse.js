// Chapter III: The Starwhale Lighthouse. A northern coast at midnight: aurora curtains, a
// whale drawn in stars swimming over the sea, a striped lighthouse sweeping its beam, the
// keeper's cottage, a lone sailboat, a buoy and a seal on the rocks. Nine differences, the
// hardest set, with several hidden in the dark.

import { createRng } from '../rng.js';
import { SCENE_W as W, SCENE_H as H } from '../config.js';
import { makeCanvas, linear, radial, glow, bloom, vignette, grain, star, shade, reflect } from '../paint-kit.js';

const SEED = 9031;
const HORIZON = 300;
const TOWER = { x: 520, base: 244, top: 98, bands: 5 };
const WHALE = [
  [148, 150], [176, 128], [214, 112], [262, 102], [312, 100], [356, 106], [392, 118], [414, 136],
  [404, 152], [372, 162], [324, 170], [270, 172], [222, 166], [186, 160],
];
const WHALE_TAIL = [[148, 150], [120, 128], [108, 112], [128, 140], [112, 168], [148, 150]];
const WHALE_FIN = [[300, 170], [286, 196], [318, 176]];
const WHALE_EYE = { x: 384, y: 132 };
const FENCE_X = [556, 568, 580, 592, 604];
const MISSING_POST = 3;

export const starwhaleLighthouse = {
  id: 'starwhale-lighthouse',
  chapter: 'III',
  title: 'The Starwhale Lighthouse',
  blurb: 'Midnight on the north shore. The sky itself is part of the puzzle.',
  tip: 'Tip: trace the whale star by star, and check the dark rocks.',
  timeSec: 105,
  accent: '#7ff0d8',
  diffs: [
    { id: 'whale-eye', side: 'R', x: WHALE_EYE.x, y: WHALE_EYE.y, r: 20, note: 'The starwhale closed its eye' },
    { id: 'shooting-star', side: 'L', x: 560, y: 50, r: 30, note: 'A shooting star fell' },
    { id: 'tower-stripe', side: 'L', x: TOWER.x, y: 171, r: 22, note: 'A stripe was painted teal' },
    { id: 'chimney-smoke', side: 'R', x: 456, y: 186, r: 22, note: 'The chimney stopped smoking' },
    { id: 'window-cat', side: 'L', x: 431, y: 233, r: 16, note: 'A cat sits in the window' },
    { id: 'fence-post', side: 'R', x: FENCE_X[MISSING_POST], y: 238, r: 15, note: 'A fence post is missing' },
    { id: 'sail-stripe', side: 'L', x: 128, y: 290, r: 22, note: 'The sail gained a stripe' },
    { id: 'buoy-color', side: 'R', x: 300, y: 350, r: 18, note: 'The buoy turned green' },
    { id: 'seal', side: 'L', x: 232, y: 414, r: 24, note: 'A seal hauled out on the rocks' },
  ],
  paint(ctx, has) {
    const rng = createRng(SEED + 3);
    const sky = makeCanvas(W, HORIZON);
    paintSky(sky.getContext('2d'));
    ctx.drawImage(sky, 0, 0);
    paintWhale(ctx, has);
    if (has('shooting-star')) shootingStar(ctx);
    paintSea(ctx, sky, rng);
    paintSailboat(ctx, has);
    paintBuoy(ctx, has);
    paintCliff(ctx, rng, has);
    paintShoreRocks(ctx, rng, has);
    bloom(ctx, W, H, 9, 0.48);
    vignette(ctx, W, H, 0.55, '0,4,16');
    grain(ctx, rng, W, H, 9);
  },
};

function paintSky(ctx) {
  const rng = createRng(SEED);
  ctx.fillStyle = linear(ctx, 0, 0, 0, HORIZON, [
    [0, '#02040f'],
    [0.5, '#0a1634'],
    [0.85, '#173a5c'],
    [1, '#2a5a72'],
  ]);
  ctx.fillRect(0, 0, W, HORIZON);
  // Milky Way: a soft band and a dense drift of tiny stars along it.
  ctx.save();
  ctx.translate(W / 2, HORIZON / 2);
  ctx.rotate(-0.42);
  ctx.fillStyle = linear(ctx, 0, -60, 0, 60, [[0, 'rgba(140,160,255,0)'], [0.5, 'rgba(170,180,255,0.16)'], [1, 'rgba(140,160,255,0)']]);
  ctx.fillRect(-420, -60, 840, 120);
  ctx.restore();
  for (let i = 0; i < 420; i++) {
    const t = rng.range(-1, 1);
    const off = (rng.next() + rng.next() + rng.next() - 1.5) * 55;
    const x = W / 2 + t * 380 * Math.cos(-0.42) - off * Math.sin(-0.42);
    const y = HORIZON / 2 + t * 380 * Math.sin(-0.42) + off * Math.cos(-0.42);
    star(ctx, x, y, rng.range(0.2, 0.8), rng.range(0.3, 0.9), '#dfe6ff');
  }
  for (let i = 0; i < 140; i++) star(ctx, rng.range(0, W), rng.range(0, HORIZON - 20), rng.range(0.3, 1.6), rng.range(0.3, 1));
  aurora(ctx, '#5dffb0', 60, 0.012, 0.42, 0);
  aurora(ctx, '#b46cff', 34, 0.017, 0.28, 1.8);
  // Distant headland on the horizon.
  ctx.fillStyle = '#0a1828';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  ctx.lineTo(0, 288);
  ctx.quadraticCurveTo(60, 276, 120, 290);
  ctx.quadraticCurveTo(170, 296, 210, HORIZON);
  ctx.fill();
}

function aurora(ctx, color, baseY, freq, alpha, phase) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let x = 0; x < W; x += 2) {
    const y = baseY + Math.sin(x * freq + phase) * 34 + Math.sin(x * freq * 2.7 + phase) * 12;
    const strength = alpha * (0.55 + 0.45 * Math.sin(x * 0.05 + phase * 3)) * (1 - x / (W * 1.3));
    const len = 70 + Math.sin(x * 0.02 + phase) * 30;
    ctx.fillStyle = linear(ctx, 0, y - len, 0, y + 10, [[0, 'rgba(0,0,0,0)'], [0.85, withA(color, strength)], [1, 'rgba(255,120,200,0)']]);
    ctx.fillRect(x, y - len, 2, len + 10);
  }
  ctx.restore();
}

function withA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
}

function paintWhale(ctx, has) {
  // A faint nebula body under the constellation.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < WHALE.length / 2; i++) {
    const [ax, ay] = WHALE[i];
    const [bx, by] = WHALE[WHALE.length - 1 - i];
    glow(ctx, (ax + bx) / 2, (ay + by) / 2, 46, '#3a7cff', 0.22);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(140,220,255,0.55)';
  ctx.lineWidth = 1;
  for (const shape of [WHALE, WHALE_TAIL, WHALE_FIN]) {
    ctx.beginPath();
    shape.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    if (shape === WHALE) ctx.closePath();
    ctx.stroke();
  }
  for (const [x, y] of [...WHALE, ...WHALE_TAIL.slice(1, -1), ...WHALE_FIN]) {
    glow(ctx, x, y, 9, '#9fe8ff', 0.7);
    star(ctx, x, y, 1.6, 1, '#ffffff');
  }
  if (!has('whale-eye')) {
    glow(ctx, WHALE_EYE.x, WHALE_EYE.y, 16, '#fff2a8', 0.9);
    star(ctx, WHALE_EYE.x, WHALE_EYE.y, 2.4, 1, '#fffbe0');
  }
  // Spout of tiny stars.
  for (let i = 0; i < 6; i++) star(ctx, 352 + i * 3 - 8, 96 - i * 6, 0.9, 0.8, '#bff3ff');
}

function shootingStar(ctx) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = linear(ctx, 588, 30, 540, 66, [[0, 'rgba(255,255,255,0)'], [1, 'rgba(255,250,220,0.95)']]);
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(588, 30);
  ctx.lineTo(540, 66);
  ctx.stroke();
  ctx.restore();
  glow(ctx, 540, 66, 12, '#fffbe0', 0.9);
}

function paintSea(ctx, sky, rng) {
  ctx.fillStyle = linear(ctx, 0, HORIZON, 0, H, [[0, '#14324e'], [1, '#040a16']]);
  ctx.fillRect(0, HORIZON, W, H - HORIZON);
  reflect(ctx, sky, HORIZON, H - HORIZON, W, 1.3, 0.55);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 150; i++) {
    const y = rng.range(HORIZON + 2, H);
    const d = (y - HORIZON) / (H - HORIZON);
    ctx.fillStyle = `rgba(120,230,220,${rng.range(0.04, 0.18) * (1 - d * 0.5)})`;
    ctx.fillRect(rng.range(0, W), y, rng.range(8, 40) * (0.5 + d), 1);
  }
  // Beam glitter on the water.
  for (let i = 0; i < 50; i++) {
    const y = rng.range(HORIZON + 4, 380);
    ctx.fillStyle = `rgba(255,240,190,${rng.range(0.1, 0.35)})`;
    ctx.fillRect(rng.range(0, 380) + (y - HORIZON) * 0.6, y, rng.range(6, 18), 1.2);
  }
  ctx.restore();
}

function paintSailboat(ctx, has) {
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(128, 330, 34, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1a14';
  ctx.beginPath();
  ctx.moveTo(96, 318);
  ctx.lineTo(162, 318);
  ctx.lineTo(150, 330);
  ctx.lineTo(106, 330);
  ctx.fill();
  ctx.fillStyle = '#1a0e0a';
  ctx.fillRect(127, 252, 2.5, 66);
  ctx.fillStyle = linear(ctx, 108, 0, 158, 0, [[0, '#cfd8e8'], [1, '#8a9ab8']]);
  ctx.beginPath();
  ctx.moveTo(131, 256);
  ctx.lineTo(158, 312);
  ctx.lineTo(131, 312);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(125, 262);
  ctx.lineTo(104, 310);
  ctx.lineTo(125, 310);
  ctx.fill();
  if (has('sail-stripe')) {
    ctx.fillStyle = '#d8433b';
    ctx.beginPath();
    ctx.moveTo(131, 282);
    ctx.lineTo(144.5, 282);
    ctx.lineTo(148.4, 290);
    ctx.lineTo(131, 290);
    ctx.fill();
  }
  glow(ctx, 160, 316, 14, '#ffcf6b', 0.8);
}

function paintBuoy(ctx, has) {
  const body = has('buoy-color') ? '#2fbf6a' : '#d8433b';
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(300, 364, 16, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = linear(ctx, 290, 0, 310, 0, [[0, shade(body, -0.5)], [0.4, shade(body, 0.2)], [1, shade(body, -0.6)]]);
  ctx.beginPath();
  ctx.moveTo(290, 362);
  ctx.lineTo(295, 340);
  ctx.lineTo(305, 340);
  ctx.lineTo(310, 362);
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.fillRect(292.5, 350, 15, 4);
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(299, 332, 2, 8);
  glow(ctx, 300, 330, 18, '#ffe9a0', 0.9);
}

function paintCliff(ctx, rng, has) {
  // Rock mass.
  ctx.fillStyle = linear(ctx, 0, 236, 0, H, [[0, '#1c2a36'], [1, '#070c12']]);
  ctx.beginPath();
  ctx.moveTo(366, H);
  ctx.lineTo(378, 330);
  ctx.lineTo(392, 290);
  ctx.lineTo(410, 260);
  ctx.lineTo(440, 248);
  ctx.lineTo(W, 240);
  ctx.lineTo(W, H);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,170,200,0.18)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 18; i++) {
    const y = rng.range(262, H);
    const x = rng.range(392, W);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + rng.range(20, 60), y + rng.range(-6, 6));
    ctx.stroke();
  }
  ctx.fillStyle = '#20402e';
  ctx.beginPath();
  ctx.moveTo(406, 262);
  ctx.lineTo(440, 246);
  ctx.lineTo(W, 238);
  ctx.lineTo(W, 246);
  ctx.lineTo(440, 252);
  ctx.fill();
  // Surf against the cliff foot.
  ctx.fillStyle = 'rgba(220,245,255,0.5)';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.ellipse(372 + rng.range(-6, 6), 330 + i * 11, rng.range(4, 10), 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  paintBeam(ctx);
  paintTower(ctx, has);
  paintCottage(ctx, has);
  // Fence posts and rail.
  ctx.strokeStyle = '#3a2a1e';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(552, 234);
  ctx.lineTo(610, 232);
  ctx.stroke();
  FENCE_X.forEach((x, i) => {
    if (i === MISSING_POST && has('fence-post')) return;
    ctx.fillStyle = '#4a3424';
    ctx.fillRect(x - 1.5, 228, 3, 14);
    ctx.fillStyle = 'rgba(255,220,160,0.5)';
    ctx.fillRect(x - 1.5, 228, 1, 14);
  });
}

function paintBeam(ctx) {
  const lx = TOWER.x;
  const ly = TOWER.top - 12;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = linear(ctx, lx, ly, 0, ly, [[0, 'rgba(255,240,190,0.32)'], [1, 'rgba(255,240,190,0)']]);
  ctx.beginPath();
  ctx.moveTo(lx, ly - 4);
  ctx.lineTo(0, ly - 62);
  ctx.lineTo(0, ly + 46);
  ctx.lineTo(lx, ly + 4);
  ctx.fill();
  ctx.fillStyle = linear(ctx, lx, ly, W, ly, [[0, 'rgba(255,240,190,0.3)'], [1, 'rgba(255,240,190,0)']]);
  ctx.beginPath();
  ctx.moveTo(lx, ly - 3);
  ctx.lineTo(W, ly - 20);
  ctx.lineTo(W, ly + 16);
  ctx.lineTo(lx, ly + 3);
  ctx.fill();
  ctx.restore();
}

function paintTower(ctx, has) {
  const { x, base, top, bands } = TOWER;
  const half = (y) => 10 + ((y - top) / (base - top)) * 6;
  const bandH = (base - top) / bands;
  for (let b = 0; b < bands; b++) {
    const y0 = top + b * bandH;
    const y1 = y0 + bandH;
    let color = b % 2 === 0 ? '#d8433b' : '#efe6d8';
    if (b === 2 && has('tower-stripe')) color = '#2aa6a0';
    ctx.fillStyle = linear(ctx, x - 16, 0, x + 16, 0, [[0, shade(color, -0.55)], [0.35, color], [1, shade(color, -0.7)]]);
    ctx.beginPath();
    ctx.moveTo(x - half(y0), y0);
    ctx.lineTo(x + half(y0), y0);
    ctx.lineTo(x + half(y1), y1);
    ctx.lineTo(x - half(y1), y1);
    ctx.fill();
  }
  // Gallery, lantern room and cap.
  ctx.fillStyle = '#1a1a1e';
  ctx.fillRect(x - 15, top - 3, 30, 4);
  ctx.strokeStyle = '#1a1a1e';
  ctx.lineWidth = 1;
  for (let i = -14; i <= 14; i += 4) {
    ctx.beginPath();
    ctx.moveTo(x + i, top - 3);
    ctx.lineTo(x + i, top - 9);
    ctx.stroke();
  }
  glow(ctx, x, top - 12, 60, '#fff0b8', 0.9);
  ctx.fillStyle = '#fff6cf';
  ctx.fillRect(x - 8, top - 20, 16, 17);
  ctx.fillStyle = '#1a1a1e';
  ctx.beginPath();
  ctx.moveTo(x - 11, top - 20);
  ctx.quadraticCurveTo(x, top - 36, x + 11, top - 20);
  ctx.fill();
  ctx.fillRect(x - 0.6, top - 38, 1.2, 6);
  // Door at the base.
  ctx.fillStyle = '#ffcf6b';
  ctx.fillRect(x - 4, base - 12, 8, 12);
  glow(ctx, x, base - 6, 16, '#ffcf6b', 0.5);
}

function paintCottage(ctx, has) {
  ctx.fillStyle = '#e6dccb';
  ctx.fillRect(418, 222, 46, 26);
  ctx.fillStyle = 'rgba(10,20,40,0.45)';
  ctx.fillRect(441, 222, 23, 26);
  ctx.fillStyle = '#5a2a22';
  ctx.beginPath();
  ctx.moveTo(412, 224);
  ctx.lineTo(441, 204);
  ctx.lineTo(470, 224);
  ctx.fill();
  ctx.fillStyle = '#4a2a22';
  ctx.fillRect(452, 200, 7, 14);
  if (!has('chimney-smoke')) {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = `rgba(200,210,230,${0.42 - i * 0.07})`;
      ctx.beginPath();
      ctx.arc(456 + i * 2.2, 194 - i * 6, 3 + i * 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Lit window, sometimes with a cat in it.
  ctx.fillStyle = '#ffcf6b';
  ctx.fillRect(425, 228, 12, 11);
  glow(ctx, 431, 233, 20, '#ffb84a', 0.6);
  if (has('window-cat')) {
    ctx.fillStyle = '#1a0e10';
    ctx.beginPath();
    ctx.ellipse(431, 236.5, 3.4, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(431, 232.6, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(429, 231.5);
    ctx.lineTo(429.4, 229.2);
    ctx.lineTo(430.6, 231);
    ctx.moveTo(431.4, 231);
    ctx.lineTo(432.6, 229.2);
    ctx.lineTo(433, 231.5);
    ctx.fill();
  }
  ctx.strokeStyle = '#3a2a1e';
  ctx.lineWidth = 1;
  ctx.strokeRect(425.5, 228.5, 11, 10);
  ctx.beginPath();
  ctx.moveTo(431, 228);
  ctx.lineTo(431, 239);
  ctx.stroke();
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(446, 234, 8, 14);
}

function paintShoreRocks(ctx, rng, has) {
  const rocks = [[40, 452, 70, 36], [130, 446, 60, 26], [232, 440, 70, 30], [320, 456, 50, 20], [0, 420, 40, 44]];
  for (const [x, y, rx, ry] of rocks) {
    ctx.fillStyle = radial(ctx, x - rx * 0.3, y - ry * 0.6, 2, rx * 1.2, [[0, '#3a4c5c'], [0.6, '#16202a'], [1, '#05080c']]);
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(x + rx, H);
    ctx.lineTo(x - rx, H);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,220,255,0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, Math.PI * 1.15, Math.PI * 1.55);
    ctx.stroke();
  }
  // A tide pool full of reflected stars.
  ctx.fillStyle = '#0a1a30';
  ctx.beginPath();
  ctx.ellipse(120, 440, 24, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 8; i++) star(ctx, 104 + rng.range(0, 32), 438 + rng.range(0, 4), 0.6, 0.9, '#cfe8ff');
  starfish(ctx, 58, 430, 7, '#ff8a5c');
  starfish(ctx, 300, 446, 5, '#ffb35c');
  if (has('seal')) seal(ctx);
}

function starfish(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.42;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

function seal(ctx) {
  ctx.fillStyle = radial(ctx, 228, 404, 2, 26, [[0, '#7a8a96'], [0.6, '#3a4650'], [1, '#1a2026']]);
  ctx.beginPath();
  ctx.moveTo(210, 420);
  ctx.quadraticCurveTo(214, 404, 232, 404);
  ctx.quadraticCurveTo(244, 398, 246, 406);
  ctx.quadraticCurveTo(248, 414, 240, 416);
  ctx.quadraticCurveTo(232, 424, 210, 420);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(244, 403, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#05080c';
  ctx.fillRect(246, 401, 1.6, 1.6);
  ctx.strokeStyle = 'rgba(200,230,255,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(232, 412, 12, Math.PI * 1.1, Math.PI * 1.6);
  ctx.stroke();
}
