// Chapter II: The Clockwork Glasshouse. Golden hour inside a Victorian conservatory:
// riveted wrought-iron ribs with scrollwork brackets, blurred god rays through misted
// panes, copper pipes and a pressure gauge on the back wall, an engraved brass orrery on
// meshed gears with a swinging pendulum, a split-leaf monstera in bloom, a fern with
// trailing ivy, a glass cloche terrarium, an orchid, a wind-up bird and a potting bench.
// Eight differences, split evenly between the two sides, several of them brass details.

import { createRng } from '../rng.js';
import { SCENE_W as W, SCENE_H as H } from '../config.js';
import { makeCanvas, linear, radial, glow, bloom, vignette, grain, gear, shade, withAlpha } from '../paint-kit.js';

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
    paintBackWall(ctx);
    paintFloor(ctx, rng);
    paintGodRays(ctx);
    paintShadows(ctx);
    paintOrrery(ctx, has);
    paintCloche(ctx, rng);
    paintPlant(ctx, rng, has);
    paintOrchid(ctx);
    paintHangingFern(ctx, rng);
    paintBirdSwing(ctx, has);
    paintWorkbench(ctx, rng, has);
    for (const [x, y, s] of BUTTERFLIES) {
      const changed = x === 250 && has('butterfly');
      butterfly(ctx, x, y, s, changed ? '#ff8a3a' : '#4fb8ff');
    }
    paintMotes(ctx, rng);
    bloom(ctx, W, H, 10, 0.4);
    vignette(ctx, W, H, 0.45, '40,16,0');
    grain(ctx, rng, W, H, 7);
  },
};

// ---- beyond the glass, and the glass itself ----

