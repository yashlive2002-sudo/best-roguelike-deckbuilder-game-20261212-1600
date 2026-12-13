// The fight screen: pilgrim and foes on the mountain road, each foe's intent above its head with
// the number it will hit for, the resonance chain, the energy flame, the hand, piles and End Turn.
// drawCombat returns the clickable regions for input.js.

import { W, text, inkRect, icon, glow, badge, PALETTE } from './draw-kit.js';
import { drawCard, drawPile, CARD_W, CARD_H } from './card-view.js';
import { drawCreature, drawPilgrim } from './creature-view.js';
import { drawTopBar, drawCountBand } from './hud-view.js';
import { cardInfo, INKS, RESONANCE_DMG_PER_LINK, RESONANCE_BLOCK_PER_LINK } from '../data/cards.js';
import { canPlay, intentDamage, INTENT_LABEL, previewChain, liveFoes } from '../core/combat.js';

export const PLAYER_POS = { x: 240, y: 446 };

// How tall each body plan stands at scale 1, so its intent floats just above its head.
const BODY_HEIGHT = { moth: 150, toad: 120, snail: 125, crow: 140, eel: 160, hound: 145, wisp: 165, mantis: 160, beetle: 180, blob: 110, golem: 200, stag: 218, abbot: 290 };

export function foePosition(c, i) {
  const n = c.foes.length;
  const span = n === 1 ? 0 : n === 2 ? 300 : 480;
  const x = 860 + (n === 1 ? 0 : -span / 2 + (span / (n - 1)) * i);
  return { x, y: 446 };
}

export function bodyPoint(c, who, index) {
  if (who === 'player') return { x: PLAYER_POS.x, y: PLAYER_POS.y - 80 };
  const p = foePosition(c, index);
  return { x: p.x, y: p.y - 80 };
}

function foeScale(foe, count) {
  const base = foe.species.tier === 'boss' ? 1.3 : foe.species.tier === 'elite' ? 1.3 : 1.25;
  return count >= 3 ? base * 0.92 : base;
}

export function handLayout(c, ui) {
  const n = c.hand.length;
  const spread = Math.min(158, 760 / Math.max(1, n));
  const cx = 640;
  return c.hand.map((card, i) => {
    const k = n === 1 ? 0 : i / (n - 1) - 0.5;
    const lifted = ui.selected === i ? -46 : ui.hover === i ? -36 : 0;
    return { card, i, x: cx + (i - (n - 1) / 2) * spread, y: 664 + Math.abs(k) * 22 + lifted, rot: k * 0.16 * (ui.selected === i || ui.hover === i ? 0 : 1) };
  });
}

