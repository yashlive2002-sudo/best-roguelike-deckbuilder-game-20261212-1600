// Ashen Lantern Road: boot, the frame loop, and the controller that turns clicks and keys into rule
// calls (run.js, combat.js) for whichever room the pilgrim stands in.

import { W, H, paintBackdrop } from './ui/draw-kit.js';
import { createInput, hitTest } from './input.js';
import { createSfx } from './audio/sfx.js';
import { createFx, absorbEvents, updateFx, drawFx } from './ui/fx.js';
import { drawCombat, bodyPoint } from './ui/combat-view.js';
import { drawMap } from './ui/map-view.js';
import { drawTitle, drawReward, drawRest, drawShop, drawEvent, drawTreasure, drawDeckPicker, drawEnd } from './ui/screens-view.js';
import { newRun, enterRoom, finishCombat, takeRewardCard, rest, buyCard, removeCard, chooseWhisper, leaveRoom, choices } from './core/run.js';
import { playCard, endPlayerTurn, stepFoes, needsTarget, canPlay, liveFoes } from './core/combat.js';
import { buildShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const game = {
  seed: Number(params.get('seed')) || Math.floor(Math.random() * 9000) + 1000,
  scene: 'title',
  run: null,
  ui: { hover: null, selected: null, target: 0, needsTarget: false, hoverChoice: null, hoverRoom: null, hoverDeck: null, overlay: null },
  fx: createFx(),
  sfx: createSfx(),
  regions: [],
  foeClock: 0,
  endClock: 0,
  t: 0,
};

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function announce(msg) {
  statusLine.textContent = msg;
}

// ---------------- actions ----------------

function startRun() {
  game.run = newRun(game.seed);
  game.scene = 'run';
  game.run.room = { type: 'map' };
  game.fx = createFx();
  announce('A new road. Choose your first room.');
}

function goRoom(id) {
  const room = enterRoom(game.run, id);
  resetHandUi();
  game.fx = createFx();
  announce(`Entered ${room.type}.`);
}

function resetHandUi() {
  Object.assign(game.ui, { hover: null, selected: null, target: firstLiveTarget(), needsTarget: false, overlay: null });
}

function firstLiveTarget() {
  const c = game.run?.combat;
  if (!c) return 0;
  return Math.max(0, c.foes.findIndex((f) => f.hp > 0));
}

function selectCard(i) {
  const c = game.run.combat;
  const card = c.hand[i];
  if (!card) return;
  if (!canPlay(c, card)) {
    announce('Not enough energy.');
    return;
  }
  if (game.ui.selected === i) {
    tryPlay(i, game.ui.target);
    return;
  }
  game.ui.selected = i;
  game.ui.needsTarget = needsTarget(card) && liveFoes(c).length > 1;
  if (!c.foes[game.ui.target] || c.foes[game.ui.target].hp <= 0) game.ui.target = firstLiveTarget();
  game.sfx.click();
}

function tryPlay(i, target) {
  const c = game.run.combat;
  if (playCard(c, i, target)) {
    game.ui.selected = null;
    game.ui.hover = null;
    if (!c.foes[game.ui.target] || c.foes[game.ui.target].hp <= 0) game.ui.target = firstLiveTarget();
  }
}

function cycleTarget() {
  const c = game.run.combat;
  const n = c.foes.length;
  for (let k = 1; k <= n; k++) {
    const j = (game.ui.target + k) % n;
    if (c.foes[j].hp > 0) {
      game.ui.target = j;
      return;
    }
  }
}

function doAction(a) {
  const run = game.run;
  game.sfx.unlock();
  switch (a.type) {
    case 'start':
      startRun();
      break;
    case 'restart':
      game.seed = Math.floor(Math.random() * 9000) + 1000;
      game.scene = 'title';
      break;
    case 'room':
      goRoom(a.id);
      break;
    case 'card':
      selectCard(a.index);
      break;
    case 'target':
      if (game.ui.selected != null) tryPlay(game.ui.selected, a.index);
      else game.ui.target = a.index;
      break;
    case 'endTurn':
      game.ui.selected = null;
      endPlayerTurn(run.combat);
      game.foeClock = 0.35;
      break;
    case 'viewPile':
      game.ui.overlay = { kind: 'pile', pile: a.pile };
      break;
    case 'takeCard':
      takeRewardCard(run, a.id);
      break;
    case 'rest':
      if (a.choice === 'heal') rest(run, 'heal');
      else game.ui.overlay = { kind: 'upgrade' };
      break;
    case 'buy':
      buyCard(run, a.index);
      break;
    case 'pickRemove':
      game.ui.overlay = { kind: 'remove' };
      break;
    case 'deckPick':
      if (game.ui.overlay?.kind === 'upgrade') rest(run, 'upgrade', a.uid);
      if (game.ui.overlay?.kind === 'remove') removeCard(run, a.uid);
      game.ui.overlay = null;
      break;
    case 'whisper':
      chooseWhisper(run, a.index);
      break;
    case 'leave':
      leaveRoom(run);
      break;
    default:
      break;
  }
}

function onKey(key) {
  game.sfx.unlock();
  const run = game.run;
  const k = key.length === 1 ? key.toLowerCase() : key;
  if (game.scene === 'title') {
    if (k === 'Enter' || k === ' ') startRun();
    if (k === 'n') game.seed = Math.floor(Math.random() * 9000) + 1000;
    return;
  }
  if (game.ui.overlay) {
    if (k === 'Escape' || k === 'd') game.ui.overlay = null;
    return;
  }
  if (k === 'd') {
    game.ui.overlay = { kind: 'deck' };
    return;
  }
  const room = run.room;
  const digit = /^[1-9]$/.test(k) ? Number(k) - 1 : null;
  switch (room.type) {
    case 'map': {
      const opts = choices(run).sort((a, b) => a.lane - b.lane);
      if (digit != null && opts[digit]) goRoom(opts[digit].id);
      break;
    }
    case 'combat': {
      const c = run.combat;
      if (digit != null) selectCard(digit);
      else if (k === 'Tab' || k === 'ArrowRight') cycleTarget();
      else if ((k === 'Enter' || k === ' ') && game.ui.selected != null) tryPlay(game.ui.selected, game.ui.target);
      else if (k === 'Escape') game.ui.selected = null;
      else if (k === 'e' && c.phase === 'player') doAction({ type: 'endTurn' });
      break;
    }
    case 'reward':
      if (digit != null && room.cards[digit]) takeRewardCard(run, room.cards[digit]);
      if (k === 's') takeRewardCard(run, null);
      break;
    case 'rest':
      if (digit === 0) rest(run, 'heal');
      if (digit === 1) game.ui.overlay = { kind: 'upgrade' };
      break;
    case 'shop':
      if (digit != null) buyCard(run, digit);
      if (k === 'r') game.ui.overlay = { kind: 'remove' };
      if (k === 'Escape') leaveRoom(run);
      break;
    case 'event':
      if (digit != null) chooseWhisper(run, digit);
      if (k === 'Enter' && room.done) leaveRoom(run);
      break;
    case 'treasure':
      if (k === 'Enter') leaveRoom(run);
      break;
    case 'end':
      if (k === 'Enter') doAction({ type: 'restart' });
      break;
    default:
      break;
  }
}

createInput(canvas, {
  move(p) {
    if (shot) return;
    const r = hitTest(game.regions, p);
    const a = r?.action;
    game.ui.hover = a?.type === 'card' ? a.index : null;
    game.ui.hoverChoice = a?.type === 'takeCard' || a?.type === 'buy' ? (a.index ?? game.run?.room?.cards?.indexOf(a.id)) : null;
    game.ui.hoverRoom = a?.type === 'room' ? a.id : null;
    game.ui.hoverDeck = a?.type === 'hoverDeck' || a?.type === 'deckPick' ? (a.index ?? hoverDeckIndex(p)) : null;
    canvas.style.cursor = r && !r.hoverOnly ? 'pointer' : 'default';
  },
  click(p) {
    if (shot) return;
    const r = hitTest(game.regions, p, (reg) => !reg.hoverOnly);
    if (r) doAction(r.action);
    else if (game.run?.room?.type === 'combat' && game.ui.selected != null && !game.ui.needsTarget && p.y < 520) tryPlay(game.ui.selected, game.ui.target);
  },
  key: onKey,
});

function hoverDeckIndex(p) {
  const r = hitTest(game.regions, p, (reg) => reg.action.type === 'hoverDeck');
  return r ? r.action.index : null;
}

// ---------------- frame ----------------

function update(dt) {
  game.t += dt;
  const run = game.run;
  const c = run?.combat;
  if (c && run.room.type === 'combat') {
    absorbEvents(game.fx, c.fx, (who, i) => bodyPoint(c, who, i), game.sfx, c.foes);
    if (c.phase === 'foes' && !c.outcome) {
      game.foeClock -= dt;
      if (game.foeClock <= 0) {
        stepFoes(c);
        game.foeClock = 0.7;
      }
    }
    if (c.outcome) {
      game.endClock += dt;
      if (game.endClock > 1.3) {
        game.endClock = 0;
        c.outcome === 'win' ? game.sfx.win() : game.sfx.lose();
        finishCombat(run);
      }
    }
    updateFx(game.fx, dt, c.foes);
  } else updateFx(game.fx, dt, []);
}

function render() {
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#120a08';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  const shake = game.fx.shake;
  if (shake > 0) ctx.translate(Math.sin(game.t * 90) * shake * 8, Math.cos(game.t * 70) * shake * 6);
  game.regions = drawScene();
  drawFx(ctx, game.fx);
  ctx.restore();
}

function drawScene() {
  const run = game.run;
  const t = game.t;
  if (game.scene === 'title') {
    paintBackdrop(ctx, 2, t);
    return drawTitle(ctx, game.seed, t);
  }
  const floor = run.at ? run.map.byId[run.at].floor : 0;
  paintBackdrop(ctx, floor, t);
  const room = run.room;
  let regions = [];
  switch (room.type) {
    case 'map':
      regions = drawMap(ctx, run, game.ui, t);
      break;
    case 'combat':
      regions = drawCombat(ctx, run, run.combat, game.ui, game.fx, t);
      break;
    case 'reward':
      regions = drawReward(ctx, run, room, game.ui);
      break;
    case 'rest':
      regions = drawRest(ctx, run, room, game.ui);
      break;
    case 'shop':
      regions = drawShop(ctx, run, room, game.ui);
      break;
    case 'event':
      regions = drawEvent(ctx, run, room);
      break;
    case 'treasure':
      regions = drawTreasure(ctx, run, room);
      break;
    case 'end':
      regions = drawEnd(ctx, run, t);
      break;
    default:
      break;
  }
  const ov = game.ui.overlay;
  if (ov) {
    if (ov.kind === 'deck') regions = drawDeckPicker(ctx, run, run.deck, `YOUR DECK · ${run.deck.length} CARDS`, game.ui, null);
    if (ov.kind === 'pile') regions = drawDeckPicker(ctx, run, ov.pile === 'draw' ? [...run.combat.draw].sort((a, b) => a.id.localeCompare(b.id)) : run.combat.discard, ov.pile === 'draw' ? 'DRAW PILE (shown sorted)' : 'DISCARD PILE', game.ui, null);
    if (ov.kind === 'upgrade') regions = drawDeckPicker(ctx, run, run.deck.filter((c) => !c.upgraded), 'TEMPER A CARD IN THE SHRINE FLAME', game.ui, 'upgrade');
    if (ov.kind === 'remove') regions = drawDeckPicker(ctx, run, run.deck, 'GIVE A CARD TO THE PEDDLER (60 gold)', game.ui, 'remove');
  }
  return regions;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

if (shot) {
  buildShot(game, shot);
  render();
  document.body.dataset.shotReady = '1';
} else {
  requestAnimationFrame(frame);
}