function paintSkyBeyondGlass(ctx, rng) {
  ctx.fillStyle = linear(ctx, 0, 0, 0, FLOOR, [[0, '#5b3c7e'], [0.38, '#d9727a'], [0.72, '#ffb876'], [1, '#ffe4a6']]);
  ctx.fillRect(0, 0, W, FLOOR);
  glow(ctx, 486, 262, 200, '#fff0b8', 0.8);
  glow(ctx, 486, 262, 60, '#ffffff', 0.6);
  for (let i = 0; i < 26; i++) {
    const x = i * 26 + rng.range(-8, 8);
    const r = rng.range(22, 40);
    const y = 300 - rng.range(0, 26);
    ctx.fillStyle = withAlpha('#3a4a3c', 0.85);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,120,0.4)';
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
  // Glass sheen and condensation glints.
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
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = `rgba(255,250,235,${rng.range(0.1, 0.4)})`;
    ctx.beginPath();
    ctx.arc(rng.range(0, W), rng.range(0, 290), rng.range(0.4, 1.3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.lineCap = 'round';
  const ribs = [];
  for (let i = -5; i <= 5; i++) {
    const fx = 308 + i * 78;
    const path = () => {
      ctx.moveTo(apex.x + i * 6, apex.y);
      ctx.quadraticCurveTo(apex.x + i * 40, 120, fx, FLOOR);
    };
    rib(ctx, path);
    ribs.push([apex.x + i * 6, apex.x + i * 40, fx]);
  }
  for (let k = 1; k <= 4; k++) {
    rib(ctx, () => ctx.ellipse(apex.x, apex.y, 160 + k * 120, 70 + k * 78, 0, 0.12, Math.PI - 0.12));
  }
  // Rivets along every rib.
  for (const [x0, cx, x1] of ribs) {
    for (let t = 0.08; t < 1; t += 0.07) {
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
      const y = (1 - t) * (1 - t) * apex.y + 2 * (1 - t) * t * 120 + t * t * FLOOR;
      if (y < 0) continue;
      ctx.fillStyle = '#e8b866';
      ctx.beginPath();
      ctx.arc(x, y, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Scrollwork brackets where the ribs meet the low ring.
  for (const [, , fx] of ribs) scroll(ctx, fx, 292);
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
  ctx.strokeStyle = '#231a16';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  pathFn();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,205,120,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  pathFn();
  ctx.stroke();
}

/** A pair of wrought-iron C-scrolls bracing a rib. */
function scroll(ctx, x, y) {
  if (x < -10 || x > W + 10) return;
  ctx.save();
  ctx.strokeStyle = '#231a16';
  ctx.lineWidth = 1.8;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 2.6; a += 0.2) {
      const r = 2 + a * 1.6;
      const px = x + dir * (10 - Math.cos(a) * r * 0.6);
      const py = y + 14 - Math.sin(a) * r * 0.6 - a * 2;
      if (a === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function paintBackWall(ctx) {
  // Low brick plinth wall under the glass, with copper pipes, valves and a gauge.
  ctx.fillStyle = linear(ctx, 0, 296, 0, FLOOR, [[0, '#7a3a26'], [1, '#4a2016']]);
  ctx.fillRect(0, 300, W, FLOOR - 300);
  ctx.strokeStyle = 'rgba(30,10,4,0.45)';
  ctx.lineWidth = 0.7;
  for (let y = 306, row = 0; y < FLOOR; y += 6, row++) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    for (let x = (row % 2) * 9; x < W; x += 18) {
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  for (const [y, w] of [[304, 5], [314, 3.5]]) {
    ctx.fillStyle = linear(ctx, 0, y - w / 2, 0, y + w / 2, [[0, '#ffc08a'], [0.4, '#c8682e'], [1, '#5a2410']]);
    ctx.fillRect(0, y - w / 2, W, w);
  }
  for (const x of [150, 360, 610]) {
    ctx.fillStyle = '#7a3a18';
    ctx.fillRect(x - 3, 300, 6, 18);
  }
  // Valve wheel and pressure gauge.
  ctx.strokeStyle = '#d9a650';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(250, 304, 6, 0, Math.PI * 2);
  ctx.moveTo(244, 304);
  ctx.lineTo(256, 304);
  ctx.moveTo(250, 298);
  ctx.lineTo(250, 310);
  ctx.stroke();
  ctx.fillStyle = '#c8682e';
  ctx.fillRect(398, 290, 4, 12);
  ctx.fillStyle = radial(ctx, 398, 284, 1, 11, [[0, '#fff8e6'], [0.75, '#efe2c4'], [1, '#8a5a18']]);
  ctx.beginPath();
  ctx.arc(400, 286, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8862e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#3a2008';
  ctx.lineWidth = 0.6;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * 0.8 + (i / 8) * Math.PI * 1.4;
    ctx.beginPath();
    ctx.moveTo(400 + Math.cos(a) * 6, 286 + Math.sin(a) * 6);
    ctx.lineTo(400 + Math.cos(a) * 7.6, 286 + Math.sin(a) * 7.6);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(400, 286);
  ctx.lineTo(404.5, 281.5);
  ctx.stroke();
}

function paintFloor(ctx, rng) {
  ctx.fillStyle = '#7a4128';
  ctx.fillRect(0, FLOOR, W, H - FLOOR);
  const vx = 308;
  const vy = 190;
  const rows = 9;
  const xAt = (col, y) => vx + col * 44 * ((y - vy) / (FLOOR - vy));
  for (let row = 0; row < rows; row++) {
    const y0 = FLOOR + Math.pow(row / rows, 1.6) * (H - FLOOR);
    const y1 = FLOOR + Math.pow((row + 1) / rows, 1.6) * (H - FLOOR);
    for (let col = -14; col < 14; col++) {
      const shadeK = rng.range(-0.06, 0.06);
      const base = (row + col) % 2 === 0 ? '#c98a5c' : '#a85a36';
      ctx.fillStyle = shade(base, shadeK);
      ctx.beginPath();
      ctx.moveTo(xAt(col, y0) + 0.6, y0 + 0.6);
      ctx.lineTo(xAt(col + 1, y0) - 0.6, y0 + 0.6);
      ctx.lineTo(xAt(col + 1, y1) - 0.6, y1 - 0.6);
      ctx.lineTo(xAt(col, y1) + 0.6, y1 - 0.6);
      ctx.fill();
      // An encaustic diamond inlay in every other tile.
      if ((row + col) % 2 === 0) {
        const mx = (xAt(col, y0) + xAt(col + 1, y0) + xAt(col, y1) + xAt(col + 1, y1)) / 4;
        const my = (y0 + y1) / 2;
        const hw = (xAt(col + 1, my) - xAt(col, my)) * 0.28;
        const hh = (y1 - y0) * 0.28;
        ctx.fillStyle = '#5a6e5a';
        ctx.beginPath();
        ctx.moveTo(mx, my - hh);
        ctx.lineTo(mx + hw, my);
        ctx.lineTo(mx, my + hh);
        ctx.lineTo(mx - hw, my);
        ctx.fill();
        ctx.fillStyle = '#e8c27a';
        ctx.beginPath();
        ctx.arc(mx, my, Math.max(0.8, hh * 0.25), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.fillStyle = linear(ctx, 0, FLOOR, 0, H, [[0, 'rgba(255,190,110,0.32)'], [1, 'rgba(30,10,0,0.42)']]);
  ctx.fillRect(0, FLOOR, W, H - FLOOR);
}

function paintGodRays(ctx) {
  const rays = makeCanvas(W, H);
  const rc = rays.getContext('2d');
  for (const [x, a, w] of [[20, 0.13, 64], [130, 0.1, 40], [236, 0.15, 78], [372, 0.08, 36], [456, 0.07, 30]]) {
    rc.fillStyle = linear(rc, x, 0, x + 300, H, [[0, `rgba(255,226,150,${a})`], [0.7, `rgba(255,210,130,${a * 0.5})`], [1, 'rgba(255,210,130,0)']]);
    rc.beginPath();
    rc.moveTo(x, 0);
    rc.lineTo(x + w, 0);
    rc.lineTo(x + w + 300, H);
    rc.lineTo(x + 240, H);
    rc.fill();
  }
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.filter = 'blur(6px)';
  ctx.drawImage(rays, 0, 0);
  ctx.filter = 'none';
  ctx.restore();
}

/** Soft contact shadows under everything standing on the tiles, cast down-right by the sun. */
function paintShadows(ctx) {
  for (const [x, y, rx, ry] of [[100, 440, 54, 9], [316, 346, 66, 9], [212, 442, 30, 6], [520, 446, 104, 10], [398, 432, 22, 5]]) {
    ctx.fillStyle = radial(ctx, x, y, 2, rx, [[0, 'rgba(40,12,0,0.5)'], [1, 'rgba(40,12,0,0)']]);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ---- the orrery ----

function paintOrrery(ctx, has) {
  ctx.fillStyle = linear(ctx, 290, 0, 326, 0, [[0, '#5a3a14'], [0.45, '#f0c070'], [0.55, '#e0b060'], [1, '#4a2c0c']]);
  ctx.fillRect(296, 236, 24, 90);
  ctx.strokeStyle = 'rgba(60,30,4,0.6)';
  ctx.lineWidth = 0.8;
  for (const y of [252, 270, 300]) {
    ctx.beginPath();
    ctx.moveTo(296, y);
    ctx.lineTo(320, y);
    ctx.stroke();
  }
  ctx.fillStyle = linear(ctx, 262, 0, 354, 0, [[0, '#4a2c0c'], [0.5, '#e8b45c'], [1, '#3a2008']]);
  ctx.beginPath();
  ctx.moveTo(266, 342);
  ctx.lineTo(350, 342);
  ctx.lineTo(336, 320);
  ctx.lineTo(280, 320);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,230,170,0.5)';
  ctx.fillRect(280, 320, 56, 1.2);
  // Pendulum swinging from the pedestal's arm.
  ctx.strokeStyle = '#c99a45';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(296, 258);
  ctx.lineTo(272, 260);
  ctx.moveTo(272, 260);
  ctx.lineTo(262, 304);
  ctx.stroke();
  ctx.fillStyle = radial(ctx, 260, 306, 1, 9, [[0, '#fff2c0'], [0.6, '#d9a650'], [1, '#6a4010']]);
  ctx.beginPath();
  ctx.arc(261, 308, 7, 0, Math.PI * 2);
  ctx.fill();

  // Engraved outer ring behind the gears.
  ctx.strokeStyle = '#a8782e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(BIG_GEAR.x, BIG_GEAR.y, BIG_GEAR.r + 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffe3a0';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r0 = BIG_GEAR.r + 8.5;
    const r1 = BIG_GEAR.r + (i % 4 === 0 ? 13 : 11.5);
    ctx.beginPath();
    ctx.moveTo(BIG_GEAR.x + Math.cos(a) * r0, BIG_GEAR.y + Math.sin(a) * r0);
    ctx.lineTo(BIG_GEAR.x + Math.cos(a) * r1, BIG_GEAR.y + Math.sin(a) * r1);
    ctx.stroke();
  }

  gear(ctx, BIG_GEAR.x, BIG_GEAR.y, BIG_GEAR.r, 24, 0.08, '#c9973f');
  gear(ctx, MID_GEAR.x, MID_GEAR.y, MID_GEAR.r, 14, 0.2, '#b98536');
  if (!has('small-gear')) gear(ctx, SMALL_GEAR.x, SMALL_GEAR.y, SMALL_GEAR.r, 10, 0.3, '#d6a85a');
  // Bevel highlights on the big wheels.
  ctx.strokeStyle = 'rgba(255,240,200,0.55)';
  ctx.lineWidth = 1.2;
  for (const g of [BIG_GEAR, MID_GEAR]) {
    ctx.beginPath();
    ctx.arc(g.x, g.y, g.r * 0.8, Math.PI * 1.05, Math.PI * 1.6);
    ctx.stroke();
  }

  glow(ctx, 308, 214, 92, '#ffcf6b', 0.75);
  ctx.fillStyle = radial(ctx, 302, 207, 2, 22, [[0, '#fffbe0'], [0.5, '#ffc84a'], [1, '#d2701c']]);
  ctx.beginPath();
  ctx.arc(308, 214, 20, 0, Math.PI * 2);
  ctx.fill();
  for (const [rx, ry, rot] of [[78, 22, -0.25], [58, 16, 0.35]]) {
    ctx.strokeStyle = '#7a4a14';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.ellipse(308, 214, rx, ry, rot, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#f6cc78';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  planet(ctx, 308 + Math.cos(2.4) * 78, 214 + Math.sin(2.4) * 22 + Math.cos(2.4) * -19, 7, '#6fd3ff');
  planet(ctx, 364, 228, 5, '#ff7a5c');
  planet(ctx, 252, 206, 4.5, '#b7f06b');
}

function planet(ctx, x, y, r, color) {
  glow(ctx, x, y, r * 3, color, 0.45);
  ctx.fillStyle = radial(ctx, x - r * 0.4, y - r * 0.4, 0.5, r * 1.2, [[0, '#ffffff'], [0.4, color], [1, shade(color, -0.6)]]);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// ---- botanicals ----

function paintCloche(ctx, rng) {
  // A three-legged stool with a glass cloche over a tiny fern and toadstools.
  ctx.strokeStyle = '#4a2a14';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(198, 404);
  ctx.lineTo(192, 440);
  ctx.moveTo(226, 404);
  ctx.lineTo(232, 440);
  ctx.moveTo(212, 406);
  ctx.lineTo(212, 444);
  ctx.stroke();
  ctx.fillStyle = linear(ctx, 0, 398, 0, 408, [[0, '#a8683a'], [1, '#5a3218']]);
  ctx.beginPath();
  ctx.ellipse(212, 402, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3020';
  ctx.beginPath();
  ctx.ellipse(212, 398, 15, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.32;
    ctx.strokeStyle = '#4f9a3c';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(210, 397);
    ctx.quadraticCurveTo(210 + Math.cos(a) * 8, 388, 210 + Math.cos(a) * 14, 397 + Math.sin(a) * 18);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8483a';
  ctx.beginPath();
  ctx.arc(219, 394, 3.4, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(218.6, 394, 1, 3);
  // The glass: a faint body, a bright rim highlight and a knob.
  ctx.fillStyle = 'rgba(220,240,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(196, 400);
  ctx.lineTo(196, 380);
  ctx.quadraticCurveTo(196, 360, 212, 360);
  ctx.quadraticCurveTo(228, 360, 228, 380);
  ctx.lineTo(228, 400);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(200, 392);
  ctx.lineTo(200, 380);
  ctx.quadraticCurveTo(200, 366, 210, 364);
  ctx.stroke();
  ctx.fillStyle = 'rgba(240,250,255,0.8)';
  ctx.beginPath();
  ctx.arc(212, 357, 2.6, 0, Math.PI * 2);
  ctx.fill();
  rng.next();
}

function paintPlant(ctx, rng, has) {
  // Split-leaf monstera painted on its own layer so the leaf splits cut cleanly.
  const layer = makeCanvas(W, H);
  const lc = layer.getContext('2d');
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + rng.range(-1.15, 1.15);
    const len = rng.range(80, 158);
    const bx = 92;
    const by = 388;
    const tx = bx + Math.cos(a) * len;
    const ty = by + Math.sin(a) * len;
    lc.strokeStyle = '#2f5a2a';
    lc.lineWidth = 2.2;
    lc.beginPath();
    lc.moveTo(bx, by);
    lc.quadraticCurveTo(bx + (tx - bx) * 0.4, ty + 30, tx, ty);
    lc.stroke();
    monstera(lc, tx, ty, rng.range(22, 32), a + rng.range(-0.3, 0.3), rng.pick(['#3f8a3a', '#4d9c42', '#367a34', '#2f7040']), rng);
  }
  ctx.drawImage(layer, 0, 0);
  BLOOMS.forEach(([x, y], i) => {
    const gold = i === VARIANT_BLOOM && has('bloom-color');
    blossom(ctx, x, y, gold ? '#ffd23f' : '#ff4f7b');
  });
  terracotta(ctx, 92, 380, 72, 58);
}

/** A heart-shaped split leaf with a lit midrib, veins and fenestration slits. */
function monstera(ctx, x, y, s, a, color, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a + Math.PI / 2);
  ctx.fillStyle = linear(ctx, -s, 0, s, 0, [[0, shade(color, -0.4)], [0.5, shade(color, 0.3)], [1, shade(color, -0.25)]]);
  ctx.beginPath();
  ctx.moveTo(0, s);
  ctx.bezierCurveTo(-s * 1.2, s * 0.5, -s * 1.05, -s * 1.0, 0, -s * 0.8);
  ctx.bezierCurveTo(s * 1.05, -s * 1.0, s * 1.2, s * 0.5, 0, s);
  ctx.fill();
  ctx.strokeStyle = 'rgba(225,255,190,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, s);
  ctx.lineTo(0, -s * 0.75);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(225,255,190,0.25)';
  ctx.lineWidth = 0.6;
  for (let k = -3; k <= 3; k++) {
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, k * s * 0.22);
      ctx.quadraticCurveTo(dir * s * 0.5, k * s * 0.22 - s * 0.1, dir * s * 0.95, k * s * 0.22 - s * 0.05);
      ctx.stroke();
    }
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = s * 0.09;
  const cuts = 3 + Math.floor(rng.next() * 2);
  for (let k = 0; k < cuts; k++) {
    const yy = -s * 0.5 + k * s * 0.38;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * s * 1.2, yy - s * 0.05);
      ctx.lineTo(dir * s * 0.45, yy + s * 0.05);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function terracotta(ctx, cx, top, w, h) {
  ctx.fillStyle = linear(ctx, cx - w / 2, 0, cx + w / 2, 0, [[0, '#7a2e14'], [0.35, '#e08048'], [0.6, '#c0602e'], [1, '#5a200c']]);
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.47, top);
  ctx.lineTo(cx + w * 0.47, top);
  ctx.lineTo(cx + w * 0.34, top + h);
  ctx.lineTo(cx - w * 0.34, top + h);
  ctx.fill();
  ctx.fillStyle = linear(ctx, 0, top - 8, 0, top + 4, [[0, '#f09058'], [1, '#8a3618']]);
  ctx.fillRect(cx - w / 2 - 2, top - 8, w + 4, 11);
  ctx.fillStyle = '#3a2014';
  ctx.beginPath();
  ctx.ellipse(cx, top - 7, w / 2 - 1, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(120,80,50,0.7)';
  for (let i = -4; i <= 4; i++) ctx.fillRect(cx + i * 7, top - 7.5, 2, 1);
  ctx.strokeStyle = 'rgba(255,210,160,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.36, top + 10);
  ctx.lineTo(cx - w * 0.3, top + h - 6);
  ctx.stroke();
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

function paintOrchid(ctx) {
  // A moth orchid in a glazed pot on the floor beside the bench.
  ctx.strokeStyle = '#3a5a2a';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(398, 410);
  ctx.quadraticCurveTo(396, 360, 372, 352);
  ctx.stroke();
  for (const [ox, oy] of [[386, 360], [377, 354], [368, 357], [391, 372]]) {
    ctx.fillStyle = '#fdf0f6';
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(ox + Math.cos(a) * 3, oy + Math.sin(a) * 3, 3.4, 2.4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#d0407a';
    ctx.beginPath();
    ctx.arc(ox, oy + 0.5, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const dir of [-1, 1]) {
    ctx.fillStyle = '#3f7a34';
    ctx.beginPath();
    ctx.ellipse(398 + dir * 9, 408, 11, 4, dir * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = linear(ctx, 386, 0, 410, 0, [[0, '#1e4a5a'], [0.4, '#3a8aa0'], [1, '#123038']]);
  ctx.beginPath();
  ctx.moveTo(386, 410);
  ctx.lineTo(410, 410);
  ctx.lineTo(406, 432);
  ctx.lineTo(390, 432);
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
  // Pinnate fronds: a curved rachis with paired leaflets shrinking to the tip.
  for (let i = 0; i < 14; i++) {
    const dir = i % 2 === 0 ? -1 : 1;
    const len = rng.range(40, 84);
    const spread = rng.range(12, 40) * dir;
    const color = rng.pick(['#4f9a3c', '#3c7d30', '#64ad48']);
    const pt = (t) => ({ x: 190 + spread * 1.5 * t, y: 62 + len * t * t + Math.sin(t * 2) * 4 });
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let k = 0; k <= 10; k++) {
      const p = pt(k / 10);
      if (k === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    ctx.fillStyle = color;
    for (let k = 1; k < 10; k++) {
      const p = pt(k / 10);
      const size = 4.5 * (1 - k / 12);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(p.x + side * size * 0.8, p.y + 1, size, size * 0.4, side * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // Trailing ivy spilling over the basket rim.
  for (let v = 0; v < 4; v++) {
    const vx = 176 + v * 9;
    const vlen = rng.range(60, 110);
    ctx.strokeStyle = '#2f5a2a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(vx, 66);
    for (let k = 0; k <= 12; k++) ctx.lineTo(vx + Math.sin(k * 0.8 + v) * 4, 66 + (vlen * k) / 12);
    ctx.stroke();
    for (let k = 1; k <= 12; k += 1.5) {
      const lx = vx + Math.sin(k * 0.8 + v) * 4;
      const ly = 66 + (vlen * k) / 12;
      ctx.fillStyle = k % 3 < 1.5 ? '#5aa04a' : '#3f8236';
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.bezierCurveTo(lx - 5, ly - 3, lx - 3, ly + 5, lx, ly + 5);
      ctx.bezierCurveTo(lx + 3, ly + 5, lx + 5, ly - 3, lx, ly);
      ctx.fill();
    }
  }
  ctx.fillStyle = linear(ctx, 170, 0, 210, 0, [[0, '#5a3218'], [0.5, '#b8784a'], [1, '#4a2810']]);
  ctx.beginPath();
  ctx.ellipse(190, 64, 21, 10, 0, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,6,0.5)';
  ctx.lineWidth = 0.7;
  for (let k = -3; k <= 3; k++) {
    ctx.beginPath();
    ctx.moveTo(190 + k * 6, 64);
    ctx.lineTo(190 + k * 4.5, 72);
    ctx.stroke();
  }
}

function paintBirdSwing(ctx, has) {
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(520, 0);
  ctx.lineTo(520, 132);
  ctx.stroke();
  ctx.strokeStyle = '#7a4a14';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(520, 160, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#f2c46a';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#8a5a20';
  ctx.fillRect(496, 186, 48, 3);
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
  // Engraved wing feathers.
  ctx.strokeStyle = 'rgba(90,50,10,0.6)';
  ctx.lineWidth = 0.7;
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    ctx.arc(524 - k * 3, 176, 7 - k, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  ctx.fillStyle = '#3ad7ff';
  ctx.beginPath();
  ctx.arc(505, 162, 1.8, 0, Math.PI * 2);
  ctx.fill();
  glow(ctx, 505, 162, 6, '#3ad7ff', 0.6);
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

// ---- the potting bench ----

function paintWorkbench(ctx, rng, has) {
  // Legs, a lower shelf with pots and a watering can, then the worn top.
  ctx.fillStyle = '#3a2010';
  for (const lx of [412, 470, 600]) ctx.fillRect(lx, 366, 7, 80);
  ctx.fillStyle = linear(ctx, 0, 410, 0, 416, [[0, '#8a5430'], [1, '#4a2a14']]);
  ctx.fillRect(408, 410, 208, 6);
  terracotta(ctx, 436, 396, 22, 14);
  terracotta(ctx, 456, 400, 16, 10);
  ctx.fillStyle = linear(ctx, 0, 388, 0, 410, [[0, '#9ab8a8'], [1, '#4a6a5a']]);
  ctx.beginPath();
  ctx.moveTo(520, 410);
  ctx.lineTo(522, 390);
  ctx.lineTo(552, 390);
  ctx.lineTo(554, 410);
  ctx.fill();
  ctx.strokeStyle = '#4a6a5a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(552, 398);
  ctx.lineTo(572, 384);
  ctx.moveTo(526, 390);
  ctx.quadraticCurveTo(537, 378, 548, 390);
  ctx.stroke();
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(578, 396, 16, 14);

  ctx.fillStyle = linear(ctx, 0, 356, 0, 368, [[0, '#a8683a'], [1, '#5a3318']]);
  ctx.fillRect(404, 356, 212, 12);
  ctx.strokeStyle = 'rgba(60,30,10,0.45)';
  ctx.lineWidth = 0.6;
  for (const y of [360, 364]) {
    ctx.beginPath();
    ctx.moveTo(404, y);
    ctx.lineTo(616, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,220,150,0.45)';
  ctx.fillRect(404, 356, 212, 1.5);
  // Teapot.
  ctx.fillStyle = radial(ctx, 454, 328, 2, 30, [[0, '#9ff2e0'], [0.45, '#2f9e8e'], [1, '#0f4a42']]);
  ctx.beginPath();
  ctx.ellipse(462, 338, 24, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,200,0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(462, 338, 18, 12, 0, Math.PI * 1.15, Math.PI * 1.45);
  ctx.stroke();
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
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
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
    ctx.strokeStyle = '#ffd77a';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([2.6, 1.4]);
    ctx.beginPath();
    ctx.moveTo(514, 345);
    ctx.quadraticCurveTo(524, 362, 536, 353);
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
  // Brass trowel.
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
  for (let i = 0; i < 70; i++) {
    glow(ctx, rng.range(0, W), rng.range(0, H), rng.range(2, 5), rng.pick(['#fff0c0', '#ffd77a']), rng.range(0.3, 0.85));
  }
}
