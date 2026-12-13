// The road map: 15 floors climbing a parchment scroll, the boss chapel at the top, the path walked
// so far inked in gold and the rooms reachable next glowing. Returns clickable rooms.

import { W, H, text, inkRect, icon, glow, PALETTE } from './draw-kit.js';
import { ROOM_TYPES } from '../core/mapgen.js';
import { ROOM_ICON, drawTopBar, drawCountBand } from './hud-view.js';
import { choices } from '../core/run.js';

const TOP = 96;
const BOTTOM = 742;

export function nodePos(map, n) {
  const x0 = 330;
  const x1 = 950;
  const x = x0 + (n.lane / (map.lanes - 1)) * (x1 - x0) + n.jitter[0];
  const y = BOTTOM - (n.floor / (map.floors - 1)) * (BOTTOM - TOP) + n.jitter[1];
  return n.type === 'boss' ? { x: (x0 + x1) / 2, y: TOP } : { x, y };
}

export function drawMap(ctx, run, ui, t) {
  const regions = [];
  const map = run.map;
  // scroll
  ctx.fillStyle = 'rgba(20,12,8,0.55)';
  ctx.fillRect(0, 0, W, H);
  inkRect(ctx, 250, 70, 780, 700, 20, { fill: PALETTE.parchment, stroke: '#5a3a1e', lineWidth: 4, shadow: 'rgba(0,0,0,0.6)', shadowBlur: 24 });
  inkRect(ctx, 262, 82, 756, 676, 14, { stroke: '#c8a870', lineWidth: 2 });

  const visited = new Set(run.visited);
  const reach = new Set(choices(run).map((n) => n.id));
  // paths
  for (const n of map.nodes) {
    const a = nodePos(map, n);
    for (const id of n.next) {
      const m = map.byId[id];
      const b = nodePos(map, m);
      const walked = visited.has(n.id) && visited.has(m.id);
      const open = n.id === run.at && reach.has(m.id);
      ctx.save();
      ctx.setLineDash(walked ? [] : [6, 7]);
      ctx.lineWidth = walked ? 5 : open ? 4 : 2.5;
      ctx.strokeStyle = walked ? '#c98a2b' : open ? '#d9572b' : '#8a7458';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();
    }
  }
  // rooms
  for (const n of map.nodes) {
    const p = nodePos(map, n);
    const type = ROOM_TYPES[n.type];
    const isBoss = n.type === 'boss';
    const r = isBoss ? 40 : 17;
    const canGo = reach.has(n.id);
    const here = n.id === run.at;
    if (canGo) glow(ctx, p.x, p.y, 46, '#ffb347', 0.6 + Math.sin(t * 4) * 0.2);
    if (here) glow(ctx, p.x, p.y, 54, '#ffe08a', 0.9);
    ctx.beginPath();
    ctx.arc(p.x, p.y, r + (canGo && ui.hoverRoom === n.id ? 4 : 0), 0, Math.PI * 2);
    ctx.fillStyle = visited.has(n.id) ? '#c98a2b' : isBoss ? '#2b1f33' : '#f8eed6';
    ctx.fill();
    ctx.lineWidth = canGo || here ? 4 : 2.5;
    ctx.strokeStyle = canGo ? '#d9572b' : '#3a2414';
    ctx.stroke();
    icon(ctx, ROOM_ICON[n.type], p.x, p.y, isBoss ? 48 : 22, isBoss ? '#c86aff' : visited.has(n.id) ? '#fff6e0' : type.color);
    if (canGo) regions.push({ x: p.x - 24, y: p.y - 24, w: 48, h: 48, action: { type: 'room', id: n.id } });
  }
  const boss = map.nodes.find((n) => n.type === 'boss');
  const bp = nodePos(map, boss);
  text(ctx, 'THE UNLIT CHAPEL · BOSS', bp.x + 56, bp.y + 8, { size: 18, weight: 'bold', color: '#4a1a5a' });
  // pilgrim marker
  if (run.at) {
    const p = nodePos(map, map.byId[run.at]);
    text(ctx, 'YOU', p.x, p.y + 38, { size: 14, weight: 'bold', align: 'center', color: '#8a2a0a' });
  }
  // floor numbers
  for (let f = 0; f < map.floors; f++) {
    const y = BOTTOM - (f / (map.floors - 1)) * (BOTTOM - TOP);
    text(ctx, String(f + 1), 282, y + 6, { size: 14, weight: 'bold', align: 'center', color: '#8a6a40' });
  }

  // legend
  inkRect(ctx, 1046, 110, 214, 300, 14, { fill: 'rgba(241,228,198,0.95)', stroke: '#5a3a1e', lineWidth: 3 });
  text(ctx, 'LEGEND', 1153, 138, { size: 18, weight: 'bold', align: 'center' });
  let ly = 168;
  for (const [key, rt] of Object.entries(ROOM_TYPES)) {
    icon(ctx, ROOM_ICON[key], 1074, ly - 6, 22, rt.color);
    text(ctx, rt.name, 1096, ly, { size: 16, weight: 'bold' });
    ly += 34;
  }

  // left panel: the run so far
  inkRect(ctx, 20, 110, 214, 300, 14, { fill: 'rgba(241,228,198,0.95)', stroke: '#5a3a1e', lineWidth: 3 });
  text(ctx, 'THE ROAD SO FAR', 127, 138, { size: 17, weight: 'bold', align: 'center' });
  const s = run.stats;
  const rows = [
    ['Rooms walked', s.rooms],
    ['Foes slain', s.foesSlain],
    ['Elites felled', s.elites],
    ['Damage dealt', s.damage],
    ['Longest chain', s.longestChain],
    ['Cards in deck', run.deck.length],
    ['Relics', run.relics.length],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 36, 172 + i * 32, { size: 15 });
    text(ctx, String(v), 218, 172 + i * 32, { size: 17, weight: 'bold', align: 'right', color: '#8a2a0a' });
  });
  inkRect(ctx, 20, 430, 214, 120, 14, { fill: 'rgba(42,26,16,0.9)', stroke: '#e7b54a', lineWidth: 2 });
  text(ctx, 'CHOOSE YOUR ROAD', 127, 460, { size: 16, weight: 'bold', align: 'center', color: '#ffd36a' });
  text(ctx, 'Click a glowing room', 127, 488, { size: 14, align: 'center', color: '#f1e4c6' });
  text(ctx, reach.size > 1 ? `or press 1-${reach.size} to walk on` : 'or press 1 to walk on', 127, 510, { size: 14, align: 'center', color: '#f1e4c6' });
  text(ctx, 'Paths only climb.', 127, 534, { size: 14, align: 'center', color: '#c8b088' });

  drawTopBar(ctx, run);
  drawCountBand(ctx, run.seed);
  return regions;
}
