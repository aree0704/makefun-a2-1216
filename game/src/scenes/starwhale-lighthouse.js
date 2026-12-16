// Chapter III: The Starwhale Lighthouse. A northern coast at midnight: silk aurora
// curtains, a whale drawn in stars with nebula dust inside it, a low moon laying a path
// across a living sea, a masonry lighthouse with a Fresnel lantern throwing twin beams, a
// keeper's cottage on a basalt cliff, a rigged sailboat, a buoy and a seal on the rocks.
// Nine differences, the hardest set, several of them hidden in the dark.

import { createRng } from '../rng.js';
import { SCENE_W as W, SCENE_H as H } from '../config.js';
import { makeCanvas, linear, radial, glow, bloom, vignette, grain, star, shade, reflect } from '../paint-kit.js';

const SEED = 9031;
const HORIZON = 300;
const MOON = { x: 64, y: 226, r: 15 };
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
const CLIFF_EDGE = [[366, H], [372, 380], [378, 330], [386, 304], [392, 290], [402, 272], [410, 260], [440, 248], [500, 244], [W, 240]];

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
    { id: 'chimney-smoke', side: 'R', x: 458, y: 181, r: 24, note: 'The chimney stopped smoking' },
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
    paintWhale(ctx, rng, has);
    if (has('shooting-star')) shootingStar(ctx);
    paintSea(ctx, sky, rng);
    paintSailboat(ctx, has);
    paintBuoy(ctx, has);
    paintCliff(ctx, rng);
    paintBeams(ctx);
    paintPines(ctx);
    paintTower(ctx, has);
    paintCottage(ctx, rng, has);
    paintFence(ctx, has);
    paintCliffFoam(ctx, rng);
    paintShoreRocks(ctx, rng, has);
    bloom(ctx, W, H, 9, 0.5);
    vignette(ctx, W, H, 0.55, '0,4,16');
    grain(ctx, rng, W, H, 8);
  },
};

function poly(ctx, pts) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
}

// ---- sky: stars, Milky Way, aurora, moon and the far headland ----

function paintSky(ctx) {
  const rng = createRng(SEED);
  ctx.fillStyle = linear(ctx, 0, 0, 0, HORIZON, [[0, '#02040f'], [0.5, '#0a1634'], [0.85, '#173a5c'], [1, '#2c5e76']]);
  ctx.fillRect(0, 0, W, HORIZON);
  ctx.save();
  ctx.translate(W / 2, HORIZON / 2);
  ctx.rotate(-0.42);
  ctx.fillStyle = linear(ctx, 0, -64, 0, 64, [[0, 'rgba(140,160,255,0)'], [0.5, 'rgba(180,170,255,0.18)'], [1, 'rgba(140,160,255,0)']]);
  ctx.fillRect(-420, -64, 840, 128);
  ctx.restore();
  for (let i = 0; i < 460; i++) {
    const t = rng.range(-1, 1);
    const off = (rng.next() + rng.next() + rng.next() - 1.5) * 55;
    const x = W / 2 + t * 380 * Math.cos(-0.42) - off * Math.sin(-0.42);
    const y = HORIZON / 2 + t * 380 * Math.sin(-0.42) + off * Math.cos(-0.42);
    star(ctx, x, y, rng.range(0.2, 0.8), rng.range(0.3, 0.9), '#dfe6ff');
  }
  for (let i = 0; i < 150; i++) star(ctx, rng.range(0, W), rng.range(0, HORIZON - 20), rng.range(0.3, 1.6), rng.range(0.3, 1));

  const aur = makeCanvas(W, HORIZON);
  const ac = aur.getContext('2d');
  auroraRibbon(ac, '#4dffa6', 64, 0.011, 0.5, 0, 92);
  auroraRibbon(ac, '#3fe0e0', 96, 0.016, 0.32, 2.1, 64);
  auroraRibbon(ac, '#b46cff', 36, 0.019, 0.3, 4.2, 70);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.filter = 'blur(5px)';
  ctx.drawImage(aur, 0, 0);
  ctx.filter = 'none';
  ctx.globalAlpha = 0.55;
  ctx.drawImage(aur, 0, 0);
  ctx.restore();

  // Low moon over the western headland.
  glow(ctx, MOON.x, MOON.y, 90, '#cfe6ff', 0.55);
  ctx.fillStyle = radial(ctx, MOON.x - 4, MOON.y - 4, 1, MOON.r * 1.3, [[0, '#ffffff'], [0.7, '#e6eefa'], [1, '#a9b8d0']]);
  ctx.beginPath();
  ctx.arc(MOON.x, MOON.y, MOON.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(120,140,170,0.25)';
  for (const [dx, dy, r] of [[-4, 3, 3], [5, -4, 2.4], [2, 6, 1.8]]) {
    ctx.beginPath();
    ctx.arc(MOON.x + dx, MOON.y + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Two layers of distant headland, the nearer one rim-lit by the moon.
  ctx.fillStyle = '#0f2236';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  ctx.lineTo(0, 276);
  ctx.quadraticCurveTo(70, 262, 150, 282);
  ctx.quadraticCurveTo(200, 292, 260, HORIZON);
  ctx.fill();
  ctx.fillStyle = '#081624';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  ctx.lineTo(0, 288);
  ctx.quadraticCurveTo(60, 278, 120, 290);
  ctx.quadraticCurveTo(170, 296, 210, HORIZON);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,225,255,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 288);
  ctx.quadraticCurveTo(60, 278, 120, 290);
  ctx.stroke();
}

/** A curtain of aurora: rays rising from a wavering hem, bright at the hem and fading upward. */
function auroraRibbon(ctx, color, baseY, freq, alpha, phase, height) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let x = 0; x < W; x += 1.5) {
    const y = baseY + Math.sin(x * freq + phase) * 30 + Math.sin(x * freq * 2.9 + phase * 1.3) * 10;
    const fold = 0.5 + 0.5 * Math.sin(x * 0.07 + phase * 3) * Math.sin(x * 0.013 + phase);
    const strength = alpha * (0.35 + 0.65 * fold) * (1 - x / (W * 1.35));
    const len = height * (0.7 + 0.5 * Math.sin(x * 0.021 + phase));
    ctx.fillStyle = linear(ctx, 0, y - len, 0, y + 6, [
      [0, 'rgba(0,0,0,0)'],
      [0.75, rgba(color, strength * 0.6)],
      [0.95, rgba(color, strength)],
      [1, 'rgba(255,120,200,0)'],
    ]);
    ctx.fillRect(x, y - len, 1.5, len + 6);
  }
  ctx.restore();
}

