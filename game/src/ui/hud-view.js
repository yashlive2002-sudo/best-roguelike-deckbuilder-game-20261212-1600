// The top bar every screen shares (floor of 15, the road ahead, health, gold, deck, relics) and
// the bottom band that counts what the game holds.

import { W, H, text, inkRect, icon, PALETTE } from './draw-kit.js';
import { ROOM_TYPES, roadAhead, FLOORS } from '../core/mapgen.js';
import { CARD_VERSION_COUNT } from '../data/cards.js';
import { FOE_COUNT } from '../data/enemies.js';
import { RELICS } from '../data/relics.js';

export const ROOM_ICON = { fight: 'sword', elite: 'horns', rest: 'rest', shop: 'bag', event: 'question', treasure: 'chest', boss: 'skull' };

export function drawTopBar(ctx, run, opts = {}) {
  const grad = ctx.createLinearGradient(0, 0, 0, 62);
  grad.addColorStop(0, '#4a2c1a');
  grad.addColorStop(1, '#2a180e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 62);
  ctx.fillStyle = '#e7b54a';
  ctx.fillRect(0, 62, W, 3);

  const floor = run.at ? run.map.byId[run.at].floor + 1 : 0;
  text(ctx, 'ASHEN LANTERN ROAD', 18, 24, { size: 15, weight: 'bold', color: '#e7b54a' });
  text(ctx, `FLOOR ${Math.max(1, floor)} of ${FLOORS}`, 18, 52, { size: 26, weight: 'bold', color: '#fff1d6', stroke: '#140c08', strokeWidth: 4 });

  // road ahead strip
  if (run.at && opts.road !== false) {
    const ahead = roadAhead(run.map, run.at, 5);
    const bossIn = FLOORS - floor;
    text(ctx, 'ROAD AHEAD', 300, 24, { size: 13, weight: 'bold', color: '#e7b54a' });
    let x = 300;
    const here = run.map.byId[run.at];
    const all = [here, ...ahead];
    all.forEach((n, i) => {
      const t = ROOM_TYPES[n.type];
      inkRect(ctx, x, 30, 30, 26, 6, { fill: i === 0 ? '#ffd36a' : t.color, stroke: '#140c08', lineWidth: 2, seed: i * 9 });
      icon(ctx, ROOM_ICON[n.type], x + 15, 43, 18, i === 0 ? '#2a1608' : '#fff1d6');
      if (i < all.length - 1) text(ctx, '›', x + 38, 50, { size: 22, weight: 'bold', color: '#e7b54a', align: 'center' });
      x += 46;
    });
    text(ctx, bossIn > 0 ? `BOSS in ${bossIn} rooms` : 'THE BOSS', x + 6, 50, { size: 18, weight: 'bold', color: '#ff9a7a', stroke: '#140c08', strokeWidth: 3 });
  }

  // right side: hp, gold, deck, relics
  const hp = opts.hp ?? run.hp;
  const maxHp = opts.maxHp ?? run.maxHp;
  let rx = 760;
  icon(ctx, 'heart', rx + 14, 34, 28, '#e0412a');
  text(ctx, `${hp}/${maxHp}`, rx + 34, 44, { size: 24, weight: 'bold', color: '#fff1d6', stroke: '#140c08', strokeWidth: 4 });
  rx += 130;
  icon(ctx, 'coin', rx + 12, 34, 24, '#e7b54a');
  text(ctx, String(run.gold), rx + 30, 44, { size: 24, weight: 'bold', color: '#ffe08a', stroke: '#140c08', strokeWidth: 4 });
  rx += 86;
  icon(ctx, 'cards', rx + 12, 34, 24, '#f1e4c6', '#a08a62');
  text(ctx, `${run.deck.length}`, rx + 30, 44, { size: 24, weight: 'bold', color: '#fff1d6', stroke: '#140c08', strokeWidth: 4 });
  text(ctx, 'DECK [D]', rx + 30, 58, { size: 10, weight: 'bold', color: '#e7b54a' });
  rx += 70;
  run.relics.slice(0, 6).forEach((r, i) => {
    const x = rx + i * 34;
    ctx.beginPath();
    ctx.arc(x + 14, 32, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#6a4a2a';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#e7b54a';
    ctx.stroke();
    text(ctx, r.name[0], x + 14, 38, { size: 16, weight: 'bold', color: '#ffe08a', align: 'center' });
  });
}

export function drawCountBand(ctx, seed) {
  const y = H - 30;
  ctx.fillStyle = 'rgba(20,12,8,0.92)';
  ctx.fillRect(0, y, W, 30);
  ctx.fillStyle = '#e7b54a';
  ctx.fillRect(0, y, W, 2);
  const parts = [`${CARD_VERSION_COUNT} CARDS IN 3 INKS`, `${FOE_COUNT} FOES`, `${RELICS.length} RELICS`, `${FLOORS}-FLOOR BRANCHING ROAD`, `SEED ${seed}`];
  text(ctx, parts.join('   ·   '), W / 2, y + 21, { size: 16, weight: 'bold', color: '#ffe6a8', align: 'center' });
}

export { PALETTE };
