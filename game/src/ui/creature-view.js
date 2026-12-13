// The pilgrim and the foes, drawn from shapes: each species has a body plan, two colours and its
// tempering tint, with glowing eyes and an idle bob so the arena breathes.

import { glow } from './draw-kit.js';

function outline(ctx, fill, lw = 3) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = '#140c08';
  ctx.stroke();
}

function eyes(ctx, pts, r, color = '#ffd84a') {
  for (const [x, y] of pts) {
    glow(ctx, x, y, r * 4, color, 0.55);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + r * 0.25, y, r * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = '#2a0a00';
    ctx.fill();
  }
}

function ell(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}

const BODIES = {
  moth(ctx, c, t) {
    const flap = Math.sin(t * 9) * 0.25;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(0, -70);
      ctx.rotate(side * (0.35 + flap));
      ell(ctx, side * 48, -10, 52, 36, side * 0.3);
      outline(ctx, c[0]);
      ell(ctx, side * 50, -10, 20, 14);
      outline(ctx, c[1], 2);
      ctx.restore();
    }
    ell(ctx, 0, -66, 16, 40);
    outline(ctx, c[1]);
    eyes(ctx, [[-7, -92], [7, -92]], 5);
  },
  toad(ctx, c) {
    ell(ctx, 0, -50, 78, 50);
    outline(ctx, c[0]);
    ell(ctx, 0, -38, 54, 28);
    outline(ctx, c[1], 2);
    ell(ctx, -36, -98, 18, 16);
    outline(ctx, c[0]);
    ell(ctx, 36, -98, 18, 16);
    outline(ctx, c[0]);
    eyes(ctx, [[-36, -99], [36, -99]], 8);
    ctx.beginPath();
    ctx.moveTo(-40, -60);
    ctx.quadraticCurveTo(0, -42, 40, -60);
    ctx.lineWidth = 3;
    ctx.stroke();
  },
  snail(ctx, c) {
    ell(ctx, 10, -18, 80, 18);
    outline(ctx, c[1]);
    ctx.beginPath();
    ctx.arc(0, -70, 52, 0, Math.PI * 2);
    outline(ctx, c[0]);
    ctx.beginPath();
    for (let a = 0; a < 12; a += 0.2) {
      const r = 46 - a * 3.6;
      ctx.lineTo(Math.cos(a) * r, -70 + Math.sin(a) * r);
    }
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#2a0a00';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(60, -24);
    ctx.lineTo(74, -70);
    ctx.moveTo(78, -24);
    ctx.lineTo(96, -64);
    ctx.stroke();
    eyes(ctx, [[74, -72], [96, -66]], 6);
    glow(ctx, 0, -70, 70, '#ff7a2a', 0.35);
  },
  crow(ctx, c, t) {
    ell(ctx, 0, -62, 46, 56);
    outline(ctx, c[0]);
    ctx.beginPath();
    ctx.moveTo(-40, -70);
    ctx.lineTo(-92, -40 + Math.sin(t * 6) * 8);
    ctx.lineTo(-30, -30);
    outline(ctx, c[1]);
    ctx.beginPath();
    ctx.moveTo(30, -108);
    ctx.lineTo(66, -96);
    ctx.lineTo(30, -90);
    outline(ctx, '#d9a03a');
    ell(ctx, 6, -110, 28, 24);
    outline(ctx, c[0]);
    eyes(ctx, [[14, -112]], 7, '#ff5a3a');
    // bell
    ctx.beginPath();
    ctx.moveTo(-10, -30);
    ctx.quadraticCurveTo(0, -56, 10, -30);
    ctx.lineTo(14, -20);
    ctx.lineTo(-14, -20);
    ctx.closePath();
    outline(ctx, '#c9a23a', 2);
  },
  eel(ctx, c, t) {
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const k = i / 24;
      ctx.lineTo(-90 + k * 150, -30 - k * 90 + Math.sin(t * 3 + k * 6) * 16 * (1 - k));
    }
    ctx.lineWidth = 34;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#140c08';
    ctx.stroke();
    ctx.lineWidth = 28;
    ctx.strokeStyle = c[0];
    ctx.stroke();
    ell(ctx, 62, -124, 34, 26, -0.4);
    outline(ctx, c[0]);
    ctx.beginPath();
    ctx.moveTo(70, -112);
    ctx.lineTo(98, -104);
    ctx.lineTo(74, -100);
    outline(ctx, '#f1e4c6', 2);
    eyes(ctx, [[66, -134]], 7, '#9fffe0');
    glow(ctx, 0, -70, 90, '#5fd0ff', 0.25);
  },
  hound(ctx, c) {
    ell(ctx, -10, -62, 70, 36);
    outline(ctx, c[0]);
    for (const lx of [-56, -30, 20, 40]) {
      ctx.beginPath();
      ctx.rect(lx - 8, -40, 16, 40);
      outline(ctx, c[1], 2);
    }
    ell(ctx, 58, -92, 34, 28);
    outline(ctx, c[0]);
    ctx.beginPath();
    ctx.moveTo(80, -86);
    ctx.lineTo(108, -78);
    ctx.lineTo(80, -70);
    outline(ctx, c[1]);
    ctx.beginPath();
    ctx.moveTo(40, -112);
    ctx.lineTo(48, -140);
    ctx.lineTo(60, -116);
    outline(ctx, c[1]);
    eyes(ctx, [[66, -98]], 7, '#d8ff6a');
    for (let i = 0; i < 6; i++) {
      ell(ctx, -60 + i * 18, -92 + (i % 2) * 6, 8, 6);
      outline(ctx, '#9fc65a', 1.5);
    }
  },
  wisp(ctx, c, t) {
    glow(ctx, 0, -90, 110, '#ffffff', 0.35);
    ctx.beginPath();
    ctx.moveTo(-50, -90);
    ctx.bezierCurveTo(-50, -170, 50, -170, 50, -90);
    for (let i = 0; i <= 5; i++) {
      const x = 50 - i * 20;
      ctx.lineTo(x, -20 + Math.sin(t * 4 + i) * 10 - (i % 2) * 18);
    }
    ctx.closePath();
    outline(ctx, c[0]);
    eyes(ctx, [[-16, -110], [16, -110]], 8, '#ff9a3a');
    ell(ctx, 0, -80, 12, 16);
    outline(ctx, '#2a0a00', 2);
  },
  mantis(ctx, c, t) {
    ell(ctx, 0, -60, 20, 60, 0.15);
    outline(ctx, c[0]);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 10, -100);
      ctx.lineTo(side * 54, -130 + Math.sin(t * 5) * 6);
      ctx.lineTo(side * 40, -80);
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#140c08';
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.strokeStyle = c[1];
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-26, -150);
    ctx.lineTo(26, -150);
    ctx.lineTo(0, -122);
    ctx.closePath();
    outline(ctx, c[0]);
    eyes(ctx, [[-16, -146], [16, -146]], 6, '#ffef6a');
  },
  beetle(ctx, c) {
    ell(ctx, 0, -60, 82, 56);
    outline(ctx, c[0]);
    ctx.beginPath();
    ctx.moveTo(0, -116);
    ctx.lineTo(0, -6);
    ctx.lineWidth = 3;
    ctx.stroke();
    ell(ctx, 0, -122, 34, 18);
    outline(ctx, c[1]);
    ctx.beginPath();
    ctx.moveTo(-8, -136);
    ctx.quadraticCurveTo(0, -180, 20, -170);
    ctx.quadraticCurveTo(6, -150, 8, -134);
    outline(ctx, c[1]);
    glow(ctx, -30, -60, 40, '#ff6a2a', 0.5);
    glow(ctx, 30, -60, 40, '#ff6a2a', 0.5);
    eyes(ctx, [[-14, -124], [14, -124]], 5, '#ff8a3a');
  },
  blob(ctx, c, t) {
    const sq = Math.sin(t * 3) * 6;
    ctx.beginPath();
    ctx.moveTo(-80, -4);
    ctx.bezierCurveTo(-96 - sq, -120, 96 + sq, -120, 80, -4);
    ctx.closePath();
    ctx.globalAlpha = 0.9;
    outline(ctx, c[0]);
    ctx.globalAlpha = 1;
    glow(ctx, 0, -50, 80, '#d8b8ff', 0.35);
    eyes(ctx, [[-22, -66], [22, -66], [0, -40]], 7, '#fff0a0');
  },
  golem(ctx, c, t) {
    ctx.beginPath();
    ctx.rect(-64, -150, 128, 120);
    outline(ctx, c[0]);
    ctx.beginPath();
    ctx.rect(-96, -140, 34, 90);
    outline(ctx, c[1]);
    ctx.beginPath();
    ctx.rect(62, -140, 34, 90);
    outline(ctx, c[1]);
    ctx.beginPath();
    ctx.rect(-50, -30, 36, 30);
    outline(ctx, c[1]);
    ctx.beginPath();
    ctx.rect(14, -30, 36, 30);
    outline(ctx, c[1]);
    ctx.beginPath();
    ctx.rect(-36, -194, 72, 48);
    outline(ctx, c[0]);
    glow(ctx, 0, -95, 60 + Math.sin(t * 4) * 6, '#ff7a2a', 0.7);
    ctx.beginPath();
    ctx.arc(0, -95, 16, 0, Math.PI * 2);
    outline(ctx, '#ffb347', 2);
    eyes(ctx, [[-14, -172], [14, -172]], 6, '#ffcf4a');
    // chains
    ctx.strokeStyle = '#2a2a30';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      ell(ctx, -60 + i * 22, -60 + Math.sin(i) * 4, 9, 5);
      ctx.stroke();
    }
  },
  stag(ctx, c, t) {
    ell(ctx, -8, -80, 66, 34);
    outline(ctx, c[0]);
    for (const lx of [-54, -30, 18, 40]) {
      ctx.beginPath();
      ctx.rect(lx - 6, -54, 12, 54);
      outline(ctx, c[1], 2);
    }
    ctx.beginPath();
    ctx.moveTo(40, -100);
    ctx.lineTo(62, -150);
    ctx.lineTo(82, -140);
    ctx.lineTo(62, -90);
    outline(ctx, c[0]);
    ell(ctx, 76, -150, 22, 16, 0.4);
    outline(ctx, c[0]);
    // antlers of candles
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(70, -162);
      ctx.lineTo(70 + side * 30, -200);
      ctx.lineTo(70 + side * 46, -196);
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#140c08';
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#e8dcc0';
      ctx.stroke();
      const fx = 70 + side * 46;
      glow(ctx, fx, -204, 22, '#ffcf4a', 0.8 + Math.sin(t * 7 + side) * 0.2);
      ctx.beginPath();
      ctx.moveTo(fx, -214);
      ctx.quadraticCurveTo(fx + 5, -204, fx, -200);
      ctx.quadraticCurveTo(fx - 5, -204, fx, -214);
      ctx.fillStyle = '#ffb347';
      ctx.fill();
    }
    eyes(ctx, [[82, -152]], 5, '#ff8a3a');
  },
  abbot(ctx, c, t) {
    glow(ctx, 0, -140, 200, '#7a3aa0', 0.45);
    ctx.beginPath();
    ctx.moveTo(-110, 0);
    ctx.quadraticCurveTo(-90, -200, -40, -250);
    ctx.quadraticCurveTo(0, -290, 40, -250);
    ctx.quadraticCurveTo(90, -200, 110, 0);
    ctx.closePath();
    outline(ctx, c[0], 4);
    ell(ctx, 0, -220, 44, 40);
    outline(ctx, '#0a070c', 3);
    eyes(ctx, [[-16, -222], [16, -222]], 8, '#c86aff');
    // dead lantern on chain
    ctx.beginPath();
    ctx.moveTo(-60, -170);
    ctx.lineTo(-96, -90 + Math.sin(t * 2) * 8);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#140c08';
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(-112, -92 + Math.sin(t * 2) * 8, 32, 44);
    outline(ctx, '#3a3040', 3);
    // rosary of extinguished wicks
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * 0.15 + (i / 8) * Math.PI * 0.7;
      ell(ctx, Math.cos(a) * 60, -150 + Math.sin(a) * 50, 6, 6);
      outline(ctx, '#8a7aa0', 2);
    }
  },
};

