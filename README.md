# TideLedger — 18 Species, 3 Tides, 1 Market Bell

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/zicodrovic-sketch/tideledger-18-species-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/zicodrovic-sketch/tideledger-18-species-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A complete fishing game for the [make.fun best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).
One harbour day, 06:00 to the 18:00 market bell: pick one of **3 spots**
(Harbour Pier, Mangrove Channel, Breakwater Rocks), choose bait and hook
depth across **4 depth bands**, and hunt **18 species** — from Glass Sardine
to the legendary Old Man Snapper — while the **tide** turns four times and
three market orders wait to be filled.

## How to play

- **Mouse** aims, **hold** mouse/Space to charge the cast, **release** to throw.
- Watch the bobber: small dips are **nibbles**; only the big plunge with **!**
  is a true bite. Strike then — early scares the fish, late loses it.
- **Hold** to reel, **release** when the fish surges, lean **A/D** to follow
  it. Red line tension snaps the line.
- **1/2/3** change spot, **Q** bait, **W/S** or wheel hook depth, **B** opens
  the harbour market: catch log, day worth, sell the creel, buy gear
  (braided line, fast reel, scented bait, iced creel).
- Species answer to spot + depth + bait + tide + hour; rain showers and the
  last-light rush change the odds. Fill the café, night-market and festival
  orders for bonuses before the bell.

## Run it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome — no network, no build step, all art and sound synthesized in code.

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/`
and `screenshots/` to `out/` and writes `out/dossier.json`.

## Layout

- `game/src/config.js` — 18 species, spots, baits, orders, upgrades, tides
- `game/src/game-state.js` — species odds, weights, prices, orders, the bell
- `game/src/main.js` — cast / bite / tension-reel engine and input
- `game/src/render.js` — HUD, catch card, market ledger, day-end summary
- `game/src/world-art.js` — sky, water, three spot backdrops, the fisher
- `game/src/fish-art.js` — procedural portraits for every species
- `game/src/audio.js` — synthesized cast, splash, bite alarm, market bell
- `game/src/shots.js` — deterministic screenshot staging (`?shot=1..4`)
