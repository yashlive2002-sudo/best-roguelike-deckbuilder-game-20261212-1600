// The road map: 15 floors of rooms on a 7-lane grid, joined by paths that only climb, with the
// Unlit Abbot's chapel alone on the last floor. A run ends there (or when the lantern goes out).

export const FLOORS = 15;
const LANES = 7;
const PATHS = 6;

export const ROOM_TYPES = {
  fight: { name: 'Skirmish', short: 'FIGHT', color: '#8a3b22' },
  elite: { name: 'Elite', short: 'ELITE', color: '#b5361e' },
  rest: { name: 'Shrine', short: 'REST', color: '#c98a2b' },
  shop: { name: 'Peddler', short: 'SHOP', color: '#3d7a5a' },
  event: { name: 'Whisper', short: 'EVENT', color: '#5a5a8a' },
  treasure: { name: 'Reliquary', short: 'RELIC', color: '#b8952a' },
  boss: { name: 'The Unlit Chapel', short: 'BOSS', color: '#2b1f33' },
};

export function generateMap(rng) {
  const nodes = new Map();
  const key = (f, l) => `${f}:${l}`;
  const ensure = (f, l) => {
    if (!nodes.has(key(f, l))) nodes.set(key(f, l), { id: key(f, l), floor: f, lane: l, type: null, next: new Set(), jitter: [rng.next() * 18 - 9, rng.next() * 14 - 7] });
    return nodes.get(key(f, l));
  };
  const starts = [];
  for (let p = 0; p < PATHS; p++) {
    let lane = p < 2 ? [1, 5][p] : rng.int(0, LANES - 1);
    starts.push(lane);
    for (let f = 0; f < FLOORS - 1; f++) {
      const here = ensure(f, lane);
      if (f === FLOORS - 2) {
        here.next.add(key(FLOORS - 1, 3));
        break;
      }
      const step = rng.int(-1, 1);
      const nextLane = Math.max(0, Math.min(LANES - 1, lane + step));
      here.next.add(key(f + 1, nextLane));
      lane = nextLane;
    }
  }
  ensure(FLOORS - 1, 3).type = 'boss';

  for (const n of nodes.values()) {
    if (n.type) continue;
    n.type = roomTypeFor(n.floor, rng);
  }
  // no two rest/shop/elite in a row along any path
  for (const n of nodes.values()) {
    for (const id of n.next) {
      const m = nodes.get(id);
      if (m && m.type !== 'boss' && m.type === n.type && ['rest', 'shop', 'elite'].includes(m.type)) m.type = 'fight';
    }
  }
  const list = [...nodes.values()].map((n) => ({ ...n, next: [...n.next] }));
  return { nodes: list, byId: Object.fromEntries(list.map((n) => [n.id, n])), lanes: LANES, floors: FLOORS };
}

function roomTypeFor(floor, rng) {
  if (floor === 0) return 'fight';
  if (floor === 7) return 'treasure';
  if (floor === FLOORS - 2) return 'rest';
  const table = [
    { t: 'fight', w: 46 },
    { t: 'event', w: 20 },
    { t: 'elite', w: floor >= 4 ? 13 : 0 },
    { t: 'rest', w: floor >= 4 ? 11 : 0 },
    { t: 'shop', w: floor >= 2 ? 9 : 0 },
  ];
  return rng.weighted(table).t;
}

export function startNodes(map) {
  return map.nodes.filter((n) => n.floor === 0);
}

/** Rooms a pilgrim standing on `nodeId` may walk to next (the bottom row before the run's first step). */
export function reachable(map, nodeId) {
  if (!nodeId) return startNodes(map);
  return map.byId[nodeId].next.map((id) => map.byId[id]);
}

/** The rooms of the cheapest-looking route ahead, used by the combat screen's road strip. */
export function roadAhead(map, nodeId, count) {
  const out = [];
  let here = map.byId[nodeId];
  while (here && out.length < count) {
    const next = here.next.map((id) => map.byId[id]);
    if (!next.length) break;
    here = next.find((n) => n.type !== 'elite') || next[0];
    out.push(here);
  }
  return out;
}