function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, a).toFixed(3)})`;
}

// ---- the starwhale ----

function paintWhale(ctx, rng, has) {
  // Nebula dust held inside the whale's outline, so the constellation reads as a body.
  ctx.save();
  poly(ctx, WHALE);
  ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = linear(ctx, 150, 100, 414, 170, [[0, 'rgba(70,90,255,0.10)'], [0.5, 'rgba(120,80,255,0.16)'], [1, 'rgba(60,200,255,0.18)']]);
  ctx.fillRect(100, 90, 330, 100);
  for (let i = 0; i < 14; i++) glow(ctx, rng.range(170, 400), rng.range(110, 165), rng.range(18, 34), rng.pick(['#5a7cff', '#8a5cff', '#3ac8ff']), 0.22);
  for (let i = 0; i < 180; i++) star(ctx, rng.range(150, 414), rng.range(100, 172), rng.range(0.2, 0.7), rng.range(0.3, 0.9), '#cfe0ff');
  ctx.restore();
  // Tail and fin dust.
  ctx.save();
  poly(ctx, WHALE_TAIL);
  ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(90,120,255,0.18)';
  ctx.fillRect(100, 100, 60, 80);
  ctx.restore();

  ctx.strokeStyle = 'rgba(150,225,255,0.6)';
  ctx.lineWidth = 1;
  for (const shape of [WHALE, WHALE_TAIL, WHALE_FIN]) {
    ctx.beginPath();
    shape.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    if (shape === WHALE) ctx.closePath();
    ctx.stroke();
  }
  // Inner ribs: faint lines across the belly.
  ctx.strokeStyle = 'rgba(150,225,255,0.18)';
  for (let i = 2; i < 7; i++) {
    const [ax, ay] = WHALE[i];
    const [bx, by] = WHALE[WHALE.length - i + 1];
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
  }
  for (const [x, y] of [...WHALE, ...WHALE_TAIL.slice(1, -1), ...WHALE_FIN]) {
    glow(ctx, x, y, 10, '#9fe8ff', 0.75);
    star(ctx, x, y, 1.6, 1, '#ffffff');
  }
  if (!has('whale-eye')) {
    glow(ctx, WHALE_EYE.x, WHALE_EYE.y, 16, '#fff2a8', 0.95);
    star(ctx, WHALE_EYE.x, WHALE_EYE.y, 2.4, 1, '#fffbe0');
  }
  for (let i = 0; i < 7; i++) star(ctx, 344 + i * 2.6, 96 - i * 6, 0.9, 0.85 - i * 0.08, '#bff3ff');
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

// ---- the sea ----

function paintSea(ctx, sky, rng) {
  ctx.fillStyle = linear(ctx, 0, HORIZON, 0, H, [[0, '#16364f'], [0.5, '#0a1c30'], [1, '#030814']]);
  ctx.fillRect(0, HORIZON, W, H - HORIZON);
  reflect(ctx, sky, HORIZON, H - HORIZON, W, 1.3, 0.5);
  // Rows of swell, wider apart and taller towards the viewer: dark troughs, lit crests.
  for (let i = 0; i < 30; i++) {
    const d = i / 30;
    const y = HORIZON + 3 + Math.pow(d, 1.6) * (H - HORIZON);
    const amp = 0.6 + d * 4.5;
    const len = 0.05 - d * 0.03;
    const phase = rng.range(0, Math.PI * 2);
    ctx.strokeStyle = `rgba(0,4,14,${0.25 + d * 0.3})`;
    ctx.lineWidth = 1 + d * 3;
    wave(ctx, y + amp * 0.8, amp, len, phase);
    ctx.strokeStyle = `rgba(140,220,230,${0.08 + d * 0.12})`;
    ctx.lineWidth = 0.8 + d * 0.8;
    wave(ctx, y, amp, len, phase);
  }
  // The moon's road: a column of glints that widens towards the viewer.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 120; i++) {
    const y = rng.range(HORIZON + 1, H);
    const d = (y - HORIZON) / (H - HORIZON);
    const spread = 6 + d * 70;
    const x = MOON.x + 10 + d * 30 + rng.range(-spread, spread);
    ctx.fillStyle = `rgba(225,238,255,${rng.range(0.2, 0.65) * (1 - Math.abs(x - MOON.x - 10 - d * 30) / (spread + 1)) })`;
    ctx.fillRect(x, y, rng.range(4, 16) * (0.6 + d), 1.2);
  }
  // Aurora and beam light scattered on the swell.
  for (let i = 0; i < 90; i++) {
    const y = rng.range(HORIZON + 2, 400);
    ctx.fillStyle = `rgba(110,255,200,${rng.range(0.04, 0.14)})`;
    ctx.fillRect(rng.range(0, 380), y, rng.range(8, 30), 1);
  }
  ctx.restore();
}

function wave(ctx, y, amp, len, phase) {
  ctx.beginPath();
  for (let x = -4; x <= W + 4; x += 5) {
    const yy = y + Math.sin(x * len + phase) * amp + Math.sin(x * len * 2.3 + phase) * amp * 0.3;
    if (x === -4) ctx.moveTo(x, yy);
    else ctx.lineTo(x, yy);
  }
  ctx.stroke();
}

function paintSailboat(ctx, has) {
  // Wake fanning out behind the stern, and the boat's reflection.
  ctx.strokeStyle = 'rgba(210,240,255,0.35)';
  ctx.lineWidth = 1;
  for (let k = 1; k <= 4; k++) {
    ctx.beginPath();
    ctx.moveTo(98, 328);
    ctx.quadraticCurveTo(80 - k * 8, 330 + k * 2, 54 - k * 14, 332 + k * 4);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(200,220,240,0.10)';
  ctx.beginPath();
  ctx.moveTo(131, 334);
  ctx.lineTo(156, 360);
  ctx.lineTo(108, 358);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(128, 331, 36, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Hull with planking and a gunwale highlight.
  ctx.fillStyle = linear(ctx, 0, 316, 0, 332, [[0, '#5a3424'], [1, '#1a0c08']]);
  ctx.beginPath();
  ctx.moveTo(94, 317);
  ctx.lineTo(164, 317);
  ctx.quadraticCurveTo(158, 328, 148, 331);
  ctx.lineTo(108, 331);
  ctx.quadraticCurveTo(98, 326, 94, 317);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,170,0.25)';
  ctx.lineWidth = 0.7;
  for (const y of [321, 325, 328]) {
    ctx.beginPath();
    ctx.moveTo(98 + (y - 317) * 0.6, y);
    ctx.lineTo(160 - (y - 317) * 0.9, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(230,240,255,0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(94, 317);
  ctx.lineTo(164, 317);
  ctx.stroke();
  // Cabin with a lit window.
  ctx.fillStyle = '#2a1a14';
  ctx.fillRect(110, 310, 16, 7);
  ctx.fillStyle = '#ffcf6b';
  ctx.fillRect(114, 312, 5, 3);
  glow(ctx, 116, 313, 10, '#ffb84a', 0.7);
  // Mast, boom and standing rigging.
  ctx.fillStyle = '#1a0e0a';
  ctx.fillRect(127, 252, 2.5, 66);
  ctx.fillRect(130, 311, 30, 1.6);
  ctx.strokeStyle = 'rgba(200,210,230,0.55)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(128, 252);
  ctx.lineTo(94, 317);
  ctx.moveTo(129, 252);
  ctx.lineTo(164, 317);
  ctx.moveTo(128, 252);
  ctx.lineTo(128, 246);
  ctx.stroke();
  // Sails, moonlit on the left edge.
  ctx.fillStyle = linear(ctx, 131, 0, 158, 0, [[0, '#e8eef8'], [1, '#8a9ab8']]);
  ctx.beginPath();
  ctx.moveTo(131, 256);
  ctx.quadraticCurveTo(150, 280, 158, 310);
  ctx.lineTo(131, 310);
  ctx.fill();
  ctx.fillStyle = linear(ctx, 104, 0, 125, 0, [[0, '#f4f8ff'], [1, '#a8b6d0']]);
  ctx.beginPath();
  ctx.moveTo(125, 262);
  ctx.quadraticCurveTo(110, 286, 104, 310);
  ctx.lineTo(125, 310);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,70,90,0.35)';
  ctx.lineWidth = 0.6;
  for (const y of [272, 288, 300]) {
    ctx.beginPath();
    ctx.moveTo(131, y);
    ctx.lineTo(131 + (y - 256) * 0.48, y);
    ctx.stroke();
  }
  if (has('sail-stripe')) {
    ctx.fillStyle = '#d8433b';
    ctx.beginPath();
    ctx.moveTo(131, 282);
    ctx.lineTo(146, 282);
    ctx.lineTo(149.5, 290);
    ctx.lineTo(131, 290);
    ctx.fill();
  }
  // Masthead pennant and a stern lamp.
  ctx.fillStyle = '#ffcf6b';
  ctx.beginPath();
  ctx.moveTo(129, 246);
  ctx.lineTo(140, 248.5);
  ctx.lineTo(129, 251);
  ctx.fill();
  glow(ctx, 162, 315, 14, '#ffcf6b', 0.8);
}

function paintBuoy(ctx, has) {
  const body = has('buoy-color') ? '#2fbf6a' : '#d8433b';
  ctx.strokeStyle = 'rgba(200,235,255,0.35)';
  ctx.lineWidth = 1;
  for (const [rx, ry] of [[20, 3.5], [28, 5]]) {
    ctx.beginPath();
    ctx.ellipse(300, 363, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,233,160,0.12)';
  ctx.fillRect(296, 364, 8, 24);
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
  ctx.fillRect(296, 331, 8, 2);
  glow(ctx, 300, 330, 18, '#ffe9a0', 0.95);
}

// ---- the cliff, its light and its buildings ----

function paintCliff(ctx, rng) {
  ctx.fillStyle = linear(ctx, 0, 236, 0, H, [[0, '#1e2e3c'], [1, '#060a10']]);
  poly(ctx, [...CLIFF_EDGE, [W, H]]);
  ctx.fill();
  // Basalt columns: faceted, moonlit on their western faces.
  ctx.save();
  poly(ctx, [...CLIFF_EDGE, [W, H]]);
  ctx.clip();
  let x = 364;
  while (x < W) {
    const w = rng.range(14, 26);
    const top = cliffTopAt(x + w / 2) + rng.range(4, 18);
    const lean = rng.range(-3, 3);
    ctx.fillStyle = linear(ctx, x, 0, x + w, 0, [[0, rng.pick(['#30445a', '#2a3c4e', '#34485c'])], [0.22, '#18242f'], [1, '#070c12']]);
    poly(ctx, [[x + lean, top], [x + w + lean, top + rng.range(-4, 4)], [x + w, H], [x, H]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(190,215,240,0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + lean, top);
    ctx.lineTo(x, H);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    for (let k = 0; k < 4; k++) {
      const cy = top + rng.range(10, H - top);
      ctx.beginPath();
      ctx.moveTo(x + 1, cy);
      ctx.lineTo(x + w - 1, cy + rng.range(-3, 3));
      ctx.stroke();
    }
    x += w;
  }
  // Depth: the cliff falls into shadow towards its foot and away from the moon.
  ctx.fillStyle = linear(ctx, 0, 250, 0, H, [[0, 'rgba(2,4,10,0)'], [1, 'rgba(2,4,10,0.6)']]);
  ctx.fillRect(360, 236, W - 360, H - 236);
  ctx.fillStyle = linear(ctx, 380, 0, W, 0, [[0, 'rgba(2,4,10,0)'], [1, 'rgba(2,4,10,0.35)']]);
  ctx.fillRect(360, 236, W - 360, H - 236);
  // Moss creeping over the upper ledges.
  for (let i = 0; i < 26; i++) {
    const mx = rng.range(404, W);
    ctx.fillStyle = `rgba(60,110,70,${rng.range(0.25, 0.5)})`;
    ctx.beginPath();
    ctx.ellipse(mx, cliffTopAt(mx) + rng.range(8, 30), rng.range(3, 9), rng.range(1.5, 3), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Moonlit ridge along the cliff's western edge.
  ctx.strokeStyle = 'rgba(210,230,255,0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  CLIFF_EDGE.slice(0, 7).forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();
  // Turf, moss and grass tufts on the clifftop.
  ctx.fillStyle = linear(ctx, 0, 238, 0, 256, [[0, '#2f5a3a'], [1, '#16301f']]);
  ctx.beginPath();
  ctx.moveTo(404, 266);
  ctx.lineTo(410, 258);
  ctx.lineTo(440, 246);
  ctx.lineTo(500, 242);
  ctx.lineTo(W, 238);
  ctx.lineTo(W, 250);
  ctx.lineTo(500, 254);
  ctx.lineTo(440, 256);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 90; i++) {
    const gx = rng.range(406, W);
    const gy = cliffTopAt(gx) + rng.range(-1, 4);
    ctx.strokeStyle = rng.pick(['#4f8a52', '#6aa25c', '#3a6a40']);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + rng.range(-3, 3), gy - rng.range(3, 7));
    ctx.stroke();
  }
  // A stone stair winding down the cliff face to a landing at the water.
  const steps = [[446, 252], [438, 258], [430, 264], [421, 270], [413, 277], [418, 285], [425, 292], [432, 299], [424, 307], [414, 314], [404, 321], [396, 328], [390, 336]];
  for (const [sx, sy] of steps) {
    ctx.fillStyle = '#5a6a76';
    ctx.fillRect(sx - 6, sy, 12, 2.2);
    ctx.fillStyle = '#1a242c';
    ctx.fillRect(sx - 6, sy + 2.2, 12, 3);
  }
  ctx.strokeStyle = 'rgba(255,207,107,0.35)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  steps.forEach(([sx, sy], i) => (i === 0 ? ctx.moveTo(sx + 6, sy - 4) : ctx.lineTo(sx + 6, sy - 4)));
  ctx.stroke();
  ctx.fillStyle = '#3a2a1e';
  ctx.fillRect(374, 338, 22, 3);
}

function cliffTopAt(x) {
  for (let i = 1; i < CLIFF_EDGE.length; i++) {
    const [x0, y0] = CLIFF_EDGE[i - 1];
    const [x1, y1] = CLIFF_EDGE[i];
    if (x >= x0 && x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0 || 1);
  }
  return 240;
}

/** Twin cones of light from the lantern, soft-edged by a blur pass. */
function paintBeams(ctx) {
  const lx = TOWER.x;
  const ly = TOWER.top - 12;
  const beams = makeCanvas(W, H);
  const bc = beams.getContext('2d');
  bc.fillStyle = linear(bc, lx, ly, 0, ly, [[0, 'rgba(255,240,190,0.42)'], [0.6, 'rgba(255,240,190,0.1)'], [1, 'rgba(255,240,190,0)']]);
  bc.beginPath();
  bc.moveTo(lx, ly - 4);
  bc.lineTo(0, ly - 66);
  bc.lineTo(0, ly + 50);
  bc.lineTo(lx, ly + 4);
  bc.fill();
  bc.fillStyle = linear(bc, lx, ly, W, ly, [[0, 'rgba(255,240,190,0.38)'], [1, 'rgba(255,240,190,0)']]);
  bc.beginPath();
  bc.moveTo(lx, ly - 3);
  bc.lineTo(W, ly - 22);
  bc.lineTo(W, ly + 18);
  bc.lineTo(lx, ly + 3);
  bc.fill();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.filter = 'blur(4px)';
  ctx.drawImage(beams, 0, 0);
  ctx.filter = 'none';
  ctx.globalAlpha = 0.5;
  ctx.drawImage(beams, 0, 0);
  ctx.restore();
}

function paintPines(ctx) {
  for (const [px, base, h] of [[480, 248, 34], [494, 247, 26], [612, 240, 40]]) {
    ctx.fillStyle = '#0a1a16';
    for (let k = 0; k < 4; k++) {
      const y = base - h + k * (h / 4.2);
      const w = 4 + k * 3.2;
      ctx.beginPath();
      ctx.moveTo(px, y);
      ctx.lineTo(px + w, y + h / 3.2);
      ctx.lineTo(px - w, y + h / 3.2);
      ctx.fill();
    }
    ctx.fillRect(px - 1, base - 4, 2, 4);
    ctx.strokeStyle = 'rgba(200,225,255,0.25)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(px, base - h);
    ctx.lineTo(px - 4 - 3 * 3.2, base - h + 3 * (h / 4.2) + h / 3.2);
    ctx.stroke();
  }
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
    ctx.fillStyle = linear(ctx, x - 16, 0, x + 16, 0, [[0, shade(color, -0.15)], [0.3, shade(color, 0.12)], [0.65, shade(color, -0.45)], [1, shade(color, -0.75)]]);
    poly(ctx, [[x - half(y0), y0], [x + half(y0), y0], [x + half(y1), y1], [x - half(y1), y1]]);
    ctx.fill();
  }
  // Masonry courses and staggered joints across the whole shaft.
  ctx.strokeStyle = 'rgba(20,10,10,0.28)';
  ctx.lineWidth = 0.6;
  for (let y = top + 5, row = 0; y < base; y += 5.5, row++) {
    const hw = half(y);
    ctx.beginPath();
    ctx.moveTo(x - hw, y);
    ctx.lineTo(x + hw, y);
    for (let j = -hw + (row % 2) * 3; j < hw; j += 6) {
      ctx.moveTo(x + j, y);
      ctx.lineTo(x + j, y + 5.5);
    }
    ctx.stroke();
  }
  // Moonlight down the western edge.
  ctx.strokeStyle = 'rgba(220,235,255,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - half(top), top);
  ctx.lineTo(x - half(base), base);
  ctx.stroke();
  // Small lit windows up the tower.
  for (const wy of [128, 186, 222]) {
    ctx.fillStyle = '#ffcf6b';
    ctx.fillRect(x - 2, wy, 4, 6);
    glow(ctx, x, wy + 3, 9, '#ffcf6b', 0.35);
  }
  // Iron gallery and railing.
  ctx.fillStyle = '#14161c';
  ctx.fillRect(x - 17, top - 3, 34, 4);
  ctx.strokeStyle = '#14161c';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(x - 17, top - 10);
  ctx.lineTo(x + 17, top - 10);
  for (let i = -16; i <= 16; i += 3.2) {
    ctx.moveTo(x + i, top - 3);
    ctx.lineTo(x + i, top - 10);
  }
  ctx.stroke();
  // Lantern room: glass panes, mullions and a glowing Fresnel lens.
  glow(ctx, x, top - 14, 70, '#fff0b8', 0.85);
  ctx.fillStyle = 'rgba(255,248,214,0.9)';
  ctx.fillRect(x - 9, top - 22, 18, 12);
  ctx.fillStyle = radial(ctx, x, top - 16, 0.5, 7, [[0, '#ffffff'], [0.5, '#fff2a8'], [1, '#ffb84a']]);
  ctx.beginPath();
  ctx.ellipse(x, top - 16, 5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,120,30,0.6)';
  ctx.lineWidth = 0.5;
  for (let k = -4; k <= 4; k += 2) {
    ctx.beginPath();
    ctx.moveTo(x - 4.5, top - 16 + k);
    ctx.lineTo(x + 4.5, top - 16 + k);
    ctx.stroke();
  }
  ctx.strokeStyle = '#14161c';
  ctx.lineWidth = 1;
  for (const mx of [-9, -3, 3, 9]) {
    ctx.beginPath();
    ctx.moveTo(x + mx, top - 22);
    ctx.lineTo(x + mx, top - 10);
    ctx.stroke();
  }
  ctx.fillStyle = '#14161c';
  ctx.beginPath();
  ctx.moveTo(x - 12, top - 22);
  ctx.quadraticCurveTo(x, top - 38, x + 12, top - 22);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, top - 34, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 0.5, top - 44, 1, 9);
  // Door with a spill of light.
  ctx.fillStyle = '#ffcf6b';
  ctx.beginPath();
  ctx.moveTo(x - 4, base);
  ctx.lineTo(x - 4, base - 9);
  ctx.arc(x, base - 9, 4, Math.PI, 0);
  ctx.lineTo(x + 4, base);
  ctx.fill();
  glow(ctx, x, base - 4, 18, '#ffcf6b', 0.5);
}

function paintCottage(ctx, rng, has) {
  // Stone footing, whitewashed walls, the shaded gable end.
  ctx.fillStyle = '#4a5560';
  ctx.fillRect(416, 244, 50, 5);
  ctx.fillStyle = linear(ctx, 418, 0, 464, 0, [[0, '#f2e8d6'], [0.5, '#d8ccb6'], [1, '#8a8a90']]);
  ctx.fillRect(418, 222, 46, 23);
  ctx.fillStyle = 'rgba(10,20,40,0.42)';
  ctx.fillRect(441, 222, 23, 23);
  // Roof with shingle courses.
  ctx.fillStyle = '#5a2a22';
  ctx.beginPath();
  ctx.moveTo(412, 224);
  ctx.lineTo(441, 204);
  ctx.lineTo(470, 224);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,6,4,0.5)';
  ctx.lineWidth = 0.6;
  for (let k = 1; k < 5; k++) {
    const y = 204 + k * 4;
    const span = (y - 204) * 1.45;
    ctx.beginPath();
    ctx.moveTo(441 - span, y);
    ctx.lineTo(441 + span, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(210,230,255,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(412, 224);
  ctx.lineTo(441, 204);
  ctx.stroke();
  // Stone chimney, block by block.
  ctx.fillStyle = '#5a5a60';
  ctx.fillRect(452, 199, 8, 15);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 0.5;
  for (let y = 202; y < 214; y += 3) {
    ctx.beginPath();
    ctx.moveTo(452, y);
    ctx.lineTo(460, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a3a40';
  ctx.fillRect(451, 198, 10, 2);
  if (!has('chimney-smoke')) {
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = `rgba(205,215,235,${0.42 - i * 0.06})`;
      ctx.beginPath();
      ctx.arc(456 + Math.sin(i * 1.3) * 2.5 + i * 1.6, 193 - i * 5.5, 2.6 + i * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Mullioned windows: the lit one sometimes keeps a cat.
  ctx.fillStyle = '#ffcf6b';
  ctx.fillRect(425, 228, 12, 11);
  glow(ctx, 431, 233, 22, '#ffb84a', 0.65);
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
  ctx.moveTo(425, 233.5);
  ctx.lineTo(437, 233.5);
  ctx.stroke();
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(446, 233, 8, 12);
  ctx.fillStyle = '#ffcf6b';
  ctx.fillRect(448, 235, 4, 3);
  glow(ctx, 450, 248, 14, '#ffb84a', 0.35);
  // A lantern on the gatepost.
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(470, 236, 1.6, 10);
  glow(ctx, 471, 235, 9, '#ffcf6b', 0.8);
  rng.next();
}

function paintFence(ctx, has) {
  ctx.strokeStyle = '#4a3424';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(550, 232);
  ctx.lineTo(612, 230);
  ctx.moveTo(550, 237);
  ctx.lineTo(612, 235);
  ctx.stroke();
  FENCE_X.forEach((x, i) => {
    if (i === MISSING_POST && has('fence-post')) return;
    ctx.fillStyle = '#4a3424';
    ctx.fillRect(x - 1.5, 228, 3, 14);
    ctx.fillStyle = 'rgba(255,220,160,0.5)';
    ctx.fillRect(x - 1.5, 228, 1, 14);
  });
}

/** White water where the swell breaks on the cliff foot. */
function paintCliffFoam(ctx, rng) {
  ctx.save();
  for (let i = 0; i < 60; i++) {
    const y = rng.range(300, H);
    const x = edgeXAt(y) + rng.range(-12, 4);
    ctx.fillStyle = `rgba(225,245,255,${rng.range(0.25, 0.7)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rng.range(2, 9), rng.range(0.8, 2), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) {
    const y = rng.range(310, H);
    glow(ctx, edgeXAt(y) - rng.range(0, 10), y, rng.range(3, 7), '#cfefff', rng.range(0.2, 0.5));
  }
  ctx.restore();
}

