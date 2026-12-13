# best-roguelike-deckbuilder-game-20261212-1600

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yashlive2002-sudo/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yashlive2002-sudo/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Ashen Lantern Road** is a roguelike deckbuilder of three inks. You carry a lantern up a 15-floor mountain road to put out the Unlit Abbot, and you fight with a deck of Ember, Tide and Moss cards.

- **The idea in one line:** play cards of the same ink in a row to build **Resonance**. Each link adds +3 damage and +2 block to the next card. The chain shows at the top of the fight, and each card in hand shows `LINK 3 · +6 DMG` before you play it.
- **What you decide with:** every foe shows its next move with the number it will hit for (`14`, `3x3`, `Burn 3`, `Attack + 10 Block`). Each card shows its cost, ink and exact numbers, and the energy flame shows what you can still pay for.
- **How far along you are:** the top bar shows `FLOOR 8 of 15`, the next rooms on the road and `BOSS in 7 rooms`. The map is a branching road of fights, elites, shrines, peddlers, whispers and a reliquary, and it ends at the boss chapel.
- **What it holds:** 98 cards (49 designs, each with an upgraded `+` form) in 3 inks, 48 foes (16 species in 3 temperings, including 3 elites and 3 bosses), 12 relics, 5 roadside events and a seeded 15-floor map. All of it runs as plain static files with no network request. Sound is made with WebAudio.

## Play

Mouse: click a card, then click a foe. Keys: `1`-`9` pick or play a card, `Tab` switches the target, `E` ends the turn, `D` opens the deck and `Esc` cancels. On the map, click a glowing room or press its number.

## Run it

```sh
node serve.ts            # then open http://localhost:8080 in desktop Chrome
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies game/ + screenshots/, writes dossier.json
node tools/simulate.mjs 300                            # 300 bot runs against the real rules
```

## Layout

- `game/src/core/`: the rules: `combat.js` (energy, resonance, damage, intents), `deck.js` (piles), `mapgen.js` (the road), `run.js` (rooms, rewards, shop, rest) and `rng.js` (seeded).
- `game/src/data/`: `cards.js`, `enemies.js`, `relics.js` and `whispers.js`.
- `game/src/ui/`: one file per screen or part: `combat-view.js`, `map-view.js`, `screens-view.js`, `card-view.js`, `creature-view.js`, `hud-view.js`, `fx.js` and `draw-kit.js`.
- `game/src/audio/sfx.js`, `game/src/input.js`, `game/src/shots.js` (seeded screenshot scenes) and `game/src/main.js`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=7vgp79bp&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
