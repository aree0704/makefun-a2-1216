// The rules of one chapter's hunt, kept free of drawing: the wick (timer), finds and
// misses, combos, hints that point near (never exactly at) a difference, score and stars.

import { RULES } from './config.js';

export function createHunt(scene, chapterIndex) {
  return {
    scene,
    chapterIndex,
    found: new Map(),
    timeLeft: scene.timeSec,
    elapsed: 0,
    misses: 0,
    hintsLeft: RULES.hintsPerChapter,
    hintsUsed: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    lastFindAt: -Infinity,
    hint: null,
    timeBonus: 0,
    status: 'intro',
    introLeft: 1.9,
  };
}

export function remaining(hunt) {
  return hunt.scene.diffs.length - hunt.found.size;
}

/** Advance the clock. Returns the whole seconds that ticked by in the danger zone. */
export function tickHunt(hunt, dt) {
  if (hunt.status === 'intro') {
    hunt.introLeft -= dt;
    if (hunt.introLeft <= 0) hunt.status = 'playing';
    return 0;
  }
  if (hunt.status !== 'playing') return 0;
  const before = Math.ceil(hunt.timeLeft);
  hunt.elapsed += dt;
  hunt.timeLeft = Math.max(0, hunt.timeLeft - dt);
  if (hunt.hint && hunt.elapsed >= hunt.hint.until) hunt.hint = null;
  if (hunt.timeLeft <= 0) {
    hunt.status = 'timeout';
    hunt.combo = 0;
  }
  const after = Math.ceil(hunt.timeLeft);
  return before !== after && after <= RULES.lowTimeSec ? 1 : 0;
}

/** A click at scene coordinates (on either panel). */
export function tryFind(hunt, sx, sy) {
  if (hunt.status === 'intro') hunt.status = 'playing';
  if (hunt.status !== 'playing') return { kind: 'ignored' };
  let best = null;
  let bestDist = Infinity;
  for (const d of hunt.scene.diffs) {
    const dist = Math.hypot(sx - d.x, sy - d.y);
    if (dist <= d.r + RULES.hitSlop && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  if (best && hunt.found.has(best.id)) return { kind: 'repeat', diff: best };
  if (best) {
    hunt.combo = hunt.elapsed - hunt.lastFindAt <= RULES.comboWindowSec ? hunt.combo + 1 : 1;
    hunt.bestCombo = Math.max(hunt.bestCombo, hunt.combo);
    hunt.lastFindAt = hunt.elapsed;
    const points = RULES.findPoints + (hunt.combo - 1) * RULES.comboBonus;
    hunt.score += points;
    hunt.found.set(best.id, { order: hunt.found.size + 1, at: hunt.elapsed });
    if (hunt.hint && hunt.hint.id === best.id) hunt.hint = null;
    if (remaining(hunt) === 0) {
      hunt.status = 'cleared';
      hunt.timeBonus = Math.floor(hunt.timeLeft) * RULES.timeBonusPerSec;
      hunt.score += hunt.timeBonus;
    }
    return { kind: 'find', diff: best, points, combo: hunt.combo };
  }
  hunt.misses++;
  hunt.combo = 0;
  hunt.timeLeft = Math.max(0, hunt.timeLeft - RULES.missPenaltySec);
  return { kind: 'miss' };
}

/**
 * Light a hint: a ring around a spot near the next unfound difference. The ring's centre
 * is nudged off the target so a hint narrows the search without giving the answer away.
 */
export function useHint(hunt) {
  if (hunt.status !== 'playing' || hunt.hintsLeft <= 0 || hunt.hint) return null;
  const unfound = hunt.scene.diffs.filter((d) => !hunt.found.has(d.id));
  if (unfound.length === 0) return null;
  const target = unfound[(hunt.hintsUsed * 3) % unfound.length];
  const angle = hunt.hintsUsed * 2.4 + target.x * 0.01;
  const nudge = 22;
  hunt.hintsLeft--;
  hunt.hintsUsed++;
  hunt.hint = {
    id: target.id,
    x: target.x + Math.cos(angle) * nudge,
    y: target.y + Math.sin(angle) * nudge,
    r: 64,
    from: hunt.elapsed,
    until: hunt.elapsed + RULES.hintSeconds,
  };
  return hunt.hint;
}

export function starsFor(hunt) {
  if (hunt.status !== 'cleared') return 0;
  let stars = 1;
  if (hunt.timeLeft >= hunt.scene.timeSec * 0.35) stars++;
  if (hunt.misses <= 1 && hunt.hintsUsed === 0) stars++;
  return stars;
}
