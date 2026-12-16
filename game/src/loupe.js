// The magnifier: hold Z (or Shift) and an engraved brass loupe follows the cursor on one
// panel while its twin shows the same spot on the other, for close comparison.

import { PANELS, RULES } from './config.js';

export function panelAt(x, y) {
  return PANELS.find((p) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h) ?? null;
}

export function drawLoupe(ctx, art, pointer) {
  const home = panelAt(pointer.x, pointer.y);
  if (!home) return;
  const sx = pointer.x - home.x;
  const sy = pointer.y - home.y;
  const r = RULES.loupeRadius;
  const zoom = RULES.loupeZoom;
  for (const p of PANELS) {
    const cx = p.x + sx;
    const cy = p.y + sy;
    // Drop shadow under the lens.
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // The magnified view.
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    const src = r / zoom;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(art[p.side], sx - src, sy - src, src * 2, src * 2, cx - r, cy - r, r * 2, r * 2);
    // Glass: an edge darkening and a curved highlight.
    const edge = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r);
    edge.addColorStop(0, 'rgba(0,0,0,0)');
    edge.addColorStop(1, 'rgba(10,6,0,0.35)');
    ctx.fillStyle = edge;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.78, Math.PI * 1.08, Math.PI * 1.42);
    ctx.stroke();
    ctx.restore();
    bezel(ctx, cx, cy, r);
  }
}

/** A brass bezel: dark outer lip, gold band with engraved ticks, a fine inner bead. */
function bezel(ctx, cx, cy, r) {
  ctx.save();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#2e1c06';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  const band = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  band.addColorStop(0, '#fff0b8');
  band.addColorStop(0.45, '#c9902e');
  band.addColorStop(1, '#7a4a10');
  ctx.lineWidth = 5;
  ctx.strokeStyle = band;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(60,30,0,0.75)';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r + 2.2), cy + Math.sin(a) * (r + 2.2));
    ctx.lineTo(cx + Math.cos(a) * (r + 5.6), cy + Math.sin(a) * (r + 5.6));
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,240,200,0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 0.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
