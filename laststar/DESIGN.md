# LAST STAR — an Aetherfall game

A new game beside AETHERFALL, KI STORM and ORBIT JUNKIE, built from zero on its own WebGL2
engine. It keeps the family's roots (breakout ball × space shooter, nine realms, the painted
bestiary, merges) and throws out everything else.

**One line:** the sky has fallen dark and you carry the last star. Bat it, keep it aloft,
and relight nine realms with it.

**Player:** Karl. One thumb, portrait Android phone (412×915), also a desktop mouse. He loves
constant exciting upgrades (Phoenix-style shooters, Ball x Pit), drops games that feel like "more of the
same" by world 2-3, dislikes text, tiny print, interruptions, plinky piercing sounds, lag.

## The core loop
- The ship flies to just above the finger (Karl, 2026-12-23). Tap a spot: it dashes there in about a quarter second.
  Hold: it follows. It fires light bolts by itself.
- THE STAR is the ball. Fly into it and you bat it up the screen. It ploughs through small creatures,
  bounces off big ones, the walls and the ceiling, erases enemy bullets it touches, then gravity brings
  it home. Where it meets the hull sets the angle; it homes in a little on the way down.
- FLICK UP into it: SMASH. Faster, hotter, pierces everything on the way up.
- RALLY counts consecutive strikes. It is the score multiplier, the star's heat (ember > gold > white >
  azure > violet: bigger, faster, stronger, brighter) and the music (layers join as it climbs).
  Drop the star: no life lost, rally halves, the star swings back to the ship by itself.
- NOVA: strikes and kills fill it. Second finger or the orb button: the star swallows the
  field (gravity well, everything streams in), then supernova.
- Lift the thumb after a hold: time almost stops (after a quick tap, only 2.2s later). It is the pause, the breather and the resume after a card.
- 5 hearts. A hit costs one, clears nearby bullets, 1.6s safety.

## Upgrades: constant, visible, fusing
Kills drop motes, motes fill the level bar: the first at about 28s, the second at 48s, then one every 25-40s; about 25 upgrades a run with wonders. A new power always gets 16-20s of play to itself. A level = time
stops, 3 cards, ONE tap takes it. No confirm, no filler stat cards while anything better exists.

12 POWERS (rank 1-3, 4 slots). Each sits in a ring with two partners; two partners at rank 2 FUSE
into a new weapon and free a slot:
  Ember Tail (burning trail) + Gravity Core (star drags foes in) = BLACK SUN
  Gravity Core + Meteor Call (strikes call meteors) = CATACLYSM
  Meteor Call + Twin Star (a second small star) = STARFALL
  Twin Star + Orbit Blades = ORRERY (planets on great rings round the ship)
  Orbit Blades + Split Cannon = SAW STORM (bolts become ricocheting blades)
  Split Cannon + Ember Tail = DRAGON BREATH
  Chain Spark + Lance (timed piercing beam) = JUDGEMENT (thunder columns)
  Lance + Frost Corona (chill, freeze, shatter) = GLACIER RAY (sweeping ice beam)
  Frost Corona + Aegis (regrowing shield) = MIRROR WARD (shots thrown back as ice)
  Aegis + Seedburst (homing thorns) = WORLD TREE (healing thorn halo)
  Seedburst + Wisps (drones) = SWARM
  Wisps + Chain Spark = STORM CHOIR (drones joined by live lightning)
Fusions rank up 1-3 too. The ship art evolves at the 1st and 3rd fusion.
WONDERS: after each boss pick 1 of 3 rule-breakers: Trampoline (floor saves one miss), Echo Ship
(mirrored second ship that also bats), Phoenix Heart, Bullet Eater (erased shots become darts), Giant Star,
Long Fall (time slows as the star nears you), Heavy Hands (strikes quake), Glass Star (x2 damage, a drop
costs the whole rally), Overheat (a sixth heat tier), Twin Nova, Lodestone, Second Wind.

