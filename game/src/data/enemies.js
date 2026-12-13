// The foes of the road: 16 species, each met in three temperings (Hollow, Ashen, Gilded) that
// raise its health and bite as the road climbs, so 48 foes. Each species shows its next move as
// an intent before it acts; `moves` is the cycle it follows, `body` the shape creature-view draws.

export const TEMPERS = [
  { key: 'hollow', name: 'Hollow', hp: 1.0, dmg: 0, tint: null },
  { key: 'ashen', name: 'Ashen', hp: 1.2, dmg: 1, tint: '#6b6157' },
  { key: 'gilded', name: 'Gilded', hp: 1.4, dmg: 2, tint: '#c9a23a' },
];

// move kinds: atk {dmg, hits}, def {block}, buff {kindle}, hex {weak|crack|burn}, guard {dmg, block}, drain {dmg, heal}, summon
export const SPECIES = [
  // ---- the lower road ----
  { id: 'wick_moth', name: 'Wick Moth', tier: 'normal', body: 'moth', hp: 22, colors: ['#e9d9a6', '#8a6d3b'],
    moves: [{ kind: 'atk', dmg: 6 }, { kind: 'hex', weak: 1, dmg: 3 }, { kind: 'atk', dmg: 3, hits: 2 }] },
  { id: 'soot_toad', name: 'Soot Toad', tier: 'normal', body: 'toad', hp: 30, colors: ['#5d6b4a', '#2d3324'],
    moves: [{ kind: 'def', block: 7 }, { kind: 'atk', dmg: 9 }, { kind: 'atk', dmg: 5 }] },
  { id: 'cinder_snail', name: 'Cinder Snail', tier: 'normal', body: 'snail', hp: 26, colors: ['#c4693a', '#5a2c18'],
    moves: [{ kind: 'guard', dmg: 5, block: 5 }, { kind: 'hex', burn: 3 }, { kind: 'atk', dmg: 8 }] },
  { id: 'bell_crow', name: 'Bell Crow', tier: 'normal', body: 'crow', hp: 20, colors: ['#3a3a4a', '#1a1a22'],
    moves: [{ kind: 'atk', dmg: 2, hits: 3 }, { kind: 'buff', kindle: 2 }, { kind: 'atk', dmg: 7 }] },
  { id: 'brine_eel', name: 'Brine Eel', tier: 'normal', body: 'eel', hp: 28, colors: ['#3f7f8f', '#1b3d47'],
    moves: [{ kind: 'atk', dmg: 10 }, { kind: 'hex', crack: 2 }, { kind: 'drain', dmg: 6, heal: 4 }] },
  { id: 'lichen_hound', name: 'Lichen Hound', tier: 'normal', body: 'hound', hp: 32, colors: ['#7d8f4f', '#353f1f'],
    moves: [{ kind: 'atk', dmg: 7 }, { kind: 'atk', dmg: 4, hits: 2 }, { kind: 'buff', kindle: 2, block: 4 }] },
  { id: 'ash_wisp', name: 'Ash Wisp', tier: 'normal', body: 'wisp', hp: 18, colors: ['#d8d0c4', '#7a6f63'],
    moves: [{ kind: 'hex', weak: 2 }, { kind: 'atk', dmg: 11 }, { kind: 'def', block: 9 }] },
  { id: 'reed_mantis', name: 'Reed Mantis', tier: 'normal', body: 'mantis', hp: 24, colors: ['#9bb04f', '#4b5a1f'],
    moves: [{ kind: 'atk', dmg: 3, hits: 3 }, { kind: 'def', block: 6 }, { kind: 'atk', dmg: 12 }] },
  { id: 'kiln_beetle', name: 'Kiln Beetle', tier: 'normal', body: 'beetle', hp: 34, colors: ['#8a4a2a', '#3a1c0e'],
    moves: [{ kind: 'def', block: 10 }, { kind: 'guard', dmg: 7, block: 4 }, { kind: 'atk', dmg: 13 }] },
  { id: 'gloam_jelly', name: 'Gloam Jelly', tier: 'normal', body: 'blob', hp: 36, colors: ['#8f7ab8', '#3f2f5f'],
    moves: [{ kind: 'drain', dmg: 5, heal: 5 }, { kind: 'hex', crack: 1, weak: 1 }, { kind: 'atk', dmg: 9 }] },
  // ---- elites ----
  { id: 'chain_warden', name: 'Chain Warden', tier: 'elite', body: 'golem', hp: 62, colors: ['#7c7c84', '#2e2e36'],
    moves: [{ kind: 'guard', dmg: 10, block: 10 }, { kind: 'atk', dmg: 5, hits: 3 }, { kind: 'buff', kindle: 3 }, { kind: 'atk', dmg: 18 }] },
  { id: 'tallow_stag', name: 'Tallow Stag', tier: 'elite', body: 'stag', hp: 58, colors: ['#e8dcc0', '#7a5f3a'],
    moves: [{ kind: 'atk', dmg: 14 }, { kind: 'hex', burn: 4, weak: 1 }, { kind: 'atk', dmg: 6, hits: 3 }, { kind: 'def', block: 14 }] },
  { id: 'mire_matron', name: 'Mire Matron', tier: 'elite', body: 'toad', hp: 70, colors: ['#4f6f4a', '#1f2f1c'],
    moves: [{ kind: 'drain', dmg: 9, heal: 8 }, { kind: 'hex', crack: 2, weak: 2 }, { kind: 'atk', dmg: 16 }] },
  // ---- bosses ----
  { id: 'unlit_abbot', name: 'The Unlit Abbot', tier: 'boss', body: 'abbot', hp: 136, colors: ['#2b2533', '#0f0c14'],
    moves: [{ kind: 'hex', weak: 2, crack: 2 }, { kind: 'atk', dmg: 8, hits: 3 }, { kind: 'guard', dmg: 14, block: 14 }, { kind: 'buff', kindle: 2, block: 10 }, { kind: 'atk', dmg: 24 }] },
  { id: 'kiln_mother', name: 'The Kiln Mother', tier: 'boss', body: 'golem', hp: 165, colors: ['#a0482a', '#3a140a'],
    moves: [{ kind: 'hex', burn: 6 }, { kind: 'atk', dmg: 12, hits: 2 }, { kind: 'def', block: 20 }, { kind: 'atk', dmg: 26 }] },
  { id: 'drowned_choir', name: 'The Drowned Choir', tier: 'boss', body: 'eel', hp: 140, colors: ['#2a5f7a', '#0b2230'],
    moves: [{ kind: 'drain', dmg: 12, heal: 10 }, { kind: 'hex', weak: 3 }, { kind: 'atk', dmg: 6, hits: 4 }, { kind: 'atk', dmg: 24 }] },
];

