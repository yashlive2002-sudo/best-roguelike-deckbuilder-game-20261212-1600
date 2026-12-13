// The card pool of Ashen Lantern Road: 45 cards in three inks (Ember, Tide, Moss) and plain wax,
// each with an upgraded "+" form, so 90 card versions in all. Card text is written from the
// effect table by describeCard, so the numbers on a card are always the numbers it plays.

export const INKS = {
  ember: { name: 'Ember', color: '#d9572b', light: '#f6b27a', dark: '#7a2410', glyph: 'flame' },
  tide: { name: 'Tide', color: '#2f78b7', light: '#9cc9ec', dark: '#123a5e', glyph: 'wave' },
  moss: { name: 'Moss', color: '#4f8f3a', light: '#b5d98f', dark: '#22431a', glyph: 'leaf' },
  plain: { name: 'Wax', color: '#a08a62', light: '#e8dcc0', dark: '#5a4a30', glyph: 'wick' },
};

// Resonance: each card that follows a card of the same ink adds a link to the chain.
export const RESONANCE_DMG_PER_LINK = 3;
export const RESONANCE_BLOCK_PER_LINK = 2;

// [id, name, ink, cost, kind, rarity, effects, upgraded effects (merged), flavour]
const TABLE = [
  // ---- starters ----
  ['cinder_jab', 'Cinder Jab', 'ember', 1, 'Strike', 'starter', { dmg: 6 }, { dmg: 9 }],
  ['tidewall', 'Tidewall', 'tide', 1, 'Ward', 'starter', { block: 5 }, { block: 8 }],
  ['thornbind', 'Thornbind', 'moss', 1, 'Strike', 'starter', { dmg: 4, rot: 2 }, { dmg: 5, rot: 3 }],
  ['lantern_swing', 'Lantern Swing', 'plain', 2, 'Strike', 'starter', { dmg: 9, aoe: true }, { dmg: 12, aoe: true }],
  ['second_wick', 'Second Wick', 'plain', 0, 'Ward', 'starter', { draw: 1, block: 2 }, { draw: 2, block: 2 }],
  // ---- ember ----
  ['flare_lash', 'Flare Lash', 'ember', 1, 'Strike', 'common', { dmg: 7, burn: 2 }, { dmg: 9, burn: 3 }],
  ['ashfall', 'Ashfall', 'ember', 2, 'Strike', 'common', { dmg: 8, aoe: true }, { dmg: 11, aoe: true }],
  ['wildfire', 'Wildfire', 'ember', 1, 'Strike', 'common', { dmg: 3, hits: 3 }, { dmg: 4, hits: 3 }],
  ['brand', 'Brand', 'ember', 0, 'Strike', 'common', { dmg: 4, crack: 1 }, { dmg: 6, crack: 2 }],
  ['ember_volley', 'Ember Volley', 'ember', 1, 'Strike', 'common', { dmg: 4, burn: 2, aoe: true }, { dmg: 5, burn: 3, aoe: true }],
  ['scorch_mark', 'Scorch Mark', 'ember', 1, 'Rite', 'common', { crack: 2, burn: 3 }, { crack: 3, burn: 4 }],
  ['backdraft', 'Backdraft', 'ember', 1, 'Strike', 'uncommon', { dmg: 7, ifChain: { n: 3, dmg: 8 } }, { dmg: 9, ifChain: { n: 3, dmg: 10 } }],
  ['pyre_leap', 'Pyre Leap', 'ember', 2, 'Strike', 'uncommon', { dmg: 14, chainUp: 1 }, { dmg: 18, chainUp: 1 }],
  ['coal_heart', 'Coal Heart', 'ember', 1, 'Strike', 'uncommon', { dmg: 5, doubleBurn: true }, { dmg: 8, doubleBurn: true }],
  ['bellows', 'Bellows', 'ember', 0, 'Rite', 'uncommon', { energy: 2, exhaust: true }, { energy: 2, draw: 1, exhaust: true }],
  ['kindle', 'Kindle', 'ember', 1, 'Rite', 'uncommon', { kindle: 2 }, { kindle: 3 }],
  ['sunsplitter', 'Sunsplitter', 'ember', 3, 'Strike', 'rare', { dmg: 28 }, { dmg: 36 }],
  ['cinder_crown', 'Cinder Crown', 'ember', 2, 'Power', 'rare', { power: { kind: 'burnAll', v: 3 } }, { power: { kind: 'burnAll', v: 4 } }],
  ['searing_vow', 'Searing Vow', 'ember', 1, 'Power', 'rare', { power: { kind: 'emberBoost', v: 2 } }, { power: { kind: 'emberBoost', v: 3 } }],
  // ---- tide ----
  ['undertow', 'Undertow', 'tide', 1, 'Strike', 'common', { dmg: 5, draw: 1 }, { dmg: 7, draw: 1 }],
  ['still_water', 'Still Water', 'tide', 1, 'Ward', 'common', { block: 7, retain: true }, { block: 10, retain: true }],
  ['riptide', 'Riptide', 'tide', 2, 'Strike', 'common', { dmg: 10, weak: 2 }, { dmg: 13, weak: 3 }],
  ['moonpull', 'Moonpull', 'tide', 0, 'Rite', 'common', { draw: 2, exhaust: true }, { draw: 3, exhaust: true }],
  ['shoal_guard', 'Shoal Guard', 'tide', 2, 'Ward', 'common', { block: 13 }, { block: 17 }],
  ['foam_step', 'Foam Step', 'tide', 0, 'Ward', 'common', { block: 3, draw: 1 }, { block: 5, draw: 1 }],
  ['brine_mirror', 'Brine Mirror', 'tide', 1, 'Ward', 'uncommon', { block: 5, weak: 1, aoe: true }, { block: 7, weak: 2, aoe: true }],
  ['tidal_memory', 'Tidal Memory', 'tide', 1, 'Ward', 'uncommon', { block: 4, draw: 2 }, { block: 6, draw: 2 }],
  ['pearl_shield', 'Pearl Shield', 'tide', 1, 'Ward', 'uncommon', { block: 5, chainBlock: 3 }, { block: 7, chainBlock: 4 }],
  ['wave_crash', 'Wave Crash', 'tide', 2, 'Strike', 'uncommon', { dmg: 7, block: 6, aoe: true }, { dmg: 9, block: 8, aoe: true }],
  ['ebb_and_flow', 'Ebb and Flow', 'tide', 1, 'Ward', 'uncommon', { block: 6, ifChain: { n: 2, energy: 1 } }, { block: 9, ifChain: { n: 2, energy: 1 } }],
  ['drowned_bell', 'Drowned Bell', 'tide', 1, 'Rite', 'rare', { weak: 2, crack: 2, aoe: true, exhaust: true }, { weak: 3, crack: 3, aoe: true, exhaust: true }],
  ['deep_current', 'Deep Current', 'tide', 1, 'Power', 'rare', { power: { kind: 'drawPlus', v: 1 } }, { power: { kind: 'drawPlus', v: 1 }, block: 6 }],
  ['maelstrom', 'Maelstrom', 'tide', 3, 'Strike', 'rare', { dmg: 6, hits: 3, aoe: true }, { dmg: 8, hits: 3, aoe: true }],
  // ---- moss ----
  ['bramble_coil', 'Bramble Coil', 'moss', 1, 'Ward', 'common', { block: 6, thorns: 2 }, { block: 8, thorns: 3 }],
  ['spore_burst', 'Spore Burst', 'moss', 1, 'Rite', 'common', { rot: 3, aoe: true }, { rot: 4, aoe: true }],
  ['rootgrip', 'Rootgrip', 'moss', 1, 'Strike', 'common', { dmg: 6, weak: 1 }, { dmg: 8, weak: 2 }],
  ['lichen_bite', 'Lichen Bite', 'moss', 0, 'Strike', 'common', { dmg: 3, rot: 1 }, { dmg: 4, rot: 2 }],
  ['mend_sap', 'Mend Sap', 'moss', 1, 'Rite', 'common', { heal: 5, exhaust: true }, { heal: 8, exhaust: true }],
  ['creeping_rot', 'Creeping Rot', 'moss', 1, 'Rite', 'common', { rot: 5 }, { rot: 7 }],
  ['seedstorm', 'Seedstorm', 'moss', 1, 'Strike', 'uncommon', { dmg: 2, hits: 4 }, { dmg: 3, hits: 4 }],
  ['fungal_bloom', 'Fungal Bloom', 'moss', 1, 'Rite', 'uncommon', { doubleRot: true }, { doubleRot: true, rot: 2 }],
  ['verdant_surge', 'Verdant Surge', 'moss', 2, 'Strike', 'uncommon', { dmg: 12, heal: 3 }, { dmg: 15, heal: 4 }],
  ['hollow_bark', 'Hollow Bark', 'moss', 2, 'Ward', 'uncommon', { block: 15, thorns: 3 }, { block: 19, thorns: 4 }],
  ['overgrowth', 'Overgrowth', 'moss', 2, 'Power', 'rare', { power: { kind: 'growBlock', v: 4 } }, { power: { kind: 'growBlock', v: 6 } }],
  ['moss_pact', 'Moss Pact', 'moss', 1, 'Power', 'rare', { power: { kind: 'rotPlus', v: 1 } }, { power: { kind: 'rotPlus', v: 2 } }],
  // ---- plain wax ----
  ['prism_wick', 'Prism Wick', 'plain', 0, 'Rite', 'uncommon', { wild: true, draw: 1 }, { wild: true, draw: 2 }],
  ['pilgrims_step', "Pilgrim's Step", 'plain', 1, 'Ward', 'common', { block: 5, draw: 1 }, { block: 7, draw: 1 }],
  ['ward_lantern', 'Ward Lantern', 'plain', 2, 'Ward', 'uncommon', { block: 11, retain: true }, { block: 15, retain: true }],
  ['last_light', 'Last Light', 'plain', 2, 'Strike', 'rare', { dmg: 20, exhaust: true, chainUp: 2 }, { dmg: 26, exhaust: true, chainUp: 2 }],
];

