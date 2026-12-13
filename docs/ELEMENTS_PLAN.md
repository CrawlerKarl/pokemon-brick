# ELEMENTS — five families, one ring

Owner, 2026-12-12: "Simplify the systems. Combine similar elements and have
some indicator of the elements that the enemies on the screen have … it's
also way too many combinations to learn."

AETHERFALL had 18 aspects on the full 18×18 chart (51 super-effective pairs,
73 resisted pairs). Nobody learns that from a phone screen. It now has FIVE
ELEMENTS and one rule.

## The rule

    EMBER ▸ GROVE ▸ STONE ▸ STORM ▸ TIDE ▸ EMBER

**Each element beats the next one round the ring, and is weak to the one
behind it. Everything else is even.**

- You BEAT it: your hits deal double, and its light shots bounce off you.
- It BEATS you: your hits deal a quarter (half on Easy), and its shots land
  as before (one life, never more).
- Same element, or the two you have no link to: plain damage.

Each step has a picture: fire burns the grove, roots split stone, stone
grounds the storm, the storm strikes the sea, the sea quenches fire.

## The families

| Element | Colour | Glyph | Engine type keys |
|---|---|---|---|
| EMBER | `#ff7043` orange | flame | fire, fighting, steel (the FORGE) |
| GROVE | `#66bb6a` green | leaf | grass, bug, poison, fairy |
| STONE | `#c8ad8d` sand | peak | rock, ground, normal |
| STORM | `#b98cff` violet | bolt | electric, flying, psychic, ghost |
| TIDE | `#42a5f5` blue | wave | water, ice, dark, dragon (this world's wyrms are sea and ley serpents) |

Violet (not yellow) for STORM: gold stays the colour of "this is good for
you" (rewards, and the BEATS cue). Shape always travels with colour.

## How it is built

- `SKIN.elementFamilies` (aetherfall.js) — `order`, `fams` (name, colour,
  glyph, representative type) and `of` (type key → family). Data only.
- Engine keys, storage, checkpoints, rosters and boss kits are untouched: a
  creature is still `ghost` inside; the player sees STORM.
- Every matchup question goes through four helpers in data.js —
  `typeBeats`, `typeResists`, `typeBeatsList`, `typeWeakList`. Without a
  family table they read the classic `EFFECTIVE`/`RESIST` charts, so the
  Pokémon edition is bit-identical.
- `typeLabel`, `typeGlyph` and (for this skin) `TYPE_COLORS` resolve to the
  family, so shots, pickups, hulls, badges and copy all speak five elements.
- Stage 1 of the flight game shows no element UI at all
  (`INTRO_SCHEDULE.matchups = 2`, read by `elementsShown()`): no badges, no
  cues, no readout, no lesson. The gate is presentation only — the damage
  rule is live from the first shot, so it cannot move a seed or the stage-1
  pace. Realm 1 is mostly GROVE, so the recommended EMBER vessel simply
  feels strong before the game explains why.

## What the player sees

- Every enemy wears a small element badge (dark disc, coloured ring, glyph).
- A **gold ring + up-chevron** on the badge: your current attack beats it.
  **Grey, dimmed + down-chevron**: it resists you. It updates the moment a
  pickup changes your attack.
- The dock shows `YOUR ELEMENT ▸ the one it beats` as two badges.
- Vessel select, pickups, the Field Guide, the codex, drafts and PRISM copy
  all use the five names. The Field Guide teaches the ring once, as a ring.

## Balance, measured (2026-12-12)

Control = the commit before this change; both runs on the same machine,
same seeds (`docs/baselines/matrix-elements-control*.json` and
`matrix-elements-v1*.json`).

- Full matrix, 187 scenarios: mean stage duration ×1.02 against control.
  The vessel, path-spread, apex, difficulty, shield and heat budgets hold.
- The benchmark flies the EMBER vessel. Its matchups moved a little (it now
  beats poison and fairy lines, no longer beats ice or steel, is no longer
  resisted by fire or rock, is newly resisted by dark), so four fire-only
  cells clear slightly FAST against their floors: J11 18.7s (floor 19),
  L12 BLASTER 39.9s (40), L18 flight 44.5s (50), L27 BLASTER 35.6s (40).
  Control is green on all four. Single seeds in those cells swing ±20-80s
  in both runs.
- Phone probe (412×775, touch, 27 stages): mean ×1.12, dominated by three
  finales that ran long on their one seed (J12, J24, J27). J07 clears in
  14.1s (floor 19); J16 misses the floor in control as well.
- Nothing was retuned and no budget was re-centred here: finale work and
  stage pacing are being retuned in a parallel change, so the four short
  cells are left for one re-measure after the two are merged.
- The first elements run stalled two continuous-run scenarios in a long
  flight finale (bosses far below the ship, no shot can reach them). Not
  attributed here: the pacing change running in parallel describes the same
  sink as a drift bug that predates this work and bounds it. Re-check the
  continuous runs after the merge.
