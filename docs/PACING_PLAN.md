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

> **STEPS 0, 3 + 4 — DONE (2026-12-12): the `?pace` readout, THE FASTER
> START, THE QUICK PICKS — plus THE INTRODUCTION SCHEDULE** (a new owner
> direction that arrived mid-task: *"fewer things interrupting the game and
> coming on screen as explanations towards the beginning… a lot of people
> will just be playing it for the first time"*). Rules: CLAUDE.md, "THE
> OPENING IS FAST AND PLAIN" and the STAGE DIVIDEND bullet's quick-pick
> exception. Evidence: `docs/baselines/MATRIX_PACE_STEP3_REPORT.md` and
> `MATRIX_PACE_STEP3_PHONE_REPORT.md` (control: `MATRIX_VIS_STEP1_REPORT.md`).
>
> **Measured (continuous autopilot runs, three seeds, play-seconds):**
>
> | | Before (control) | Now |
> |---|---|---|
> | First upgrade | 39.8s / 45.7s / 41.8s | **13.3s / 15.0s / 17.7s** |
> | Upgrades in the first 3:00 | 5 / 3 / 3 | **7 / 7 / 6** |
> | First six upgrades at (seed 1) | 40 · 66 · 123 · 155 · 165 · 227s | 13 · 26 · 51 · 90 · 106 · 122s |
> | Decisions per journey | 26–29 | 29–32 |
>
> | Stage (bot, committed seed) | 1280×900 before → now | 412×775 phone before → now |
> |---|---|---|
> | L1 | 32.2 → 20.2s (quick pick at 11.0s) | 22.1 → 17.1s (quick pick at 7.5s) |
> | L2 | 21.3 → 38.6s (see deviations) | 33.8 → 20.4s |
> | L3 Sovereign | 3-seed median 74.0 → 64.9s | 54.4 → 40.4s |
> | L4 | 34.3 → 23.1s (quick pick at 12.2s) | 26.9 → 16.5s (quick pick at 8.4s) |
> | L5 | 22.8 → 22.0s | 13.5 → 14.1s |
> | L6 Sovereign | 3-seed median 57.3 → 50.9s | 44.1 → 35.0s |
>
> Full matrix GREEN (187 scenarios, determinism PASS). Phone probe: one
> red, L16 at 18.2s — identical in the control run, not touched here.
> **Not settled:** the three continuous runs' LATE finales. Control: 2 of 3
> seeds reach the ending (the third grinds the L24 raid to the sim cap).
> This build: 3 of 3 with an 8-rider second flight on level 1, 1 of 3 with
> the committed 9-rider flight (the other two grind L24 / L27). A one-rider
> change at level 1 flipping realm 8–9 outcomes is the documented knife-edge
> seed chaos of those finales, not a measured weakening — but it is not
> proven either way at three seeds. Step 5 retunes those finales and should
> probe them per cell first.
>
> **What changed, stage by stage (flight game):**
>
> | Stage | Before | Now |
> |---|---|---|
> | L1 | 9 riders, a bonus flock, then an 11-rider evolved flight (3 HP). Region card, coach ×5 steps, REINFORCEMENTS card, a Rift shard, any pickup kind. | Two matched mini-rounds (9 riders, then 8 of the same rank and file at 2 HP) with the QUICK PICK between. Coach teaches fly + fire only. No flock, no Rift, shield + potion drops only. |
> | L2 | WANDERING WARDS condition + CLEANSE THE WARD objective + SHELL ARMOR + raid card + recovery card. | SHELL ARMOR and the charged shot, then a 4-rider flight. Nothing else. |
> | L3 | Sovereign at full work. | 25% less work (flight only). |
> | L4 | RING THE SKY BELLS objective, surge card, 25% rolled condition, 12-rider flight. | Two mini-rounds with the second QUICK PICK. The round call-out becomes a named strip; support lasers start dropping. |
> | L5 | BELLTOWER CROSSWINDS (double fire) + raid + recovery + final push + rock cover. | The warned RAID and its breather. Nothing else. |
> | L6 | Sovereign at full work. | 25% less work (flight only). |
> | L7 | SPECTRAL VEIL + two surges. | SPECTRAL VEIL. |
> | L8 | RISING CURRENT + SURVIVE THE MIGRATION + raid. | SURVIVE THE MIGRATION (the first objective) + the raid you know. |
> | L10 | ESCORT + rock cover (from L5). | ESCORT + ROCK TOMB cover (first seen here). |
> | L11+ | — | The realm condition from L11; surge L13, final push L14, bonus flock L16. From realm 5 the game is exactly as before. |
>
> Between stages in realms 1–2 there is now ONE screen (the hand, with the
> results as a header strip) instead of two, and a Forge with one possible
> action opens its hand directly.
>
> **THE INTRODUCTION SCHEDULE** — one table, `INTRO_SCHEDULE` in `js/data.js`;
> edit the level numbers to retune:
>
> | First stage | Mechanic | Pickup kind |
> |---|---|---|
> | L1 | fly + fire; the quick pick | shield, potion |
> | L2 | SHELL ARMOR + the charged shot (dives begin, unannounced) | — |
> | L3 | the first Sovereign | — |
> | L4 | the reinforcement call-out as a named strip | support lasers |
> | L5 | the warned RAID + its breather | score ×2, binding sigils |
> | L7 | SPECTRAL VEIL | fireball |
> | L8 | the first OBJECTIVE | slow-mo, aspect orbs |
> | L10 | ROCK TOMB cover | wide catch |
> | L11 | the realm CONDITION | draco missiles |
> | L13 | the SURGE beat; rolled arrival conditions | — |
> | L14 | the FINAL PUSH | — |
> | L16 | the bonus flock | — |
>
> Rationale: a first-time player's first two stages each used to carry four
> or five named systems. Now the first stage carries none, and no later
> stage adds more than one. What was cut from the opening is not lost — it
> is met later, one at a time. Costs, stated plainly: three authored
> flight objectives are no longer met (CLEANSE THE WARD on L2, SKY BELLS on
> L4 — they still exist in BREAKER/BLASTER) and realms 1–3 lose their
> realm condition in the flight game; the secret Rift needs a second visit
> (`G.riftOpen`: a brand-new player — no checkpoint, empty codex — does not
> get shards or the courier). Decisions: the schedule is keyed by STAGE, so
> trials, checkpoints and the journey all meet the same level (seeds stay
> comparable); BOSS RUSH plays only finales, where nothing is gated; it
> applies to the flight game only. A gate never moves a `gameRand()` draw.
>
> **Deviations from the text below, each measured:**
> - The hand after the quick pick is the unowned WEAPON ranks + the first
>   shield, not the support trio (which moves one hand later). With the
>   support trio straight after the quick pick, VOLLEY never appeared in a
>   curated hand and the three continuous runs' builds came out weaker (two
>   of three hit the sim cap on the L24 raid; one ordinary stage burned 153s
>   on a knockout attempt). With VOLLEY restored all three clear.
> - Level 2 kept a short second flight (4 riders) instead of being a single
>   round: on a 412px phone a single round measured 8.7s.
> - The quick pick is "tap a card, then INSTALL" like every other hand, not
>   one tap: the thumb is on the screen when it opens.
> - The level-1 quick pick shows no route panel (fewer things to read on a
>   new player's first screen); the level-4 one does.
> - A first relic rank drafted today no longer shows the "PATH REFORGED —
>   YOUR RANKS CARRIED OVER" card (it was written for old saves).
> - Autopilot times for these stages swing ±50% by seed (L1: 23–30s, L2:
>   22–55s at 1280×900 over four seeds). L2 on the committed desktop seed is
>   38.6s — outside the 15–26s target (a warning, not a failure): the bot
>   is slow against a small flight. Human times are still unmeasured — play
>   the first two realms with `?pace` on.
>
> **Budgets re-centred (only those §4 named; comments in `evaluateBudgets`):**
> non-finale floor 19s → 14s for realms 1–2; target band 20–32s → 15–26s for
> realms 1–2; flight finale hard floor 50s → 40s for L3 and L6 (named, like
> L21/L24); draft-count band 24–34 → 26–36. Nothing else moved.
>
> **Hooks left for step 5 (rounds late):** `stageRounds(lvl)` and
> `G.stageReinf0` (rounds a stage was built with), `quickPickLevel()` (which
> round breaks carry a decision — none beyond L1/L4), `advanceQuickPick`'s
> empty-field beat (the shape of a round-clear breath: dissolve fire, wait
> for an empty field), `EARLY_FLIGHT` (per-stage flight size/HP — the same
> table shape can size late rounds), and `L.quickAt` / `L.pickAt` in the
> ledger. Not done: round pips, ordinary-stage round resume, `attuneStageCap`
> by rounds, BOSS ROUND pips, late boss work, and the BOSS RUSH record `rev`
> stamp — note that flight-mode rush splits for finales 1–2 are already ~25%
> faster than records set before today.

> **STEP 5 — DONE (2026-12-12): THE LATE-GAME ROUNDS.** Rules: CLAUDE.md,
> "THE LATE GAME IS FOUGHT IN ROUNDS" and the STAGE DIVIDEND bullet.
> Evidence: `docs/baselines/MATRIX_PACE_STEP5_REPORT.md`, the phone probe
> `MATRIX_PACE_STEP5_PHONE_REPORT.md`, and nine continuous journeys in
> `MATRIX_PACE_STEP5_JOURNEYS{,B,C}_REPORT.md` (control: `MATRIX_PACE_STEP3`).
>
> **First, the open risk from steps 3–4 (late finales grinding to the sim
> cap) — attributed.** Three source trees (the build before step 3, the
> committed build, the committed build with an 8-rider level-1 flight), nine
> continuous journeys each (the three committed seeds plus two re-seeded
> sets, `BASE_SEEDX`):
>
> | | Reached the ending | Median knockouts per journey |
> |---|---|---|
> | Before step 3 (control) | 6 of 9 | 5 |
> | Committed (9 riders) | 7 of 9 | 7 |
> | 8-rider variant | 9 of 9 | 3 |
>
> - **Not a regression from steps 3–4.** The committed build finishes at
>   least as often as the control; its two failures are both on the
>   committed seed set (0 of 6 on the other seeds). The L24 and L27 finales
>   themselves are BIT-IDENTICAL in all three trees as per-cell probes
>   (`A-sweep-J24/J26/J27`, `B-finale-L24/L27-junkie`, four seed sets) —
>   what differs is only which build the journey arrives with, and a
>   one-rider change at level 1 reshuffles every later draft roll. Nine
>   journeys cannot separate 7/9 from 9/9. The 9-rider flight stays.
> - **Two real, older defects were underneath it** (both present in the
>   control), and both are fixed here:
>   1. **An unwinnable stall in flight finales.** Boss waves descend a few
>      pixels a second ("a whisper of constant pressure"); the walled modes
>      push that back at the danger line, but the flight game's finale
>      actors are exempt from the danger line, so the descent was unbounded.
>      In a long fight the bosses sank BELOW the ship, where no shot reaches
>      (measured: the L27 linked pair at y = 2500–5000 on a 900px screen,
>      health frozen, until the sim cap). The drift is now bounded in the
>      flight game (16% of the screen height).
>   2. **Knockout spirals for builds with no shield path.** Every 10–27
>      knockout grind on the L24 raid was a build without AEGIS dying to the
>      same three or four heavy hits each attempt; easing the boss pool
>      (SOVEREIGN MERCY) never changed that. Mercy now has a second half:
>      from the third knockout on one finale the retry opens under one
>      seeded ward per knockout past the second (at most two).
>
> **What was built.**
> - **Rounds in ordinary stages, realms 4–9** (`LATE_ROUNDS`, state.js). A
>   round is one or more flights fought back to back; between rounds the
>   field is empty for 1.2s, the HUD pips step and one strip names the round.
>   Never more simultaneous actors.
>
>   | Realm | Rounds (flights per round) | Was |
>   |---|---|---|
>   | 4–5 | 2 rounds (2 + 2) | 3 flights, unmarked |
>   | 6 | 3 rounds (2 + 2 + 2) | 3 flights |
>   | 7 | 3 rounds (2 + 1 + 1) | 4 flights |
>   | 8–9 | 3 rounds (3 + 3 + 2) | 5 flights (6 on L26) |
>
>   (The plan's text said "realms 6, 8 and 9 gain rounds to reach three";
>   in the code those realms already flew 3–5 unmarked flights, so a round
>   had to be a GROUP of flights — the table above is the measured sizing.)
> - **Objective stages have no rounds** (L10 escort, L14 lanes, L17 defend,
>   L23 undercard): completing the objective still ends the stage — the
>   standing "no grind wave after an objective" rule — and the goal pill is
>   their cue. Not lengthened here.
> - **BOSS ROUND 1/2/3** on every finale, from the three beats each format
>   already has. No format was redesigned.
> - **The cue**: pips + `ROUND 2/3` / `BOSS ROUND 2/3` in the top bar's
>   breadcrumb line (fixed place, never mid-screen), a 0.9s pip flare, and
>   one two-line strip when an ordinary round opens.
> - **No mid-stage hands between late rounds.** Decided against: the plan's
>   cadence curve wants decisions per minute to fall late (rising interval,
>   §2), and a hand between rounds would have pushed realm 8–9 back above
>   one a minute. Instead a longer stage earns a WIDER hand:
>   `attuneStageCap` is 55 + 15 per round past the first, and an authored
>   round's riders pay resonance (SURVIVE top-ups and bonus flocks still pay
>   nothing).
> - **Knockout in round 2+ resumes at that round** (never saved).
> - **Late flight boss work** (`FINALE_WORK_MODE.junkie`, realms 4–9):
>   ×1.3, 1.25, 1.25, 1.1, 1.15, 1.2. BREAKER and BLASTER untouched.
> - **BOSS RUSH** plays only finales: BOSS ROUND pips, armory unchanged,
>   flight records carry `rev 2` (an older record shows as EARLIER BEST and
>   is replaced, not raced). Trials, resumed checkpoints and the Time Spiral
>   meet the same rounds as the journey; the daily is BREAKER (no rounds).
>   Checkpoints stay schema v5 — nothing about a round is stored.
>
> **Measured — nine continuous journeys before and after** (autopilot,
> 1280×900, play-minutes per realm including knockout retries):
>
> | Realm | Before: minutes (range) | After: minutes (range) | After, journeys with no knockout there | Decisions/min before → after |
> |---|---|---|---|---|
> | 4 | 2.0 (1.4–2.7) | 2.6 (1.9–2.9) | 2.6 | 1.53 → 1.15 |
> | 5 | 1.9 (1.4–2.6) | 2.1 (1.6–3.8) | 2.1 | 1.56 → 1.40 |
> | 6 | 2.1 (1.3–3.3) | 2.5 (1.9–3.7) | 2.5 | 1.41 → 1.20 |
> | 7 | 3.4 (2.3–4.5) | 3.8 (2.6–4.9) | 3.8 | 0.95 → 0.81 |
> | 8 | 2.8 (2.3–25.4) | 6.4 (2.9–9.3) | 2.9 (2 journeys) | 1.06 → 0.61 |
> | 9 | 4.3 (2.6–9.3) | 5.8 (3.9–11.4) | 4.3 (1 journey) | 0.69 → 0.52 |
>
> (The nine "after" journeys ran with realm 5's boss at ×1.2; it shipped at
> ×1.25 — the committed matrix's three journeys, all of which reach the
> ending, carry the final value.)
> Realms 1–3 are unchanged (1.8 / 2.0 / 2.4 minutes; 2.2 / 2.0 / 1.25
> decisions a minute). Endings: 7 of 9 before, **9 of 9 after**; median
> knockouts per journey 7 → 6; decisions per journey 28–34, median 30.
> **Read realms 8–9 with care:** a clean pass is 3–4 minutes, but the
> autopilot was knocked out in realm 8 on seven of nine journeys (four of
> nine before), and its retries are what make the median 6.4. The worst
> realm fell from 25 minutes to 11. A person is not the autopilot — realm 8's
> raid is the stage to watch on a phone.
>
> | Stage (committed seed, 1280×900) | Before → now |
> |---|---|
> | L11 · L13 (two rounds) | 28 → 35s · 33 → 44s |
> | L16 (three rounds) | 25 → 56s |
> | L19 · L20 | 67 → 67s · 64 → 66s |
> | L22 · L25 · L26 | 41 → 63s · 44 → 67s · 37 → 51s |
> | Objective stages L10 · L14 · L17 · L23 | 38 · 30 · 22 · 34s (unchanged) |
> | Flight Sovereigns, 3-seed median: L12 · L15 · L18 | 50 → 60s · 57 → 61s · 59 → 70s |
> | L21 · L24 · L27 | 60 → 65s · 46 → 48s · 51 → 70s |
>
> At a 412×775 phone the same stages run shorter (L16 38s, L19 42s, L22
> 51s, L25 56s, L26 43s) — all clear, no red; the old phone red (L16 at
> 18.2s) is gone.
>
> **Short of the plan, stated plainly.** Late bosses were to reach 80–100s;
> the banked-build medians are 65 / 48 / 70s. Higher work was tried and
> rejected on evidence: at ×1.3–1.6 on realms 7–9, three to five of nine
> journeys ground to the sim cap (13–26 knockouts, on the raid or the
> chase). The raid in particular barely moves with work (46 → 48s at
> ×1.15). Making those two fights longer needs a change to the fights
> themselves, not a bigger pool. Realms 4–6 run 2.1–2.6 minutes, as §4's
> table intended (two rounds), not 3–4.
>
> **Budgets re-centred (only those §4 named; comments in `evaluateBudgets`):**
> the non-finale ceiling 90s → 100s for realms 6–9; target bands by round
> count (two-round stages 30–50s, realm 6 40–62s, realms 7–9 48–80s;
> objective stages keep their old bands). The 19s floor, the finale bands,
> the draft-count band (26–36), the knockout-overhead rail (150s) and the
> shield income caps were re-checked and did NOT move. One harness line
> changed that is not a budget: the mercy ward counts as a start-of-attempt
> seed, like AEGIS Guard, in the shield-income check.
>
> **Not done / not verified:** the 50-node visibility audit and the other
> step 1–2 leftovers; objective-stage length; human times (play realms 7–9
> with `?pace`); frame cost of three-round stages on a real phone (`?fps`).
> One oddity seen and not chased: the FIRST level-22 run of a page differs
> from every later same-seed run (before any round code executes), so the
> suite's round-determinism check uses a warm-up pass.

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

**Step 5, after the merge with the five elements (2026-12-12).** The merged
build was RED on five budgets; attribution and fixes are written up in
`docs/ELEMENTS_PLAN.md` ("After the merge"). What it means for this plan:

- No step-5 number moved. `LATE_ROUNDS` and `FINALE_WORK_MODE.junkie` are as
  shipped. Lower raid work was tried over nine journeys each (×1.07, ×1.0):
  the slowest knockout attempt stayed at 157-166s and seven of nine
  journeys reached the ending in both, against six of nine at ×1.15 —
  inside the noise, so ×1.15 stays.
- The 150s knockout-attempt rail is now 180s. Rounds alone already reached
  143s; a weak build's own clear of the raid takes 120-165s.
- BLASTER's realm-4 and realm-9 finales carry more work on the five-element
  skin only (`FINALE_WORK_MODE_RING`); the shared BLASTER row is unchanged.
- Still open for the owner: the nine-of-nine journeys measured on step 5
  alone are six of nine on the merged build, and a weak build's three-round
  stages in realms 8-9 run about three minutes each.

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