export const CARD_DEFS = {};
for (const [id, name, ink, cost, kind, rarity, fx, up] of TABLE) {
  CARD_DEFS[id] = { id, name, ink, cost, kind, rarity, fx, up: { ...fx, ...up } };
}

export const CARD_IDS = Object.keys(CARD_DEFS);
export const CARD_VERSION_COUNT = CARD_IDS.length * 2;

export const STARTER_DECK = [
  'cinder_jab', 'cinder_jab', 'cinder_jab',
  'tidewall', 'tidewall', 'tidewall',
  'thornbind', 'thornbind',
  'lantern_swing', 'second_wick',
];

let nextUid = 1;
export function makeCard(id, upgraded = false) {
  const def = CARD_DEFS[id];
  if (!def) throw new Error(`unknown card ${id}`);
  return { uid: nextUid++, id, upgraded };
}

export function cardInfo(card) {
  const def = CARD_DEFS[card.id];
  const fx = card.upgraded ? def.up : def.fx;
  return {
    ...def,
    fx,
    name: card.upgraded ? `${def.name}+` : def.name,
    cost: card.upgraded && def.cost >= 2 && def.kind === 'Power' ? def.cost - 1 : def.cost,
  };
}

export function rewardPool(rng, count, rarityBias = 0) {
  const roll = () => {
    const r = rng.next() + rarityBias;
    if (r > 0.93) return 'rare';
    if (r > 0.6) return 'uncommon';
    return 'common';
  };
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const rarity = roll();
    const pool = CARD_IDS.filter((id) => CARD_DEFS[id].rarity === rarity && !picks.includes(id));
    if (pool.length) picks.push(rng.pick(pool));
  }
  return picks;
}

