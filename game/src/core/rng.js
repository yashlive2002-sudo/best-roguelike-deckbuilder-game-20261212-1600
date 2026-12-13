// Seeded random numbers, so a run (and every screenshot scene) replays the same from its seed.

export function createRng(seed) {
  let s = (seed >>> 0) || 0x9e3779b9;
  const next = () => {
    // mulberry32
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (list) => list[Math.floor(next() * list.length)],
    chance: (p) => next() < p,
    shuffle(list) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    },
    weighted(entries) {
      const total = entries.reduce((sum, e) => sum + e.w, 0);
      let roll = next() * total;
      for (const e of entries) {
        roll -= e.w;
        if (roll <= 0) return e;
      }
      return entries[entries.length - 1];
    },
  };
}
