// The magnifier: hold Z (or Shift) and a brass-rimmed lens follows the cursor on one
// panel while its twin lens shows the same spot on the other, for close comparison.

import { PANELS, RULES, COLORS } from './config.js';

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
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    const src = r / zoom;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(art[p.side], sx - src, sy - src, src * 2, src * 2, cx - r, cy - r, r * 2, r * 2);
    const sheen = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    sheen.addColorStop(0, 'rgba(255,255,255,0.18)');
    sheen.addColorStop(0.4, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
    ctx.save();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#3a2408';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = COLORS.gold;
    ctx.stroke();
    ctx.restore();
  }
}
