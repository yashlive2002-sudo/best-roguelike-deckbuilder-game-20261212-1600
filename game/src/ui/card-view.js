// One card, drawn: ink-coloured frame, cost gem, name, an inked emblem, the effect lines and the
// ink and kind along the foot. A resonance ribbon shows what the chain would add if played now.

import { INKS, describeCard, RESONANCE_DMG_PER_LINK, RESONANCE_BLOCK_PER_LINK } from '../data/cards.js';
import { inkRect, text, icon, font, glow, PALETTE } from './draw-kit.js';

export const CARD_W = 150;
export const CARD_H = 212;

const KIND_ICON = { Strike: 'sword', Ward: 'shield', Rite: 'eye', Power: 'up' };

export function drawCard(ctx, info, x, y, opts = {}) {
  const s = opts.scale || 1;
  const ink = INKS[info.ink];
  ctx.save();
  ctx.translate(x, y);
  if (opts.rot) ctx.rotate(opts.rot);
  ctx.scale(s, s);
  const w = CARD_W;
  const h = CARD_H;
  const x0 = -w / 2;
  const y0 = -h / 2;
  const dim = opts.playable === false;

  if (opts.selected || opts.hover) glow(ctx, 0, 0, 150, opts.selected ? '#ffd36a' : ink.light, 0.7);
  // frame
  inkRect(ctx, x0, y0, w, h, 12, { fill: ink.dark, stroke: '#140c08', lineWidth: 3, shadow: 'rgba(0,0,0,0.55)', shadowBlur: 14, shadowY: 6, seed: info.id.length * 31 });
  inkRect(ctx, x0 + 6, y0 + 6, w - 12, h - 12, 9, { fill: PALETTE.parchment, stroke: ink.color, lineWidth: 2, seed: info.id.length * 17 });
  // name band
  inkRect(ctx, x0 + 10, y0 + 10, w - 20, 30, 6, { fill: ink.color, stroke: '#140c08', lineWidth: 1.5, seed: info.cost * 5 + 3 });
  const nameSize = info.name.length > 13 ? 14 : 17;
  text(ctx, info.name, 8, y0 + 31, { size: nameSize, weight: 'bold', color: '#fff6e0', align: 'center', stroke: '#2a1208', strokeWidth: 3 });
  // emblem art
  const artY = y0 + 46;
  const art = ctx.createLinearGradient(0, artY, 0, artY + 66);
  art.addColorStop(0, ink.light);
  art.addColorStop(1, ink.color);
  inkRect(ctx, x0 + 14, artY, w - 28, 64, 6, { fill: art, stroke: '#3a2414', lineWidth: 1.5, seed: info.id.charCodeAt(0) });
  drawEmblem(ctx, info, 0, artY + 32);
  // effect lines
  const lines = describeCard(info, opts.chainPreview || 0);
  let ty = artY + 86;
  const big = lines.length <= 3;
  for (const line of lines.slice(0, 5)) {
    fitLine(ctx, line, 0, ty, w - 26, big ? 16 : 14);
    ty += big ? 20 : 16;
  }
  // foot
  text(ctx, `${ink.name.toUpperCase()} · ${info.kind.toUpperCase()}`, 0, y0 + h - 13, { size: 10, weight: 'bold', align: 'center', color: ink.dark });
  // cost gem
  ctx.beginPath();
  ctx.arc(x0 + 12, y0 + 12, 17, 0, Math.PI * 2);
  ctx.fillStyle = dim ? '#5a5048' : '#f3c14b';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2a1608';
  ctx.stroke();
  text(ctx, String(info.cost), x0 + 12, y0 + 20, { size: 22, weight: 'bold', align: 'center', color: '#2a1608' });
  // resonance ribbon
  if (opts.chainPreview >= 2 && info.ink !== 'plain') {
    const n = opts.chainPreview;
    const tag = info.fx.dmg ? `+${(n - 1) * RESONANCE_DMG_PER_LINK} DMG` : `+${(n - 1) * RESONANCE_BLOCK_PER_LINK} BLK`;
    inkRect(ctx, x0 + 18, y0 - 16, w - 36, 24, 10, { fill: '#ffd36a', stroke: '#5a2a08', lineWidth: 2, seed: n });
    text(ctx, `LINK ${n} · ${tag}`, 0, y0 + 1, { size: 13, weight: 'bold', align: 'center', color: '#5a1a04' });
  }
  if (dim) {
    ctx.globalAlpha = 0.35;
    inkRect(ctx, x0, y0, w, h, 12, { fill: '#1a1010' });
    ctx.globalAlpha = 1;
  }
  if (opts.hotkey) {
    inkRect(ctx, -13, y0 + h - 4, 26, 22, 6, { fill: '#2a1a10', stroke: '#e7b54a', lineWidth: 1.5 });
    text(ctx, opts.hotkey, 0, y0 + h + 13, { size: 14, weight: 'bold', align: 'center', color: '#ffe6a8' });
  }
  ctx.restore();
}

