// Everything drawn around and on top of the two pictures during a hunt: the backdrop,
// gilded panel frames, numbered find markers (on both panels), the hint ring, the top
// bar with the lantern-pip counter, the burning wick timer and the field-notes ledger.

import { STAGE, PANELS, COLORS, FONTS, RULES } from './config.js';
import { remaining } from './hunt.js';

export const HINT_BUTTON = { x: 1098, y: 22, w: 160, h: 44 };

export function drawBackdrop(ctx, accent, now) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE.h);
  g.addColorStop(0, '#0d0b1c');
  g.addColorStop(0.5, '#141026');
  g.addColorStop(1, '#07060f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE.w, STAGE.h);
  // A slow accent-coloured aura behind the panels.
  const pulse = 0.5 + 0.5 * Math.sin(now * 0.8);
  const aura = ctx.createRadialGradient(STAGE.w / 2, 350, 80, STAGE.w / 2, 350, 720);
  aura.addColorStop(0, hexA(accent, 0.12 + pulse * 0.05));
  aura.addColorStop(1, hexA(accent, 0));
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, STAGE.w, STAGE.h);
}

export function drawPanels(ctx, art, offset, danger, now) {
  for (const p of PANELS) {
    const x = p.x + offset.x;
    const y = p.y + offset.y;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#000';
    ctx.fillRect(x - 3, y - 3, p.w + 6, p.h + 6);
    ctx.restore();
    ctx.drawImage(art[p.side], x, y);
    frame(ctx, x, y, p.w, p.h, danger ? 0.5 + 0.5 * Math.sin(now * 9) : 0);
    ctx.save();
    ctx.font = `bold 11px ${FONTS.ui}`;
    ctx.textBaseline = 'middle';
    const tw = ctx.measureText(p.label).width + 20;
    ctx.fillStyle = 'rgba(8,6,18,0.72)';
    roundRect(ctx, x + 10, y + 10, tw, 20, 10);
    ctx.fill();
    ctx.fillStyle = COLORS.cream;
    ctx.fillText(p.label, x + 20, y + 20.5);
    ctx.restore();
  }
}

function frame(ctx, x, y, w, h, danger) {
  ctx.save();
  ctx.lineWidth = 3;
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#ffe6a3');
  g.addColorStop(0.5, '#b8812f');
  g.addColorStop(1, '#ffd98a');
  ctx.strokeStyle = g;
  ctx.strokeRect(x - 1.5, y - 1.5, w + 3, h + 3);
  if (danger > 0) {
    ctx.strokeStyle = `rgba(255,70,70,${0.35 + danger * 0.55})`;
    ctx.lineWidth = 4;
    ctx.shadowColor = '#ff3030';
    ctx.shadowBlur = 16 + danger * 14;
    ctx.strokeRect(x - 4, y - 4, w + 8, h + 8);
  }
  // Corner flourishes.
  ctx.fillStyle = '#ffdf96';
  for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7);
    ctx.lineTo(cx + 7, cy);
    ctx.lineTo(cx, cy + 7);
    ctx.lineTo(cx - 7, cy);
    ctx.fill();
  }
  ctx.restore();
}

/** Numbered rings on every found difference, drawn on both panels. */
export function drawFoundMarkers(ctx, hunt, offset) {
  for (const d of hunt.scene.diffs) {
    const f = hunt.found.get(d.id);
    if (!f) continue;
    const grow = Math.min(1, (hunt.elapsed - f.at) / 0.35);
    for (const p of PANELS) {
      const x = p.x + offset.x + d.x;
      const y = p.y + offset.y + d.y;
      const r = d.r + 3;
      ctx.save();
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(12,6,0,0.75)';
      ctx.beginPath();
      ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * grow);
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = COLORS.gold;
      ctx.shadowColor = '#ffcf5a';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.restore();
      if (grow >= 1) badge(ctx, x + r * 0.72, y - r * 0.72, f.order);
    }
  }
}

