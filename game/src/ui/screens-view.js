// The rooms between fights and the bookends of a run: title, card reward, shrine (rest), peddler
// (shop), whisper (event), reliquary (treasure), the deck viewer and the run's end.

import { W, H, text, inkRect, icon, glow, PALETTE } from './draw-kit.js';
import { drawCard } from './card-view.js';
import { drawTopBar, drawCountBand, ROOM_ICON } from './hud-view.js';
import { drawPilgrim, drawCreature } from './creature-view.js';
import { cardInfo, CARD_DEFS, CARD_VERSION_COUNT, INKS } from '../data/cards.js';
import { FOE_COUNT, SPECIES, TEMPERS } from '../data/enemies.js';
import { FLOORS, ROOM_TYPES } from '../core/mapgen.js';

function panel(ctx, x, y, w, h) {
  inkRect(ctx, x, y, w, h, 20, { fill: 'rgba(241,228,198,0.96)', stroke: '#5a3a1e', lineWidth: 4, shadow: 'rgba(0,0,0,0.6)', shadowBlur: 24 });
}

function button(ctx, regions, x, y, w, h, label, action, opts = {}) {
  inkRect(ctx, x, y, w, h, 14, { fill: opts.disabled ? '#6a5a4a' : opts.fill || '#8a3b22', stroke: '#140c08', lineWidth: 3, shadow: 'rgba(0,0,0,0.4)' });
  text(ctx, label, x + w / 2, y + h / 2 + 7, { size: opts.size || 20, weight: 'bold', align: 'center', color: '#fff1d6', stroke: '#140c08', strokeWidth: 4 });
  if (!opts.disabled) regions.push({ x, y, w, h, action });
}

export function drawTitle(ctx, seed, t) {
  const regions = [];
  glow(ctx, 640, 330, 360, '#ffcf6e', 0.4);
  drawPilgrim(ctx, 330, 600, 1.6, t, 1, 0);
  const abbot = { species: SPECIES.find((s) => s.id === 'unlit_abbot'), temper: TEMPERS[0], anim: { shake: 0, flash: 0, lunge: 0, dead: 0 } };
  drawCreature(ctx, abbot, 980, 600, 1.15, t);
  text(ctx, 'ASHEN LANTERN ROAD', 640, 170, { size: 74, weight: 'bold', align: 'center', color: '#fff1d6', stroke: '#2a0a00', strokeWidth: 10 });
  text(ctx, 'a roguelike deckbuilder of three inks', 640, 214, { size: 26, align: 'center', color: '#ffe0a0', stroke: '#2a0a00', strokeWidth: 5 });
  text(ctx, 'Chain cards of the same ink for RESONANCE: +3 damage per link.', 640, 262, { size: 20, weight: 'bold', align: 'center', color: '#fff1d6', stroke: '#2a0a00', strokeWidth: 5 });
  text(ctx, `Climb ${FLOORS} floors to the Unlit Abbot before your lantern goes out.`, 640, 292, { size: 20, align: 'center', color: '#fff1d6', stroke: '#2a0a00', strokeWidth: 5 });
  button(ctx, regions, 540, 360, 200, 64, 'BEGIN  [Enter]', { type: 'start' }, { size: 22 });
  text(ctx, `seed ${seed} · new seed [N]`, 640, 452, { size: 16, align: 'center', color: '#ffe0a0', stroke: '#2a0a00', strokeWidth: 4 });
  text(ctx, 'Mouse: click cards and foes · Keys: 1-9 play a card · Tab target · E end turn · D deck', 640, 740, { size: 16, align: 'center', color: '#ffe6a8', stroke: '#140c08', strokeWidth: 4 });
  drawCountBand(ctx, seed);
  return regions;
}

export function drawReward(ctx, run, room, ui) {
  const regions = [];
  drawTopBar(ctx, run);
  panel(ctx, 160, 90, 960, 640);
  text(ctx, 'THE ROAD PROVIDES', 640, 140, { size: 34, weight: 'bold', align: 'center' });
  text(ctx, `+${room.gold} gold${room.relic ? ` · relic: ${room.relic.name} (${room.relic.text})` : ''}`, 640, 176, { size: 18, align: 'center', color: '#8a2a0a' });
  text(ctx, 'Take one card into your deck — pick an ink to grow your chains', 640, 214, { size: 18, align: 'center' });
  room.cards.forEach((id, i) => {
    const x = 400 + i * 240;
    const info = cardInfo({ id, upgraded: false });
    drawCard(ctx, info, x, 410, { scale: 1.3, hover: ui.hoverChoice === i, hotkey: String(i + 1) });
    const def = CARD_DEFS[id];
    text(ctx, def.rarity.toUpperCase(), x, 258, { size: 14, weight: 'bold', align: 'center', color: def.rarity === 'rare' ? '#b8952a' : def.rarity === 'uncommon' ? '#2f78b7' : '#6a5a4a' });
    regions.push({ x: x - 98, y: 270, w: 196, h: 280, action: { type: 'takeCard', id } });
    const same = run.deck.filter((c) => CARD_DEFS[c.id].ink === def.ink).length;
    const fit = def.ink === 'plain' ? 'Wax: keeps any chain going' : `chains with your ${same} ${INKS[def.ink].name} cards`;
    text(ctx, fit, x, 586, { size: 15, weight: 'bold', align: 'center', color: INKS[def.ink].dark });
  });
  // what your deck holds, by ink
  const counts = { ember: 0, tide: 0, moss: 0, plain: 0 };
  run.deck.forEach((c) => counts[CARD_DEFS[c.id].ink]++);
  let x = 330;
  text(ctx, 'YOUR DECK:', x - 10, 630, { size: 16, weight: 'bold', align: 'right' });
  for (const [ink, n] of Object.entries(counts)) {
    icon(ctx, INKS[ink].glyph, x + 12, 624, 22, INKS[ink].color);
    text(ctx, `${INKS[ink].name} ${n}`, x + 28, 630, { size: 16, weight: 'bold', color: INKS[ink].dark });
    x += 120;
  }
  button(ctx, regions, 540, 656, 200, 50, 'SKIP  [S]', { type: 'takeCard', id: null }, { fill: '#5a4a3a', size: 18 });
  drawCountBand(ctx, run.seed);
  return regions;
}

export function drawRest(ctx, run, room, ui) {
  const regions = [];
  drawTopBar(ctx, run);
  panel(ctx, 240, 110, 800, 600);
  glow(ctx, 640, 300, 160, '#ffb347', 0.6);
  icon(ctx, 'rest', 640, 290, 110, '#5a3a1e');
  text(ctx, 'A WAYSIDE SHRINE', 640, 170, { size: 34, weight: 'bold', align: 'center' });
  text(ctx, 'The lantern burns steady here. Rest, or temper a card in the flame.', 640, 206, { size: 18, align: 'center' });
  const healAmt = Math.round(run.maxHp * 0.3);
  button(ctx, regions, 330, 400, 280, 70, `REST: heal ${healAmt}  [1]`, { type: 'rest', choice: 'heal' });
  button(ctx, regions, 670, 400, 280, 70, 'TEMPER: upgrade  [2]', { type: 'rest', choice: 'pickUpgrade' }, { fill: '#2f78b7' });
  text(ctx, `HP ${run.hp} / ${run.maxHp}`, 640, 520, { size: 22, weight: 'bold', align: 'center', color: '#8a2a0a' });
  drawCountBand(ctx, run.seed);
  return regions;
}

export function drawShop(ctx, run, room, ui) {
  const regions = [];
  drawTopBar(ctx, run);
  panel(ctx, 120, 84, 1040, 660);
  text(ctx, 'THE PEDDLER OF WICKS', 640, 132, { size: 32, weight: 'bold', align: 'center' });
  text(ctx, `"Everything burns eventually, pilgrim. Buy while it's bright." · You have ${run.gold} gold`, 640, 164, { size: 17, align: 'center' });
  room.stock.cards.forEach((item, i) => {
    const x = 250 + i * 195;
    const info = cardInfo({ id: item.id, upgraded: false });
    if (!item.sold) {
      drawCard(ctx, info, x, 340, { scale: 1.05, playable: run.gold >= item.price, hover: ui.hoverChoice === i, hotkey: String(i + 1) });
      icon(ctx, 'coin', x - 26, 498, 20, '#e7b54a');
      text(ctx, String(item.price), x - 10, 505, { size: 20, weight: 'bold', color: run.gold >= item.price ? '#2a1608' : '#a03020' });
      regions.push({ x: x - 80, y: 228, w: 160, h: 226, action: { type: 'buy', index: i } });
    } else {
      text(ctx, 'SOLD', x, 350, { size: 28, weight: 'bold', align: 'center', color: '#8a7458' });
    }
  });
  const st = room.stock;
  button(ctx, regions, 320, 540, 300, 60, st.removed ? 'REMOVED' : `REMOVE A CARD · ${st.removePrice}g [R]`, { type: 'pickRemove' }, { disabled: st.removed || run.gold < st.removePrice, fill: '#5a3a5a', size: 18 });
  button(ctx, regions, 660, 540, 300, 60, 'LEAVE  [Esc]', { type: 'leave' }, { fill: '#5a4a3a' });
  drawCountBand(ctx, run.seed);
  return regions;
}

export function drawEvent(ctx, run, room) {
  const regions = [];
  drawTopBar(ctx, run);
  panel(ctx, 220, 100, 840, 620);
  const w = room.whisper;
  glow(ctx, 640, 250, 120, '#c8a0ff', 0.5);
  icon(ctx, 'question', 640, 250, 90, '#5a5a8a');
  text(ctx, w.title.toUpperCase(), 640, 160, { size: 32, weight: 'bold', align: 'center' });
  wrap(ctx, w.text, 640, 340, 700, 26, { size: 20, align: 'center' });
  if (!room.done) {
    w.choices.forEach((ch, i) => button(ctx, regions, 300, 430 + i * 80, 680, 62, `${i + 1}. ${ch.label}`, { type: 'whisper', index: i }, { fill: ['#8a3b22', '#2f78b7', '#4f8f3a'][i % 3], size: 19 }));
  } else {
    text(ctx, room.done, 640, 470, { size: 22, weight: 'bold', align: 'center', color: '#8a2a0a' });
    button(ctx, regions, 520, 540, 240, 60, 'WALK ON  [Enter]', { type: 'leave' });
  }
  drawCountBand(ctx, run.seed);
  return regions;
}

export function drawTreasure(ctx, run, room) {
  const regions = [];
  drawTopBar(ctx, run);
  panel(ctx, 300, 140, 680, 520);
  glow(ctx, 640, 330, 180, '#ffd36a', 0.8);
  icon(ctx, 'chest', 640, 330, 140, '#8a5a2a');
  text(ctx, 'A RELIQUARY', 640, 200, { size: 34, weight: 'bold', align: 'center' });
  if (room.relic) {
    text(ctx, room.relic.name, 640, 470, { size: 28, weight: 'bold', align: 'center', color: '#8a2a0a' });
    text(ctx, room.relic.text, 640, 506, { size: 20, align: 'center' });
  } else text(ctx, 'It is empty.', 640, 480, { size: 22, align: 'center' });
  button(ctx, regions, 520, 560, 240, 60, 'WALK ON  [Enter]', { type: 'leave' });
  drawCountBand(ctx, run.seed);
  return regions;
}

/** Deck viewer, also used to pick a card to upgrade (shrine) or remove (peddler). */
export function drawDeckPicker(ctx, run, cards, title, ui, mode) {
  const regions = [];
  ctx.fillStyle = 'rgba(14,8,6,0.88)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, title, 640, 60, { size: 30, weight: 'bold', align: 'center', color: '#fff1d6', stroke: '#140c08', strokeWidth: 5 });
  const cols = 8;
  cards.slice(0, 24).forEach((card, i) => {
    const x = 120 + (i % cols) * 148;
    const y = 200 + Math.floor(i / cols) * 200;
    const info = cardInfo(mode === 'upgrade' && ui.hoverDeck === i ? { ...card, upgraded: true } : card);
    drawCard(ctx, info, x, y, { scale: 0.86, hover: ui.hoverDeck === i });
    if (mode) regions.push({ x: x - 64, y: y - 92, w: 128, h: 184, action: { type: 'deckPick', uid: card.uid } });
    regions.push({ x: x - 64, y: y - 92, w: 128, h: 184, action: { type: 'hoverDeck', index: i }, hoverOnly: true });
  });
  text(ctx, mode ? 'Click a card · Esc to go back' : 'Esc or D to close', 640, 780, { size: 18, align: 'center', color: '#ffe6a8' });
  return regions;
}

export function drawEnd(ctx, run, t) {
  const regions = [];
  const won = run.result === 'victory';
  glow(ctx, 640, 300, 420, won ? '#ffe08a' : '#8a3a5a', 0.6);
  const abbot = { species: SPECIES.find((s) => s.id === 'unlit_abbot'), temper: TEMPERS[0], anim: { shake: 0, flash: 0, lunge: 0, dead: won ? 0.55 : 0 } };
  drawCreature(ctx, abbot, 900, 500, 0.95, t);
  drawPilgrim(ctx, 420, 500, 1.15, t, won ? 1 : 0.05, 0);
  drawRouteStrip(ctx, run, 640, 222);
  text(ctx, won ? 'THE CHAPEL IS LIT' : 'THE LANTERN GUTTERS OUT', 640, 92, { size: 56, weight: 'bold', align: 'center', color: '#fff1d6', stroke: '#2a0a00', strokeWidth: 9 });
  const floor = run.at ? run.map.byId[run.at].floor + 1 : 1;
  text(ctx, won ? `RUN COMPLETE · the Unlit Abbot falls on floor ${floor} of ${FLOORS}` : `RUN OVER · fell on floor ${floor} of ${FLOORS}`, 640, 134, { size: 24, weight: 'bold', align: 'center', color: '#ffe0a0', stroke: '#2a0a00', strokeWidth: 5 });
  panel(ctx, 140, 520, 1000, 200);
  const s = run.stats;
  const cells = [
    ['ROOMS', s.rooms],
    ['FOES SLAIN', s.foesSlain],
    ['DAMAGE', s.damage],
    ['LONGEST CHAIN', s.longestChain],
    ['CARDS PLAYED', s.cardsPlayed],
    ['GOLD EARNED', s.goldEarned],
  ];
  cells.forEach(([k, v], i) => {
    const x = 225 + i * 166;
    text(ctx, String(v), x, 590, { size: 40, weight: 'bold', align: 'center', color: '#8a2a0a' });
    text(ctx, k, x, 620, { size: 14, weight: 'bold', align: 'center' });
  });
  text(ctx, `Deck of ${run.deck.length}: ${summarizeDeck(run)}`, 640, 662, { size: 16, align: 'center' });
  text(ctx, `Relics: ${run.relics.map((r) => r.name).join(', ')}`, 640, 690, { size: 16, align: 'center' });
  button(ctx, regions, 530, 420, 220, 62, 'NEW RUN  [Enter]', { type: 'restart' });
  drawCountBand(ctx, run.seed);
  return regions;
}

/** The rooms this run walked, in order, ending at the chapel (or where the lantern went out). */
function drawRouteStrip(ctx, run, cx, y) {
  const rooms = run.visited.map((id) => run.map.byId[id]);
  const step = Math.min(56, 1100 / Math.max(1, rooms.length));
  let x = cx - ((rooms.length - 1) * step) / 2;
  text(ctx, `THE ROAD WALKED · ${rooms.length} ROOMS`, cx, y - 30, { size: 16, weight: 'bold', align: 'center', color: '#ffe0a0', stroke: '#2a0a00', strokeWidth: 4 });
  rooms.forEach((n, i) => {
    if (i > 0) {
      ctx.beginPath();
      ctx.moveTo(x - step + 18, y);
      ctx.lineTo(x - 18, y);
      ctx.strokeStyle = '#e7b54a';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x, y, n.type === 'boss' ? 22 : 17, 0, Math.PI * 2);
    ctx.fillStyle = n.type === 'boss' ? '#2b1f33' : '#f1e4c6';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#140c08';
    ctx.stroke();
    icon(ctx, ROOM_ICON[n.type], x, y, n.type === 'boss' ? 28 : 20, n.type === 'boss' ? '#c86aff' : ROOM_TYPES[n.type].color);
    text(ctx, String(n.floor + 1), x, y + 36, { size: 12, weight: 'bold', align: 'center', color: '#ffe0a0', stroke: '#2a0a00', strokeWidth: 3 });
    x += step;
  });
}

function summarizeDeck(run) {
  const counts = { ember: 0, tide: 0, moss: 0, plain: 0 };
  let up = 0;
  run.deck.forEach((c) => {
    counts[CARD_DEFS[c.id].ink]++;
    if (c.upgraded) up++;
  });
  return `${counts.ember} Ember · ${counts.tide} Tide · ${counts.moss} Moss · ${counts.plain} Wax · ${up} upgraded`;
}

function wrap(ctx, str, x, y, maxW, lh, opts) {
  ctx.save();
  ctx.font = `${opts.size}px Georgia`;
  const words = str.split(' ');
  let line = '';
  const lines = [];
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  lines.push(line);
  ctx.restore();
  lines.forEach((l, i) => text(ctx, l, x, y - ((lines.length - 1) * lh) / 2 + i * lh, { ...opts, font: `${opts.size}px Georgia` }));
}

export { CARD_VERSION_COUNT, FOE_COUNT, PALETTE };
