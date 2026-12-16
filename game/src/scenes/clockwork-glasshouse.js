// Chapter II: The Clockwork Glasshouse. Golden hour inside an iron-and-glass conservatory:
// god rays through the panes, a brass orrery turning on meshed gears, a flowering plant,
// a wind-up bird on its swing and a tinkerer's workbench. Eight differences, split
// evenly between the two sides, several of them small brass details.

import { createRng } from '../rng.js';
import { SCENE_W as W, SCENE_H as H } from '../config.js';
import { linear, radial, glow, bloom, vignette, grain, gear, shade, withAlpha } from '../paint-kit.js';

const SEED = 4417;
const FLOOR = 330;
const BIG_GEAR = { x: 308, y: 214, r: 64 };
const SMALL_GEAR = { x: 372, y: 169, r: 18 };
const MID_GEAR = { x: 223, y: 245, r: 30 };
const BLOOMS = [[58, 250], [128, 262], [96, 304], [40, 316]];
const VARIANT_BLOOM = 1;
const BUTTERFLIES = [[250, 150, 1], [118, 196, 0.8], [410, 104, 0.75]];

export const clockworkGlasshouse = {
  id: 'clockwork-glasshouse',
  chapter: 'II',
  title: 'The Clockwork Glasshouse',
  blurb: 'Golden hour among brass and glass. Small things tick out of place.',
  tip: 'Tip: count the gears, then follow every chain to its end.',
  timeSec: 100,
  accent: '#ffcf6b',
  diffs: [
    { id: 'pane-crack', side: 'L', x: 86, y: 92, r: 26, note: 'A pane has cracked' },
    { id: 'butterfly', side: 'R', x: 250, y: 150, r: 20, note: 'A butterfly changed its wings' },
    { id: 'small-gear', side: 'R', x: SMALL_GEAR.x, y: SMALL_GEAR.y, r: 24, note: 'A gear slipped out' },
    { id: 'bloom-color', side: 'L', x: BLOOMS[VARIANT_BLOOM][0], y: BLOOMS[VARIANT_BLOOM][1], r: 20, note: 'A blossom turned gold' },
    { id: 'tea-steam', side: 'L', x: 462, y: 302, r: 22, note: 'The teapot went cold' },
    { id: 'book-spine', side: 'R', x: 572, y: 334, r: 22, note: 'A book was rebound in red' },
    { id: 'watch-chain', side: 'R', x: 516, y: 350, r: 20, note: 'The watch lost its chain' },
    { id: 'bird-key', side: 'L', x: 530, y: 158, r: 20, note: 'The bird lost its wind-up key' },
  ],
  paint(ctx, has) {
    const rng = createRng(SEED);
    paintSkyBeyondGlass(ctx, rng);
    paintIronFrame(ctx, rng, has);
    paintFloor(ctx);
    paintGodRays(ctx);
    paintOrrery(ctx, has);
    paintPlant(ctx, rng, has);
    paintHangingFern(ctx, rng);
    paintBirdSwing(ctx, has);
    paintWorkbench(ctx, rng, has);
    for (const [x, y, s] of BUTTERFLIES) {
      const changed = x === 250 && has('butterfly');
      butterfly(ctx, x, y, s, changed ? '#ff8a3a' : '#4fb8ff');
    }
    paintMotes(ctx, rng);
    bloom(ctx, W, H, 10, 0.38);
    vignette(ctx, W, H, 0.45, '40,16,0');
    grain(ctx, rng, W, H, 8);
  },
};

function paintSkyBeyondGlass(ctx, rng) {
  ctx.fillStyle = linear(ctx, 0, 0, 0, FLOOR, [
    [0, '#5b3c7e'],
    [0.38, '#d9727a'],
    [0.72, '#ffb876'],
    [1, '#ffe4a6'],
  ]);
  ctx.fillRect(0, 0, W, FLOOR);
  glow(ctx, 486, 262, 190, '#fff0b8', 0.75);
  glow(ctx, 486, 262, 60, '#ffffff', 0.6);
  // Tree line beyond the glass, rim-lit by the low sun.
  for (let i = 0; i < 26; i++) {
    const x = i * 26 + rng.range(-8, 8);
    const r = rng.range(22, 40);
    const y = 300 - rng.range(0, 26);
    ctx.fillStyle = withAlpha('#3a4a3c', 0.85);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,120,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, r - 1, Math.PI * 1.1, Math.PI * 1.7);
    ctx.stroke();
  }
  ctx.fillStyle = '#2f3a2e';
  ctx.fillRect(0, 300, W, FLOOR - 300);
}