export function drawCombat(ctx, run, c, ui, fx, t) {
  const regions = [];
  // ground
  const ground = ctx.createLinearGradient(0, 430, 0, 560);
  ground.addColorStop(0, 'rgba(60,32,20,0)');
  ground.addColorStop(1, 'rgba(30,16,10,0.9)');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 430, W, 140);

  drawTopBar(ctx, run, { hp: c.player.hp, maxHp: c.player.maxHp });

  // pilgrim
  const p = c.player;
  drawPilgrim(ctx, PLAYER_POS.x, PLAYER_POS.y, 1.25, t, p.hp / p.maxHp, fx.flash);
  drawHealthBar(ctx, PLAYER_POS.x - 90, PLAYER_POS.y + 14, 180, p.hp, p.maxHp, p.block);
  drawStatuses(ctx, PLAYER_POS.x - 90, PLAYER_POS.y + 44, p.status);
  text(ctx, 'THE LANTERN-BEARER', PLAYER_POS.x, PLAYER_POS.y + 2, { size: 15, weight: 'bold', align: 'center', color: '#ffe6a8', stroke: '#140c08', strokeWidth: 4 });

  // foes
  const selectedCard = ui.selected != null ? c.hand[ui.selected] : null;
  c.foes.forEach((f, i) => {
    const pos = foePosition(c, i);
    const s = foeScale(f, c.foes.length);
    const targeted = f.hp > 0 && (ui.target === i) && selectedCard;
    if (targeted) glow(ctx, pos.x, pos.y - 90, 150, '#ff5a3a', 0.45);
    drawCreature(ctx, f, pos.x, pos.y, s, t);
    if (f.hp <= 0 && f.anim.dead >= 1) return;
    if (f.hp > 0) {
      drawIntent(ctx, c, f, pos.x, Math.max(150, pos.y - (BODY_HEIGHT[f.species.body] || 160) * s - 52), t);
      drawHealthBar(ctx, pos.x - 80, pos.y + 14, 160, f.hp, f.maxHp, f.block);
      text(ctx, f.name, pos.x, pos.y + 2, { size: 15, weight: 'bold', align: 'center', color: '#ffe6a8', stroke: '#140c08', strokeWidth: 4 });
      drawStatuses(ctx, pos.x - 80, pos.y + 44, f.status);
      regions.push({ x: pos.x - 90, y: pos.y - 230, w: 180, h: 280, action: { type: 'target', index: i } });
      if (targeted) {
        ctx.save();
        ctx.strokeStyle = '#ffcf4a';
        ctx.setLineDash([10, 8]);
        ctx.lineWidth = 3;
        ctx.strokeRect(pos.x - 95, pos.y - 230, 190, 300);
        ctx.restore();
      }
    }
  });

  drawIncoming(ctx, c);
  drawResonance(ctx, c, selectedCard);

  // energy flame
  drawEnergy(ctx, 100, 598, p.energy, p.maxEnergy, t);
  drawPile(ctx, 24, 690, 'DRAW', c.draw.length, '#5a3a22');
  regions.push({ x: 20, y: 680, w: 150, h: 86, action: { type: 'viewPile', pile: 'draw' } });
  drawPile(ctx, 1110, 690, 'DISCARD', c.discard.length, '#3a2a3a');
  regions.push({ x: 1106, y: 680, w: 160, h: 86, action: { type: 'viewPile', pile: 'discard' } });

  // end turn
  const canAct = c.phase === 'player' && !c.outcome;
  const anyPlayable = c.hand.some((card) => canPlay(c, card));
  const etX = 1100;
  const etY = 568;
  inkRect(ctx, etX, etY, 156, 58, 16, { fill: canAct ? (anyPlayable ? '#8a3b22' : '#d9572b') : '#4a3a32', stroke: '#140c08', lineWidth: 3, shadow: 'rgba(0,0,0,0.5)' });
  if (canAct && !anyPlayable) glow(ctx, etX + 78, etY + 29, 110, '#ffb347', 0.4 + Math.sin(t * 5) * 0.15);
  text(ctx, canAct ? 'END TURN' : 'FOES ACT…', etX + 78, etY + 32, { size: 22, weight: 'bold', align: 'center', color: '#fff1d6', stroke: '#140c08', strokeWidth: 4 });
  text(ctx, '[E]', etX + 78, etY + 51, { size: 13, weight: 'bold', align: 'center', color: '#ffd36a' });
  regions.push({ x: etX, y: etY, w: 156, h: 58, action: { type: 'endTurn' } });
  text(ctx, `TURN ${c.turn}`, etX + 78, etY - 10, { size: 15, weight: 'bold', align: 'center', color: '#ffe6a8', stroke: '#140c08', strokeWidth: 3 });

  // hand
  const layout = handLayout(c, ui);
  const order = layout.slice().sort((a, b) => (a.i === ui.hover || a.i === ui.selected ? 1 : 0) - (b.i === ui.hover || b.i === ui.selected ? 1 : 0));
  for (const L of order) {
    const info = cardInfo(L.card);
    const playable = canPlay(c, L.card);
    const chain = previewChain(c, L.card);
    drawCard(ctx, info, L.x, L.y, { rot: L.rot, playable, hover: ui.hover === L.i, selected: ui.selected === L.i, chainPreview: playable ? chain : 0, hotkey: L.i < 9 ? String(L.i + 1) : null, scale: ui.hover === L.i || ui.selected === L.i ? 1.08 : 1 });
  }
  layout.forEach((L) => regions.unshift({ x: L.x - CARD_W / 2 + 6, y: L.y - CARD_H / 2, w: Math.min(CARD_W - 12, 760 / Math.max(1, layout.length)), h: CARD_H, action: { type: 'card', index: L.i }, z: L.i }));

  if (canAct && ui.selected != null && selectedCard) {
    const hint = ui.needsTarget ? 'Click a foe (or press the key again) to play · Tab switches target · Esc cancels' : 'Click again or press the key to play · Esc cancels';
    text(ctx, hint, 640, 204, { size: 15, weight: 'bold', align: 'center', color: '#fff1d6', stroke: '#140c08', strokeWidth: 4 });
  } else if (canAct && !anyPlayable) {
    text(ctx, 'No energy left: press E to end the turn', 640, 204, { size: 17, weight: 'bold', align: 'center', color: '#ffd36a', stroke: '#140c08', strokeWidth: 4 });
  }

  drawCountBand(ctx, run.seed);
  return regions;
}

