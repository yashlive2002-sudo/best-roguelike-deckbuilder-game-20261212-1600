// Relics: small lanterns of luck carried for the whole run. Each hooks one moment of combat.

export const RELICS = [
  { id: 'brass_wick', name: 'Brass Wick', text: 'Start each fight with +1 Energy on turn 1.', hook: 'firstTurnEnergy', v: 1 },
  { id: 'salt_charm', name: 'Salt Charm', text: 'Start each fight with 8 Block.', hook: 'startBlock', v: 8 },
  { id: 'cracked_bell', name: 'Cracked Bell', text: 'Start each fight: Crack 1 to ALL foes.', hook: 'startCrack', v: 1 },
  { id: 'ember_seed', name: 'Ember Seed', text: 'Chains of 3+ deal +2 more damage.', hook: 'chainDmg', v: 2 },
  { id: 'river_stone', name: 'River Stone', text: 'Each turn, the first Tide card draws 1.', hook: 'firstTideDraw', v: 1 },
  { id: 'moss_locket', name: 'Moss Locket', text: 'Heal 3 after each fight.', hook: 'healAfter', v: 3 },
  { id: 'pilgrim_map', name: "Pilgrim's Map", text: 'Draw 1 more card on turn 1.', hook: 'firstTurnDraw', v: 1 },
  { id: 'glass_prism', name: 'Glass Prism', text: 'Your first card each turn keeps any chain.', hook: 'firstWild', v: 1 },
  { id: 'kiln_shard', name: 'Kiln Shard', text: 'Start each fight with 1 Kindle.', hook: 'startKindle', v: 1 },
  { id: 'tallow_ring', name: 'Tallow Ring', text: 'Gain 15 gold after each fight.', hook: 'goldAfter', v: 15 },
  { id: 'thorn_rosary', name: 'Thorn Rosary', text: 'Start each fight with 3 Thorns.', hook: 'startThorns', v: 3 },
  { id: 'owl_feather', name: 'Owl Feather', text: 'Max HP +8.', hook: 'maxHp', v: 8 },
];
