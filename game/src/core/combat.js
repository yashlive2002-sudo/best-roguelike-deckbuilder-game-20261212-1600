// The rules of a fight: energy, drawing, the resonance chain, damage, statuses and foe intents.
// Everything here is plain state and functions; combat-view draws it and fx shows what `c.fx` reports.

import { cardInfo, RESONANCE_BLOCK_PER_LINK, RESONANCE_DMG_PER_LINK } from '../data/cards.js';
import { drawCards, discardHand, shuffleInto } from './deck.js';

const HAND_LIMIT = 10;

export function startCombat(run, foes, roomType) {
  const has = (hook) => run.relics.filter((r) => r.hook === hook).reduce((s, r) => s + r.v, 0);
  const c = {
    roomType,
    foes,
    player: {
      hp: run.hp,
      maxHp: run.maxHp,
      block: has('startBlock'),
      energy: 0,
      maxEnergy: 3,
      status: { weak: 0, crack: 0, burn: 0, kindle: has('startKindle'), thorns: has('startThorns') },
    },
    draw: shuffleInto([], run.deck.map((card) => ({ ...card })), run.rng),
    hand: [],
    discard: [],
    exhaust: [],
    turn: 0,
    chain: { ink: null, count: 0, wild: false },
    links: [],
    powers: { burnAll: 0, emberBoost: 0, drawPlus: 0, growBlock: 0, rotPlus: 0 },
    relicHooks: { firstWild: has('firstWild'), firstTideDraw: has('firstTideDraw'), chainDmg: has('chainDmg') },
    firstTideUsed: false,
    cardsThisTurn: 0,
    phase: 'player',
    queue: [],
    fx: [],
    stats: { damage: 0, longestChain: 0, cardsPlayed: 0, blockGained: 0 },
    rng: run.rng,
    outcome: null,
  };
  if (has('startCrack')) for (const f of foes) f.status.crack += has('startCrack');
  for (const f of foes) setIntent(c, f);
  startPlayerTurn(c, { energy: has('firstTurnEnergy'), draw: has('firstTurnDraw') });
  return c;
}

export function startPlayerTurn(c, extra = { energy: 0, draw: 0 }) {
  c.turn++;
  c.phase = 'player';
  const p = c.player;
  p.block = c.turn === 1 ? p.block : 0;
  if (c.powers.growBlock) gainBlock(c, p, c.powers.growBlock, 'player');
  if (c.powers.burnAll) for (const f of liveFoes(c)) applyStatus(c, f, 'burn', c.powers.burnAll);
  p.energy = p.maxEnergy + (extra.energy || 0);
  c.chain = { ink: null, count: 0, wild: c.relicHooks.firstWild > 0 };
  c.links = [];
  c.cardsThisTurn = 0;
  c.firstTideUsed = false;
  drawCards(c, 5 + c.powers.drawPlus + (extra.draw || 0), HAND_LIMIT);
}

export function liveFoes(c) {
  return c.foes.filter((f) => f.hp > 0);
}

export function canPlay(c, card) {
  if (c.phase !== 'player' || c.outcome) return false;
  return cardInfo(card).cost <= c.player.energy;
}

export function needsTarget(card) {
  const info = cardInfo(card);
  const fx = info.fx;
  return !fx.aoe && Boolean(fx.dmg || fx.burn || fx.rot || fx.weak || fx.crack || fx.doubleBurn || fx.doubleRot);
}

/** What the chain would read if this card were played now: the count its resonance bonus uses. */
export function previewChain(c, card) {
  const info = cardInfo(card);
  if (info.ink === 'plain') return 0;
  if (c.chain.wild && c.chain.count > 0) return c.chain.count + 1;
  if (c.chain.ink === info.ink) return c.chain.count + 1;
  return 1;
}

