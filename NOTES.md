# Glasswater Ledger — revision notes (Akun 2, Fishing $100)

Rounds check 14 Dec ~07:48 WIB: rank 10,200 / 10,817, score 313316 (round 2).
Neighbours: above 313451..313770, below 312841..313190. Highest score is blind
(not shown). Far below top 10, so a clearly stronger revision is required.

Judge criteria order: (1) complete game shown in screenshots — water, line,
fish on the line, counted catch, log/shop showing the day's worth;
(2) fun/depth — spots & times matter, gear changes the cast, catch needs
reading not mashing; (3) feel — readable bite, line tension, weighty catch;
(4) look/originality — mood water/sky, species-true fish, UI out of the water;
(5) source split into named single-job files.

Design decisions to beat "Sunrise Reel" (hold-charge, bite timing, tension
reel, 8 species, combo, shop, 120 s day):
- Name/world: Glasswater Ledger — a lantern pier over a glass-clear cove where
  you can SEE the fish under the surface and read which species is circling
  your bobber before it bites. That visible-fish read is the core skill.
- 12 species + 1 boss (Emberfin Monarch), each with own body shape, fin,
  pattern, palette, depth band, favourite bait, active phase and fight style.
- 4 baits (crumb, worm, glow shrimp, ember lure) x 3 spots (Reeds, Wreck,
  Lantern Deep) x 4 day phases (dawn, noon, dusk, lantern night) + weather
  (clear, breeze, rain shower) that shifts bite odds — spots/times matter.
- Cast: hold to charge with a moving sweet-spot ring; distance picks depth.
- Bite: nibble ripples telegraph, then "!" strike window; early/late = spook.
- Fight: hold to reel, release on runs; tension gauge with green zone,
  A/D steer against fish direction, stamina ring, splash particles, line sag.
- Economy: coins, weight records, combo multiplier, 3 daily quests, shop with
  4 upgrade tracks (rod, reel, lure, lantern), ledger log of every catch.
- Win: earn 650 coins or land the Emberfin Monarch before the 180 s day ends;
  lose: day ends short. Tutorial overlay, pause, restart.
- Art: parallax mountains/lighthouse/pines, gradient sky by phase, sun/moon,
  god-ray water, caustic sparkle, animated visible fish, angler with rod bend,
  particles (splash, bubbles, fireflies, rain), vignette. No external assets.
- Audio: procedural WebAudio (cast whoosh, splash, bite plip, reel clicks,
  catch chime arpeggio, ambient pad + waves).
- Screenshots (?shot= deterministic): 1 cover = golden-hour leap, big fish on
  line, HUD+ledger+quest+bait bar all readable; 2 = dusk rain fight with
  tension gauge; 3 = night shop+ledger panel; 4 = dawn title/tutorial/spots.
- Files split by job with descriptive names for the source outline.