## Nine realms, each adds a PINBALL TOY and a new kind of trouble
~50-60s of waves + 30-45s boss each; about 15 minutes for all nine. Checkpoint at each realm.
1 Greenspell: seed pods that burst into motes. Drifters and divers.   Boss Velmora
2 Belltower: BELLS ring a shockwave when the star hits. Shielded foes. Boss Zephyrion
3 Drowned Reach: BUBBLES (pop: slow field), side currents. Splitters. Boss Thalassar
4 Foundry: MOLTEN BRICK WALLS, breakout proper. Bombers.             Boss Clockwork Regent
5 Chrome City: PORTALS the star flies through. Thieves that steal motes. Boss Voltrex
6 Glass Spires: PRISMS split the star in three. Linkers that shield others. Boss Nyxharrow
7 Atolls: RINGS, thread them for a surge. Storm strikes.             Boss Pale Eclipse
8 Crucible: arena duels with elites, spinning braziers.             Boss Omega Seraph
9 Cradle: every toy, falling masonry.                                Boss Aurelion Prime
Each realm starts nearly dark and is lit by the star, bolts and explosions; it brightens wave by wave; the
boss's death floods it with light. After nine: a second, harder dawn (endless).

Vessels: 6 (each starts with a power), 3 open, 3 unlocked by realms relit.

## Spectacle
WebGL2, HDR + bloom. Signature: a live FLUID simulation of glowing aether fills the sky; the star,
ship and every explosion stir it. Painted realm plates lit in real time by the star. Creatures are posed
from their skeleton rigs and lit by a normal estimated from their paint. GPU particles (zero CPU
per frame), shockwave refraction, star light shafts, hit-stop, slow-motion boss deaths. Adaptive quality ladder.

## Sound
All synthesised. Warm patches, no bells. Strikes sing the next note of a motif in the current chord, so a
long rally plays a melody. Layers join with heat; a drop closes a low-pass filter. Nova ducks all.

## Tech
laststar/: index.html + classic scripts, no deps. sim.js is DOM-free so a bot can balance it in Node.

## Rules learned from play (Karl, 2026-12-23)
- **Shader noise hashes whole numbers (`hi`), never floats.** Phone GPUs round a float hash differently on the two
  sides of a noise cell and the sky tears along a hard line. It never shows on a desktop renderer.
- **The star always comes home.** After biting a big target, or 2.7s in the air, it ignores everything and falls back
  (`s.home`). Before this it juggled above bosses for up to 70s. `tools/rate.js`: a strike about every 2s, everywhere.
- **The fuller the sky, the quieter each new effect** (`V.load`, `room()`). The star, the ship and hostile fire never fade.
  A second group waits until there is room (`ROOM`), and creatures hold formation below the hearts.
- **The build must matter at the boss.** `BIG` scales powers against sovereigns; `tools/powers.js` flies each power alone.
- A fall at a boss rises at that boss, and each fall in a realm makes it 10% kinder (floor 60%).
- **Three voices (Karl: "it gets visually busy very fast and it's difficult to tell what's going on").** Loud: the
  star, the ship, hostile fire, and events that change your plan (`LOUD`, view.js). Middle: batting. Quiet: every other
  hit, kill and power: no ripple, no small ring, faint tools. A new effect starts quiet. While you fight, the painting
  dims (`uHush`) and hostile fire is drawn last, on a dark seat.
- **Pink means danger.** Every hostile shot is pink-red; no star heat, gateway or power may be.
- **A drop is seen, not suspected.** The rally halves and the star is ash for two seconds of flight (30% weaker). The world goes
  grey, the old rally is struck out beside the new one, and only pink keeps its color. No heart is lost.
- **The first Play is a lesson you play** (`js/tutor.js`, about 45s, Skip in the corner, replay in Settings). Each line
  waits for the player to do it. `D.tut` remembers it. No cards, no lost run, no score while it teaches.