function drawHealthBar(ctx, x, y, w, hp, max, block) {
  inkRect(ctx, x, y, w, 22, 8, { fill: '#2a0e08', stroke: '#140c08', lineWidth: 2 });
  const k = Math.max(0, hp / max);
  if (k > 0) inkRect(ctx, x + 3, y + 3, (w - 6) * k, 16, 6, { fill: '#c8321f', wobble: 0.4 });
  text(ctx, `${Math.max(0, hp)} / ${max}`, x + w / 2, y + 17, { size: 15, weight: 'bold', align: 'center', color: '#fff1d6', stroke: '#140c08', strokeWidth: 3 });
  if (block > 0) {
    icon(ctx, 'shield', x - 6, y + 11, 34, '#140c08', PALETTE.block);
    text(ctx, String(block), x - 6, y + 17, { size: 15, weight: 'bold', align: 'center', color: '#fff', stroke: '#0a2040', strokeWidth: 3 });
  }
}

const STATUS_STYLE = {
  burn: ['flame', '#d9572b'],
  rot: ['leaf', '#4f8f3a'],
  weak: ['drop', '#7a6aa0'],
  crack: ['crack', '#a08040'],
  kindle: ['up', '#b8321f'],
  thorns: ['thorn', '#3a6a2a'],
};

function drawStatuses(ctx, x, y, status) {
  let i = 0;
  for (const [key, [ic, col]] of Object.entries(STATUS_STYLE)) {
    if (!status[key]) continue;
    badge(ctx, x + i * 52, y, ic, status[key], col);
    i++;
  }
}

function drawIntent(ctx, c, f, x, y, t) {
  const it = f.intent;
  if (!it) return;
  const dmg = intentDamage(c, f);
  const hits = it.hits || 1;
  const pulse = 1 + Math.sin(t * 4 + x) * 0.04;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  const label = INTENT_LABEL[it.kind];
  let main = '';
  let ic = 'sword';
  let col = '#b8321f';
  if (dmg) main = hits > 1 ? `${dmg}x${hits}` : String(dmg);
  if (it.kind === 'def') { ic = 'shield'; col = '#3a6a9a'; main = String(it.block); }
  if (it.kind === 'buff') { ic = 'up'; col = '#a0602a'; main = `+${it.kindle}`; }
  if (it.kind === 'hex' && !dmg) { ic = 'eye'; col = '#6a4a9a'; main = it.burn ? `Burn ${it.burn}` : it.weak && it.crack ? 'Weak+Crack' : it.weak ? `Weak ${it.weak}` : `Crack ${it.crack}`; }
  if (it.kind === 'drain') { col = '#7a2a5a'; }
  const w = Math.max(96, 46 + main.length * 15);
  inkRect(ctx, -w / 2, -26, w, 46, 14, { fill: '#fff1d6', stroke: col, lineWidth: 4, shadow: 'rgba(0,0,0,0.5)', seed: x });
  icon(ctx, ic, -w / 2 + 24, -3, 30, '#140c08', col);
  text(ctx, main, -w / 2 + 44, 8, { size: main.length > 6 ? 18 : 28, weight: 'bold', color: col });
  let sub = label;
  if (it.kind === 'guard') sub = `Attack + ${it.block} Block`;
  if (it.kind === 'drain') sub = `Drain · heals ${it.heal}`;
  if (it.kind === 'hex' && dmg) sub = `Hit + ${it.weak ? 'Weak' : it.crack ? 'Crack' : 'Burn'}`;
  if (it.kind === 'buff' && it.block) sub = `Empower + ${it.block} Block`;
  text(ctx, sub.toUpperCase(), 0, 38, { size: 13, weight: 'bold', align: 'center', color: '#fff1d6', stroke: '#140c08', strokeWidth: 4 });
  ctx.restore();
}

/** Sums every foe's attack intent against the pilgrim's block: what this turn will cost if nothing changes. */
function drawIncoming(ctx, c) {
  if (c.outcome) return;
  const incoming = liveFoes(c).reduce((sum, f) => sum + intentDamage(c, f) * (f.intent?.hits || 1), 0);
  const block = c.player.block;
  const lose = Math.max(0, incoming - block);
  const x = PLAYER_POS.x;
  const y = 168;
  inkRect(ctx, x - 120, y - 22, 240, 50, 14, { fill: 'rgba(42,14,8,0.88)', stroke: lose > 0 ? '#e0412a' : '#4f86b8', lineWidth: 3 });
  icon(ctx, 'sword', x - 98, y + 3, 24, '#ffd6c8');
  text(ctx, `INCOMING ${incoming}`, x - 80, y + 2, { size: 17, weight: 'bold', color: '#ffd6c8' });
  text(ctx, lose > 0 ? `block ${block} -> you lose ${lose} HP` : `block ${block} -> fully guarded`, x - 80, y + 21, { size: 13, weight: 'bold', color: lose > 0 ? '#ffb39a' : '#a8d4ff' });
}