function drawEmblem(ctx, info, cx, cy) {
  const ink = INKS[info.ink];
  ctx.save();
  // background motif: three faint glyphs of the ink
  ctx.globalAlpha = 0.25;
  icon(ctx, ink.glyph, cx - 42, cy + 6, 26, '#ffffff');
  icon(ctx, ink.glyph, cx + 42, cy - 6, 26, '#ffffff');
  ctx.globalAlpha = 1;
  glow(ctx, cx, cy, 40, '#fff4d0', 0.6);
  icon(ctx, KIND_ICON[info.kind] || 'eye', cx, cy, 38, '#2a1608', '#fff6e0');
  icon(ctx, ink.glyph, cx + 22, cy + 16, 20, ink.dark);
  // up to three marks for what the card does beyond its kind, so each card reads differently
  const marks = effectMarks(info.fx).slice(0, 3);
  marks.forEach(([name, col], i) => {
    const mx = cx - 48 + i * 22;
    ctx.beginPath();
    ctx.arc(mx, cy - 18, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#fff6e0';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#2a1608';
    ctx.stroke();
    icon(ctx, name, mx, cy - 18, 14, col);
  });
  if (info.fx.hits > 1 || info.fx.aoe) {
    const tag = info.fx.hits > 1 ? `x${info.fx.hits}` : 'ALL';
    text(ctx, tag, cx + 50, cy - 12, { size: 15, weight: 'bold', align: 'center', color: '#fff6e0', stroke: '#2a1608', strokeWidth: 4 });
  }
  ctx.restore();
}

const MARKS = [
  ['burn', 'flame', '#d9572b'], ['doubleBurn', 'flame', '#7a2410'], ['rot', 'leaf', '#4f8f3a'], ['doubleRot', 'leaf', '#22431a'],
  ['weak', 'drop', '#7a6aa0'], ['crack', 'crack', '#a08040'], ['draw', 'cards', '#2f78b7'], ['energy', 'wick', '#c98a2b'],
  ['heal', 'heart', '#c8321f'], ['thorns', 'thorn', '#3a6a2a'], ['kindle', 'up', '#b8321f'], ['wild', 'eye', '#8a5ab8'],
  ['chainUp', 'up', '#e7b54a'], ['retain', 'shield', '#4f86b8'],
];

function effectMarks(fx) {
  return MARKS.filter(([key]) => fx[key]).map(([, name, col]) => [name, col]);
}

/** A small face-down pile with its count, for draw and discard; (x, y) is its top-left. */
export function drawPile(ctx, x, y, label, count, color) {
  for (let i = 2; i >= 0; i--) {
    inkRect(ctx, x + i * 4, y + 6 - i * 4, 52, 70, 7, { fill: color, stroke: '#140c08', lineWidth: 2, seed: i + label.length });
  }
  icon(ctx, 'wick', x + 30, y + 38, 24, '#f1e4c6');
  text(ctx, String(count), x + 100, y + 44, { size: 34, weight: 'bold', align: 'center', color: '#ffe6a8', stroke: '#140c08', strokeWidth: 5 });
  text(ctx, label, x + 100, y + 66, { size: 13, weight: 'bold', align: 'center', color: '#ffe6a8', stroke: '#140c08', strokeWidth: 3 });
}

/** Writes a line no wider than maxW, shrinking the type until it fits. */
function fitLine(ctx, str, x, y, maxW, size) {
  let s = size;
  ctx.save();
  for (; s > 9; s--) {
    ctx.font = font(s, 'bold', '"Palatino Linotype", Georgia, serif');
    if (ctx.measureText(str).width <= maxW) break;
  }
  ctx.restore();
  text(ctx, str, x, y, { font: font(s, 'bold', '"Palatino Linotype", Georgia, serif'), align: 'center', color: PALETTE.ink });
}