function edgeXAt(y) {
  for (let i = 1; i < CLIFF_EDGE.length; i++) {
    const [x0, y0] = CLIFF_EDGE[i - 1];
    const [x1, y1] = CLIFF_EDGE[i];
    if (y <= y0 && y >= y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0 || 1);
  }
  return 366;
}

// ---- the foreground shore ----

function paintShoreRocks(ctx, rng, has) {
  const rocks = [[0, 418, 44, 46], [40, 450, 72, 36], [130, 446, 60, 26], [232, 440, 72, 30], [322, 456, 52, 20]];
  for (const [x, y, rx, ry] of rocks) {
    // Foam licking the waterline.
    ctx.fillStyle = 'rgba(220,240,255,0.45)';
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.ellipse(x + rng.range(-rx, rx), y + ry * 0.1 + rng.range(-3, 6), rng.range(4, 12), 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    boulder(ctx, rng, x, y, rx, ry);
  }
  // A tide pool full of reflected stars, and its seaweed.
  ctx.fillStyle = linear(ctx, 0, 436, 0, 446, [[0, '#123052'], [1, '#081a30']]);
  ctx.beginPath();
  ctx.ellipse(120, 440, 25, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180,220,255,0.4)';
  ctx.lineWidth = 0.6;
  ctx.stroke();
  for (let i = 0; i < 10; i++) star(ctx, 102 + rng.range(0, 36), 438 + rng.range(0, 4), 0.6, 0.95, '#cfe8ff');
  ctx.strokeStyle = '#1e4a32';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 6; i++) {
    const sx = 166 + i * 5;
    ctx.beginPath();
    ctx.moveTo(sx, 452);
    ctx.quadraticCurveTo(sx + 4, 444, sx + rng.range(-2, 6), 436 + rng.range(0, 4));
    ctx.stroke();
  }
  starfish(ctx, 58, 430, 7, '#ff8a5c');
  starfish(ctx, 300, 446, 5, '#ffb35c');
  if (has('seal')) seal(ctx);
}

