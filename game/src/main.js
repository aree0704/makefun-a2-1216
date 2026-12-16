// Twinlight Tides: boot, the game's state machine (title, hunt, pause, finale) and the
// frame loop. Each module it imports has one job; this file only wires them together.

import { STAGE, PANELS, RULES } from './config.js';
import { CHAPTERS } from './chapters.js';
import { renderPanels } from './scene-cache.js';
import { createHunt, tickHunt, tryFind, useHint, starsFor, remaining } from './hunt.js';
import { drawBackdrop, drawPanels, drawFoundMarkers, drawMissedMarkers, drawHint, drawTopBar, drawWick, drawLedger, HINT_BUTTON } from './hud.js';
import { drawTitle, drawIntroBanner, drawPause, drawCleared, drawTimeout, drawFinale, CHAPTER_CARDS } from './screens.js';
import { spawnFind, spawnMiss, drawEffects, drawAmbientMotes, shakeOffset, clearEffects } from './effects.js';
import { drawLoupe, panelAt } from './loupe.js';
import { attachInput } from './input.js';
import { createAudio } from './audio.js';
import { loadBest, saveBest } from './progress.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
canvas.width = STAGE.w;
canvas.height = STAGE.h;

const audio = createAudio();
const game = { mode: 'title', chapter: 0, hunt: null, results: [], clearedAt: 0, best: loadBest() };
let now = 0;
let last = null;

CHAPTERS.forEach(renderPanels);

const input = attachInput(canvas, { onClick, onKey, onBlur: pauseIfHunting });
document.addEventListener('visibilitychange', () => document.hidden && pauseIfHunting());

