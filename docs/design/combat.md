# Combat and the three modes

| Key | Shown as | What it is |
|---|---|---|
| `classic` | BREAKER | Calm brick-breaker. Ball only. |
| `blaster` | BLASTER | Same waves with no ball. Clear by shooting. |
| `junkie` | STARFIGHTER | Flight shooter. No wall, and your partner is the ship. |

`buildLevel` branches on the mode.

## BREAKER

- Karl's brief: "a fun, challenging, calm game without enemy fire coming at you".
  `blasterArmed()` is always false here, `spawnEnemyShot` does nothing, and boss abilities, volleys and
  beam columns are skipped. Bosses still move, change phase and summon guard bricks.
- Do not add a threat unless it is opt-in and obvious. Shooter-only code that still exists, such as
  `classicCoreHalf()`, is dormant here on purpose.
- MEGA is a ball overdrive. VOLLEY and IMPACT become ball powers (second ball, wider paddle, ball
  damage) and a LASER pickup becomes MULTIBALL, so no offer is dead.
- Never create free flyers, dives or attack reinforcements here.
- Ordinary walls grow with the journey in rows and in durability (`CLASSIC_WALL_MUL`), because the budget
  shared with flyers used to shrink them to a handful of bricks. Depth means more wall, not
  sponges. The balance matrix does not cover ordinary BREAKER stages.
- On a tall phone the wall uses `classicPhone` geometry so cards are not tiny. Finales and the
  other modes keep the wide margins they need for marching and flight loops.

## Player weapons

- Charging: hold the FIRE pad on touch, or right-click or Shift. Touch credits the charge from the
  press. Pausing or hiding the page disarms it, and any new charge state must be cleared in all three
  disarm places.
- The charge arc is fill, resonance window (stronger, cooler shot), release, then overcharge. The FIRE
  pad always names the current point.
- Heat: spamming overheats after 5 to 10 seconds on Normal, and a fire-rate upgrade may only make
  that kinder. Auto-fire vents itself before it overheats. Taps, held fire and charges can still overheat.
- Player weapons run on one clock, `weaponScale()`. Slow effects on enemies and cinematic
  slow motion must never slow player shots or charging. Easier charge timing multiplies inside
  `chargeFillTime()` and `resonanceWindow()`, not the clock.
- Armor rewards charged shots. Spectral veil lets charged shots pass through. Keep both, so neither
  weapon wins every wave.
- Skill windows: a graze in flight strengthens the next hit, BLASTER has rhythm vent and
  core break, BREAKER has the perfect return. There is no hidden late-game damage ramp, because trials
  skip it and the matrix could not measure it.
- New damage sources set `meta.source` on `damageBrick`, and hits on the player pass the shot to
  `loseLife(cause, shot)`. The combat ledger and the balance runs depend on both.

## Enemy fire and lives

- Shots carry the firing creature's type. `SHOT_CLASSES` keeps drawn size, collision size,
  interception health and threat separate. Volleys fit the `starThreatCap` budget.
- Every landed shot costs exactly one life on Adventure. A type advantage changes feedback, never damage.
  A resisted light shot is deflected; heavy fire goes through.
- Interception is the answer to heavy fire. Only the center pellet of a spread gets the wide interception.
- Rank is explicit (`attackRank`, `elite`), never guessed from health.
- Thin shots must be easy to see without unfair collision. Grow the art with `ENEMY_SHOT_DRAW_SCALE`,
  never `hitR`.
- ACE difficulty comes from combinations of patterns, not from health. The massive siege shot arrives
  with a long warning before it tightens.
- Shields absorb a lethal hit in every mode (`absorbHit`). Every new shield source goes through
  `tryShieldGain(source)`, which holds the per-stage budget.
- Upgrades never widen the ship's hurtbox. The screen-edge clamp uses `shipFootprintHalf()`, the drawn
  footprint, so extend it when the ship gains parts.
- After a hit, enemy fire holds for a moment. A knockout retry opens with invulnerability and quiet.
- Damage outside live combat is impossible because `combatIsLive()` guards `loseLife` and `spawnEnemyShot`.

## Flocks

- Flyers never overlap the wall (strictly zero) and must not clump together. Give every squad its own
  band slot and build formations that fit. The separation solver is a safety net: a pack it has to
  push every frame looks drunk.
- In walled modes the solver pushes flyers out of the wall rectangle. Do not replace that with a clamp to
  the band below the wall, which crushes the `square` pattern that loops around it.
- The solver starts from the last frame's answer. Walled modes take its result exactly, because easing it makes flocks clump.
  In flight only a growing push is eased, so a kill never snaps the neighbors.
- Never spawn riders closer together than the solver's minimum distance. Reinforcements arrive as one rigid rank and only
  into free air.
- STARFIGHTER flocks are small, high and tight. The low band belongs to the ship. Start with one
  clean flock and add more by region; patterns that cross their own center come later.
- Junkie waves are authored (`JUNKIE_CHOREO`): every squad shares one clock and one motion family, and one
  attack group acts at a time (two in late regions). Boss waves use two mirrored wings, not a guard grid.
- On a tall phone, squads stand in up to three ranks. Riders without a seat are owed to
  reinforcements (`G.reinfBonus`). Never cut a phone's roster to make it fit.
- A new formation, morph or mover joins the suite tests for overlap and for velocity snaps, at phone and
  desktop size.
- Only a committed move leans: a dive, a crossing or an entrance. A rider holding formation stays upright on
  its squad's clock. Every authored move starts and ends at rest.
- The hang at the bottom of a dive is balance, not style. It keeps BLASTER finales in their time band.
- `br.crosser` creatures (bonus flocks, fleeing survivors) sit outside every formation, overlap and
  clear rule. They must never hold a stage open.
- `br.friendly` creatures follow crosser rules, player fire passes through them, and enemy shots can hit
  them. Enemies redirect some existing light volleys at them; they never fire extra shots.
- Each wave draws one habitat, so creatures that belong together appear together.
- Free creatures and bosses faint. Boxed bricks shatter. `bareMon()` decides which.
