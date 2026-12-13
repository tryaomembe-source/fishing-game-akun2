# Sunrise Reel — Golden Catch Cove

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/tryaomembe-source/fishing-game-akun2/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/tryaomembe-source/fishing-game-akun2/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Cast far. Hook the flash. Reel in the legend.**

A complete, original fishing game that plays offline in a desktop browser from its own
static files. You fish from the SS Sunrise at dawn: charge your cast to reach deeper,
rarer water, strike the instant the bite flash pops, then fight the fish on a tension
gauge — hold to reel, ease off when the needle nears red or the fish surges. Eight
species from Sunny Perch to the Aurora Leviathan, combo streaks that multiply your
coins, a catch log that fills in as you discover species, and a little shop (better
bait, sturdier rod, more daylight). Earn 600 coins before the 120-second day ends for
a Golden Day, then keep fishing into the next sunrise.

![Reeling in an Aurora Leviathan](screenshots/1-reel.jpg)
![A Golden Marlin bites](screenshots/2-bite.jpg)
![Caught card and catch log](screenshots/3-caught.jpg)
![Title screen](screenshots/4-title.jpg)

## How to play

- **Hold** Space or mouse to charge cast power, **release** to throw. Farther casts
  reach rarer fish.
- Fish circle the bobber — **press** the instant the red “!” flash appears
  (Perfect / Great / Hooked timing).
- **Hold** to reel; keep the tension needle in the green. Ease off during surges or
  the line strains and snaps.
- Streaks build a combo multiplier (up to x2.8). Between casts, spend coins:
  **1** = shiny bait (rarer fish), **2** = sturdy rod (wider green zone),
  **3** = +20 seconds of daylight.
- Goal: 600 coins in a 120-second day. Coins, gear and your catch log carry over.

## Run it

Open `game/index.html` in a desktop browser — no build step, no network. Or serve
`game/` with any static file server. `main.ts` (Node 22) is the make.fun entrypoint:
it copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.

---

Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards
