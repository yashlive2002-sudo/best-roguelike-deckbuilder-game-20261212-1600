// Whisper rooms: short roadside events, each a choice with a cost and a gain.

export const WHISPERS = [
  {
    title: 'The Candle Ferryman',
    text: 'A ferryman of melted wax offers passage across a black stream. "A coin, or a memory."',
    choices: [
      { label: 'Pay 30 gold: upgrade a random card', effect: { gold: -30, upgradeRandom: 1 } },
      { label: 'Give a memory: remove a Cinder Jab', effect: { removeId: 'cinder_jab' } },
      { label: 'Wade across: lose 6 HP', effect: { hp: -6 } },
    ],
  },
  {
    title: 'A Shrine of Three Inks',
    text: 'Three bowls of ink, red, blue and green, steam in the cold. Each smells of a different storm.',
    choices: [
      { label: 'Drink the Ember: gain Flare Lash', effect: { addCard: 'flare_lash' } },
      { label: 'Drink the Tide: gain Still Water', effect: { addCard: 'still_water' } },
      { label: 'Drink the Moss: gain Spore Burst', effect: { addCard: 'spore_burst' } },
    ],
  },
  {
    title: 'The Moth Choir',
    text: 'Hundreds of moths circle your lantern, humming one long note. They want its light.',
    choices: [
      { label: 'Feed them light: lose 8 HP, gain a relic', effect: { hp: -8, relic: 1 } },
      { label: 'Shield the flame: gain 20 gold', effect: { gold: 20 } },
    ],
  },
  {
    title: 'Abandoned Pilgrim Pack',
    text: 'A pack lies on the road, its owner long gone up the mountain.',
    choices: [
      { label: 'Search it: gain 45 gold', effect: { gold: 45 } },
      { label: 'Leave a prayer: heal 12', effect: { hp: 12 } },
    ],
  },
  {
    title: 'The Glassblower',
    text: 'An old woman turns molten glass into prisms by the roadside kiln.',
    choices: [
      { label: 'Trade 50 gold: gain Prism Wick', effect: { gold: -50, addCard: 'prism_wick' } },
      { label: 'Help at the kiln: upgrade 2 random cards, lose 5 HP', effect: { hp: -5, upgradeRandom: 2 } },
    ],
  },
];
