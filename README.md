[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/CleoGloria/word-game-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/CleoGloria/word-game-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Word Alchemy — forge compound words in the cauldron

**Word Alchemy: pick two word tiles and forge them into a real compound word — but the tiles you use burn.**

A small, complete, original word game for desktop Chrome. No install, no network: serve `game/` with any static server and open `index.html`.

## The twist

You don't guess a hidden word — you **build** words. Each round deals 8 word tiles. Pick two, drop them in the cauldron, and press FORGE:

- They join into a real compound word (SUN + FLOWER = SUNFLOWER)? You forge it: points, the word joins your collection, and **both tiles burn** — every forge is a gamble, because the tiles you spend are gone.
- They join into nothing? The brew fizzles, a spark dies, and your combo breaks. Lose all 3 sparks and the round ends.

Longer and rarer words pay more, and forging in a row builds a combo up to x5. Forge 5 words a round to move on — 3 rounds, then the cauldron cools and the final score lands.

## Content

- **626 curated compound recipes** in `game/src/recipes.js` (SUNFLOWER, FIREFLY, MOONLIGHT, …), in 3 tiers: everyday words in round 1, longer ones in round 2, long prefix words (OVER-, UNDER-) in round 3.
- **No false rejections:** every recipe word was checked against a 370,105-word list, and the dealer never deals a hand holding two tiles that join into a real word outside the book (see `game/src/gaps.js`, 852 such pairs). A forge the cauldron refuses is always a non-word.
- The dealer always deals a hand with at least 2 forgeable pairs and refills it with tiles that keep the game moving.

## Rules & controls (also shown on the title screen, inside the game)

- **Click** a tile to pick it (click again to unpick); **Enter** forges; **H** shows a hint (one forgeable pair glows).
- Keys **1–8** pick tiles directly. Score, round, forges, sparks and combo are always in the top bar.

## Files

- `game/index.html` — the page, layout and styling
- `game/src/main.js` — boot, screenshot scenes, input wiring
- `game/src/world.js` — rounds, score, sparks, combos, the forge rules
- `game/src/dealer.js` — safe hands: winnable, never a false rejection
- `game/src/recipes.js` — the 626-recipe book
- `game/src/gaps.js` — generated gap pairs the dealer avoids (see `work/gen-gaps.mjs`)
- `game/src/render.js` — DOM drawing: HUD, cauldron, rack, collection, screens
- `game/src/input.js` — mouse + keyboard input
- `game/src/shots.js` — the staged screenshot scenes
- `game/src/config.js`, `game/src/random.js` — tuning and the seeded RNG
- `main.ts` — hands `game/` + `screenshots/` to `/output` with `dossier.json`
- `screenshots/` — 4 renders of the game itself: title + rules, mid-round, a forge landing, game over

## Play it

```sh
# any static server, e.g.:
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

Screenshots are staged with `?shot=start|play|forge|end&seed=7` (see `shots.json`).

## License

MIT — see `LICENSE`.
