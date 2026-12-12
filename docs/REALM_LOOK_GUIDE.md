# AETHERFALL — Realm Look Guide (flight backdrops)

For builders of the code-drawn, scrolling flight backdrops. Target screen: 412×775 portrait.

**The problem.** In flight, all nine realms read the same: near-black sky, a faint tint low down, falling streaks. Landmarks lift away at take-off and the deep wash hides the sky.

**The fix.** Each realm is a place you fly through. Three baked layers scroll down past the ship: FAR (slow), MID (terrain), NEAR (fast edge shapes). The stage stays deep and night-leaning.

## Rules for every realm

- **Calm zone:** x 18–82%, y 12–62% of the screen. Only the FAR layer and the Sovereign silhouette may draw there.
- **Edge zones:** the outer 18% on each side. MID and NEAR structures live here.
- **Lower band:** the bottom 35%. MID terrain may span the full width here, hazed toward the horizon colour.
- **Shapes:** flat fills and paths only. Lights are 1–3px dots or thin lines.
- **Stage story:** stage 1 is arrival at dusk, stage 2 is night with the realm's weather, stage 3 is a storm in the realm's colour.
- **Sovereign silhouette:** the boss's own sprite silhouette, filled with the horizon colour, top-centre, not scrolling. It sways ±6px over about 9s.
  - Stage 1: 1.5×W wide, top edge cropped by the screen, alpha 0.06.
  - Stage 2: 2.1×W wide, alpha 0.11, plus one realm-specific "eye" light at alpha 0.25.
  - Stage 3: none. The Sovereign is on the field.
- **Weather** uses the existing ambient kinds (`rain, snow, ash, ember, leaf, petal, mist, dust, sparkle, firefly, neon`). The `cap` numbers below are for phone.
- **Palettes:** hexes marked **(far only)** may appear only in the FAR layer. Accent is for lights only, never fills.

---

## 1. GREENSPELL MARCHES — warded forest hills
Identity: round, soft and green; old standing stones humming with ward-light.

- **Palette:** `#0a1a22` sky, `#1b4a44` horizon **(far only)**, `#0e3322` mid, `#06160e` near, `#8ce08a` accent.
- **FAR:** two overlapping rows of round hills (wide sine humps).
- **MID:** tree-canopy clumps (clustered circles) along both edges. Rings of 5–7 upright standing stones in the lower band, each with one accent rune dot.
- **NEAR:** large leaf-bough silhouettes sweeping in from the edges (scalloped arcs).
- **Stage 1:** teal-green dusk; `firefly` cap 14; event: a stone ring lights dot by dot.
- **Stage 2:** `rain` cap 40 with slanting wind; event: a ward dome (thin accent arc) flickers over one ring.
- **Stage 3:** pale green-white storm, `leaf` cap 18 and `rain` cap 30; green lightning.
- **Sovereign:** Velmora, the First Oracle. A hooded seated figure; its eye is one pale green dot.

## 2. BELLTOWER REACHES — violet cliff temples
Identity: tall and stacked; tiered towers and hanging bells on cliffs.

- **Palette:** `#140d28`, `#3d2350` **(far only)**, `#261440`, `#10081a`, `#c79bff`.
- **FAR:** stepped cliff walls (stair-profile polygons) rising at both sides.
- **MID:** tiered towers at the edges, three to five stacked trapezoid roofs with upturned eaves. Rope bridges (shallow catenary lines) cross the lower band only.
- **NEAR:** hanging bells and paper lanterns on chains from the top corners (trapezoid plus a dot).
- **Stage 1:** plum dusk; `ember` cap 8 in lantern gold `#ffcf7a`; event: lanterns light tower by tower.
- **Stage 2:** `leaf` cap 14 in a strong sideways wind; event: one bell swings, a thin violet ring expands at alpha ≤0.12.
- **Stage 3:** violet gale, `rain` cap 60 at a steep slant; violet lightning; all bells tilt one way.
- **Sovereign:** Zephyrion, Warden of Gales. Broad spread wings across the full width; its eye is two violet dots.

## 3. DROWNED EXPANSE — open sea over sunken ruins
Identity: horizontal and wide; the emptiest realm, all water bands and drowned arches.

