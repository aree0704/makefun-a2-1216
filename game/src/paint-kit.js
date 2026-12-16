// Shared painting tools for the hand-drawn scenes: canvases, gradients, light (glow and
// bloom), film grain, vignette, and a few reusable props (paper lanterns, gears, stars).
// Nothing here touches randomness unless a seeded rng is passed in.

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function linear(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function radial(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

/** An additive pool of light: a soft radial falloff drawn with the 'lighter' blend. */
export function glow(ctx, x, y, r, color, alpha = 1) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = alpha;
  ctx.fillStyle = radial(ctx, x, y, 0, r, [
    [0, color],
    [0.35, withAlpha(color, 0.35)],
    [1, withAlpha(color, 0)],
  ]);
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

/** '#rrggbb' to 'rgba(r,g,b,a)'. */
export function withAlpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** Bright areas bleed light: a blurred, brightened copy screened over the picture. */
export function bloom(ctx, w, h, blur = 10, alpha = 0.45) {
  const copy = makeCanvas(w, h);
  const cc = copy.getContext('2d');
  cc.filter = `blur(${blur}px) brightness(1.15) saturate(1.2)`;
  cc.drawImage(ctx.canvas, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = alpha;
  ctx.drawImage(copy, 0, 0);
  ctx.restore();
}

export function vignette(ctx, w, h, strength = 0.55, tint = '0,0,0') {
  ctx.save();
  ctx.fillStyle = radial(ctx, w / 2, h / 2, Math.min(w, h) * 0.35, Math.max(w, h) * 0.75, [
    [0, `rgba(${tint},0)`],
    [1, `rgba(${tint},${strength})`],
  ]);
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/** Fine monochrome grain from a seeded rng, identical on both panels. */
export function grain(ctx, rng, w, h, amount = 10) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rng.next() - 0.5) * amount;
    d[i] = clamp255(d[i] + n);
    d[i + 1] = clamp255(d[i + 1] + n);
    d[i + 2] = clamp255(d[i + 2] + n);
  }
  ctx.putImageData(img, 0, 0);
}

function clamp255(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

/** A twinkling star: a dot, and a four-point glint for the bright ones. */
export function star(ctx, x, y, r, alpha, color = '#fff8e8') {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (r > 1.1) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.6;
    ctx.globalAlpha = alpha * 0.6;
    ctx.beginPath();
    ctx.moveTo(x - r * 4, y);
    ctx.lineTo(x + r * 4, y);
    ctx.moveTo(x, y - r * 4);
    ctx.lineTo(x, y + r * 4);
    ctx.stroke();
  }
  ctx.restore();
}

/** Points on a hanging cord between two pins, sagging by `sag` at its middle. */
export function cordPoint(x0, y0, x1, y1, sag, t) {
  return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t + sag * 4 * t * (1 - t) };
}

export function drawCord(ctx, x0, y0, x1, y1, sag, color = 'rgba(20,10,8,0.9)', width = 1.4) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const p = cordPoint(x0, y0, x1, y1, sag, i / 40);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * A glowing paper lantern hanging from (x, y): ribbed body, lacquer caps and a tassel.
 * `body` is the paper colour; the light inside is painted over it in the 'lighter' blend.
 */
export function paperLantern(ctx, x, y, s, body, lit = true) {
  const bw = 11 * s;
  const bh = 14 * s;
  const cy = y + 4 * s + bh;
  if (lit) glow(ctx, x, cy, 46 * s, body, 0.55);
  ctx.save();
  ctx.strokeStyle = 'rgba(15,8,6,0.9)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + 4 * s);
  ctx.stroke();
  ctx.fillStyle = radial(ctx, x - bw * 0.3, cy - bh * 0.3, 1, bw * 1.6, [
    [0, '#fff6d6'],
    [0.35, body],
    [1, shade(body, -0.55)],
  ]);
  ctx.beginPath();
  ctx.ellipse(x, cy, bw, bh, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = withAlpha(shade(body, -0.6), 0.55);
  ctx.lineWidth = 0.8;
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath();
    ctx.ellipse(x, cy, Math.abs(k) * bw * 0.32 + 0.3, bh, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#2a140c';
  ctx.fillRect(x - bw * 0.55, cy - bh - 2.5 * s, bw * 1.1, 3.2 * s);
  ctx.fillRect(x - bw * 0.55, cy + bh - 0.8 * s, bw * 1.1, 3.2 * s);
  ctx.strokeStyle = shade(body, -0.2);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x, cy + bh + 2.4 * s);
  ctx.lineTo(x, cy + bh + 9 * s);
  ctx.stroke();
  ctx.restore();
}

/** Lighten (amt > 0) or darken (amt < 0) a '#rrggbb' colour. */
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/** A toothed brass gear with spokes and a hub. */
export function gear(ctx, x, y, r, teeth, rot, fill = '#c99a45', edge = '#5a3a12') {
  const inner = r * 0.82;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = a0 + (Math.PI * 2) / teeth;
    const w = (a1 - a0) * 0.25;
    ctx.lineTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
    ctx.lineTo(Math.cos(a0 + w) * r, Math.sin(a0 + w) * r);
    ctx.lineTo(Math.cos(a0 + w * 2) * r, Math.sin(a0 + w * 2) * r);
    ctx.lineTo(Math.cos(a0 + w * 3) * inner, Math.sin(a0 + w * 3) * inner);
  }
  ctx.closePath();
  ctx.fillStyle = radial(ctx, -r * 0.3, -r * 0.3, r * 0.1, r * 1.2, [
    [0, shade(fill, 0.45)],
    [0.55, fill],
    [1, shade(fill, -0.45)],
  ]);
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // Hollow the wheel between its spokes.
  ctx.globalCompositeOperation = 'destination-out';
  const spokes = teeth > 14 ? 6 : 4;
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2 + Math.PI / spokes;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - 0.36) * r * 0.3, Math.sin(a - 0.36) * r * 0.3);
    ctx.arc(0, 0, r * 0.62, a - 0.42, a + 0.42);
    ctx.lineTo(Math.cos(a + 0.36) * r * 0.3, Math.sin(a + 0.36) * r * 0.3);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = shade(fill, -0.3);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade(fill, 0.5);
  ctx.beginPath();
  ctx.arc(-r * 0.05, -r * 0.05, r * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Mirror the top band of `src` into water below `horizon`, rippled by a sine. */
export function reflect(ctx, src, horizon, height, w, phase, alpha = 0.55) {
  ctx.save();
  for (let y = 0; y < height; y += 2) {
    const depth = y / height;
    const srcY = Math.max(0, horizon - 1 - y * 0.92);
    const dx = Math.sin(y * 0.19 + phase) * (0.8 + depth * 5) + Math.sin(y * 0.047 + phase * 2) * depth * 3;
    ctx.globalAlpha = alpha * (1 - depth * 0.55);
    ctx.drawImage(src, 0, srcY, w, 2, dx, horizon + y, w, 2);
  }
  ctx.restore();
}
