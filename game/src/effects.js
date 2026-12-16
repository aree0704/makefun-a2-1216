// Short-lived feedback drawn over the panels: the gold ring and spark burst of a find
// (mirrored on both panels), floating score text, the red cross of a miss, the screen
// shake, and the drifting motes that keep both pictures alive (identical on each side).

import { PANELS, COLORS, FONTS } from './config.js';

const effects = [];
let shakeUntil = 0;
let shakePower = 0;

export function clearEffects() {
  effects.length = 0;
  shakeUntil = 0;
}

/** A find at scene point (sx, sy): ring and sparks on both panels, plus score text. */
export function spawnFind(now, sx, sy, r, label, combo, side) {
  for (const p of PANELS) {
    effects.push({ kind: 'ring', x: p.x + sx, y: p.y + sy, r, born: now, life: 0.7 });
    effects.push({ kind: 'burst', x: p.x + sx, y: p.y + sy, r, born: now, life: 0.85, seed: Math.round(sx + sy) });
  }
  const home = PANELS.find((p) => p.side === side) ?? PANELS[0];
  effects.push({ kind: 'text', x: home.x + sx, y: home.y + sy - r - 10, text: label, born: now, life: 1.1, color: combo > 1 ? '#7ff0ff' : COLORS.gold });
}

export function spawnMiss(now, x, y) {
  effects.push({ kind: 'miss', x, y, born: now, life: 0.75 });
  effects.push({ kind: 'text', x, y: y - 26, text: '-5s', born: now, life: 0.9, color: COLORS.miss });
  shake(now, 0.28, 6);
}

export function shake(now, seconds, power) {
  shakeUntil = now + seconds;
  shakePower = power;
}

export function shakeOffset(now) {
  if (now >= shakeUntil) return { x: 0, y: 0 };
  const k = (shakeUntil - now) * shakePower * 3;
  return { x: Math.sin(now * 90) * k, y: Math.cos(now * 70) * k * 0.6 };
}

export function drawEffects(ctx, now) {
  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i];
    const t = (now - e.born) / e.life;
    if (t >= 1) {
      effects.splice(i, 1);
      continue;
    }
    if (t < 0) continue;
    if (e.kind === 'ring') drawRing(ctx, e, t);
    else if (e.kind === 'burst') drawBurst(ctx, e, t);
    else if (e.kind === 'text') drawText(ctx, e, t);
    else if (e.kind === 'miss') drawMiss(ctx, e, t);
  }
}

function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

function drawRing(ctx, e, t) {
  const r = e.r * (2.4 - 1.4 * easeOut(t));
  ctx.save();
  ctx.globalAlpha = 1 - t;
  ctx.strokeStyle = '#fff3c4';
  ctx.lineWidth = 6 * (1 - t) + 1;
  ctx.shadowColor = COLORS.gold;
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(e.x, e.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawBurst(ctx, e, t) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + e.seed * 0.37;
    const speed = 0.7 + ((i * 7 + e.seed) % 5) * 0.12;
    const d = e.r * 0.6 + easeOut(t) * e.r * 1.9 * speed;
    const size = (1 - t) * (i % 3 === 0 ? 3.4 : 2.2);
    ctx.fillStyle = i % 2 ? '#ffe9a0' : '#fff8e0';
    ctx.globalAlpha = 1 - t;
    ctx.beginPath();
    ctx.arc(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawText(ctx, e, t) {
  ctx.save();
  ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
  ctx.font = `bold 22px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(10,6,20,0.85)';
  const y = e.y - easeOut(t) * 26;
  ctx.strokeText(e.text, e.x, y);
  ctx.fillStyle = e.color;
  ctx.fillText(e.text, e.x, y);
  ctx.restore();
}

function drawMiss(ctx, e, t) {
  const s = 13 * (1 + t * 0.3);
  ctx.save();
  ctx.globalAlpha = 1 - t;
  ctx.lineCap = 'round';
  for (const [w, c] of [[7, 'rgba(20,0,0,0.7)'], [3.5, COLORS.miss]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(e.x - s, e.y - s);
    ctx.lineTo(e.x + s, e.y + s);
    ctx.moveTo(e.x + s, e.y - s);
    ctx.lineTo(e.x - s, e.y + s);
    ctx.stroke();
  }
  ctx.restore();
}

/** Drifting motes of light, the same on both panels so they never look like a difference. */
export function drawAmbientMotes(ctx, now, color) {
  for (const p of PANELS) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.x, p.y, p.w, p.h);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 22; i++) {
      const sx = (i * 137.5 + now * (6 + (i % 4) * 3)) % p.w;
      const sy = (i * 83.3 - now * (4 + (i % 3) * 2) + p.h * 4) % p.h;
      const tw = 0.5 + 0.5 * Math.sin(now * 2 + i);
      ctx.globalAlpha = 0.25 + tw * 0.4;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x + sx, p.y + sy, 1.2 + tw, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