- **Palette:** `#041a2e`, `#0b5062` **(far only)**, `#062a40`, `#031724`, `#5ad7d2`.
- **FAR:** horizontal swell bands across the full width, with value steps of 6% or less.
- **MID:** ruins breaking the surface at the edges — broken arches, tilted columns, a leaning mast. Pale foam lines sit in the lower band.
- **NEAR:** wave crests crossing the bottom corners (long shallow arcs with a 1px cyan lip).
- **Stage 1:** teal dusk; `sparkle` cap 8, lower band only; event: a submerged light glides under the ship.
- **Stage 2:** `rain` cap 70 and `mist` cap 5; event: a whirlpool (three concentric arcs) drifts past one edge.
- **Stage 3:** cyan squall, `rain` cap 80; cyan lightning; swell bands double in amplitude.
- **Sovereign:** Thalassar, the Deep Current. A serpent coil as one S-curve; in stage 2 it sits under the water bands; its eye is a cyan slit.

## 4. FOUNDRY PEAKS — forge mountains
Identity: jagged and diagonal; black peaks veined with amber.

- **Palette:** `#160f14`, `#552f26` **(far only)**, `#2c1c22`, `#120a0e`, `#ffab6b`.
- **FAR:** sharp sawtooth peaks, the tallest at the edges with a dip in the centre.
- **MID:** crags at the edges carrying chimney stacks and gantry lattices (thin crossed lines). Lava channels in the lower band are 1–2px amber polylines at alpha ≤0.35.
- **NEAR:** hanging chains and crane hooks at the top corners; angled rock teeth at the bottom corners.
- **Stage 1:** rust dusk; `ash` cap 14; event: one chimney vents a slow smoke column.
- **Stage 2:** `ember` cap 16 rising; event: lava channels pulse in sequence, like a heartbeat.
- **Stage 3:** amber storm, `ash` cap 30 and `ember` cap 12; lightning is amber-white, never red.
- **Sovereign:** The Clockwork Regent. A crowned figure inside a large gear ring that rotates 2°/s; its eye is the gear hub.

## 5. CHROME SPRAWL — flying down a city canyon
Identity: rectangles and grids; the only realm made of right angles and window lights.

- **Palette:** `#0b0d1c`, `#232855` **(far only)**, `#131530`, `#080914`, `#ffd166`.
- **FAR:** a skyline of flat-topped blocks at varied heights.
- **MID:** tower faces line both edges as tall rectangles. Each has a sparse grid of 2px gold windows, about 1 in 6 lit. Elevated transit lanes (two parallel lines with moving dashes) run through the lower band.
- **NEAR:** rooftop antennas, sign frames and cable spans, kept to the outermost 10%.
- **Stage 1:** indigo dusk; `dust` cap 10; event: window grids switch on in columns.
- **Stage 2:** `neon` cap 24; event: a transit pod (4px bar) runs along a lane.
- **Stage 3:** blackout storm. Windows go dark; `rain` cap 60; gold-white lightning relights whole towers for one frame group.
- **Sovereign:** Voltrex, the Grid Tyrant. A horned, angular bulk; its eye is a gold zigzag across the chest.

## 6. SPIRE OF GLASS — crystal needle city
Identity: thin, sharp and pink; shards and facets, with one colossal spire.

- **Palette:** `#160d24`, `#4a2449` **(far only)**, `#291538`, `#110819`, `#ff9ecb`.
- **FAR:** one giant needle spire, off-centre at x≈28%, with a few lesser needles.
- **MID:** crystal clusters at the edges (fans of long thin triangles), each with one lighter facet. Tilted mirror panes lie in the lower band.
- **NEAR:** large shard blades crossing the corners diagonally, each with a 1px pink edge.
- **Stage 1:** rose dusk; `sparkle` cap 10 at the edges; event: a glint travels up the spire.
- **Stage 2:** `petal` cap 16, drawn as glass flakes; event: a facet flashes a thin pink beam along one edge.
- **Stage 3:** eclipse storm, `mist` cap 8 and `sparkle` cap 14; pink-white lightning refracts as three parallel lines.
- **Sovereign:** Nyxharrow, the Carrion Angel. Ragged down-swept wings and a halo arc; its eye is the halo.

## 7. RIFT ATOLLS — floating islands over a cracked sea
Identity: islands hanging in the air; mint light leaking from the rifts below.

