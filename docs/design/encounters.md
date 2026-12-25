# Stages, bosses and finales

Nine regions of three stages: ARRIVAL, CHALLENGE, LEGENDARY. Levels are 1 to 27.

## The opening

- Karl wants "fewer things interrupting the game" at the start, because most people are playing for the
  first time. `INTRO_SCHEDULE` in `js/data.js` is the only place that decides when a mechanic, beat or pickup
  first appears in the flight game. Read it with `introOpen`. Change its numbers instead of adding level
  checks elsewhere. At most one new mechanic and one new pickup kind per stage.
- The schedule belongs to the stage, not the player, so trials and seeds stay comparable. The one
  exception is the secret Rift, hidden during a new player's first realm (`G.riftOpen`, set in `resetRun`).
- In realms 1 and 2, results become a strip on the upgrade hand, and a Forge with one possible action opens
  that hand directly.
- Ask Karl for a `?pace` readout before retuning the first five minutes. Bot times are not human times.

## Stage flow

- Region identity comes from `REGION_GRAMMAR` beat scripts run by the encounter director. Regions should
  differ in structure, not in bigger numbers. `G.director.threatMul` is the one control for simultaneous
  threat.
- An objective can change how a stage is won (`ENCOUNTER_OBJECTIVES`, `updateObjective`). It must always be
  readable from a persistent cue. A failed objective returns the stage to a normal clear, and no objective
  may hold an empty field open.
- When the player outlasts a SURVIVE stage, the survivors flee and `G.reinforce` goes to zero, so it ends there and no grind
  wave follows. Objectives tied to a position stand down after a short empty spell.
- From realm 4, ordinary flight stages run in rounds (`LATE_ROUNDS`, by realm). A round break is a short
  empty field: play does not stop and nothing opens. Stages won by an objective have no rounds. Longer
  stages add rounds in sequence, never more creatures at once.
- Finales always read as BOSS ROUND 1, 2 and 3.
- The clear goes from `resolve` to `results` to the decision. Hostile things dissolve at the win, mastery and
  statistics settle at that moment, and survivors leave visibly. Results wait for one tap after a
  short dwell. Tests that expect a draft must step through both states (`skipResults()`).
- After a decision, always advance with `rushArmoryNext()` and then `enterNextStage()`, never a bare
  `buildLevel` and `serve`.
- The voyage between realms is presentation over a stage that is already built and saved. The run is the same
  with or without it. It is skipped in trials, dailies, BOSS RUSH, the Time Spiral, stage 27 and Pokémon.
- THE CROWN HUNT is an optional offer on the voyage map, saved with the checkpoint as `hunt`.
- Clearing stage 27 plays the ending. It never rolls into stage 28; endless play is the separate Time Spiral
  choice. `completeFinale()` must run before `beginEnding()`.

## Bosses

- Boss rounds open on the reveal scene. Combat is frozen, text stays below the portrait, a tap skips the
  hold, and fire waits until the boss has docked. A docked boss has no floating nameplate.
- Phases turn at two thirds and one third of health. STARFIGHTER ladder legendaries have one turn, at half.
  A big moment at half health can look like the kill, so the real fall always gets its own beat before the
  next scene.
- Each turn sends a shockwave with one readable way out and blocks damage briefly. Tints are prepared when the wave is
  built, so the turn cannot stutter.
- In AETHERFALL a phase turn is a morph, never a snap. It is drawing only.
- Low-health channels come from `BOSS_CHANNELS` and `spawnChannelPunish`, and use `G.columnStrikes`. The
  charged interrupt, stagger and cooldown are the same for every boss. Opening a channel clears
  `boss.phaseT`, so it can always be interrupted.
- The channel gate checks `!boss.secretBoss` and must not check `mythic`. Mew VMAX shares Mew's id.
- Every kit pairs an answer for normal fire in phase 1 with a charged answer to its channel. A mythic never
  repeats a mechanic from its own finale's legendary.
- Effects that must not regress: Lugia's wind moves bolts, never the pilot. Dialga's slow scales
  displacement and never edits stored velocity. Yveltal's healing changes health directly and stops at the
  phase entry. Koraidon's `imageDrops` and Rayquaza's `wake` are different riders.
- Zekrom's conduits and Eternatus's cysts strengthen the boss while they live. Lunala's motes exist only in the phantom
  phase, and killing two ends it.
- Sentinels are guarded, then open after their special. That damage scale applies only to `subBoss`.
- Boss-class actors are exempt from the rule that treats 900 or more health as scenery.
- BREAKER draws bosses as large bricks. The shooter modes draw them bare.
- In the flight game a finale's downward drift is bounded. Without the bound, long fights sank bosses
  below the ship, where no shot could reach them.
- On tall phones bosses stay below the HUD. The clamp uses the drawn body, not the hitbox.

## The nine finale formats

- `FINALE_FORMATS`: ladder, relay, siege, hourglass, circuit, hunt, rite, raid, chase, one per region.
  `updateFinaleDirector` runs them. Region 1 keeps the classic ladder and its three-round contract.
- Actors share one threat budget. Each has at most one defensive rule, and each Sovereign rule fits in one
  sentence. Only the ladder uses the mythic as a last health bar.
- `G.gauntlet` is the round adapter for the ladder family. The raid has its own controller and clear check. Phase practice
  targets region 1.
- Mastery improves the victory hand, never the permanent rank count.
- `sovereignHp()` multiplies `FINALE_WORK` by `FINALE_WORK_MODE`. Retune them together and by
  measurement. A five-element edition overrides single entries through `FINALE_WORK_MODE_RING`. Do not
  edit the shared row to answer a ring effect, because Pokémon reads it.
- Raise the matching `RUSH_REV` or `RUSH_REV_RING` entry whenever a mode's finale work changes, so
  old BOSS RUSH records are not compared with new ones.

## Knockouts

- A knockout never removes an upgrade and never wipes progress. It costs half the loose resonance, banked
  levels and one Focus.
- A finale retry resumes at the round, beat or raid segment reached (`G.finaleCkpt`). An ordinary stage
  resumes at its round (`G.roundCkpt`). Neither is saved to storage, and nothing already earned is
  paid twice.
- From the third knockout on one finale, boss health eases step by step and the retry opens with a shield.

## Trials, dailies and BOSS RUSH

- Only complete, real journeys save medals, best scores and logs. Trials, dailies and runs that used cheats
  show results but do not save them.
- BOSS RUSH is `resetRun` plus one object, `G.rush`. It uses the real stage hands through the armory. Never
  fork `buildLevel` for it. It is the one trial that plays act ceremonies, so the Forge sees the real form.
- The boss log is a passive observer. It writes nothing that play reads.