function badge(ctx, x, y, n) {
  ctx.save();
  ctx.fillStyle = COLORS.gold;
  ctx.strokeStyle = '#3a2208';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2a1604';
  ctx.font = `bold 11px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(n), x, y + 0.5);
  ctx.restore();
}

/** The unfound differences, shown after the wick burns out. */
export function drawMissedMarkers(ctx, hunt, offset) {
  for (const d of hunt.scene.diffs) {
    if (hunt.found.has(d.id)) continue;
    for (const p of PANELS) {
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 3;
      ctx.strokeStyle = COLORS.miss;
      ctx.beginPath();
      ctx.arc(p.x + offset.x + d.x, p.y + offset.y + d.y, d.r + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

/** A breathing cyan ring around a spot near the hinted difference, on both panels. */
export function drawHint(ctx, hunt, offset, now) {
  const h = hunt.hint;
  if (!h) return;
  const age = hunt.elapsed - h.from;
  const fade = Math.min(1, age / 0.25) * Math.min(1, (h.until - hunt.elapsed) / 0.5);
  const r = h.r * (1.25 - 0.25 * Math.min(1, age / 0.6)) + Math.sin(now * 6) * 3;
  for (const p of PANELS) {
    const x = p.x + offset.x + h.x;
    const y = p.y + offset.y + h.y;
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.x, p.y, p.w, p.h);
    ctx.clip();
    ctx.globalAlpha = fade;
    const glowFill = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
    glowFill.addColorStop(0, 'rgba(127,240,255,0)');
    glowFill.addColorStop(1, 'rgba(127,240,255,0.22)');
    ctx.fillStyle = glowFill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.setLineDash([10, 7]);
    ctx.lineDashOffset = -now * 30;
    ctx.lineWidth = 3;
    ctx.strokeStyle = COLORS.hint;
    ctx.shadowColor = COLORS.hint;
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.restore();
  }
}

export function drawTopBar(ctx, hunt, now, muted) {
  const scene = hunt.scene;
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  // Chapter title, left.
  ctx.fillStyle = scene.accent;
  ctx.font = `bold 12px ${FONTS.ui}`;
  ctx.fillText(`CHAPTER ${scene.chapter}  ·  TWINLIGHT TIDES`, 24, 30);
  ctx.fillStyle = COLORS.cream;
  ctx.font = `bold 27px ${FONTS.display}`;
  ctx.fillText(scene.title, 24, 62);
  ctx.fillStyle = 'rgba(255,244,220,0.62)';
  ctx.font = `italic 13px ${FONTS.display}`;
  ctx.fillText(scene.tip, 24, 84);

  // Lantern-pip counter, centre.
  const n = scene.diffs.length;
  const left = remaining(hunt);
  const gap = 34;
  const x0 = STAGE.w / 2 - ((n - 1) * gap) / 2;
  for (let i = 0; i < n; i++) pip(ctx, x0 + i * gap, 30, i < hunt.found.size, now + i * 0.3);
  ctx.textAlign = 'center';
  ctx.font = `bold 24px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.cream;
  const found = `${hunt.found.size} / ${n} FOUND`;
  ctx.fillText(found, STAGE.w / 2 - 58, 80);
  ctx.fillStyle = left > 0 ? '#7ff0ff' : COLORS.gold;
  ctx.fillText(left > 0 ? `${left} LEFT` : 'ALL FOUND', STAGE.w / 2 + 88, 80);
  ctx.fillStyle = 'rgba(255,244,220,0.35)';
  ctx.fillText('·', STAGE.w / 2 + 24, 80);

  // Score, combo and the clock, right.
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,244,220,0.6)';
  ctx.font = `bold 11px ${FONTS.ui}`;
  ctx.fillText('SCORE', 1080, 30);
  ctx.fillStyle = COLORS.gold;
  ctx.font = `bold 26px ${FONTS.ui}`;
  ctx.fillText(hunt.score.toLocaleString('en-US'), 1080, 58);
  const low = hunt.timeLeft <= RULES.lowTimeSec;
  ctx.font = `bold 15px ${FONTS.ui}`;
  ctx.fillStyle = low ? COLORS.miss : COLORS.cream;
  const secs = Math.ceil(hunt.timeLeft);
  ctx.fillText(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, 1080, 82);
  if (hunt.combo > 1) {
    ctx.fillStyle = '#7ff0ff';
    ctx.textAlign = 'right';
    ctx.fillText(`COMBO x${hunt.combo}`, 1010, 82);
  }
  hintButton(ctx, hunt, now);
  ctx.textAlign = 'right';
  ctx.font = `11px ${FONTS.ui}`;
  ctx.fillStyle = 'rgba(255,244,220,0.5)';
  ctx.fillText(muted ? 'SOUND OFF (M)' : 'SOUND ON (M)', 1258, 84);
  ctx.restore();
}