export const FOE_COUNT = SPECIES.length * TEMPERS.length;

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}

/** A foe ready for combat: species and tempering scaled to the floor it is met on. */
export function spawnFoe(species, temperIndex, rng) {
  const temper = TEMPERS[temperIndex];
  const maxHp = Math.round(species.hp * temper.hp) + rng.int(0, 4);
  return {
    kind: 'foe',
    species,
    temper,
    name: temperIndex === 0 && species.tier === 'boss' ? species.name : species.tier === 'boss' ? species.name : `${temper.name} ${species.name}`,
    hp: maxHp,
    maxHp,
    block: 0,
    status: { burn: 0, rot: 0, weak: 0, crack: 0, kindle: 0, thorns: 0 },
    moveIndex: rng.int(0, species.moves.length - 1),
    intent: null,
    anim: { shake: 0, flash: 0, lunge: 0, dead: 0 },
  };
}

/** Which foes a room holds, by room type and floor. */
export function encounterFor(roomType, floor, rng) {
  const temper = floor >= 10 ? 2 : floor >= 5 ? 1 : 0;
  const normals = SPECIES.filter((s) => s.tier === 'normal');
  if (roomType === 'boss') return [spawnFoe(speciesById('unlit_abbot'), 0, rng)];
  if (roomType === 'elite') {
    const elite = rng.pick(SPECIES.filter((s) => s.tier === 'elite'));
    const team = [spawnFoe(elite, temper, rng)];
    if (floor >= 8) team.push(spawnFoe(rng.pick(normals), Math.max(0, temper - 1), rng));
    return team;
  }
  const count = floor <= 1 ? 1 : floor <= 7 ? rng.int(1, 2) : rng.int(2, 3);
  const team = [];
  for (let i = 0; i < count; i++) team.push(spawnFoe(rng.pick(normals), temper, rng));
  return team;
}
