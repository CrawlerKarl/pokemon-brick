# CLAUDE.md — orientation for this repo

Vanilla-JS Canvas game. **Read `README.md` first** — it has the full file map,
system tour, tuning knobs, and gotchas. This file is the workflow + the
invariants you must not regress.

## What it is
**WAVEBREAKER** — a Breakout × Space Invaders/Galaga hybrid, journeying through
9 regions (3 stages each: ARRIVAL → CHALLENGE → LEGENDARY). The brand is
skin-agnostic and now carries **TWO full skins behind a runtime toggle**
(the title-screen edition pill): **POKÉMON EDITION** (PNG sprites, legacy
bare storage keys) and **AETHERFALL EDITION** (an original sci-fi × fantasy
universe, 100% procedural art, namespaced storage). `js/skin.js` owns the
`SKINS` registry + `SKIN` (resolved at boot: `?skin=` → `SETTINGS.skin` →
pokemon); presentation/world tables ride `SKIN.*`, the engine (type keys,
effectiveness, modes, paths, web) is shared. 16 JS modules in `js/`, loaded
in order (later reference earlier) via `<script>` tags in `index.html`
(skin.js sits between config and audio; **data.js is ENGINE-ONLY since
2026-07-21 — the pokemon world lives in js/pokeworld.js, loaded right after
it** and replaced by a stub in the AETHERFALL distribution; aetherfall.js +
aetherart.js after pokeworld; dev.js is dev-only tooling, loaded
second-to-last). Shared balance numbers for the 18 partner lines live in
engine `STARTER_KIT`; both skins' rosters build from it. No build
step / deps / framework for the GAME itself; `npm run build-dist`
(tools/build-aetherfall-dist.js) assembles the pokemon-free **AETHERFALL
standalone distribution** into `dist-aetherfall/` (gitignored) — see the
release section at the bottom of this file. `G` (state.js) is the god-object holding all
runtime state. The campaign roadmap lives in `docs/FULL_GAME_ROADMAP.md`
(+ `docs/IMPLEMENTATION_LOG.md`) — consult it before starting a round.
**Resuming after a break? Start at `docs/NEXT_SESSION_HANDOFF.md`** — it
carries the current status, what to pick up next, the deploy loop, and the
gotchas worth not rediscovering.