export function drawCreature(ctx, foe, x, y, scale, t) {
  const sp = foe.species;
  const a = foe.anim;
  const dead = a.dead;
  if (dead >= 1) return;
  ctx.save();
  const bob = Math.sin(t * 2 + x * 0.01) * 4;
  const shakeX = a.shake > 0 ? Math.sin(t * 80) * 10 * a.shake : 0;
  const lunge = a.lunge > 0 ? -Math.sin(a.lunge * Math.PI) * 40 : 0;
  ctx.translate(x + shakeX + lunge, y + bob * (1 - dead) + dead * 30);
  ctx.globalAlpha = 1 - dead;
  // ground shadow
  ctx.save();
  ctx.scale(1, 0.25);
  ctx.beginPath();
  ctx.arc(0, 0, 90 * scale, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fill();
  ctx.restore();
  ctx.scale(-scale, scale); // foes face left, toward the pilgrim
  const colors = foe.temper.tint ? [mixTint(sp.colors[0], foe.temper.tint), sp.colors[1]] : sp.colors;
  (BODIES[sp.body] || BODIES.blob)(ctx, colors, t);
  if (a.flash > 0) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = a.flash * 0.7;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-200, -320, 400, 330);
  }
  ctx.restore();
}

function mixTint(base, tint) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [a, b] = [p(base), p(tint)];
  return `rgb(${a.map((v, i) => Math.round(v * 0.6 + b[i] * 0.4)).join(',')})`;
}