function paintIronFrame(ctx, rng, has) {
  const apex = { x: 308, y: -70 };
  // Faint reflections on some panes.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i++) {
    const x = rng.range(0, W);
    const y = rng.range(10, 250);
    ctx.fillStyle = `rgba(255,255,255,${rng.range(0.03, 0.09)})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 14, y);
    ctx.lineTo(x + 44, y + 60);
    ctx.lineTo(x + 30, y + 60);
    ctx.fill();
  }
  ctx.restore();
  ctx.lineCap = 'round';
  // Ribs fanning down from the apex.
  for (let i = -5; i <= 5; i++) {
    const fx = 308 + i * 78;
    rib(ctx, () => {
      ctx.moveTo(apex.x + i * 6, apex.y);
      ctx.quadraticCurveTo(apex.x + i * 40, 120, fx, FLOOR);
    });
  }
  // Rings of the dome.
  for (let k = 1; k <= 4; k++) {
    rib(ctx, () => {
      ctx.ellipse(apex.x, apex.y, 160 + k * 120, 70 + k * 78, 0, 0.12, Math.PI - 0.12);
    });
  }
  if (has('pane-crack')) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1;
    const cx = 86;
    const cy = 92;
    for (const [dx, dy] of [[-18, -14], [16, -12], [20, 10], [-12, 18], [2, 22]]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + dx * 0.5 + 3, cy + dy * 0.5 - 2);
      ctx.lineTo(cx + dx, cy + dy);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 1.6);
    ctx.stroke();
  }
}

function rib(ctx, pathFn) {
  ctx.strokeStyle = '#2b211c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  pathFn();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,205,120,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  pathFn();
  ctx.stroke();
}

function paintFloor(ctx) {
  ctx.fillStyle = '#6a3b26';
  ctx.fillRect(0, FLOOR, W, H - FLOOR);
  const vx = 308;
  const vy = 190;
  for (let row = 0; row < 9; row++) {
    const y0 = FLOOR + Math.pow(row / 9, 1.6) * (H - FLOOR);
    const y1 = FLOOR + Math.pow((row + 1) / 9, 1.6) * (H - FLOOR);
    for (let col = -14; col < 14; col++) {
      const sx = (y) => vx + (col * 44) * ((y - vy) / (FLOOR - vy));
      const ex = (y) => vx + ((col + 1) * 44) * ((y - vy) / (FLOOR - vy));
      ctx.fillStyle = (row + col) % 2 === 0 ? '#c8875a' : '#7a3f26';
      ctx.beginPath();
      ctx.moveTo(sx(y0), y0);
      ctx.lineTo(ex(y0), y0);
      ctx.lineTo(ex(y1), y1);
      ctx.lineTo(sx(y1), y1);
      ctx.fill();
    }
  }
  ctx.fillStyle = linear(ctx, 0, FLOOR, 0, H, [[0, 'rgba(255,190,110,0.35)'], [1, 'rgba(30,10,0,0.45)']]);
  ctx.fillRect(0, FLOOR, W, H - FLOOR);
}

function paintGodRays(ctx) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const beams = [[40, 0.09, 60], [150, 0.07, 40], [250, 0.1, 70], [380, 0.06, 36]];
  for (const [x, a, w] of beams) {
    ctx.fillStyle = linear(ctx, x, 0, x + 260, H, [[0, `rgba(255,230,160,${a})`], [1, 'rgba(255,230,160,0)']]);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + w, 0);
    ctx.lineTo(x + w + 300, H);
    ctx.lineTo(x + 240, H);
    ctx.fill();
  }
  ctx.restore();
}

function paintOrrery(ctx, has) {
  // Pedestal.
  ctx.fillStyle = linear(ctx, 290, 0, 326, 0, [[0, '#5a3a14'], [0.5, '#e0b060'], [1, '#4a2c0c']]);
  ctx.fillRect(296, 236, 24, 90);
  ctx.fillStyle = linear(ctx, 262, 0, 354, 0, [[0, '#4a2c0c'], [0.5, '#d9a650'], [1, '#3a2008']]);
  ctx.beginPath();
  ctx.moveTo(266, 342);
  ctx.lineTo(350, 342);
  ctx.lineTo(336, 320);
  ctx.lineTo(280, 320);
  ctx.fill();
  ctx.fillStyle = 'rgba(30,10,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(308, 346, 60, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  gear(ctx, BIG_GEAR.x, BIG_GEAR.y, BIG_GEAR.r, 24, 0.08, '#c9973f');
  gear(ctx, MID_GEAR.x, MID_GEAR.y, MID_GEAR.r, 14, 0.2, '#b98536');
  if (!has('small-gear')) gear(ctx, SMALL_GEAR.x, SMALL_GEAR.y, SMALL_GEAR.r, 10, 0.3, '#d6a85a');

  // The sun orb, its rings and planets.
  glow(ctx, 308, 214, 90, '#ffcf6b', 0.7);
  ctx.fillStyle = radial(ctx, 302, 207, 2, 22, [[0, '#fffbe0'], [0.5, '#ffc84a'], [1, '#d2701c']]);
  ctx.beginPath();
  ctx.arc(308, 214, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2c46a';
  ctx.lineWidth = 2;
  for (const [rx, ry, rot] of [[78, 22, -0.25], [58, 16, 0.35]]) {
    ctx.beginPath();
    ctx.ellipse(308, 214, rx, ry, rot, 0, Math.PI * 2);
    ctx.stroke();
  }
  planet(ctx, 308 + Math.cos(2.4) * 78, 214 + Math.sin(2.4) * 22 + Math.cos(2.4) * -19, 7, '#6fd3ff');
  planet(ctx, 364, 228, 5, '#ff7a5c');
  planet(ctx, 252, 206, 4.5, '#b7f06b');
}

function planet(ctx, x, y, r, color) {
  glow(ctx, x, y, r * 3, color, 0.4);
  ctx.fillStyle = radial(ctx, x - r * 0.4, y - r * 0.4, 0.5, r * 1.2, [[0, '#ffffff'], [0.4, color], [1, shade(color, -0.6)]]);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function paintPlant(ctx, rng, has) {
  // Leaves first, then the pot in front of their stems.
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + rng.range(-1.1, 1.1);
    const len = rng.range(70, 150);
    const bx = 92;
    const by = 388;
    const tx = bx + Math.cos(a) * len;
    const ty = by + Math.sin(a) * len;
    ctx.strokeStyle = '#2f5a2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + (tx - bx) * 0.4, ty + 30, tx, ty);
    ctx.stroke();
    leaf(ctx, tx, ty, rng.range(18, 30), a + rng.range(-0.3, 0.3), rng.pick(['#3f8a3a', '#4d9c42', '#367a34']));
  }
  BLOOMS.forEach(([x, y], i) => {
    const gold = i === VARIANT_BLOOM && has('bloom-color');
    blossom(ctx, x, y, gold ? '#ffd23f' : '#ff4f7b');
  });
  ctx.fillStyle = linear(ctx, 60, 0, 124, 0, [[0, '#8a3a1c'], [0.4, '#d9773f'], [1, '#6a2a12']]);
  ctx.beginPath();
  ctx.moveTo(58, 380);
  ctx.lineTo(126, 380);
  ctx.lineTo(116, 438);
  ctx.lineTo(68, 438);
  ctx.fill();
  ctx.fillStyle = '#a24a22';
  ctx.fillRect(54, 374, 76, 10);
}

function leaf(ctx, x, y, s, a, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a + Math.PI / 2);
  ctx.fillStyle = linear(ctx, -s, 0, s, 0, [[0, shade(color, -0.35)], [0.5, shade(color, 0.25)], [1, shade(color, -0.2)]]);
  ctx.beginPath();
  ctx.moveTo(0, s);
  ctx.bezierCurveTo(-s, s * 0.4, -s * 0.8, -s * 0.9, 0, -s * 1.1);
  ctx.bezierCurveTo(s * 0.8, -s * 0.9, s, s * 0.4, 0, s);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,255,180,0.45)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(0, s);
  ctx.lineTo(0, -s);
  for (let k = -2; k <= 2; k++) {
    ctx.moveTo(0, k * s * 0.3);
    ctx.lineTo(-s * 0.55, k * s * 0.3 - s * 0.25);
    ctx.moveTo(0, k * s * 0.3);
    ctx.lineTo(s * 0.55, k * s * 0.3 - s * 0.25);
  }
  ctx.stroke();
  ctx.restore();
}

function blossom(ctx, x, y, color) {
  glow(ctx, x, y, 22, color, 0.35);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = radial(ctx, x, y, 1, 12, [[0, shade(color, 0.5)], [1, color]]);
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 6.5, 4.5, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff1a8';
  ctx.beginPath();
  ctx.arc(x, y, 2.6, 0, Math.PI * 2);
  ctx.fill();
}

function paintHangingFern(ctx, rng) {
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(190, 0);
  ctx.lineTo(190, 46);
  ctx.moveTo(178, 60);
  ctx.lineTo(190, 46);
  ctx.lineTo(202, 60);
  ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const dir = i % 2 === 0 ? -1 : 1;
    const len = rng.range(40, 90);
    const spread = rng.range(10, 46) * dir;
    ctx.strokeStyle = rng.pick(['#4f9a3c', '#3c7d30', '#64ad48']);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(190, 62);
    ctx.quadraticCurveTo(190 + spread, 62, 190 + spread * 1.4, 62 + len);
    ctx.stroke();
    for (let k = 1; k < 7; k++) {
      const t = k / 7;
      const px = 190 + spread * 1.4 * t * t + spread * 2 * t * (1 - t) * 0.5;
      const py = 62 + len * t * t;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - 5, py + 4);
      ctx.moveTo(px, py);
      ctx.lineTo(px + 5, py + 4);
      ctx.stroke();
    }
  }
  ctx.fillStyle = linear(ctx, 172, 0, 208, 0, [[0, '#5a3218'], [0.5, '#a8683a'], [1, '#4a2810']]);
  ctx.beginPath();
  ctx.ellipse(190, 64, 20, 9, 0, 0, Math.PI);
  ctx.fill();
}

function paintBirdSwing(ctx, has) {
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(520, 0);
  ctx.lineTo(520, 132);
  ctx.stroke();
  ctx.strokeStyle = '#d9a650';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(520, 160, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#8a5a20';
  ctx.fillRect(496, 186, 48, 3);
  // Brass bird perched on the bar, facing left.
  ctx.fillStyle = radial(ctx, 514, 168, 2, 18, [[0, '#ffe7a8'], [0.5, '#d29a44'], [1, '#7a4a14']]);
  ctx.beginPath();
  ctx.ellipse(520, 174, 14, 10, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(507, 164, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3008';
  ctx.beginPath();
  ctx.moveTo(500, 163);
  ctx.lineTo(492, 166);
  ctx.lineTo(500, 167);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(532, 172);
  ctx.lineTo(548, 166);
  ctx.lineTo(546, 178);
  ctx.fill();
  ctx.fillStyle = '#3ad7ff';
  ctx.beginPath();
  ctx.arc(505, 162, 1.8, 0, Math.PI * 2);
  ctx.fill();
  glow(ctx, 505, 162, 6, '#3ad7ff', 0.6);
  // Rivets along the wing.
  ctx.fillStyle = '#fff0c0';
  for (let i = 0; i < 4; i++) ctx.fillRect(515 + i * 4, 172 - i, 1.4, 1.4);
  if (!has('bird-key')) {
    ctx.strokeStyle = '#e9c27a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(528, 166);
    ctx.lineTo(531, 154);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(527, 151, 4, 2.6, -0.3, 0, Math.PI * 2);
    ctx.ellipse(536, 149, 4, 2.6, -0.3, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function paintWorkbench(ctx, rng, has) {
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(430, 366, 8, 96);
  ctx.fillRect(600, 366, 8, 96);
  ctx.fillStyle = linear(ctx, 0, 356, 0, 368, [[0, '#9a6236'], [1, '#5a3318']]);
  ctx.fillRect(418, 356, 198, 12);
  ctx.fillStyle = 'rgba(255,220,150,0.4)';
  ctx.fillRect(418, 356, 198, 1.5);
  // Teapot.
  ctx.fillStyle = radial(ctx, 454, 328, 2, 30, [[0, '#9ff2e0'], [0.45, '#2f9e8e'], [1, '#0f4a42']]);
  ctx.beginPath();
  ctx.ellipse(462, 338, 24, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1b6a5e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(440, 336);
  ctx.quadraticCurveTo(428, 330, 426, 318);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(488, 338, 9, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.fillStyle = '#d9a650';
  ctx.beginPath();
  ctx.ellipse(462, 320, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(462, 315, 3, 0, Math.PI * 2);
  ctx.fill();
  if (!has('tea-steam')) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    for (const ox of [-6, 5]) {
      ctx.beginPath();
      ctx.moveTo(462 + ox, 310);
      ctx.bezierCurveTo(462 + ox - 8, 302, 462 + ox + 8, 296, 462 + ox, 286);
      ctx.stroke();
    }
  }
  // Pocket watch and its chain.
  ctx.fillStyle = radial(ctx, 504, 346, 1, 11, [[0, '#fff2c8'], [0.6, '#e0b25a'], [1, '#8a5a18']]);
  ctx.beginPath();
  ctx.arc(506, 349, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.arc(506, 349, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2008';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(506, 349);
  ctx.lineTo(506, 345);
  ctx.moveTo(506, 349);
  ctx.lineTo(509, 350);
  ctx.stroke();
  if (!has('watch-chain')) {
    ctx.strokeStyle = '#f2c46a';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([2, 1.5]);
    ctx.beginPath();
    ctx.moveTo(514, 345);
    ctx.quadraticCurveTo(526, 360, 534, 352);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // A stack of books.
  const spines = ['#7a2f5a', '#2f6fb0', '#3c8a4a', '#c8963c'];
  spines.forEach((c, i) => {
    const color = i === 1 && has('book-spine') ? '#b8322a' : c;
    const y = 348 - i * 8;
    const shift = rng.range(-4, 4);
    ctx.fillStyle = linear(ctx, 0, y, 0, y + 8, [[0, shade(color, 0.3)], [1, shade(color, -0.3)]]);
    ctx.fillRect(548 + shift, y, 50, 8);
    ctx.fillStyle = 'rgba(255,230,160,0.7)';
    ctx.fillRect(556 + shift, y + 3, 10, 1.2);
  });
  // Brass tools.
  ctx.strokeStyle = '#d9a650';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(436, 352);
  ctx.lineTo(420, 344);
  ctx.stroke();
}

function butterfly(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  glow(ctx, 0, 0, 16, color, 0.3);
  for (const dir of [-1, 1]) {
    ctx.fillStyle = radial(ctx, dir * 6, -3, 1, 10, [[0, shade(color, 0.5)], [0.7, color], [1, '#14203a']]);
    ctx.beginPath();
    ctx.ellipse(dir * 6, -3, 7, 5.5, dir * -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(dir * 4.5, 4, 4.5, 3.6, dir * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#1a1010';
  ctx.fillRect(-0.8, -6, 1.6, 12);
  ctx.restore();
}

function paintMotes(ctx, rng) {
  for (let i = 0; i < 40; i++) {
    glow(ctx, rng.range(0, W), rng.range(0, H), rng.range(2, 5), '#fff0c0', rng.range(0.3, 0.8));
  }
}
