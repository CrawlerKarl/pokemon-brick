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

## After the merge with the late rounds (2026-12-12)

The merged build (`f0b78b2`: this change + pacing step 5) read RED on five
budgets. Each was attributed with per-cell probes against three controls
built from the same seeds — the commit before both, elements alone, rounds
alone — and with the damage ledger split by attack element and target.
Reports: `docs/baselines/MATRIX_BALANCE_FIX_REPORT.md` (full, GREEN) and
`MATRIX_BALANCE_FIX_PHONE_REPORT.md`.

| Red | Cause | Answer |
|---|---|---|
| L12 BLASTER 39.9s (floor 40) | Elements alone. Two seeds moved +0.9s and +4.6s (slower); the third — the documented knife-edge seed, 112.7s with a knockout before — now clears cleanly in 26.6s, so the median dropped from the middle seed to the low one. | Ring-skin work, realm 4: 0.85 → 0.95 |
| L27 BLASTER 35.6s (floor 40) | Elements alone. BLASTER sends a rescue orb when much of the field resists the live attack, and the family rule answers the biggest family on screen — here TIDE, the Sovereign's own — with a STORM orb. STORM dealt 315-324 of the Sovereign's damage on the two clean seeds; it fell in 17s instead of 42s. (The orb's timing was read from the code, not traced.) | Ring-skin work, realm 9: 0.9 → 1.05 |
| Path spread: arsenal 60.0s, prism 71.0s "dominant" | The interaction, read off ONE seed. That seed put impact / aegis / surge on slow branches (123 / 104 / 112s; their seven-seed medians are 83 / 94 / 85s), which lifted the family median to 104s. At seven seeds prism is ×0.91 — never dominant. Arsenal is ×0.73: its own time did not move (57 → 60s), the others' did, because EMBER no longer doubles against the steel Paladin they duel, and late boss work is up 25%. | Seven seeds per path, medians; arsenal's floor −30% (warns at −25%). No path number changed. |
| A knockout attempt of 159.8s (rail 150) | The interaction, on the NO-PARTNER journey's raid. Not a broken resume: that build deals ~24 damage a second into a 5,700-point pool and its own CLEAR took 165s. Rounds alone already reached 143s. Cutting the raid's flight work to ×1.07 and ×1.0 over nine journeys each did not help (157s and 166s, moved to the chase). | Rail 150 → 180s (warning stays at 100s). |

What changed in the game: `FINALE_WORK_MODE_RING` (state.js). On a skin with
element families, BLASTER's realm-4 and realm-9 finales carry 12% and 17%
more work. The shared table, and so the Pokémon edition, is untouched.
After: L12 BLASTER 44.9 / 61.0 / 27.3s, L27 BLASTER 48.0 / 55.2 / 42.2s, no
knockouts in either cell. BLASTER rush records on this skin are revision 2.

PRISM was checked because the rule it bends changed. Seven-seed ratio to
the family median: 1.16 before both changes, 1.08 with elements, 1.00 with
rounds, 0.91 with both. In band throughout; its numbers are unchanged.

Tried and dropped: teaching the rescue orb to ignore the circuit finale's
neutral terminals (they are counted as "on screen") moved seven of 42 path
cells, each by 7s or less, and no path's median — so it is not in.

Known and not fixed here:

- Weak journeys are long. Of nine continuous journeys on the merged build
  three reach the 45-minute cap (none did on rounds alone); the NO-PARTNER
  seed spends 170-220s on each three-round stage of realms 8-9.
- Phone stage 7 clears in 14.1s on its committed seed (floor 19). Six more
  seeds read 16-40s here and 13-20s on rounds alone, so it is the stage on
  a phone, not the elements; the sweep is byte-identical to the merge.
- Late finale cells do not answer small work changes in a straight line
  (L15 flight work 1.25 → 1.15 made the three-seed cell longer). The
  flight-finale targets still warn at L3, L6, L15 and L18 (48-57s against
  60-100s) and the mode ratio at L9 and L18; none were tuned.

