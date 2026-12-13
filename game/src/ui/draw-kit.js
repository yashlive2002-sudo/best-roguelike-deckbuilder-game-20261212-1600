// Drawing helpers shared by every screen: the hand-inked look (wobbly outlines, parchment, warm
// glows), the serif type, and small vector icons for intents, statuses and rooms.

export const W = 1280;
export const H = 800;

export const FONT_HEAD = '"Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif';
export const FONT_BODY = 'Georgia, "Palatino Linotype", serif';

export const PALETTE = {
  ink: '#2a1d14',
  parchment: '#f1e4c6',
  parchmentDark: '#d9c49a',
  wood: '#3b2416',
  woodLight: '#5c3a22',
  gold: '#e7b54a',
  blood: '#b8321f',
  block: '#4f86b8',
  glow: '#ffcf6e',
  night: '#1c1420',
};

export function font(size, weight = '', family = FONT_HEAD) {
  return `${weight} ${size}px ${family}`.trim();
}

export function text(ctx, str, x, y, opts = {}) {
  ctx.save();
  ctx.font = opts.font || font(opts.size || 18, opts.weight || '');
  ctx.textAlign = opts.align || 'left';
  ctx.textBaseline = opts.baseline || 'alphabetic';
  if (opts.shadow) {
    ctx.shadowColor = opts.shadow;
    ctx.shadowBlur = opts.shadowBlur ?? 6;
  }
  if (opts.stroke) {
    ctx.lineWidth = opts.strokeWidth || 4;
    ctx.strokeStyle = opts.stroke;
    ctx.lineJoin = 'round';
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = opts.color || PALETTE.ink;
  ctx.fillText(str, x, y);
  ctx.restore();
}

// A small deterministic noise so the "hand-drawn" wobble is the same every frame.
function wob(i, seed) {
  const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return v - Math.floor(v) - 0.5;
}

/** A rounded rectangle whose outline wobbles a little, like an inked line. */
export function inkRect(ctx, x, y, w, h, r, opts = {}) {
  const seed = opts.seed ?? (x * 7 + y * 13);
  const amp = opts.wobble ?? 1.4;
  ctx.save();
  ctx.beginPath();
  const pts = [];
  const corner = (cx, cy, a0) => {
    for (let k = 0; k <= 4; k++) {
      const a = a0 + (k / 4) * (Math.PI / 2);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  };
  corner(x + w - r, y + r, -Math.PI / 2);
  corner(x + w - r, y + h - r, 0);
  corner(x + r, y + h - r, Math.PI / 2);
  corner(x + r, y + r, Math.PI);
  pts.forEach(([px, py], i) => {
    const jx = px + wob(i, seed) * amp;
    const jy = py + wob(i + 99, seed) * amp;
    if (i === 0) ctx.moveTo(jx, jy);
    else ctx.lineTo(jx, jy);
  });
  ctx.closePath();
  if (opts.shadow) {
    ctx.shadowColor = opts.shadow;
    ctx.shadowBlur = opts.shadowBlur ?? 12;
    ctx.shadowOffsetY = opts.shadowY ?? 4;
  }
  if (opts.fill) {
    ctx.fillStyle = opts.fill;
    ctx.fill();
  }
  ctx.shadowColor = 'transparent';
  if (opts.stroke) {
    ctx.lineWidth = opts.lineWidth || 2.5;
    ctx.strokeStyle = opts.stroke;
    ctx.stroke();
  }
  ctx.restore();
}

export function glow(ctx, x, y, r, color, alpha = 0.6) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

/** Warm dusk sky over layered mountains, the road's backdrop. */
export function paintBackdrop(ctx, floor, t = 0) {
  const k = Math.min(1, floor / 15);
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, mix('#f4b46a', '#6a3d5c', k));
  sky.addColorStop(0.45, mix('#e9875a', '#3c2440', k));
  sky.addColorStop(1, mix('#4a2a22', '#1a1018', k));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // sun / moon
  glow(ctx, 640, 250, 320, mix('#ffe2a0', '#c9a0d8', k), 0.55);
  ctx.fillStyle = mix('#fff0c8', '#efe0ff', k);
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(640, 250, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // mountain layers
  const layers = [
    { y: 300, amp: 90, col: mix('#b0624a', '#4a2c48', k), seed: 1 },
    { y: 360, amp: 70, col: mix('#7e3f30', '#33203a', k), seed: 2 },
    { y: 430, amp: 50, col: mix('#4d271d', '#21152a', k), seed: 3 },
  ];
  for (const L of layers) {
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = L.y - Math.abs(Math.sin(x * 0.006 + L.seed * 2.1)) * L.amp - Math.sin(x * 0.021 + L.seed) * 14;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = L.col;
    ctx.fill();
  }
  // drifting embers
  ctx.save();
  for (let i = 0; i < 40; i++) {
    const px = (i * 173 + t * (12 + (i % 5) * 4)) % W;
    const py = 470 - ((i * 97 + t * (18 + (i % 7) * 3)) % 420);
    ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t * 1.3 + i));
    ctx.fillStyle = i % 3 === 0 ? '#ffd48a' : '#ff8a4a';
    ctx.beginPath();
    ctx.arc(px, py, 1.6 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function mix(a, b, k) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p, s) => (p >> s) & 255;
  const m = (s) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * k);
  return `#${((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1)}`;
}