/** A faceted boulder: a lit top face, shadowed flanks, a moonlit rim and barnacles. */
function boulder(ctx, rng, x, y, rx, ry) {
  const top = y - ry;
  const pts = [[x - rx, H], [x - rx, y], [x - rx * 0.7, top + ry * 0.3], [x - rx * 0.2, top], [x + rx * 0.4, top + ry * 0.12], [x + rx * 0.85, top + ry * 0.5], [x + rx, y], [x + rx, H]];
  ctx.fillStyle = linear(ctx, 0, top, 0, H, [[0, '#2a3a48'], [1, '#05080c']]);
  poly(ctx, pts);
  ctx.fill();
  ctx.fillStyle = linear(ctx, x - rx, top, x + rx * 0.4, y, [[0, 'rgba(150,180,210,0.35)'], [1, 'rgba(150,180,210,0)']]);
  poly(ctx, [[x - rx * 0.7, top + ry * 0.3], [x - rx * 0.2, top], [x + rx * 0.4, top + ry * 0.12], [x + rx * 0.1, top + ry * 0.55], [x - rx * 0.5, top + ry * 0.7]]);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  poly(ctx, [[x + rx * 0.4, top + ry * 0.12], [x + rx * 0.85, top + ry * 0.5], [x + rx, y], [x + rx, H], [x + rx * 0.2, H], [x + rx * 0.1, top + ry * 0.55]]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,225,255,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - rx, y);
  ctx.lineTo(x - rx * 0.7, top + ry * 0.3);
  ctx.lineTo(x - rx * 0.2, top);
  ctx.stroke();
  for (let i = 0; i < 14; i++) {
    const bx = x + rng.range(-rx * 0.9, rx * 0.9);
    const by = y + rng.range(-ry * 0.1, ry * 0.5);
    ctx.fillStyle = `rgba(210,220,230,${rng.range(0.25, 0.55)})`;
    ctx.beginPath();
    ctx.arc(bx, by, rng.range(0.6, 1.5), 0, Math.PI * 2);
    ctx.fill();
  }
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
  ctx.fillStyle = radial(ctx, 228, 404, 2, 26, [[0, '#8a9aa6'], [0.6, '#3a4650'], [1, '#1a2026']]);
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
  ctx.strokeStyle = 'rgba(210,235,255,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(232, 412, 12, Math.PI * 1.1, Math.PI * 1.6);
  ctx.stroke();
}
