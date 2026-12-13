// Screenshot scenes (?shot=combat|map|reward|victory&seed=N): each walks a seeded run to a moment
// with the real rules, then freezes one frame. Used to take the entry's screenshots.

import { choices, newRun, enterRoom } from './core/run.js';
import { WHISPERS } from './data/whispers.js';
import { makeCard } from './data/cards.js';
import { RELICS } from './data/relics.js';
import { playCard } from './core/combat.js';
import { createFx } from './ui/fx.js';
import { spawnFoe, speciesById } from './data/enemies.js';
import { startCombat } from './core/combat.js';

/** Walks `steps` rooms up the map along the leftmost-but-one path, filling the run's history. */
function walk(run, steps) {
  for (let i = 0; i < steps; i++) {
    const opts = choices(run).sort((a, b) => a.lane - b.lane);
    const pick = opts[Math.min(1, opts.length - 1)];
    run.at = pick.id;
    run.visited.push(pick.id);
  }
}

function shopStockFor(run) {
  return { cards: ['sunsplitter', 'still_water', 'moss_pact', 'prism_wick', 'ashfall'].map((id, i) => ({ id, price: [140, 50, 140, 75, 50][i], sold: i === 3 })), removePrice: 60, removed: false };
}

function midRunDeck(run) {
  const extra = ['flare_lash', 'backdraft', 'wildfire', 'kindle', 'undertow', 'pearl_shield', 'spore_burst', 'prism_wick', 'coal_heart', 'riptide'];
  extra.forEach((id) => run.deck.push(makeCard(id)));
  run.deck.forEach((c, i) => {
    if (i % 4 === 1) c.upgraded = true;
  });
  run.relics.push(RELICS[3], RELICS[1], RELICS[7]);
  Object.assign(run.stats, { rooms: 8, foesSlain: 14, damage: 1286, longestChain: 5, cardsPlayed: 131, goldEarned: 212, elites: 1 });
  run.gold = 142;
  run.hp = 51;
}

export function buildShot(game, kind) {
  const run = newRun(game.seed);
  game.run = run;
  game.scene = 'run';
  game.t = 1.35;
  game.fx = createFx();
  if (kind === 'title') {
    game.scene = 'title';
    return;
  }
  midRunDeck(run);
  if (kind === 'map') {
    walk(run, 8);
    run.room = { type: 'map' };
    return;
  }
  if (kind === 'reward') {
    walk(run, 6);
    run.room = { type: 'reward', node: run.map.byId[run.at], gold: 38, cards: ['pyre_leap', 'tidal_memory', 'fungal_bloom'], relic: RELICS[4] };
    game.ui.hoverChoice = 0;
    return;
  }
  if (kind === 'shop' || kind === 'event' || kind === 'deck') {
    walk(run, 5);
    if (kind === 'shop') enterRoom(run, run.at), (run.room = { type: 'shop', node: run.map.byId[run.at], stock: shopStockFor(run) });
    if (kind === 'event') run.room = { type: 'event', node: run.map.byId[run.at], whisper: WHISPERS[1], done: null };
    if (kind === 'deck') {
      run.room = { type: 'map' };
      game.ui.overlay = { kind: 'deck' };
    }
    return;
  }
  if (kind === 'victory') {
    walk(run, 14);
    const boss = run.map.nodes.find((n) => n.type === 'boss');
    run.at = boss.id;
    run.visited.push(boss.id);
    Object.assign(run.stats, { rooms: 15, foesSlain: 31, damage: 2431, longestChain: 7, cardsPlayed: 284, goldEarned: 468, elites: 3 });
    run.hp = 23;
    run.result = 'victory';
    run.room = { type: 'end' };
    return;
  }
  // combat: an elite fight on floor 9, two Ember cards already chained, a third lifted to play
  walk(run, 8);
  const node = run.map.byId[run.at];
  const foes = [
    spawnFoe(speciesById('cinder_snail'), 1, run.rng),
    spawnFoe(speciesById('tallow_stag'), 1, run.rng),
    spawnFoe(speciesById('bell_crow'), 1, run.rng),
  ];
  run.combat = startCombat(run, foes, 'elite');
  run.room = { type: 'combat', node };
  const c = run.combat;
  c.foes[2].intent = { kind: 'atk', dmg: 3, hits: 3 };
  c.foes[0].intent = { kind: 'hex', burn: 3 };
  c.foes[1].intent = { kind: 'atk', dmg: 14 };
  c.foes[1].status.burn = 3;
  c.foes[0].status.rot = 2;
  c.player.status.kindle = 1;
  // a hand built for the chain
  c.hand = ['flare_lash', 'cinder_jab', 'backdraft', 'wildfire', 'tidewall', 'pearl_shield', 'prism_wick'].map((id, i) => makeCard(id, i === 2));
  c.player.energy = 4;
  playCard(c, 0, 1); // Flare Lash -> link 1
  playCard(c, 0, 1); // Cinder Jab -> link 2
  c.fx.length = 0;
  c.player.block = 7;
  game.ui.selected = 0; // Backdraft+ lifted: link 3
  game.ui.target = 1;
  game.ui.needsTarget = true;
  game.fx.floats.push({ x: 880, y: 370, vy: 0, text: '-15', color: '#fff1d6', size: 54, life: 1, delay: 0, outline: '#5a0a00' });
  game.fx.floats.push({ x: 950, y: 330, vy: 0, text: 'Burn 2', color: '#ff7a2a', size: 24, life: 1, delay: 0, outline: '#1a0a00' });
  for (let i = 0; i < 16; i++) game.fx.sparks.push({ x: 870 + Math.cos(i) * 70, y: 360 + Math.sin(i * 1.7) * 60, vx: 0, vy: 0, life: 0.8, color: '#ffb347', delay: 0 });
}