/** Vector icons: sword, shield, flame, wave, leaf, wick, heart, coin, skull, up, eye, drop, cards, thorn, map. */
export function icon(ctx, name, x, y, s, color = PALETTE.ink, fill = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 24, s / 24);
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.fillStyle = fill || color;
  ctx.beginPath();
  switch (name) {
    case 'sword':
      ctx.moveTo(-8, 8); ctx.lineTo(7, -7); ctx.lineTo(9, -9); ctx.lineTo(7, -7);
      ctx.moveTo(-9, 3); ctx.lineTo(-3, 9);
      ctx.moveTo(-10, 10); ctx.lineTo(-7, 7);
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-7, 5); ctx.lineTo(7, -9); ctx.lineTo(9, -9); ctx.lineTo(9, -7); ctx.lineTo(-5, 7); ctx.closePath(); ctx.fill();
      break;
    case 'shield':
      ctx.moveTo(0, -10); ctx.lineTo(9, -6); ctx.quadraticCurveTo(9, 6, 0, 11); ctx.quadraticCurveTo(-9, 6, -9, -6); ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    case 'flame':
      ctx.moveTo(0, 11); ctx.bezierCurveTo(-9, 9, -9, -1, -3, -6); ctx.bezierCurveTo(-3, -1, 0, 0, 0, -11);
      ctx.bezierCurveTo(6, -5, 10, 2, 7, 7); ctx.bezierCurveTo(5, 10, 3, 11, 0, 11); ctx.closePath(); ctx.fill();
      break;
    case 'wave':
      ctx.moveTo(-10, 2); ctx.bezierCurveTo(-6, -8, 2, -8, 3, -2); ctx.bezierCurveTo(0, -4, -2, 0, 1, 2);
      ctx.bezierCurveTo(4, 4, 8, 2, 10, -1); ctx.lineTo(10, 8); ctx.lineTo(-10, 8); ctx.closePath(); ctx.fill();
      break;
    case 'leaf':
      ctx.moveTo(-9, 9); ctx.bezierCurveTo(-10, -4, -2, -10, 10, -10); ctx.bezierCurveTo(10, 2, 3, 10, -9, 9); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.strokeStyle = '#00000055'; ctx.moveTo(-9, 9); ctx.lineTo(5, -5); ctx.stroke();
      break;
    case 'wick':
      ctx.moveTo(-5, 10); ctx.lineTo(-5, -1); ctx.lineTo(5, -1); ctx.lineTo(5, 10); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.fillStyle = '#ffb347'; ctx.moveTo(0, -11); ctx.quadraticCurveTo(5, -5, 0, -3); ctx.quadraticCurveTo(-5, -5, 0, -11); ctx.fill();
      break;
    case 'heart':
      ctx.moveTo(0, 10); ctx.bezierCurveTo(-12, 1, -10, -11, 0, -4); ctx.bezierCurveTo(10, -11, 12, 1, 0, 10); ctx.closePath(); ctx.fill();
      break;
    case 'coin':
      ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#7a5a12'; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.stroke();
      break;
    case 'skull':
      ctx.arc(0, -2, 9, Math.PI, 0); ctx.lineTo(9, 3); ctx.lineTo(5, 6); ctx.lineTo(5, 10); ctx.lineTo(-5, 10); ctx.lineTo(-5, 6); ctx.lineTo(-9, 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(-4, 0, 2.6, 0, 7); ctx.arc(4, 0, 2.6, 0, 7); ctx.fill();
      break;
    case 'up':
      ctx.moveTo(0, -11); ctx.lineTo(9, 0); ctx.lineTo(4, 0); ctx.lineTo(4, 10); ctx.lineTo(-4, 10); ctx.lineTo(-4, 0); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill();
      break;
    case 'eye':
      ctx.moveTo(-11, 0); ctx.quadraticCurveTo(0, -11, 11, 0); ctx.quadraticCurveTo(0, 11, -11, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, 0, 2, 0, 7); ctx.fill();
      break;
    case 'drop':
      ctx.moveTo(0, -11); ctx.bezierCurveTo(8, -1, 9, 10, 0, 10); ctx.bezierCurveTo(-9, 10, -8, -1, 0, -11); ctx.fill();
      break;
    case 'cards':
      ctx.rect(-9, -7, 12, 16); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.rect(-3, -10, 12, 16); ctx.fillStyle = '#f1e4c6'; ctx.fill(); ctx.stroke();
      break;
    case 'thorn':
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.moveTo(Math.cos(a) * 3, Math.sin(a) * 3);
        ctx.lineTo(Math.cos(a + 0.25) * 11, Math.sin(a + 0.25) * 11);
        ctx.lineTo(Math.cos(a + 0.5) * 3, Math.sin(a + 0.5) * 3);
      }
      ctx.fill();
      break;
    case 'crack':
      ctx.moveTo(-2, -11); ctx.lineTo(3, -3); ctx.lineTo(-3, 1); ctx.lineTo(3, 5); ctx.lineTo(0, 11);
      ctx.lineWidth = 3; ctx.stroke();
      break;
    case 'rest':
      ctx.moveTo(-10, 9); ctx.lineTo(10, 9); ctx.moveTo(-7, 9); ctx.lineTo(0, 2); ctx.lineTo(7, 9); ctx.stroke();
      ctx.beginPath(); ctx.fillStyle = '#ffb347'; ctx.moveTo(0, -11); ctx.quadraticCurveTo(8, -3, 0, 3); ctx.quadraticCurveTo(-8, -3, 0, -11); ctx.fill();
      break;
    case 'chest':
      ctx.rect(-10, -3, 20, 12); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, -3); ctx.quadraticCurveTo(0, -13, 10, -3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e7b54a'; ctx.fillRect(-2, -4, 4, 6);
      break;
    case 'bag':
      ctx.moveTo(-4, -9); ctx.lineTo(4, -9); ctx.lineTo(2, -5); ctx.bezierCurveTo(12, -1, 12, 11, 0, 11); ctx.bezierCurveTo(-12, 11, -12, -1, -2, -5); ctx.closePath(); ctx.fill();
      break;
    case 'question':
      ctx.font = 'bold 22px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 1);
      break;
    case 'horns':
      ctx.arc(0, 2, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-6, -3); ctx.quadraticCurveTo(-13, -8, -9, -13); ctx.quadraticCurveTo(-8, -7, -2, -6); ctx.fill();
      ctx.beginPath(); ctx.moveTo(6, -3); ctx.quadraticCurveTo(13, -8, 9, -13); ctx.quadraticCurveTo(8, -7, 2, -6); ctx.fill();
      break;
    default:
      ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** A labelled pill badge: icon + number, used for statuses and block. */
export function badge(ctx, x, y, iconName, value, color, opts = {}) {
  const w = opts.w || 46;
  inkRect(ctx, x, y, w, 24, 11, { fill: color, stroke: '#1a100a', lineWidth: 2, wobble: 0.8 });
  icon(ctx, iconName, x + 13, y + 12, 16, '#fff8e8');
  text(ctx, String(value), x + w - 9, y + 18, { size: 16, weight: 'bold', color: '#fff8e8', align: 'right', stroke: '#1a100a', strokeWidth: 3 });
}