/** The lines printed on a card, built from its effects. */
export function describeCard(info, chainPreview = 0) {
  const fx = info.fx;
  const lines = [];
  const bonusDmg = chainPreview > 1 ? (chainPreview - 1) * RESONANCE_DMG_PER_LINK : 0;
  const bonusBlock = chainPreview > 1 ? (chainPreview - 1) * RESONANCE_BLOCK_PER_LINK : 0;
  if (fx.dmg) {
    const d = fx.dmg + bonusDmg;
    const hits = fx.hits ? ` x${fx.hits}` : '';
    lines.push(`Deal ${d}${hits}${fx.aoe ? ' to ALL' : ''}`);
  }
  if (fx.block) lines.push(`Gain ${fx.block + bonusBlock} Block`);
  if (fx.chainBlock) lines.push(`+${fx.chainBlock} Block per link`);
  if (fx.burn) lines.push(`Burn ${fx.burn}${fx.aoe && !fx.dmg ? ' ALL' : ''}`);
  if (fx.rot) lines.push(`Rot ${fx.rot}${fx.aoe && !fx.dmg ? ' to ALL' : ''}`);
  if (fx.weak) lines.push(`Weak ${fx.weak}${fx.aoe && !fx.dmg && !fx.block ? ' ALL' : fx.aoe ? ' ALL' : ''}`);
  if (fx.crack) lines.push(`Crack ${fx.crack}${fx.aoe && !fx.dmg ? ' ALL' : ''}`);
  if (fx.doubleBurn) lines.push('Double its Burn');
  if (fx.doubleRot) lines.push('Double its Rot');
  if (fx.kindle) lines.push(`+${fx.kindle} Kindle`);
  if (fx.thorns) lines.push(`Thorns ${fx.thorns}`);
  if (fx.heal) lines.push(`Heal ${fx.heal}`);
  if (fx.draw) lines.push(`Draw ${fx.draw}`);
  if (fx.energy) lines.push(`+${fx.energy} Energy`);
  if (fx.wild) lines.push('Next card keeps ANY chain');
  if (fx.chainUp) lines.push(`Chain +${fx.chainUp} extra`);
  if (fx.ifChain) {
    const c = fx.ifChain;
    lines.push(`Chain ${c.n}+: ${c.dmg ? `+${c.dmg} dmg` : `+${c.energy} Energy`}`);
  }
  if (fx.power) lines.push(POWER_TEXT[fx.power.kind](fx.power.v));
  if (fx.retain) lines.push('Retain');
  if (fx.exhaust) lines.push('Exhaust');
  return lines;
}

export const POWER_TEXT = {
  burnAll: (v) => `Each turn: Burn ${v} ALL`,
  emberBoost: (v) => `Ember hits +${v}`,
  drawPlus: (v) => `Draw +${v} each turn`,
  growBlock: (v) => `Each turn: +${v} Block`,
  rotPlus: (v) => `Rot you apply +${v}`,
};
