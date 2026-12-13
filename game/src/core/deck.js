// Piles: drawing from the draw pile (reshuffling the discard when it runs dry) and clearing the hand.

import { cardInfo } from '../data/cards.js';

export function shuffleInto(pile, cards, rng) {
  pile.push(...cards);
  return rng.shuffle(pile);
}

export function drawCards(c, count, handLimit) {
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= handLimit) return;
    if (c.draw.length === 0) {
      if (c.discard.length === 0) return;
      shuffleInto(c.draw, c.discard.splice(0), c.rng);
      c.fx.push({ type: 'reshuffle' });
    }
    const card = c.draw.pop();
    c.hand.push(card);
    c.fx.push({ type: 'draw', card });
  }
}

export function discardHand(c) {
  const kept = [];
  for (const card of c.hand) {
    if (cardInfo(card).fx.retain) kept.push(card);
    else c.discard.push(card);
  }
  c.hand = kept;
}
