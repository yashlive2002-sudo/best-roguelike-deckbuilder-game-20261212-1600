// Mouse and keyboard: maps the window's pixels onto the 1280x800 stage and finds which drawn region
// was clicked or hovered. Keys are passed through as names.

import { W, H } from './ui/draw-kit.js';

export function createInput(canvas, handlers) {
  const state = { x: -1, y: -1 };
  const toStage = (ev) => {
    const r = canvas.getBoundingClientRect();
    const scale = Math.min(r.width / W, r.height / H);
    const ox = (r.width - W * scale) / 2;
    const oy = (r.height - H * scale) / 2;
    return { x: (ev.clientX - r.left - ox) / scale, y: (ev.clientY - r.top - oy) / scale };
  };
  canvas.addEventListener('mousemove', (ev) => {
    const p = toStage(ev);
    state.x = p.x;
    state.y = p.y;
    handlers.move(p);
  });
  canvas.addEventListener('mousedown', (ev) => {
    const p = toStage(ev);
    handlers.click(p, ev.button);
  });
  canvas.addEventListener('contextmenu', (ev) => {
    ev.preventDefault();
    handlers.key('Escape');
  });
  window.addEventListener('keydown', (ev) => {
    if (['Tab', ' ', 'ArrowLeft', 'ArrowRight'].includes(ev.key)) ev.preventDefault();
    handlers.key(ev.key);
  });
  return state;
}

/** The topmost region under a point (regions drawn later sit on top unless marked with z). */
export function hitTest(regions, p, filter = () => true) {
  for (let i = regions.length - 1; i >= 0; i--) {
    const r = regions[i];
    if (!filter(r)) continue;
    if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) return r;
  }
  return null;
}