const inside = (x, y, r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

function startChapter(index) {
  game.chapter = index;
  game.hunt = createHunt(CHAPTERS[index], index);
  game.mode = 'hunt';
  clearEffects();
}

function goTitle() {
  game.mode = 'title';
  game.hunt = null;
  clearEffects();
}

function advance() {
  const h = game.hunt;
  game.results[game.chapter] = { chapter: h.scene.chapter, title: h.scene.title, accent: h.scene.accent, stars: starsFor(h), score: h.score };
  if (game.chapter === CHAPTERS.length - 1) game.mode = 'finale';
  else startChapter(game.chapter + 1);
}

function requestHint() {
  if (useHint(game.hunt)) audio.hint();
}

function pauseIfHunting() {
  if (game.mode === 'hunt' && game.hunt.status === 'playing') game.mode = 'paused';
}

function onClick(x, y) {
  audio.unlock();
  if (game.mode === 'title') {
    const i = CHAPTER_CARDS.findIndex((c) => inside(x, y, c));
    if (i >= 0) startChapter(i);
    return;
  }
  if (game.mode === 'paused') {
    game.mode = 'hunt';
    return;
  }
  if (game.mode === 'finale') {
    goTitle();
    return;
  }
  const h = game.hunt;
  if (h.status === 'cleared') {
    if (now - game.clearedAt > 0.8) advance();
    return;
  }
  if (h.status === 'timeout') {
    startChapter(game.chapter);
    return;
  }
  if (inside(x, y, HINT_BUTTON)) {
    requestHint();
    return;
  }
  const panel = panelAt(x, y);
  if (!panel) return;
  const result = tryFind(h, x - panel.x, y - panel.y);
  if (result.kind === 'find') {
    const d = result.diff;
    const label = result.combo > 1 ? `+${result.points}  x${result.combo}` : `+${result.points}`;
    spawnFind(now, d.x, d.y, d.r, label, result.combo, panel.side);
    audio.find(result.combo);
    if (h.status === 'cleared') {
      game.clearedAt = now;
      game.best = saveBest(game.best, h.scene.id, starsFor(h));
      setTimeout(() => audio.clear(), 250);
    }
  } else if (result.kind === 'miss') {
    spawnMiss(now, x, y);
    audio.miss();
  }
}

function onKey(key) {
  audio.unlock();
  if (key === 'm') {
    audio.toggleMute();
    return;
  }
  const confirm = key === 'Enter' || key === ' ';
  if (game.mode === 'title') {
    if (confirm) startChapter(0);
    else if (['1', '2', '3'].includes(key)) startChapter(Number(key) - 1);
    return;
  }
  if (game.mode === 'finale') {
    if (confirm || key === 'Escape') goTitle();
    return;
  }
  if (game.mode === 'paused') {
    if (key === 'Escape') goTitle();
    else if (key === 'p' || confirm) game.mode = 'hunt';
    return;
  }
  const h = game.hunt;
  if (key === 'r') startChapter(game.chapter);
  else if (h.status === 'intro' && confirm) h.status = 'playing';
  else if (h.status === 'cleared' && confirm && now - game.clearedAt > 0.8) advance();
  else if (h.status === 'timeout' && confirm) startChapter(game.chapter);
  else if (key === 'h') requestHint();
  else if (key === 'p' || key === 'Escape') pauseIfHunting();
}

function update(dt) {
  if (game.mode !== 'hunt') return;
  const h = game.hunt;
  const wasPlaying = h.status === 'playing';
  if (tickHunt(h, dt)) audio.tick();
  if (wasPlaying && h.status === 'timeout') audio.timeout();
}

function drawHunt() {
  const h = game.hunt;
  const scene = h.scene;
  const art = renderPanels(scene);
  const offset = shakeOffset(now);
  const danger = h.status === 'playing' && h.timeLeft <= RULES.lowTimeSec;
  drawBackdrop(ctx, scene.accent, now);
  drawPanels(ctx, art, offset, danger, now);
  drawAmbientMotes(ctx, now, scene.accent);
  drawHint(ctx, h, offset, now);
  drawFoundMarkers(ctx, h, offset);
  if (h.status === 'timeout') drawMissedMarkers(ctx, h, offset);
  if (game.mode === 'hunt' && h.status === 'playing' && (input.isHeld('z') || input.isHeld('Shift'))) drawLoupe(ctx, art, input.pointer);
  drawEffects(ctx, now);
  drawTopBar(ctx, h, now, audio.muted);
  drawWick(ctx, h, now);
  drawLedger(ctx, h);
  if (h.status === 'intro') drawIntroBanner(ctx, h);
  if (h.status === 'cleared') drawCleared(ctx, h, game.chapter === CHAPTERS.length - 1, now - game.clearedAt, now);
  if (h.status === 'timeout') drawTimeout(ctx, h, now);
  if (game.mode === 'paused') drawPause(ctx);
}

function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (game.mode === 'title') {
    const p = input.pointer;
    const hover = p.inside ? CHAPTER_CARDS.findIndex((c) => inside(p.x, p.y, c)) : -1;
    drawTitle(ctx, CHAPTERS, renderPanels, game.best, now, hover);
    canvas.style.cursor = hover >= 0 ? 'pointer' : 'default';
    return;
  }
  drawHunt();
  if (game.mode === 'finale') drawFinale(ctx, game.results.filter(Boolean), now);
  const p = input.pointer;
  canvas.style.cursor = game.mode === 'hunt' && inside(p.x, p.y, HINT_BUTTON) ? 'pointer' : panelAt(p.x, p.y) ? 'crosshair' : 'default';
}

function frame(ts) {
  const t = ts / 1000;
  const dt = last === null ? 0 : Math.min(0.05, t - last);
  last = t;
  now += dt;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A read-only window for automated play-tests: where the unfound differences are, in stage pixels.
window.__twinlight = {
  get mode() {
    return game.mode;
  },
  summary() {
    const h = game.hunt;
    return h && { chapter: game.chapter, status: h.status, found: h.found.size, remaining: remaining(h), timeLeft: h.timeLeft, score: h.score, misses: h.misses, hintsLeft: h.hintsLeft };
  },
  targets() {
    const h = game.hunt;
    if (!h) return [];
    return h.scene.diffs
      .filter((d) => !h.found.has(d.id))
      .map((d) => ({ id: d.id, side: d.side, left: { x: PANELS[0].x + d.x, y: PANELS[0].y + d.y }, right: { x: PANELS[1].x + d.x, y: PANELS[1].y + d.y } }));
  },
  hintButton: { x: HINT_BUTTON.x + HINT_BUTTON.w / 2, y: HINT_BUTTON.y + HINT_BUTTON.h / 2 },
  stage: STAGE,
};
