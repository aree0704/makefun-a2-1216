// Mouse and keyboard, translated to stage pixels (the canvas is scaled to fit the window).

import { STAGE } from './config.js';

export function attachInput(canvas, handlers) {
  const pointer = { x: -1, y: -1, inside: false };
  const held = new Set();

  const toStage = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * STAGE.w, y: ((e.clientY - r.top) / r.height) * STAGE.h };
  };

  canvas.addEventListener('pointermove', (e) => {
    const p = toStage(e);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inside = true;
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const p = toStage(e);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inside = true;
    handlers.onClick(p.x, p.y);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (['Enter', ' ', 'Escape', 'ArrowLeft', 'ArrowRight'].includes(key)) e.preventDefault();
    if (held.has(key)) return;
    held.add(key);
    handlers.onKey(key);
  });
  window.addEventListener('keyup', (e) => {
    held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  });
  window.addEventListener('blur', () => {
    held.clear();
    handlers.onBlur();
  });

  return {
    pointer,
    isHeld: (key) => held.has(key),
  };
}
