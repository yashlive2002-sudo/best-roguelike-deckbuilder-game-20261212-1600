// Combat feedback: damage numbers that land and fall, block and status pops, sparks, screen shake
// and the resonance banner. It turns the rule events in `combat.fx` into short-lived drawings.

import { text, glow } from './draw-kit.js';
import { INKS, cardInfo } from '../data/cards.js';
import { drawCard } from './card-view.js';

export function createFx() {
  return { floats: [], sparks: [], flights: [], shake: 0, banner: null, flash: 0 };
}

const STATUS_COLOR = { burn: '#ff7a2a', rot: '#7fbf4a', weak: '#9a8ab8', crack: '#e0c070', kindle: '#ff5a3a', thorns: '#5a8a3a' };
const STATUS_NAME = { burn: 'Burn', rot: 'Rot', weak: 'Weak', crack: 'Crack', kindle: 'Kindle', thorns: 'Thorns' };

/** Turns rule events into drawings; `where(who, index)` gives the screen point of a body. */
export function absorbEvents(fx, events, where, sfx, foes) {
  for (const e of events.splice(0)) {
    const p = e.who ? where(e.who, e.index) : null;
    switch (e.type) {
      case 'hit': {
        const big = e.amount >= 15;
        if (e.amount > 0) {
          fx.floats.push({ x: p.x + (Math.random() * 30 - 15), y: p.y - 40, vy: -220, text: `-${e.amount}`, color: e.kind === 'burn' ? '#ff9a3a' : e.kind === 'rot' ? '#9fdf5a' : '#fff1d6', size: big ? 54 : 40, life: 1.1, delay: e.delay, outline: '#5a0a00' });
          for (let i = 0; i < (big ? 22 : 12); i++) fx.sparks.push({ x: p.x, y: p.y - 60, vx: (Math.random() - 0.5) * 520, vy: -Math.random() * 420, life: 0.6 + Math.random() * 0.3, color: e.kind === 'rot' ? '#9fdf5a' : '#ffb347', delay: e.delay });
          fx.shake = Math.max(fx.shake, big ? 0.7 : 0.35);
          if (e.who === 'foe' && foes[e.index]) {
            foes[e.index].anim.shake = 1;
            foes[e.index].anim.flash = 1;
          }
          if (e.who === 'player') fx.flash = 0.5;
          sfx?.hit(big);
        }
        if (e.blocked > 0) {
          fx.floats.push({ x: p.x + 40, y: p.y - 90, vy: -120, text: `${e.blocked} blocked`, color: '#a8d4ff', size: 22, life: 0.9, delay: e.delay, outline: '#0a2040' });
          sfx?.block();
        }
        break;
      }
      case 'block':
        fx.floats.push({ x: p.x, y: p.y - 120, vy: -90, text: `+${e.amount} Block`, color: '#a8d4ff', size: 26, life: 1, outline: '#0a2040' });
        sfx?.block();
        break;
      case 'status':
        fx.floats.push({ x: p.x, y: p.y - 150, vy: -70, text: `${STATUS_NAME[e.key]} ${e.amount}`, color: STATUS_COLOR[e.key], size: 24, life: 1.1, outline: '#1a0a00' });
        break;
      case 'heal':
        fx.floats.push({ x: p.x, y: p.y - 100, vy: -80, text: `+${e.amount}`, color: '#9fef7a', size: 34, life: 1, outline: '#0a3000' });
        break;
      case 'chain':
        fx.banner = { text: `RESONANCE x${e.count}`, sub: `+${(e.count - 1) * 3} damage · +${(e.count - 1) * 2} block`, color: INKS[e.ink].color, life: 1.3 };
        sfx?.chain(e.count);
        break;
      case 'played': {
        const to = e.target != null && e.target >= 0 ? where('foe', e.target) : where('player', -1);
        fx.flights.push({ info: cardInfo(e.card), x0: 640, y0: 640, x1: to.x, y1: to.y - 40, k: 0 });
        sfx?.card();
        break;
      }
      case 'slain':
        if (foes[e.index]) foes[e.index].anim.dying = true;
        sfx?.slain();
        break;
      case 'power':
        fx.banner = { text: e.text.toUpperCase(), sub: 'a lasting rite takes hold', color: '#c98a2b', life: 1.2 };
        break;
      default:
        break;
    }
  }
}

export function updateFx(fx, dt, foes) {
  for (const f of fx.floats) {
    if (f.delay > 0) {
      f.delay -= dt;
      continue;
    }
    f.life -= dt;
    f.y += f.vy * dt;
    f.vy += 380 * dt;
  }
  fx.floats = fx.floats.filter((f) => f.life > 0);
  for (const s of fx.sparks) {
    if (s.delay > 0) {
      s.delay -= dt;
      continue;
    }
    s.life -= dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 900 * dt;
  }
  fx.sparks = fx.sparks.filter((s) => s.life > 0);
  for (const f of fx.flights) f.k += dt * 3.2;
  fx.flights = fx.flights.filter((f) => f.k < 1);
  fx.shake = Math.max(0, fx.shake - dt * 2.2);
  fx.flash = Math.max(0, fx.flash - dt * 2);
  if (fx.banner) {
    fx.banner.life -= dt;
    if (fx.banner.life <= 0) fx.banner = null;
  }
  for (const f of foes || []) {
    const a = f.anim;
    a.shake = Math.max(0, a.shake - dt * 3);
    a.flash = Math.max(0, a.flash - dt * 4);
    a.lunge = Math.max(0, a.lunge - dt * 2.5);
    if (a.dying) a.dead = Math.min(1, a.dead + dt * 1.6);
  }
}

export function drawFx(ctx, fx) {
  for (const f of fx.flights) {
    const e = 1 - (1 - f.k) * (1 - f.k);
    ctx.globalAlpha = 1 - f.k * 0.8;
    drawCard(ctx, f.info, f.x0 + (f.x1 - f.x0) * e, f.y0 + (f.y1 - f.y0) * e - Math.sin(f.k * Math.PI) * 80, { scale: 1 - f.k * 0.55, rot: f.k * 0.6 });
    ctx.globalAlpha = 1;
  }
  for (const s of fx.sparks) {
    if (s.delay > 0) continue;
    ctx.globalAlpha = Math.max(0, s.life);
    ctx.fillStyle = s.color;
    ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;
  for (const f of fx.floats) {
    if (f.delay > 0) continue;
    const a = Math.min(1, f.life * 2);
    ctx.globalAlpha = a;
    text(ctx, f.text, f.x, f.y, { size: f.size, weight: 'bold', align: 'center', color: f.color, stroke: f.outline, strokeWidth: 6 });
  }
  ctx.globalAlpha = 1;
  if (fx.banner) {
    const b = fx.banner;
    const a = Math.min(1, b.life * 2.5);
    ctx.globalAlpha = a;
    glow(ctx, 640, 200, 260, b.color, 0.6);
    text(ctx, b.text, 640, 210, { size: 52, weight: 'bold', align: 'center', color: '#fff4d6', stroke: '#2a0a00', strokeWidth: 8 });
    text(ctx, b.sub, 640, 244, { size: 22, weight: 'bold', align: 'center', color: '#ffe0a0', stroke: '#2a0a00', strokeWidth: 5 });
    ctx.globalAlpha = 1;
  }
  if (fx.flash > 0) {
    ctx.fillStyle = `rgba(180,20,10,${fx.flash * 0.35})`;
    ctx.fillRect(0, 0, 1280, 800);
  }
}