export function playCard(c, handIndex, targetIndex) {
  const card = c.hand[handIndex];
  if (!card || !canPlay(c, card)) return false;
  const info = cardInfo(card);
  const fx = info.fx;
  const foes = liveFoes(c);
  let target = c.foes[targetIndex];
  if (!target || target.hp <= 0) target = foes[0];
  if (!target && needsTarget(card)) return false;

  c.player.energy -= info.cost;
  c.hand.splice(handIndex, 1);
  c.cardsThisTurn++;
  c.stats.cardsPlayed++;

  // --- resonance chain ---
  let link = 0;
  if (info.ink !== 'plain') {
    link = previewChain(c, card);
    c.chain.count = link;
    c.chain.ink = info.ink;
    c.chain.wild = false;
    if (fx.chainUp) c.chain.count += fx.chainUp;
    link = c.chain.count;
    c.stats.longestChain = Math.max(c.stats.longestChain, link);
  }
  if (fx.wild) c.chain.wild = true;
  c.links.push({ ink: info.ink, link, name: info.name });
  if (link >= 2) c.fx.push({ type: 'chain', count: link, ink: info.ink });
  const bonusDmg = link >= 2 ? (link - 1) * RESONANCE_DMG_PER_LINK + (link >= 3 ? c.relicHooks.chainDmg : 0) : 0;
  const bonusBlock = link >= 2 ? (link - 1) * RESONANCE_BLOCK_PER_LINK : 0;

  // --- effects ---
  const targets = fx.aoe ? foes : target ? [target] : [];
  if (fx.dmg) {
    let base = fx.dmg + bonusDmg + c.player.status.kindle;
    if (info.ink === 'ember') base += c.powers.emberBoost;
    if (fx.ifChain && fx.ifChain.dmg && link >= fx.ifChain.n) base += fx.ifChain.dmg;
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) for (const t of targets) if (t.hp > 0) attack(c, c.player, t, base, { delay: h * 0.12 });
  }
  if (fx.block) gainBlock(c, c.player, fx.block + bonusBlock + (fx.chainBlock ? fx.chainBlock * Math.max(0, link - 1) : 0), 'player');
  else if (fx.chainBlock) gainBlock(c, c.player, fx.chainBlock * Math.max(0, link - 1), 'player');
  for (const t of targets) {
    if (t.hp <= 0) continue;
    if (fx.burn) applyStatus(c, t, 'burn', fx.burn);
    if (fx.rot) applyStatus(c, t, 'rot', fx.rot + c.powers.rotPlus);
    if (fx.weak) applyStatus(c, t, 'weak', fx.weak);
    if (fx.crack) applyStatus(c, t, 'crack', fx.crack);
    if (fx.doubleBurn) applyStatus(c, t, 'burn', t.status.burn);
    if (fx.doubleRot) applyStatus(c, t, 'rot', t.status.rot);
  }
  if (fx.kindle) applyStatus(c, c.player, 'kindle', fx.kindle);
  if (fx.thorns) applyStatus(c, c.player, 'thorns', fx.thorns);
  if (fx.heal) heal(c, fx.heal);
  if (fx.energy) c.player.energy += fx.energy;
  if (fx.ifChain && fx.ifChain.energy && link >= fx.ifChain.n) c.player.energy += fx.ifChain.energy;
  if (fx.power) {
    c.powers[fx.power.kind] += fx.power.v;
    c.fx.push({ type: 'power', text: info.name });
  }
  let draw = fx.draw || 0;
  if (info.ink === 'tide' && c.relicHooks.firstTideDraw && !c.firstTideUsed) {
    c.firstTideUsed = true;
    draw += 1;
  }
  if (draw) drawCards(c, draw, HAND_LIMIT);

  if (fx.exhaust || info.kind === 'Power') c.exhaust.push(card);
  else c.discard.push(card);
  c.fx.push({ type: 'played', card, ink: info.ink, target: fx.aoe || !needsTarget(card) ? null : c.foes.indexOf(target) });
  checkOutcome(c);
  return true;
}

