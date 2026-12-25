# Upgrades, drafts and saves

## When upgrades arrive

- Every ordinary stage clear deals one hand (`dealStageDividend`). Every realm finale opens the Aether Forge
  instead. That is three decisions per realm. A knockout on a finale can deal a recovery hand.
- Hands never open during live combat, and no timer, kill count or full resonance bar may open one. The one
  exception, approved by Karl, is the quick pick: the break between the two flights of stage 1 in realms 1
  and 2, in the flight game only (`QUICK_PICK_LEVELS`). Do not add a third point.
- The quick pick opens on an empty field, resumes the same stage, is never widened or rerolled, and happens
  once per stage per run, so dying cannot farm it. It never waits long on a passing creature, and a
  watchdog gives it up rather than hang the stage.
- Resonance decides how wide the next hand is (three to five cards), not when it comes. Reinforcements and
  crossers pay nothing, so waiting cannot farm it. Riders of an authored round do pay.
- A surface that asks for a decision waits for the player forever. If a new one does not pre-deal
  `G.upgradeChoices`, add it to the exception in the `upgrade` state of `update()`. Test it by idling, not
  only by picking. The Forge once closed itself after two seconds and every test was green.
- A draft freezes `update()`, so nothing may be mid-entrance behind one.
  The recovery hand opens over a retry that is already built, so it resumes with `resumeRecoveryDraft` (never
  `buildLevel`) and drops any armed reveal.
- The first hands are chosen by hand (`mergeOpeningHand()`, `rollAttunementHand`). Keep VOLLEY among the weapon offers:
  builds measured without it were weaker.
- Trials and developer grants call `syncAttuneToBuild()` so the upgrade arc matches the build.

## The build

- Six paths of four ranks, at most four paths per run. Every rank must do something in all three modes.
  `sdesc` holds the shooter wording.
- Path key `bond` is the ORBITAL RELIC, a returning blade. Its keys (`magnetize`, `bond`, `fortune`,
  `revive`) predate that and stay. Its damage uses `meta.source 'relic'`, never feeds MEGA, and has no
  randomness.
- Full paths let `STACK_ITEMS` fill empty offers.
- The web adds bridges, 15 fusions, two apexes and satellites. **At most two fusions and one apex per run.**
  These caps are the spine of the balance; do not raise them.
- Real gates are read from state (`webForm()`, `webBuildLegal()`). A bridge needs form II and a node on each side.
  A fusion needs its form, three ranks in both paths, a capstone, the bridge for neighboring paths and a free
  slot. `fusionForm()` gives the form: II where merges are on, III otherwise. An apex needs stage 24, two
  compatible fusions and nine ranks.
- WAR MACHINE is the faster, riskier apex. CELESTIAL is the safer one. The balance matrix enforces that.
- Effects triggered by other effects never feed hit meters or trigger themselves. Area damage from fusions
  passes `meta.noMega`.
- Read an upgrade with `upgN(key)` when it is used, so removing it switches it off cleanly.
- Reforge can only take back a tier listed by `webRegressibleLeaves()`, so it can never break a recipe.
- The Forge offers Refine, Link, Evolve and Reforge, one decision per realm. Unavailable actions are left out.
- Focus charges are the reroll currency.

## Merges

Two weapon families at rank 2 become one new weapon: SCATTER CANNON (VOLLEY and IMPACT), CHAIN BOLT (VOLLEY and
PRISM), BLADE RING (RELIC and AEGIS). `WEB_MERGES` is the table and `js/merges.js` the module.

- They exist only in the flight game under AETHERFALL rules (`mergesOn()`), so every hook must check it.
- A merged pair counts as one family, which frees a slot. A family merges once. A ready merge is always
  offered, and `recipePull` steers hands toward an open recipe.
- Secondary hits carry `meta.sub` and never feed counters, meters or chains. More pellets must never mean more
  triggers.
- Merged builds are priced by `mergeWaveMul` and the `junkie` entries of `FINALE_WORK_MODE_RING`.
- A fourth merge needs a table row, a simulation hook, a mount, a show and a pair of baseline scenarios
  (group M: merged and `-plain`).

## Every upgrade is seen

Karl's report was "not obvious enough what upgrade you have and what it's doing". Each upgrade shows in four places:

1. On the card, as short effect clauses joined by ` · ` (drawn as pills) and one line on what you will see.
2. After the pick, as a two-second proving shot. It holds the built stage and changes nothing in the run.
3. In play, on the build strip. Call `buildPulse(key, gapMs)` next to every new mechanic. A silent rank is a bug.
4. On the results, as one line of proof from the ledger or a trigger count. Never invent a number.

`BUILD_FX` holds all of this outside `G`, and nothing in play reads it.

## Draft and journal screens

- All hands share `upgradeLayout()`. On a tall phone the offers are plain keys near the thumb (icon, kind,
  name) and one large panel above shows the selected offer. Nothing is printed twice. Karl asked for this
  after the cards felt "duplicative".
- The panel describes only what the player chose. Forge menu rows keep their descriptions because a tap
  there acts at once.
- The route panel shows the next transformation and what is missing. `webRouteFor` tries the offer inside
  try/finally and never installs, deals or draws random numbers. Undiscovered fusions stay `???`.
- The constellation is a journal and never installs. Only nodes in the current hand glow. Tapping any other
  node may ring it but not brighten it (`treeNodeVisualState`, `TREE_NODE_ALPHA`).
- An icon shows what the upgrade does. Do not borrow a pickup or type icon that means something else.
- The web map has a camera: drag, wheel or pinch, and buttons, all in `upgradeTreeLayout`, so taps follow the view.

## Saves

- Checkpoints use schema v5. `migrateCheckpoint` accepts v1 to v4 forever, never throws, and rejects
  levels below 4 because checkpoints exist only from region starts.
- Imports go through `validateBundle` and `applyBundle`. They never write unknown keys and snapshot the old save first. If storage is
  blocked, the game says once that it is running unsaved.
- The latest region checkpoint survives knockout and game over.
- A run that used cheat codes does not record its best score.
