// Plays many whole runs with a simple greedy bot against the real rules (no browser), to catch
// errors and to see how hard the road is. usage: node tools/simulate.mjs [runs]

import { newRun, enterRoom, finishCombat, takeRewardCard, rest, chooseWhisper, leaveRoom, choices, buyCard } from '../game/src/core/run.js';
import { playCard, endPlayerTurn, stepFoes, canPlay, liveFoes, previewChain } from '../game/src/core/combat.js';
import { cardInfo } from '../game/src/data/cards.js';

const runs = Number(process.argv[2] || 200);
let wins = 0;
const floors = [];
let longest = 0;
let turnsTotal = 0;
let fights = 0;

function botTurn(c) {
  for (let guard = 0; guard < 30; guard++) {
    const playable = c.hand.map((card, i) => ({ card, i })).filter(({ card }) => canPlay(c, card));
    if (!playable.length || c.outcome) return;
    // prefer cards that extend the chain, then attacks
    playable.sort((a, b) => previewChain(c, b.card) - previewChain(c, a.card) || (cardInfo(b.card).fx.dmg || 0) - (cardInfo(a.card).fx.dmg || 0));
    const target = c.foes.findIndex((f) => f.hp > 0);
    playCard(c, playable[0].i, target);
  }
}

for (let r = 0; r < runs; r++) {
  const run = newRun(1000 + r);
  run.room = { type: 'map' };
  let steps = 0;
  while (!run.result && steps++ < 200) {
    const room = run.room;
    if (room.type === 'map') {
      const opts = choices(run);
      enterRoom(run, opts[r % opts.length].id);
    } else if (room.type === 'combat') {
      const c = run.combat;
      fights++;
      let turns = 0;
      while (!c.outcome && turns++ < 60) {
        botTurn(c);
        c.fx.length = 0;
        if (c.outcome) break;
        endPlayerTurn(c);
        while (stepFoes(c)) {}
        c.fx.length = 0;
      }
      turnsTotal += turns;
      finishCombat(run);
    } else if (room.type === 'reward') {
      takeRewardCard(run, room.cards[0]);
    } else if (room.type === 'rest') {
      rest(run, run.hp < run.maxHp * 0.6 ? 'heal' : 'upgrade');
    } else if (room.type === 'shop') {
      buyCard(run, 0);
      leaveRoom(run);
    } else if (room.type === 'event') {
      chooseWhisper(run, 1);
      if (!room.done) chooseWhisper(run, 0);
      leaveRoom(run);
    } else if (room.type === 'treasure') {
      leaveRoom(run);
    } else break;
  }
  if (run.result === 'victory') wins++;
  floors.push(run.at ? run.map.byId[run.at].floor + 1 : 0);
  longest = Math.max(longest, run.stats.longestChain);
}
floors.sort((a, b) => a - b);
console.log(`runs ${runs} · wins ${wins} (${((wins / runs) * 100).toFixed(1)}%) · median floor reached ${floors[Math.floor(runs / 2)]} · longest chain ${longest} · avg turns/fight ${(turnsTotal / fights).toFixed(1)}`);
void liveFoes;