function attack(c, source, target, base, opts = {}) {
  let dmg = base;
  if (source.status.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (target.status.crack > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const dealt = damage(c, target, dmg, opts);
  if (target.status.thorns > 0 && dealt >= 0 && source.hp > 0) {
    damage(c, source, target.status.thorns, { thorns: true });
  }
  return dealt;
}

/** Block absorbs first; returns the health lost. */
function damage(c, target, amount, opts = {}) {
  const blocked = Math.min(target.block, amount);
  target.block -= blocked;
  const lost = Math.min(target.hp, amount - blocked);
  target.hp -= lost;
  const isPlayer = target === c.player;
  if (!isPlayer) c.stats.damage += lost;
  c.fx.push({ type: 'hit', who: isPlayer ? 'player' : 'foe', index: c.foes.indexOf(target), amount: lost, blocked, kind: opts.kind || (opts.thorns ? 'thorns' : 'hit'), delay: opts.delay || 0 });
  if (!isPlayer && target.hp <= 0) c.fx.push({ type: 'slain', index: c.foes.indexOf(target) });
  return lost;
}

function gainBlock(c, who, amount, side) {
  if (amount <= 0) return;
  who.block += amount;
  if (side === 'player') c.stats.blockGained += amount;
  c.fx.push({ type: 'block', who: side, index: side === 'player' ? -1 : c.foes.indexOf(who), amount });
}

function applyStatus(c, who, key, amount) {
  if (amount <= 0) return;
  who.status[key] = (who.status[key] || 0) + amount;
  c.fx.push({ type: 'status', who: who === c.player ? 'player' : 'foe', index: c.foes.indexOf(who), key, amount });
}

function heal(c, amount) {
  const p = c.player;
  const got = Math.min(amount, p.maxHp - p.hp);
  p.hp += got;
  if (got) c.fx.push({ type: 'heal', who: 'player', amount: got });
}

/** The move a foe will make next, with its numbers as they will land on the player. */
export function setIntent(c, foe) {
  const move = foe.species.moves[foe.moveIndex % foe.species.moves.length];
  const extra = foe.temper.dmg;
  foe.intent = { ...move, dmg: move.dmg ? move.dmg + extra : 0 };
}

export function intentDamage(c, foe) {
  const it = foe.intent;
  if (!it || !it.dmg) return 0;
  let dmg = it.dmg + foe.status.kindle;
  if (foe.status.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (c.player.status.crack > 0) dmg = Math.floor(dmg * 1.5);
  return dmg;
}

export function endPlayerTurn(c) {
  if (c.phase !== 'player' || c.outcome) return;
  c.phase = 'foes';
  const p = c.player;
  if (p.status.burn > 0) {
    damage(c, p, p.status.burn, { kind: 'burn' });
    p.status.burn--;
  }
  if (p.status.weak > 0) p.status.weak--;
  if (p.status.crack > 0) p.status.crack--;
  discardHand(c);
  c.queue = liveFoes(c).map((f) => () => foeAct(c, f));
  c.queue.push(() => {
    if (!c.outcome) startPlayerTurn(c);
  });
  checkOutcome(c);
}

/** Runs the next queued foe step; the main loop calls it on a beat so each foe's move can be seen. */
export function stepFoes(c) {
  const step = c.queue.shift();
  if (step) step();
  checkOutcome(c);
  return c.queue.length > 0;
}

function foeAct(c, f) {
  if (f.hp <= 0 || c.outcome) return;
  f.block = 0;
  if (f.status.rot > 0) {
    damage(c, f, f.status.rot, { kind: 'rot' });
    f.status.rot--;
    if (f.hp <= 0) return;
  }
  const it = f.intent;
  f.anim.lunge = 1;
  if (it.kind === 'atk' || it.kind === 'guard' || it.kind === 'drain' || (it.kind === 'hex' && it.dmg)) {
    const hits = it.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (c.player.hp <= 0) break;
      attack(c, f, c.player, it.dmg + f.status.kindle, { delay: h * 0.12 });
    }
    if (it.kind === 'drain' && it.heal) {
      f.hp = Math.min(f.maxHp, f.hp + it.heal);
      c.fx.push({ type: 'heal', who: 'foe', index: c.foes.indexOf(f), amount: it.heal });
    }
  }
  if (it.block) gainBlock(c, f, it.block, 'foe');
  if (it.kindle) applyStatus(c, f, 'kindle', it.kindle);
  if (it.weak) applyStatus(c, c.player, 'weak', it.weak);
  if (it.crack) applyStatus(c, c.player, 'crack', it.crack);
  if (it.burn) applyStatus(c, c.player, 'burn', it.burn);
  if (f.status.burn > 0 && f.hp > 0) {
    damage(c, f, f.status.burn, { kind: 'burn' });
    f.status.burn--;
  }
  if (f.status.weak > 0) f.status.weak--;
  if (f.status.crack > 0) f.status.crack--;
  f.moveIndex++;
  setIntent(c, f);
}

export function checkOutcome(c) {
  if (c.outcome) return c.outcome;
  if (c.player.hp <= 0) c.outcome = 'lose';
  else if (liveFoes(c).length === 0) c.outcome = 'win';
  if (c.outcome) c.queue = [];
  return c.outcome;
}

export const INTENT_LABEL = {
  atk: 'Attack',
  def: 'Defend',
  buff: 'Empower',
  hex: 'Hex',
  guard: 'Attack + Block',
  drain: 'Drain',
};
