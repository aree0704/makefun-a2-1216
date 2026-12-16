// Paints each chapter's two panels once into offscreen canvases (the scenes are static
// art) and keeps them, with a small thumbnail for the title screen's chapter cards.

import { SCENE_W, SCENE_H } from './config.js';
import { makeCanvas } from './paint-kit.js';

const cache = new Map();

/** Paint one side: the differences whose `side` matches are drawn in their changed form. */
function paintSide(scene, side) {
  const canvas = makeCanvas(SCENE_W, SCENE_H);
  const changed = new Set(scene.diffs.filter((d) => d.side === side).map((d) => d.id));
  scene.paint(canvas.getContext('2d'), (id) => changed.has(id));
  return canvas;
}

export function renderPanels(scene) {
  if (!cache.has(scene.id)) {
    const L = paintSide(scene, 'L');
    const R = paintSide(scene, 'R');
    const thumb = makeCanvas(232, 174);
    thumb.getContext('2d').drawImage(R, 0, 0, 232, 174);
    cache.set(scene.id, { L, R, thumb });
  }
  return cache.get(scene.id);
}
