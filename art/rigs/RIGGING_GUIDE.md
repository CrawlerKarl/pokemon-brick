# Rigging guide — AETHERFALL living sprites

Each sprite `art/aetherfall-production/sprites/final/af-NNN-name.png` gets a
rig `art/rigs/NNN.json` (NNN = the number without leading zeros: `af-010` →
`10.json`, `af-108` → `108.json`). The runtime (`js/aetherlife.js`) turns the
painted sprite into a soft mesh and bends it by the rig, so wings flap, legs
step, tails sway, heads nod. **The goal is a creature that looks alive at a
glance on a phone (~50px tall on screen) — motion must be clear and
characterful, never jittery, never tearing the art.**

## Workflow (do this for every id)

1. Render the authoring grid:
   `node tools/rig-preview.js --out <your scratch dir> --grid-only NNN`
   then Read `<dir>/NNN-grid.png`. The art fills a 0–100 square; grid lines
   every 5 units, labels every 10. x → right, y → down.
2. Decide the body plan and which parts move (see recipes). Identify every
   appendage: wings, legs, arms, tail(s), head, ears, antennae, fins,
   tentacles, crests/plumes, flames/glows, floating orbs, cloth/ribbons.
3. Write `art/rigs/NNN.json`.
4. Render the preview: `node tools/rig-preview.js --out <dir> NNN` and Read
   BOTH `<dir>/NNN-rig.png` (polygons + pivots over the art) and
   `<dir>/NNN-film.png` (REST + 8 poses across one loop).
5. Check against the quality bar below. Fix and re-render until it passes.
   Expect 2–4 iterations. Never hand in a rig you have not looked at.

## What the runtime adds on top of your rig (read this before choosing amplitudes)

The amplitudes below are what you AUTHOR. At runtime (`js/aetherlife.js`)
creatures — never vessels — also get:

- a **class gain** per part (wings ×1.35, legs ×2.0, ears ×1.8, heads ×1.6,
  tails ×1.35 … each under an anatomical cap; Sovereigns a gentler set) and
  a floor on body bob and breathing, because a stroke that reads on a 512px
  filmstrip is invisible at the ~55px a phone shows;
- a **measured travel limit** per part and direction. After ANY rig edit:

  ```
  node tools/rig-limits.js NNN      # or no ids: every creature
  node tools/build-rigs.js
  ```

  `rig-limits` holds each part alone at a growing angle on the real art and
  records how far it can turn before the mesh folds or smears
  (`art/rigs/limits.json`); `build-rigs` ships it as the part's `lim` and
  REFUSES a limits entry whose part count no longer matches the rig. The
  runtime stops softly at the limit, so a part with room moves a lot and a
  part packed against its neighbour keeps your authored stroke;
