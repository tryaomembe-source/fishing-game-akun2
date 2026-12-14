# Glasswater Ledger

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/tryaomembe-source/fishing-game-akun2/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/tryaomembe-source/fishing-game-akun2/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

One lantern-lit day on a glass-clear cove where you can **see the fish under
the surface** — and read which species is circling your bobber before it bites.
Earn **900 coins** or land the **Emberfin Monarch** before the 180-second day
ends, and fill the catch ledger that shows what the day was worth.

## How to play

- **Goal:** 900 coins in the ledger, or the boss fish, before dark.
- **Cast:** hold `Space` or mouse to charge, release in the gold zone.
- **Read the water:** 12 species (+1 boss), each with its own body, pattern,
  depth, favourite bait, active hour and fight style. Match **bait (1–4)**,
  **spot (Q/W/E: Reed Shallows, Sunken Wreck, Lantern Deep)** and the hour
  (dawn → noon → dusk → lantern night; clear, breeze or rain) to what you see.
- **Bite:** nibbles telegraph, then `!` — strike then, not before, not late.
- **Fight:** hold to reel, release when it runs, steer with `A`/`D`, and keep
  the tension needle in the green: slack loses the fish, red snaps the line.
- **Ledger & shop:** daily quests, a combo multiplier, catch log with weights
  and payouts, and a tackle shop (`B`, keys `5–8`) with four upgrade tracks
  (rod, reel, lures, lantern) that change the cast, the fight and the night.

Keyboard and mouse, fully offline, no external assets: every scene, fish and
sound (procedural WebAudio — cast whoosh, splash, bite alarm, reel clicks,
catch chimes, wave wash) is drawn/synthesized by the game's own code.

## Run it

Serve `game/` with any static server and open `index.html`, e.g.
`python3 -m http.server --directory game`. Screenshot states are built in:
`index.html?shot=cover|fight|ledger|title`.

## Layout

- `game/index.html` + `game/src/` — the game, split by job:
  `species-and-gear.js` (fish, baits, spots, quests, shop),
  `fishing-game.js` (core loop), `painted-scene.js` (parallax cove, weather),
  `angler-and-fish-art.js` (species-true fish, angler), `hud-and-panels.js`
  (HUD, ledger, shop, tutorial), `procedural-audio.js`, `render-frame.js`,
  `main.js` (boot + input).
- `main.ts` — Node 22 hand-in: copies `game/` + `screenshots/` to `/output`
  (`MAKEFUN_OUTPUT_DIR` locally) and writes `dossier.json` via
  `vendor/makefun-game.ts`.
- `screenshots/` — 4 real renders of the game (1280×800).

MIT licensed. An original game for the make.fun fishing bounty:
https://make.fun/bounty/best-fishing-game-20261213-1200
