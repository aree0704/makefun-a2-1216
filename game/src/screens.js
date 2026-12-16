// The screens around the hunt: the title with its chapter cards, the chapter banner, the
// pause veil, the chapter-cleared card with stars, the burned-out wick and the finale.

import { STAGE, COLORS, FONTS } from './config.js';
import { roundRect } from './hud.js';
import { starsFor } from './hunt.js';

export const CHAPTER_CARDS = [0, 1, 2].map((i) => ({ x: 160 + i * 330, y: 292, w: 300, h: 282 }));

export function drawTitle(ctx, chapters, artOf, best, now, hover) {
  const cover = artOf(chapters[0]).L;
  ctx.drawImage(cover, 0, -175, STAGE.w, STAGE.w * (cover.height / cover.width));
  const veil = ctx.createLinearGradient(0, 0, 0, STAGE.h);
  veil.addColorStop(0, 'rgba(6,4,18,0.25)');
  veil.addColorStop(0.35, 'rgba(6,4,18,0.35)');
  veil.addColorStop(1, 'rgba(6,4,18,0.92)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, STAGE.w, STAGE.h);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `bold 86px ${FONTS.display}`;
  const g = ctx.createLinearGradient(0, 90, 0, 170);
  g.addColorStop(0, '#fff6d8');
  g.addColorStop(0.55, '#ffd36b');
  g.addColorStop(1, '#d9862a');
  ctx.shadowColor = 'rgba(255,170,60,0.85)';
  ctx.shadowBlur = 30 + Math.sin(now * 1.5) * 8;
  ctx.fillStyle = g;
  ctx.fillText('Twinlight Tides', STAGE.w / 2, 160);
  ctx.shadowBlur = 0;
  ctx.font = `italic 22px ${FONTS.display}`;
  ctx.fillStyle = COLORS.cream;
  ctx.fillText('A spot-the-difference voyage through three lantern-lit worlds', STAGE.w / 2, 204);
  ctx.font = `15px ${FONTS.ui}`;
  ctx.fillStyle = 'rgba(255,244,220,0.75)';
  ctx.fillText('Every night the world and its twin drift apart. Find what changed on either side before the wick burns out.', STAGE.w / 2, 240);
  ctx.restore();

  chapters.forEach((scene, i) => chapterCard(ctx, scene, artOf(scene), CHAPTER_CARDS[i], best[scene.id] ?? 0, hover === i, now));

  ctx.save();
  ctx.textAlign = 'center';
  ctx.globalAlpha = 0.65 + 0.35 * Math.sin(now * 3);
  ctx.font = `bold 20px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('Click a chapter, or press ENTER to set sail', STAGE.w / 2, 628);
  ctx.globalAlpha = 1;
  ctx.font = `13px ${FONTS.ui}`;
  ctx.fillStyle = 'rgba(255,244,220,0.55)';
  ctx.fillText('Mouse: click differences   ·   H: hint   ·   hold Z: magnifier   ·   P: pause   ·   M: sound   ·   1-3: choose chapter', STAGE.w / 2, 664);
  ctx.restore();
}

function chapterCard(ctx, scene, art, card, stars, hovered, now) {
  const lift = hovered ? 6 : 0;
  const y = card.y - lift;
  ctx.save();
  ctx.shadowColor = hovered ? scene.accent : 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = hovered ? 28 : 18;
  ctx.fillStyle = 'rgba(14,10,28,0.92)';
  roundRect(ctx, card.x, y, card.w, card.h, 14);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = hovered ? scene.accent : 'rgba(255,211,107,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  roundRect(ctx, card.x + 12, y + 12, card.w - 24, 200, 10);
  ctx.clip();
  ctx.drawImage(art.R, card.x + 12, y + 12, card.w - 24, ((card.w - 24) * art.R.height) / art.R.width);
  ctx.restore();
  ctx.fillStyle = scene.accent;
  ctx.font = `bold 12px ${FONTS.ui}`;
  ctx.fillText(`CHAPTER ${scene.chapter}`, card.x + 16, y + 232);
  ctx.fillStyle = COLORS.cream;
  fitFont(ctx, scene.title, card.w - 32, 19, `bold {px}px ${FONTS.display}`);
  ctx.fillText(scene.title, card.x + 16, y + 255);
  ctx.fillStyle = 'rgba(255,244,220,0.6)';
  ctx.font = `12px ${FONTS.ui}`;
  ctx.fillText(`${scene.diffs.length} differences  ·  ${scene.timeSec}s wick`, card.x + 16, y + 273);
  for (let s = 0; s < 3; s++) starShape(ctx, card.x + card.w - 62 + s * 20, y + 230, 7, s < stars, now);
  ctx.restore();
}

/** Set the largest font (from `px` down) at which `text` fits in `maxWidth`. */
function fitFont(ctx, text, maxWidth, px, pattern) {
  let size = px;
  ctx.font = pattern.replace('{px}', size);
  while (size > 10 && ctx.measureText(text).width > maxWidth) {
    size--;
    ctx.font = pattern.replace('{px}', size);
  }
}

export function starShape(ctx, x, y, r, filled, now = 0) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  if (filled) {
    ctx.shadowColor = '#ffcf5a';
    ctx.shadowBlur = 10 + Math.sin(now * 3) * 3;
    ctx.fillStyle = COLORS.gold;
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255,244,220,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

/** The chapter's opening ribbon, fading in and out over the panels. */
export function drawIntroBanner(ctx, hunt) {
  const t = hunt.introLeft;
  const alpha = Math.min(1, t / 0.4, (1.9 - t) / 0.3 + 0.2);
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  const g = ctx.createLinearGradient(0, 290, 0, 410);
  g.addColorStop(0, 'rgba(8,6,18,0)');
  g.addColorStop(0.2, 'rgba(8,6,18,0.85)');
  g.addColorStop(0.8, 'rgba(8,6,18,0.85)');
  g.addColorStop(1, 'rgba(8,6,18,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 290, STAGE.w, 120);
  ctx.textAlign = 'center';
  ctx.fillStyle = hunt.scene.accent;
  ctx.font = `bold 14px ${FONTS.ui}`;
  ctx.fillText(`CHAPTER ${hunt.scene.chapter}  ·  ${hunt.scene.diffs.length} DIFFERENCES`, STAGE.w / 2, 326);
  ctx.fillStyle = COLORS.cream;
  ctx.font = `bold 40px ${FONTS.display}`;
  ctx.fillText(hunt.scene.title, STAGE.w / 2, 368);
  ctx.font = `italic 16px ${FONTS.display}`;
  ctx.fillStyle = 'rgba(255,244,220,0.75)';
  ctx.fillText(hunt.scene.blurb, STAGE.w / 2, 394);
  ctx.restore();
}

export function drawPause(ctx) {
  veil(ctx, 0.6);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.cream;
  ctx.font = `bold 52px ${FONTS.display}`;
  ctx.fillText('Paused', STAGE.w / 2, 340);
  ctx.font = `16px ${FONTS.ui}`;
  ctx.fillStyle = 'rgba(255,244,220,0.7)';
  ctx.fillText('The wick waits for you.  Press P or click to resume  ·  Esc again for the title', STAGE.w / 2, 380);
  ctx.restore();
}

function veil(ctx, a) {
  ctx.fillStyle = `rgba(5,4,12,${a})`;
  ctx.fillRect(0, 0, STAGE.w, STAGE.h);
}

function card(ctx, x, y, w, h, accent) {
  ctx.save();
  ctx.shadowColor = accent;
  ctx.shadowBlur = 40;
  ctx.fillStyle = 'rgba(14,10,28,0.95)';
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function statRows(ctx, rows, x, y, w) {
  ctx.save();
  ctx.font = `15px ${FONTS.ui}`;
  rows.forEach(([label, value], i) => {
    const ry = y + i * 28;
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,244,220,0.6)';
    ctx.fillText(label, x, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.cream;
    ctx.fillText(value, x + w, ry);
  });
  ctx.restore();
}

export function drawCleared(ctx, hunt, isLast, sinceClear, now) {
  veil(ctx, Math.min(0.5, sinceClear));
  if (sinceClear < 0.6) return;
  const x = 390;
  const y = 170;
  const w = 500;
  const h = 360;
  card(ctx, x, y, w, h, hunt.scene.accent);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = hunt.scene.accent;
  ctx.font = `bold 13px ${FONTS.ui}`;
  ctx.fillText(`CHAPTER ${hunt.scene.chapter} CLEARED`, STAGE.w / 2, y + 40);
  ctx.fillStyle = COLORS.cream;
  ctx.font = `bold 34px ${FONTS.display}`;
  ctx.fillText('The twins are one again', STAGE.w / 2, y + 80);
  const stars = starsFor(hunt);
  for (let s = 0; s < 3; s++) {
    const pop = Math.min(1, Math.max(0, (sinceClear - 0.7 - s * 0.25) / 0.2));
    starShape(ctx, STAGE.w / 2 - 50 + s * 50, y + 122, 18 * (pop > 0 ? 0.6 + pop * 0.4 : 1), s < stars && pop > 0, now);
  }
  ctx.restore();
  statRows(ctx, [
    ['Differences found', `${hunt.found.size} / ${hunt.scene.diffs.length}`],
    ['Time left on the wick', `${Math.floor(hunt.timeLeft)}s  (+${hunt.timeBonus})`],
    ['Misses  ·  hints used', `${hunt.misses}  ·  ${hunt.hintsUsed}`],
    ['Best combo', `x${hunt.bestCombo}`],
    ['Chapter score', hunt.score.toLocaleString('en-US')],
  ], x + 50, y + 180, w - 100);
  prompt(ctx, isLast ? 'ENTER  ·  see the voyage log' : 'ENTER  ·  next chapter', y + h - 24, now);
}

export function drawTimeout(ctx, hunt, now) {
  veil(ctx, 0.35);
  const x = 410;
  const y = 236;
  card(ctx, x, y, 460, 200, COLORS.miss);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.miss;
  ctx.font = `bold 13px ${FONTS.ui}`;
  ctx.fillText('THE WICK BURNED OUT', STAGE.w / 2, y + 42);
  ctx.fillStyle = COLORS.cream;
  ctx.font = `bold 30px ${FONTS.display}`;
  ctx.fillText(`${hunt.found.size} of ${hunt.scene.diffs.length} found`, STAGE.w / 2, y + 86);
  ctx.font = `15px ${FONTS.ui}`;
  ctx.fillStyle = 'rgba(255,244,220,0.7)';
  ctx.fillText('The red rings show what slipped past you.', STAGE.w / 2, y + 118);
  ctx.restore();
  prompt(ctx, 'ENTER  ·  relight the wick and retry', y + 172, now);
}

export function drawFinale(ctx, results, now) {
  veil(ctx, 0.75);
  const x = 300;
  const y = 120;
  const w = 680;
  const h = 470;
  card(ctx, x, y, w, h, COLORS.gold);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = `bold 13px ${FONTS.ui}`;
  ctx.fillText('VOYAGE LOG', STAGE.w / 2, y + 44);
  ctx.fillStyle = COLORS.cream;
  ctx.font = `bold 40px ${FONTS.display}`;
  ctx.fillText('Every tide is twinned again', STAGE.w / 2, y + 92);
  ctx.restore();
  let total = 0;
  results.forEach((r, i) => {
    const ry = y + 150 + i * 64;
    total += r.score;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    roundRect(ctx, x + 40, ry - 30, w - 80, 52, 10);
    ctx.fill();
    ctx.fillStyle = r.accent;
    ctx.font = `bold 12px ${FONTS.ui}`;
    ctx.fillText(`CHAPTER ${r.chapter}`, x + 60, ry - 8);
    ctx.fillStyle = COLORS.cream;
    ctx.font = `bold 18px ${FONTS.display}`;
    ctx.fillText(r.title, x + 60, ry + 13);
    for (let s = 0; s < 3; s++) starShape(ctx, x + 440 + s * 24, ry - 4, 9, s < r.stars, now);
    ctx.textAlign = 'right';
    ctx.font = `bold 18px ${FONTS.ui}`;
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(r.score.toLocaleString('en-US'), x + w - 60, ry + 2);
    ctx.restore();
  });
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `bold 28px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(`TOTAL  ${total.toLocaleString('en-US')}`, STAGE.w / 2, y + 380);
  ctx.restore();
  prompt(ctx, 'ENTER  ·  sail again from the title', y + h - 30, now);
}

function prompt(ctx, text, y, now) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.globalAlpha = 0.7 + 0.3 * Math.sin(now * 3.2);
  ctx.font = `bold 16px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(text, STAGE.w / 2, y);
  ctx.restore();
}