**Three game modes** (`SETTINGS.mode` / `G.mode`, chosen on the title screen).
UI labels are presentation-only (BREAKER / BLASTER / STARFIGHTER); the internal
keys below are storage-stable — saves, checkpoints and tests reference them, so
NEVER rename a key:
- **classic** (UI: BREAKER) — a **calm, pure brick-breaker** (redesigned
  2026-07-20 per the owner: "a fun, challenging, calm game without enemy fire
  coming at you"). The ball is the ONLY weapon and the paddle carries NO gun:
  `blasterArmed()` (state.js) returns **false in classic, always** — no LASER
  auto-fire, no Mega guns, no earned blaster, no charge arc (the touch FIRE pad
  is hidden and `fireAction`/`fireCharge` no-op). **No enemy ever fires in
  classic** either: the enemy-fire director skips boss abilities, boss volleys,
  and wave fire, `spawnEnemyShot` is a hard no-op (this also neutralizes the
  phase-transition shockwave, which routes through it), and any beam column is
  cleared. **The only way to lose a life is dropping the ball.** Bosses still
  patrol (anchor-style bosses get a calm phase-1 drift since their abilities are
  off), change phase (visual shockwave only), and summon orbiting guard bricks —
  you break them with the ball. Mega is now purely a **ball overdrive** (the
  ball already pierces + deals 3–4.2× while `megaT>0`). The two OFFENSE paths are
  reskinned to ball power in classic so no draft pick is dead: VOLLEY's TWIN ORB
  (`twin`) serves a 2nd ball on launch and WIDE ARRAY (`hyper`) widens the
  paddle; IMPACT's POWER/SHATTER CORE (`pulse`/`impactX`) each add +30% ball
  damage. A dropped LASER pickup remaps to MULTIBALL (`modePower`). The shooter
  modes keep these SAME tiers as real guns via each tier's `sdesc`/`role`/
  `summary` (unchanged). Suite: 'classic calm' + 'classic offense reskin'.
- **blaster** (UI: BLASTER) — same waves, NO ball; you clear everything by shooting. Charge
  a fat piercing shot with right-click / Shift, or on touch **hold the FIRE
  pad** (a quick tap fires one normal shot; no separate CHARGE pad). Wiring:
  `touchFirePendingId`/`TOUCH_CHARGE_HOLD_MS` (input.js), promoted to
  `chargeHeld` in update.js. Optional AUTO-FIRE pauses during charge intent.
- **junkie** (UI: STARFIGHTER; internal codename "Space Junkie" throughout
  code + docs) — the pure-shooter homage: no wall at all, every
  wave is tight high flocks of small flyers, and **your starter IS the ship**
  (NO PARTNER uses a neutral vector training drone), flying vertically and
  firing its own typed attack.

**The title screen is ONE GAME (owner, 2026-12-11: "do away with the other
two games for the moment — retire them to a hidden button and redesign the
home screen for just our main game").** `menuLayout()` gives the whole
content zone to a single HERO card for the flight game (`junkie`):
`drawHomeHero` draws its live scene as large as the screen allows
(`drawDioStarfighter(…, hero)` — the first realm's own creatures in two
ranks, the vessel, the realm's Sovereign looming behind), ONE recipe line,
the nine-realm journey strip, and the action row — `PLAY`, or `CONTINUE` +
`NEW` when a checkpoint exists (CONTINUE still outranks the skin pill in
tap order). **PLAY IS ONE TAP TO THE FIGHT (owner, 2026-12-22: "when somebody presses
play, it should take them right into the game")**: `quickPlay(mode)` (input.js)
starts at once with the last vessel, oath and difficulty (a first visit gets
the recommended vessel, unsworn). Vessel, difficulty and trials live behind the
chip in the scene's corner (`L.pick`). Never put a screen between PLAY and the
fight again. The chip opens vessel selection in one step
(`openSetupFor`, input.js). BREAKER, BLASTER and the daily run (it IS a
Breaker run) live in **THE VAULT** — a sheet (`vaultOpen`, `vaultLayout`,
`drawVault`) opened by the small unlabelled four-plate key at the end of
the utility row (`L.vault`); its cards start that game at once. Nothing about the two games themselves changed — only
where they are reached from. Do NOT put them back on the home screen, or
restore the three-door layout, without being asked. The edition pill
(`skinPillRect`) toggles skins in the workshop and must stay clear of the
utility row on short viewports.
**The partner screen is one DETAIL HERO + three labeled shelves —
and a BRAND-NEW player gets the GUIDED VIEW first (AFT-023):** four
archetype cards (`PILOT_ARCHETYPES`: fire recommended / rock / fairy /
electric) + FLY SOLO + a deliberate BROWSE ALL 18 door
(`pilotBrowseAll`, `pilotFreshSession()` = no checkpoint AND empty
codex; returning players land straight on the grid). The recommended
vessel pre-selects on entry so CONTINUE works immediately. On affinity
skins the oath row carries a quiet FLY UNSWORN chip (`SETTINGS.affinity
= 'none'`, storage-stable) — launching unsworn is legitimate; 'none'
never applies the halo footprint or any oath treatment. All the
reading lives in a single hero card (sprite, name, ability + type, effect,
evolution line); the 18 partners are small identity tiles (sprite + name
only) on three shelves named by `SKIN.rosterGroups` (THE CLASSICS / WILD &
FIERCE / MYSTICS & TITANS on pokemon; the MAGIC/TECH/MAGITECH disciplines
on aetherfall). Keep the opt-out **NO PARTNER** as a quiet ghost chip; keep
difficulty cards showing starting HP + pressure. Each type has a distinct
three-tier ability in `STARTER_MON`, an ICONIC species line (Dratini/dragon,
Machop/fighting, Gastly/ghost, Magnemite/steel…), and its own signature
attack silhouette (`pilotInfo().shape` → `drawTypedBolt`, 14 shapes) that
scales up at partner tiers II/III. Pikachu is an intentionally OP explicit
pick that becomes Raichu in region 5. Render and hit-testing ALWAYS share
the same layout geometry (`menuLayout`/`setupLayout`); the viewport-fit
suite test guards every rect across six sizes.

## Editing
- Everything is `js/*.js`. `index.html` is just the shell — never inline JS.
- After any edit: `node --check js/<file>.js`, then run the invariant suite.
- Storage: ALWAYS go through `loadStore`/`saveStore` (setup.js). They survive
  corrupt/blocked storage; raw `JSON.parse(localStorage…)` at module scope once
  bricked startup permanently.

## Verifying (there is no live human tester)
**`npm test` IS the release gate (AFT-005A/B, 2026-07-22): ~70s, fully
headless.** It runs, in order: syntax check → asset verification → the full
invariant suite (test.html driven by system Chrome over raw CDP — no deps,
Node 21+) → both-skin boot smoke → the runtime SURGE-vocabulary scan →
`build-dist` requiring RESIDUE: none → the PWA contract + a dist OFFLINE-BOOT
check → a dist boot smoke → 34 mobile scenes
at two phone viewports (68 screenshots + metadata sidecars → `.gate-shots/`),
each PROVING its named state via an `expect` assertion, under FITTED-LABEL
CONTAINMENT plus the AFT-021 overlap and single-actor-label contracts → the
WAVE and BOSS artifact-storm benchmarks
(ms/frame plus machine-portable per-frame gradient/blur budgets, recorded in
`.gate-report.json` every run). `--fast` skips the
dist/scene/storm steps (~15s); `--suite` runs the invariants alone (~12–18s). Any
uncaught page error fails it. Run the gate before every commit — the old
"keep the tab FRONTED for 20 minutes" constraint is dead (headless Chrome
runs the suite at CPU speed; the fronted tab remains for interactive
debugging only). Modal boss reveals stay DORMANT under the suite
(`window.__SUITE`); tests that need one set `window.__SUITE_REVEALS`.

For interactive debugging, the preview browser throttles rAF when
backgrounded, so you can't watch real-time physics. **Drive the sim from the
JS console:** loop `update(1/60)`,
set `mouseX`/`lastMouseY` to steer, `paused=false; G.freeze=0` to force-run,
read `G.*` to assert. `G.freeze=999` freezes a frame for a screenshot. Note: the
preview pane sometimes lays out at 0×0 — call `resize()` and bail if `!W`.
- **Dev launches are the fast path to any content** (js/dev.js):
  `?dev&level=14&mode=junkie&diff=normal&seed=S` (or `region=&stage=&round=`,
  `upg=arsenal:3,vshred`) opens a seeded trial run directly; console
  `DEV.launch/boss/grant/report/download`, F9 = live balance dashboard.
  Same seed → identical wave (all sim randomness routes through `gameRand()`;
  keep it that way — NEVER call `gameRand()` inside a sort comparator, and
  keep cosmetic effects on `Math.random()` so they don't desync seeds).
- **Balance stats are part of the game contract now:** the `stats*` helpers
  (state.js) record per-wave-attempt combat ledgers into `G.runStats.levels`
  (damage in by projectile family via `loseLife(cause, shot)`, damage out by
  `meta.source` on `damageBrick`, charge waste at the laser cull, overheat
  downtime, boss phase durations via `br.phaseClockT`). When adding a new
  damage path or weapon, wire it into the ledger (`meta.source`, and pass the
  shot object to `loseLife`) — the test suite asserts the ledger works.
- **`node tools/shot.js` is how you LOOK at the game (AFT-027).** Headless
  Chrome, zero deps: `--q "skin=aetherfall&level=20&mode=junkie&seed=A"`
  `--play 12` (a review autopilot: weaves, fires, serves, skips reveals and
  results) `--js "<setup>"` `--vp 667x375` `--multi "a.png@4,b.png@9"` →
  PNGs you then Read. The preview pane auto-pauses on focus loss and
  throttles rAF, so its screenshots go stale — judge art, clutter and
  layout from shot.js frames, at phone portrait, landscape AND desktop.
  The autopilot is a review aid, never balance evidence.
- **`gallery.html`** renders every projectile through the real renderer over
  bright/dark backdrops with honest hitR overlays — check it after any
  projectile art change (readability is a design invariant).
- **Automated invariants:** `npm test` (preferred) or open `/test.html`
  fronted (slow — legacy path). 150 checks; `window.TEST_RESULTS` at
  completion. Keep it green. New defect fixtures start as `xtest`
  (expected-fail) and are PROMOTED to `test` with the fix — an `xtest` left
  at completion is a red flag, never a resting state. Two overlap invariants:
  flyer↔WALL must be a strict **0** (hard geometry); flyer↔FLYER guards against
  BLOBBING (≤6 transient overlap-frames per run — a 1-frame touch between fast
  sprites is not a blob, and chasing a literal 0 across random patterns is a
  losing battle). The flyer tests pick patterns randomly — re-run a couple of
  times before trusting a pass.
- **`npm run baseline` is the balance gate (AFT-008 → AFT-024):** 223
  deterministic autopilot scenarios (~4-5 min; tools/run-baseline.js) with
  ENFORCED budgets (`evaluateBudgets`: per-mode finale duration bands, mode
  ratios, path spread, vessel cap, shield income, heat, difficulty drift
  separation, clear rules) — violations exit red. Run it after any balance
  edit. Always pass `--label <provenance>`; `BASE_ONLY=<substring>` filters
  scenarios for tuning loops but an UNLABELED filtered run overwrites the
  committed old-campaign fixtures in `docs/baselines/` (they are history —
  `git checkout --` them back, never regenerate over them). The
  calibration deviations are documented in-code (classic-bot band = human
  band ×1.8; ratio hard cap 2.5; the AFT-022 TRUTH RE-ZERO: ≤5 named
  knife-edge finale seed-outliers with per-cell 2/3 majority and L3
  absolute, widened L21 rite floors, A-floor 19) — don't "fix" them
  without new evidence. Late-finale seed cells are chaotic at 3-seed
  granularity: attribute regressions with a stashed control run before
  tuning anything, and prefer per-cell `BASE_ONLY` probes (trustworthy
  since the AFT-022 determinism fix) over full-run knob roulette.
  **Three calibrations from the rounds + elements merge (2026-12-12,
  docs/ELEMENTS_PLAN.md "After the merge") — each documented in-code:**
  (1) the E path probes fly SEVEN seeds per path and the spread reads
  per-path MEDIANS (one seed painted prism "dominant" at a true ×0.91);
  the volume-fire path's dominance floor is −30% (warns at −25%) — its
  old parity was a matchup accident of the 18-type chart, and ±5% of boss
  work moves the seven-seed ratio ±0.06. (2) the continuous runs'
  knockout-attempt rail is 180s (warns at 100s): weak earned builds'
  own CLEARS of the raid/rite/chase run 120-165s and the mercy ward keeps
  a retry alive longer. (3) **a five-element skin carries its own finale
  work where the ring demonstrably shortens a fight**:
  `FINALE_WORK_MODE_RING` (state.js, read through `finaleWorkMode()`)
  REPLACES single entries of the shared row on a family skin only —
  today BLASTER realm 4 and realm 9, whose exact rescue orb put the fire
  benchmark under the 40s floor. Never edit the shared row to answer a
  ring effect (the pokemon edition reads it), and bump `RUSH_REV_RING`
  with it. Things the merge probes showed that are NOT fixed: late
  finale and journey cells answer ±5% work changes non-monotonically
  (L15 flight work 1.25 → 1.15 made its cell LONGER) — treat a single
  3-seed median move under ~10% as noise; weak-build journeys (the
  NO-PARTNER seed especially) spend 170-220s on realm 8-9 three-round
  stages and three of nine reach the 45-minute cap; and the phone's
  stage 7 clears in ~16-19s on most seeds, with or without elements.
- `npm run check` (syntax all modules), `npm run verify-assets` (every roster id
  is named + has a local sprite). Run after roster/data changes.
- Test mobile with `?touch` in the URL. Serve locally: `node serve.js`
  (:8741, or set `PORT=` — the preview harness assigns one via autoPort).

## Deploying (user plays via GitHub Pages)
Commit to `main` and `git push` — that's all: since 2026-12-11 Pages builds
from the **`.github/workflows/pages.yml` Actions workflow**, which uploads the
repo MINUS what the game never loads (sprite/weapon art masters, mockups,
rig sources, docs, tools — ~60 MB) and fails above 900 MB. The old branch
build published the whole 1.13 GB repo, past the 1 GB Pages limit, and every
deploy timed out at "syncing files". Verify with `gh run list -R
CrawlerKarl/pokemon-brick -w "Deploy game to Pages"` (or `gh run watch`).
Do NOT POST `pages/builds` any more. A NEW top-level file/folder the game
loads ships automatically; a new heavy NON-runtime folder needs an
`--exclude` in the workflow. Live at https://crawlerkarl.github.io/pokemon-brick/. The user tests on a real
phone — flag anything only verifiable there.

## Design invariants (don't regress without being asked)
- **Skins are labels/art over one engine — internal keys NEVER change.**
  Type keys, mode/preset keys, path/stack/web keys, scene keys,
  BOSS_CHANNELS `.pattern/.params`, BOSS_STYLE strings: engine, shared.
  A skin owns names/strings/rosters/boss identities/art via `SKIN.*`
  (assembled at pokeworld.js's tail; aetherfall.js replaces its tables).
  `data.js` is ENGINE-ONLY — shared tables, `STARTER_KIT` balance numbers,
  and the lexicon helpers. Never put world/roster data back into it.
  The pokemon skin must stay BIT-IDENTICAL (the suite is the guard) and
  keeps LEGACY bare storage keys; per-skin state goes through
  `storeKey()` (never call it for settings/music/v — those are global).
  Checkpoints are schema v5 (`skin`/`affinity` since v4; attune/focus/reforge since v5 — AFT-009R); v1–v4 accepted
  forever; a checkpoint stamped by another skin is treated as absent.
  Easter eggs gate on `SKIN.id === 'pokemon'` with rand draws kept even
  across skins. AETHERFALL ships ZERO image assets: `SKIN.spriteMaker`
  (aetherart.js) bakes deterministic canvases (seeded per line id —
  NEVER gameRand) with `.complete/.naturalWidth` set; it must never
  touch the network. Boss kits there are same-slot clones of the
  pokemon kits — mechanics identical, ids/names/strings original.
  The LIGHT/DARK affinity swaps ONLY which satellite trio fills empty
  draft offers (`activeSatellites()`); web topology and the MAX-2-FUSION
  / MAX-1-APEX caps are untouched. The edition pill on the home screen
  is the toggle (render writes `skinPillRect`, input reads it).
- **KI STORM is a third edition on AETHERFALL's rules (owner, 2026-12-22:
  "re-sign to Dragon Ball Z… change language and upgrades and looking").**
  `adoptAetherfall('kistorm', own)` (skin.js) takes every rule, id, type and
  number from AETHERFALL; `js/kistorm.js` may change ONLY names, copy, colours
  and art (suite test 'KI STORM' compares every number and engine key). It is
  a fighting-anime HOMAGE with an ORIGINAL cast: the game is public, so never
  add a real character, technique, place or emblem from any show, and no
  orange star orbs (pickups are cut WISH STONES). **Five heroes only**
  (owner, same day: "only a few choices"): `SKIN.heroPicks` replaces the
  catalog, FLY SOLO and the guided view with one row of cards
  (`setupLayout().picks`), one hero per element. The cast is wholly ours: KAIRO
  the fire nomad, KUROGA the storm heir, MIDORO the grove elder, HARU the sea
  child, TAKERU the hat-and-hammer pilgrim, and each one's ELEMENT grows on
  them over three forms (wings, crowns, blossom, fins, stone). Never move a
  design, a world or a line of story toward a known show's. **The edition
  opens on its heroes and one tap on a hero starts the fight** (owner: "take me
  straight to the screen", `SKIN.quickPicks`, `landOnEdition`, chooser.js); difficulty, practice
  and a saved journey are the bar under them. Figures share one painter for
  front and back (`figure`, `p.back`) and one light (`lit`): tapered limbs,
  form shade, lit edge, ki rim, all baked. Three rules for shared
  code: gate an AETHERFALL feature on `aetherRules()`, never
  `SKIN.id === 'aetherfall'`, unless it is truly that skin's own art; a skin
  that draws its own actors, worlds or effects does it through `skinArt(hook)`
  (documented in skin.js); and leftover shared phrases are reworded by the
  `COMMON` list through `installScreenVoice` (every canvas string passes it,
  memoised). Figures are bakes from `KiArt.frame(id, …)`: no per-frame path
  drawing, no `gameRand`. `node tools/run-suite.js --scenes kistorm` runs
  that edition's phone scenes and storms alone.
- **The game opens on the SKIN CHOOSER (owner, 2026-12-22: "I want it to be
  a first option on the public site to choose the skin").** `js/chooser.js`:
  `menuPage === 'skins'`, one card per `SKINS` entry, first thing on every
  fresh visit (once per tab, `sessionStorage`), and again from the edition
  pill. A `?skin=` link, `?dev`, the suite and automation skip it; `?skins`
  forces it. Each edition brings `tag`, `accent` and `cover(rect, t, barH)`;
  a cover runs under ANY skin, so it may not read `SKIN`. Adding an edition
  to `SKINS` adds its card. `SCREEN_VOICE.raw` keeps one edition's wording
  rules from renaming another's card.
- **LAST STAR (`laststar/`) is a separate game, not an edition (owner,
  2026-12-22: "create an alternate version of the game… take as much creative
  license as you want").** Own engine, rules, sound, menus and storage
  (`laststar.v1`); it shares only baked art. Nothing in `js/` may import from it
  or the reverse; its only link is `SIBLING_GAMES` (chooser.js). `sim.js` /
  `bosses.js` are DOM-free: `Q=1 node laststar/tools/balance.js 6 0.5` plays
  whole runs, `laststar/tools/shot.js` photographs it on a stepped clock,
  `listen.js` renders and measures the songs, `build_single.js` makes a
  one-file copy. View and audio only READ the sim and its event queue. Original
  names only: the site is public. **It is the public site's front page (owner,
  2026-12-23):** the dist's `index.html` sends the plain address to
  `laststar/index.html` (`front`, build-aetherfall-dist.js); `?skin=` and
  `?skins` links stay on this engine, so any link or reload that must reach an
  edition has to carry one. The workshop's own front page is unchanged.
- **No shared UI may hardcode a type WORD.** Type keys stay engine keys, but
  every player-facing rendering goes through `typeLabel(t)` and `typeWord()`
  (data.js) so a skin can rename the whole lexicon — AETHERFALL's 18 ASPECTS
  (EMBER/TIDE/GROVE/STORM…) come from `SKIN.typeNames`, and the category noun
  from `SKIN.strings.typeWord`. Same rule for the partner noun
  (`SKIN.strings.partnerWord`) and the orb/attunement noun. Dropped items are
  skin-styled too: `SKIN.relicDrops` swaps the pickup art to relic plates +
  binding sigils (`drawRelicPlate`/`drawBindingSigil`) so no Pokémon-shaped
  symbol reaches an AETHERFALL screen. **A player-facing string that only
  reads right in one skin is a bug.**
- **AETHERFALL has FIVE ELEMENTS on one ring, not 18 aspects (owner,
  2026-12-12: "way too many combinations to learn"; docs/ELEMENTS_PLAN.md).**
  `EMBER ▸ GROVE ▸ STONE ▸ STORM ▸ TIDE ▸ EMBER` — each beats the next (×2,
  and its light shots bounce off you) and is weak to the one behind it (×¼);
  everything else, same element included, is even. `SKIN.elementFamilies`
  (aetherfall.js: `order`, `fams`, `of`) maps all 18 ENGINE type keys onto
  the five; keys, storage, rosters and boss kits are untouched. **Never read
  `EFFECTIVE`/`RESIST` directly** — every matchup question goes through
  `typeBeats` / `typeResists` / `typeBeatsList` / `typeWeakList` /
  `typeCounters` (data.js), which fall back to the classic charts when a skin
  has no family table (that fallback IS the pokemon edition; the suite's
  ELEMENTS test compares all 324 pairs). Player-facing type rendering goes
  through `typeLabel` / `typeLine` / `typeGlyph`, and the active AETHERFALL
  boot repaints `TYPE_COLORS` to the five family colours so shots, hulls and
  pickups speak the same five. **Every enemy wears a baked element badge**
  (`famBadgeSprite` / `drawEnemyBadge`, render.js: a solid colour token with
  a dark glyph — shape AND colour): a gold ring + up-chevron means the LIVE
  attack beats it, grey + down-chevron means it resists; the dock chip shows
  `YOUR ELEMENT ▸ what it beats` as two badges. A new enemy draw path must
  call `drawEnemyBadge`; a new element glyph must be a SOLID silhouette (a
  `destination-out` cut-out punches a hole through the badge disc). Stage 1
  of the flight game SHOWS no element UI (`INTRO_SCHEDULE.matchups`, read by
  `elementsShown()`) — presentation only; the damage rule is live from the
  first shot so the gate can never move a seed. The ring is
  taught ONCE by the `elements` Field Guide page, drawn as a ring. Gold is
  reserved for "good for you" — which is why STORM is violet, not yellow.
- **A skin may reskin whole PHRASES of shared copy via `SKIN.lexicon` +
  `lex(s)` (data.js).** The overdrive is MEGA in engine copy but AETHER SURGE /
  SURGE to an AETHERFALL player. `SKIN.lexicon` is an ORDERED `[regex,
  replacement]` list (order matters — authored phrases before the bare word);
  `applyLexicon(roots)` rewrites the shared copy tables (PATHS/STARTER_KIT/
  STACK_ITEMS/webs/CHEAT_ITEMS/MODES) ONCE at boot, walking only COPY keys
  (`name/desc/sdesc/summary/role/visual/ready/limit/label/tell`), never engine
  identifiers (`key/icon/family`). Dynamic strings not in a table wrap `lex()`
  at their render site. **Two traps that make this a phrase table, not a
  `replace()`:** (1) CHARGE is the HELD WEAPON SHOT — a different system — so
  only a rule that ALSO matches MEGA may touch it; (2) every rule is
  `\b`-anchored so OMEGA SERAPH and Meganium survive. No lexicon → identity,
  which IS the pokemon presentation (bit-identity preserved; the suite's
  `skin S7` test is the guard, and it runs `applyLexicon` only on a CLONE so
  the shared tables stay pristine MEGA under the pokemon skin). The AETHERFALL
  tempo PATH is renamed `CRESCENDO` (its engine key stays `surge`) so "EVERY
  SURGE RANK ADDS +10% SURGE DAMAGE" isn't circular.
- **The LIGHT/DARK oath is an EVOLUTION ARC, not a costume.** Affinity
  treatment scales with the vessel's FORM (`vesselForm()` → grade), so Form I
  is a restrained mark and Form III is unmistakable — never apply the full
  radiant casting at selection. On the **vessel-select screen the hull is
  always NEUTRAL** (`drawAffinityVessel(..., neutral)`): a returning player
  with a saved affinity must not see the oath on a hull they have not yet
  chosen. The oath appears only once sworn. LIGHT/DARK changes the treatment,
  never which vessel the player picked — class/family recognition survives at
  every affinity.
- **Tint a sprite with `source-atop`, NEVER `'lighter'`.** `lighter` paints
  transparent pixels too, so an affinity wash lights the sprite's whole
  bounding box as a glowing square. (Cost a real bug; the fix is one line.)
- **The announce queue is kinded and prioritized (AFT-004).** Every card
  carries a `kind` (boss 5 > trial 4 > objective 3 > region 2 > info 1);
  'boss' and 'trial' are SINGLETONS (freshest replaces). Launch hygiene goes
  through `clearAnnouncements(keepKinds)` — a gauntlet round jump keeps only
  the trial notice. `drawAnnounce` yields while paused and while a reveal
  runs. Never bypass `setAnnounce` to place a card.
- **Boss rounds open on the REVEAL SCENE (AFT-002).** `beginBossReveal` from
  the shared build/wake/summon paths — one contract for sentinels (trio),
  legendary, mythic, secret. Combat is frozen (update() gates on `G.reveal`),
  the 512px portrait (`AETHERFALL_ART_REVEAL`; the skin's own sprite
  elsewhere) is never obstructed, the info panel lives BELOW the art, tap
  skips the hold but hostile sim resumes only after the fly + HUD-lane dock,
  with `enemyShotCD ≥ 1.2` grace. A docked boss (`G.revealDock`) reads from
  the HUD lane and carries NO floating nameplate. Reveals are DORMANT under
  the suite (`window.__SUITE`) — the AFT-002 test opts in; keep it that way
  or 50+ boss-timing tests shift.
- **Text containment goes through `fitLabel` (AFT-001).** Shrink to a
  readable floor, then ELLIPSIZE — never rely on fillText's maxWidth squish
  alone; world-anchored labels clamp on-screen. Zones come from `uiZones()`;
  `?zones` draws the dev overlay; the gate's mobile scenes ASSERT every
  fitted label inside the viewport. Secondary copy collapses before primary
  shrinks (objective readout first; the modifier chip yields to a live
  objective banner). The three top banners add SAFE_T themselves (they draw
  outside drawHUD's translate).
- **The oath rides `OATH_CH` channels (AFT-017), not one alpha.** tint / rim
  / aura / fitting scale / fitting opacity / radiant blend / rune count each
  have a per-form curve; LIGHT's radiant SOURCE is earned (base → 45% blend →
  full at Form III); the ceremony RESOLVES the oath onto the new hull.
  Reduced-effects stills pulses but keeps material progression. All washes
  source-atop.
- **Saves ride the versioned bundle (AFT-006).** `exportBundle` /
  `validateBundle` / `applyBundle` (state.js): imports never write an unknown
  key, never accept a checkpoint that fails `migrateCheckpoint`, always
  snapshot `storeKey('preimport')` first; every region checkpoint refreshes
  `storeKey('autosave')`. `STORAGE_HEALTH` (setup.js) is surfaced truth —
  blocked storage announces RUNNING UNSAVED once. Note `migrateCheckpoint`
  rejects lvl<4 BY DESIGN (checkpoints only exist from region boundaries).
- **Modes share one wave generator.** `buildLevel` (state.js) branches on
  `G.mode`. When touching fire / serve / the loss condition, keep all three
  working: the shooter modes (`!== 'classic'`) spawn NO ball, skip the
  "0 balls → loseLife" gate (you only die to enemy fire), and fire from
  `shipY()` (junkie) — every "where is the player" check must use `shipY()`,
  not `PADDLE_Y()`.
- **ACE pressure is PATTERN COMBINATIONS, never sponges (AFT-023).** On
  hard only, r3+ volleys may ride a heavy spearhead with two micro
  escorts (`P.escorts` — priced into `patternThreat`, inside the threat
  budget); micro swarms run +2 pellets. The massive siege shot enters at
  r6 (12%, 1.15s telegraph) before tightening at r7 — never a one-stage
  cliff. Ordinary-stage durations ride a RISING curve (`lateWaveMul`
  from r2 at +17%/region; junkie reinforcements 1/2/3/4 waves by act,
  late packs up to 20) — sequential depth, never more simultaneous
  actors (≤26 cap untouched).
- **Enemy fire is TYPED and effectiveness-aware.** Each shot carries a `type`
  (firing mon's) and renders in that colour. `SHOT_CLASSES` keeps visual size,
  collision size, interception HP, and threat independent; micro / standard /
  heavy / massive volleys are budgeted by `starThreatCap`. Rank is explicit
  (`attackRank` / `elite`) and NEVER inferred from maximum HP. Vs the player's
  `playerType()`, a resisted normal shot is DEFLECTED; heavy fire pierces the
  resist. Every landed projectile costs exactly ONE life on Adventure — type
  advantage changes feedback, never surprise damage. Boss projectile kinds are
  keyed by species in `BOSS_PROJECTILE_KIND`; typeless legacy shots stay neutral.
- **Thin enemy fire must stay visible without dishonest collision.** Micro shots
  keep an 8px art radius, 3.5px collision core, long dark/bright tracer, and
  render-only multipliers in `ENEMY_SHOT_DRAW_SCALE`. Caterpie-family `stinger`
  and electric `needle` silhouettes must retain their white spine and outline.
  Never grow `hitR` merely to match visibility art.
- **AETHERFALL enemy fire is LIT, not stamped (owner, 2026-12-12: "the fire
  from the enemies looks very 2d").** Under `livingArtOn()` the
  `drawProjectiles` enemy loop draws `drawLitEnemyShot` instead of the relic
  PNGs (those stay the PLAYER's bolts — the two families no longer share art).
  Each shot is a baked volume in the house light (key light top-left in
  SCREEN space): white-hot core, form shade, energy fresnel + key-light rim,
  specular glint, soft down-right drop shadow, baked halo; blades (needle/
  stinger/lance/crystal/leaf) are two lit facets with the white spine + near-
  black outline on top; heavies/massives get a bigger halo, plasma swirl,
  molten core and a breathing glow (dropped at rung ≥2 / reduce-flash). The
  trail is ONE baked tapered streak per colour (`litTrailSprite`: dark under-
  band + element glow + hot thread) stretched along the velocity. Because the
  light must not turn with the shot, `litShotSprite` bakes each (kind, colour,
  radius, class) at `LIT_SHOT_BUCKETS` (16) rotations and draws the residual
  turn — silhouette angle exact, light within ±11°; the Map is flushed past
  `LIT_SHOT_PX_CAP`. Per shot per frame: 2–3 drawImages, never a gradient or
  shadowBlur. Silhouettes come from `litShotPath` (the engine's shapes; only
  ember/comet/droplet lead with the round head). Render-only: hitR/r/update
  untouched. The pokemon skin keeps `enemyShotSprite` bit-identical. Check
  `gallery.html?skin=aetherfall` after any change here.
- **CLASSIC takes no enemy fire at all (2026-07-20 calm redesign).** The
  paddle is never shot at — the whole enemy-fire director is skipped in classic
  and `spawnEnemyShot` no-ops (see the classic-mode bullet up top for the full
  list of guards). So the deflector-core / wing-armor system, the 8-shot wave
  ceiling, and `absorbHit`-vs-fire are all DORMANT in classic (the code remains
  for the shooter modes; `classicCoreHalf()` still exists but nothing reaches
  it). If you ever reintroduce a classic threat, it must be OPT-IN and loud —
  the owner's rule is "calm, no fire coming at you." Suite: 'classic calm'
  proves zero director fire + zero gun over a long window incl. a boss.
- **Upgrade-web luminance means installability.** Only nodes in the current
  three-choice draft use a lit badge, white halo, and literal `OPTION N` tag.
  Owned nodes are steady, reachable nodes muted, locked nodes very dim; tapping
  an unavailable node may add the dashed inspection ring but must not brighten
  its fill/icon. Keep all node types routed through `treeNodeVisualState` and
  preserve the strict `TREE_NODE_ALPHA` ordering.
- **Every theme is a full SONG, composed by a deterministic arranger
  (AFT-031).** `buildMusicPattern` builds intro / verse / varied verse /
  chorus / bridge / final chorus (64–79s loops) from each theme's own
  `ADVENTURE_MUSIC` signature plus its `MUSIC_SONGS` entry (form, chorus and
  bridge progressions, voices). No randomness in composition; `ADVENTURE_MUSIC`
  stays byte-identical (the dist builder string-swaps it); heat layers at
  schedule time. A new theme needs a `MUSIC_SONGS` entry and must pass the
  suite's song-structure assertions (sections present, 60–90s loop, chorus
  above the verse, determinism). Nobody can hear it in this environment —
  render previews (`audioUseContext` + an OfflineAudioContext, `afconvert`
  to .m4a) and send them to the owner before changing musical character.
- **The menus speak their own sound language (2026-12-12).** Menu taps no
  longer borrow gameplay sounds: `uiPressAt` plays `SFX.uiKey` for any
  registered control outside live combat, and input.js uses `uiSelect` /
  `uiOpen` / `uiClose` / `uiBack` / `uiToggle` / `uiDeny` / `uiLaunch` for
  navigation (`SFX.power` is kept for reward moments only). Shooting a shot
  down plays the soft, rate-limited `SFX.intercept()`. **The title
  song is a PLAYER SETTING** (owner: "change it up, depending on the mood
  that I'm in"): `SETTINGS.menuSong` (storage-stable) holds a `TITLE_SONGS`
  key, cycled by the TITLE MUSIC row on the GAME settings page — `'menu'`
  (the orchestral OVERTURE), `'menuHeroic'` (IGNITION), `'menuDark'` (DEAD
  ORBIT), and the mood series `'menuTide'` (AETHERTIDE, lydian wonder — the
  one that sounds most like the game), `'menuRift'` (RIFTRUNNER, dorian
  rush) and `'menuHearth'` (HEARTHLIGHT, a calm hearth). The owner liked
  HEARTHLIGHT's sound ("not so plinky, more musical") and AETHERTIDE's
  drive ("not how piercing it is") and called the answer "the basis for the
  overhaul of the soundtrack" — so five WARM options followed:
  `'menuTideWarm'` (WARM TIDE) and `'menuHearthSong'` (HEARTHSONG) are
  re-voicings of those two (`revises` — same tune for a fair A/B),
  `'menuEmber'` (EMBERWAKE), `'menuLantern'` (LANTERN ROAD) and
  `'menuSkyhall'` (SKYHALL) are new. The warm rules the suite enforces on
  them: melodies sung by the WARM patch family (`epiano`/`clarinet`/
  `cello`/`softhorn`/`choir`/`softarp`) never bell/marimba/pluck/glass,
  `glock: false` (no chimes on the chorus peak), `theme.tone` (a darker
  melodic roll-off, ≤5 kHz), the FELT kit (`MUSIC_KITS[9]`: quieter round
  kick, no beater click, dark soft hats, half crash), and a melody summit
  ≤ A5. All of these options are additive and inert for every realm song.
  `audio-lab --mix` prints HARSHNESS too (hf = energy above 3.5 kHz). `MUSIC_MENU`
  (audio.js) is now only the DEFAULT — **EMBERWAKE** since the owner's
  "emberwake works well" (DEAD ORBIT before it) — and the fallback for an
  unknown stored value (`titleSongKey()`). `menuSong` is stored ONLY when
  the player picks (no boot-time write); `migrateMenuSong` drops the first
  build's auto-written 'menuDark' once (the `menuSongV: 2` marker keeps a
  real DEAD ORBIT choice), and `titleSongCycle()` makes the row's first
  tap step on from the default; the song rides the title scene
  key, so a change on the title screen restarts on the new song. Never
  rename a song key; a new title song joins `TITLE_SONGS` and must pass the
  suite's song checks. Every title song lives outside `ADVENTURE_MUSIC`,
  which stays byte-identical (the suite pins its hash). `node tools/audio-lab.js` renders previews
  (`--song … --from chorus --secs 40 --out x.wav`, then `afconvert -f m4af
  -d aac`) and the full loudness table (`--mix`); musical changes go to the
  owner as recordings before they ship.
- **THE WARM SCORE (AETHERFALL, 2026-12-12).** EMBERWAKE is the basis of
  the whole soundtrack: `AETHER_SCORE` (audio.js) is an overlay keyed by
  realm index that `songSpec()` applies whenever `aetherScoreOn()` (skin ≠
  pokemon). It re-voices all nine realm songs (a FEATURED warm voice per
  realm — epiano / flute / clarinet / cello / warmsaw / strings / ocarina /
  softhorn / horn — cello/horn/choir choruses, no chimes, the felt kit 9, a
  4.6 kHz roll-off, an octave drop where a realm sang above ~F5) and the
  nine boss songs on the SKYHALL template (felt WAR kit 10, a low cello
  ostinato, soft-horn stabs, heat layers that add WEIGHT — a low horn an
  octave below, a cello harmony — while `toneHeat` opens only to 6.6 kHz).
  Every patch it may use is in `AETHER_WARM`; the suite asserts it, and
  pins the pokemon edition's 18 pattern outputs by hash. `ADVENTURE_MUSIC`
  is untouched — never edit it to change AETHERFALL's sound; edit the
  overlay.
- **Music is original and scene-authored.** `ADVENTURE_MUSIC` contains nine
  exploration identities and nine boss overrides. A regional change must vary
  more than pitch: preserve unique scale/motif/rhythm/voice signatures, and do
  not add ripped recordings or recognisable melodies from commercial games.
- **Classic is brick-only; Blaster may mix a STATIC wall with flyers.** Classic
  must never create free flyers, dives, or attack reinforcements. Where Blaster
  has both populations, flyers NEVER overlap the wall.
  `G.blocksStatic` (`!hasBoss`) skips march/descent/sway. `flightGeom`/
  `clampOpen` place patterns so they can't enter the grid rect (square loops
  AROUND it; open patterns stay in the band BELOW). **After any flyer-geometry
  change, re-run the overlap-count assertion (must be 0).** The `test.html`
  suite covers this (flyer↔wall AND flyer↔flyer).
- **Flyers NEVER overlap EACH OTHER either — in every mode.** The separation
  solver (update.js, 8 passes after the flight loop) runs for all modes now; in
  the walled modes it shoves any flyer its pushes nudged INTO the wall rect
  (`G.gridRect`) back out — WITHOUT touching the `square` pattern that loops
  legitimately AROUND the wall (don't reintroduce a "clamp to the below-band"
  here — it crushes `square`). Every squad (wall + stream) draws a UNIQUE band
  slot (`nTotal`, state.js) so two flocks never share a center. **ONE clean
  flock early, more later:** junkie squad count ramps `1 + ⌊regionsIn/2⌋`;
  patterns are curated CLEAN (the `kinds` unlock list front-loads non-self-
  crossing formations — ring/oval/lane/square, then fountain/weave/snake… —
  and defers center-crossing curves to later regions).
- **Junkie: tight, HIGH, non-overlapping flocks.** Small flyers, patterns
  shrunk ~55%, airspace floor high (~42%→56% late) so the low band is the
  ship's. Squads periodically run maneuvers (`G.maneuver`: scatter/surge/raid);
  raids are capped out of the ship band.
- **Junkie waves are AUTHORED encounters, never random overlays.**
  `JUNKIE_CHOREO` (state.js) names one motion FAMILY per region × stage; every
  squad's pattern/anchor/phase/role rides ONE shared clock via `G.encounter`
  (family, act 1–3, actBeat establish/escalate/climax). The controller
  (update.js) runs formation-level morphs (breathe/swapCy/bloom/eclipse/
  orbit/blend) and ONE attack group at a time (two from Galar). Junkie BOSS
  waves never use the legacy guard grid: two mirrored wing arcs tethered to
  the boss (`br.guard`), which compress/reform through teleports (Mewtwo's is
  deferred 0.5s for anticipation), swap sides in phase 2, and counter-rotate
  as boss-centered orbits in phase 3. Reinforcements reuse the wave's theme +
  family (`G.waveThemeObj`). The test suite asserts all of this.
- **The ENCOUNTER DIRECTOR owns stage pacing (M3).** Every junkie non-boss
  stage runs an authored beat script: `REGION_GRAMMAR`/`encounterScript`
  (data.js) → `G.director` (buildLevel) → `updateDirector`/`runBeat`
  (update.js). A beat fires ONCE at a `p` (alive/baseline progress) or
  `afterPrev` (seconds after the previous beat) trigger, in list order.
  Beat actions reuse existing machinery only — bonusFlock / raid / surge /
  recovery / finalPush. **Regions must read differently by GRAMMAR, not by
  bigger numbers.** `G.director.threatMul` (× `starThreatCap` via
  `directorThreatMul()`) is the one knob for *simultaneous* threat —
  recovery eases it, surge/finalPush raise it; never stack blind danger.
- **Objective families may change the WIN CONDITION (M3).** `G.objective`
  (`ENCOUNTER_OBJECTIVES`, data.js) + `updateObjective` (update.js) +
  `drawObjectiveBanner` (render.js — an objective must always be readable
  from a UI cue, not just an announce card). SURVIVE holds the wave open
  via a clear guard, keeps the swarm dense with reinforcements, and on
  completion DISPERSES survivors into fleeing crossers and zeroes
  `G.reinforce` so outlasting ends the stage instead of spawning a grind
  wave.
- **`br.crosser` entities live OUTSIDE every formation system.** Bonus
  flocks and dispersing swarms have no flight slot: excluded from the
  separation solver, the overlap invariants, the shooter pool, the
  `blocksStatic` position snap, the dramatic slow-mo, AND the level-clear
  condition. Never let a crosser hold a wave hostage.
- **`br.friendly` (M3 protect objectives) = crosser exclusions PLUS two
  rules:** player fire passes through (laser loop `continue` + a
  damageBrick guard — no damage, no pierce spent, no lastHit, ever) and
  enemy shots CAN hit it (3 `fhp` heart pips, shot consumed; the
  collision runs only while a live friendly exists). Enemy targeting is
  a REDIRECT of every 2nd aimed micro volley — never additional shots
  (threat budget untouched) and never heavies (interception stays the
  counterplay, dodging stays the player's). A fainted friendly sets
  `O.failed` — the clear guard ignores done OR failed objectives, so a
  failed protect wave reverts to a normal attrition clear. Friendlies
  render with the ally-pink ring + heart pips and must never enter
  formation/solver/overlap systems.
- **The auto-fire assist VENTS; it never overheats itself (AFT-022).**
  `G.autoVent` hysteresis in update.js: lift at `AUTOFIRE_VENT_HEAT`
  (0.87), accelerated per-mode cooling (`autofireVentCool` — duty-matched
  to the old overheat cycle; retune only with matrix evidence) down to
  `AUTOFIRE_RESUME_HEAT` (0.30 — the old post-lockout reset heat, which
  keeps the cool-barrel charge windows where they always were). Only the
  assist obeys the vent: manual taps, held fire and charges still ride to
  a real overheat, and the heat-fairness band is measured on manual fire.
  The FIRE pad face names the state (VENTING / AUTO COOLING).
- **A seeded launch is position-independent (AFT-022).** `resetRun` homes
  the paddle/ship to the fresh-boot pose — the serve ball is built at the
  paddle, and before this a seeded daily/trial launched mid-session served
  from wherever the LAST run parked it (same class as the `G.splashCD`
  stream-leak rule). Stage-to-stage buildLevel keeps the paddle put ON
  PURPOSE; only the run boundary homes. Suite-locked.
- **The STARFIGHTER edge clamp is the RENDERED footprint, not a constant.**
  `shipFootprintHalf()` (state.js) mirrors drawPilotRig's geometry — hull
  by form, oath halo, hardpoint-rack extent — and update() clamps with a
  14px margin. If the rig gains new fittings, extend the footprint too.
- **Must-read copy wraps; only identity labels may ellipsize (AFT-022).**
  `fitLabelWrap`/`wrapLinesNeeded` (render.js) — identical to fitLabel
  when the text fits at ≥min on one line, wraps up to maxLines floor-size
  lines otherwise. The reveal band (`revealBandExtras` — BOTH reveal
  branches), the results NEXT line, and the settings storage guidance ride
  it; instructions never vanish behind an ellipsis on narrow portrait.
- **Pause never mirrors.** Left-handed mode mirrors the LOWER thumb pads
  only; pause keeps the upper-right slot in every handedness (the
  upper-left column belongs to score/COMBO/RIFT KEY). Gate scene
  'left-handed-combat' + suite fixture guard it.
- **Charge has a full timing arc (M2).** `RESONANCE_WINDOW` (0.38s after
  the charge tops out) → resonant release (+25% power, +1 pierce, ×0.7
  heat). Past ~1.4s the barrel OVERCHARGES (heat outpaces cooling). The
  FIRE pad must always name the current point in that arc (% → RESONANT!
  → RELEASE! → OVERCHARGE). **Heat fairness is a tested invariant:**
  sustained spam overheats in the 5–10s band on Normal (~9.2s since 2026-12-16) and a
  fire-rate upgrade may only ever make that band KINDER.
- **Boss desperation channels are data-driven (M4) — all NINE finale
  legendaries AND all NINE mythicals carry the template.** The
  channel-open gate keys on a `BOSS_CHANNELS` entry + `!boss.secretBoss`
  ONLY — Mew VMAX shares `poke.id` 151 with Mew, so the `!secretBoss`
  clause is load-bearing (tested; never re-add a `!mythic` gate, never
  drop `!secretBoss`). Mythic signatures are sibling REUSES with params
  (`s.orbit.launchType:'column'`, `s.feather.home`/`swayAmp`,
  `s.gear.dripEvery`, `boss.sweep.image*`) — defaults keep every
  legendary bit-identical. A mythic must never clone its own gauntlet's
  legendary mechanic (cross-gauntlet reuse only). `BOSS_CHANNELS` (data.js) keys the
  low-HP channel per species with optional `params {count,w,gap,warnMul,
  bounce,color}`; `spawnChannelPunish` (update.js) dispatches the punish
  (`columns`/`sweep`/`clock`/`rain`/`pincer`) — all patterns ride
  `G.columnStrikes`, the single lane-danger primitive. The charged
  interrupt, 1.5s ×1.35 stagger, and cd 9 are UNIFORM template constants —
  never tune them per boss. Channel-open clears `boss.phaseT` for every
  boss: a desperation must never be uninterruptible. Every kit pairs a
  phase-1 NORMAL-FIRE answer with the charge-answer channel; the answers
  are 2-HP intercept shots on the deferred-shot lifecycle (siblings
  orbit/feather/gear/conduit/wisp/mote + ghosted stationary launchers),
  orphan-fizzling, never flyers. Species hooks that must not regress:
  Lugia TAILWIND (`G.gustDir` drifts bolts/micros in shooter modes only,
  NEVER moves the pilot); Dialga TIME DILATION (`enemyShotTimeScale()` on
  the deterministic `G.timeWarpClock` square wave — scale displacement at
  integration time, never mutate stored vx/vy); Zekrom conduits and
  Eternatus cysts BUFF the boss's own fire while alive (BOLT STRIKE +1
  column per conduit; toxic rain 7→9); Yveltal wisps HEAL by direct hp
  mutation (never damageBrick — ledger stays clean) clamped at the
  current phase's entry threshold; Lunala motes exist only during
  PHANTOM PHASE and 2 kills snap it; Koraidon afterimages ride
  `boss.sweep` drops (`imageDrops` rider — distinct from Rayquaza's
  instant-micro `wake` rider; the two must never be conflated).
  SENTINELS (round 1) run the GUARD/OPENING rhythm (M4 Round D): ×0.55
  damage behind a hex-ring tell, and the sentinel that just fired its
  typed special is OPEN for 2.4s (full damage, first hit ×1.2) — the
  scale lives in damageBrick gated STRICTLY on `subBoss`; `openT`
  mutates in update only. All 27 entrance styles have bespoke motifs in
  `drawGauntletEntranceFx` (strokes only — no gradients/shadowBlur).
  Practice: `jumpToGauntletRound(round, phase)` lands mid-band HP; the
  trial PHASE row and hit-testing share `trialLayout` rects. Music:
  `bossMusicHeat()` (audio.js, 0/1/2) is the ONLY phase→music bridge —
  keep it pure and keep `buildMusicPattern` phase-agnostic.
- **Armor and veil are a matched pair.** SHELL ARMOR rewards the charged
  shot; **SPECTRAL VEIL** (`br.specVeil`/`specVeilActive`, region 3+, ≤2
  spirit flyers) punishes charge-spraying — charged bolts phase THROUGH
  the shimmer (no damage, no pierce spent) while basic fire always lands.
  Keep both alive so neither weapon dominates a mixed wave.
- **A win must LOOK won: every clear passes through RESOLUTION → RESULTS
  (AFT-021 → M1).** The clear enters `G.state === 'resolve'`
  (`beginStageResolution`, update.js): hostile shots/telegraphs/strikes
  dissolve at the win moment, weapons disarm, survivors play a completion
  VERB (disperse / rescue / stand-down), pickups accelerate home, and the
  beat settles (`settleStageResolution`) only when the field is visibly
  empty (min hold 0.65s; 1.1s force-retire). `combatIsLive()` (state.js)
  is the structural guard — `loseLife` and `spawnEnemyShot` no-op outside
  live combat, so damage after a clear is IMPOSSIBLE, not just unlikely.
  `completeFinale()` and `statsEndLevel` run at the win moment (resolution
  entry), never at settle — hourglass mastery once evaporated because
  sibyls were counted after they flew away. Then `G.state === 'results'`:
  ledger readout + mastery objectives + medals over the captured ARENA
  PLATE (`captureArenaPlate` — a static, 0.6-dimmed world snapshot so
  nothing moves behind menus), ONE tap to continue (`advanceResults`,
  input.js — mouse, touch, Space, Enter, Esc; a 0.45s dwell gate stops the
  killing blow from skipping it). A pending act ceremony chains AFTER
  results, then the draft. Tests that expect the draft right after a clear
  must step through BOTH states (`skipResults()` in test.html). Medals
  persist in `pkbrk-medals` for REAL journeys only — trials/dailies/
  cheated runs evaluate and display but never save.
- **Screen surfaces have ONE owner (AFT-021).** Overlays register through
  `claimSurface` (render.js); the gate's scenes enforce no-overlap and at
  most ONE actor nameplate. `combatSafeRect()` is the combat viewport —
  boss-class actors CLAMP inside it on both axes; `activeCombatActor()`
  picks the single actor that carries the local nameplate/bar while
  co-actors ride the ROSTER RAIL; sealed/bound/stood-down actors are never
  "active" and never eat player fire. Shooter trials open under a 1.8s
  `G.engageHold` briefing hold (enemy CDs floored) so the trial card is
  READ, not shot through.
- **Player-weapon time is ONE clock (AFT-021).** Named domains in
  update.js: hostile slows (Chill/Slow-Mo/TIME DILATION) ride
  `hostileScale`/`enemyShotTimeScale`, cinematics ride `cinematicScale`,
  and `weaponScale()` == `settingsScale()` — nothing hostile or cinematic
  may EVER scale player projectiles or charge. Touch charge credits from
  the PRESS (`TOUCH_CHARGE_HOLD_MS` promotion back-credits the hold), full
  charge lands at 0.85s in flight (1.10s in BLASTER) on every input and frame rate, and pause/
  visibility-loss DISARM a held charge (`inputNow()`, input.js).
- **Finale/boss work is MEASURED, not guessed (AFT-021).** `sovereignHp()`
  (state.js) composes `FINALE_WORK[region]` × `FINALE_WORK_MODE[mode]` —
  the two vectors MULTIPLY, so retune them together, never one alone.
  Boss-class actors (`isBoss/subBoss/mythic/secretBoss`) are EXEMPT from
  the hp≥900 unkillable-scenery convention. `journeyDmgMul()` grows the
  baseline weapon with the journey so late finales price against real
  DPS. Any new shield source must route `tryShieldGain(source)` (per-stage
  income budget; denials convert to score) or it escapes the economy.
- **Sprite kinematics live in update(), never render.** `updateSpriteKinematics`
  smooths `vvx/vvy/bank/face/animPh` with dt (60 Hz == 120 Hz); facing flips
  only after ~150 ms; gaits come from species `MOTION_PROFILES` (data.js,
  serpentine/heavy/quadruped/biped overrides) with type as fallback. Difficulty rides ONE
  smooth journey curve in `diff()` (smoothstep over the 9 regions: ×0.78
  opening → ~×1.1 middle → ×1.4 finale — replaces the per-act steps); the
  act boundary plays the evolution ceremony (`G.ceremony`, drawCeremony).
  **Clearing stage 27 on a real run ends the campaign**: `beginEnding()`
  (state.js) → `G.state = 'ending'` (THE NINEFOLD DAWN, drawEnding) — it must
  NEVER silently roll into level 28. The completion record (`pkbrk-victory`)
  is written before the sequence plays and the checkpoint survives; the old
  28+ loop lives on only as the explicit TIME SPIRAL choice
  (`beginTimeSpiral`). Trials/dailies keep the classic loop.
  Progress is NEVER wiped by knockout or game over: the latest region checkpoint
  remains available through CONTINUE. The pause screen hides
  an ornate ✦ CHEAT CODES panel (CHEAT_ITEMS, data.js) — using it sets
  `G.cheated` and the run's best score is not recorded.
- **Nothing flies/attacks as a framed brick.** `bareMon(br)` gates this. Bare
  mons (flyers, divers, junkie flyers, bosses) FAINT; boxed bricks card-shatter.
- **Every region finale runs an AUTHORED FORMAT under the FINALE DIRECTOR
  (AFT-020, 2026-07-24).** `FINALE_FORMATS` (data.js) defines nine
  three-beat formats — ladder / relay / siege / hourglass / circuit / hunt /
  rite / raid / chase, one per region in campaign order; only region 1
  keeps the classic ladder. `finaleProfile()` resolves the region's format
  plus skin copy from `SKIN.finaleProfiles` (both skins author all nine);
  `G.finale` carries live state (beat/beatT/beatClocks/meter/mastery/coda);
  `updateFinaleDirector` (update.js) dispatches per format. `G.gauntlet`
  survives as the ladder-family ROUND ADAPTER (raid bypasses its controller
  and clear guard). Rules that hold in every format: multi-actor fights
  share ONE threat budget; each actor contributes at most ONE defensive
  rule (the `damageBrick` tail gates); Sovereign rules are one sentence on
  the teach→tell→commit→resolve→recover arc (the universal charge interrupt
  is no longer the default answer outside the ladder); mythics take varied
  roles — only the ladder keeps "mythic = last health bar"; finale mastery
  (clear/countered/mastered) improves the VICTORY DRAFT (4/5-card hands +
  a pinned mastered reroll), never permanent rank count; `completeFinale()`
  settles mastery + crests and MUST run before `beginEnding()` on stage 27.
  Positional objectives may never hold an emptied board hostage (bells
  stand down after a 10s empty grace; undercard fails on an empty pool) —
  the clear guard ignores done OR failed objectives, and coda holds ride
  `G.finale.codaHold`. Phase-jump practice and the legacy three-round specs
  target region 1, the forever-ladder.
- **The region-1 ladder keeps the classic gauntlet contract** (`gen.gauntlet`,
  data.js): sub-legendaries → the legendary (dormant until round 2,
  `br.dormant` parks it off-stage) → the mythical (`br.mythic`: 0.82×
  legendary HP in STARFIGHTER, legacy 0.6× elsewhere, with species-specific
  movement, fire, and signature ability). Sub-legendaries (`br.subBoss`)
  fire aimed 3-shot fans; evolved elites (`br.elite ≥ 2`) fire AIMED heavy
  bolts; only the unevolved rank-and-file keep the classic straight bolt.
  Junkie separation is EASED (per-rider sepX/sepY: fast build, ~0.4s
  release) so a kill never snaps neighbours; riders float in one by one
  (`flight.entering`, excluded from solver+tests). Other formats reuse
  these actors under their own directors (relay vows, siege colossi, raid
  captains…) — build blocks live in `buildLevel`'s gauntlet section.
- **Boss presentation is mode-specific.** BREAKER finales use oversized,
  moving **boss bricks** (`drawBossBrick`) and brick guards; BLASTER and
  STARFIGHTER use bare legendaries (`drawBossMon`). Phases ride `br.phase`
  (set in `damageBrick`): **three phases at ⅔/⅓ HP everywhere EXCEPT
  STARFIGHTER gauntlet legendaries, which run TWO phases with their one
  transition at 50%** (`phaseCount`, state.js — mythicals keep ⅔/⅓ in every
  mode). Each transition fires a shockwave with one readable escape spoke,
  applies a 0.78s damage gate, and the final phase (last stand) summons a
  minion ring + faster, wider fire — which means a junkie legendary's
  biggest mid-fight spectacle lands at exactly half health; a player can
  read it as the kill (2026-09-01 owner report), so a finale Sovereign's
  actual FALL must always get its own readable beat before the next scene
  takes the screen. Boss abilities keyed by id in `BOSS_ABILITIES`; regular
  volleys are also authored per species by `spawnBossFire`.
- **A phase turn is a MORPH, never a snap (owner, 2026-12-12: "more of a
  morph instead of just suddenly shifting").** In AETHERFALL
  (`livingArtOn()`) every Sovereign, mythic, BREAKER boss brick and the rift
  secret turns over `BOSS_MORPH_DUR` (0.95s, render.js): an onset glow, a
  seam of light rising feet → crown masked to the body (old rim above, new
  below), auras/armour crossfading, colours easing, one swell that settles.
  The 0.78s phase gate holds a soft dip (≥0.84) — the old 35% ghost flicker
  is kept ONLY for ghost abilities (`br.morphGhost`, Lunala's veil). Ring /
  breath / sentry spin ride `bossClock` (accumulated, so a faster phase
  never jumps them). PRESENTATION ONLY: damageBrick writes the stamps
  `br.morphAt/morphFrom/morphGhost` and nothing reads them but render;
  rigged bosses pose two extra half tiles (old rim + white seam) in the
  prepass only while a morph plays; seam masks bake through one 160px
  scratch canvas (no per-frame gradients/blur); reduce-flash = a calm
  crossfade. The pokemon edition keeps its frames. Suite: 'PHASE MORPH'.
- **Wave ecology.** Each wave draws ONE habitat (`pickWaveTheme` → a curated
  `HABITAT_PACKS` pack or a `TYPE_CLUSTERS` fallback) via `themedPool`, so
  Pokémon that belong together appear together, spanning evolution tiers. Pack
  ids are constrained to their region's roster — `verify-assets` + the test
  suite catch stragglers. Evolved species are bigger + tankier elites.
- **Progression is TWO connected loops (AFT-009R, 2026-07-24; the draft
  CADENCE re-cut by AFT-024 — see the STAGE DIVIDEND bullet below).**
  ATTUNEMENT: `G.attune` fills by normalized contribution
  (`gainResonance`/`resKill`/`resBossDamage`/`resEvent`, state.js) —
  renewable `br.reinf`/crosser kills pay NOTHING (anti-farm, tested).
  **Since AFT-024 a completed level does NOT open a draft**: hands arrive
  once per STAGE CLEAR and banked levels widen them instead. Hands 1–3 are CURATED (where `mergesOn()`, stage 2's hand is `mergeOpeningHand()` and the roller steers from there)
  (weapon trio → support trio → deepen-or-branch); later hands ride the
  roller under the FOUR-PATH CAP (`ownedPathN < 4` in rankedCont —
  grandfathered saves keep every owned path). THE AETHER FORGE
  (`G.forge`, `forgeActions`/`forgeChoose`, update.js) is the ONLY
  realm-finale decision: Refine (mastery-sized hand — AFT-020's reward
  survives here) / Link / Evolve / Reforge, unavailable actions OMITTED,
  ≤3 recipes per focused step, one decision per realm. The constellation
  is a NON-INSTALLING JOURNAL (cards are the one install surface; the
  list view + filters + ??? silhouettes ride `treeListEntries`,
  input.js). FOCUS CHARGES (`G.focus`: 2 start, +1/realm, cap 3) are the
  reroll currency; REFORGE refunds only `webRegressibleLeaves()` tiers
  (a transformation can never break) and banks a level. Checkpoints are
  schema v5 (attune/focus/reforge; v1–v4 accepted forever, arc derived
  from the build); `syncAttuneToBuild()` covers trials/dev grants.
  KNOCKOUT NEVER UNINSTALLS — it costs HALF the loose res + all banked
  levels + 1 Focus and retries (half-res is the AFT-023 spiral-breaker). Every draft surface draws `draftCardModel` (the five-tag card
  anatomy). Suite + gate scenes (stage-dividend, forge-menu) lock all of
  this.
- **A DECISION SURFACE WAITS FOR THE PLAYER — it never auto-advances
  (AFT-026).** The state-'upgrade' breather ("no draftable upgrades left →
  brief breather, then straight on", update.js) must except every live
  decision, and it now excepts `G.forge` explicitly: the Forge's action
  MENU legitimately has NO dealt hand (`G.upgradeChoices` is null until
  `forgeChoose`), so the old `!G.upgradeChoices` test silently ate the
  realm's one decision 2.2s after it opened — for every player, every
  realm, from AFT-009R until the owner reported it. Any NEW surface that
  presents choices without pre-dealing `G.upgradeChoices` must be added to
  that guard. **Test the IDLE, not just the pick:** the defect was
  invisible because the gate scene screenshots a hand-built state, the
  suite called `forgeChoose` synchronously, and the baseline bot answers
  on the first tick — nothing ever let `update()` run while the menu sat
  undecided. The suite now idles 5 sim-seconds at the real
  clear→results→Forge flow.
- **THE STAGE DIVIDEND owns draft cadence (AFT-024, 2026-07-27) — one
  guaranteed draft per stage clear, and NOTHING interrupts combat.** Every
  ordinary stage clear deals a hand at the results beat
  (`dealStageDividend`, state.js, called from the clear block in update.js);
  every realm finale opens the AETHER FORGE instead. A campaign is
  therefore exactly **3 decisions per realm — 2 stage hands + 1 Forge, 26
  per journey** — and the interval RISES for free because stage durations
  do (20-32s early → 34-65s late). RESONANCE no longer decides WHEN a hand
  arrives; it decides HOW WIDE it is: banked levels widen the stage hand
  (3 base, +1 each, cap 5) and the surplus rolls forward, priced against
  `attuneStageCap()` (55 ordinary / 100 finale) via `attuneNeed` (38, +4).
  The mid-wave presentation path is GONE — `attuneSafeNow`,
  `presentAttunementLevel`, `resumeFromAttunement`, `G.attuneLive` and the
  AFT-023 pacing clocks were all removed with it. **Never re-introduce a
  draft that opens during live combat** — that was the defect this
  replaced, and the suite asserts a full bank cannot open one. **THE ONE
  EXCEPTION is THE QUICK PICK (pacing step 4, owner-approved 2026-12-12):
  two fixed points in the whole game — the break between the two
  mini-rounds of stage 1 of realms 1 and 2 in the flight game
  (`QUICK_PICK_LEVELS = [1, 4]`, junkie only).** When the opening formation
  falls and a reinforcement flight is still owed, the clear block runs
  `advanceQuickPick` (update.js): hostile shots, telegraphs and lane strikes
  dissolve and a held charge disarms on the first frame, and after 0.55s of
  EMPTY field (no live brick of any kind — a bonus crosser must have left —
  no shot, no telegraph; a falling pickup holds it up to 3s) a TWO-card hand
  opens through the ordinary draft sheet (`G.quickPick`, `draftCardModel`,
  effect pills, the route panel from the second one on). It is a fixed sim
  point, never a resonance event (a full bank still cannot open a draft); it
  is never widened, never rerolled (`rerollDraft` refuses), spends no banked
  level, and counts as a presented hand — the curated opening continues
  from it (`G.qpFirst`, `rollAttunementHand`: quick pick = IMPACT + RELIC
  first ranks, stage-1 hand = the unowned weapon ranks + the first shield,
  stage-2 hand = support trio, then deepen-or-branch — keep VOLLEY in a
  curated hand: without it the measured builds were weaker). The pick resumes the SAME stage
  (`resumeQuickPick` — never `buildLevel`), proves itself (`beginProve`), and
  only then does the second mini-round spawn (a draft freezes `update()`, so
  nothing may be mid-entrance behind it). Once per stage per run
  (`G.qpTaken` — a knockout retry never deals another, so dying cannot farm
  it); nothing about it is saved (the realm checkpoint is written at stage
  entry, before it — schema v5 untouched); never in BREAKER, BLASTER, the
  daily or BOSS RUSH. It is in the AFT-026 breather guard and DORMANT under
  the suite unless `window.__SUITE_QUICK` (older fixtures clear level 1 by
  hand). **Do not add a third point, and do not let resonance, a timer or a
  kill count open one.** THE LATE ROUNDS (pacing step 5) deliberately carry
  NO mid-stage hand: a round break is a breath, not a decision — the plan's
  cadence wants decisions per minute to FALL late (about 2.5/min in realm 1,
  under 1/min from realm 7), and a longer stage earns a WIDER hand instead
  (`attuneStageCap()` = 55 + 15 per round past the first; an authored
  round's riders pay resonance — `br.rnd` — while SURVIVE top-ups and bonus
  flocks still pay nothing). `stageRounds()`/`quickPickLevel()`/`roundInfo()`
  (state.js) are the hooks.
  A campaign in the flight game is therefore 28-29 decisions (26-27 + 2). A finale
  KNOCKOUT deals a RECOVERY HAND (banked resonance cashed in, capped 2
  per stage) over the already-built retry: it installs via
  `resumeRecoveryDraft` (never `buildLevel`, which would undo the AFT-023
  round resume) and it DROPS any armed reveal — **a draft freezes
  `update()`, so an entrance armed behind one can never finish.**
- **THE LATE GAME IS FOUGHT IN ROUNDS (pacing step 5, owner 2026-12-12:
  "in later rounds it makes sense to have multiple rounds of three and three
  rounds of bosses").** From realm 4 the flight game's ordinary stages run
  `LATE_ROUNDS[realm index]` (state.js) — flights per round: realms 4-5 two
  rounds `[2,2]`, realm 6 `[2,2,2]`, realm 7 `[2,1,1]`, realms 8-9
  `[3,3,2]`; round 1's first flight is the opening formation and a tall
  phone's one owed flight joins round 1. `G.round = {n, plan, left, breathT}`
  is built by `buildLevel`; flights INSIDE a round chain at once (as
  reinforcements always did), and when a round's last flight falls the clear
  block runs `advanceRoundBreak` (update.js): stray fire dissolves, the HUD
  pips step, the field is EMPTY for `ROUND_BREATH` (1.2s) — play never
  stops, nothing opens, pickups keep falling — then the next round's first
  flight arrives under ONE top-lane strip (`ROUND 2/3`). Depth is
  sequential: never more simultaneous actors, the ≤26 cap and every threat
  budget untouched, no new `gameRand` site (the break is sim-time only; the
  pip flare alone rides the wall clock). **A stage whose OBJECTIVE is its
  win condition has no rounds** (L10 escort, L14 lanes, L17 defend, L23
  undercard — completing the objective still ends the stage; the goal pill
  is its cue), and realms 1-3 keep the quick opening's shapes. **Every
  finale reads BOSS ROUND 1/2/3** from its three authored beats
  (`finaleRound()` = `G.finale.beat + 1`; `startFinaleBeat` flares the pip)
  — formats, mastery, the Forge and the knockout resume are untouched. The
  cue is `drawRoundCue` in the HUD breadcrumb line (phones: right end of the
  crumb, which steps down through shorter authored forms before it may
  ellipsize; wide: under the title) — never mid-screen. Rounds belong to the
  STAGE: trials, resumed checkpoints and the Time Spiral meet the same
  rounds; the daily is BREAKER (none); BOSS RUSH plays only finales (BOSS
  ROUND pips, armory unchanged) and its flight records carry `rev 2`
  (`RUSH_REV` — an earlier-revision record is shown as EARLIER BEST and
  replaced, never raced; bump it whenever a mode's finale work moves).
  Nothing is saved (schema v5 untouched): a knockout in round 2+ resumes AT
  that round (`G.roundCkpt`, `resumeStageRound` — the rebuilt opening
  retires silently, paying no kills, score or resonance), the
  ordinary-stage sibling of the finale checkpoint. Late flight Sovereigns
  carry more work through `FINALE_WORK_MODE.junkie` (realms 4-9: ×1.3, 1.25,
  1.25, 1.1, 1.15, 1.2 — measured ceilings: at ×1.3-1.6 the L24 raid and
  the L27 chase turned weak builds into 12-25 knockout spirals; do not
  raise the last three without nine continuous journeys of evidence).
  Two guards came out of the same measurement and must stay: (1) **the
  flight game's finale drift is BOUNDED** (`G.fy ≤ 16% of H` in junkie,
  update.js) — row<0 actors are exempt from the danger line there, so the
  "whisper of pressure" descent was unbounded and a long finale sank its
  bosses below the ship, where no shot reaches (an unwinnable stall,
  present before this work); (2) **SOVEREIGN MERCY has a second half**:
  from the 3rd knockout on one finale the retry also opens under a seeded
  ward (`tryShieldGain('mercy')`, one per knockout past the second, max 2 —
  a seed source, outside the income budget). Suite: 'LATE ROUNDS'; gate
  scenes 'late-round' and 'boss-round'.
- **THE OPENING IS FAST AND PLAIN (pacing steps 3-4 + THE INTRODUCTION
  SCHEDULE, owner 2026-12-12: "fewer things interrupting the game and coming
  on screen as explanations towards the beginning… a lot of people will just
  be playing it for the first time").** Four rules. (1) **One table owns the
  on-ramp:** `INTRO_SCHEDULE` (data.js) gives the absolute level at which
  each mechanic, director beat and pickup kind may FIRST appear in the flight
  game; `introOpen(key, lvl)` is the only gate and `introNewAt(lvl)` lists a
  stage's lesson (the Field Guide may read it). Level 1 is fly + fire and a
  quick pick; level 2 adds SHELL ARMOR + the charged shot and nothing else
  (no condition, no ward objective, no raid card); level 5 the raid; 7 the
  veil; 8 the first objective; 10 ROCK TOMB cover; 11 the realm condition;
  13/14/16 the surge, final push and bonus flock — at most ONE new mechanic
  and one new pickup kind per stage (suite-asserted), full variety by realm
  5. Retune by editing the numbers, never by adding an `if (lvl …)` at a
  call site. (2) **The schedule belongs to the STAGE, not the player:**
  trials, checkpoints and the journey meet the same level, so seeds stay
  comparable; BOSS RUSH plays only finales (nothing there is gated) and the
  Time Spiral is past every entry. It gates the flight game ONLY — BREAKER,
  BLASTER and the daily are untouched. **A gate never moves a `gameRand()`
  draw:** gated code spends the draws it always did, then declines to act
  (the condition roll, the drop roll, the orb's position). The ONE
  player-keyed gate is the secret Rift: `G.riftOpen` (fixed in `resetRun`,
  open under the suite) keeps shards and the courier away from a brand-new
  player's first realm (`pilotFreshSession()`). (3) **The first two realms
  are short:** level 1 is two matched mini-rounds (the second flight is
  `EARLY_FLIGHT` — a short flight of unevolved rank and file, also on level
  2), the first two flight Sovereigns carry 25% less work
  (`FINALE_WORK_MODE.junkie`; BREAKER/BLASTER rows untouched), an ordinary
  clear in realms 1-2 goes STRAIGHT to its hand with the results as one
  header strip (`earlyResultsMerge`, `G.resultsStrip`, `resultsStripLine` —
  the results are still built, medals included; dormant under the suite
  unless `__SUITE_MERGE`), and a Forge with exactly one possible action
  opens its hand directly (`afterResultsDestination`). (4) **Measure the
  opening in PLAY seconds:** every pick stamps `L.pickAt` (`statsUpgradePick`)
  and `?pace` draws the readout (seconds since the last upgrade, count,
  first-upgrade time, picks in the first 3:00; `PACELOG.table()` in the
  console) — ask the owner for it before retuning the first five minutes;
  bot times are not human times. Early stages swing ±50% by seed for the
  autopilot: probe with `BASE_SEEDX=-b|-c|-d BASE_ONLY=A-sweep-J0…` at BOTH
  1280×900 and 412×775 before moving a number.
- **THE VOYAGE sits between realms, after the Forge (2026-12-12).** Every
  post-decision level advance goes through `enterNextStage()` (state.js):
  build + serve exactly as before, then `beginVoyage()` holds the built
  stage behind `G.state === 'voyage'` for ~3s (a tap / Space / Enter / Esc
  skips it after a 0.3s dwell — the owner's choice). A NEW level-advance
  site must call `enterNextStage()` after its `rushArmoryNext()` check,
  never a bare `buildLevel` + `serve`. It is pure presentation over a stage
  that is already built and checkpointed: `update()` returns on its first
  line while it plays (no `G.time`, timers or `gameRand`; only `musicTick`,
  so the new realm's song starts under the map), so checkpoint, RNG stream
  and sim are bit-identical with and without it (suite-asserted). It plays
  only on real AETHERFALL journeys entering stage 1 of realms 2–9 — never
  in trials, dailies, BOSS RUSH, the Time Spiral, stage 27 (the ending owns
  that) or the pokemon edition — and is DORMANT under the suite unless
  `window.__SUITE_VOYAGE` is set. `drawVoyage`/`voyageLayout` (render.js)
  use kit primitives and baked sprites only, run on `G.voyage.t` (the
  screenshot freeze holds), reduce-flash draws one still arrived frame;
  `'voyage'` is its own `uiSurfaceKey` (rank 6.5) and voyage → live uses
  the doors transition.
- **A finale knockout resumes at the furthest ROUND/BEAT/SEGMENT reached
  (AFT-023).** `G.finaleCkpt` records beat advances (`startFinaleBeat`)
  and raid segment resolutions; the knockout branch rebuilds, then
  `jumpToGauntletRound(beat)` (ladder-family) or `resumeRaidCheckpoint`
  (raid — segment states + the Seraph's segment-entry HP fraction)
  fast-forwards under `G.finaleResume` (beat resonance is never re-paid).
  Earlier rounds stay won; the current round restarts at its own entry.
  The checkpoint lives exactly as long as its finale (buildLevel drops it
  on any other level) and is NEVER persisted — a stored-checkpoint resume
  restarts the realm as before. Trials and dailies share the contract.
  Post-hit protection: every survived hit floors enemy/boss fire CDs at
  1.6s; a knockout retry opens with 2.5s invuln + 2.2s fire grace.
  SOVEREIGN MERCY: from the 3rd knockout on one finale the boss pool
  eases 8%/defeat (floor −25%) via `G.finaleCkpt.kos` — deterministic,
  never persisted, gone on clear or leave — and (pacing step 5) the retry
  opens under one seeded ward per knockout past the second (max 2).
- **Progression: paths + mastery + checkpoints.** Drafts advance the same
  6-path × 4-tier tree (two distinct offense paths; PRISM owns type-matchup mastery); junkie re-skins tiers as
  Pokémon items (`JUNKIE_ITEMS`). **The old BOND utility spoke is the
  ORBITAL RELIC returning-glaive WEAPON since AFT-007 (2026-07-23)** — path
  key `bond` and tier keys `magnetize/bond/fortune/revive` unchanged; the
  bond web (bridges/fusions/apex 'e' sector) keys off relic events via
  `webRelicProcs`; the displaced perks are BASELINE item drift, RESEARCH
  drop yields, the AEGIS-capstone lives, and medal-scaled score
  (`G.medalScoreBonus`). Relic damage is `meta.source 'relic'`, `noMega`,
  and deterministic (no `gameRand` anywhere in its flight). **Every tier must stay live in all three
  modes** — tiers carry an optional `sdesc` (shooter-mode text, `tierDesc`)
  and mode-aware wiring: shields ABSORB a lethal hit on the player in every
  mode (`absorbHit`, update.js — never regress them to floor-line-only),
  Momentum/Rally charge Mega off blaster hits/kills in the shooter modes, and
  upgrades never widen the shooter hurtbox. IMPACT is the heavy/charge path —
  its `demo` tier (SPLASH CHARGE) makes charged shots detonate for AoE
  (`chargeSplash`, update.js). As paths cap, every mode fills empty offers
  with forever-stacking `STACK_ITEMS` (`G.stacks`). One counted badge per
  owned path/stack category docks as a fixed wing HARDPOINT chip under the
  junkie pilot (stable slots, never crossing the sprite); paddle modes show tiers
  on the build rail. Runs auto-save at each region (`saveCheckpoint`/
  `RUN_CKPT`); knockout and true game over retain the latest checkpoint.
  Rerolls spend FOCUS CHARGES since AFT-009R (no per-screen freebie). The
  draft cards lead with the upgrade name + a big description; **VIEW BUILD
  opens the tap-to-inspect JOURNAL** (it never installs) — node rects come
  from `upgradeTreeLayout`, tap sets `treeSel`, `drawTreeDetail` explains
  it. Keep render + hit-test using the same `node(pi,ti)` rects.
- **The upgrade WEB is additive and graph-safe.** The 24 tiers are anchor
  nodes with unchanged keys; `WEB_BRIDGES`/`WEB_FUSIONS`/`WEB_APEXES`/
  `WEB_SATELLITES` (data.js; design: FUSION_APEX_PLAN.md) add 26 more —
  all additive `G.upg` keys (satellites reuse the stable `G.stacks` keys).
  Gates read REAL state: `webForm()` = `G.starterLvl` (NO PARTNER's drone
  and Pikachu's region-5 Raichu included). A bridge needs Form II + one
  owned node each side. A FUSION (15 — every path pair exactly once; the
  six former superskills kept their keys) needs Final Form (Form II where
  `mergesOn()`) + 3 ranks in
  BOTH paths + a capstone in EITHER + the bridge (adjacent pairs) + a free
  slot — **MAX 2 FUSIONS PER RUN**. An APEX (warmachine/celestial) needs
  stage 24+, two compatible installed Fusions, nine ranks across its three
  paths — **MAX 1 PER RUN**. These slot caps are the balance spine — never
  lift them. APEX IDENTITIES (AFT-023): WAR MACHINE is the faster,
  riskier apex — rail pressure rides the charged shot as damage
  (+45% at full bar), a full-bar spend vents as RAIL PLATING (1.3s
  grace), the gatling gains +15% at full pressure, meteors weight hard
  targets ×4 (one gameRand draw, stream-identical) and the Cataclysm boss
  sliver is 6% (cap 9); CELESTIAL is the safer apex whose ward re-arms on
  a 14s cooldown (`G.celCD` — full sectors WAIT; the update-loop poll
  releases them). The baseline enforces the identity (E-apex budget:
  warmachine faster; celestial never dominates both survival and dps). Knockout NEVER uninstalls anything since AFT-009R (it costs
  unspent resonance, banked levels and one Focus — and since AFT-023 a
  finale knockout resumes at the reached round, never the whole finale);
  `webRegressibleLeaves()`
  — which SIMULATES each removal against `webBuildLegal()` so a removal can
  never break a recipe — is now the REFORGE eligibility oracle.
  Checkpoints are schema v5 (attune/focus/reforge): `migrateCheckpoint`
  (state.js) accepts v1–v4 forever, NEVER throws, derives the attunement
  arc from the build, and grandfathers unknown-prereq nodes. `rollUpgradeChoices` deals Commit/
  Adapt/Explore (apex > fusion > bridge priority, ONE fusion/apex per hand,
  post-evolution guarantee, reroll anti-repeat, pity, low-health rescue,
  offense/non-offense guard); satellites only fill EMPTY slots. Proc
  hygiene: primed lanes/echoes/reflections never feed hit meters, meteors
  can't call meteors, fusion area damage passes `meta.noMega`. Classic
  stays ball-first (charge-released fusions fire on Mega activation there;
  wingmates intercept-only) and every mechanic reads `upgN(key)` at use
  time so removal shuts it down cleanly. The map addresses all 50 nodes (+3 merges)
  (`node`/`bridgeNode`/`fusionNode`/`apexNode`/`satNode` — render and
  hit-testing share the rects); locked fusions stay compact silhouettes
  until 2 ranks in both paths, connectors draw ONLY for owned/offered/
  selected fusions, and the detail panel states exact lock reasons.
- **Effects are PILLS, the draft shows the ROUTE, symbols are outlined
  (owner, 2026-12-12).** (1) An upgrade's effect copy that is a run of
  `' · '` clauses draws through `uiEffectPills` (render.js): one clause per
  pill, each on ONE line, flowed onto rows; the set shrinks together to the
  floor, a too-long clause wraps INSIDE its own pill, and if the set still
  cannot fit it falls back to prose — never a clause cut mid-phrase. Draft
  cards and both journal detail panels use it; a single sentence stays prose.
  New effect copy should be written as short `·`-joined clauses. On a phone
  journal sheet the rig-tell lines YIELD to the pills. (2) The draft sheet's
  spare room carries THE ROUTE (`drawDraftRoute`, rect `upgradeLayout().route`
  — phones: rows above the build strip; desktop/tablet: a cell row under the
  cards; short landscape and 5-card phone hands: none). It shows, for the
  focused offer, the next rank and the nearest transformations with exactly
  what is missing — `webRouteFor` (data.js) applies the offer to G.path/G.upg
  HYPOTHETICALLY inside try/finally and reads the real gates (Form, ranks,
  capstone, bridge, MAX 2 FUSIONS / MAX 1 APEX). It installs nothing, takes no
  taps, never touches gameRand or the dealer; undiscovered fusions stay `???`.
  (3) Every upgrade badge (`iconBadge`) bakes its glyph over a DARK OUTLINE,
  so a white symbol reads on gold/pale badges; glyphs are baked on their own
  canvas (their cut-outs no longer punch holes in the disc). Upgrade `icon`s
  name what the upgrade DOES (shell, twinbolt, blast, pierce, lens, glaive,
  recall, orbit, crown, meteor, vortex, implode, drones, squadron, bell,
  comet, hexwall, mirror, lance, gatling, bulwark, shieldregen, mystery) —
  never borrow a pickup/type icon that means something else. (4) The draft
  card's travelling selection ring (`uiSelRing('draft-card')`) is suppressed
  while the journal is open — it used to glide a box in the upgrade's colour
  across the journal whenever an offered node was tapped. Suite-locked.
- **An upgrade is SEEN four times: on the card, at install, in play, on the
  results (UPGRADE VISIBILITY, pacing step 1, owner 2026-12-12: "not obvious
  enough what upgrade you have and what it's doing").** All of it is
  presentation in ONE store outside G — `BUILD_FX` (state.js) — stamped on
  the wall clock, read only by render, never `gameRand`/score/meters/damage
  (suite: a seeded fight is bit-identical with `buildPulse`/`surgeMote`
  stubbed). (1) **THE BUILD STRIP** (`drawBuildStrip`, render.js) is the
  build's one fixed home: the band directly under the status row,
  RIGHT-aligned beneath the HP component — off the steering thumb, above
  the tall-phone boss ceiling, one band above the left-docked toast, clear
  of the dock. One icon per owned path with four rank pips, one per
  bridge/fusion/apex, one counted icon for mastery stacks; it replaced the
  status row's `BUILD n · m PATHS` chip (don't bring that back). An icon
  POPS (scale + baked aura + ring in its colour) when its upgrade ACTS:
  call `buildPulse(key, gapMs)` beside the mechanic (`procName` and
  `gainMega(…, src)` already forward to it via `PROC_UPG`/`SURGE_UPG`).
  It counts every trigger and rate-limits the pop per icon, so a per-hit
  passive is a heartbeat, never a strobe; the first three triggers after an
  install pop harder (the teaching window) and a new icon wears a NEW pip
  until its first stage is won. **A new upgrade or proc must call
  `buildPulse`** — a silent rank is a bug. Off the tall-phone lane a
  toast/notice that would land in the strip's band drops beneath it
  (`clearOfBuildStrip`); the strip is the fixed surface. `BUILD_FX.hold`
  pins its clock to photograph a pop (stub `buildPulse` in the same `--js`
  — the page's own loop keeps stamping). (2) **THE PROVING SHOT**
  (`G.prove`, `beginProve` from `enterNextStage`/`endVoyage`, `drawProve`):
  after a pick the built stage is HELD ~2.1s while the vessel performs the
  upgrade once against ghost targets, the badge flies to its strip slot and
  one card names it. It is the voyage's contract exactly — `update()`
  returns on its second line, so checkpoint, RNG stream and sim are
  identical with and without it (suite-asserted) — a tap/Space/Enter/Esc
  skips it after a 0.3s dwell and NEVER reaches the weapon, the boss reveal
  and the announce card wait behind it, and it is dormant under the suite
  (`__SUITE_PROVE`), `?dev` (unless `?prove`), automation and reduce-flash,
  where the old install badge plays. Recovery drafts and reforges never
  prove. Showcases key on `o.show` (path) × `tierIdx`; a new tier/web node
  gets one or falls to the badge-crown form. (3) **WHAT YOU WILL SEE**:
  `draftCardModel().see` (`upgradeSeeLine`, data.js — a tier's `see`, else
  its rig `visual`; a web node's `proc`) is the footer of every NEW/EVOLVE
  card, wrapped, never ellipsized; it takes the phone footer's one slot.
  (4) **No first rank is silent**: COOLANT's bolts trail cool blue and the
  heat ring/gauge wear a teal reserve band; ATTUNE rings the vessel with
  the pickup's draining band (its last third, past a tick, is the bonus);
  MOMENTUM sends a gold mote to the Surge meter per charging hit (≤8,
  rate-limited). Strokes only — no gradients, no blur. (5) **ONE LINE OF
  PROOF** on results (`upgradeProof`, state.js) for the newest install: a
  ledger share where the ledger attributes one, otherwise the COUNT of
  triggers (`BUILD_FX.n`), otherwise no line — never an invented number.
- **The upgrade web owns a real camera.** `treeZoom` starts at 1.15 desktop /
  1.30 touch and clamps to 0.65–1.85. Drag anywhere on the map to pan; wheel or
  two-finger pinch zooms around the pointer/midpoint. The − / + / FIT / FOCUS
  controls are part of the shared `upgradeTreeLayout`, so rendering and hit
  testing must remain camera-consistent.
- **Readability over density.** The ball/character must never get lost. Caps:
  `flyerBudget` ≤20, junkie squads ≤26, particles ≤450, rings ≤24. The ball's
  glow scales with `clutter`.
- **HUD information has fixed ownership.** Player health is one segmented
  `HP current/max` component plus the temporary on-hit bar—do not redraw the
  old separate life ring. Element copy distinguishes permanent PARTNER/PILOT
  types from timed POWER-UP/ITEM overrides. Mega always exposes percentage or
  remaining duration. Classic's region rule and type-matchup combat feedback
  live in dedicated backed rails, not over bricks. Brick corners are behavior
  top-right, type bottom-right, and damaged HP top-left. First-wave coaching is
  sequential (`G.coachStep`): aim during serve, high-ground goal after launch;
  STARFIGHTER has its own five-step first-install coach (`G.jCoach`,
  progression in update.js, pill in render.js, once-ever via `pkbrk-jcoach`).
  During live combat (`G.state === 'play'`) only `hero` announcements may use
  the centre card, and ONLY when a fire-free window covers them: boss-round
  reveals (entrances pause fire) and REGION INTRO cards (arrival waves grant
  a 3.4s junkie first-volley grace, state.js — keep card duration ≤ grace).
  Everything else renders as the compact top strip (`drawAnnounceStrip`), so
  no banner ever covers the pilot's lane under fire.
  The FIRE pad must always NAME its state — never a bare unexplained label.
  Since AFT-001 the pad FACE carries the SHORT state word (TAP / AUTO ON /
  charge % / RESONANT! / RELEASE! / OVERCHARGE / HEAT HIGH / COOLING) and the
  sub-line carries the clause (HOLD = CHARGE / Ns · LOCKED), so nothing
  squishes inside the circle at any buttonScale. All
  four safe-area insets (`SAFE_T/L/R/B`, setup.js) shift the HUD bar and
  corner controls; keep new top/edge-anchored UI behind them.
- **HAPTICS ARE A LANGUAGE, NOT A HIT COUNTER (AFT-026b).** All feedback
  routes through `hapticGate(kind, now)` (setup.js — a PURE function so the
  suite drives it headless; `haptic()` is the thin device wrapper). Two
  rules on top of the per-kind cooldowns: (1) **the hold owns the thumb** —
  while a charge is armed (`chargeHeld` OR a banked `G.charge`, so
  tap-toggle counts), the ambient kinds (tap/hit/break/item) are muted
  entirely, because autonomous weapons keep scoring through a hold and the
  charge ARC (promote → full → resonant) must stay legible; (2) **one noise
  budget** — those four ambient kinds share a single 450ms bucket, so build
  size can never raise the buzz rate. True warnings (warn/damage/boss/mega)
  ALWAYS speak, hold or not. A new haptic is either an arc/warning kind or
  it joins `HAPTIC_NOISE_KINDS` — never a fourth category that bypasses
  both rules.

- **Combat text never prints on itself (AFT-027).** `addFloater` refreshes a
  repeated call-out in place and settles new lines into free lanes;
  **score pops go through `addScoreFloater`** (a local burst of kills SUMS
  into one growing number — never call `addFloater('+' + pts)` directly).
  The kill combo calls out its TIERS (`COMBO_TIERS` 10/25/50/100 — floater,
  `SFX.comboUp`, HUD flare), never every Nth kill. All of it is
  presentation: floaters/rings/SFX/`G.freeze` hit-stop are wall-clock and
  sim-neutral — keep new juice on that side of the line (no `gameRand`, no
  sim-time, no score or meter changes) or the baseline moves.
- **Routine combat feedback is LIGHT, never words (2026-12-12).** Text is
  for instructions, objectives, score (`addScoreFloater`), combo tiers and
  true warnings only. The vocabulary lives in state.js: `glanceFx` (a
  resisted/deflected shot glances off grey-white), `shimmerFx` (ward and
  shield events hug the ship), `cueActor` (a type effect flashes the
  creature's own silhouette in its colour through the hit-flash path and
  AetherLife's flash/tint), `crackFx` + persistent casing cracks, `tickFx`
  (a step toward a proc) and `br.litT` (a charged bolt lights what it
  passes). Upgrade procs go through `procName(key, …)`: named ONCE per run
  (`G.procSeen`, reset in `resetRun` — the owner's choice), then a glint in
  the proc's colour; never `addFloater` a proc name directly. All of it is
  presentation: `br.cueT/cueC/cueD/litT/crackT` are written in update and
  read only by render, cosmetics use `Math.random`, nothing allocates
  gradients or sets shadowBlur. The suite's "light cues" test asserts no
  routine word reaches `G.floaters` and the sim is identical with floaters
  stubbed. A new routine call-out picks a cue, not a word.
- **THE FIELD GUIDE teaches by PAUSING, once ever (owner, 2026-12-12:
  tips "too long, too small, too brief… pause the game and let the user
  click through… default the tutorial, because no one will have played
  this game before").** `SETTINGS.tips` (default ON; ACCESS page row; the
  page's TURN TIPS OFF button) — the first time a non-hero, non-boss,
  non-trial card with a sentence would show in play/serve, `fieldGuideFrame`
  (state.js, called at the TOP of update(), before `G.time` ticks) opens a
  page instead: the frame freezes like a pause, the screen dims round a
  SPOTLIGHT on the card's subjects (`TOAST_MARKS`, or a lesson's
  `subject`), and a large card (`drawTipCard`/`tipLayout`, render.js —
  shared rects with `tipPress`, input.js) waits for a tap (0.35s dwell).
  Each lesson shows once ever (`storeKey('tips')`; switching the setting
  back on replays them). **The guide PACES itself** (owner, same day:
  "fewer things interrupting the game towards the beginning"):
  `tipSlotOpen()` — no page in the journey's first stage, at most ONE per
  stage, ≥`TIP_GAP` (40s) of live play between pages; a card that finds the
  slot shut slides by as the toast and its lesson stays unseen for later;
  the matchup notices teach once per RUN; event cards in `TIP_SKIP` never pause; the
  matchup lessons ride `fieldTip('super'|'weak', …)`. DORMANT under the
  suite (unless `window.__SUITE_TIPS`), `?dev` (unless `?tips`) and
  `navigator.webdriver` — gate scenes, seeded runs and the baseline never
  meet a page. Every in-game card also holds for a READING TIME
  (`readHold`: 1.6s + 0.3s/word, ≤7s, applied when it first shows in play;
  hero/boss/trial keep authored timing) and the toast type is 16/13px on a
  phone. Suite: 'field guide'.
- **A boss is never under the HUD on a tall phone (owner, 2026-12-12).**
  `combatSafeRect().bossY0` = the old ceiling + 80 on tall portrait
  (W<560, H>1.5W, shooter modes — geometry, never the input device, so the
  desktop matrix is untouched) and the clamp in update.js holds the DRAWN
  body (`max(w·1.15, h·1.9)·0.4`), not the hitbox, below it. In a live boss
  fight the toast is ONE line (its name) in the lane between the HUD row
  and that ceiling — never over the Sovereign.
- **Matchups show ON THE CREATURE; in-game cards DOCK; drops have DEPTH
  (owner, 2026-12-12).** Every super-effective / resisted / lens-pierced
  hit calls `effMark(br, kind, …)` (state.js): SUPER flashes the creature
  gold and floats two gold up-chevrons + an impact star, WEAK snaps a grey
  shield hexagon + one down-chevron (`drawEffMarks`, render.js — strokes
  over dark under-strokes, no gradients/blur, per-creature 0.14s gate).
  The matchup WORDS teach once a realm (`effTeach`). A cue now owns the
  colour of the hit flash it rides. In play AND serve every non-hero card
  is the TOAST (`drawAnnounceStrip`): left-docked under the HUD, ≤80% of
  a phone's width, medallion + name + ≤3 wrapped lines + a drain line,
  sliding from the edge (`toastSlide` — settled wherever `uiMotionLive()`
  is false, or gate scenes fail containment); `TOAST_MARKS` (keyed by card
  name) rings the card's subjects UNDER it and leads a dotted line to the
  nearest. The combat notice is a one-line toast in the same slot. Relic
  drops are baked bevelled medallions (`relicPlateSprite`, rune dark-cored
  so it always reads) that tilt to show a brass edge (`drawRelicTilted`)
  over a baked shadow + light trail (`dropDepthUnder`). Suite: 'matchup
  marks + toast + relic depth'.
- **The screen flash carries meaning by COLOUR (AFT-027).** Always
  `flashFx(t, 'r,g,b')` — never write `G.flashT` raw. Red (`FLASH_HURT`) is
  reserved for the player being hurt; a boss phase flashes in the boss's
  element, evolution white, Surge gold, a ward save cool blue. A weaker
  flash never recolours a stronger one.
- **BREAKER's wall GROWS with the journey (AFT-027).** The shared
  boxed-brick budget thins walls to make room for flyers — classic has none,
  so its walls were shrinking to 6–12 bricks and ~18s stages by realm 8.
  Classic ordinary stages build `3 + min(3, ⌊realm/2⌋)` rows (+1 CHALLENGE,
  ≤7, ≤`maxRows`) with their own durability curve (`CLASSIC_WALL_MUL`,
  capped ×2 by test — depth is more wall, never sponges). BLASTER walls and
  all finales keep the shared numbers; the suite asserts both. `npm run
  baseline` does NOT cover ordinary classic stages — retune from the probe
  method in the AFT-027 log entry, not from the matrix.
- **The service worker is an enhancement, never a dependency (AFT-015).**
  `sw.js` is network-first for html/js (deploys land immediately) and
  stale-while-revalidate for art; the DIST injects a version + precache
  list. Registration (main.js) is refused under `?dev`, test/gallery,
  automation and localhost unless the URL carries `?sw` — the gate asserts
  ZERO registrations and runs a real offline-boot check on the dist. Keep
  every URL RELATIVE (both sites live under a Pages sub-path) and keep icons
  OUT of `art/aetherfall-production` (the 708-WebP art gate counts that dir — 690 + the 18 realm plates).
- **BOSS RUSH is a trial on the campaign's economy (AFT-027 / AFT-014).**
  `startBossRush()` = `resetRun(3, true, { rush: true })` + ONE object,
  `G.rush` (null otherwise; never touches `gameRand`). Between finales the
  flow is Forge → RUSH ARMORY 1/2 → 2/2 → next finale: the skipped ordinary
  stages still pay their real `dealStageDividend` hands through
  `rushArmoryNext()`, which every post-decision `buildLevel` site calls
  first — **a new level-advance site must call it too**, and `buildLevel`
  is never forked. The clock (`G.rush.t`) runs only in live play/serve;
  knockouts add a fixed +20s on top of the finale-checkpoint resume. The
  record (`storeKey('rush')`, in `EXPORT_SKIN_KEYS`) is written only by a
  complete, uncheated rush; everything else keeps trial semantics. It is
  the one trial that plays act ceremonies (`!G.trial || G.rush`) so the
  Forge sees the real partner Form.
- **Scenery is layered and baked (AFT-027).** Each scene has a FAR range
  (`drawFar[scene]` → `bgFar`) behind its landmarks plus per-stage weather
  (`AMBIENT_STAGES`), cloud banks and baked celestial bodies; both scenery
  canvases are cropped to their content rows (`cropToContent`) and drawn
  through ONE entry, `drawSceneryLayers(c, par)`, which is also what the
  rung-3 plate bakes. New backdrop detail belongs in the sky or the lower
  ~35% of the screen, hazed toward the horizon colour — never brighter or
  more saturated than gameplay actors. Scenery randomness is its own seeded
  PRNG / `Math.random`, never `gameRand`.
- **MEASURE AT A PHONE (AFT-029).** The owner plays on a ~412×775 phone and
  the balance matrix only ever ran at 1280×900 — a phone was fielding half
  the riders and squads overlapped on most stages before anyone looked.
  `BASE_VP=412x775 BASE_QUERY=touch BASE_ONLY=A-sweep-J npm run baseline --
  --label <x>` is the phone probe; `tools/shot.js --vp 412x775` is the phone
  eye. Any layout, population or pacing change gets both. On tall phones
  (`W < 560 && H > 1.5·W`) lattice squads stand in up to three RANKS
  (`F.rowDy`), the floor starts at 50%, and unseated riders are owed to the
  reinforcements (`G.reinfBonus`) — never cut a phone's roster to fit.
- **Every settled flyer is solved; nothing is exempt (AFT-029).** Authored
  choreography used to skip the separation solver and overlapped on most
  stages. The solver is warm-started, takes the solve exactly unless the
  offset is growing (only GROWTH is eased), and clamps riders on-screen.
  Build-time feasibility does the heavy lifting so the solver rarely has
  to: nested rings keep a sprite gap, rings seat what their minor axis
  holds, phalanx slots have a floor (`F.cell`), and a reinforcement rank
  arrives only into FREE AIR. The suite flies all eighteen ordinary
  STARFIGHTER stages at phone and desktop size — a new formation family or
  morph must pass it.
- **One panel language (AFT-029).** Every menu, sheet, card, chip and dock
  draws from the kit at the top of render.js (`UI` tokens, `uiPanel`,
  `uiButton`, `uiChip`, `uiEnter`, `uiStage`): dark panels with a hairline
  edge and at most one accent bar, ONE solid primary action per surface,
  ink/sub/mute text, gold = reward, red = danger only, no neon outer glows
  (one hero glow per screen at most), four phone type sizes. A new surface
  that invents its own boxes is a regression.
- **Nothing is flat, every control answers, every screen change travels
  (interface depth + motion, 2026-12-11).** Owner brief, from his photo
  project: "every single button has some animation, every time the screen
  changes there's some transition, and not much is flat." He chose a blend
  of two mockups (smoked glass + physical keys; the four playable
  directions are at https://claude.ai/artifact/NHjWSnuv1CacjzgJR3nQt3) and
  explicitly REJECTED heavy drop shadows under buttons — a key sits on a
  2px lip, never a slab. This amends AFT-029: the kit is still the one
  panel language, but its primitives are LIT. `uiPanel` = lip + fill +
  top-lit form shade + bright top edge; `uiButton` = a key that travels
  down and lights on press, pops back, lifts under the mouse, and idles
  (a glint across a primary, a spark along a secondary's top edge);
  `uiSheen`/`uiInset` are the glass of a large card and a recessed
  window; `uiStage` carries two drifting colour fields. The form shade is
  ONE shared unit gradient stretched at fill time (`uiShade`/`uiFillV` — a
  gradient resolves through the transform current at `fill()`, the path
  does not), so depth allocates nothing per frame. Motion: `uiTouch`
  registers a control's rect each frame, input.js reports the press
  (`uiPressAt`/`uiRelease` — they only record), and because actions fire
  ON PRESS the outgoing screen is snapshotted and leaves in a transition
  (`uiSurfaceKey` → `uiFrameBegin`/`uiDrawTransition`: a menu step recedes
  or drops away, a launch parts like doors with the game already live
  behind them, a draft fades). Live combat is ONE surface — nothing
  transitions mid-fight. `uiLens`/`uiSelRing`/`uiEase` make selections,
  tabs and switch knobs travel; `uiSince`/`uiPop`/`uiSheet` bring an
  overlay forward (`dim()` draws in the base transform so the scrim
  still covers the screen under a popping sheet); `uiSlab` gives a
  hand-coloured box the kit's lip, shade and lit edge. ALL of it is wall-clock presentation: it writes nothing back
  and never calls `gameRand` (suite-asserted). Transitions, entrances and
  lens travel are DORMANT under `?dev` (unless `?motion`), the suite,
  reduce-flash and the screenshot freeze, so gate scenes and measured
  frames are settled frames; `UIM.hold` pins the UI clock to photograph a
  transition mid-flight. A new surface draws from the kit, registers its
  tap targets (`uiHit` + `uiPressGlow` for a card that is one target), and
  has an entrance — a hand-drawn flat box is a regression.
- **In AETHERFALL the flight mode is called AETHERFALL (owner,
  2026-12-11).** A lexicon rule renames STARFIGHTER there; the engine key
  stays `junkie`, the pokemon edition and all docs/tests keep STARFIGHTER
  as the mode's working name. Any new player-facing string that names the
  mode must pass through `lex()` or a lexicon-walked table.
- **Readable on a phone, and never under the thumb (owner, 2026-12-12).**
  "So much of the text is too small, light, gray and difficult to read…
  things that appear in the middle of the screen, your finger is on top
  of." Four rules came out of it. (1) **Phone text baseline:**
  `textBaseScale()` (setup.js) lifts every UI font 15% on a portrait phone
  and 8% on a landscape phone through the SAME single font interception as
  TEXT SIZE (the slider multiplies on top; desktop is 1×). Scaling is
  exact — the old "skip a string that matches a previous output" guard is
  gone (10px → 11.5px, and 11.5px is itself a standard size), so **never
  read `ctx.font` back**: use `ctx.save()/restore()`. (2) **A floor:**
  `fitLabel` never shrinks below 8 (≈9px on a phone) — it ellipsizes; if
  must-read copy then truncates, give it room or wrap it, don't lower the
  floor. (3) **Readable greys:** `UI.sub`/`UI.mute` and the old hand-picked
  greys were lifted so secondary and tertiary text clear 4.5:1 on the
  lightest panel (suite-asserted) — don't introduce a dimmer text colour.
  (4) **The top lane:** on a tall touch screen everything that must be READ
  during play — the announce strip, hero cards, the coach, hint pills —
  sits in `uiTopLaneY()` right under the HUD (hero cards in the upper
  third). A steering hand covers the middle and lower screen; the old
  "low band between the formation and the ship" was exactly under it.
  Mouse play and short landscape keep their old placements. The system's
  reduce-motion setting also switches the UI transitions off.
- **The hand is a series of KEYS and THE SHOWCASE does the reading (owner,
  2026-12-13: "use more of the blank space up at the top", then "it should
  just be a series of buttons and when you tap each one all of the
  information appears big and bold where it currently is… it feels
  duplicative").** Every hand — stage dividend, quick pick, recovery, rush
  armory, secret, Forge steps — shares `upgradeLayout()` (input.js). On a
  tall phone (`L.keys`) the offers are compact KEYS (`drawDraftKey`: badge +
  kind tag + name, NOTHING else) in a two-column grid at the thumb, an odd
  last key spanning the row, never under 44px. Above them ONE lit panel
  (`L.show`) owns all the copy, in sections that tile it: the HERO
  (`L.hero` — medallion, tag, rank pips, path · rank, the name large), the
  BODY (`L.body`, `drawDraftBody` — the effect as big pills, the see-line
  wrapped to three lines, the delta, the synergy), WHERE IT LEADS
  (`L.route`, `inset`) and the BUILD RAIL (`L.meta`, `drawBuildRail` — six
  paths × four rank pips, the rank the offer would fill breathing, FOCUS at
  the right). **Nothing is printed twice** — a key never carries effect
  text, and the showcase never repeats on a key. The showcase reads ONLY
  what the player chose (`draftFocusIndex`: the selection, or the mouse's
  hover): until then its subject is YOUR BUILD (installed ranks listed, one
  quiet "tap an option" line) and INSTALL stays PICK A CARD. The selected
  key is the kit's lit tile + travelling ring + a check, and it always
  NAMES its upgrade (never colour alone). The journey is one compact line
  (`drawJourneyMini`) sharing `L.ctx` with the prompt. The FORGE MENU keeps
  its described rows (a tap there chooses at once, so the row must say what
  it does) under a YOUR BUILD hero. Desktop and short landscape keep full
  column cards (each card is its own showcase — also no duplication) under
  the rail, with the journey folded into the rail on desktop. The layout
  deals the hand's REAL size (2–5). The showcase takes no taps, installs
  nothing, never calls `gameRand`, writes nothing back (suite-asserted,
  with the no-overlap sweep for hands of 2–5 at every viewport).
- **Two faces, one rule (the type system, owner 2026-12-12: "the letters
  just run into each other… too many words on the screen").** Orbitron is
  a wide DISPLAY face; below title size, and at weight 800–900, its strokes
  close into a bar. `typeResolve` (setup.js, inside the one font
  interception) therefore sets anything under 15.5px effective in the
  device's UI sans (`TYPE_LABEL_FAMILY`) at a calmer weight with tracking,
  keeps Orbitron for 15.5px and up (900 only from 20px), and applies a
  matching canvas `letterSpacing`. Code still asks for
  `'800 10px Orbitron, sans-serif'` everywhere — never hardcode the label
  family at a call site. `fitLabel` picks the face from the size it was
  ASKED for and holds it while shrinking (`TYPE_FORCE`), so sibling labels
  never mix faces. And **fewer words**: a button carries one line on touch
  (no "TAP ANYWHERE" / "NEXT · …" sub-lines), the setup header is the task
  alone (the step bar shows the step), an oath card is its name + three
  words, a difficulty card is name + HP pips + one tone word, the step-2
  recap has no ability sentence, a phone draft card has one footer line,
  and the results flavour quote is desktop-only. Before adding a second
  line of copy to any control, ask whether the screen works without it.
- **STARFIGHTER flies over a deep stage (AFT-029).** In junkie the scene
  wash is near-opaque with the realm accent in its lower third, landmarks
  take off (`flightLift()`), and the star field streams OVER the wash. All
  render-only. New backdrop work for shooter modes starts from that deep
  stage — never return to a bright daytime sky behind the actors. The
  phantom-notch guard in `resize()` (browser chrome ≥ the top inset ⇒
  `SAFE_T = 0`) is what keeps the HUD at the top inside Android browsers.
- **AETHERFALL flight flies OVER its realm (FLIGHTSCAPES, scenery.js;
  look per realm in docs/REALM_LOOK_GUIDE.md; 2026-12-12).** A realm's look
  is ONE painter, `FLIGHTSCAPES[i] = function (k)`: baked strips that tile
  vertically (`k.layer(name, spec)`, `k.wrap`) and scroll down at far/mid/
  near speeds (7/22/64 px/s at 775 tall, ×1.25 on stage 3), plus optional
  `animate` events and an `eye` for the Sovereign silhouette; weather goes
  in `FLIGHT_WEATHER[i]`. A realm without a painter draws exactly as
  before; it is skin-gated and junkie-only. Bakes use seeded `sRand` only —
  never `gameRand` or `Math.random` (suite-asserted); per frame is
  drawImage with source rects, no gradients or blur. The CALM ZONE (x
  18–82%, y 12–62%) belongs to FAR alone; other layers are edge columns
  ≤18% of W or bands below 62%. Fills stay under the guide's caps (far
  ≤22%, mid ≤16%, near ≤9% lightness; the accent is for lights only).
  Airborne, `flightBasePlate()` merges sky + wash into one screen so a
  realm adds ~0.45 screens; rung 2 drops `thin` layers, rung 3 freezes all
  into `backgroundPlate()`, reduce-flash stops scroll and events. The
  Sovereign silhouette is baked INTO the flight `bgWash`
  (`fsWashSovereign`) — never its own full-size layer. Known, not fixed:
  `bgGen` carries +100 in flight, so `ambientRecipe`'s stage reads 0 there
  (challenge weather never showed in flight); `FLIGHT_WEATHER` takes its
  stage from `G.level` instead.
- **ORBIT JUNKIE (`js/junkyard.js`, skin `junkyard`) is the Space Junkie
  edition (owner, 2026-12-22: "get closer to the feel of that game", then "the
  ships are way too pixelated… bring it into a modern polished flare").** A
  reskin on `base: 'aetherfall'` that also brings its own ordinary flight
  waves: ONE small species per wave, moving in lines over black, a ship fixed
  to the bottom, a one-line status HUD with GUN TEMPERATURE. Finales keep
  AETHERFALL's formats, upgrades and free flight. Rules: (1) AIR is the look —
  its riders carry `flight.free` and skip the separation solver, so spacing
  lives in the paths: `seatChain` picks the gap that threads a self-crossing
  curve (suite-asserted through `SKIN.formationAt`; a picture that has broken
  apart is `loose` and may overlap). (2) Waves are a pure function of
  `G.encounter.t`, never `gameRand`. The first flight of each slot follows the
  1995 game's own fourteen waves (bug line, ghost rings, marching jellies, one
  wide ellipse, the smiley that falls apart, the V, the triangle…). (3) No
  explanation cards, conditions, armour or matchup marks in ordinary waves
  (`introMute`, `quietStages`). (4) Art is SMOOTH and lit: sketches in a ±50
  box through `kit`, baked by `bake` (house light, rim, halo; dark subjects get
  a stronger halo) — never pixel art, never traced from the 1993 sprites; only
  the status font stays bitmap. (5) Late stages grow by `moreFlights`,
  `waveFire(lvl)`, gold-ringed captains and swooping divers, never by a denser
  screen. Measure with `BASE_SKIN=junkyard` on `npm run baseline`. (6) WORLDS
  are presentation only (names, ships, creatures, sky, shot colours): element
  and numbers come from `CLAN`, so one balance sweep covers them all. The
  public worlds are `js/junkstories.js` (STAR FRONTIER, OLD TALES, DRAGON
  PEAKS): our own designs or old folklore only, never a name or design from a
  film, show, book or game in copyright. An optional `JUNK_WORLDS` global adds
  a private pack; never put that file inside this folder, because `build-dist`
  copies all of `js/`.
- **THE MERGES (owner, 2026-12-22: "it just gets to be more of the same in
  the upgrades" · "constant upgrades that are interesting and exciting").**
  Two weapon families at rank 2 become ONE new weapon: SCATTER CANNON
  (VOLLEY + IMPACT, a cone, half damage per pellet near and 30% far), CHAIN
  BOLT (VOLLEY + PRISM, bolts jump to two more targets), BLADE RING (RELIC +
  AEGIS, orbiting blades that cut shots and strike). `WEB_MERGES` (data.js)
  is the table, `js/merges.js` the whole weapon module (sim on top,
  presentation below). Rules: (1) `mergesOn()` = AETHERFALL + junkie only —
  every hook reads it, so pokemon, BREAKER and BLASTER are untouched.
  (2) No form gate and no slot cost: a merged pair counts as ONE family in
  `familySlotsUsed()`, so a new slot opens; one merge per family; a ready
  merge is ALWAYS dealt (hand or Forge) and `recipePull` steers hands toward
  the open recipe. (3) With merges on, the 15 fusions open at Form II
  (`fusionForm()`, about realm 4); MAX 2 FUSIONS / MAX 1 APEX are unchanged.
  (4) Secondary hits carry `meta.sub`: they never feed counters, meters,
  echoes or relays, and only the centre pellet can intercept wide — more
  pellets must never mean more procs. (5) The sim half never calls
  `gameRand()`; the drawing half reads the sim and writes only `MFX`. All
  merge art is baked (0.05-0.2ms and ≤0.35 painted screens a frame at a
  phone); rungs and reduce-flash thin it, never the sim (suite-asserted).
  (6) Taking one plays the merge show (`drawMergeProve`, the proving shot's
  contract: frozen sim, tap skips). (7) Merged builds are priced by
  `mergeWaveMul` (realms 4-6 ordinary HP ×1.2) and the `junkie` entries of
  `FINALE_WORK_MODE_RING` (realms 2 and 6). A fourth merge is a table row,
  a sim hook, a mount, a show and a baseline group-M pair (merge vs
  `-plain`). Suite: 'MERGES'; gate scenes `merge-*`.
- **REALM PLATES + JOURNEY REWARDS (the cinematic overhaul, 2026-12-15).**
  `js/realms.js` (`REALM_ART`, `RealmView`) draws a painted plate per realm
  (`art/aetherfall-production/realms/*.webp`, portrait + `-wide`) behind
  menus, the voyage and play in AETHERFALL — but a realm with a FLIGHTSCAPE
  painter keeps its scrolling flyover in the flight game (`drawBackground`;
  today realm 1). `js/cinematic.js` holds presentation-only layers (CinemaFX
  bursts, engine trails, brick fissures, vessel MOUNTS, Sovereign HP halo,
  hunt crown) — none may touch `gameRand`. Skill windows (`G.tech`, update.js
  tail): flight GRAZE → next hit ×1.32 (×1.5 with IMPACT + PRISM), BLASTER
  rhythm VENT + CORE BREAK, BREAKER PERFECT return (+18% ball damage). **No
  ball steering in BREAKER** and **no hidden late-stage damage ramp** (both
  removed in review: the calm game is the player's aim, and a ramp that
  trials skip cannot be measured by the matrix). The docked toast stays the
  in-play card (the breadcrumb takeover was removed), realm songs carry no
  chime lead, and `bossMusicHeat()` stays the only music-heat bridge. THE
  CROWN HUNT is opt-in on the voyage map (`huntOffer`/`acceptHunt`/
  `payHunt`, state.js) and rides the v5 checkpoint as `hunt`.
- **Enemy motion is ONE clean move per body, and it is measured (AFT-028).**
  The owner's "they feel drunk" was layered, unrelated motion. Rules that
  hold now: a rider HOLDING FORMATION is upright (bank deadzone, cap 0.07
  rad) and animates on its squad's clock — only a committed move (dive,
  crosser, entrance) leans; a formation body has ONE patrol (the shaped
  lateral glide in the encounter controller, throb locked 2:1) and a rotary
  family's rotation replaces most of it; **never spawn riders onto slots
  tighter than the separation solver's minimum distance** (reinforcements
  are a rigid `'rank'` lattice for exactly this reason — a pack the solver
  must shove every frame is the drunk look); every authored move starts and
  ends at rest (the dive's three smoothstep beats, the feathered maneuver
  envelope, the draining solver offset). The solver is WARM-STARTED in every
  mode; the walled modes take its output exactly (easing it blobs). The
  suite's AFT-028 test measures velocity snaps as per-frame second
  differences — add any new mover to it. Dive timing is balance: the HANG at
  the low point is what keeps BLASTER finales in band (log §6).
- **A hit is felt in the DRAW, never in the sim (AFT-028).** Bare flyers
  flash their own white silhouette, recoil along the shot (`br.kx/ky`) and
  squash — render-only fields. Never paint a shape over the sprite's centre
  (the old grey disc read as the enemy lurching to its middle) and never
  let hit feedback write `bx/by`.
- **AETHERFALL characters are LIT, not stamped (living art, 2026-12-10).**
  Owner feedback "looks too flat" → `drawLivingSprite` (render.js, gated by
  `livingArtOn()` = aetherfall only; pokemon stays bit-identical) gives
  flyers, Sovereigns, the pilot rig and the vessel-select hero a baked drop
  shadow, ONE light layer (lower-edge form shade + a key-light rim made of
  the sprite's OWN brightened pixels — a white rim bleached thin parts
  grey), and a periodic alloy sheen. The light stays top-left in SCREEN
  space (a baked variant per facing). Bakes are per sprite canvas in a
  WeakMap (96px actors / 256px portraits) and rebake when aetherart bumps
  `cv._artVer` on a production-art upgrade. Shooters gather across their
  telegraph (`lifeWindup`, read from `G.telegraphs`) and lunge on release
  (`br.firedAt`, a presentation-only stamp set where a telegraph resolves);
  Sovereigns breathe. Drop shadows drop at `effectsLevel() >= 2`; the sweep
  stops under reduce-flash. Never add a lean that isn't a committed move
  (the AFT-028 "drunk" rule).
- **Dark creatures are lifted off dark skies (owner, 2026-12-12: "hard to
  see dark in dark").** `lifeDarkness(img)` measures a sprite's own mean
  luma once per art version (most of the painted roster is darker than
  `LIFE_LUMA_OK`); a dark sprite's light layer (`lifeLight`, which the
  skeleton texture `lifeTex` also carries) bakes in a brightness LIFT and an
  all-around light CONTOUR, and in play a pale silhouette BACKLIGHT
  (`lifeHalo`) replaces its dark drop shadow — `opts.halo` keeps it on at
  every effects level because it is legibility, not decoration. All baked,
  zero per-frame cost; never use a dark drop shadow behind a dark sprite.
- **AETHERFALL creatures move on SKELETONS (living skeletons, 2026-12-11).**
  Owner brief: "each sprite should move like a living creature, not a still
  picture sliding across the screen — a bird flaps its wings". Every one of
  the 258 production sprites has a rig, `art/rigs/<id>.json` (parts = polygon
  + pivot + motion: flap / swing / wave / nod / bob / pulse; schema and
  authoring recipe in `art/rigs/RIGGING_GUIDE.md`), compiled by
  `node tools/build-rigs.js` into `js/aetherfall-rigs.generated.js`.
  `js/aetherlife.js` skins the art onto a 40×40 mesh (20×20 under 110 device
  px) with feathered weights and renders it in WebGL into ONE atlas per
  frame: the loop is quantised to 48 steps and each step's posed vertices
  are cached as a GPU buffer, so a 50-card wall costs 50 draw calls.
  `drawBricks` PREPASSES every rigged card/flyer before the first blit (one
  atlas snapshot per frame — never render+blit per actor in a loop). The lit
  texture (art + key light), the sheen and the hit flash ride the mesh, and so
  do a Sovereign's shadow and rim (tint uniform). A rigged flyer SKIPS the
  whole-sprite `motionProfile` gait and a rigged boss skips its whole-sprite
  breath — never stack both (AFT-028). Gated by `livingArtOn()` + production
  art (`_artVer`); no WebGL → the still art draws as before; pokemon stays
  bit-identical. `node tools/rig-preview.js --out DIR ID…` renders the
  authoring grid / rig overlay / filmstrip — look at the filmstrip after any
  rig edit. Negative `amp` is invalid: mirror a side with `ph` +0.5.
- **A creature's limbs follow what IT is doing — and motion is judged at
  PLAY size (living skeletons, second pass, 2026-12-11).** The owner looked
  at the first skeleton pass and still saw "pictures that move across the
  screen"; a gameplay contact sheet agreed (the 512px filmstrip flatters
  motion a 55px phone sprite never shows). The rules that came out of it:
  (1) **`node tools/shot.js … --film out.png`** (optionally `--film-want
  dive|fire`) is how creature motion is judged — it follows live actors
  through ten gameplay frames at phone size; ten near-identical frames is a
  failure whatever the rig preview says. (2) **Class gains + measured
  limits.** Parts are classified by motion and NAME (`classify`,
  aetherlife.js); creatures — never vessels — take a per-class amplitude
  gain under a cap, and every part stops softly at a travel limit MEASURED
  on its art (`node tools/rig-limits.js` → `art/rigs/limits.json` →
  `build-rigs` → each part's `lim`). A sprite is one layer of paint: a limb
  cannot slide over its neighbour, so "how far" is a property of the art,
  not a constant. **After any rig edit run `rig-limits` then `build-rigs`**
  (build-rigs refuses a stale entry; the suite asserts every creature part
  carries a limit). (3) **The behaviour layer** (`AetherLife.actor/drive`,
  fed by `lifeDrive` in render.js): loop rate follows effort, a dive is a
  stoop, tails/ears/legs trail on an underdamped spring, a shooter gathers
  and snaps through, a hit flinches, the head watches the player, idle
  bodies fidget. It is PRESENTATION: it reads the sim and writes nothing
  back, never calls `gameRand` (suite-asserted), and fidgets ride
  `Math.random`. Riders holding formation phase-lock to their squad clock
  (slewed, never snapped) — a new behaviour must not put a rank out of step
  or add a whole-body lean (AFT-028). (4) **Nothing is dropped to a still
  picture for lack of atlas room.** `lifePrepass` gathers every size first
  and `AetherLife.fit` shrinks all tiles until the frame fits; Sovereigns
  are posed IN the prepass (one pose, three tiles — the shadow and rim at
  half size). Route a boss by how `drawBricks` draws it — `bareMon()` is
  false for every boss. (5) Free flyers and Sovereigns are CPU-posed each
  frame through sparse per-part vertex lists; wall cards keep the cached
  48-step loop — don't move the cards onto the per-frame path. (6) A wing
  painted folded against the body can only flutter; a true flap for those
  is an ART request (wings drawn out), not an engine knob.
- **BREAKER uses the phone's width (2026-12-11).** On a tall phone an
  ordinary BREAKER wall is `classicPhone` geometry (state.js): 7 columns
  (6 under 380px) with slim margins and one extra row, so it carries the
  desktop's brick count in non-tiny cards. The shared geometry's wide
  margins exist for marching formations and flyer loops — finales, BLASTER
  and STARFIGHTER keep them. BLASTER's phone wall is still ~45% smaller
  than desktop (measured, deliberately not changed: its flyers are laid out
  against the wall rectangle).
- **The boss log is a passive observer (AFT-013).** `storeKey('bosslog')`
  is written only through the five `bossLog*` hooks, only on real journeys
  and BOSS RUSH, and never touches `gameRand`, score, meters or brick
  fields (the suite runs a seeded finale logged vs stubbed). The dossier
  page and list share `dossierPageLayout`/`dossierListLayout`/`dexHeadLayout`
  between render and input; copy comes from the skin (abilities, finale
  beats) and `bossRevealCue` — the SAME cue the reveal scene shows.
- **The paddle hub is skin art.** `drawPaddle` draws the capture-ball hub
  only when `SKIN.id === 'pokemon'`; every other skin gets the AETHER CORE
  gem. (It leaked onto AETHERFALL rigs until AFT-027 — a symbol check on
  shared draw code is part of any skin review.)

- **Accessibility rides the ACCESS settings tab (AFT-010 stage 1) and every
  option is INERT at its default** — a fresh install must play bit-identically
  with the whole page untouched (suite-asserted). TEXT SIZE scales through
  ONE interception on the main ctx's `font` setter (setup.js; browser-only
  guarded — the dist builder harvests modules in a canvas-less Node vm), and
  fitLabel's containment is what keeps enlarged text on-screen — never add a
  second scaling path. `cbSafeColor` is keyed by SEMANTIC NAME ('hpGood',
  'shieldGood'…), NEVER by hex: grass and bug OWN '#66bb6a'/'#9ccc65' as
  identity colours, and identity is carried by shape, not hue. TAP-TOGGLE
  CHARGE lives entirely on `chargeHeld` so the three pause/visibility disarm
  sites cover it for free — any new charge-mode state must be added to all
  three. EASIER CHARGE TIMING multiplies inside `chargeFillTime()`/
  `resonanceWindow()`, never `weaponScale()` (the one-weapon-clock rule).
  The settings panel PAGINATES (GAME/TOUCH/SAVE/ACCESS), it does not
  scroll — a new row goes on the page with headroom or on a new tab, and
  the viewport-fit sweep asserts every page's rects at six viewports.

- **A frame that throws never stops the game (owner, 2026-12-12: "the game
  completely froze up").** `frame()` (main.js) catches `update()` and
  `render()` separately; a throwing render runs `recoverCanvas()` (its save
  stack may be unbalanced), `noteFrameError` stores the message in
  `pkbrk-lasterror` (the `?fps` readout prints it — ask the owner for that
  line after any freeze) and re-throws it asynchronously so the gate and
  console still see it. Never add work to `frame()` outside those guards.
  The quick pick never waits on a passer-by (crosser / friendly / grid
  terminal) past `QUICK_PICK_PASSER_GRACE`, and a 6s watchdog forfeits it —
  a stage may never sit on an unopened hand.

## Performance (mobile is the target — keep it smooth)
- **The effects ladder reads WORK TIME *and* rAF CADENCE (AFT-018/018b).**
  `PERF` (setup.js) keeps two rings — update/render work, and the real
  `requestAnimationFrame` cadence — because on phones the compositor can fall
  behind while JS stays cheap (that was the boss-lag report; work alone never
  triggered AUTO). `effectsLevel()` escalates on the fast 30-frame window and
  de-escalates on the slow 120-frame average: rung 1 drops full-frame bloom +
  the big decorative blurs (`fxGlow`), rung 2 adds thinner emission and 75%
  render resolution (`applyRenderScale` — backing store only; CSS size,
  coordinates and hitboxes never change), and **rung 3 (AFT-025, sustained
  sub-29 FPS or `SETTINGS.fx === 'minimal'`) flattens the frame**: the whole
  sky stack composites into ONE cached plate (`backgroundPlate`, render.js —
  twinkle/parallax freeze, ambient motes rest), emission thins again, the
  column-strike lane wash yields to its flat white core, and resolution goes
  to 0.62 ONLY where DPR ≥ 2 (a DPR-1 phone is already sub-native at 0.75 —
  keep the rung-3 floor DPR-aware or HUD text goes soft on exactly the
  devices the ladder protects). **Never cull** hostile projectiles,
  telegraphs, hit feedback, objective state, the vessel, boss HP, or touch
  controls, and **simulation must stay bit-identical at every level** — which
  means nothing gated by `effectsLevel()` may sit in front of a `gameRand()`
  call, and cosmetic spawns stay on `Math.random()`.
- **60 FPS on high-refresh screens (owner, 2026-12-12: "way too much lag
  … not playing smoothly on my Pixel 9 XL").** A 120 Hz phone asks for a
  frame every 8.3 ms; a 10–14 ms frame then lands on uneven 8/17 ms beats
  (stutter) and the effects ladder, tuned around 60 FPS, never sees a slow
  cadence. `paceSkip` (main.js) measures the display beat over the first
  40 callbacks (the 15th-percentile interval — a busy boot frame spans two
  beats) and above 100 Hz renders every second beat: an even 60 FPS at 120
  Hz, 72 at 144 Hz, 90 Hz and below untouched. The sim steps by real
  elapsed time, so speed is unchanged. `?fps120` opts out; `?fps` draws a
  readout (FPS · work ms · effects rung · 60 CAP) — ask the owner for it
  before guessing at phone performance.
- **OVERDRAW is a budgeted resource (AFT-025): the storm ledger counts
  PAINTED SCREENS per frame** (drawImage dest px / W·H — machine-portable,
  like the gradient/blur counts) and the gate enforces full ≤ 6.5 / lean ≤
  5.6 / rung-3 ≤ 3.4. A phone dies by full-screen layers a desktop never
  feels — before adding any new whole-viewport wash/overlay, check whether
  it can bake into an existing layer (`over` is associative: the atmosphere
  wash lives INSIDE `bgWash` now, one composite instead of two, pixel-
  identical). `tools/profile-boss.js` is the diagnostic companion: a
  CPU-throttled phone-viewport replay of the region-1 finale with per-draw-
  function ms and the same pixel ledger.
- **A free-running timer that consumes `gameRand()` MUST be reset in
  `resetRun`.** `G.splashCD` wasn't, so a seeded run's RNG stream depended on
  how many runs preceded it in the page and the sim-identity test went
  intermittently red. Same seed → identical wave means identical *stream*.
- **Never allocate gradients or set `shadowBlur` per-entity per-frame in hot
  loops.** Both are the mobile stutter killers (GC churn + GPU stalls). Repeated
  art is baked ONCE into offscreen sprite caches: `shotSprite`, `auraSprite`,
  `glowSprite`, `glintSprite`, `getSilhouette`, `aetherRelicBake` (render.js).
  Enemy shots / flyer auras / boss aura / card gloss / sparkles all use these.
  Bake any new many-per-frame effect too. **The 2026-08-31 lesson:**
  `drawAetherRelic` set per-shot `shadowBlur` under AETHERFALL only (pokemon
  rode the baked path) — "aetherfall lags at the boss" was literally this one
  line, and the gate missed it because on-demand weapon art (AFT-011) can
  never load inside a synchronous measure loop; the storm now takes a real
  async beat first and holds a 40-shot dense probe at blur ≤ 8. A skin-
  specific draw path needs a skin-specific storm.
- **Light & depth** are cheap: `drawBloom` (half-res additive re-composite of
  the whole frame — the "modern glow"; play/serve only, respects `reduceFlash`)
  and the `bgWash` scene wash (contrast + atmosphere baked together, cached
  per scene). Neither allocates per frame. Kill/catch/shiny sparkles are
  `sparkle()` (state.js).
- Boss phase-tint silhouettes pre-warm at wave build so enrage can't hitch.
- `br.flash` decays in `update()` (dt-scaled), NOT render — it gates the pierce
  i-frame, so a per-render-frame decay coupled DPS to refresh rate. Render only
  READS flash. Same rule for any field gameplay reads: mutate it in update.

## Working style the user likes
- Big, ambitious feature swings; commit + push each round when asked.
- Fine to delegate mechanical/analysis work to subagents; reserve top models for
  open-ended design. Verify visual work by screenshot, not just asserts.
- End-user commit messages + `Co-Authored-By: Claude ...` trailer.

## The AETHERFALL standalone release (2026-07-21)
- **Two repos, one source of truth.** This repo stays the WORKSHOP (both
  skins, tests, art pipeline, docs). The public, pokemon-free game lives in
  `CrawlerKarl/aetherfall` and is GENERATED — never hand-edited — by
  `npm run build-dist` → `dist-aetherfall/` (gitignored here). To release:
  build, copy into a checkout of the aetherfall repo, commit, push, and the
  Pages build serves it. **One build at a time, and check it before you
  commit it (2026-12-11):** the end-of-turn gate hook runs `build-dist` too,
  and two overlapping builds each wipe the folder the other is writing — a
  release once shipped without its 628 art files that way. The tool now
  takes `.dist-build.lock` (a second build exits 3). Never pipe the build
  through a filter and chain the commit after it: confirm exit 0 and that
  `git status` inside `dist-aetherfall/` shows no deletions first. Every gameplay change is made HERE first, gated by
  the suite, then re-built + shipped.
- **What the dist does**: pokeworld.js → an engine-defaults stub; skin.js
  loses the pokemon registry entry (the `[POKEMON-SKIN-START/END]` markers —
  keep them intact); the Mew konami egg is stripped (`[POKEMON-EGG]`
  markers); pokemon-termed comments dropped; music region labels / MODE
  defaults / fallback literals mapped to realm wording; NO assets/sprites;
  the 518 final PNGs ship. The tool node --checks every emitted module and
  prints a franchise-term RESIDUE report — a release requires RESIDUE: none.
- **Internal identifiers ship unchanged by design** (`br.poke`, `pkbrk-*`
  storage keys, the `mewVmax` flag, `SKIN.id === 'pokemon'` dead gates):
  engine vocabulary, never user-visible; renaming would fork the runtime.
- The pokemon skin must stay playable IN THIS REPO — never delete or
  degrade it; the suite's bit-identity guard still rules every refactor.
- **The art pipeline is two tools, run in this order:** `npm run
  art-overrides` (scans `final/` + `preview/`, emits the four override maps —
  259 base + 259 radiant + 54 preview + 54 radiant-preview today) and
  `python3 tools/build-aetherfall-previews.py` (re-keys the 1254px masters
  into 320px setup portraits + matching radiants). The dist ships 518 final +
  108 preview + 21 weapon PNGs. Overrides are OPTIONAL everywhere —
  procedural art covers any id with no PNG, so a partial run is always safe.
- **Never assume the chroma colour — read it off the frame.** The production
  run uses TWO screens: green for most subjects, **magenta** for green-heavy
  art (water/grass/ice/bug lines). `detect_chroma()` medians a 6px border and
  the despill is channel-matched. Assuming green silently left 12 vessels
  sitting on a solid backdrop block that shipped to the player.
- **Previews/reveals must match THE ID'S OWN final's framing** — the finals'
  subject ratios VARY per id (0.725–0.785), so both tools measure each id's
  final (`final_subject_ratio`) and pad to match it exactly. A fixed global
  ratio made hulls visibly grow when the high-res art finished loading
  (2026-07-23 user report).
- `art/` is ~1.1 GB but **1.0 GB is `sprites/source/`** (the user's editable
  masters, not referenced at runtime). Pruning it is the size lever — **ASK
  FIRST.**