function drawResonance(ctx, c, selectedCard) {
  const x = 270;
  const y = 92;
  inkRect(ctx, x - 250, y - 22, 500, 66, 18, { fill: 'rgba(30,18,12,0.82)', stroke: '#e7b54a', lineWidth: 2 });
  text(ctx, 'RESONANCE', x - 236, y - 2, { size: 14, weight: 'bold', color: '#e7b54a' });
  text(ctx, 'same ink in a row = +3 dmg / +2 block per link', x - 236, y + 34, { size: 12, color: '#e8d2a0' });
  const links = c.links.filter((l) => l.ink !== 'plain').slice(-7);
  let lx = x - 130;
  if (!links.length) text(ctx, 'play a card to start a chain', lx, y + 16, { size: 15, color: '#c8b088' });
  links.forEach((l, i) => {
    const ink = INKS[l.ink];
    if (i > 0) {
      ctx.beginPath();
      ctx.moveTo(lx - 24, y + 10);
      ctx.lineTo(lx - 12, y + 10);
      ctx.strokeStyle = l.link > 1 ? '#ffd36a' : '#6a5a4a';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(lx, y + 10, 15, 0, Math.PI * 2);
    ctx.fillStyle = ink.color;
    ctx.fill();
    ctx.lineWidth = l.link > 1 ? 3 : 1.5;
    ctx.strokeStyle = l.link > 1 ? '#ffd36a' : '#140c08';
    ctx.stroke();
    text(ctx, String(l.link), lx, y + 16, { size: 16, weight: 'bold', align: 'center', color: '#fff' });
    lx += 40;
  });
  if (links.length && c.chain.ink && c.chain.ink !== 'plain') {
    const ink = INKS[c.chain.ink];
    const nx = lx;
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(nx - 24, y + 10);
    ctx.lineTo(nx - 12, y + 10);
    ctx.strokeStyle = '#ffd36a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(nx, y + 10, 15, 0, Math.PI * 2);
    ctx.strokeStyle = ink.light;
    ctx.stroke();
    ctx.restore();
    text(ctx, String(c.chain.count + 1), nx, y + 16, { size: 16, weight: 'bold', align: 'center', color: ink.light });
    text(ctx, `+${c.chain.count * RESONANCE_DMG_PER_LINK}`, nx + 22, y + 16, { size: 16, weight: 'bold', color: '#ffd36a' });
  }
  const n = c.chain.count;
  if (n >= 1 && c.chain.ink) {
    const ink = INKS[c.chain.ink];
    const nextBonus = n * RESONANCE_DMG_PER_LINK;
    text(ctx, `${ink.name.toUpperCase()} x${n}`, x + 236, y - 2, { size: 18, weight: 'bold', align: 'right', color: ink.light });
    text(ctx, `next ${ink.name}: +${nextBonus} dmg / +${n * RESONANCE_BLOCK_PER_LINK} blk`, x + 236, y + 34, { size: 12, weight: 'bold', align: 'right', color: '#ffd36a' });
  }
  if (c.chain.wild) text(ctx, 'PRISM: next card keeps any chain', x, y + 62, { size: 13, weight: 'bold', align: 'center', color: '#ffe6ff', stroke: '#140c08', strokeWidth: 3 });
}

function drawEnergy(ctx, x, y, energy, max, t) {
  // the flame that pays for cards
  glow(ctx, x, y, 90, '#ff9a3a', 0.55 + Math.sin(t * 3) * 0.1);
  ctx.beginPath();
  ctx.arc(x, y, 46, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(x, y - 10, 6, x, y, 46);
  g.addColorStop(0, '#ffe7a0');
  g.addColorStop(1, energy > 0 ? '#d9572b' : '#5a4038');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#140c08';
  ctx.stroke();
  text(ctx, `${energy}/${max}`, x, y + 13, { size: 36, weight: 'bold', align: 'center', color: '#fff8e8', stroke: '#5a1a04', strokeWidth: 5 });
  text(ctx, 'ENERGY', x, y + 64, { size: 14, weight: 'bold', align: 'center', color: '#ffe6a8', stroke: '#140c08', strokeWidth: 3 });
}

export function foesAlive(c) {
  return liveFoes(c);
}
