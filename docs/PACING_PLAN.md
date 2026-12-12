# PACING PLAN — a faster start, a longer finish, and upgrades you can see

Written 2026-12-12. A design plan only: nothing in the game has changed.
Scope is the flight game (AETHERFALL / engine key `junkie`), which is the one
game on the home screen. BREAKER and BLASTER are covered where they share code.

Owner's brief, in short: early progress should be faster and more noticeable so
a new player gets hooked; later realms can run longer ("multiple rounds of
three and three rounds of bosses"); it is still not obvious what upgrade you
have and what it is doing.

---

> **OWNER DECISIONS (2026-12-12):** **C — Rounds.** Quick picks in the middle of stage 1 of realms 1–2: **yes**. Late realms at **3–4 minutes**: yes. **Upgrade visibility goes first** (build strip, proving shot, "what you will see" line), then A's steps, then the rest of C.

## 1. One-screen summary — decide from here

### What is wrong today (measured)

- **The pace is flat.** You get a new upgrade about every 40–50 seconds of
  fighting in realm 1, and about every 40–50 seconds in realm 9. Realm 6 is
  actually the *fastest* realm for upgrades. Good games do the opposite: very
  quick rewards at the start, then they stretch.
- **The first upgrade takes too long and is often invisible.** It arrives after
  the whole first stage (about 32 seconds for the test robot, longer for a new
  person). Three of the six possible first upgrades change nothing you can see
  (less weapon heat, longer pickups, a faster-filling meter).
- **The longest wait of the first realm comes third.** Stage 1 (32s), stage 2
  (21s), then a 60–70 second boss before the next reward.
- **Between short stages there are a lot of screens.** A 21-second stage is
  followed by a win beat, a results screen, a draft screen and an intro card.
- **Your build lives under your thumb.** The upgrade badges sit on the ship's
  wings, which on a phone is exactly where your finger is.

### The three options

| | **A — Faster start, same map** | **B — New campaign shape** | **C — Rounds (recommended)** |
|---|---|---|---|
| In plain words | Keep all 27 stages. Make the first two realms' stages shorter and cut a screen between them. | Remove a stage from realms 1 and 2 (a quick prologue) and add a stage to realms 7–9. | Keep the 27 stages, but make the **round** the unit of pacing: early stages are one short round with an extra quick pick; late stages are three rounds; every boss stage shows three boss rounds. |
| First upgrade | ~20 seconds | ~20 seconds | **~12–15 seconds** |
| Upgrades in the first 3 minutes | 3–4 | 3–4 | **5** |
| Late game | Unchanged | Longer (4 stages per realm) | **Longer (three rounds per stage, three boss rounds)** |
| Levels archived | None | Stage 2 of realms 1 and 2 | None |
| Old saves | Keep working | Keep working only with a careful level map; highest risk | Keep working, no save change |
| Work | Small (1–2 sessions) | Large (4–6 sessions; touches ~75 places that assume three stages per realm) | Medium (4–5 shippable steps; A is its first two steps) |
| Risk to balance tests | Low | High | Medium, taken one step at a time |

### Recommendation: **C, built in steps, with A as the first two steps**

C gives you both halves of what you asked for — a quick, exciting start and a
longer, deeper late game with "rounds of three" and "three rounds of bosses" —
without renumbering the campaign, so saves, medals, BOSS RUSH records and the
balance tests keep working. B delivers the same feeling by a riskier road, and
archiving the two early stages saves only about 40 seconds of play while
throwing away two reward moments. Shorter is better than fewer.

Whichever option you pick, **the upgrade-visibility work (section 5) goes
first**. It changes no balance, and it answers the part of your note that
pacing alone cannot: "what do I have and what is it doing".

### Decisions I need from you

1. A, B or C?
2. C adds a **quick pick in the middle of stage 1 of realms 1 and 2** — two
   big cards on an empty screen after the first small group is cleared. Today's
   rule is "nothing interrupts a stage". This is a deliberate, tiny exception
   (two fixed points, never while anything is shooting). Yes or no?
3. Late realms would run about 3–4 minutes each instead of about 2. Is that
   the "running it longer" you meant, or longer still?

---

## 2. What other games do (and what applies here)

How this was researched: I ran web searches, which returned little primary
material, so most of the list below is from my own knowledge of these games and
should be read as design reasoning, not citations. The few claims taken from a
search result are marked with their source.

| Game | What it does | What we take |
|---|---|---|
| **Vampire Survivors** | The first level-up lands within seconds and several more in the first minute; the gap then grows. One analysis measures a reward about every 23 seconds against one every 2.5 minutes in a slower rival ([The Secret Sauce of Vampire Survivors](https://jboger.substack.com/p/the-secret-sauce-of-vampire-survivors)). A build "comes together within a few minutes or not at all" ([Epic feature](https://store.epicgames.com/news/vampire-survivors-built-genre-autoshooter-bullet-heaven)). | Front-load the cadence; stretch it later. The first pick must come before the player has had time to wonder what the game is. |
| **Brotato** | Wave 1 lasts 20 seconds; each wave adds a few seconds up to 60, and the last wave runs 90. A shop and level-ups sit between every wave. | The cleanest model for us: stage length is the pacing dial. Our early stages run 32s then 21s then 65s — irregular, not rising. |
| **Halls of Torment / Magic Survival / 20 Minutes Till Dawn** | Same rising gap between level-ups; early picks are new abilities, later picks are upgrades to owned ones. | Early picks should be NEW things (breadth), later picks deepen. Our curated first hands already lean this way. |
| **Hades** | Chambers last 20–40 seconds early. Every boon recolours and reshapes the attack it sits on (Zeus adds lightning to the strike, Poseidon a wave), so you can see your build by watching yourself fight. The boon screen names the slot ("Attack", "Dash") before the effect. | An upgrade should change the SHOT or the SHIP, not just a number. Name what it modifies first. |
| **Slay the Spire** | Three acts, each a rising run of fights then one boss; a card reward after every fight, relics from elites. Fights lengthen by act. | Reward after every fight; act structure with longer fights later is exactly "dig in later". |
| **Galaga / arcade shooters** | Stages of 30–45 seconds; a bonus "challenging stage" every few stages; the dual-fighter power-up is visible as a second ship. | Short stages are native to this genre. A power-up you can see beside you is worth ten you cannot. |
| **Kingdom Rush** | The first levels take a few minutes and each introduces exactly one new tower or enemy; later levels triple in length. | One new idea per early stage; do not hold a new player in a long first boss. |
| **Risk of Rain 2** | Every item you pick up is drawn on your character and listed in a row of icons along the top of the screen with a stack count. | A permanent build strip, in view, with counts. Ours is on the ship, under the thumb. |
| **Balatro** | When a hand scores, each joker that contributed bounces in turn and the total ticks up after each one — a design guide describes this as teaching the player which combinations matter ([design guide](https://blakecrosley.com/guides/design/balatro)). | The icon of an upgrade should visibly react at the moment it does something. No words needed — which fits our "light, not words" rule. |

Principles extracted:

1. **Rising interval.** Reward gap should be shortest at the start and grow.
   Ours is flat.
2. **First reward inside 15–20 seconds.**
3. **Early rewards are new verbs you can see; numbers come later.**
4. **Stage length rises smoothly; no long fight before the player has a build.**
5. **The build is always on screen, in a fixed place, with counts.**
6. **An upgrade's icon reacts when the upgrade acts.**
7. **Show the effect at the moment of install**, on the thing it changes.
8. **Fewer screens between short fights.**

---

## 3. Diagnosis — the first five minutes today

Numbers are from `docs/baselines/MATRIX_AFT029_PHONE_REPORT.md` and
`MATRIX_AFT029_FINAL_REPORT.md` (flight mode, Normal, the autopilot at a
412×775 phone). The autopilot plays near-perfectly; a new person will be
slower. Human times are not measured anywhere yet (see step 0 in section 6).

### Stage lengths and decisions

| Realm | Stage 1 | Stage 2 | Boss stage | Fighting time | Decisions | Decisions per minute |
|---|---|---|---|---|---|---|
| 1 | 32s | 21s | 62–73s | ~120s | 3 | 1.5 |
| 2 | 34s | 23s | 51–58s | ~112s | 3 | 1.6 |
| 3 | 26s | 22s | 44–93s | ~115s | 3 | 1.6 |
| 4 | 49s | 28s | 38–59s | ~125s | 3 | 1.4 |
| 5 | 33s | 30s | 56–74s | ~125s | 3 | 1.4 |
| 6 | 25s | 22s | 46–77s | ~105s | 3 | **1.7** |
| 7 | 67s | 64s | 65–79s | ~200s | 3 | 0.9 |
| 8 | 41s | 34s | 41–45s | ~118s | 3 | 1.5 |
| 9 | 44s | 37s | ~45s | ~125s | 3 | 1.4 |

A full journey is about 22 minutes of autopilot fighting (1,320s) for 27
decisions: one every 49 seconds, start to finish. Only realm 7 "runs longer".
The late bosses (41–45s in realms 8 and 9) are *shorter* than the first one.

### What a new player meets, in order

1. Vessel, oath and difficulty screens, then the first-flight coach.
2. Stage 1: ~32s of fighting (longer while learning). **No reward yet.**
3. Win beat (0.65–1.1s) → results screen (tap) → first hand of three cards.
   The hand is fixed (`rollAttunementHand`, update.js): VOLLEY, IMPACT, RELIC.
   Their first ranks are:
   - COOLANT — "heat per shot −25%". **Nothing visible changes.**
   - HEAVY BOLT — bolts 30% wider. Visible.
   - RELIC GLAIVE — every 4th shot throws a returning blade. Very visible.
4. Install: a 2.4-second badge-and-hex animation at the ship
   (`drawUpgradeInstallFx`) while the next stage is already starting. It shows
   the icon, not the effect.
5. Stage 2: ~21s. Second hand: PRISM, AEGIS, SURGE. First ranks:
   - ATTUNE — pickups last 50% longer. **Not visible.**
   - HOME GUARD — start shielded. Visible.
   - MOMENTUM — hits charge the meter +0.4%. **Not visible.**
6. The realm boss: three rounds, 62–73s for the autopilot — the longest
   unrewarded stretch so far, faced with two upgrades.
7. THE AETHER FORGE. In realm 1 its menu has a single action (REFINE), so the
   player taps a one-item menu to reach a hand.
8. The voyage map (3s), then realm 2.

So in the first realm: first reward at 32s+, three rewards in about two
minutes of fighting, and half of the possible first-rank picks give the player
nothing to look at.

### How upgrades are shown today

- **At the pick:** a card with name, tag, one sentence, a before → after value.
  The 47 authored "what you will see" lines (`visual:` in data.js) appear only
  in the journal, never on the card.
- **At install:** the 2.4s badge animation above.
- **In play:** each rank changes the ship's fittings (`drawPilotUpgradeHardware`)
  and adds a counted chip on the wings. On a phone the ship is ~66px and under
  the steering thumb. There is no build readout in the top of the screen.
- **When it acts:** procs are named once per run, then a small glint at the
  place it happened (`procName`). Passive ranks never signal at all.

---

## 4. The options in detail

Shared facts that shape every option:

- The engine assumes three stages per realm in about 75 places (`STAGES`,
  `stageIdx`, `regionIdx`, `% 3` in the game and the balance tool). Saves store
  the absolute level number; checkpoints exist only at a realm's first stage.
- Flight stages are already built from sequential waves: `G.reinforce` sends
  1 / 2 / 3 / 4 reinforcement waves by act (state.js). Every boss stage already
  has three authored beats (`FINALE_FORMATS`). **"Rounds of three" are mostly
  there; they are not presented or paced as rounds.**
- A draft that is not a stage clear has a working precedent: the knockout
  RECOVERY HAND installs over an already-built stage via `resumeRecoveryDraft`
  without calling `buildLevel`.

### Option A — Faster start, same map

**Shape:** unchanged, 9 × 3 = 27 stages, 26–27 decisions.

| Realm | Stage 1 | Stage 2 | Boss stage |
|---|---|---|---|
| 1 | 20s (was 32) | 18s (was 21) | 45–50s (was 62–73) |
| 2 | 24s (was 34) | 20s (was 23) | 48s (was 51–58) |
| 3–9 | as today | as today | as today |

**Changes:**
- Fewer / softer creatures in levels 1, 2, 4, 5 (population, not new systems).
- Realm 1 and 2 boss work cut ~25% (`FINALE_WORK[0..1]`, retuned together with
  `FINALE_WORK_MODE`, as the rule requires).
- Realms 1–2: results and draft become ONE screen (a ledger strip above the
  cards). One tap fewer and about 2 seconds saved per stage.
- A Forge with one available action opens its hand directly.
- First hand re-curated so all three cards are visible upgrades (section 5).

**Cadence:** realm 1 about 2.1 decisions per minute, realm 2 about 1.9, then
as today. First upgrade at ~20s.

**Effects:** Forge, attunement, finale formats, checkpoints, BOSS RUSH,
dailies, voyage — all unchanged except shorter realm 1–2 bosses (BOSS RUSH
times get faster; see "records" below).

**Budgets to re-centre (`evaluateBudgets`):** the 19s non-finale floor (level 2
would sit at ~18s; make the floor per-realm, 14s in realm 1–2); the flight
finale hard floor of 50s for L3 and L6 (a named exception at ~40s, like the
existing L21 and L24 ones); the early target band 20–32s → 15–26s for realms
1–2.

**Verdict:** safe and quick, but it only half-answers the brief: the start gets
faster, the late game does not get deeper.

### Option B — New campaign shape (prologue + long late realms)

**Shape:**

| Realms | Stages | Boss |
|---|---|---|
| 1–2 (prologue) | 1 ordinary (ARRIVAL) | 1 boss stage, shortened |
| 3–6 | 2 ordinary | 1 boss stage |
| 7–9 | 3 ordinary | 1 boss stage with three full boss rounds |

2+2 + 4×3 + 3×4 = 28 stages. Stage 2 of realms 1 and 2 is archived (kept as a
trial in the vault). Realms 7–9 each gain a new stage.

**Cadence:** realm 1–2: 2 stage decisions + Forge in ~70s (2.5 per minute);
realms 7–9: 4 decisions in ~4 minutes (1.0 per minute).

**What it costs:**
- A fourth stage in late realms breaks the three-stages-per-realm assumption
  everywhere: level numbering, `diff()`'s journey curve, choreography tables
  keyed by realm × stage, the encounter director scripts, medals keyed by
  level, the ending trigger on "stage 27", the balance tool's `lvl % 3` finale
  test and all 162 scenarios.
- Saves: a v5 checkpoint stores `lvl`. It would need a v6 with a level map
  (old 19 → new 17, and so on); v1–v5 must still load forever.
- New content: three new authored late stages (choreography, director script,
  titles) in both the engine and the AETHERFALL skin tables.
- BOSS RUSH's armory pays "the skipped ordinary stages" — its count changes
  per realm.
- Every baseline band is re-measured from scratch.

**Verdict:** the literal picture of the brief, at the highest risk, and the
archived stages buy little (about 40s of play).

### Option C — Rounds (recommended)

**Idea:** keep the 27-stage spine exactly as stored. Inside a stage, the
**round** becomes a visible unit. Early stages are one short round; later
stages grow to two, then three. Every boss stage presents its three beats as
BOSS ROUND 1 / 2 / 3. Two fixed quick picks are added at the very start of the
game.

**Shape (flight mode):**

| Realm | Stage 1 | Stage 2 | Boss stage | Decisions |
|---|---|---|---|---|
| 1 | 2 mini-rounds, ~12s each, **quick pick between** | 1 round, ~18s | 3 boss rounds, 45–50s | **4** |
| 2 | 2 mini-rounds, ~13s each, **quick pick between** | 1 round, ~20s | 3 boss rounds, ~48s | **4** |
| 3 | 1 round, ~26s | 1 round, ~24s | 3 boss rounds, ~60s | 3 |
| 4–5 | 2 rounds, 35–45s | 2 rounds, 35–45s | 3 boss rounds, 60–75s | 3 |
| 6 | 3 rounds, 45–55s | 3 rounds, 45–55s | 3 boss rounds, 70–85s | 3 |
| 7–9 | 3 rounds, 55–70s | 3 rounds, 55–70s | 3 boss rounds, 80–100s | 3 |

29 decisions per journey (was 26–27). Journey length rises from about 22 to
about 25–26 autopilot minutes, all of the growth in realms 6–9.

**Cadence curve (decisions per minute of fighting):**

| Realm | Today | Option C |
|---|---|---|
| 1 | 1.5 | **2.6** |
| 2 | 1.6 | **2.5** |
| 3 | 1.6 | 1.6 |
| 4–5 | 1.4 | 1.4 |
| 6 | 1.7 | 1.2 |
| 7–9 | 0.9–1.5 | **0.8–0.9** |

First upgrade at ~12–15s. Five upgrades in the first three minutes.

**The quick pick.** After the first mini-round of level 1 (and level 4), the
field is empty, shots are dissolved, and two large cards appear — no results
screen, no ledger, one tap. It reuses the `'upgrade'` state with a
`G.quickPick` flag and resumes the same stage the way the recovery hand does
(never `buildLevel`). Rules:
- Fixed, authored points only (two in the whole game). Resonance never opens
  one — the suite's "a full bank cannot open a draft" stays true.
- It waits for the player; it must be added to the breather guard in the
  `'upgrade'` state (the AFT-026 lesson) and gets its own idle test.
- The second mini-round's entrance is armed only AFTER the pick resolves (a
  draft freezes `update()`).
- Two cards, never widened, never rerolled, spends no banked level.
- It counts as a presented hand, so the curated order simply shifts one
  earlier: quick pick = the visible weapon trio (2 of 3 shown), stage-1 hand =
  support trio, stage-2 hand = deepen-or-branch, Forge = refine.
- This amends the CLAUDE.md rule "nothing interrupts combat" — it needs the
  owner's explicit yes (decision 2 in the summary). If the answer is no, C
  still works without it: first upgrade at ~20s, 26–27 decisions.

**Rounds in ordinary stages (realms 4–9).** Today's reinforcement waves become
named rounds:
- A small ROUND 2 / 3 pip row in the top lane (never mid-screen).
- A round-clear breath (~1.2s): pickups fly home, the next rank arrives into
  free air (the AFT-029 rule), fire CDs floored. No screen, no decision.
- Realms 6, 8 and 9 gain rounds to reach three; realm 7 already runs this
  long. Depth stays sequential — the 26-actor cap is untouched.
- A late knockout in a three-round stage resumes at the reached round (an
  ordinary-stage sibling of `G.finaleCkpt`, never persisted), so a longer
  stage does not mean a longer redo.

**Three rounds of bosses.** All nine finale formats already have three beats.
C adds only: a BOSS ROUND 1 / 2 / 3 pip row using the existing beat state, and
late-realm work retuned up (realms 8–9 bosses currently fall in 41–45s) via
`FINALE_WORK` × `FINALE_WORK_MODE` together. No format is redesigned. Realm 1
and 2 boss work drops ~25% as in option A.

**Effects on the rest:**

| System | Effect |
|---|---|
| Forge | Unchanged rules. A one-action menu opens its hand directly (still waits for the player). |
| Attunement | `attuneNeed` unchanged. `attuneStageCap` (55 ordinary) scales with rounds (suggest 55 + 15 per extra round) so longer stages can still earn a wider hand; early single-round stages will usually deal the base 3 cards, which is right for a new player. Quick picks pay no resonance twice (the stage's cap covers both mini-rounds). |
| Finale formats | Structure untouched; pips added; work retuned at both ends. |
| Checkpoints | **No schema change.** Level numbers and v5 are untouched; quick-pick and round state live inside a stage and are never saved (checkpoints exist only at a realm's first stage). |
| BOSS RUSH | Flow unchanged. Recommend the two quick picks are NOT paid in the armory (keeps the build close to today's). Retuned boss work changes times, so new records carry a `rev` stamp and older ones show as earlier-version records rather than being compared. |
| Dailies / trials | Daily is a Breaker run: unchanged. A trial launched at level 1 or 4 gets the quick pick unless `trialNoAttune`. Phase-jump practice unchanged. |
| Voyage | Unchanged; it remains the "you have moved on" beat entering realms 2–9. |
| BREAKER / BLASTER | No rounds or quick picks in this plan (BREAKER walls have no waves; BLASTER's wave structure was not examined). Both receive the visibility work and the merged early results screen. |
| Difficulty curve | `diff()` untouched. Two extra early ranks reach the realm-1 and realm-2 bosses; the shortened boss work already assumes it. |

**Budgets to re-centre:** non-finale floor (19s) and ceiling (90s) become
per-realm (floor 14s realms 1–2; ceiling ~100s realms 6–9); target bands
(20–32 / 26–48 / 34–65) redrawn to the table above; flight finale band target
60–100 kept, with named floors for L3 and L6 and a check that L24/L27 rise
into it; the draft-count band 24–34 → 26–36 (hard rail 40 unchanged);
knockout overhead (≤150s) re-checked with longer late stages; shield income
per stage (cap 2 ordinary) re-checked against three-round stages; path spread
and vessel caps re-measured, not expected to move.

---

## 5. Upgrade legibility — "what did I get, and what is it doing"

All of this is presentation: no sim time, no `gameRand`, nothing written back.
It is compatible with "routine feedback is light, not words" and "a decision
surface waits for the player". It applies under every option.

### 5.1 The pick: say what you will SEE

- **NEW cards show the authored `visual` line** in place of the synergy hint
  (still one footer line on a phone): "A CURVED RELIC BLADE RACKS BESIDE THE
  PILOT". 47 nodes already carry this text; the rest get one.
- **The card head names what it changes first** (Hades): WEAPON · SHIELD ·
  SURGE · RELIC · PICKUPS — then the path and rank.
- **The first hands only offer things you can see.** Quick pick / hand 1:
  HEAVY BOLT, RELIC GLAIVE, HOME GUARD. The three quiet first ranks (COOLANT,
  ATTUNE, MOMENTUM) stay where they are — tier order is storage — but each
  gains a visible rider so no first rank is silent:
  - COOLANT: bolts leave a short cool-blue trail; the heat bar gains a marked
    extra segment.
  - ATTUNE: collected pickups ring the ship as a draining band.
  - MOMENTUM: each hit sends a gold mote to the Surge meter.

### 5.2 The install: a two-second PROVING SHOT

After the tap, before the next stage's enemies arrive:
1. The chosen card shrinks and flies to its slot in the build strip (5.3).
2. The ship **performs the upgrade once** against nothing: the glaive is
   thrown and returns, the shield socket snaps on, a heavy bolt fires beside a
   ghost of the old thin bolt, the second cannon unfolds and both fire.
3. A tap skips it. It runs on the wall clock like the voyage (the stage is
   already built; `update()` does not advance), so the seed stream is
   untouched. Each tier names a `showcase` key; a tier without one falls back
   to today's badge animation.

This replaces the icon-only `drawUpgradeInstallFx` for ranks; fusions and
apexes keep their bigger version and gain the same demonstration.

### 5.3 In play: the BUILD STRIP (Risk of Rain 2's item row)

- A row of small path icons with rank pips in the top lane, under the HP
  component — out from under the thumb, in a fixed place, in every mode.
  Paths first, then bridges / fusions / apex, then mastery stacks as counts.
- **The icon reacts when the upgrade acts** (Balatro's bouncing joker): a
  brief pop and glow in the upgrade's colour when its proc fires or its
  passive condition is met (a shield absorbs, a super-effective bonus lands,
  the 5th-volley pierce triggers). Rate-limited per icon; no words.
- A new icon slides in at install and carries a small NEW pip until the
  stage ends.
- Paused: tap an icon for its one-sentence description (the journal's text).
- The wing hardpoint chips stay as ship dressing; the strip becomes the
  record. On desktop both remain.

### 5.4 The shot carries the build (Hades)

Audit all 24 tiers + 26 web nodes against one table — *seen on the ship / seen
in the shot / seen on the enemy / seen nowhere* — and close every "nowhere".
The player's bolt is what they watch most, so offense ranks should change the
bolt (width, twin points, amber pulse notch on the 5th volley, prism-tinted
edge) rather than only the hull. Deliverable of step 1: the filled-in table in
the implementation log.

### 5.5 First use: a short teaching window

- Procs are already named once per run (`procName`). Keep that.
- For the first stage after an install, that upgrade's glint and strip
  reaction play at a stronger setting for its first three triggers, then drop
  to normal. Light, not words.

### 5.6 Results: one line of proof

On the results screen (or the merged early one), one line for the most
recently installed upgrade, taken from the combat ledger that already exists:
"RELIC GLAIVE · 31% OF YOUR DAMAGE" or "HOME GUARD · BLOCKED 2 HITS" or
"COOLANT · NO OVERHEATS". One line, last install only. Where the ledger cannot
attribute a multiplier honestly, show the count of triggers instead of a
share — never an invented number.

### 5.7 What not to do

- No mid-fight text beyond the existing once-per-run proc name.
- No tutorial pop-ups explaining upgrades during play.
- No new glows per entity per frame; strip reactions and showcase art are
  baked or stroke-only.

---

## 6. Implementation sequence (each step ships on its own)

Every step: `npm test` green, then `npm run baseline -- --label <step>` and
the phone probe `BASE_VP=412x775 BASE_QUERY=touch BASE_ONLY=A-sweep-J npm run
baseline -- --label <step>-phone`. Frames judged with
`node tools/shot.js --vp 412x775`. Never run a filtered baseline unlabeled.

**Step 0 — Measure the real first five minutes.** (no game change)
- Add to the run ledger: time of every pick (`playT`), and non-play time
  between stages (win beat + results + draft + voyage). Add a `?pace` readout
  beside `?fps`: seconds since the last upgrade, decisions so far.
- Record a labeled control baseline at phone size.
- Ask the owner to play the first two realms with `?pace` on. Human times are
  the one number this whole plan lacks.

> **STEPS 1 + 2 — DONE (2026-12-12), built together as "upgrade visibility".**
> What shipped, and where it differs from the text below:
> - **Build strip** — under the status row, right-aligned beneath HP (not in
>   the row itself: the row yields its left items to the goal pill and the
>   boss lane, so a build living there vanished in exactly the fights that
>   matter). It replaced the `BUILD n · m PATHS` chip. Icons pop on
>   `buildPulse`; NEW pip; three strong pops after an install (§5.5).
> - **Proving shot** — a 2.1s held frame (`G.prove`) before the stage runs,
>   one showcase per path × rank plus a badge-crown form for web nodes and
>   stacks; tap skips after 0.3s. Not played on recovery drafts, reforges,
>   reduce-flash, or under `?dev` (use `?prove`).
> - **"What you will see"** on every NEW and EVOLVE card (eye mark + line).
> - **Riders** for COOLANT, ATTUNE, MOMENTUM.
> - **Results proof line** from the ledger (share, else trigger count, else
>   nothing).
> - **Not done here:** the card head naming WEAPON · SHIELD · SURGE (§5.1),
>   the first-hands re-curation (that changes what the bot picks — step 3),
>   tap-an-icon-while-paused (§5.3), and the written 50-node audit table
>   (§5.4). Still open.
> Rules for future work are in CLAUDE.md ("An upgrade is SEEN four times").

**Step 1 — Visibility I.** Build strip with reactions; NEW-card visual line
and "what it changes" head; visible riders for the three quiet first ranks;
the 50-node visibility audit. Presentation only.
- Risk: strip must not collide with the HUD at 360px wide or with banners
  (register through `claimSurface`; gate scenes). Baseline must be
  bit-identical to step 0 — that is the proof nothing leaked into the sim.

**Step 2 — Proving shot + results proof line.** The install showcase and the
one-line ledger proof.
- Risk: the showcase must not advance sim time or consume `gameRand`; assert
  checkpoint + RNG stream identical with and without it (the voyage test is
  the template). Dormant under the suite unless opted in.

**Step 3 — Faster start (option A).** Shorten levels 1, 2, 4, 5; trim realm
1–2 boss work; merged results + draft for realms 1–2; one-action Forge opens
its hand; re-curated first hands.
- Budgets re-centred in the same commit, each with its measured evidence.
- Risk: the re-curated hands change what the autopilot picks, so the
  continuous runs move — attribute with a stashed control run before tuning.
  L3 must still clear on every seed.
- Phone: stage 1 at 412×775 must still seat its roster (`G.reinfBonus`).

*Stop here and play. If the start already feels right, steps 4–5 can be
re-scoped.*

**Step 4 — Quick picks (needs the owner's yes).** Two mini-rounds in levels 1
and 4 with the two-card pick between; breather-guard entry; idle test;
CLAUDE.md invariant amended; baseline bot taught to answer it.
- Risk: determinism — the pick sits at a fixed sim point and the second
  round arms after it; add a same-seed identity test across the break. Draft
  count band → 26–36.

**Step 5 — Rounds late.** Round pips and round-clear breath; realms 6, 8, 9 to
three rounds; ordinary-stage round resume on knockout; `attuneStageCap` by
rounds; BOSS ROUND pips; late boss work up (both vectors together).
- Risk: this is the big balance move. Late finales are chaotic at three-seed
  granularity — probe per cell with `BASE_ONLY`, retune one realm at a time,
  keep the knife-edge allowance at ≤5. Knockout overhead and shield income
  budgets re-checked. BOSS RUSH record `rev` stamp lands here.
- Phone: three-round stages measured for frame cost (`?fps`) and for total
  journey length; the owner decides whether late realms are now long enough.

**Step 6 (optional) — Shape changes from option B**, only if the owner still
wants stages archived or added after playing step 5.

### Risks across the whole plan

| Risk | Guard |
|---|---|
| Balance budgets drift | Each step re-measures; bands move only with evidence written into `evaluateBudgets` comments. |
| Seed streams | No new `gameRand` call sites; showcase / strip / pips are wall-clock; identity tests at steps 2 and 4. |
| Saves | Options A and C need no schema change. Only B needs v6 and a level map. |
| A draft that never resolves | Every new choice surface is in the breather guard and has an idle test. |
| Screens that only look right on desktop | Every step photographed at 412×775, landscape and desktop. |
| Bot times ≠ human times | Step 0's `?pace` readout and the owner's own first two realms. |

### Not verified in writing this plan

- Non-play time between stages was read from code constants, not measured.
- BLASTER's wave structure was not examined; BREAKER and BLASTER pacing are
  out of scope beyond the shared screens.
- The cross-game notes come mostly from my own knowledge; web search returned
  little primary material.
- No code was run and no game file was changed.
