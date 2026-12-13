// A whole run: the pilgrim's health, gold, deck and relics, the road map and where on it they stand,
// and what each kind of room does when entered or left.

import { createRng } from './rng.js';
import { generateMap, reachable, FLOORS } from './mapgen.js';
import { makeCard, rewardPool, STARTER_DECK, CARD_DEFS } from '../data/cards.js';
import { encounterFor } from '../data/enemies.js';
import { RELICS } from '../data/relics.js';
import { WHISPERS } from '../data/whispers.js';
import { startCombat } from './combat.js';

export function newRun(seed) {
  const rng = createRng(seed);
  const run = {
    seed,
    rng,
    hp: 80,
    maxHp: 80,
    gold: 99,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [RELICS[0]],
    map: generateMap(rng),
    at: null,
    visited: [],
    room: null,
    combat: null,
    stats: { rooms: 0, foesSlain: 0, damage: 0, longestChain: 0, cardsPlayed: 0, goldEarned: 0, elites: 0 },
    result: null,
  };
  return run;
}

export function currentFloor(run) {
  return run.at ? run.map.byId[run.at].floor + 1 : 0;
}

export function choices(run) {
  return reachable(run.map, run.at);
}

export function enterRoom(run, nodeId) {
  const node = run.map.byId[nodeId];
  run.at = nodeId;
  run.visited.push(nodeId);
  run.stats.rooms++;
  const floor = node.floor;
  switch (node.type) {
    case 'fight':
    case 'elite':
    case 'boss': {
      const foes = encounterFor(node.type, floor, run.rng);
      run.combat = startCombat(run, foes, node.type);
      run.room = { type: 'combat', node };
      break;
    }
    case 'rest':
      run.room = { type: 'rest', node };
      break;
    case 'shop':
      run.room = { type: 'shop', node, stock: shopStock(run) };
      break;
    case 'treasure':
      run.room = { type: 'treasure', node, relic: grantRelic(run) };
      break;
    default:
      run.room = { type: 'event', node, whisper: run.rng.pick(WHISPERS), done: null };
  }
  return run.room;
}

/** Called once a combat's outcome is known: carries health back and opens the reward. */
export function finishCombat(run) {
  const c = run.combat;
  run.hp = Math.max(0, c.player.hp);
  run.stats.damage += c.stats.damage;
  run.stats.cardsPlayed += c.stats.cardsPlayed;
  run.stats.longestChain = Math.max(run.stats.longestChain, c.stats.longestChain);
  run.stats.foesSlain += c.foes.filter((f) => f.hp <= 0).length;
  if (c.outcome === 'lose') {
    run.result = 'defeat';
    run.room = { type: 'end' };
    return;
  }
  if (c.roomType === 'boss') {
    run.result = 'victory';
    run.room = { type: 'end' };
    return;
  }
  if (c.roomType === 'elite') run.stats.elites++;
  const hookSum = (h) => run.relics.filter((r) => r.hook === h).reduce((s, r) => s + r.v, 0);
  run.hp = Math.min(run.maxHp, run.hp + hookSum('healAfter'));
  const gold = (c.roomType === 'elite' ? 35 : 15) + run.rng.int(0, 10) + hookSum('goldAfter');
  run.gold += gold;
  run.stats.goldEarned += gold;
  run.room = {
    type: 'reward',
    node: run.room.node,
    gold,
    cards: rewardPool(run.rng, 3, c.roomType === 'elite' ? 0.15 : 0),
    relic: c.roomType === 'elite' ? grantRelic(run) : null,
  };
  run.combat = null;
}

export function takeRewardCard(run, id) {
  if (id) run.deck.push(makeCard(id));
  run.room = { type: 'map' };
}

export function rest(run, choice, cardUid) {
  if (choice === 'heal') run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
  if (choice === 'upgrade') {
    const card = run.deck.find((c) => c.uid === cardUid) || run.deck.find((c) => !c.upgraded);
    if (card) card.upgraded = true;
  }
  run.room = { type: 'map' };
}

function shopStock(run) {
  return {
    cards: rewardPool(run.rng, 5, 0.1).map((id) => ({ id, price: CARD_DEFS[id].rarity === 'rare' ? 140 : CARD_DEFS[id].rarity === 'uncommon' ? 75 : 50, sold: false })),
    removePrice: 60,
    removed: false,
  };
}

export function buyCard(run, index) {
  const item = run.room.stock.cards[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.deck.push(makeCard(item.id));
  return true;
}

export function removeCard(run, uid) {
  const stock = run.room.stock;
  if (stock.removed || run.gold < stock.removePrice || run.deck.length <= 5) return false;
  const i = run.deck.findIndex((c) => c.uid === uid);
  if (i < 0) return false;
  run.gold -= stock.removePrice;
  run.deck.splice(i, 1);
  stock.removed = true;
  return true;
}

export function grantRelic(run) {
  const left = RELICS.filter((r) => !run.relics.includes(r));
  if (!left.length) return null;
  const relic = run.rng.pick(left);
  run.relics.push(relic);
  if (relic.hook === 'maxHp') {
    run.maxHp += relic.v;
    run.hp += relic.v;
  }
  return relic;
}

export function chooseWhisper(run, index) {
  const room = run.room;
  const choice = room.whisper.choices[index];
  if (!choice || room.done) return;
  const e = choice.effect;
  const notes = [];
  if (e.gold) {
    if (run.gold + e.gold < 0) return;
    run.gold += e.gold;
    notes.push(`${e.gold > 0 ? '+' : ''}${e.gold} gold`);
  }
  if (e.hp) {
    run.hp = Math.max(1, Math.min(run.maxHp, run.hp + e.hp));
    notes.push(`${e.hp > 0 ? '+' : ''}${e.hp} HP`);
  }
  if (e.addCard) {
    run.deck.push(makeCard(e.addCard));
    notes.push(`${CARD_DEFS[e.addCard].name} joins your deck`);
  }
  if (e.removeId) {
    const i = run.deck.findIndex((c) => c.id === e.removeId);
    if (i >= 0) run.deck.splice(i, 1);
    notes.push('a card is forgotten');
  }
  if (e.upgradeRandom) {
    const pool = run.rng.shuffle(run.deck.filter((c) => !c.upgraded));
    pool.slice(0, e.upgradeRandom).forEach((c) => (c.upgraded = true));
    notes.push(`${Math.min(e.upgradeRandom, pool.length)} card(s) upgraded`);
  }
  if (e.relic) {
    const r = grantRelic(run);
    if (r) notes.push(`relic: ${r.name}`);
  }
  room.done = notes.join(' · ') || 'nothing happens';
}

export function leaveRoom(run) {
  run.room = { type: 'map' };
}

export { FLOORS };
