# Mira and the Rainy Market — Point and Click Game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/nnt94/point-and-click-game-makefun/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/nnt94/point-and-click-game-makefun/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point and click adventure, painted entirely on canvas, with no
image files and no network requests. Rain over a night market, every lantern
dark — and one girl with a copper coin, a grandma's note, and a kindness to
pass along.

## The story

Mira arrives at the night market as the rain sets in. The lanterns won't
light, the noodle vendor is out of fish, and the old fisherman has missed his
ferry fare. Grandma's note says: *"Buy the silver fish, trade it for
noodles, share them. Kindness lights what rain cannot."*

- **Give the copper coin to the old fisherman** — he trades his silver fish,
  and he remembers you for it.
- **Trade the silver fish at the noodle cart** — one bowl of noodles,
  steaming.
- **Share the noodles with the lantern keeper** — the lantern lights itself,
  the rain eases, and she presses a little paper lantern into your hand.

Wrong uses get story answers, not silence: the vendor wants fish before
noodles, the keeper wants warmth before coin. Click the rain barrel, read the
note (N), and watch the fisherman's lines change once you've helped him.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` on any static
server). Click a hotspot and Mira walks over and answers at once; hovering a
hotspot names it and turns the cursor into a pointer. Click an inventory item
to select it, then click where to use it. Keys 1 and 2 pick inventory slots,
N reads the note, Space advances the dialogue, Esc deselects.

## Structure

One job per file, under `game/src/`:

- `config.js` — tuning, palette, hotspots, items and every dialogue line
- `random.js` — seeded random (the rain, the shots)
- `audio.js` — a tiny WebAudio synth: clicks, chimes, the win arpeggio
- `world.js` — rules and state: walking, inventory, the trade chain, memory
- `input.js` — pointer and keyboard input, hover labels, the answering cursor
- `render.js` — all drawing: the painted market, Mira, dialogue, inventory
- `shots.js` — the four screenshot scenes, played by the real rules
- `main.js` — boot and the fixed-step loop, plus `?shot=` staging

`main.ts` (Node 22, standard library only) hands the game in: it copies
`game/` and `screenshots/` to the output and writes `dossier.json` with the
vendored `vendor/makefun-game.ts`.

## Screenshots

Four real renders of the game's own code, staged by `?shot=` and taken in
headless Chrome at 1280×800:

1. `1-arrival.jpg` — the market, Mira, the hotspots, a dialogue line, two
   objects in the inventory
2. `2-trade.jpg` — the coin given, the silver fish in hand
3. `3-noodles.jpg` — the fish traded for a bowl of noodles
4. `4-lit.jpg` — the lantern lit, the win panel up