function pip(ctx, x, y, lit, t) {
  ctx.save();
  if (lit) {
    const g = ctx.createRadialGradient(x, y + 2, 1, x, y + 2, 22);
    g.addColorStop(0, 'rgba(255,200,90,0.75)');
    g.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 22, y - 20, 44, 44);
  }
  ctx.strokeStyle = lit ? '#2a1404' : 'rgba(255,244,220,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y - 16);
  ctx.lineTo(x, y - 11);
  ctx.stroke();
  const body = ctx.createRadialGradient(x - 3, y - 2, 1, x, y + 2, 12);
  if (lit) {
    body.addColorStop(0, '#fff8d8');
    body.addColorStop(0.5, '#ffb43a');
    body.addColorStop(1, '#a8420c');
  } else {
    body.addColorStop(0, '#3a3450');
    body.addColorStop(1, '#1a1628');
  }
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 9, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!lit) ctx.stroke();
  ctx.fillStyle = lit ? '#3a1a06' : '#2a2438';
  ctx.fillRect(x - 6, y - 10, 12, 3);
  ctx.fillRect(x - 6, y + 12, 12, 3);
  if (lit) {
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4);
    ctx.fillStyle = '#fffbe8';
    ctx.beginPath();
    ctx.ellipse(x - 2.5, y - 1, 2, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function hintButton(ctx, hunt, now) {
  const b = HINT_BUTTON;
  const ready = hunt.hintsLeft > 0 && !hunt.hint && hunt.status === 'playing';
  ctx.save();
  const g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  g.addColorStop(0, ready ? '#2a5a66' : '#2a2838');
  g.addColorStop(1, ready ? '#123038' : '#16141f');
  ctx.fillStyle = g;
  roundRect(ctx, b.x, b.y, b.w, b.h, 22);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = ready ? `rgba(127,240,255,${0.6 + 0.4 * Math.sin(now * 3)})` : 'rgba(255,255,255,0.15)';
  ctx.stroke();
  ctx.fillStyle = ready ? '#e8fdff' : 'rgba(255,255,255,0.4)';
  ctx.font = `bold 15px ${FONTS.ui}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('HINT  [H]', b.x + 18, b.y + b.h / 2 + 1);
  for (let i = 0; i < RULES.hintsPerChapter; i++) {
    ctx.beginPath();
    ctx.arc(b.x + 112 + i * 14, b.y + b.h / 2, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = i < hunt.hintsLeft ? COLORS.hint : 'rgba(255,255,255,0.15)';
    ctx.fill();
  }
  ctx.restore();
}

/** The wick: a burning fuse across the top that shortens with the time left. */
export function drawWick(ctx, hunt, now) {
  const x0 = 16;
  const x1 = STAGE.w - 16;
  const y = 101;
  const frac = Math.max(0, hunt.timeLeft / hunt.scene.timeSec);
  const end = x0 + (x1 - x0) * frac;
  const low = hunt.timeLeft <= RULES.lowTimeSec;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  roundRect(ctx, x0, y - 3, x1 - x0, 6, 3);
  ctx.fill();
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, low ? '#ff3b3b' : '#c9682a');
  g.addColorStop(1, low ? '#ff9a6a' : '#ffd36b');
  ctx.fillStyle = g;
  roundRect(ctx, x0, y - 3, Math.max(6, end - x0), 6, 3);
  ctx.fill();
  if (frac > 0) {
    const flick = 1 + Math.sin(now * 23) * 0.15 + Math.sin(now * 37) * 0.1;
    const fg = ctx.createRadialGradient(end, y - 2, 1, end, y - 2, 18 * flick);
    fg.addColorStop(0, 'rgba(255,250,220,1)');
    fg.addColorStop(0.3, low ? 'rgba(255,90,60,0.8)' : 'rgba(255,180,70,0.8)');
    fg.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = fg;
    ctx.fillRect(end - 20, y - 22, 40, 40);
  }
  ctx.restore();
}

/** Field notes: one chip per difference, its note revealed once found, in two balanced rows. */
export function drawLedger(ctx, hunt) {
  const diffs = hunt.scene.diffs;
  const perRow = Math.ceil(diffs.length / 2);
  const gap = 8;
  const left = 16;
  const width = STAGE.w - 32;
  const chipW = (width - (perRow - 1) * gap) / perRow;
  const chipH = 28;
  const y0 = 606;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  roundRect(ctx, left - 6, 588, width + 12, 98, 12);
  ctx.fill();
  ctx.font = `bold 10px ${FONTS.ui}`;
  ctx.fillStyle = 'rgba(255,244,220,0.5)';
  ctx.fillText('FIELD NOTES', left + 4, y0 - 7);
  diffs.forEach((d, i) => {
    const row = i < perRow ? 0 : 1;
    const inRow = row === 0 ? perRow : diffs.length - perRow;
    const col = row === 0 ? i : i - perRow;
    const rowW = inRow * chipW + (inRow - 1) * gap;
    const x = left + (width - rowW) / 2 + col * (chipW + gap);
    const y = y0 + row * (chipH + 6);
    const f = hunt.found.get(d.id);
    ctx.fillStyle = f ? 'rgba(255,211,107,0.16)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, x, y, chipW, chipH, 8);
    ctx.fill();
    ctx.strokeStyle = f ? 'rgba(255,211,107,0.6)' : 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.textBaseline = 'middle';
    if (f) {
      check(ctx, x + 15, y + chipH / 2);
      ctx.fillStyle = COLORS.cream;
      ctx.font = `13px ${FONTS.ui}`;
      ctx.fillText(d.note, x + 28, y + chipH / 2 + 1, chipW - 36);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.font = `bold 13px ${FONTS.ui}`;
      ctx.fillText(`${i + 1}.  still hidden . . .`, x + 14, y + chipH / 2 + 1, chipW - 22);
    }
  });
  ctx.font = `12px ${FONTS.ui}`;
  ctx.fillStyle = 'rgba(255,244,220,0.45)';
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  ctx.fillText('Click a difference on either picture   ·   H hint   ·   hold Z magnifier   ·   P pause   ·   R restart   ·   M sound', STAGE.w / 2, 708);
  ctx.restore();
}

function check(ctx, x, y) {
  ctx.save();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 5, y);
  ctx.lineTo(x - 1, y + 4);
  ctx.lineTo(x + 6, y - 5);
  ctx.stroke();
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