/** The Lantern-Bearer: a hooded pilgrim holding the lantern whose flame is the run's life. */
export function drawPilgrim(ctx, x, y, scale, t, hpRatio = 1, hurt = 0) {
  ctx.save();
  ctx.translate(x + (hurt > 0 ? Math.sin(t * 80) * 8 * hurt : 0), y);
  ctx.scale(scale, scale);
  ctx.save();
  ctx.scale(1, 0.25);
  ctx.beginPath();
  ctx.arc(0, 0, 80, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fill();
  ctx.restore();
  const flame = 0.6 + 0.4 * hpRatio;
  glow(ctx, 70, -150, 160 * flame, '#ffcf6e', 0.75);
  // cloak
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.quadraticCurveTo(-60, -120, -26, -190);
  ctx.quadraticCurveTo(0, -226, 28, -190);
  ctx.quadraticCurveTo(58, -120, 54, 0);
  ctx.closePath();
  outline(ctx, '#7a3a2a', 3);
  ctx.beginPath();
  ctx.moveTo(-40, 0);
  ctx.quadraticCurveTo(-30, -100, 0, -150);
  ctx.quadraticCurveTo(26, -100, 36, 0);
  ctx.closePath();
  outline(ctx, '#5a2a1e', 2);
  // hood shadow and face glow
  ell(ctx, 4, -178, 22, 24);
  outline(ctx, '#1a0e0a', 2);
  eyes(ctx, [[-2, -180], [12, -180]], 3, '#ffe0a0');
  // staff and lantern
  ctx.beginPath();
  ctx.moveTo(30, -120);
  ctx.lineTo(70, -200);
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#140c08';
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#8a5a2a';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(70, -200);
  ctx.lineTo(70, -176);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#140c08';
  ctx.stroke();
  ctx.beginPath();
  ctx.rect(54, -176, 32, 42);
  outline(ctx, 'rgba(255,214,120,0.85)', 3);
  ctx.beginPath();
  const fh = 18 * flame + Math.sin(t * 9) * 2;
  ctx.moveTo(70, -140 - fh);
  ctx.quadraticCurveTo(80, -146, 70, -138);
  ctx.quadraticCurveTo(60, -146, 70, -140 - fh);
  ctx.fillStyle = '#ff8a2a';
  ctx.fill();
  ctx.restore();
}