- the **behaviour layer**: trailing (tails, ears, antennae, legs stream
  behind the body's motion), wind-up and release poses, a flinch on a hit,
  a head that watches the player, idle fidgets. These read the part's
  CLASS, which comes from its motion and its NAME — so name parts plainly:
  `wing…`, `leg…`/`foot…`/`claw…`/`paw…`/`hoof…`, `arm…`/`fist…`, `tail…`,
  `ear…`/`whisk…`, `fin…`/`flip…`; a `nod` is a head, a `pulse` is a glow,
  any other `wave` is a soft appendage.

So: keep polygons generous and pivots exact — the more room a part has, the
more life the runtime can give it. And judge the result at PLAY size, not
only on the filmstrip:

```
node tools/shot.js --vp 412x775 --q "skin=aetherfall&level=L&mode=junkie&seed=A" \
  --out /tmp/s.png --play 0.5 --film /tmp/film.png     # add --film-want dive|fire
```

## Schema

```json
{
  "plan": "bird",                 // bird|winged|insect|quadruped|biped|humanoid|dragon|serpent|aquatic|floating|blob|tentacled|vessel|construct|other
  "period": 1.2,                  // seconds per loop (0.3–6)
  "notes": "what it is + pose",   // free text, not shipped
  "body": { "breathe": 0.02, "piv": [50, 88], "bob": 1.5, "k": 2, "ph": 0.25, "sway": 0 },
  "parts": [
    { "n": "wingL", "m": "flap", "poly": [[x,y], ...], "piv": [x,y], "amp": 34, "k": 2, "ph": 0, "fold": 0.25 }
  ]
}
```

Part fields: `n` name; `m` motion; `poly` polygon (≥3 points, 0–100 units,
clockwise or not) that ENCLOSES the whole moving part; `piv` the joint it
rotates around; `amp` amplitude (degrees for flap/swing/wave/nod, units for
bob, fraction for pulse); `k` cycles per loop (integer 1–8 — keeps the loop
seamless); `ph` phase offset 0–1; `feather` soft edge width in units
(default 8 — the bend spreads over this distance outside the polygon; use
4–6 only for small parts that sit close to other parts, like ears); `fold`
(flap only, 0–0.6) foreshortens the wing on the downstroke; `lift` (swing
only, units, ~1–3) raises a foot during its forward swing; `curl` (wave only,
default 1) how many half-waves ripple along a tail; `dir` (bob only, degrees,
default 90 = vertical).

Body: `breathe` squash/stretch about `piv` (put piv at the feet / lowest
contact point; for flyers the body centre-bottom), 0.01–0.035; `bob` units
of up/down travel (flyers 1.5–3, walkers 0.5–1, heavy 0–0.4); `k`, `ph` as
above; `sway` degrees of slow whole-body sway (floating spirits 2–4,
otherwise 0).

## Motions

- **flap** — wings. Rotates about the shoulder; left and right rise
  together automatically (side comes from the polygon centre vs pivot), with
  a quick downstroke and slower recovery. Give left and right wings the SAME
  `k` and `ph`. The wing BENDS: the shoulder turns ~30% of `amp`, the tip the
  whole of it — so big wings can use the full amplitude range without
  tearing; the visible tip travel is about `amp`.
- **swing** — legs, arms, ears, fins, jaws, hanging bells, single feathers.
  `amp·sin`. Legs alternate by phase (see recipes).
- **wave** — tails, tentacles, serpent bodies, antennae, long plumes, cloth,
  flames. A travelling bend: the tip moves most and lags behind the root.
  Pivot = the root where it joins the body.
- **nod** — heads (pivot at the neck/where head meets body), also whole
  upper bodies of bipeds (pivot at the waist) for a gentle sway.
- **bob** — a part floating on its own (orbiting gem, halo, detached
  crown). Translates.
- **pulse** — glows, cores, orbs, flames, engine exhausts: grows/shrinks
  1 ± amp (0.04–0.12).

## Timing conventions (so a flock reads as one world)

`period` × `k` sets the real rate. Real cycle time = period / k.
- Wing beats: small birds/insects 0.25–0.4 s per beat (period 1.2, k 3–4);
  big birds / dragons 0.5–0.8 s (period 1.6, k 2–3). Moths/butterflies k 3.
- Walking/trotting in place: a full stride 0.6–0.8 s (period 1.4, k 2).
- Tails: same k as the stride or 1 slower; tentacles/serpents k 1.
- Breathing: body k 1 (or k 2 for flyers, synced so the body rises on the
  downstroke: body `ph` = wing `ph` + 0.25).
- Heads: k 1, small amp, phase a bit off the body (0.1–0.3) so it isn't
  robotic.

## Amplitude conventions (the screen is small — be bold, but stay anatomical)

| part | amp |
|---|---|
| bird/bat/dragon wings (flap) | 30–40° |
| insect/moth/fairy wings (flap) | 22–32°, fold 0.3–0.5 |
| leaf/fin/blade wings that are stiff | 10–18° |
| legs walking (swing) | 10–14°, lift 1.5–2.5 |
| arms (swing) | 8–14° |
| tails (wave) | 14–24°, curl 0.8–1.4 |
| tentacles (wave) | 14–22°, curl 1.2–1.8, stagger ph |
| serpent body (wave) | 8–14°, curl 1.2–2 |
| heads (nod) | 3–6° |
| ears (swing) | 8–14°, feather 4–6 |
| antennae / plumes / crests (wave) | 10–18° |
| flames / glows (pulse) | 0.05–0.12 |
| vessel fins/wings (swing) | 3–6°, slow |

## Recipes by body plan

- **bird / bat / winged creature (front-facing)**: wingL + wingR flap (same
  k, ph); head nod; tail wave if visible; feet swing small (5–8°, opposite
  phases); crest/plume wave. Body bob 1.5–3, k = wing k.
- **insect / moth / fairy**: 4 wings? Upper pair flap amp ~28, lower pair
  flap amp ~20 with ph +0.08 (slight lag); fold 0.35; antennae wave; legs
  swing small with staggered phases (0, 0.33, 0.66). Body bob 1–2.
- **quadruped**: four legs, diagonal pairs: front-left & back-right `ph 0`,
  front-right & back-left `ph 0.5`, same k (2), lift 1.5–2.5. Head nod, tail
  wave, ears swing (left/right ph offset 0.5). Body bob 0.6–1, k = 2.
- **biped / humanoid / monkey / golem standing**: legs swing small (5–8°,
  opposite phases) — they are mostly standing; arms swing 8–14° opposite to
  their legs; head nod; tail wave; upper body nod about the waist 2–3°.
  Heavy golems: everything slower (period 2–2.4) and smaller.
- **dragon / wyvern**: wings flap 26–36° (period 1.6, k 2), tail wave
  curl 1.2, neck/head nod, legs very small swing (4–6°) or none if planted.
- **serpent / eel / wyrm / worm**: the long body is one or two `wave` parts
  pivoted near the head end (or the coil's root), curl 1.2–2; head nod; fins
  and frills wave/swing.
- **aquatic (fish, ray, seal)**: fins swing; rays/manta: side "wings" flap
  slow (period 2, k 1, amp 18–24); tail wave; body sway.
- **tentacled (octopus, jelly)**: each tentacle (or group of 2–3) its own
  wave with ph staggered 0, 0.15, 0.3…; head/mantle pulse 0.03–0.05.
- **floating / spirit / ghost / blob**: body sway 2–4 + bob 2–3 (period
  2–2.6); wisps/tails/cloth wave; arms swing; glows pulse; a blob gets
  breathe 0.03–0.04 and maybe pulse on its core.
- **construct / machine / crystal being**: stiff — joints swing small,
  gears/cores pulse, floating plates bob; no organic wave unless it has
  cables or cloth.
- **vessel (ids 10–63: the player's ships, seen top-down, nose up)**: these
  are craft, not animals: wing panels / fins swing 3–6° slowly (period 2–2.6)
  with left/right MIRRORED phases (same ph — they mirror automatically only
  for flap, so for swing give the right side ph +0.5 OR use flap with amp
  4–8 and k 1 for a gentle "breathing" wingflex); engine glows at the bottom
  `pulse` 0.08–0.15 at k 4–6; leaf/organic wings (druid, fey, butterfly
  craft) may flap 8–14° with fold 0.2; mechanical arms (engineer) swing 6–10°.
  Body breathe 0.008, bob 0.5.
- **bosses (NN80, NN81, NN90–92)**: same recipes, slower and grander
  (period 1.8–2.6), more parts (crowns, halos, orbiting gems bob/pulse,
  cloaks wave).

## Quality bar (check the film strip!)

1. **No tearing / smearing.** A part's polygon must enclose the ENTIRE part
   including tips, claws, feather ends and hooves, with ~2 units of margin
   around the art outline — anything outside the polygon + feather stays
   put and gets stretched. Look at the filmstrip for stretched streaks or a
   part leaving a piece of itself behind.
2. **Pivot exactly at the joint** (shoulder, hip, neck, tail root). A pivot
   in the middle of a limb makes it spin like a propeller.
3. **Don't drag the face.** Limb polygons must not cover the eyes/face (a
   wing polygon that covers the cheek makes the face warp). Where a limb
   overlaps the body in the art, stop the polygon at the limb's own edge.
4. **Parts don't fight.** Overlapping polygons are blended; avoid large
   overlaps between parts with different motions. Small parts (ears) that
   sit inside a bigger moving part (head) are fine.
5. **Anatomically plausible directions.** Both wings rise together. Legs
   alternate. A tail sways, doesn't spin. Nothing rotates past where the
   joint could plausibly go.
6. **Readable at a glance.** Squint at the film strip: can you tell it's
   flapping / walking / swimming from frame to frame? If the frames look
   identical, raise the amplitudes.
7. **Calm, not jittery.** No part faster than k·(1/period) ≈ 4 Hz except
   insect wings and engine glows.

## Hand-back

For each id: the plan, the parts list in one line, and one sentence on how
the film strip looks. Flag any sprite whose art makes rigging awkward (e.g.
a limb painted across the face) and what you did about it.