- **Palette:** `#0d1626`, `#2a5f66` **(far only)**, `#12283a`, `#08131e`, `#5affc3`.
- **FAR:** distant floating islands, each a flat top with a tapered rock underside, at mixed heights.
- **MID:** larger islands at the edges with palm silhouettes (curved trunk plus five fronds) and hanging roots. Rift cracks in the lower band are branching mint polylines at alpha ≤0.3.
- **NEAR:** palm fronds brushing in from the corners; small tumbling rocks at the edges.
- **Stage 1:** sea-green dusk; `firefly` cap 12 in mint; event: an island bobs and sheds pebbles.
- **Stage 2:** `mist` cap 8 with motes rising upward (the only realm with upward weather); event: a crack widens and glows.
- **Stage 3:** mint aurora storm, `sparkle` cap 14; mint lightning rises from the cracks.
- **Sovereign:** The Pale Eclipse. A perfect disc with a thin corona ring and no body; its eye is the ring.

## 8. THE CRUCIBLE — the great arena
Identity: curves and tiers; a colosseum you fly into.

- **Palette:** `#170d12`, `#551f2c` **(far only)**, `#2a121c`, `#12070c`, `#ff5e7e` (lights only, alpha ≤0.3).
- **FAR:** concentric arena tiers as wide arcs bowing upward, with rows of tiny crowd-light dots.
- **MID:** curved stand walls at the edges with arch rows. Floodlight pylons are a tall mast with a tilted lamp bank. Arena floor markings (ring arcs) sit in the lower band.
- **NEAR:** hanging banners (long pennant triangles) and pylon heads at the top corners.
- **Stage 1:** wine dusk; `dust` cap 12; event: floodlights come on one bank at a time, cool white `#e8e4f0`.
- **Stage 2:** `ember` cap 14 as confetti sparks; event: crowd lights ripple in a wave around the tiers.
- **Stage 3:** magenta-white storm, `ash` cap 24. Lightning is `#f2c4dc`. No red flash, ever.
- **Sovereign:** Omega Seraph. Six wings as a radial fan; its eye is a vertical white lance line.

## 9. SUNDERED CRADLE — the broken birthplace
Identity: a world split apart; flat mesas drifting, mended with gold seams.

- **Palette:** `#141020`, `#5e3a3a` **(far only)**, `#302433`, `#140d16`, `#ffcf5e`.
- **FAR:** a shattered planetary ring as two or three large broken arcs, with flat-topped mesas below.
- **MID:** mesa slabs at the edges, split by vertical gaps with the pieces offset as though drifting apart. Gold seam lines join them in the lower band (1px at alpha ≤0.35).
- **NEAR:** slowly rotating rock slabs at the edges (angular polygons, three baked rotations).
- **Stage 1:** umber dusk; `dust` cap 12 in gold; event: two slabs drift together and a seam lights.
- **Stage 2:** `sparkle` cap 12 and `ash` cap 10; event: a ring arc cracks and a piece separates.
- **Stage 3:** gold storm, `ember` cap 18 falling as gold motes; gold-white lightning; all seams lit.
- **Sovereign:** Aurelion Prime, the First Fusion. Two overlapping figures sharing one crown; its eye is a gold seam down the middle.

---

## Shared numbers

**Scroll speed** (px/s downward at 412×775; scale by H/775):

| Layer | Speed | Notes |
|---|---|---|
| FAR | 7 | |
| MID | 22 | |
| NEAR | 64 | |
| Weather | own speed | unchanged |

Stage 3 runs at ×1.25. Scroll eases from 0 with `flightLift()` and back to 0 on the landing.

**Brightness and alpha caps** (actors and shots count as 100%):

| Element | Cap |
|---|---|
| FAR fills | ≤22% luminance, ≤8% contrast against the sky inside the calm zone |
| MID fills | ≤16% luminance |
| NEAR fills | ≤9% luminance; darkest because it is fastest |
| Lights (accent) | ≤3px, alpha ≤0.35, saturation ≤60% of a same-colour shot, at most about 40 on screen |
| Sovereign silhouette | alpha ≤0.11 |
| Lightning | `flashFx` in the realm colour, peak alpha ≤0.10, off under reduce-flash |

**Build notes:**

- Bake each layer once per realm and stage into a tiling strip, cropped to its content.
- Draw through `drawSceneryLayers`. Edge strips cost little overdraw; keep the frame inside the painted-screens budget.
- Rung 3 freezes all layers into the background plate.
- Layout randomness comes from the seeded scenery PRNG or `Math.random`.

**Never:**

1. Never put a bright, saturated or hard-edged shape in the calm zone, and never draw backdrop pixels brighter than the dimmest actor.
2. Never draw anything that reads as a threat or a pickup. That rules out red flashes, small bright moving dots, and vertical streaks in shot colours.
3. Never create gradients, set `shadowBlur` or call `gameRand()` in the per-frame backdrop path. Bake everything, and keep the sim bit-identical at every effects rung.
