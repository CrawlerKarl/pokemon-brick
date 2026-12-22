# Implementation log

Chronological record of completed roadmap work and unresolved design
decisions. Newest entries first. Roadmap: `FULL_GAME_ROADMAP.md`.

---

## 2026-12-22 — THE MERGES: three early weapons made from two

Owner: play stops "world two or three… more of the same in the upgrades",
wants "constant upgrades that are interesting and exciting", "look feel
spectacular" while "super smooth on mobile".

**What changed.** The first real transformation used to need the Final Form
(realm 7+). Now two families at rank 2 merge into a new weapon, as early as
the start of realm 2: SCATTER CANNON, CHAIN BOLT, BLADE RING (`js/merges.js`,
`WEB_MERGES`). A merged pair counts as one family, so a slot opens and the
build keeps growing. The 15 fusions open at Form II (about realm 4) instead
of Form III. Saves are additive (schema v5 unchanged).

**Measured** (autopilot, old game against new, three continuous journeys;
MATRIX_MERGES_REPORT, GREEN, 259 scenarios): first merge at stage 5 in all
three (the first web node used to land at stage 16-17, or never); plain
mastery repeats 9/8/13 → 2/0/7; knockouts 1/1/5 → 1/0/0; journey time
1595/1505/2336s → 1182/1330/1514s. Bot times are not human times.

**Still thin.** Only one of the three bot journeys took a second merge, and
its next transformation after that came at stage 20-25: fusions are OPEN at
Form II but still ask for three ranks in both paths, a capstone and often a
bridge. If players feel a lull in realms 5-6, that recipe is the next lever.

**Balance.** The stronger early weapons cut realm 4-6 ordinary stages by
25-50% and dropped L18 under its band, so `mergeWaveMul` adds 20% to realm
4-6 rank and file and two finales carry more work
(`FINALE_WORK_MODE_RING.junkie`, realms 2 and 6; `RUSH_REV_RING.junkie` 3).
Scatter also lost too much at range: the cone now stops widening at 340px
and a far pellet does 30%.

**Phone cost** (412×775, software canvas): merges add at most 0.2ms of draw
and 0.35 painted screens a frame, no gradients, no blur. The physical Pixel
is still unconfirmed.

## 2026-12-12 — MATCHUP MARKS, THE TOAST, RELIC DEPTH

Owner, after the 60 FPS fix ("It's better"): make super-effective / weak hits more obvious, make the falling objects less flat, and find a less intrusive, more informative way for the pop-up info boxes.

- **Matchups:** effectiveness used to show only as a text pill above the ship ("SUPER EFFECTIVE · 2× DAMAGE"), rate-limited to one every 0.45s, and nothing on the creature at all. `effMark` (state.js) now marks the struck creature on every matchup hit (per-creature 0.14s gate); `drawEffMarks` (render.js) draws gold up-chevrons + an impact star for SUPER, a grey shield hexagon + a down-chevron for WEAK. The notice text teaches once per realm (`effTeach`). Light cues now win the colour of the hit flash they ride (before, the white hit flash hid the cue at the moment of impact).
- **Toast:** the in-play announcement strip spanned the screen (W−12) over the flock. It is now left-docked, ≤80% of a phone's width, with a medallion, ≤3 wrapped lines, a drain line, a slide from the edge, and pointer rings under the card + a dotted leader for cards about field subjects. Serve-state cards use it too; hero cards stay centred. The combat notice moved from above the ship to the same slot on touch. The slide is dormant wherever `uiMotionLive()` is false — the first gate run went red on label containment because a scene caught a card mid-slide.
- **Relics:** baked bevel (lit brass, chamfer, dark-cored glass so the rune always reads — the first try lit the centre and washed the runes out), a tilt that shows a brass edge (two edge draws + the face), a baked shadow and a light trail. Element orbs bake to a glass sphere (and drop a per-frame shadowBlur 16 under relicDrops).

## 2026-12-12 — THE TYPE SYSTEM, and fewer words

**Owner** (after the readability pass went live): "I think that the text is
just hard to read. Maybe we re-examine the fonts. On this one the letters
just run into each other. Also, I feel like there are too many words on the
screen. Especially on the step two of two screen."

**Fonts.** The game set every label in Orbitron at weight 800–900. Orbitron
is a wide display face with tight sidebearings; making it 15% larger did
not stop small heavy caps from closing up. `typeResolve` (setup.js) now
splits the type in the one font interception: under 15.5px effective → the
device's UI sans (`system-ui` stack) at 700/600 with 4.5% tracking; 15.5px
and up → Orbitron with 3% tracking, 900 only from 20px. Call sites are
unchanged. `fitLabel` forces the face chosen for the requested size while
it shrinks, so a row of buttons cannot split between faces. No font file
was added (the game stays dependency-free and offline).

**Words.** Challenge screen: header is "CHOOSE YOUR CHALLENGE" (no "STEP 2
OF 2 ·"); the vessel recap has no ability sentence; LIGHT and DARK are a
name + three words (the satellite sentences are gone, cards back to ≤78px);
UNSWORN has no sub-label; difficulty cards are name + HP pips + one tone
word; PRACTICE and LAUNCH have no sub-lines; the oath prompt is "PICK AN
OATH ↑". Vessel select: header shortened, no button sub-lines, the
archetype phrase wraps instead of ellipsizing, the evolution line is
desktop-only. Drafts: one footer line on phones, no "TAP ONE TO INSPECT" /
"JOURNAL" sub-lines on touch. Results: no flavour quote on phones, no "TAP
ANYWHERE". Pause: no "TAP TO MUTE" / "OR TAP ANYWHERE". The charge tutor
("HOLD FIRE — CHARGE A SHOT") was still docked beside the fire button — it
now uses the top lane on touch.

**Checked.** Suite 150/150 (type-system assertions added to the readability
test), gate green, 68 scenes contained. Looked at, phone portrait:
challenge, vessel select, a draft, results, game over, live play with the
charge tutor. **Not checked:** a real phone — and the label face differs by
device (Roboto on Android, San Francisco on Apple), so the owner's Pixel
will not match these Mac-rendered screenshots exactly.

---

## 2026-12-12 — READABILITY: phone text baseline, readable greys, banners out from under the thumb

**Owner.** "So much of the text is too small, light, gray and difficult to
read. The banners. When you get things that appear in the middle of the
screen, your finger is on top of. Think about this from the user
perspective and fix these and other accessibility issues."

**Audit.** render.js asked for text as small as 6–8px (`min:` 7 ×15, 7.5
×31, 8 ×49) and sized most labels at 8.5–10.5px — desktop numbers on a
412px phone. `UI.mute` (#6b7c96) was used 49 times at about 4:1 on a panel.
The in-play strip rode "the low band between the formation floor and the
ship's lane" in the shooter modes — directly above the ship, which is where
a steering thumb sits; the coach pill was anchored beside the FIRE pad.

**Fixes.**
1. `textBaseScale()` — +15% portrait phone, +8% landscape phone, desktop 1×,
   through the existing single font interception (TEXT SIZE multiplies on
   top). This exposed a real flaw in that interception: it skipped any
   string equal to a previous OUTPUT (a read-back guard), and at 1.15 the
   output of 10px is 11.5px — the standard label size — so those labels
   silently stayed small. The guard is removed, the one read-back
   (`menuLayout`) now uses save/restore, and the scale-change cache reset
   happens before the fast path.
2. `fitLabel` floor of 8 (size and min), so nothing shrinks into the 6–7px
   range; it ellipsizes instead.
3. Tokens: ink #f2f6ff, sub #c6d2e4 (9.2:1 on the lightest panel), mute
   #9aa9c0 (5.9:1); five legacy greys lifted in step.
4. `uiTopLaneY()` — on tall touch screens the announce strip, the coach and
   the classic hint pill sit under the HUD; hero cards cap at the upper
   third. Strip type 15.5/11 (was 14.5/10) on a taller plate; the centre
   card is a near-opaque plate with 13.5/11.5 type.
5. Draft row cards: the footer shows the delta whole, and the synergy hint
   only when both fit — it used to print two ellipsized fragments.
6. Oath cards up to 112px tall so the oath's sentence fits; UNSWORN's
   sub-label is FOR NOW (SWEAR LATER no longer fit).
7. `prefers-reduced-motion` switches the UI transitions off.

**Checked.** Suite 150/150 (new test: baseline by viewport, exact scaling
incl. the 11.5px case, the floor, contrast ratios, mouse placement
unchanged). Gate green — the 68 scenes' fitted-label containment and
surface-overlap contracts hold with the larger type and the top lane.
Looked at, phone portrait: a banner in live play, a draft, results,
challenge/oath, settings ACCESS. **Not checked:** a real phone; landscape
and desktop by eye after the change.

---

## 2026-12-11 — THE HOME SCREEN IS ONE GAME: a hero card for the flight game, the other two in THE VAULT

**Owner.** "I want to do away with the other two games for the moment.
Retire them to a hidden button and redesign the home screen for just our
main game." (Earlier the same day: AETHERFALL only; the flight mode is
called AETHERFALL.)

**Built.** `menuLayout()` (config.js) no longer lays out three cards: the
content zone is one HERO card — scene, text block, action row — stacked on
portrait phones and scene-left / text-right on wide screens. `drawHomeHero`
(render.js) draws it; `drawDioStarfighter` gained a `hero` variant (the
first realm's own roster via `regionRoster` in two ranks, a larger vessel,
the realm Sovereign's portrait at 17% behind the formation, a realm-accent
floor glow). The small cards' fixed creature ids predate skins and showed
vessel sprites as "enemies" under AETHERFALL; the hero scene reads the
active skin's roster instead. The text block carries the recipe line, the
sentence, a nine-realm route (travelled / current / ahead) and PLAY — or
CONTINUE + NEW when a checkpoint exists. Wide screens add four plain
how-it-plays lines. THE VAULT (`vaultOpen`, `vaultLayout`, `drawVault`,
`drawVaultCard`) holds BREAKER, BLASTER and the daily run behind a small
unlabelled key at the end of the utility row; `openSetupFor(modeKey)`
(input.js) is the one way into setup from either place. Removed: the
three-door card renderer, the daily chip on the Breaker card, the desktop
journey line, and ~150 lines of dead legacy menu code (`drawMenu`'s tail
behind an early return, `drawModeCard`).

**Checked.** Suite 149/149 (the home tests were rewritten: hero leads the
screen, PLAY opens the flight setup, the key opens the vault, a tap outside
closes it, each vault card opens its game's setup; the viewport-fit sweep
now covers the hero, the key and every vault rect at six sizes). Gate
green, 34 scenes (new `vault` scene). Looked at with full effects: home at
412×775, 320×568, 667×375 and 1280×800, home with a saved journey, the
vault at 412×775, 320×568 and 667×375. **Not checked:** a real phone; the
Pokémon edition's home (same layout, its own sprites).

---

## 2026-12-11 — INTERFACE DEPTH + MOTION: lit panels, travelling keys, screen transitions (owner: "not much that's flat")

**Brief.** The owner pointed at his photo project (`~/Downloads/Photo
Project`): every button has an animation, every screen change a
transition, little is flat. Studied there: smoked-glass panes with an edge
highlight, sheen and lift; a selection lens sliding between tabs (0.42s);
sheets rising 10px in 0.24s; a 0.985 press scale on every control.

**Process.** Four playable phone mockups on one canvas
(https://claude.ai/artifact/NHjWSnuv1CacjzgJR3nQt3): A smoked glass,
B hologram, C forged metal, then D after his answer — "something between A
and C; the thing I dislike most is the heavy shadow underneath the buttons
in C". D = A's glass and depth-stack transition + C's key travel, latched
selections and brass nameplate, on a 2px lip.

**Built (render.js kit + input.js hooks; presentation only).**
1. *Material.* `uiPanel`/`uiButton`/`uiChip`/`uiTile` draw a lip, the fill,
   a top-lit form shade and a bright top edge. The shade is one cached
   unit gradient per material, stretched onto each panel by transforming
   at `fill()` — zero gradient allocations per frame (the storm ledger is
   unchanged: grad 0.4 · blur 1 · 4.41 screens/frame). Panel tokens moved
   from near-black to a smoked navy. `uiStage` gained two drifting colour
   fields (baked discs; dropped at effects rung 2). `uiSheen`, `uiInset`.
2. *Keys.* `uiTouch` registers each control's rect; `uiPressAt`/`uiRelease`
   (input.js) record the press; the key travels down its lip, lights, and
   springs back (damped cosine, brief overshoot). Idle: a glint across a
   primary slab, a spark along a secondary's top edge, phase from position.
3. *Transitions.* Actions fire on press, so the old screen is gone by the
   next frame: `uiFrameBegin` snapshots the canvas when `uiSurfaceKey`
   changes and `uiDrawTransition` plays it out — step in (recede + fade),
   step back (drop away), launch (the menu parts like doors; the game is
   live behind them from frame one, input is never blocked), draft → stage
   (fade). The pressed control is lit on the outgoing snapshot and a ring
   opens from the tap. Live combat is one surface.
4. *Travel.* `uiLens`/`uiSelRing` (vessel tiles, archetype, oath,
   difficulty, trial picker, journal filters, draft cards), `uiEase`
   (switch knobs, slider fill), `uiSince`/`uiPop` (overlay entrance).
5. *Settings sheet* rebuilt on the kit: recessed tab channel with a sliding
   lens, recessed sliders with a lit knob (the per-slider `shadowBlur` is
   gone), switch pills whose knob travels.
6. *STARFIGHTER → AETHERFALL* in the AETHERFALL edition: one lexicon rule;
   two dynamic strings wrapped in `lex()`.

7. *Second pass — the screens outside the kit* (owner: "make sure none of
   the screens are flat"). `uiSlab` gives a hand-coloured box the kit's
   lip, form shade and lit edge: codex cells and tabs (now a recessed
   channel with a sliding lens), Sovereign tiles, the boss page and
   creature card (plus sheen), save-page buttons, cheat chips, the
   ending's buttons, the art-loading card. `uiSheet` pops a whole overlay
   forward (pause, trial picker, cheats, boss page, creature card);
   `dim()` now draws in the base transform so a popping sheet's scrim
   still covers the screen. FIRE and SURGE pads are domed keys on a lip —
   the lip closes and the dome lights while the thumb is down.

**Dormancy.** Transitions, entrances and lens travel are off under `?dev`
(unless `?motion`), the suite, reduce-flash and the screenshot freeze —
the gate's 66 scenes and every measured frame are settled frames.
`UIM.hold` pins the UI clock (how the mid-transition review frames were
taken).

**Checked.** Suite 149/149 (new test: surface key, dormancy, press travel
and settle, shared shade, 0 `gameRand`). Full gate green after the kit
change. Looked at, 412×775, full effects: title, vessel select, challenge,
settings, a draft, results, the combat HUD, and two transitions frozen
mid-flight. **Not checked:** a real phone; the pokemon edition's screens;
the hand-drawn surfaces listed in the handoff, which did not change.

---

## 2026-12-11 — LIVING SKELETONS, second pass: the behaviour layer, measured travel limits, the atlas budget — and BREAKER measured at a phone

Owner, the same day the first skeleton pass shipped: *"do whatever is needed
to make the sprites look alive. If they have wings, they should flap. They
should look like real creatures not just pictures that move across the
screen."* The skeletons were live on both sites (checked: `AetherLife`
enabled, every flyer rigged and posed). So the brief was read as "the
motion that shipped does not read", and the first job was to LOOK.

**§1 What the phone actually showed.** A new view — a contact sheet that
follows live actors through 10 gameplay frames at 412×775, cropped around
the body so only its own motion shows (`tools/shot.js --film`) — said what
the 512px rig filmstrips could not: at ~55px the first enemy of the game
(pipkin, 104) and most of the roster were ten near-identical frames. Three
causes, all real:
- **Amplitudes authored for a preview, not for play.** Median leg swing 9°,
  head nod 4°, a quadruped's body bob 0.7 rig units ≈ 0.4px (101 of the 204
  creature rigs are quadrupeds). The first pass had also — correctly — taken
  the old whole-sprite gait OFF rigged bodies, so many creatures moved LESS
  than before the rigs.
- **One loop whatever the creature was doing.** Hovering, diving, winding
  up, being shot: the same cycle at the same rate.
- **The atlas silently dropped actors.** 1024² with a 24% tile margin held
  ~25 phone flyers; a Sovereign's three 320px passes filled it alone, so a
  boss with guards mostly drew as still pictures. And the Sovereign prepass
  guard (`bare && br.isBoss`) could never fire — `bareMon()` is false for
  every boss — so each boss also paid a wasted card tile.

**§2 What shipped (all presentation; the sim is untouched).**
- **Class gains** (`js/aetherlife.js`): every part is classified by motion +
  name (wing / leg / arm / head / tail / ear / soft appendage / glow / fin);
  creatures — never vessels — take a per-class amplitude gain under an
  anatomical cap, a floor on body bob and breathing; Sovereigns a gentler
  set. Applied at mesh build, so wall cards and the cached loop get it too.
- **Measured travel limits** (`tools/rig-limits.js` → `art/rigs/limits.json`
  → each part's `lim`). The blanket gain smeared a few rigs (a curled tail
  unrolled into a streak, packed legs crossed). A sprite is ONE layer of
  paint: a limb cannot slide over its neighbour, so how far it may turn
  depends on the art. The tool holds each part alone at a growing angle
  through the real engine (tails also mid-ripple) and stops when visible
  triangles fold or their principal stretches leave 0.33–1.8 (a smear
  shears without changing area — an area test misses it). 204 rigs, 1397
  parts; 104 parts have less room than their authored stroke on one side
  and simply keep the authored stroke. The runtime stops softly at the
  limit (linear to 70%, then eased — a hard clamp flat-tops a swing).
  Honest limit of the metric: a thin curled tail can still shear slightly
  at 200px preview size; tail/appendage gains were pulled back to 1.35 for
  that reason and the trailing motion (below) carries the rest.
- **The behaviour layer** (`AetherLife.actor()` / `drive()`, fed by
  `lifeDrive()` in render.js): one small presentation state per free flyer
  and per Sovereign. Loop RATE follows effort (climbing and accelerating
  beat harder; a dive is a stoop — wings swept, barely beating). Tails,
  ears, antennae and legs TRAIL behind the body's motion on an underdamped
  spring, so they stream behind a dive and whip through a turn. A shooter
  GATHERS across its telegraph (wings up and held, head back, ears pinned,
  core glow swelling) and snaps through on release; a hit is a FLINCH and
  the blow whips the trailing parts; the head WATCHES the player; idle
  creatures fidget (an ear flick, a glance, a tail swish, a wing ruffle —
  `Math.random`, never `gameRand`). Riders holding formation phase-lock to
  their squad's clock, a wave down the rank — slewed, never snapped — so a
  rank still reads as one formation (the AFT-028 rule), while a committed
  mover runs on its own effort.
- **CPU posing for those actors**, sparse per-part vertex lists, a 28-cell
  lattice between the two cached ones, one pooled dynamic buffer each per
  frame (a Sovereign's shadow, rim and body share ONE pose). Wall cards keep
  the cached 48-step loop. Measured on desktop headless: +0.5–0.7 ms/frame
  for a dozen flyers, atlas copied once per frame.
- **The atlas is budgeted** (`AetherLife.fit`): the prepass gathers every
  size first and, if the frame would not fit, renders every tile a little
  smaller. Nothing falls back to a still picture because the flock is
  large. Tile margin 24% → 18%; a Sovereign's shadow and rim ride half-size
  tiles and are posed in the prepass with everything else. Verified at
  DPR 3: finale rounds animate the Sovereign 600/600 frames, zero overflow.

**§3 What the art cannot give.** A bird painted with its wings folded
against its body (the realm-6 owls) can only flutter: there is no painted
wing to spread and nothing behind it to reveal. A true flap for those needs
art drawn wings-out (or a second frame) from the production pipeline — the
engine is ready for it. Wings painted clear of the body flap fully.

**§4 BREAKER and BLASTER at a phone — measured for the first time.**
`npm run baseline` sweeps only STARFIGHTER's ordinary stages (the handoff's
`A-sweep-B/-C` cells never existed), so this was a scratch probe: all 18
ordinary stages × 2 seeds × both modes, the same review bot, 412×775 against
1280×900. It is a REVIEW bot — the absolute seconds are not balance
evidence; the phone-vs-desktop ratios and the brick counts are.
- **BREAKER, before:** a phone got 6 columns of 43×37 cards inside 54px
  side margins reserved "for the march" (a BREAKER wall never marches); a
  quarter of the width sat empty; every card was a `tinyCard`; realms 1–5
  carried ~40% fewer bricks than desktop (15 vs 25.5, 16 vs 30, 14 vs 23)
  and the bot cleared the same stages 2–4× faster.
- **BREAKER, after** (`classicPhone`, state.js — ordinary stages only): 7
  columns across the width (6 under 380px), 46×39 cards, one row deeper.
  Brick counts now track desktop (24 vs 25.5 · 27.5 vs 30 · 35 vs 40 ·
  40 vs 40). Stages are still quicker on a phone than on a desktop — a
  narrower field returns the ball sooner; that is geometry, not a cut
  roster, and it is the owner's call whether late stages want more.
  320×568 stays 6 columns and is short by construction (rows are capped by
  the viewport).
- **BLASTER, measured, NOT changed:** same flyer counts as desktop at every
  stage; the wall is 40–50% smaller (L13 8.5 vs 17.5 cards, L22 6 vs 12);
  total spawns ~10% lower late; the bot's clears ~25% shorter. Its flyers
  are laid out against the wall rectangle, so widening it is a geometry
  change that needs the flyer↔wall suite — left for a round of its own.
- Found on the way: BREAKER's first-wave coach pill printed across the
  realm card's title on a fast first launch (it never checked for a live
  announcement). Fixed. Still open: BREAKER shows the realm's flight-rule
  card ("LEY CROSSWINDS — THE LEY LINES BEND EVERY FLIGHT PATH") in a mode
  where nothing flies.

**§5 Gate.** Suite 148/148 (two new tests: the behaviour layer end to end
on a real rig with `gameRand` wrapped — zero draws; limits present for
every creature part and holding under an absurd request; the atlas budget).
Full gate GREEN in 75s, 66 scenes, boss storm 1.51ms, 4.42 screens/frame.
`npm run baseline` was not re-run: the life engine is render-only and the
BREAKER change is unreachable at the matrix's 1280×900.

**§6 Never logged at the time — the three commits earlier the same day.**
`62ff8c1` LIVING ART (baked drop shadow, one key-light layer made of the
sprite's own brightened pixels, alloy sheen, wind-up/lunge on the whole
sprite, breathing Sovereigns); `c765286` LIVING SKELETONS, first pass (258
hand-checked rigs in `art/rigs/`, `tools/build-rigs.js` + `rig-preview.js`,
`js/aetherlife.js` skinning the art onto a WebGL mesh, one atlas per
frame); `da9f77d` the Pages Actions workflow (the branch build published
1.13 GB and timed out; the workflow uploads ~60 MB — the repo minus masters,
mockups, rig sources, docs and tools — and fails above 900 MB). CLAUDE.md
carried all three; this log and the handoff did not.

---

## 2026-11-13 — AFT-029 (slice 3): the game was never measured at a phone — ranks, the overlap truth, the audio rebuild, the screen redesigns

Owner: "limit reset. fix all that remains." Four builders ran in parallel
(title/vessel-select, results/draft/Forge/pause, combat HUD, music engine)
on a shared design kit (`UI`, `uiPanel`, `uiButton`, `uiChip`, `uiEnter`,
`uiStage` — top of render.js) while the motion/layout work below was done
by measurement. `tools/run-baseline.js` gained `BASE_VP=412x775` (pair with
`BASE_QUERY=touch`): **the balance matrix had only ever run at 1280×900.**

**§1 A phone fielded half the game.** The squad builder's spacing guarantee
caps riders by the formation's WIDTH. At 412px: level 1 seated 5 of 9
riders, level 17 seated 10 of 20, level 26 seated 9 of 26; the STARFIGHTER
sweep averaged 34.9s a stage against ~46s on desktop and level 2 could end
in 5 seconds. Fix (tall phones only — `W < 560 && H > 1.5·W`): the airspace
floor starts at 50% of the screen instead of 42% (still ≥170px clear of the
vessel), sprites run 18% larger, lattice squads (arc/chevron/lane) are
seated HONESTLY (a row holds what its real width holds at the solver's own
minimum distance) and stand in up to THREE RANKS, slot beneath slot
(`F.rowDy`); riders that still cannot be seated are owed to the
reinforcement flights (`G.reinfBonus`, +1 flight when the debt is large).
Phone roster: 314/315 of the intended riders. Phone sweep mean 34.9 → 39.0s.

**§2 Squads were standing inside each other — everywhere.** A probe over
all eighteen ordinary STARFIGHTER stages counted settled riders closer than
90% of the solver's own distance: thousands of pair-frames per stage, up to
79px deep, at 1280×900 as well as on a phone, plus riders parked past the
screen edge. Three causes: (a) authored choreography was EXEMPT from the
separation solver ("it holds its own clean slots" — it does not: nested
rings sat 40px apart for 60px sprites, pincer wings close onto each other,
the mastery phalanx spaced riders rx·0.42 apart); (b) the eased blend
settled at ~88% of the needed separation, so every standing neighbour sat a
few px inside the other forever; (c) AFT-028's rank spawned every SURVIVE
top-up flight onto the SAME slots as the one before. Fixes: every settled
flyer is solved on every screen; the blend takes the solve exactly unless
the offset is GROWING (only growth is eased); a ring under a larger ring
sharing its centre is pulled in to a full sprite gap, a ring seats only what
its minor axis holds, and one too small for three riders is not manned;
phalanx slots have a floor (`F.cell`); a rank arrives into FREE AIR above or
below the living flyers (fewer ranks if only part fits, skipped if none);
riders are clamped on-screen. The suite flew ONE junkie level in its
overlap test — level 4, the one clean family. It now flies all eighteen at
412×775 and 1280×800 (`AFT-029: every STARFIGHTER stage…`): worst standing
overlap 4/360 frames on a phone, 17/360 on desktop.

**§3 Also in this slice.** The LANDING (landmarks rise back during
`resolve`, mirror of the take-off); AETHERFALL's realm bosses are
SOVEREIGNS everywhere (lexicon + `stageNames` + the reveal line through
`lex`); `swingX` may be zero (a body that already spans the screen holds
still); level-2 wardbreak can still be finished in under ten seconds by a
player who beelines the three sources — that is the authored "outsmart the
wave" rule, left alone.

**§4 The audio rebuild (builder report, measured not heard).** Compositions
untouched (`ADVENTURE_MUSIC`, `buildMusicPattern`, `bossMusicHeat`). Voices:
subtractive leads (two detuned oscillators → resonant lowpass with its own
envelope, vibrato on long notes), FM bell/marimba/glass, soft-clipped
guitar/drive, a stereo detuned pad that ducks on the kick, sub+harmonic
bass, a synthesized kit per region (`MUSIC_KITS`), arps/sparkle/counter in
the stereo field. Bus: glue compressor → limiter → soft clip; `musicDry` for
bass/kick; highpassed reverb return. Measured: themes −40…−34.5 →
−29.9…−27.4 LUFS (2.5 dB spread), stereo correlation 0.99 → 0.78–0.94, a
40-hit SFX pile-up peaked 2.8–3.3 (hard clipping) → 0.91, envelope click
flags 16–57 per theme → 0; polyphony capped (24 melodic slots, 44 SFX).
Music gained ~3 dB on SFX (`MUSIC_TRIM` 0.12 is the one knob).
`audioUseContext(ctx)` is the offline-measurement hook. **What nobody has
heard:** patch character, low end on a phone speaker, the kick ducking, the
reverb amount — owner listening notes are in the handoff.

### 2026-11-13, evening — AFT-031: FULL SONGS (the arranger)

Owner: "can we upgrade the music?" → chose **write full songs** in an **epic
fantasy adventure** style. The instruments were rebuilt in AFT-030; the
compositions were still one 8-note motif rotated over four chords for 8
bars (~15s) on a loop. Built by a subagent to a written musical spec;
measured, not heard. Gate GREEN, suite 146/146. The owner was sent five
audio previews and approved the deploy the same evening — live on both sites.

- **`buildMusicPattern(genIdx, boss, variant?)` is now a deterministic
  ARRANGER** (no randomness; two builds are identical). It returns a whole
  song as step tracks (melody, harm, counter, desc, glock, harp, bass, stab
  — each `{n, len, v, i}`), pad voices, drum lanes (kick, snare, hat, tom,
  timp, roll, swell, crash), per-step section levels, `sections`, the
  chord per bar, `steps` and `loopStart`. `ADVENTURE_MUSIC` and
  `bossMusicHeat` are byte-identical; heat still layers at schedule time in
  any section. New authored data lives in `MUSIC_SONGS` (`route[9]`,
  `boss[9]`, `menu`): form, chorus + bridge progressions, hero/harmony/
  counter voices, contrast devices, bass figure, pad colour. `SONG_LEVELS`
  holds the per-section mix.
- **Form.** Exploration: INTRO 4 → A 8 → A2 8 → B 8 → BRIDGE 4–6 → B2 8
  (some realms A·B·A2 or with an A3), looping to A; 64–79s loops. Boss:
  RISER 2 → A → B → A2 → BREAK (half-time) → A3 → B2 (two add a B3). The
  MENU is its own scene: realm 1's verse and chorus as a slow overture
  (96 bpm, strings and horn, no kit).
- **Melody.** The verse opens on the theme's own motif and rhythm, then
  develops in 2-bar phrases (statement → sequence → contrast → cadenced
  return); A ends on a half cadence, A2/B2 on a held tonic. The chorus
  leaps up a 4th/5th into a higher register, uses longer notes, reaches the
  song's highest note in its bar 5–6, and is harmonised a third below with
  bells at the peak; the final chorus adds a flute descant.
- **Orchestration.** Voice-led strings pad, harp arpeggios under verses,
  horn or strings+flute chorus lead, timpani on chord roots, snare roll +
  cymbal swell + crescendo into each chorus, crash on its downbeat, tom
  fill every 8th bar; boss themes add a staccato eighth-note ostinato and
  brass stabs. New patches: `horn`, `harp`, `musicString`, `drumTimp`,
  `cymbalSwell`.
- **Measured (all 19 pieces).** Structure: strong-beat chord tones 100%,
  no leap over an octave, voice range ≤ 19 semitones, A vs A2 differ
  33–57%, chorus 5.5–8.8 semitones above the verse, highest note always in
  a chorus, realm-to-realm melody similarity ≤ 0.016. Audio: peaks
  0.17–0.32, −29.6…−27.6 LUFS, chorus +2.8…+4.6 dB over the verse, bridges
  3 dB under, no click at the loop seam. Nodes per bar 132–185 (was
  90–155); the suite's densest-arrangement cap (420) is unchanged and now
  measured at the boss song's final chorus at heat 2 (238).
- **Known shortfalls.** Boss BREAKs at heat 2 dip only 1.3–1.9 dB (the heat
  layers stay audible by design). Peak simultaneous sources rose 19–30 →
  39–49 — NOT checked on a phone (battery/CPU). Re-entering a scene
  restarts its song from the intro.
- **Previews for the owner** (rendered offline, AAC): menu overture, realms
  1/4/7 exploration, realm-1 boss stepping heat 0→1→2.

### 2026-11-13, later — slice 4: boss stages at a phone, the last two screens, the five-second stage

Owner: "let's do all now except the 2nd bullet [BREAKER/BLASTER phone
measurement], then push and deploy."

- **Boss stages, measured at 412×775 (STARFIGHTER).** Sovereigns were 97px
  on a 412px screen (23% of the width); wing guards overlapped on thousands
  of pair-frames per fight (their arc slots are spaced by screen width — a
  whole wing shared ~45px on a phone, ~100px on desktop); the duel's
  stood-down paladins and the chase's sealed vessels froze on top of each
  other; the sentinel battle line patrolled past both edges. Fixes:
  `bossScale()` (state.js) — boss-class actors 30% larger on tall phones in
  junkie (sentinels 20%), with `sovereignHp` ×1.12 there because the larger
  hitboxes cut the 27 phone finale cells from 57.9s to 54.2s;
  `separateBossBodies()` (update.js) — a soft projection for FOLLOW-driven
  bodies (wing guards, ladder sentinels) and frozen stations, never for
  actors whose controller writes an absolute position; the battle line is
  spaced to fit. Guard overlap 3270 → 2 pair-frames at level 3, terminals
  2018 → 1, vessels 861 → 1. The remaining "sentinel overlap" in the probe
  is the entrance (three invisible actors leaving one off-screen point).
- **Baseline attribution (do not re-derive).** The first full run went red
  on the L9 mode ratio (×2.83). A `nosep` control over 15 junkie finale
  cells: 68.6s with separation, 69.0s without — no systematic shift; the
  knife-edge L9 siege cell (S2) had flipped to its slow branch. BREAKER's
  L9 had sat under its own 70–180s target (62s mean) in every recent
  matrix, so `FINALE_WORK_MODE.classic[2]` went 0.55 → 0.66: ratio ×2.27,
  baseline GREEN (`--label aft029-bosses`).
- **The five-second stage.** `completeNonAttrition` ended the stage the
  moment an objective was solved. A pilot who beelines the three ward
  sources finished level 2 in 5s on a phone (8.6s after the roster fix).
  Now an objective solved inside the stage's first 15 seconds leaves ONE
  reserve flight ("THEIR RESERVES COMMIT"); later solves end the stage as
  before. Phone J02 8.6 → 34.5s. (`disperseSwarm` zeroes `G.reinforce` —
  read it BEFORE dispersing.)
- **The last two screens on the kit** (builder): the trial picker (realm /
  stage / round / phase tiles via new `uiTile`, 44px+ targets, two-column
  on landscape) and the journal's FRAME (panel, header, `uiClose`, camera
  buttons, filter chips, list rows, detail panel — the map itself, node
  states and camera maths untouched).
- **Still open:** BREAKER and BLASTER have not been measured at a phone
  (the owner deferred it); the journal is cramped at 667×375.

## 2026-11-12 — AFT-029 (slice 1): THE POLISH REBUILD begins — phantom notch, the flown sky, the swing

Owner, after playing AFT-028 on a phone over the LAN (`node serve.js`,
`http://<mac-ip>:8741/?skin=aetherfall`): *"It isn't using all the vertical
space. I also expected a more drastic change… rebuild it from the ground up
if you need to… I still feel like this is really rough"* — with full
creative licence over UI, intro screens, music and movement, same concept.
The session had ~25% of its usage left, so this is SLICE 1 of a longer
programme (the rest is in the handoff). Suite 144/144 · gate GREEN ·
baseline GREEN (`--label aft029-flight`).

- **The vertical-space bug (owner photo: Android, DuckDuckGo browser).** The
  HUD sat ~75px down in empty sky. Cause: that browser reports the
  status-bar cutout through `env(safe-area-inset-top)` while its OWN toolbar
  already covers it. `resize()` (setup.js) now zeroes `SAFE_T` whenever the
  browser chrome above/below the page is at least as tall as the inset
  (`screen` height − `innerHeight` ≥ inset + 20). A standalone/installed
  page (no chrome) keeps the real inset. Not reproducible headless — owner
  re-check on that phone.
- **STARFIGHTER is a flight now.** The washed daytime skies swallowed every
  sprite and nothing on screen moved but the enemies. In junkie the scene
  bakes a near-opaque deep wash whose lower third carries the REALM ACCENT
  (`buildBackground`, cache key includes the mode), the landmarks sink and
  fade over the stage's first ~3s (`flightLift()` — a take-off; they are
  back for each serve), and a two-depth star field streams past OVER the
  wash, near stars racing as streaks. Render-only (reads `G.time`/`G.swayT`,
  no `gameRand`); the rung-3 plate bakes the flown sky with frozen stars.
- **The swing.** Lattice formations sweep up to 11% of the screen (was 7%)
  and SWOOP toward the pilot through the middle of each pass (`E.swingX/Y`,
  measured once per wave from the widest/lowest squad). Level 2 gets
  peel-off dives (was realm 2+) — the first two stages are what every new
  player judges the game by. Level 1 stays the calm tutorial.
- **Phone HUD:** the stage name is a quiet 10.5px breadcrumb, not a second
  full-width headline.
- **Slice 2 (same evening):** BREAKER/BLASTER take the deeper stage wash
  (landmarks kept); the vessel draws 22% larger on tall phones
  (`pilotRigSize` — art and edge clamp, hurtbox unchanged); Surge multiplies
  star speed ×2.8 and streak length ×2.4 (warp); a cached gradient shelf
  backs the touch controls; floaters that would print across the announce
  strip step to its nearest side; and all audio now routes through
  `audioBus(ac)` — a gentle compressor plus a generated-impulse room
  reverb, each stage guarded so a missing node falls back to the plain
  destination. The audio change is wired and smoke-tested but UNHEARD.

## 2026-11-12 — AFT-028: THE MOTION PASS ("the enemies feel drunk") + AFT-013 CODEX BOSS DOSSIERS

Owner report, verbatim: *"make the movement of the enemies feel more
professional and gamelike. they feel drunk right now and there's a weird
shift to center every time they are hit."* Diagnosed by MEASUREMENT, not by
eye — three throwaway probes (scratch only): a frame-by-frame strip of a
flyer being hit, 9-second trajectory plots per stage, and a per-frame
second-difference ("velocity snap") logger. Suite 144/144 · gate GREEN (66
scenes) · `npm run baseline -- --label aft028-motion` GREEN (187 scenarios).

**§1 The "shift to centre" was the hit flash.** Every hit painted a
translucent grey-white DISC at the sprite's centre and popped its scale 10%.
The sim position never moved (probe: zero displacement through a hit). Now:
the sprite's OWN silhouette flashes white (`getSilhouette(id,'#ffffff')`,
cached per id), the sprite is KICKED 3.5–7px along the shot's direction and
springs back (`br.kx/ky`, written in `damageBrick`, read only by render), and
it squashes on impact. Presentation only — the suite asserts a hit moves
nothing in the sim.

**§2 "Drunk", cause one — the sprites.** Bank was ±17° off raw velocity plus
a pitch term, so every rider leaned one way then the other as its squad
swayed; gait roll ran up to ±9°; each sprite integrated its own gait phase
and ALSO carried a second random-phase idle bob. Now (`updateSpriteKinematics`
+ the bare-flyer draw): a rider holding formation stays upright (bank
deadzone 70px/s, cap 0.07 rad); only a COMMITTED move (dive, crosser,
entrance) leans, up to 0.2; gait roll is 0.02–0.07; formation riders animate
on the squad's clock (a wave travelling down the rank); the duplicate idle
bob is gone for bare flyers.

**§3 "Drunk", cause two — the solver was being asked the impossible.**
`spawnReinforcement` dealt 11–20 riders onto ONE copy of the wave's pattern
sized for five (rx ≈ 70px). The slots could not physically hold them, so the
separation solver shoved the pack around every frame — measured as ragged,
kinked paths. Reinforcements now arrive as THE RANK: a rigid hex-staggered
lattice (new flight kind `'rank'`, per-rider `gx/gy` slots spaced at the
solver's own minimum distance + 6%), gliding as one body on a single
settle-at-the-ends patrol. Same riders, HP and density. A rank never
`scatter`s (×1.8 would throw its files off-screen) — it surges.

**§4 Real velocity snaps, all removed.** (a) A squad's solver offset was
dropped in ONE frame when its maneuver ended (~10px teleport per rider) —
it now drains. (b) Choreographed squads entering the solver at maneuver
start kicked ~3px — the build rate ramps over 0.35s. (c) `scatter`/`raid`
used a bare half-sine (full speed at both ends) — now feathered over its
first/last 15%. (d) The DIVE was two quadratics meeting in a hard V, leaving
the slot at full speed and stopping dead on return — now three smoothstep
beats: wind-up + dive, a short HANG along the low line while it fires (the
tell you aim at), climb. (e) BLASTER ran the solver cold each frame and
crowded late patterns vibrated between 5–6 positions ~15px apart (mean
acceleration 5803 → 515 px/s² at L10) — every mode is now WARM-STARTED from
last frame's answer; the walled modes still take the solver's output exactly
(easing it blobbed — the flyer↔flyer test caught that at 435 overlap-frames).

**§5 One motion per body.** The STARFIGHTER patrol was three unrelated sines
(x 0.75, y 0.5, per-squad breath 1.4 + s·0.9) — no beat ever repeated, so
formations wandered a slow Lissajous. Now ONE lateral glide shaped
u(1.5 − u²/2) (flat at the turnarounds, brisk through the middle) with the
throb locked 2:1 to it, in phase for every squad. Rotary families rotate
1.8× faster (×1.25, was ×0.7 — a ring took ~45s per turn, slower than its
own patrol) and patrol half as far: rotation IS their motion.

**§6 Balance attribution (do not re-derive).** A control probe
(`BASE_QUERY` toggles, since removed) showed the solver change has ZERO
effect on any finale cell; the first dive rewrite (a tangent-matched skim,
no hang) alone slowed BLASTER finales ~14% (12-cell mean 65.7 → 74.8s) and
tripped the L9 mode-ratio cap — the HANG brought the same cells to 59.2s.
A sin² maneuver envelope moved J02 28.1 → 17.2s (under the 19s floor); the
feathered half-sine restored 28.1. The realm-2 Challenge gets +1
reinforcement rider (J05 sat 0.1s under its floor with the tidier rank).
`tools/run-baseline.js` gained `BASE_QUERY=<query>` (appended to the
scenario page URL) for exactly this kind of A/B probe.

**§7 AFT-013 CODEX BOSS DOSSIERS (built by a subagent, reviewed here).** The
codex has two tabs: the collection grid and a boss tab (`strings.dossierName`
— SOVEREIGNS / LEGENDS). Nine realm rows of boss tiles; unmet bosses are
silhouettes. A met boss opens a DOSSIER PAGE: the AFT-002 reveal portrait,
name + epithet, realm · role · aspect, phase rule, attacks, the counterplay
cue (wrapped, never ellipsized), the finale's title and beats, and YOUR
RECORD (met / defeated / knockouts / fastest fall per mode with phase
times / best BOSS RUSH split). Records live in one new per-skin store,
`storeKey('bosslog')` (in `EXPORT_SKIN_KEYS`): `{ id|'secret': { seen, wins,
kos, best{mode}, phase{mode{1..3}} } }`. The log is a PASSIVE OBSERVER —
five one-line hooks (`bossLogEngage` at `damageBrick` entry, `bossLogFall`
in the kill block, `bossLogKnockout` in `loseLife`, `bossLogFinaleComplete`
in `completeFinale`, `bossLogPhase` inside `statsBossPhaseMark`); it never
touches `gameRand`, score or brick fields, and only real journeys and BOSS
RUSH write (trials, dailies and cheated runs never do). 5 suite tests + 2
gate scenes (`dossier-list`, `dossier-page`).
- The subagent flagged "first seeded run ≠ later runs". Reproduced and
  explained: its repro forces `G.trial = false`, so run 1 writes a codex
  catch and run 2's capture drop is suppressed (`!DEX.has(id)`) — designed
  behaviour, not a stream leak.
- Known soft spots: AETHERFALL still says LEGENDARY/MYTHICAL for boss roles
  (the reveal scene does too) while the tab says SOVEREIGNS — a lexicon
  decision for the owner; the pokemon skin has no epithets, so its dossier
  subtitle reads "LEGENDARY OF KANTO".

## 2026-11-12 — AFT-027: THE FEEL PASS, the Breaker wall, scenery depth, BOSS RUSH (AFT-014 slice), and AFT-015 (installable + offline)

**Owner directive: "go to town — as fun and visually appealing as
possible."** The round opened with a screen-by-screen review (a new
headless screenshot tool, `tools/shot.js`, made that possible — the preview
pane auto-pauses and throttles) plus three read-only scouts (feedback
systems, meta surfaces, lifecycle). Five workstreams came out of it — two
done in the lead session, three delegated to agents and reviewed.

### 1. The combat feel pass (presentation-only — the sim is untouched)

- **Combat text no longer prints on itself.** `addFloater` now (a) refreshes
  a repeated call-out in place with a pop instead of stacking a ghost copy,
  and (b) settles each new line into a free lane against estimated text
  boxes (the old fixed 20px step ignored font size). Score pops route
  through `addScoreFloater`, which SUMS a local burst of kills into one
  growing number (`+2400 → +4800 → +7200`, warming to gold at four) instead
  of four overlapping `+2400`s. Floaters pop in (`f.pop`, decayed in
  update).
- **The combo has a shape.** `COMBO_TIERS` (10/25/50/100): the HUD label
  warms through tier colours and flares when a tier is crossed; the old
  "COMBO xN" floater every fifth kill (which only repeated the HUD) is gone
  — thresholds are called out once, with a rising `SFX.comboUp` arpeggio and
  a ring. A real streak (≥10) lost to a hit is named at the ship.
- **The screen flash carries meaning by colour** (`flashFx(t, rgb)` /
  `G.flashCol`). Red is reserved for being hurt; a boss phase flashes in
  the boss's own element, an evolution is white, Surge ignition is gold, a
  ward save is cool blue. Every flash was hurt-red before, including the
  evolution ceremony.
- **Moments that shared a generic blip have their own beat:** an elite kill
  (`br.elite ≥ 2` or `maxHp ≥ 3`) gets a second ring, `SFX.eliteDown` and a
  longer hit-stop; the charged shot has its own release report
  (`SFX.chargeShot`, was the tap blip), a white impact ring on every pierce,
  and on first contact a dry `SFX.chargeHit`, a kick and 40ms of hit-stop;
  the charge topping out chimes (`SFX.chargeFull`, mirrored as a `CHARGED`
  floater under VISUAL SOUND CUES); Surge ignition gets a gold flash, a wide
  double ring, a sub drop and 90ms of hit-stop; a ward eating a hit gets a
  glassy `SFX.wardBreak`, a kick and a cool flash so a SAVE never reads as
  the hurt beat. Kill sounds carry a few cents of random detune.
- **Hit-stop is wall-clock only** (`G.freeze`, consumed in main.js), so none
  of this moves sim time; the baseline bot zeroes it per frame.
- **Skin leak fixed:** `drawPaddle` drew the capture-ball hub at the paddle
  centre in EVERY skin — it shipped on AETHERFALL's Breaker and Blaster
  rigs. Non-pokemon skins now carry an AETHER CORE (a faceted gem in the
  vessel's aspect colour, flat fills only).
- **Two HUD overlaps found by eye and fixed:** the narrow-screen COMBO
  label printed under the lower edge of a live goal pill (it now drops one
  row — the build line already yields that row); and classic's standing
  REGION RULE pill printed through a live announce strip's detail line at
  both phone and desktop sizes (the pill now yields to the strip, as it
  already did to an objective banner).

### 2. BREAKER's wall grows with the journey

The review's biggest gameplay finding. `buildLevel`'s boxed-brick budget
thins the wall region by region to make room for free-flyers — but classic
has had NO flyers since the calm redesign, so Breaker's walls were simply
shrinking: at phone portrait realm 6+ fielded **6–12 bricks**, and a
ball-tracking probe (6 seeds per stage) measured **~40s stages in realm 1
against ~18s in realms 8–9**. In the mode where the wall is the whole game,
the campaign was getting thinner as it went.

- Classic ordinary stages now build `3 + min(3, ⌊realm/2⌋)` rows (+1 on
  CHALLENGE), capped at 7 and by `maxRows` so the lower field stays open —
  3 rows early → 6 late (realm 9 phone portrait: ~28–36 bricks, was 6–12).
- `CLASSIC_WALL_MUL` (state.js) is a Breaker-only durability curve for
  ordinary walls (×1 early → ×1.9 at realm 9; realm 3 dips to ×0.85
  because its region rule already slows it). Blaster walls and every finale
  keep the shared numbers.
- Measured after: realms 1–7 sit at ~30–50s for the probe bot; realms 8–9
  rise from ~18s to ~20–35s. The late-game ball is so strong that duration
  is no longer HP-bound there — pushing HP further would only punish weak
  builds, so the curve stops at ×1.9 by design. **Open for the owner's
  hands:** whether late Breaker stages now feel like real stages.
- `npm run baseline` does not cover ordinary classic stages (its classic
  cells are finales only) — the suite test and the probe are the evidence.

### 3. AFT-015 — installable + offline (delegated, reviewed)

`manifest.webmanifest`, `sw.js`, `assets/icons/*` (generated by
`tools/build-icons.js`), head tags in `index.html`, and lifecycle handling.
The worker is NETWORK-FIRST for navigations/html/js (a deploy lands
immediately when online; cache fallback offline) and
stale-while-revalidate for art/fonts/icons; non-GET, cross-origin and `dev`
requests are untouched. The DIST build injects a version and a 714-entry
precache (24 shell files + 690 WebP, 10.3 MB) that warms in the background
after activation, so the standalone works offline after one online visit;
the workshop only caches art as it is fetched. Registration is refused
under `?dev`, test/gallery pages, automation and localhost unless the URL
carries `?sw`. Lifecycle: hidden/pagehide suspend the AudioContext (the
next gesture resumes it — any non-running state, for iOS's `interrupted`),
bfcache restores re-run `resize()`, and `appinstalled` re-requests durable
storage. Gate additions: a PWA static contract (workshop + dist), a
"0 registrations under the gate" guard per skin, and a real OFFLINE BOOT
check (load the dist with `?sw`, wait for the warm, kill the server,
reload, assert the game boots).

### 4. The scenery depth pass (delegated, reviewed by before/after sheets)

The backdrops were the flattest surface in the game: one silhouette layer
per realm, three stages that differed only by sky tint, a flat disc for a
sun. All in `js/scenery.js` (+ two call sites in render.js):

- **Depth:** a FAR layer for all nine scenes (`bgFar` / `drawFar[scene]` —
  mountains, distant pagodas, towers, islands, buttes), blended toward the
  horizon colour with valley haze and a slower parallax (±5px vs ±12px).
  `cropToContent` trims both scenery canvases to the rows that hold pixels,
  and `drawSceneryLayers(c, par)` is the one draw entry — so the far range
  also folds into the rung-3 background plate. **Painted area went DOWN:
  4.49 → 4.01 screens/frame at full (the storm ledger), 2.36 at the floor.**
- **Stage identity:** per-stage weather recipes (`AMBIENT_STAGES`; new
  leaf/ash kinds; rain now leans WITH its drift), low cloud banks on
  storm/overcast stages, a faint aurora on three night finales, window
  lights that follow the time of day (the City Blackout goes dark with red
  aviation lamps), a soft accent glow behind the finale landmark.
- **Celestial bodies** are baked into the sky canvas: a haloed, limb-darkened
  sun, a shaded moon with seas and craters, an eclipse with corona streamers
  and a diamond-ring bead. Low suns moved from 58% to 76% height — onto the
  horizon, half behind the far range, out of the combat field.
- **Fixes:** shooting stars only when `SCENE_DARK ≥ 0.45` (they crossed
  noon skies); the Kanto flocks fly by day only; a 6px bare strip at the
  screen edge when the paddle reached a wall on phones; and
  `buildBackground` no longer bakes every ordinary wave twice.
- Scenery randomness stays on its own seeded PRNG / `Math.random` — never
  `gameRand`. Known soft spots (agent-flagged, accepted): night cloud banks
  sit at ~0.6–0.74H; pre-existing near-layer art (Hoenn crater walls,
  landscape skylines) still reaches mid-field on short screens.

### 5. BOSS RUSH — the first AFT-014 slice (delegated, reviewed)

The nine authored realm finales are the game's best content; BOSS RUSH
(`SKIN.strings.rushName`: BOSS RUSH / SOVEREIGN RUSH) plays them back to
back as a timed run on the CAMPAIGN'S OWN ECONOMY, so the finale balance
the baseline already validates carries over untouched.

- **Entry:** a button in the trial picker (`trialLayout().rush`), showing
  the best time for the current mode + difficulty. `startBossRush()` is
  exactly a trial launch of level 3 — `resetRun(3, true, { rush: true })` —
  plus ONE state object, `G.rush` (null outside a rush; never touches
  `gameRand`).
- **Between Sovereigns:** RESOLVE → RESULTS → the AETHER FORGE as in the
  journey, then **RUSH ARMORY 1/2 and 2/2** — the next realm's two ordinary
  stages are skipped but still pay their real STAGE DIVIDEND hands
  (`rushArmoryNext()`, the one branch, called just before every
  post-decision `buildLevel`) — then the next finale. Three decisions per
  realm, the same as a journey; each skipped level still counts for partner
  form (`rushEvolveCheck`) and the act ceremonies play, so the Forge sees
  the real Form. Every surface WAITS (the suite idles 3–5s at each).
- **Clock:** `G.rush.t` runs only in live combat (play/serve — reveals,
  pause, results, drafts and ceremonies are excluded); a knockout keeps the
  finale-checkpoint resume and adds a fixed +20s. A split closes at each
  win moment and shows on that finale's results.
- **End:** the ninth results opens RUSH COMPLETE (the game-over summary
  surface, rush branch): total, nine splits by realm, knockouts, NEW BEST,
  RETRY / TITLE. A true game over shows the same panel marked FAILED.
- **Record:** `storeKey('rush')` = `{ 'mode:preset': { best, date, kos,
  splits[9], starter, runs } }`, in `EXPORT_SKIN_KEYS` so it rides the save
  bundle. Only complete, uncheated rushes write it; a rush is otherwise a
  TRIAL (no best score, medals, crests, codex, checkpoint or victory).
- **Bot playthroughs (normal, fire, auto-fire):** STARFIGHTER 1051s / 7 KO
  (the L24 raid alone 430s / 6 KO — the known bot-vs-raid limitation, not a
  rush defect), BREAKER 1032s / 1 KO, BLASTER 563s / 2 KO. No soft-locks.
- Suite +4 ("BOSS RUSH: …"), viewport sweep + `trialRush`/`rushRetry`/
  `rushTitle`, gate scenes `rush-armory` and `rush-summary`.
- Found, not changed: the AETHERFALL art-loading toast can draw over the
  summary buttons at 667×375 while art streams (the existing generic
  loading overlay).

### 6. Tooling + a latent test flake

- `tools/shot.js` — headless screenshots of any game state with a review
  autopilot (`--q`, `--play N`, `--js`, `--multi a.png@4,b.png@9`, `--vp`).
  Use it instead of the preview pane for any visual judgement.
- The fuzz test "upgrade web: offer algorithm invariants" failed ~1% of
  runs on a LEGAL hand: it counted every eligible fusion as a fillable slot
  although a hand deals at most one fusion/apex. Reproduced under a
  6000-build fuzz, corrected (the big pool fills one slot), and re-fuzzed
  20,000 builds clean. A test-accounting bug, not a game one.

### 7. Baseline: sim-identical, and one PRE-EXISTING red attributed

`npm run baseline -- --label aft027` (187 scenarios, 133s →
`baselines/matrix-aft027.json`): determinism PASS, and the three continuous
campaigns are **bit-identical to the last commit** (S2: 2699.6s / 1045
kills / 34762.8 dmg on both trees) — the whole round is sim-neutral for
the shooter modes, as intended. The run is nevertheless **RED on one hard
budget that this round did not cause**: `C-continuous-run-S2: a knockout
attempt burned 175.4s (>150s)`. Stashed-control attribution in a throwaway
worktree: `fc01eda` (HEAD) fails identically; `77bc93d` (AFT-026) fails;
`ab92ea9` (its parent) is green — but only because S2 hit the 2700s sim
cap there without finishing. AFT-026 let that defensive-draft seed finish
the campaign, and in doing so exposed one 175s attempt at the L9 siege that
ends in a knockout (a slow fight, not a broken checkpoint resume — the
other nine knockouts in the run resume normally at 71–118s). AFT-026 only
ran an L6 probe, so the full matrix never saw it. **Left untuned on
purpose** (one chaotic seed; no new evidence) — the decision for the next
balance pass is whether L9's siege needs a kinder floor for low-DPS builds
or the 150s rail should read per-format.

Coverage: suite 132 → **138** (Breaker wall growth + Blaster isolation;
the feel-pass contract; four BOSS RUSH tests), gate scenes 29 → **31**
(62 screenshots), plus the PWA static contract, the per-skin
zero-registration guard and the dist offline-boot check. Full gate GREEN
in 73s; storm ledger 4.01 screens/frame at full (was 4.48).

---

## 2026-10-17 — AFT-026c: essential-only mobile haptics

**Owner report: "The haptic feedback is too much right now."** The prior
AFT-026b pass reduced pulse length and rate-limited ambient combat feedback,
but the underlying event map was still too noisy: manual FIRE presses,
projectile hits, ordinary kills, pickups, paddle returns, two heat thresholds,
and three moments inside one charged shot could all request vibration. Mature
multi-weapon builds therefore still felt busy even when the gate dropped many
individual requests.

The redesign treats vibration as a scarce attention channel rather than combat
telemetry. The vocabulary is now seven semantic events: UI decision, full
charge, ability ready, urgent warning, real damage, major success, and ability
activation. FIRE presses, hits, ordinary kills, pickups, paddle returns, 70%
heat, charge promotion, and resonant release are silent. The normal cross-event
floor increased from 120ms to 320ms; same-kind recovery is 0.75–2.0 seconds;
and an urgent higher-priority event may interrupt a minor tick only after
180ms. Unknown and retired event names fail silent so old per-hit vocabulary
cannot accidentally reintroduce buzzing.

Coverage: the headless gate fixture locks the seven-event vocabulary, retired
event silence, pulse budgets (3ms routine, at most 22ms motor-on for the
signature ability), the 320ms global floor, long warning/damage cooldowns, and
the priority interrupt rule.

---

## 2026-09-01 — AFT-026: two owner playtest reports — the eaten Forge, and the fall that never landed

**Report 1: "The refine and reforge option at the end of each world only
stays on for a second, doesn't let him choose."** Root cause
(update.js): the state-'upgrade' breather — "no draftable upgrades left →
brief breather, then straight on" (`!G.upgradeChoices && G.stateT > 2.2`)
— predates the Forge, whose action MENU legitimately has no dealt hand.
So every realm's one Forge decision was auto-skipped 2.2s after opening
(visible/tappable for only ~1.7s of that), `buildLevel + serve` rolled the
next realm, and the decision was silently lost with `G.forge` leaked into
play. **Since AFT-009R shipped, no player who didn't tap within 2.2
seconds ever used the Forge** — and nothing could see it: the gate scene
screenshots a hand-built state, the suite test calls `forgeChoose`
synchronously, and the baseline bot answers on the first tick. Nothing
ever IDLED at the menu with the frame loop running. Fix: the breather
excepts `G.forge` — a decision surface waits for the player, always. The
suite now idles five sim-seconds at the real clear→results→Forge flow and
asserts the menu survives.

**Report 2: "World 2, 2nd of the three final bosses — only got him down
to half health and then it told me the stage was cleared."** Verdict:
the clear guard is sound (four independent gates make clear-with-a-live-
boss impossible), but the REPORT is still a real defect — in
presentation. Two facts compounded: (a) a STARFIGHTER gauntlet legendary
has TWO phases, so Zephyrion's one big transition (LAST STAND flash,
shake, adds ring) fires at exactly 50% HP — the most kill-like spectacle
of the fight, at half health; (b) when Zephyrion actually died,
`relayBeginCoda` opened the Hourseed's full-screen reveal ON THE SAME
BREATH — the reproduced frame 0.5s after the kill showed a stale
"SPRIGLING CAUGHT!" toast and nothing else. The fall never landed;
memory anchored to the 50% flash. Fix (relay-scoped, no shared gauntlet
timing touched): the Sovereign's fall now gets its own beat — slow-mo
(`G.dramaticT`), white shockwave + typed burst + sparkles at the corpse,
and a preempting boss-kinded "<NAME> FALLS · THE STORM BREAKS" card
(`clearAnnouncements([])` first — a catch toast must never outrank the
finale's central kill); the Hourseed reveal and the coda card follow at
the 1.5s mark (`F.coda.revealActor`/`opened`, dormant-under-suite as
ever). CLAUDE.md's boss-phases bullet corrected (it claimed ⅔/⅓ for all —
junkie gauntlet legendaries split once at 50%), with the lesson recorded:
a finale Sovereign's fall must always get its own readable beat.

**Report 3 (same session, AFT-026b): "too much haptic feedback,
especially as I get more weapons and hold the charge — multiple
vibrations per hold, confusing."** Every damaging hit, kill, and pickup
fires a haptic, and autonomous weapons (relic, missiles, chains) keep
scoring THROUGH a charge hold — so the thumb reading the AFT-021 P8
charge arc was buzzed by unrelated combat noise, and the buzz rate
scaled with build size. The gate (setup.js, now a pure `hapticGate` the
suite drives headless) gained two rules atop the per-kind cooldowns:
THE HOLD OWNS THE THUMB (while a charge is armed — held or banked —
tap/hit/break/item are muted outright; promote/full/resonant and true
warnings still speak) and ONE NOISE BUDGET (those four kinds share a
single 450ms bucket, so a six-weapon build buzzes no more often than a
starter one).

Coverage: the relay suite test now asserts (1) 50% HP never clears the
finale and (2) the fall announces before the coda takes the screen; a
new haptic-gate fixture locks the hold-mute and the shared budget.
Suite 132/132, full gate green, labeled L6 baseline probe green
(matrix-aft026-l6-probe; the L6-junkie near-band warn pre-exists).
Verified visually: kill → fall beat (card + rings + slow-mo, no cut) →
Hourseed reveal at 1.5s → coda → resolve; and the Forge held open through
a 15-sim-second idle then dealt a REFINE hand via the real input router.

---

## 2026-08-31 — AFT-010 stage 1: the ACCESS page — settings-level accessibility

Seven settings-level wins on a new fourth settings tab (ACCESS — its own
page like TOUCH before it, because the GAME page had no landscape headroom
left and the panel paginates rather than scrolls). Every option is INERT at
its default: a fresh install plays bit-identically to the pre-AFT-010 game
(suite-asserted).

- **TEXT SIZE (100–135%)** — one interception point on the main context's
  `font` setter (setup.js) scales every UI font; `fitLabel` measures
  through the same scaled font, so AFT-001's containment automatically
  keeps enlarged text on-screen (roomy labels grow, tight ones shrink back
  toward fit, identity labels ellipsize as designed). Offscreen bake
  contexts are untouched — sprite art never rescales. Nothing in the
  codebase reads `ctx.font` back (verified), so no compounding path
  exists; the interception is browser-only guarded because the dist
  builder harvests these modules in a Node vm with no canvas.
- **BACKGROUND DIMMING (0–50%)** — one wash over the finished background
  stack on all three paths (normal, rung-3 plate, secret arena); sprites
  draw after it, so only the sky dims. Menus keep their postcard look.
- **OUTLINE STRENGTH (60–180%)** — scales the HIGH-CONTRAST PROJECTILES
  keylines (ball bake — the strength joins the cache key so the slider
  can't go stale — plus the live shot/pickup rings).
- **COLORBLIND-SAFE COLORS** — audited first: type identity is carried by
  shape, and the effectiveness feedback was already non-red/green, so the
  real hazards were the semantic GREEN "safe/healthy" poles. Those remap
  to blues (player HP, brick/flyer HP arc, shield family) plus a diverging
  cyan→blue→white→yellow→orange→red armor ramp. `cbSafeColor` is keyed by
  SEMANTIC NAME, never by hex — grass ('#66bb6a') and bug ('#9ccc65')
  share those exact hexes as identity colours, and the suite caught a
  hex-keyed first draft one assertion in.
- **TAP-TOGGLE CHARGE** — one tap starts the charge, the next releases it;
  no sustained hold. It lives entirely on `chargeHeld` (the release rides
  the normal update-loop release branch), so power/pierce/resonance/heat
  are identical to a held charge and all three pause/visibility disarm
  sites cover it for free. Desktop right-click/Shift toggle too
  (key-repeat guarded). The FIRE pad speaks the tap grammar: TAP = CHARGE
  / TAP = FIRE.
- **EASIER CHARGE TIMING** — full charge at ~0.86s (×0.78, multiplicative
  with Heavy Bolt) and the resonant window widened 0.38s → 0.6s, both
  through their own knobs (`chargeFillTime`/`resonanceWindow`) — never
  through `weaponScale`, the one-weapon-clock invariant.
- **VISUAL SOUND CUES** — the audit found the game already dual-modality
  almost everywhere (floaters/banners/gauges beside nearly every SFX), so
  this toggle honestly covers the residue: the 70%/90% heat-warning beeps
  gain HEAT 70%/90% floaters, and the vent state (previously named only on
  the touch FIRE pad) now reads on the desktop heat gauge.

Coverage: suite 131 (the AFT-010 fixture + the viewport-fit sweep now
asserts the ACCESS page's panel/rows/tabs across all six viewports); the
gate gains a `settings-access` scene (58 screenshots). One pre-existing
capture quirk noted while reviewing shots: a stale TRIAL MODE announce
card can bleed over settings-panel scenes at 667×375 (also on the older
settings-save scene) — flagged as a separate gate-hygiene task, not a
game defect. Stage 2 (the DOM/screen-reader layer) remains open.

---

## 2026-08-31 — AFT-025b: the audit's tail — every deferred offender from the perf sweep

The AFT-025 round fixed what the region-1 AETHERFALL finale actually hit;
this follow-up clears the rest of the audit list so no skin or mode keeps a
known offender:

- **The pokemon-skin missile fallback** drew each homing missile with a live
  `shadowBlur = 14` every frame (the relic-image branch never runs without
  `weaponArt`) — now a baked dart sprite, nose halo preserved.
- **BREAKER's boss brick** allocated its shell bevel + red→gold HP-bar
  gradients per frame; both now ride cached local-space gradients re-mapped
  through the CTM (verified visually — the bevel orientation survives).
- **The secret boss (`drawMewVmax`)** bar gradient cached the same way.
- **Nameplate/label halos on critical draws** (boss mon, boss brick, secret
  boss, rift shard) now ride `fxGlow` — the text/shape information stays at
  every rung, the decorative blur yields under load, matching the AFT-018
  precedent.
- **Dead code deleted** (both found by the audit, both verified): the
  unreachable `if (br.isBoss)` nameplate/bar block inside `drawBricks`
  (bosses `continue` out earlier) and `drawLifeRing` (nothing has called it
  since the segmented HP component landed).

Storm after: boss full blur **1.2/frame** (was 2.4 at AFT-025, 3+ before),
grad 0.4, probe unchanged at 3.5. Suite 130/130, gate green.

---

## 2026-08-31 — AFT-025: THE FLAT FRAME — boss fights stop lagging on the phone (overdraw + per-shot blur)

Owner report: AETHERFALL lags "when there's too much going on — example,
final boss on the first world." This reopened the boss frame-rate thread
the 2026-07-23 rounds had closed, and it supplied the real-device evidence
AFT-018's deeper rungs were explicitly waiting on. Diagnosed with a new
throttled profiler (`tools/profile-boss.js` — CPU-throttled phone-viewport
replay of the region-1 finale with per-draw-function timing and a painted-
pixels ledger), which found the desktop-invisible costs:

- **THE SMOKING GUN — `drawAetherRelic` set `ctx.shadowBlur` per
  projectile per frame, AETHERFALL only.** Every enemy shot, typed player
  bolt, and missile drew through a fresh GPU blur pass — the exact
  per-entity stall the `fxCache` family exists to prevent. The pokemon
  skin never hit it (no `weaponArt` → the baked `enemyShotSprite` path),
  which is why "aetherfall lags" was literally skin-specific. Worse, the
  gate's storm never caught it: weapon art loads ON DEMAND (AFT-011) and
  the storm's measure loop was fully synchronous, so the images could
  never arrive — the gate was silently benchmarking the vector fallback.
  Fixed by baking halo + tier echoes + additive tint into one canvas per
  (image, colour, tier, size-bucket): one plain `drawImage` per shot.
- **OVERDRAW — ~6.5 full-screen layers painted per frame,** and rung 2
  barely helped (still ~5): sky, twinkling stars, parallax scenery, the
  contrast wash, the atmosphere wash, vignette, bloom. On a phone that is
  the compositor-falls-behind-while-JS-stays-cheap signature from the
  original report. Two cuts: (1) the atmosphere wash now BAKES INTO
  `bgWash` (`over` is associative — pixel-identical, one less full-screen
  composite at every rung, always); (2) a new **RUNG 3** composites
  sky+stars+scenery+wash into ONE cached plate (`backgroundPlate`,
  render.js) — twinkle and parallax freeze, ambient motes rest, and the
  measured frame drops from ~5.5 to **2.36 painted screens**.
- **RUNG 3 of the effects ladder** (AFT-018's "deeper rungs require that
  evidence" — evidence delivered): engages at sustained sub-29-FPS
  (workHot > 30 / cadenceHot > 34 / fxLoad > 2.2), keeps the sticky
  de-escalation. It adds the background plate, emission 0.3× / life
  0.55× / ring cap 6, drops the column-strike lane wash (the flat white
  core and the dashed warn — the information — stay), and takes
  resolution to 0.62 **only where DPR ≥ 2** (a DPR-1 phone is already
  sub-native at 0.75; going lower would soften the HUD text the ladder
  exists to protect). `SETTINGS.fx` gains a user-facing **MINIMAL** that
  pins it.
- **The GC-churn tail:** the column-strike gradient (allocated per strike
  per frame — a desperation channel fires 5-10 at once, a hitch at the
  worst possible moment), the relic plate / binding sigil double
  `shadowBlur` per drop, the boss/sentinel HP-bar gradients, Galar's
  per-mote mist gradients, and the shooting-star gradient are all baked
  or cached in local space now.

**The gate got stronger so this cannot regress silently:** the storm is
async (one real beat lets the on-demand weapon art ARRIVE before
measuring), records **painted screens/frame** as a machine-portable
budget (full ≤ 6.5, lean ≤ 5.6, min ≤ 3.4), runs a rung-3 pass, and adds
a **40-shot DENSE PROBE** through the real renderer with `blur ≤ 8`
(per-shot blur reads as 40+; the probe also fails if its shots die, so it
can never go hollow). Closeout numbers: boss full 4.47 screens/frame ·
grad 0.4 · probe blur 3.6; rung 3 = 2.36 screens at 0.62 resolution.

Verification: suite 130/130 (the AFT-018 fixture now covers all four
rungs: MINIMAL pins rung 3, the 240-frame seeded sim is bit-identical
full vs reduced vs minimal, hostile fire spawns under every rung, rung-3
resolution is DPR-aware); full gate green; relic shots / drop plates /
rung-3 plate eyeballed in the live renderer at 420×900. Balance untouched
(no baseline run needed — render-only work, sim identity suite-locked).
One pre-existing flake noted in passing: the randomized upgrade-web offer
test ("a satellite crowded out an authored node", iter 8) went red once
and green on rerun — same class as the flyer-pattern tests.

---

## 2026-07-27 — AFT-024: THE STAGE DIVIDEND — upgrades arrive per stage, and nothing interrupts a fight

Owner directive: upgrades should arrive **after each level** rather than on
an experience threshold. Implemented as the STAGE DIVIDEND, with the
cadence question settled by measurement rather than preference:

- **Per stage, not per wave.** A stage already contains 2-5 reinforcement
  waves, so per-wave would deal 60-100 choices per campaign, and a
  reinforcement beat is not a natural pause (it flows straight out of the
  previous one). Per STAGE gives **exactly 3 decisions per realm — 2 stage
  hands + 1 Aether Forge, 26 per journey** — every one at a real break.
- **The interval rises for free.** Stage durations already climb across
  the campaign (AFT-023's rising curve: 20-32s early → 34-65s late), so
  the gap between choices widens on its own without a second schedule.
- **Resonance was repurposed, not deleted.** It no longer decides WHEN a
  hand arrives (that was the interruption defect AFT-023 was still
  managing) — it decides HOW WIDE it is: banked levels widen the stage
  hand (3 base, +1 each, cap 5) and the surplus rolls forward.
  `attuneNeed` re-priced to 38 (+4/level) against the per-stage income
  cap, so a 4-card hand reads as a strong stage and a 5-card hand as an
  exceptional one.
- **The mid-wave path is GONE, not merely disabled.** `attuneSafeNow`,
  `presentAttunementLevel`, `resumeFromAttunement`, `G.attuneLive` and the
  whole AFT-023 pacing-clock family (`attuneCD`/`attuneHoldT`/
  `attuneStageN`/`attuneBeatN`) were removed — those existed only to make
  interruptions tolerable, and there are none left to manage. The suite
  asserts a full bank cannot open a draft during live combat.
- **THE RECOVERY HAND** closes the regression this exposed: with drafts
  pinned to stage clears, a player stuck on a finale would earn nothing
  at all while learning it. Resonance banked during a failed attempt now
  cashes in as a real hand on the retry, presented over the already-built
  (and, on a finale, already checkpoint-resumed) wave —
  `resumeRecoveryDraft` hands that exact wave back rather than rebuilding
  it, which would otherwise have silently undone the AFT-023 round
  resume. Dying never creates resonance and still costs half the loose
  bank plus a Focus Charge, and the hand is capped at **two per stage**
  (an unbounded rule paid a 22-knockout seed 8 hands in one realm against
  the designed 3).
- **A soft-lock found while verifying, and worth recording.** A draft
  FREEZES `update()`, so an entrance armed by the knockout rebuild could
  never play out behind the recovery hand — the draft sat forever waiting
  on a cinematic that could not advance. The campaign bot surfaced it as
  a runaway (625,920 simulated seconds in one scenario, which the
  harness's wall-clock guard reported as `wallguard` — an easy symptom to
  misread as machine load). A recovery hand now DROPS any armed reveal
  (the retry is a continuation — that boss was fought seconds ago), and
  `beginBossReveal` additionally skips while `G.finaleResume` is set so a
  checkpoint resume never replays an entrance. Both are suite-locked.

Verification: suite 129/129, full gate green (56 scenes; the retired
`attune-level` scene replaced by `stage-dividend`, which captures the
earned 5-card hand). Isolated finale durations are unchanged from AFT-023
(L3 71s / L6 52 / L9 64 / L12 55 / L15 58 / L18 59 / L21 26 / L24 46 /
L27 63, zero budget fails). Measured cadence: 26 picks per campaign,
3 per realm, every seed.

**Known, pre-existing:** the campaign bot still grinds the L24 Seraph raid
(it shoots the crown-shielded Sovereign instead of breaking segments) —
the same pathology recorded in AFT-023 (13/14 knockouts on that level).
Targeting its captains directly was tried and measured WORSE (30/29), so
it stays deferred and flagged; the raid itself clears in 46s with zero
knockouts under a granted build.

---

## 2026-07-25 — AFT-023c: manual fire never drops a tap, and active tapping outpaces the assist

Owner report: "I tap quickly three times and it only fires twice" — a tap
landing inside the 0.3s barrel cooldown was silently swallowed
(`if (G.blasterCD > 0) return`), while the assist re-polls every frame and
never misses a window, so hands-off fire genuinely outperformed play.

- **Tap buffering:** a manual tap inside the cooldown queues (one pending
  shot, `G.fireBufT`) and releases the instant the barrel is ready; a
  direct fire while a tap is queued refreshes the queue's lifetime so the
  owed shot survives the new cooldown. Three taps are three shots, always.
- **The manual edge:** a tap in the final 0.075s of the cooldown fires
  immediately — deliberate tapping runs up to ~25% faster than the
  assist (measured 4.4 vs 3.3 shots/s), paying the honest per-second heat
  price. The cadence floor holds: tap-mashing cannot exceed it.
- **The `auto` path is byte-identical** — every existing heat invariant
  (the 6.5-8.8s Adventure band, the vent test, the fairness rails)
  measures that path and stays untouched. The queue clears on overheat,
  stage build, and run reset — no ghost shots.
- New fixture (suite 129): three-tap scenario, edge-window fire, auto-path
  identity, overheat/reset hygiene. Full gate green; assist cadence and
  baseline bots unchanged (they ride the assist).

---

## 2026-07-25 — AFT-023b: the codex speaks the skin's language, and the gate now forbids franchise vocabulary outright

Owner report: "the game still refers to a Pokedex." The literal word never
reached an AETHERFALL surface (verified by a fillText-hook sweep across
every screen plus six live production stages), but the hunt found the real
leak: the CODEX header rendered raw pokemon VOCABULARY — "12 / 196 CAUGHT ·
1 SHINY" — as hardcoded literals. Fixes:

- `SKIN.strings.caughtWord` (pokemon CAUGHT / aetherfall RECORDED) and the
  existing `shinyTag` (SHINY / RADIANT) now compose the codex tally —
  pokemon output is byte-identical; AETHERFALL reads
  "1 / 196 RECORDED · 1 RADIANT".
- The runtime vocabulary scan (gate step 5) widens from \bMEGA\b to the
  whole franchise family — POKÉMON / POKÉDEX / POKEBALL in any casing or
  accent — across every shared copy table PLUS `SKIN.strings`, skipping
  identifier keys (icon/key/family/glyph — the applyLexicon split). The
  dist RESIDUE scanner gains plain-ASCII `pok[eé]dex`.
- Verified in-browser on both skins; full gate green.

---

## 2026-07-24s — AFT-023: the STARFIGHTER improvement pass (pacing · knockout checkpoints · apex identities · duration curve · vessels/affinity · first-session onboarding)

One autonomous program spanning six coordinated fronts, measured before and
after with the harness (fresh labels; committed history untouched):

- **DRAFT PACING (goal 1).** The AFT-009R economy dealt 30 drafts per
  campaign — six inside realm 1, and hands-on play reproduced drafts 3.3s
  after a legendary reveal. Now: `attuneNeed` rises 20/26/34 then
  +8/level; resonance income is CAPPED PER STAGE (55 ordinary / 100
  finale, `attuneStageCap`, saturation ledgered as `resCapped`);
  presentation discipline adds one-draft-per-ordinary-stage,
  one-per-finale-beat, a 24s spacing cooldown (14s in finales), and
  16s/12s holds after reveals/phase turns that tick only in live combat.
  Two banked levels past the curated opening COMBINE into one choose-two
  hand (holdBonusPick reuse). Measured: 22-24 picks per campaign across
  three seeds (was 30), realm 1 = 4 decisions (was 7), zero post-reveal
  interruptions by construction. A knockout keeps HALF the loose
  resonance (full confiscation made weak builds permanently weak —
  measured 15-16 KO grindouts on the L24 raid before the change), and
  from the THIRD knockout on the same finale the SOVEREIGN MERCY eases
  the boss pool 8%/defeat (floor −25%; deterministic, scoped to that
  finale's checkpoint) so degenerate builds converge instead of
  bricking on an endurance wall. The curated opening, Forge, Focus, Reforge, four-path
  cap, determinism and v5 saves are untouched.
- **FINALE KNOCKOUT CHECKPOINTS (goal 2).** A knockout used to replay the
  WHOLE finale (measured worst case 424.9s: four full replays on one L27
  seed). `G.finaleCkpt` records every beat advance and raid segment
  resolution; the knockout branch rebuilds and fast-forwards
  (`jumpToGauntletRound` / `resumeRaidCheckpoint`, under `G.finaleResume`
  so beat resonance never re-pays). Earlier rounds stay won; the current
  round restarts at its own entry; the raid Seraph keeps its
  segment-entry HP fraction. Measured: L27 knockouts now cost ~30-38s
  each. Post-hit protection: survived hits floor hostile fire CDs at
  1.6s; retries open with 2.5s invuln + 2.2s grace. The KNOCKED OUT
  card states the cost AND the resume point. The checkpoint never
  persists to storage (stored-checkpoint resume still restarts the
  realm) and is scoped to its own finale.
- **APEX IDENTITIES (goal 3).** The measured inversion (WAR MACHINE
  284.8s/3 KOs vs CELESTIAL 59.2s/0 dmg) was two things at once: a
  probe-grant collision (rank-3 grants let the seeded bank hand celestial
  +5 net ranks incl. prismX/aegisX vs +1) and a real design gap (rail
  pressure was pure heat relief; an efficient pilot never overheats).
  WAR MACHINE's bar is offense now: +45% charge damage at full spend,
  RAIL PLATING (1.3s grace) on a full-bar release, +15% gatling at full
  pressure, meteors weight hard targets ×4 (single gameRand draw —
  stream count identical), Cataclysm's boss sliver 3%→6% (cap 9).
  CELESTIAL's ward re-arms on a 14s cooldown (full sectors wait; the
  update poll releases them). Probes re-run at 4/4/4 grants × 3 seeds:
  the 4.8× gross inversion is dead — the two apexes now trade the lead
  inside late-finale seed noise (medians landed 58.9 vs 65.1, then 52 vs
  50 across full-matrix runs; the run-to-run swing itself measures
  ±10% at 3-seed granularity). The new E-apex budget rails the identity
  permanently: a gross re-inversion (>15%) or celestial dominating BOTH
  survival and damage hard-fails; the residual gap to the +10-15%
  warmachine target is warn-tracked and owner-flagged (chasing it
  further at this seed count is knob roulette).
- **THE DURATION CURVE (goal 4).** Ordinary late stages sat at ~20-25s
  (population-bound while build DPS grew ×15). `lateWaveMul` starts at
  r2 (+17%/region); junkie reinforcement waves ramp 1/2/3/4 by act with
  late packs up to 20 — sequential depth, the ≤26 simultaneous cap
  untouched. ACE reads as PATTERN COMBINATIONS (heavy spearhead + two
  micro escorts inside the threat budget, +2 swarm pellets), never
  sponges; the massive siege shot enters at r6 (12%, 1.15s telegraph)
  instead of the old r7 cliff. FINALE_WORK re-fit for the disciplined
  economy WITH checkpoints (r5 4.3 / r6 16 / r7 24 / r8 9.0). The
  baseline bands now encode the rising targets (early 20-32 / mid 26-48 /
  late 34-65 warn bands; junkie finale target 60-100, hard ceiling 150).
- **VESSELS · AFFINITY · AEGIS (goal 5).** Ground/poison trimmed at the
  mechanism (armorDamage 1.10/1.18/1.26; corrosion 0.06/0.11/0.16 —
  finales are armor-dominated, so the old numbers were unconditional
  there); FIRE's ignite finally exists in the shooter modes (every
  5th/4th/3rd basic hit KINDLES the target — its junkie kit was a bare
  +15% with dead classic-only code); DARK gains its finisher half
  (+15/25/40% vs targets under 35% HP — combos are structurally dead in
  boss fights). LIGHT is measurably real: RADIANT WARD (every earned
  ward emits a cleansing pulse that dissolves nearby ordinary fire) —
  ward-fed sanctuary vs dark's kill-fed damage; UNSWORN ('none') is an
  explicit, storage-stable neutral choice. AEGIS overflow smoothed:
  denied/over-cap wards convert to a bounded Surge feed (≤3/stage) +
  score, instead of score-only fizzle. Vessel probes are 3-seeded now
  (single finale cells measured ±3s knob-independent noise). Heat: no
  mechanical change — the manual charge/overcharge/resonant arc and the
  5-10s spam band remain the skill layer; rail pressure adds a
  heat-management payoff for the apex.
- **FIRST-SESSION ONBOARDING (goal 6).** A brand-new player (no
  checkpoint, empty codex) lands on a GUIDED vessel view: four archetype
  cards (fire RECOMMENDED and pre-selected / rock / fairy / electric),
  FLY SOLO, and a deliberate BROWSE ALL 18 door; returning players get
  the full grid straight away. The oath row gains the quiet FLY UNSWORN
  chip — launching neutral is legitimate, and 'none' never applies oath
  treatments. Mode-correct strings: RESISTED · CATCH AN ELEMENT PICKUP
  in the shooter modes (classic keeps the ball copy); HIGH-CONTRAST
  PROJECTILES (key `hcBall` unchanged) now rings every hostile shot and
  pickup with a black/white keyline (strokes only). Friendly bloom
  YIELDS near threats (aura/rim/blur ×0.4 when hostile fire is inside
  the ship band); the coach pill hides while a hazard crosses its band.
  Vessel tile labels ride fitLabel with an 8px floor. The 320×568
  viewport joined the fit sweep — and immediately caught a real
  overflow (the settings panel ran 596px deep on a 568px screen; compact
  metrics now engage whenever the full panel would not fit). Three new
  gate scenes (vessel-select-guided / vessel-select-grid /
  challenge-oath) close the setup-surface screenshot gap.

Verification: suite 127 → 128 (AFT-023 fixture: reveal holds, combined
hands, ladder + raid knockout resume, checkpoint scoping; updated P2 and
cataclysm fixtures assert the new contracts); gate green end to end (56
scenes); baseline GREEN at `matrix-aft023.json` with the E-apex identity
budget, 3-seeded vessel/apex probes and the rising duration bands
enforced. Deviations documented in-line: the blaster finale floor re-fit
([40,150]) prices out the old full-restart overhead the checkpoint
removed; the L21 rite stays owner-flagged fast.

---

## 2026-07-24r — AFT-009R: the mobile-first progression redesign

The upgrade system is now TWO connected loops (owner directive; supersedes
the old AFT-009 scope), shipped in six phases with the gate green after
each:

- **ATTUNEMENT LEVELS (P1/P2).** A RESONANCE meter fills through
  normalized encounter contribution (non-renewable kills, boss-damage
  deciles, phase turns, finale beats, objective wins — `br.reinf`/crosser
  kills pay nothing, so farming is worthless). A completed level queues
  and opens a THREE-CARD draft at the first combat-safe beat (never over
  a held charge, an open channel, lane strikes, a rush, the engage hold,
  the resolve beat, or a dropping Breaker ball); the wave freezes and
  resumes in place. Every offer draws ONE card anatomy
  (`draftCardModel`): NEW / UPGRADE / CAPSTONE / MASTERY / EVOLVE tag,
  name, one effect sentence, value → value, synergy hint. The opening is
  curated (weapon trio → support trio → deepen-or-branch); later hands
  ride the strengthen/adapt/synergize roller under the FOUR-PATH CAP
  (grandfathered saves keep every owned path). Measured pacing: 22
  levels across a full continuous journey (target ≈18), modes within ±1
  level at the same finale.
- **THE AETHER FORGE (P3).** Ordinary Arrival/Challenge clears deal no
  draft — results roll straight into the next wave. A realm finale opens
  the Forge: REFINE (rank/mastery; its hand keeps AFT-020's mastery-sized
  4/5-card reward), LINK (Form II bridge), EVOLVE (Fusion/Apex), REFORGE
  (P5) — unavailable actions OMITTED; Link/Evolve open a ≤3-recipe
  focused step with BACK; engine eligibility is the complexity schedule;
  one decision per realm. The Rift bounty draft is untouched.
- **THE JOURNAL (P4).** The constellation no longer installs: its action
  slot returns to the cards, and a LIST view (big rows, drag scroll, no
  pinch, ALL/OWNED/NEXT filters, build identity + NEXT-REACHABLE header)
  reads the whole atlas — undiscovered fusions as ??? silhouettes whose
  hint is the reveal condition (2 ranks in both parents records the
  recipe forever).
- **ECONOMY + SAVES (P5).** FOCUS CHARGES replace the per-draft reroll
  (2 start, +1/realm, cap 3, full-hand reroll, anti-repeat, mastered pin
  kept). REFORGE refunds a rank whose removal keeps every transformation
  legal (webRegressibleLeaves is the oracle) and banks an attunement
  choice. Checkpoints are schema v5 (attune arc + focus + reforge;
  v1–v4 accepted forever, the arc derived from the build so nothing owned
  is ever lost); deep trials/dev grants sync via `syncAttuneToBuild`.
  KNOCKOUT NO LONGER UNINSTALLS: a defeat costs unspent resonance,
  banked levels and one Focus, then retries.
- **VERIFY + REBALANCE (P6).** Suite 122 → 127 (anatomy, resonance,
  forge, journal, focus/reforge/v5 fixtures); 50 gate scenes (attune-live
  + forge-menu added); the bot handles the Forge and DEEPENS on 'commit';
  the aegis-specialist shield cap reads the END build (attunement
  installs mid-run). Full matrix GREEN — 142 scenarios, determinism
  PASS (`matrix-aft009r.json` committed). Two measured re-fits: blaster
  L21 work 0.85 → 1.08 (mid-fight strengthening is real), and the
  L3-blaster floor 55 → 48 documented in-evaluator (its pace is
  sentinel-dominated; the ~6hp region-1 legend gives the work vectors no
  purchase). Live playtests at 390×844 AND 320×568 (an attune-header/
  card-stack collision found and fixed at 320): curated opening, forge
  refine/link/evolve/back, apex EVOLVE offer on a late build, focus
  spend, v5 resume round-trip, deep-trial sync.

## 2026-07-24q — AFT-022: the portrait-mobile playtest round

Six findings from the owner's portrait playtest (390×844), all fixed as
shared systems with permanent fixtures (suite 115 → **122**):

- **F1 — the auto-fire assist VENTS** (`G.autoVent`, update.js): lifts off
  the trigger at 0.87 heat, cools at an accelerated per-mode rate
  (`autofireVentCool`, duty-matched to the old overheat cycle) down to the
  old post-lockout reset heat 0.30, then resumes. Zero self-overheats in a
  65s hands-off stage (was seven); the FIRE pad face says VENTING / AUTO
  COOLING; manual fire can still ride over the redline. Blaster finales
  price the redistributed silence with a third seeded hull-plate absorb.
- **F2 — must-read copy wraps, never ellipsizes** (`fitLabelWrap` +
  `wrapLinesNeeded`, render.js): the boss reveal's title/roster/mechanic
  rows wrap up to three lines and the art square yields the difference
  (both reveal branches share `revealBandExtras`); the results NEXT line
  (which ran past BOTH edges — bare fillText) and the settings storage
  guidance wrap with layout shift. Verified at 390×844 and 320×568.
- **F3 — pause never mirrors**: left-handed mode mirrors only the lower
  thumb pads; pause keeps the upper-right slot, so COMBO/RIFT KEY/the
  objective column stay clear. A dedicated left-handed gate scene locks it.
- **F4 — the STARFIGHTER edge clamp covers the RENDERED footprint**
  (`shipFootprintHalf`, state.js): hull size by form + oath halo +
  hardpoint-rack extent, with a 14px visual margin (was a fixed 26px half
  that let a decorated Form III build travel ~25% offscreen).
- **F5 — constellation taps are offered-first and nearest-wins** with the
  OPTION tag itself as a shared-geometry tap target (`offerPillRect` in
  the layout; render + input read the same rect). A tap in the overlap of
  two hit boxes can no longer fall to a locked node by list order.
- **F6 — notice hygiene**: pickup banners announce once per stage per
  power+element (repeats confirm at the ship), reinforcements announce
  once per stage, and the charge tutor moved from mid-flight-lane
  (H·0.62) to the docked control-adjacent band.

**The deep find: seeded launches were position-dependent.** The serve
ball is built at the paddle, and `resetRun` never homed the paddle — a
seeded daily/trial launched mid-session served from wherever the last run
parked it (same defect class as the documented `G.splashCD` stream leak;
found because matrix cells depended on which scenario ran before them).
`resetRun` now homes the pose; a suite fixture locks same-seed
= same-run. This re-zeroed the balance instrument: the AFT-021 bands were
calibrated on contaminated values, so `evaluateBudgets` carries an
**AFT-022 TRUTH RE-ZERO** block (all in-code, all measured): knife-edge
finale seed-outliers generalized (≤5, non-classic, L9+, per-cell 2/3
majority, L3 absolute; L12-blaster-S3 is an owner-flagged plan-acceptance
deviation — it has never cleared under the vent texture in any measured
config), rite floors widened to truth (L21 junkie 40 / classic 45,
owner-flagged), the A-sweep floor 20 → 19, and the bot gained a
stage-aware blaster charge cadence (25s from L24 — the old cycle's
measured effective rhythm) plus a vertT hygiene reset. Also fixed for
real players: the chase road now yields at 120s even for the pilot (the
no-hostage rule; one measured seed held it 7+ minutes) and early junkie
walls carry `earlyWaveMul` r0 1.5. Final state: **BASELINE GREEN, 142
scenarios, determinism PASS** (`matrix-aft022-portrait.json` committed;
`matrix-aft022-truehead.json` is the attribution control at HEAD+homing
only). Gate green end to end; live 390×844 playtest confirmed vent
cycling, the 14px clamp margin, left-handed layout, wrapped reveal copy,
offer taps, and the Breaker calm contract.

## 2026-07-24p — AFT-021 Phase 9: the release pass

- **The full matrix re-ran green at the release source** (142 scenarios,
  0 budget violations, determinism PASS) and the complete gate is green:
  suite 115/115, both skins + dist boot, RESIDUE: none, 44 mobile scenes
  proving their named states under the overlap/label contracts, storms in
  budget.
- **The real-browser playtest** (phone portrait, short landscape, desktop)
  walked: a fresh Starfighter realm-1 flow (briefing hold → live combat →
  charge arc → dispersal win → RESOLVE beat → verb results → draft), the
  Seraph Raid at 667×375 (roster rail + active captain ring + pad fade),
  a Blaster finale opening (hull plate ×2; pause disarms a held charge
  with no stray release), and the Breaker covenant ladder (sentinel
  guard/opening rhythm, calm contract). It caught and fixed one more real
  defect: **the danger line judged non-marching finale actors** — raid
  captains/props "below the line" on a 375-tall landscape spammed
  warnings and took phantom lives; the line now judges only the marching
  wall (row ≥ 0). Also hardened: a null-sprite guard in the menu
  starfighter rig.
- Docs updated: the plan is stamped EXECUTED, the backlog row shipped,
  README carries the AFT-021 systems section, and this handoff points at
  AFT-009. `AFT021_MATRIX_REPORT.md` + `aft021-campaign.json` are the
  committed post-remediation fixtures (the old-campaign and redesigned
  closeout fixtures remain untouched history).
- Owner-judgment items (real device): blaster feel at mid-realm finales,
  Ace's threat-heavy pacing, the 1.8s trial briefing hold.

---

## 2026-07-24o — AFT-021 Phase 8: verbs, thumbs, and a narration channel

- **Each completion verb has a voice**: rescues chime upward, dispersals
  whoosh away, stand-downs power off (at resolution entry, where the exits
  play); results list the mastery counters as COMPLETED VERBS ('2 CLEAN
  PASSES · 4 BLOOMS'), riding a new `finaleCounters` payload.
- **No encounter name ellipsizes mid-combat**: if the full authored title
  cannot fit the narrow HUD row at the readable floor, the row falls back
  to the authored breadcrumb (realm + stage) — the complete name lives in
  the reveal, results, and codex, where it has room.
- **The charge arc speaks through the thumb**: distinct haptics for
  promotion, full (the resonance window opening), and a resonant release —
  alongside the existing tap/damage/boss/mega vocabulary.
- **The accessibility narration channel** (AFT-010 groundwork): one polite
  `aria-live` region carries announcements, hits with remaining health,
  and stage-clear outcomes ('Stage clear. 12 defeated, 5 dispersed. Tap to
  continue.') — throttled, deduplicated, and incapable of breaking play.
- Sentence-case survey: body copy already rides `bodyFont`; the all-caps
  label language is the art direction and stays (decision recorded).

Suite 115/115 · gate green.

---

## 2026-07-24n — AFT-021 Phases 5–7: the measured campaign rebalance

Twenty-one iterations of implement → `npm run baseline` → refit, closing at
**BASELINE GREEN: 142 scenarios, every hard budget holding** (the enforced
bands now live in `evaluateBudgets`, tools/run-baseline.js).

**The work budget** (Phase 5): `sovereignHp()` (state.js) budgets every
finale from the MEASURED per-mode expected-DPS curves — `FINALE_WORK`
(per-realm, late realms carry ×2.3–25 the old pool so their formats get
SEEN) × `FINALE_WORK_MODE` (classic/blaster deliver early damage at a
fraction of the pilot's). beUnit rides the same helper (≈3 BE per finale in
every mode; boss-class actors are exempt from the hp≥900 scenery
convention their new pools crossed). Supporting finale walls ride the mode
coefficient too. Ordinary waves: `earlyWaveMul` (openers stop one-tapping)
+ `lateWaveMul` (the 6-second L23 is gone). Rite strikes, lane runs and the
undercard crowd meter carry realm-scaled MECHANIC work instead of hp.
Before → after (junkie/blaster/classic finale medians): L3 76.6/dead/simcap
→ 62/67/130 · L6 58.8/102/597 → 65/63/75 · L21 16.9/14.5/42 → ~57/–/– ·
L24 10.4/14.5/14.6 → ~55/72/– — the late collapse and the early walls are
both gone, and every stage clears.

**Stall-class defects found by the harness and fixed for real players**:
the active-target ring could mark UNTOUCHABLE actors (the bound Seraph, a
sealed vessel, an out-of-hour ghost); sealed/bound/stood-down scenery ATE
player bolts in front of live bosses (now pass-through, like allies); a
Sovereign could settle off-screen and hold its hp forever (boss-class
X-clamp); the relay coda could strand wall fragments off-screen (the coda
stands ordinary leftovers down); classic's ball could trap itself vertical
through a wall gap for 600s; walled modes get honest adapters — relay
non-carrier ball hits carry 55% pass credit, classic rite counts stay
short, hourglass blind-floor 0.32 (0.5 classic), totem hp pinned at 22
outside the work vector, and a 40-second walled-mode chase route YIELDS
(the no-hostage rule).

**Firepower** (Phase 6): `journeyDmgMul()` — the vessel itself matures +6%
per realm, so drafts specialize instead of being the only way to keep
pace. Surge-window burst trimmed (megaBolt journey 0.12→0.08 — the
12-second L24 raid erasures). Path spread at L15: 40–157s (3.8×) →
**53.8–73.0s** (1.36×): AEGIS gained SHIELDED RETALIATION (every 4th
volley rides a heavy bolt while a charge is held; 157→60s), SURGE gained
AFTERGLOW (+30% for 6s after each window; 130→58s), Bond's relic cadence
eased to 5/4 (42→60s), Hyper trimmed to +18%. Electric vessel: ×1.45 over
the median → **×1.02** (tempo identity intact: fastest fire, chains,
Surge head start).

**Threat and recovery** (Phase 7): ACE separates in THREAT (bossHp
1.45→1.25, starThreat 1.24→1.55) — the drift-policy probes (a new
human-ish no-dodge-chasing bot) now show pressure separating by
difficulty where every probe used to read zero damage. BLASTER got the
deflector-core rule (fixed damage core, wings deflect — its full-width
hurtbox was the knockout engine), a hull plate (1 seeded absorb, 2 at
finales), an eased fire curve and a 3-telegraph cap. THE SHIELD INCOME
BUDGET (`tryShieldGain`): 2 earned charges per ordinary stage / 4 per
finale / +1 for an aegis-3+ specialist; seeds (Guard/partner/Preparation)
are identity, not income; over-budget procs convert to visible score.
Heals already never drop at full health (verified; full-health catches
already convert to +250).

**Documented deviations** (recorded in the report): the classic bot band
is the plan's human band ×1.8 (the ball autopilot cannot aim rallies —
evidence in-file), the mode-ratio hard cap is 2.5 with the 1.6× design
target re-checked by the human pass, and ≤2 blaster seed-outliers outside
L3/L12 are tolerated (bot skill, not game health). Ace's bot duration
runs ~2× Adventure — dodge time under 1.55× threat, not sponge time —
flagged for the human reread.

---

## 2026-07-24m — AFT-021 Phase 4: one weapon clock

The reported "charged shots lurch between speeds" had a real cause: player
bolts multiplied Slow-Mo (×0.5), starter Chill (×0.7), the 0.6–1.6 speed
setting, AND dramatic slow-mo (×0.3) while charge fill rode raw dt — a 57
to 1,440 px/s spread against a fixed fill. Four NAMED time domains now:

- `settingsScale` (the player's explicit choice) · `hostileScale` (Slow-Mo
  + Chill, ENEMIES ONLY) · `cinematicScale` (drama, visual only) ·
  `inputNow()` (wall-clock intent). `timeScale()` composes all three for
  the world; **`weaponScale()` = settingsScale alone** drives charge fill,
  resonance, overcharge, heat build/cool, fire cadence, and every player
  projectile (bolts, missiles, the relic). A slow you earned never slows
  your own weapon; Chill/Turbo scale fill and travel together so the ratio
  is constant.
- **Touch holds credit from the PRESS**: promotion (now 180 ms, was 220)
  banks the elapsed intent window into the charge, so touch and desktop
  reach full in the same 1.10 s (0.82 s Heavy Bolt) — proven equal at
  30/60/120 Hz plus a 150 ms hitch by the promoted Phase-0 fixtures.
- Heavy Bolt's faster fill is CUED (`HOLD = FAST CHARGE` on the pad);
  SLOW-MO's copy says what it does (`ENEMIES SLOW DOWN — NOT YOUR
  WEAPON`); Snow Warning announces `ENEMIES SLOWED — YOUR WEAPON HOLDS
  SPEED`.
- **No stuck charges**: pausing, backgrounding, or the resolution beat
  disarms any held charge cleanly — no surprise release on resume.
- `DEV.report()` now carries `chargeTelemetry` (last 24 releases:
  press/full/strength/resonance/domains/cadence) and the live
  `timeDomains` readout.

All ten Phase-0 fixtures are now permanent invariants (zero xtest left).
Gate green 114/114.

---

## 2026-07-24l — AFT-021 Phase 3: the combat-safe viewport + the active target

- **`combatSafeRect()`** (render.js): the rectangle combat may OWN — below
  the HUD + goal-pill band, inside the safe-area insets, above the floor,
  with the touch-control rectangles reported alongside. Boss-class actors
  (Sovereigns, sentinels, mythics, the secret) CLAMP to its top after all
  motion each frame — authored patterns keep their shape and ride a floored
  ceiling, so a 375-tall landscape can never park a boss under the health
  bar again. Entrances/reveal flights stay exempt until they land.
- **THE ACTIVE TARGET** (`activeCombatActor`): one actor owns the local
  nameplate + bar — the relay carrier, the marked lane target, else the
  highest-ranked/nearest boss-class actor. Co-actors keep silhouette/aura
  identity and read from the new **ROSTER RAIL**: compact type-colored pips
  with hp arcs under the boss lane, the attackable one ringed white. The
  Phase-0 label-pileup fixture is a permanent invariant, and every gate
  scene now fails on >1 world-anchored actor label.
- **Idle pads soften under combat**: when a shot or actor passes behind an
  unengaged FIRE/MEGA pad it fades to half presence — movement stays
  readable; engaged states (charging, hot, Surge-ready) keep full weight;
  no mandatory tell relies on the fade (strike lanes render full-height).
- The generic movement hint yields to any live goal (it was opening finale
  trials lying across the vows) and both tutorial pills claim surfaces.
- New gate scenes: hourglass + chase finales at both phone viewports (44
  scenes total), all under the overlap + single-label contracts.

Gate green 114/114.

---

## 2026-07-24k — AFT-021 Phase 2: one owner per screen region

The combat UI has a layout AUTHORITY now, not just containment:

- **The surface registry** (`claimSurface`, render.js): every HUD/transient
  surface claims its rectangle as it draws; the suite AND every mobile gate
  scene assert that no two non-background claims overlap. The contract
  caught two real collisions the moment it landed (the siege hero card over
  the FIRE/MEGA pads; the widened goal pill vs the pause circle) — both
  fixed the same hour, which is exactly the loop it exists to create.
- **The goal owns the narrow top row.** Under 560 px, while a live
  objective/finale meter exists the stage title yields entirely (its full
  name lives in reveal/results/codex); the pill widens into the freed row
  so goal names read without ellipsis.
- **One transient at a time.** A combat notice never draws while an
  announcement is up — its clock PAUSES and it takes its turn. The resolve
  pulse yields the same way. Hero cards clamp above the bottom control
  cluster on touch.
- **The upper-left column decongested** (narrow/touch): the element
  identity moved to a pinned bottom-left status chip (PILOT permanent /
  ITEM with seconds, mirrored right for left-handed pads); the build
  summary yields while a goal is live; the affinity chip rides only wide
  HUDs.
- **Trial copy finishes before combat begins**: shooter trial/daily
  launches open on a 1.8 s BRIEFING HOLD (`G.engageHold`) — hostile
  cooldowns floored (RNG stream untouched), formations fly, nothing fires
  — and the notice retires as the hold ends. The Phase-0 fixture is now a
  permanent invariant.
- **The sound circle left live combat**: one 44 px pause target remains;
  the music toggle lives on the pause screen.
- **Results/drafts ride a static arena plate**: at settle, one world-only
  frame of the RESOLVED arena (no HUD, no floaters, no combat text) is
  captured, quieted, and used as the panels' backdrop — the combat object
  graph is neither simulated nor drawn behind cards, and nothing reads
  through them.
- The tutorial coach yields to any live goal or announcement.

New permanent invariant 'AFT-021 P2: overlay collision contract' (suite
114) + per-scene overlap enforcement in the gate. Gate green.

---

## 2026-07-24j — AFT-021 Phase 1: the stage-resolution beat — a win must LOOK won

The clear no longer teleports into the results panel. The win condition now
enters **`G.state === 'resolve'`** (`beginStageResolution` → `updateResolve`
→ `settleStageResolution`, update.js), a short harmless beat that plays the
completion verb before any panel appears:

- **Nothing can hurt the player after the win.** `combatIsLive()` (state.js)
  is the one authority — `loseLife()` and `spawnEnemyShot()` dead-end
  outside live combat, and resolution entry dissolves every enemy shot,
  telegraph, and column strike with a spark. The Phase-0 fixtures
  (post-clear hazard, loseLife-in-every-state) are promoted to permanent
  invariants.
- **Every remaining actor resolves its verb**: dispersing crossers
  accelerate out with a departure trail, rescued friendlies climb to
  safety, clear-exempt terminals/scenery STAND DOWN (`br.stoodDown` — the
  dimmed silhouette keeps continuity; every enemy affordance is gone).
  Results open only when the field is visually finished, or the 1.1s
  safety timeout force-retires stragglers. Departing actors grant NOTHING
  — no kills, drops, catches, Surge, or relic procs.
- **The catch window rides the harmless beat**: falling drops stay
  catchable during resolution (gently accelerated, hard-bounded at 6s) —
  the old in-combat pickup hold, during which a lingering volley could
  kill you after the win, is gone.
- **Finale mastery reads the WIN-moment field**: `completeFinale()` now
  runs at resolution entry, before departures mutate actors (the
  hourglass's woken clocks were being counted after they flew away).
- **Results speak the verbs**: `18 DEFEATED · 7 DISPERSED · 1 RESCUED · 2
  NEUTRALIZED` — a non-attrition win reads as an achievement, not as kills
  the player missed. Clear confetti fires at resolution entry, over the
  live departures, never frozen behind a panel.
- Legacy consumers updated deliberately: 16 suite wave-finish loops step
  through resolve; the L27 clear and the chase finale pass through the
  beat INTO the Ninefold Dawn (hostiles guaranteed gone before the
  cinematic); the baseline autopilot needed no change. A permanent
  `resolve` mobile scene captures the beat (40 gate scenes now).

Gate green 113/113 · quick baseline determinism PASS.

---

## 2026-07-24i — AFT-021 Phase 0: every playtest defect locked in a failing fixture

The remediation program opens by making each confirmed defect REPRODUCIBLE
before anything changes behavior:

- **`xtest()` — the expected-failure group** (test.html). Ten fixtures are
  written as their POST-FIX contracts and inverted by the runner: an
  assertion throw = the defect reproduced = PASS; a clean run FAILS loudly
  with "promote this fixture to test()". A fix physically cannot land
  without flipping its fixture into a permanent invariant, and a finished
  program carries zero xtest registrations. The ten: visible-clear,
  clear-exempt terminals, post-clear hazard damage, loseLife-outside-combat,
  narrow title/goal-pill overlap, multi-actor label pileups, trial copy over
  live combat, the missing combat-safe viewport authority, hostile/cinematic
  slows leaking into player bolts, and touch-hold charge timing parity
  (30/60/120 Hz + a 150 ms hitch). Suite 103 → 113.
- **Screenshot names can no longer lie** (tools/run-suite.js): every mobile
  scene now carries an `expect` asserted in-page right before capture (the
  old `results` scene had been screenshotting a serve announcement — twice
  wrong: it never reached results, and when driven there it captured the
  0-alpha first frame). Each capture writes a metadata sidecar
  (`.gate-shots/<scene>-<viewport>.json`: state, level, mode, objective,
  finale, announce, live actors, overlays, control geometry) so human
  review of the artifacts can trust what each one shows.
- **Report provenance** (tools/run-baseline.js): `--label` names the run's
  output files, report title, and self-reference; the committed closeout
  report's header is corrected (it measured the REDESIGNED campaign while
  titling itself the old-campaign baseline and linking the wrong JSON).
- **Fixture plumbing, zero behavior change**: `inputNow()` (input.js) is the
  one wall-clock source for touch tap-vs-hold intent, mockable by the suite;
  `actorLabelLog` (render.js) records world-anchored actor nameplates per
  frame under the suite/?zones so the label-roster contract is checkable.

Gate green end to end (suite 113/113 with all ten defects reproducing,
38/38 scenes proving their named states).

## 2026-07-24h — owner reports: reveal portraits + weapon art never swap in late

Two real-device reports ("the first trio's preview changed color after a
split second"; "some weapon shops showed the old style for a split second"),
one root cause: production PNGs loaded lazily on their FIRST DRAW, so the
procedural / live-sprite fallback was already on screen when the real file
landed (`09cea36`; dist `2efd83d`). Fix in three parts:

- **`warmRevealArt(rIdx)`** (render.js) preloads every reveal portrait a
  region can show (boss + sentinels + mythic + the realm-0 secret).
  `buildLevel` warms the current AND next region every wave; the Trial
  picker warms a region the moment it's tapped (input.js).
- **`warmSetupArt()`** now also kicks all 21 Relicforge weapon PNGs
  (`weaponArt.shapes` + `.aux`) on the title frame — a draft card can never
  open on a vector fallback again.
- **`revealLatch(r)`**: each reveal locks every portrait's art source once
  its 0.35s fade completes (`latch[id]` threaded through all three
  `drawRevealPortrait` call sites). Even on a cold cache the scene keeps
  whatever it opened with instead of trading art mid-hold — no pop is
  possible by construction.

New invariant "reveal + weapon art never swap mid-scene" → **suite 103**.
Both sites verified serving the fix (the dist's first Pages build hit the
documented transient `errored`; a re-trigger cleared it).

---

## 2026-07-24g — AFT-008 CLOSEOUT: the Section-9 corrections land, measured

All six high-risk balance areas resolved with evidence (`a8c04e4`) and a
locking suite fixture: Stormbinder → tempo (1.69× strongest/weakest, in
band), AEGIS → +1 max once + restore-per-realm + active-threat-clocked
regen ≤3/stage, One Life → 1.35×/1.8× (stake kept, triple penalty gone),
forever-stacks → diminishing with floors/caps, renewable adds → no kill
economy, multi→draco flood → region-alternating remap (57% → ~26-30%).
The closeout matrix (aft008-redesigned-campaign.json) has the autopilot
completing the ENTIRE redesigned campaign to the Dawn in one real run:
26 drafts, 90% active-threat share, 0 KOs. The matrix also caught (and
we fixed) positional objectives holding an emptied board hostage, and
props inflating the BE stamp. Realm CRESTS persist per
realm/mode/difficulty (storeKey('crests'), exported in bundles).

---

## 2026-07-24f — AFT-020 Phase 6: RITE + FIRST FUSION + undercard + spiral

- **Realm 7 — THE ECLIPSE RITE** (`d83e142`): three NON-HP totem rites
  (opening/pulse/root — a qualified strike IS the rite), marks that keep
  gate lanes dark, a bright/dark moon read by SHAPE, and Umbrix stealing
  banked Surge until three tags hurl it back. No third bar.
- **Realm 9 — THE FIRST FUSION** (`7e7273f`): a chosen road, charges
  whose MISSES shatter locks, marionette puppets, and a chained climax
  where the pair SHARES every wound — the last collision cracks straight
  into the Ninefold Dawn with no draft between (the Dawn branch resolves
  finale mastery on its way out). Crucible's WIN THE UNDERCARD crowd
  meter, Act-III authored conditions, and TIME SPIRAL remixes
  (spiralTellMul ×0.9 on every finale tell clock) shipped alongside.

---

## 2026-07-24e — AFT-020 Phase 5: HOURGLASS + CIRCUIT + HUNT (Act II)

- **Realm 4 — THE FRACTURED HOUR** (`29ed521`): Sibyls AWAKENED through
  their own openings into friendly clocks; a ring-gated Regent whose
  volleys echo back pale; a mid-fight invader trading hours. Fixed two
  matrix-visible bugs: stale docked HP lanes surviving knockout rebuilds,
  and deflects shortening invulnerability grace.
- **Realm 5 — THE LIVE GRID** (`2b46434`): first-strike Paladin duel,
  neutral terminals, full-route illuminated circuits redirected home, and
  Ignivar as a RIDDEN Victory Flame. Root-fixed the classic mode-smoke
  flake (fireAction re-launch in the finish path).
- **Realm 6 — THE FALSE FOUNDATION** (`b9d8dfa`): real cells among
  dashed reflections, a Serpent that flees UNBEATEN, closing shadow
  sectors that drain-and-feed (clamped), and Lucerna's prison — a rescue
  whose prism holds the final window. Act-II authored conditions.

---

## 2026-07-24d — AFT-020 Phases 3+4: variety spine + Act I

- **Phase 3** (`1e6638e`): authored stage titles ×27 ×2 skins; VICTORY
  DRAFTS at 4/5 offers with the mastered pin-reroll; PREPARATION; the
  wardbreak + live-lanes non-attrition identities (cross-mode).
- **Phase 4** (`5de5dc6`, `c9bedb0`): the SIEGE (order-choice stations,
  the alternating current trail, wish coda that leans the draft), the
  FIRST COVENANT rules (Triune Ward gaps, memory echoes with a harmless
  teach, anchor-denial breaks, the 0.5× DREAM MIRROR coda), the sky
  bells, and Act-I authored conditions.

---

## 2026-07-24c — AFT-020 Phase 2: THE GALE RELAY + THE SERAPH RAID

The two OPPOSITE finale formats that prove the director, per the plan's
"prove relay and raid before building nine" rule. Both ride shared engine
rules with skin-authored words; both verified by screenshot in junkie AND
classic; both have permanent gate scenes and dedicated invariants.

- **Realm 2 — THE GALE RELAY** (`4f66efd`): one continuous pursuit. The
  Vows pass ONE storm core — carrier-only damage fills a three-pass meter
  (0.42 BE total, no health bars emptied), non-carrier hits deflect with a
  cue, and a wind corridor holds true aim over the carrier's lane (bolts
  drift outside it; the classic ball's air is calm only inside it). Three
  passes disperse the Vows unbroken as the Sovereign descends into the
  still-running fight. The coda is a REWARD EVENT: Hourseed blooms
  (catchable pickups, mastery-counted) + a drifting presence — no third
  bar, no HP dock. Retired by design: Celebi's mythic duel; region-2
  phase-jump consumers moved to Hoenn.
- **Realm 8 — THE SERAPH RAID** (`6d4b610`): no rounds at all. The
  Sovereign is live overhead from second one behind the crown shield
  (×0.25 + honest cue); captains power crown segments on visible assembly
  clocks with flowing tethers; owner-weighted damage fills the BREAK
  meter (full vs 35%); broken segments drop temporary cover, unbroken
  ones fire ONE lane punish, a dead owner fizzles its own. The mythic
  begins BOUND in destructible vines — freeing it tears the open segment
  and turns it loose (in Breaker it tears and leaves). All three resolved
  → the weapon fails: lanes clear, heat vents, 6s ×1.35 window; the
  Sovereign's fall ends the encounter with the survivors fleeing.
  Retired by design: Zarude's mythic duel; the Eternatus duel test drives
  the kit crown-failed; Trial/DEV treat the raid as one continuous launch.
- Engine spine shipped with them: `relayVowHit`/`raidCaptainHit` damage
  routing, `updateFinaleDirector` beat drive, the shared finale METER on
  the objective-banner surface, `G.finale.codaHold` clear guard, the
  raid's round-controller/clear-guard bypasses, and format-aware Trial
  rows (relay hides the coda's phase row; raid shows one launch).

Gate: full `npm test` green in 32s, 92/92, RESIDUE none, 34 scenes.

---

## 2026-07-24b — AFT-020 Phase 1: the finale director arms in every realm

`G.finale` mirrors the gauntlet as its adapter (`85d5bf9`): format, named
beats, per-beat combat clocks (reveal freezes excluded), a mastery card
(clear/countered/mastered), and a ledger stamp on every finale clear.
Both skins declare `SKIN.finaleProfiles` — AETHERFALL's nine finales
carry their authored chapter titles from day one; Trial round chips read
as named chapters; `DEV.finale()` launches exact beats. No combat change.

---

## 2026-07-24a — AFT-008 baseline: the ledger grows up, fixtures saved

- **Ledger extensions** (`6afe327`): meaningful-progress + active-threat
  clocks, per-wave Boss-Equivalent work stamps, damage attributed by
  multiplier category and Surge window, Surge gain by source with
  overflow waste, shield/life gains by source, post-remap drop counts,
  renewable-population kills, channel open/break, dealt draft hands —
  aggregated by `DEV.report()` v2. Locked the AFT-020 engine schemas
  (FINALE_FORMATS, attack states, counter verbs, budget shapes,
  `G.finale`/`G.prep`, `stageTitle()`).
- **Cross-skin perk bug fixed** (`17992d4`): fighting/ground/dark/poison
  vessel perks gated on pokemon ability-name strings and silently never
  fired on AETHERFALL. Type-keyed now; pokemon bit-identical; suite 88.
- **`npm run baseline`** (`e603088`): 69 deterministic headless scenarios
  (27-stage sweep, finales × 3 modes, a continuous run, vessel/path/
  fusion/apex/difficulty/affinity probes) → `docs/baselines/`. Headlines:
  finales 2.5–3.2 BE; electric ×1.29 the median vessel; 23–28% heat
  lockout without arsenal; channel interrupts rarely used (2/0 per
  finale); classic 2–3× slower at finales.
- **Determinism family closed** (`d796973`): `resetRun` now resets
  `G.time` + every fire/invuln cooldown (the `G.splashCD` class); a new
  invariant ages the page, dirties every clock, and proves same-seed
  launches bit-identical.

---

## 2026-07-23f — Five owner reports: the darkening flicker, courier variety, item fairness, the trio frame

- **The rhythmic screen-darkening (level 1, ~1s, repeating)** was the
  AFT-018 effects ladder FLAPPING: `effectsLevel()` was stateless, so a
  device hovering at the 20ms cadence threshold flipped rung 1 on/off — and
  rung 1 drops the full-frame bloom, which reads as "a shade darker".
  Two-part fix: the ladder is STICKY (`FX_LADDER` — escalation still lands
  the same frame, but dropping back needs 4s of dwell + 2.5s of sustained
  recovery), and the bloom now CROSSFADES over ~0.5s (`bloomEase`) so even
  a legitimate rung change glides instead of popping. Sim untouched —
  both changes are render-side only.
- **RIFT COURIER flight patterns** (owner request): each courier draws one
  of four patterns — sway (the calm classic), weave (deep serpentine),
  dash (surge-and-stall; speed modulation averages ×1.0 so the crossing
  time stays honest), dive (a long swoop) — via `gameRand` at spawn, never
  repeating within a run (`G.secret.courierPats`), clamped to the high
  band. Plain crossers keep the original bob byte-for-byte.
- **Falling drops hold the stage clear** (owner request): the clear guard
  waits until every pickup is caught or falls off-screen — gravity bounds
  the wait. And **item clocks only burn during 'play'** (`tickEffects`), so
  a drop caught on the kill shot carries its remaining duration through
  results, the draft, and into the next level (element-orb timers too).
- **The herald trio reveal overflowed phone edges** (owner report): the
  sentinel spread put outer portrait CENTERS at the screen margin. Both the
  hold and fly branches now cap each portrait by width share and the span
  by `W - each - 24`, so the trio sits wholly inside at any viewport.
- **A real save-safety bug surfaced by the new test:** `buildLevel` saved a
  checkpoint on EVERY real-run arrival stage — including level 1 — while
  `migrateCheckpoint` rejects lvl<4 by design. Harmless for CONTINUE, but
  `validateBundle` refused the player's OWN EXPORT during levels 1–3 of a
  fresh journey ("THE CHECKPOINT IN THIS SAVE IS UNREADABLE"). Fixed on
  both sides: the save now happens only at lvl ≥ 4, and `exportBundle`
  drops a checkpoint the migrator would refuse (grandfathering anyone who
  already has the stale lvl-1 key in storage).
- Suite grows to 87: 'items + couriers' locks the clear-hold, the frozen
  item clocks, and three-distinct-patterns-per-run; the Kanto-arc director
  test clears pickups before asserting crossers never hold a wave hostage.

Gate: full `npm test` green in 70s, 87/87, RESIDUE none, storms in budget.

---

## 2026-07-23e — AFT-007 ORBITAL RELIC + tappable wedge labels + the dock beat

The owner confirmed boss frame rate on hardware (the open thread closed) and
green-lit three items. The big one is **AFT-007: the `bond` path is a WEAPON
now** — an engine redesign riding the existing keys, exactly per the backlog.

- **The loop.** Every 4th attack (6th rally hit in BREAKER; 3rd with a deep
  VOLLEY) launches a RETURNING GLAIVE: a deterministic out-bezier to a high
  lane point, then a return leg homing on the ship's live position. One hit
  per target per leg. Tier keys unchanged: `magnetize` = RELIC GLAIVE
  (launch), `bond` = RECALL EDGE (return ×2 + intercepts one non-boss shot,
  +1 with AEGIS depth), `fortune` = TWIN ORBIT (two on offset lanes; a full
  airspace BANKS up to 3), `revive` = CROWNED RELIC (a full charge / classic
  Mega ignition fans 1+bank; crown relics hit bosses at ×0.35 — the separate
  boss cap). Path synergies per the spec: IMPACT +15%/rank outward and a
  SPLASH-CHARGE detonating recall, PRISM retunes each launch via
  `counterElements`, SURGE ×1.5 orbit speed with NO meter feed (relic damage
  is `noMega` and never touches the hit meters), VOLLEY faster cadence +
  wider lanes. Ledger family: `meta.source 'relic'` → `dmgRelic`.
- **The bond web keys off relic events now** (`webRelicProcs`): launches
  drive ESCORT DRONES (`salvage`, renamed) + VICTORY FORMATION sync; returns
  drive WARDING ORBIT shields (`rescue`, every 6th), COMET SHEPHERD seeds
  and the celestial 'e' sector; intercepts charge GUARDIAN ANGEL; BESTIARY
  CHORUS hears the types the relic strikes. Every bond web node requires
  bond ranks, so the feeds can never be orphaned. All keys unchanged.
- **Perk rehoming (never silently delete value):** item magnet is BASELINE
  QoL for every build; FORTUNE's +50% drops moved to RESEARCH (+10% per
  claimed reward tier, all five = the old cap; pinned off on dailies like
  the drops knob); the +1-life-per-region (and the install +1) ride the
  AEGIS capstone; the catch score identity lives on mastery medals
  (`G.medalScoreBonus`, +1%/medal capped +30%, real journeys) while saved
  `G.catchBonus` stays honored forever. A one-time PATH REFORGED notice
  (`relicNotice`, exported in bundles) fires on the first draft advance or
  checkpoint restore with bond ranks.
- **Skins:** engine copy is skin-neutral RELIC wording; aetherfall names the
  path ORBITAL RELIC / RECALL ARRAY (`TREE_LEXICON`), pokemon's junkie items
  are the BONE CLUB → BONEMERANG → TWIN BONES → BONE RUSH line, and the
  sprite is baked per skin — a crescent glaive with an energy rim, or the
  bone boomerang. The dist builder's three stale bond-copy swaps came out
  (the neutral copy has no franchise strings; RESIDUE stays none).
- **Suite:** the two pickup-pump tests now pump `webRelicProcs`, and a new
  invariant (86th) locks cadence, banking, one-hit legs, the ledger family,
  the no-Mega rule, recall interception + homecoming, the crown fan + boss
  cap, the classic no-gun rally arc, and the AEGIS life.
- **Also this round:** wedge labels on the constellation are TAP TARGETS
  (jump to that path's frontier tier; `labelRect` shared by render + input),
  and the boss reveal ends in a DOCK BEAT — white + type-colored rings, a
  sparkle burst and a roar exactly where the portrait lands.

Gate: full `npm test` green in 51s, 86/86, RESIDUE none, storms in budget.
Balance follow-up belongs to AFT-008 (the matrix now has a relic family in
the ledger to read).

---

## 2026-07-23d — Four owner reports: web text, reveal continuity, bigger descriptions, stable vessel art

Owner feedback round, all four items verified by screenshot + a numeric
position trace before the gate.

- **Upgrade-web text behind nodes (outer rings).** Two real offenders.
  (1) The six wedge labels were drawn inside the tier-node loop, then the
  fusion halo (1.16r) and apex (1.3r) bodies painted OVER them — and every
  spoke axis carries a cross-web fusion, so on the four diagonal spokes
  horizontal text at 1.01r could never clear both the capstone and that
  fusion (sin 30° halves the separation). Labels now draw in a LATE pass
  after every node body, on a dark plate, via the new `treeMapLabel`
  (shrink→ellipsize against the chart, never viewport-clamped — the map
  clip is the containment authority); diagonal spokes shift 0.07 rad
  off-axis away from the satellite side (`T.label` returns the slot). The
  role sub-line shows only when the chart is roomy (radius ≥ 265) and now
  ALSO lives in the tier detail heading, so the info survives.
  (2) The ring names' "-60° empty diagonal" comment predates the web: that
  boundary hosts a bridge + crown fusion, which painted over TIER III /
  CAPSTONE. They moved to mid-wedge lines shy of the top spoke — the
  innermost ring takes a wider angle (its chord to the spoke's hex shrinks
  with ring radius; 0.30 rad grazed TIER I at default zoom, verified by
  screenshot, so ring 0 uses 0.47 rad where its boundary slice is empty).
- **Boss reveal → fight continuity.** The reveal froze combat, flew the
  portrait onto the boss's spawn spot… and only THEN ran the junkie
  entrance flight, whose four bottom-riser styles (maelstrom/moonrise/
  timebloom/junglecall) re-parked the boss at `H + h` and replayed a climb —
  the owner's "shrank at the top, then came up from the bottom".
  `beginBossReveal` now stamps the pending entry `viaReveal`; during the
  reveal's fly the live boss ramps `introAlpha` under the portrait's
  cross-fade at full scale, and at teardown the entry flips to `fxOnly` —
  the motif FX still plays at the docked spot but position/scale are never
  touched again. Verified: Lugia (maelstrom) and Celebi (timebloom) hold
  `by` exactly at their combat spot through the whole handoff (old path
  peaked at `H + h`). Sentinel trains, suite-dormant reveals, and the
  blaster/classic paths (no entrance flight) are untouched.
- **Bigger draft descriptions.** The detail panels' description is the
  payload: now body-size (12/13px, up from 11/11.5) with a height-aware
  line budget that grows into the sheet's real height (the reclaimed dead
  band was sitting blank above the buttons) instead of a fixed 3-line cap.
  Lock reasons / rig-tell lines bumped 9.5 → 10.5px.
- **Vessel art must not swap after a click.** The hero card draws the
  high-res `preview/` portrait while tiles draw `final/` sprites — both
  lazily loaded on first draw, so each first click showed the scaled tile
  art, then swapped renders a beat later (and tiles popped from procedural
  bakes on screen entry). `warmSetupArt()` now warms the whole roster
  (finals for every form + base and radiant previews) on the first TITLE
  frame, once per skin — verified 36/36 previews complete before the
  partner screen can be reached. Bonus latent bug fixed on the way:
  `aetherPreviewImage` had no skin gate, and the preview tables' bare
  numeric ids collide with dex numbers — under the pokemon skin, big draws
  of id 25 (Pikachu) would have swapped in `af-025-aeronaut.png` once
  loaded. Previews now resolve only under the aetherfall skin.

Gate: full `npm test` green in 35s, 85/85, RESIDUE none, 30 mobile scenes
contained, storms wave 1.26ms / boss 0.73ms.

---

## 2026-07-23c — Boss lag round 2: the rAF cadence profiler + a seed leak

The owner reported boss-level lag a SECOND time after AFT-018b. The missing
signal: the ladder measured only JS **work time**, which stayed ~1ms while
the **compositor** fell behind — so AUTO never engaged on the device where
it mattered.

- **`PERF` now keeps a second ring: real `requestAnimationFrame` cadence**,
  ignoring bootstrap/resume gaps and implausibly short callbacks (a hidden
  tab must not come back in reduced quality; sustained 20–40ms boss frames
  must reach the ladder). `effectsLevel()` treats cadence as an EQUAL input —
  >20ms (below 50 FPS) drops bloom + the big glows, >26ms (below 39 FPS) adds
  the emission + resolution rung. Freeze/hit-stop frames are profiled too,
  since phase transitions are among the densest boss frames. `DEV.perf()`
  reports `cadenceMs` and `fps` for on-device diagnosis.
- **A real determinism leak, found by the gate.** The AFT-018 sim-identity
  check went red. Instrumenting `gameRand` CALL SITES (wrap it, capture
  `new Error().stack`, diff two runs) pinned it in minutes:
  `update.js:3295` — `G.splashCD`, a free-running timer that draws
  `gameRand()` when it fires, was never reset by `resetRun`. A seeded run's
  RNG stream therefore depended on how many runs preceded it in the page,
  so the test failed intermittently and *correctly*. `resetRun` clears it
  now; ten alternating FULL/REDUCED seeded runs hash identically. The
  invariant is recorded in CLAUDE.md.
- **Still unconfirmed on hardware** — the owner has not retested boss levels
  since this landed. The handoff leads with it, plus the next levers if the
  lag persists.
- **Session-closeout verification:** full `npm test` green in 28s, 85/85
  invariants, both editions + standalone booted, 30 mobile scenes contained,
  RESIDUE none. Final storm ledger: wave 1.01ms average; boss 0.87ms average /
  1.3ms P95; boss FULL 1.4 gradient allocations and 3.9 blur writes/frame
  (well inside the 8 / 14 hard budgets). Runtime commit: `ed39d79`;
  documentation closeout began at `ee0b250`.

---

## 2026-07-23b — Trial picker overflow + the ship-size "pop" (user reports)

Two more real-device reports, both fixed with permanent guards:

- **The TRIAL picker overlapped and overflowed.** Region names drew with NO
  containment (raw fillText at 13px — "GREENSPELL MARCHES" ran across three
  chips), and the panel's fixed vertical metrics overflowed a 375-tall
  landscape phone the moment rounds + phases expanded (START was off-screen).
  `trialLayout` now computes ONE squeeze factor from the busiest state's
  height so the fully-open picker always fits (short screens also widen the
  panel to 640 so chips get broader as rows compress), and every chip label
  (region/boss/stage/round) goes through `fitLabel`. **Guards**: the trial
  picker joined the 'menu fit across viewports' suite test in its busiest
  state (secret row + phase row, junkie), and a 'trial-picker' scene joined
  the gate's label-containment sweep — it can never regress silently again.
- **The chosen ship visibly grew a beat after selection.** Measured it: the
  previews were all padded to a FIXED 0.785 subject ratio but the finals'
  framing VARIES per id (0.725–0.785) — so the hull appeared at the final's
  size and "enlarged" when the 320px preview finished loading. Both art
  tools (`build-aetherfall-previews.py`, `build-aetherfall-reveals.py`) now
  measure EACH id's own final and pad to match it (`final_subject_ratio`);
  all 108 previews + 43 reveals regenerated and verified within 1.5% of
  their finals — the swap is now pixel-invisible. The CLAUDE.md framing rule
  updates from "match 79%" to "match THE ID'S OWN final".

---

## 2026-07-23 — The region-1 boss frame drop (real-device report → AFT-018b)

The owner hit a hard frame drop on the region-1 finale on a real phone —
the first real-device data point, and an honest gap: AFT-018's storm
benchmark tested a WAVE, not a BOSS fight, and the ladder's rungs never
reached the boss fight's actual costs. Instrumented the exact fight live
(per-frame gradient/blur/draw counts with a pinned Velmora at last stand,
guards live, auto-fire): JS was innocent (~1ms, grad 3.1/frame) — the
phone cost is GPU FILL-RATE: bloom's 3-pass full-canvas composite, the
WHOLE-SPRITE shadowBlur on the pilot (26px blur over a 100px+ sprite,
every frame) and paddle hull, the breathing pad glows, and the doubled
blit surface of a boss fight.

- **Adaptive resolution (the big phone lever)**: at ladder rung 2 the
  canvas backing store drops to 75% of native DPR (≈44% fewer pixels for
  every full-screen pass) — CSS size, coordinates, hitboxes, and layout
  untouched by construction. Debounced 1.5s (a canvas resize blanks one
  frame); never engages under the headless suite.
- **The ladder reacts in ~0.5s, not 2s**: `PERF.recent(30)` escalates,
  the 120-frame average de-escalates — hysteresis in the right direction,
  so a boss-entrance spike degrades before the drop is felt.
- **`fxGlow()`**: at rung ≥1 the big DECORATIVE blurs go flat — the
  pilot's whole-sprite glow, the paddle hull glow, the breathing
  full-charge and SURGE-ready pad rings. Information (ring, colour,
  label) all remains.
- **Baked the last every-frame rig gradients**: the element aura
  (per-colour sprite) and the jet flame (bucketed cached gradients).
- **The gate now runs a BOSS storm**: the exact reported scenario
  (region-1 finale, last stand, guards, auto-fire, pinned boss) timed
  every run, with MACHINE-PORTABLE budgets — grad ≤ 8 and blur ≤ 14 per
  frame at FULL, blur ≤ 6 lean (measured now: 2.1 / 4.9 / 3.6). Absolute
  ms stay advisory (machine-dependent); state-change budgets gate hard.
- Suite: the AFT-018 test grew the fast-escalation proof (a 0.5s spike →
  rung 2), `fxWantedScale`, `fxGlow` gating, and suite-never-rescales.

What to expect on the phone: AUTO now drops bloom + the big glows within
half a second of pressure and steps to 75% resolution if it persists; the
player can also pin EFFECTS QUALITY: REDUCED in settings for the lean
path always. If the finale still drops after this, the next levers are
rung-3 (atmosphere/scenery simplification) and a WebGL compositor —
both noted in the backlog's AFT-011/018 territory.

---

## 2026-07-22o — AFT-018: frame stability (the last P0)

Two halves, one contract: **frame rate is combat correctness.**

**The mechanical half** (delegated, audit-driven, merged after a green gate):
every per-entity per-frame allocation/GPU-state violation in the combat hot
path is gone — the per-brick top-face gradient (dozens per frame, the worst)
bakes into bucketed sprites; ball bodies/halos, typed-bolt glows and shape
gradients, charged slugs, laser bolts, and powerup gradients bake or cache;
floater shadowBlur hoists; the HUD backdrop caches per SAFE_T. All 13
per-frame full-array `filter()` rebuilds became one shared `compactInPlace`
(zero allocation when nothing died); ball trails reuse the evicted tail
object; `addFloater` counts instead of filtering. Storm p95: 2.8 → 1.8ms.

**The adaptive half**:
- **`PERF`** (setup.js): a 120-frame typed-array ring of update/render times,
  written by main.js — profiling itself never allocates. `DEV.perf()` reads
  it (avg/p95/level/load/counts).
- **`fxLoad()`** (update.js): ONE weighted visual load number (a blurred ring
  costs 8, a cached spark 1) replacing raw-count judgment.
- **`effectsLevel()`**: the ladder's brain. AUTO (the default) degrades when
  the moving frame average exceeds budget — rung 1 drops full-frame bloom,
  rung 2 thins decorative emission (×0.45) and lifetimes (×0.7) and caps
  rings. FULL never degrades; REDUCED always runs lean. **Never culled**:
  hostile projectiles, telegraphs, hit feedback, objective state, the
  vessel, boss health, touch controls. Reduce-flashes stays a separate
  accessibility choice (the criteria's explicit line).
- **EFFECTS QUALITY** is a 3-way cycle row in settings (AUTO/FULL/REDUCED) —
  which grew the panel a row and broke 375-tall viewports; the existing
  viewport-fit test caught it, compact metrics tightened.
- Suite test 'AFT-018' (85th): the hard guarantee — a 240-frame SEEDED sim
  hashed at FULL vs REDUCED is **bit-identical** (only Math.random cosmetics
  differ); hostile fire spawns identically under REDUCED (asserted in junkie —
  classic's no-fire is its own design); decorative emission measurably thins;
  the overrides pin the rungs. The storm benchmark records the regression
  ledger every gate run.

With this, **all P0 items from the second-pass backlog are implemented**:
005A, 001, 003, 004, 002, 017, 018, 005B, 006 (003 shipped earlier today).

---

## 2026-07-22n — Gate trim: same coverage, 31s (owner: "trim what's safely trimmable")

Measured where the 37s went before cutting anything. **Zero of the 84
invariants were cut** — headless, the whole suite costs ~8s and every test is
load-bearing (the five non-overlap levels total 0.5s; the bit-identity,
calm-classic, and boss-kit guards are the repo's spine). What WAS cut is dead
harness wall-clock:

- The two arbitrary 2.5s "settle" sleeps per boot smoke → 1s (async boot
  errors surface within the first frames; deep behavior is the suite's job).
- The scene runner now uses ONE Chrome page for both viewports (a
  device-metrics switch + resize() is all a viewport change is), and the
  artifact storm rides that same page afterwards — two page boots saved.
- Timeouts sized to reality: suite hang fails in 5 min, not 30; boots in 30s.

Full gate 37s → **31s**, `--fast` ~20s → ~15s. Assertions, scenes,
screenshots, and the storm ledger are byte-for-byte the same checks.

---

## 2026-07-22m — AFT-005B: mobile scenes, label assertions, the artifact storm

The full gate now drives the game through **14 named scenes** (home,
settings-save, arrival, objective, charge, surge-ready, boss-reveal,
boss-combat, draft, web, results, codex, ending, gameover) at **two phone
viewports** (390×844 portrait + 667×375 landscape, DPR 2 via CDP device
emulation), on the aetherfall skin with touch controls.

- **Fitted-label containment is a GATE assertion**: every scene frame renders
  with the AFT-001 zone log enabled; any fitted label whose measured bounds
  leave the viewport fails the gate with the scene, viewport, and label named.
  This is the "semantic assertions for every fitted label" criterion — the
  AFT-001 primitives made it checkable.
- **28 screenshots per run** land in `.gate-shots/` (gitignored) for human
  review — deterministic seeds, real flows (DEV.launch, round jumps, real
  wave-clear → results).
- **The artifact-storm benchmark** (feeds AFT-018): a seeded late-campaign
  junkie wave with a capped build, Surge active, and forced burst/ring load,
  timed over 120 update+render cycles at phone metrics. avg + p95 ms/frame
  and effect counts are recorded in `.gate-report.json` every run (the
  regression ledger); only a catastrophic collapse (avg > 50ms) fails, since
  absolute ms are machine-dependent. Current baseline: avg 1.4ms · p95 2.2ms.
- Gate wall time with everything: **37s**.

---

## 2026-07-22l — AFT-006: save safety (a 27-stage campaign can no longer vanish)

Safari's ITP can evict script storage after ~7 idle days — on exactly the
platform this game targets. Storage health is a first-class, surfaced fact
now, and the campaign has real backups.

- **`STORAGE_HEALTH`** (setup.js): a write probe detects blocked storage;
  `navigator.storage.persist()` is requested at boot and the grant recorded.
  Blocked storage announces **RUNNING UNSAVED** once, loudly — never a silent
  loss. The SAVE settings page states the truth: DURABLE / BROWSER-MANAGED
  (MAY EVICT — EXPORT A FILE) / BLOCKED.
- **One versioned bundle** (state.js): `exportBundle()` = app/v/skin/savedAt +
  a fixed key manifest (settings + music global; run/best/victory/medals/
  dex/dexs/daily/jcoach per-skin via `storeKey`). `validateBundle()` refuses
  foreign-skin bundles, unknown keys (an import can NEVER write an arbitrary
  key), checkpoints that fail `migrateCheckpoint`, and garbage — and builds
  the section-by-section PREVIEW (CHECKPOINT/CODEX/MEDALS/BEST, current →
  incoming) shown before any write.
- **Backups**: every region checkpoint refreshes a rolling
  `storeKey('autosave')` bundle; `applyBundle()` snapshots a
  `storeKey('preimport')` bundle before writing anything.
- **The SAVE page** (settings, third tab): EXPORT SAVE FILE (a dated .json
  download), IMPORT SAVE FILE (file picker → validated → previewed → CONFIRM
  writes + reloads), RESTORE AUTOSAVE, plus the storage-health line and the
  autosave timestamp.
- Suite test 'AFT-006' (84th): bundle round-trip, the preview summary, four
  refusal classes, checkpoint-driven autosave + restore, the pre-import
  backup, health surfaced — with every touched key snapshotted and restored
  so the suite can never eat a real save. (Bug found while testing: my test
  used a level-2 checkpoint; `migrateCheckpoint` rejects lvl<4 BY DESIGN —
  real checkpoints only exist from region boundaries. The test now mirrors
  reality.) Verified visually: the SAVE page at 667×375.

---

## 2026-07-22k — AFT-017: the oath becomes an evolution arc (deep pass)

The single `[0.42, 0.72, 1]` alpha grade is gone. **`OATH_CH`** (render.js)
gives every treatment channel its OWN per-form curve — tint 0.10/0.48/1,
rim 0.14/0.52/1, aura 0.08/0.45/1, fitting scale 0.25/0.60/1 (a 20–30%
reveal at Form I), fitting opacity 0.25/0.62/1, radiant-source blend
0/0.45/1, runes 1/3/6 — read via `oathCh(ch, form)`.

- **LIGHT's source art is earned, not granted**: Form I flies the BASE
  casting, Form II bakes the radiant materials in at 45%, only Form III uses
  the true radiant source. DARK deepens the base hull by form. Both washes
  are `source-atop` only (the 'lighter' trap stays dead).
- **Engraved oath runes**: tiny per-id-seeded diamond marks clipped to the
  hull by source-atop — one quiet mark at Form I, a constellation of six by
  Form III. Silhouette-level differentiation that isn't aura colour.
- **The combat rig halo follows the arc** (alpha/width scaled by the aura
  channel; LIGHT's cardinal glints arrive at Form II) and **reduced-effects
  stills the pulse but keeps the material progression** — exactly the
  criteria's split.
- **The ceremony resolves the oath**: on the evolution reveal beat, the sworn
  casting (new form's blend/runes/materials) FADES ONTO the freshly ascended
  hull over 0.8s with a rising aura — the affinity grows during the
  transformation instead of appearing before it.
- **`DEV.oathSheet()`** downloads the reference contact sheet: all 18
  families × 3 forms × LIGHT/DARK.
- Suite test 'AFT-017' (83rd): channel monotonicity + Form-I quietness caps,
  blend endpoints (0 → 1), pokemon pass-through identity, a PIXEL assertion
  that Form III departs ≥1.8× further from the neutral hull than Form I, and
  the ceremony resolve rendering clean. Verified visually: side-by-side arc
  screenshot (light + dark + neutral reference).

---

## 2026-07-22j — AFT-002: the boss reveal (a scene, not a combat layer)

Every boss round now opens on a REVEAL SCENE built from the full-resolution
art: combat freezes, the 512px portrait fills the safe area on a restrained
ring stage, and a dedicated panel below the art carries the name, round,
realm, phase count, and ONE counterplay cue — the art itself is never
obstructed (the exact Velmora complaint from the review). A skippable hold
(tap/click; never skippable into an attack), then the portrait FLIES into the
boss's combat rectangle, cross-fading to the live sprite as it lands.

- **Art**: `tools/build-aetherfall-reveals.py` exported 512px portraits for
  all **43 boss-class ids** (25 sentinels — realm 6 authors only 1 — + 9
  legendaries + 9 mythics) under both pipeline rules (chroma read off the
  frame; 79% subject framing). `AETHERFALL_ART_REVEAL` is the fifth override
  map; the pokemon skin reveals with its own sprite art; any load gap falls
  back to the live sprite. The dist ships them (43 reveal PNGs, RESIDUE
  none).
- **One contract, four kinds**: sentinels reveal as the TRIO (side-by-side
  portraits), legendary/mythic/secret as singles. Triggered from the shared
  paths — finale build (round 1), `gauntletWake` (legendary),
  `gauntletSummonMythic` (mythic + secret) — so natural transitions AND
  trial/dev jumps all reveal. Authored entrance fx still play after.
- **The AFT-004 queue is the surface**: the reveal's panel IS the boss card —
  the announce strip yields while a reveal runs, and on completion the
  boss-kind card is consumed (delivered). `G.enemyShotCD ≥ 1.2` + boss
  `abilityCD ≥ 1.6` arm on completion, so hostile simulation resumes only
  after docking, dodgeably.
- **HUD-lane dock**: after a single-boss reveal, the name (`NAME · phase/pc`,
  fitted) + a slim health bar dock top-right under the player HP — the
  floating over-sprite nameplate is suppressed for the docked boss
  (`G.revealDock`). Sentinels keep their tiny contained plates.
- **Reduced-effects**: shorter hold, dissolve-in-place instead of the sweep.
- **Suite**: reveals stay DORMANT under the headless suite (`window.__SUITE`)
  so 54 existing boss tests keep their timing; the dedicated 'AFT-002' test
  opts in and proves art coverage (43 ids), the freeze, skip→fly→dock, card
  consumption, the grace, reduced mode, and the dormancy guard itself.
  Verified visually at 667×375: hold scene + docked lane screenshots.

---

## 2026-07-22i — AFT-001: safe zones + fitted labels (phone copy stays contained)

Built from a full text-containment audit of every player-facing draw in the
play states (the audit's inventory is in the session record; the sharpest
finding: the wave title had ZERO width containment and geometrically collided
with the health bar at 667×375 and 390×844 — the user's reported bug).

- **`fitLabel(text, x, y, opts)`** is the one true containment primitive:
  shrink toward a readable floor (`min`), then **ELLIPSIZE** — never rely on
  fillText's maxWidth squish as the only strategy (it distorts glyphs). It
  clamps its own bounds on-screen (world-anchored labels slide inward instead
  of clipping) and returns measured bounds. **`uiZones()`** names the reserved
  bands (topHud / banner / field / ship / controls). **`?zones`** enables the
  dev overlay: zone rects + every fitted label's measured box, out-of-bounds
  flagged red.
- **Retrofits** (audit-ranked): the wave title now owns ONLY its free span —
  right of the score column, left of the health bar; phones use row 2 at y48,
  fully below the bar. The 40px boss-intro banner (the single worst site),
  both boss nameplates, the element/affinity row, and the objective banner all
  went through fitLabel. `drawObjectiveBanner`/`drawCombatNotice`/
  `drawBrickBehaviorLegend` were drawing OUTSIDE drawHUD's `translate(0,
  SAFE_T)` — glued to the physical top on notched phones — now SAFE_T-aware.
  **Floaters** (the highest-volume text site, 60+ call sites at world coords)
  measure once and clamp on-screen. The charge-tutor pill gained the viewport
  cap its sibling always had.
- **Secondary copy collapses before primary shrinks**: the objective banner
  drops its readout before shrinking its name; the modifier chip yields its
  row entirely to a live objective banner.
- **Short-viewport slots**: on 375-tall landscape the shooter announce
  strip's "low band" formula wrapped back into the top band (PADDLE_Y −
  SHIP_BAND − 78 ≈ 53) onto the objective pill and HUD rows — floored below
  the whole banner cluster now.
- **Touch pads speak short state words**: the face carries TAP / COOLING /
  READY / % / RESONANT! / RELEASE!; the clause (HOLD = CHARGE, Ns · LOCKED)
  lives on the sub-line — nothing squishes at any buttonScale. CLAUDE.md's
  FIRE-pad invariant updated to match.
- Verified by suite test 'AFT-001' (adversarial strings shrink→ellipsize,
  edge clamps, zone stack, live 667×375 frames) AND by screenshots at
  667×375 with maximum simultaneous copy (trial title + objective + strip +
  combo/element/build rows + touch pads) — every surface in its own slot.

---

## 2026-07-22h — AFT-004: the announce queue grows kinds + launches start clean

- **`setAnnounce` is a single-owner PRIORITY queue now.** Every card carries a
  `kind` — boss(5) > trial(4) > objective(3) > region(2) > info(1) — with
  stable FIFO within a kind, priority insert, and the lowest-priority tail
  dropped at the cap. **'boss' and 'trial' are SINGLETONS**: a new card of
  that kind replaces the old one wherever it lives (current or queued), so a
  round jump can never stack two reveals and a launch always carries exactly
  one trial notice. Untagged hero cards default to kind 'boss' (the reveal
  path); ~13 sites tagged explicitly (trial/daily/resume → trial; region
  intros + stage-2 cards → region; objective outcomes → objective; boss
  phase transitions → boss, so ENRAGED naturally supersedes a stale reveal).
- **`clearAnnouncements(keepKinds)`** is the launch-hygiene primitive:
  `jumpToGauntletRound` clears everything but the trial notice (plus stale
  telegraphs/enemy shots/column strikes) before the wake/summon queues the
  selected round's ONE reveal; the secret-summon path's raw clear now routes
  through it too.
- **Pause layering fix** (user-visible bug caught by screenshot): the TRIAL
  MODE card rendered through the pause overlay. `drawAnnounce` now yields
  while paused in play/serve; the card's timer is frozen anyway, so it
  resumes cleanly.
- New suite test 'AFT-004' (80th): queue semantics (priority, singletons,
  selective clear), direct trial launches to ALL 27 stages, rounds 1–2 on all
  nine finales asserting zero stale flavor/fire after a jump, the secret
  round, and every selectable phase landing mid-band. This queue is the
  surface AFT-002's reveal scene plugs into next.

---

## 2026-07-22g — AFT-005A: the headless release gate (npm test for real, GATE GREEN in 40s)

The 20-minute fronted-tab suite constraint is DEAD. `npm test` now runs the
complete release gate headless in ~40 seconds:

- **`tools/run-suite.js`** — zero dependencies: raw CDP over Node's built-in
  WebSocket (Node 21+) driving system Chrome `--headless=new` with background
  throttling disabled. The suite already drives its own sim clock (test.html
  swallows rAF), so headless runs it at raw CPU speed — the fronted tab was
  being timer-throttled ~100-800× harder than anyone realized (blaster L8
  flyer test: 105s fronted → 132ms headless; the 27-level density sweep:
  180s → 25ms; full 79-test suite: ~20 min → **15.2s**).
- One command, in order: `npm run check` → `npm run verify-assets` → the 79
  invariants → both-skin workshop boot smoke (zero uncaught errors, worlds
  assembled) → the **runtime vocabulary scan** (walks the aetherfall shared
  copy tables in the booted page for player-facing `\bMEGA\b` — a static grep
  can't do this because the engine tables legitimately carry MEGA and the
  lexicon rewrites them at boot; this is AFT-003's permanent enforcement) →
  `npm run build-dist` requiring `RESIDUE: none` → dist boot smoke + the same
  vocabulary scan on the standalone.
- Any uncaught page error or console.error fails the gate. `--fast` skips the
  dist steps; `--suite` runs the invariants alone. `.gate-report.json`
  (gitignored) records per-step timings.
- Consequence for the workflow: **every commit in this session and after
  ships against the full gate**, not just releases. The "keep the tab
  FRONTED" instruction in the docs is obsolete for verification (the fronted
  path still works for interactive debugging).

---

## 2026-07-22f — AFT-003: the SURGE lexicon (MEGA leaves the AETHERFALL screen)

The backlog's largest remaining presentation leak: the overdrive still read
MEGA / MEGA EVOLUTION everywhere in the AETHERFALL build. This is the
PLAYER-FACING half of AFT-003 (the ASPECT/type half shipped 07-21c).

- **`SKIN.lexicon` + `lex(s)` (data.js).** A skin can now reskin whole PHRASES
  of shared copy, one level up from `typeLabel`. The lexicon is an ORDERED
  `[regex, replacement]` list; `lex()` applies it in sequence. AETHERFALL's
  eight rules turn MEGA EVOLUTION → AETHER SURGE and bare MEGA → SURGE, and
  fix the verb ("HITS CHARGE MEGA" → "HITS BUILD SURGE") without disturbing
  the two traps below.
- **`applyLexicon(roots)`** walks the shared engine copy tables ONCE at boot
  (in the `if (SKIN === AF)` tail of aetherfall.js) — PATHS, STARTER_KIT,
  STACK_ITEMS, the four webs, CHEAT_ITEMS, MODES — rewriting only COPY keys
  (`name/desc/sdesc/summary/role/visual/ready/limit/label/tell`) and leaving
  engine identifiers (`key/icon/family`) untouched. Dynamic strings that
  aren't in a table (the SURGE button label, the pause-help list, the
  READY/ACTIVE meter text, the announce cards, the +15% floater, the touch
  pulse label) wrap `lex()` at their render/emit site — 8 call sites across
  render/update/input.
- **The two traps, both real, both why this is a phrase table not a blind
  replace:** (1) CHARGE is the HELD WEAPON SHOT, a different system — only a
  rule that ALSO matches MEGA may touch the word, so "A FULL CHARGE MAY
  CONSUME 50% BANKED MEGA" keeps its CHARGE and loses only its MEGA; (2) every
  rule is `\b`-anchored, so the OMEGA SERAPH (an aetherfall boss) and Meganium
  are never rewritten mid-word.
- **The tempo PATH was already named SURGE**, which made "EVERY SURGE RANK
  ADDS +10% SURGE DAMAGE" circular. It becomes **CRESCENDO** (building to a
  peak — what the path does; the one tempo word with no existing use, since
  CADENCE is weapon-rhythm copy and CATALYST/KINDLE/IGNITION are class
  abilities / a boss entrance). Its engine key stays `surge`.
- **Two pre-existing lexicon leaks fixed in passing** (both in `tierTags`/
  `tierSynergy`): a hardcoded `'TYPE'` tag → `typeWord()`, and "AMPLIFIES YOUR
  PARTNER TYPE" → `SKIN.strings.partnerWord + typeWord()`.
- **pokemon stays BIT-IDENTICAL.** No lexicon → `lex()` is identity and
  `applyLexicon` never runs, so every MEGA literal renders verbatim. New suite
  test **`skin S7`** proves the transform, the two traps, AND that
  `applyLexicon` (which mutates in place) leaves the shared tables pristine
  when run on a clone under the pokemon gate.
- **The dist inherits this at runtime** — it ships `data.js` verbatim and the
  AETHERFALL skin transforms at boot, so no player-facing MEGA string is ever
  displayed. The RESIDUE scanner intentionally does NOT flag MEGA: it's engine
  vocabulary the pokemon skin legitimately keeps, not a franchise term.

**Scope — deliberately NOT done: the internal `G.mega`/`megaT`/`tryMega`
rename.** The backlog sequences that as a separate "then" step, and CLAUDE.md's
release section rules that internal identifiers "ship unchanged by design …
never user-visible; renaming would fork the runtime." It's user-invisible, so
it delivers none of AFT-003's P0 value (which is entirely in the copy) at real
checkpoint-migration risk. Left for a dedicated round if ever wanted.

---

## 2026-07-22e — Documentation close-out (session boundary)

No gameplay change. The docs were carrying stale numbers from before the
standalone split, so a fresh session would have started from a wrong map.

- **`NEXT_SESSION_HANDOFF.md` rewritten.** It now headlines the two-repo
  reality (workshop `06b1714` / dist `ad9e906`, both live, suite 78/78) and
  points at **`AETHERFALL_IMPROVEMENT_BACKLOG.md` as the start-here doc** —
  that backlog was authored against today's code and supersedes unchecked
  `FULL_GAME_ROADMAP.md` items. Corrected: 14 → **16 modules** (the
  `pokeworld.js` split), 220 → **259 base + 259 radiant + 54 preview + 54
  radiant-preview** overrides, and the dead "Read these first" pointers to
  the deleted classic-deflector-core / classic-guns invariants.
- **Two backlog items are partly done — recorded so they aren't redone.**
  AFT-003's TYPE half shipped (ASPECT lexicon); what remains is the MEGA →
  AETHER SURGE vocabulary, measured at **56 player-facing `MEGA` strings
  still in the dist**. AFT-017's form-graded curve + neutral-until-sworn
  shipped; the backlog refines it further (quieter start, independently
  scaled fitting/aura/rim).
- **CLAUDE.md gained four invariants** earned by this session's bugs: no
  shared UI hardcodes a type word (`typeLabel`/`typeWord`/`relicDrops`); the
  oath is an evolution arc and the vessel screen stays neutral; tint with
  `source-atop`, never `'lighter'` (it paints transparent pixels, lighting
  the whole bounding box); and the art-pipeline rules — never assume the
  chroma colour, match the finals' 79% preview framing.
- **README** file map: the 16 script tags, a full `tools/` table (six tools,
  four of them new), the `art/` layout with the ask-before-pruning note on
  the 1 GB masters, and the `docs/` set including the backlog.

---

## 2026-07-22d — Two preview bugs: the magenta screen, and swearing too early

- **THE PRODUCTION RUN USES TWO CHROMA COLOURS.** My preview keyer assumed a
  green screen; twelve vessels (the WATER 13-15, GRASS 16-18, ICE 28-30 and
  BUG 43-45 lines) were shot against **MAGENTA** precisely because their art
  is green/cyan and a green key would eat it. Those twelve shipped with the
  full backdrop still behind them. `key_chroma` now DETECTS the backdrop from
  the frame edge (median of a 6px border) and distance-keys against it, with
  the despill following whichever channels the detected key is made of
  (green → G; magenta → R+B). Verified by contact sheet: all 54 clean, zero
  opaque corners. **Never assume the chroma colour — read it off the frame.**
  (The 128px finals were always correct; only my preview pass was wrong.)
- **The oath is sworn on the CHALLENGE screen, so it must not show on the
  VESSEL screen.** A returning player with a saved affinity saw their gold
  radiant casting + sun fitting while still picking a hull. `drawAffinityVessel`
  takes a `neutral` flag now (no fitting, no tint, no aura, and the BASE
  casting rather than the radiant swap); the vessel-select hero passes it.
  The roster tiles were already neutral. Step 2 is unchanged — pick LIGHT or
  DARK there and the hull answers immediately.

---

## 2026-07-22c — The oath deepens by arc + high-res vessel previews

Owner: the LIGHT/DARK tint should start subtle and grow as the vessel ascends;
and the chosen-ship preview looks fuzzy.

- **THE OATH DEEPENS.** `affinityVesselSprite` now grades its wash by the
  vessel's FORM (`vesselForm(id)` — resolved from the active roster's id
  triplets, falling back to `G.starterLvl`): ×0.42 at Form I, ×0.72 at II,
  ×1.0 at III, applied to the colour wash, the hull deepen/highlight AND the
  aura blur. Measured on the fairy line under DARK, violet lean climbs
  −28.3 → −9.3 → +3.3. Form I now reads as "faintly sworn" while a Form III
  hull is unmistakable — and the setup screens (which always preview Form I)
  are correspondingly restrained. The cache key includes the form.
- **HIGH-RES PREVIEWS.** The setup portraits draw a vessel at up to ~190px
  from a 128px gameplay sprite — visibly soft. `tools/build-aetherfall-previews.py`
  re-keys the 1254px chroma MASTERS (green screen: key + despill + crop) into
  320px RGBA previews for the 54 pilot forms, then runs the SHIPPED radiant
  transform (imported from build-aetherfall-radiant-variants.py with the same
  `aetherfall:<id>:radiant` stable key) so the LIGHT casting's palette matches
  its 128px counterpart exactly. **Framing is pinned to the finals' 79%
  subject ratio (pad = 13.4% of the subject side) — otherwise the hull visibly
  jumps size whenever the game swaps a preview for its fallback final.**
  108 files / 9.1 MB, published as `AETHERFALL_ART_PREVIEW(_RADIANT)` by
  build-art-overrides and copied by the dist tool. `drawAffinityVessel`
  requests the preview only for draws ≥96px, so gameplay keeps the small
  sprite; any missing preview silently falls back to the final.

---

## 2026-07-22b — RELICFORGE drops (the last obviously-borrowed symbol)

The weapon relics (21 PNGs: 17 attack shapes + homing missile, training drone,
and the two affinity fittings) were already wired by the parallel art round —
`SKIN.weaponArt` + `aetherRelicImage`/`aetherRelicForKind`/`drawAetherRelic`,
with the dist tool copying `weapons/final`. Verified live: **all 17 shapes and
all 4 aux images load, and all 34 enemy/boss shot kinds resolve to a relic.**

What was still borrowed was the DROPS — chief among them a literal red-and-white
Poké Ball, hand-drawn in `drawPowerups` and bypassing the `drawGlyph` skin
choke point entirely. On skins with the new `relicDrops` flag (aetherfall):

- **Relic plate** replaces the glossy capsule: an antique-brass octagon over
  weathered steel, the power's rune engraved in ITS OWN colour (colour still
  carries the gameplay read — only the material language changed), a top-left
  key-light arc per the style lock, and four brass rivets. Flat fills/strokes
  only — it allocates FEWER per-frame gradients than the capsule it replaced.
- **Binding sigil** replaces the Poké Ball: a brass hex ring with binding runes
  and a crystal eye that turns gold for a radiant quarry.
- **Mending phial** replaces the clinical medical capsule: a brass-collared
  glass phial of rose aether that fills as it pulses.
- **Attunement collar**: the element orb gains brass arcs.

The pokemon skin has no `relicDrops` flag, so every original branch still runs
verbatim (bit-identity preserved).

---

## 2026-07-22 — The VESSEL SHOWCASE: setup uses its space, wears its path

Owner (phone screenshot of the challenge screen): a big dead band above the
launch button, the ship too small to judge, "call it something else, not a
partner on this screen", and the LIGHT/DARK pick didn't recolour the preview.

- **Both setup steps absorb their own slack (config.js).** The layouts capped
  their chips/tiles and dumped the remainder into empty space (~250px on the
  challenge step, ~140px on the vessel step). Now space is budgeted bottom-up:
  reserve what the affinity cards, labels and chips/shelves actually want,
  then hand the leftover to the HERO CARD (clamped 84→230 / 102→208). On a
  403×790 phone the challenge summary went 84px → 222px with an 18px gap above
  LAUNCH (was ~250px), and the vessel hero 102 → 208 with a 24px shelf gap.
- **The portrait is the hero.** Cards ≥130px switch to SHOWCASE: a ~150px
  vessel over an aspect-coloured stage glow, with name / ability · ASPECT ·
  DISCIPLINE / effect / form-line on a fixed line rhythm (percentage rows
  drift into lonely lines on a tall card). CHANGE drops to the card's
  bottom-right so the text keeps full width. Narrow screens cap the portrait
  at 38% of card width so the text column survives.
- **The vessel wears its sworn path.** `affinityVesselSprite()` BAKES the
  affinity into the sprite (source-atop wash + hull deepen/highlight, cached
  per id+affinity) instead of relying on `ctx.filter`, which some mobile
  browsers ignore — LIGHT averages warm gold, DARK violet, measurably
  different pixels. An affinity-coloured aura rides both. **Trap for the
  future: never use the 'lighter' composite for the highlight — additive
  paints TRANSPARENT pixels too and the sprite's bounding box shows up as a
  lit square (caught in review).** Applied to the challenge summary AND the
  vessel-select hero.
- **"PARTNER" is skin voice now.** Every setup/HUD/pause surface routes
  through `SKIN.strings.partnerWord` — aetherfall reads VESSEL (1 · VESSEL,
  CHOOSE YOUR VESSEL, CHANGE VESSEL, ‹ VESSELS, PICK A VESSEL, NO VESSEL);
  pokemon still reads PARTNER verbatim.

---

## 2026-07-21d — Text leaves the flock zone + FIRST ENCOUNTER splashes

Owner: entrance-time text boxes land on top of the characters; and new
creatures deserve a big named intro to make each level feel epic.

- **The LOW BAND owns transient text in the shooter modes.** The announce
  strip (top, under-HUD) and the combat notice (y≈70) were exactly where
  squads enter and bosses live — the Marshadow report showed the channel
  notice + enrage strip stacked on the boss. Both now anchor between the
  formation floor and the ship's lane (strip at shipTop−78, notice at
  shipTop−42; blaster keys off PADDLE_Y). Classic keeps its under-HUD strip
  (its wall starts lower). Boss nameplates/health stay anchored to the boss.
- **FIRST ENCOUNTER splash — SHIPPED, THEN ROLLED BACK SAME DAY.** A big
  named portrait of a never-recorded species headlined each wave. The owner
  played it and cut it: "it's distracting and happens mid-level." Fully
  reverted (`G.speciesIntro`, its buildLevel pick, update clock,
  drawSpeciesIntro, and the strip/shoot-hint yield guards are all gone).
  **The lesson for future rounds: mid-level celebration interrupts the
  shooter's flow — the CODEX GALLERY is where the art gets appreciated, on
  the player's terms.** Any future "show off the art" idea belongs in a
  between-waves surface (results screen, region intro) or the codex, not
  over live combat.

---

## 2026-07-21c — The ASPECT lexicon + the CODEX GALLERY

Owner: AETHERFALL still spoke in pokemon type words; and the art is too
small in combat to appreciate — "create a library, or something else."

- **The ASPECT lexicon.** The 18 engine type KEYS are untouched (storage-
  stable); what the player READS is now skin voice via `typeLabel(t)` +
  `typeWord()` (data.js). Aetherfall names every type for its class fantasy
  (SKIN.typeNames): EMBER/TIDE/GROVE/STORM/FROST/MIGHT/TOXIN/TERRA/GALE/
  PSI/SWARM/STONE/GRAVE/WYRM/SHADOW/FORGE/FEY/OMNI, the word TYPE becomes
  ASPECT, and element pickups are ATTUNEMENTS (orbWord). Swept surfaces:
  HUD element line, orb pickup announce + matchup list (both sites),
  element-worn-off floater, life-loss cause, class-select hero card.
  Pokemon skin: no tables → raw uppercased keys = bit-identical.
- **The CODEX GALLERY.** Tap any recorded entry in the codex for a
  full-size portrait: the art at up to 384px with an aspect-colored glow,
  name + ASPECT + realm + form (I/II/III), a gold **RADIANT FORM toggle**
  (gated on having recorded the radiant — the discovery stays a reward),
  and ‹ › browsing across everything recorded. Render writes
  dexCellRects/dexDetailRects, input hit-tests the same geometry; ESC/
  outside-tap closes (desktop's click-anywhere-exits now excludes cells).
- **Class-select hero pops**: the vessel sprite grew to ~132px (may
  overhang the card frame — intentional) and the identity line reads
  ability · ASPECT · DISCIPLINE (e.g. KINDLE · EMBER ASPECT · MAGIC).

---

## 2026-07-21b — STARFIGHTER edge-lock fix + MEGA stays worth pressing

Owner (from a live phone session on the Alola gauntlet): (1) "when this
animation gets too large on the screen it prevents me from being able to
move my character all the way to the left or right"; (2) "the mega button
becomes useless later in the game."

Both trace to one root plus one curve:

- **The paddleW() inflation bug.** The movement clamp (update.js) used
  `paddleW()/2` in EVERY mode, and the MEGA READY halo/ring-ping (render.js
  drawPaddle) sized itself from the same stat. Tailwind (flying partner) ×
  the WIDE pickup push paddleW past 400px in STARFIGHTER — walling off
  ~170px per screen edge AND drawing the halo as a screen-wide gold ellipse
  over the pilot (the "animation" in the report). Fix: the junkie clamp is
  the SHIP's half width (26px — same constant the beam-lane clip uses), and
  the READY cue caps at 84px in junkie. Verified: with paddleW 409 the pilot
  now reaches x∈[34, W−34] (was [212, W−212]); classic/blaster clamps
  untouched (their paddle width is honest geometry).
- **MEGA = scaled OVERDRIVE.** The flat ×1.25 bolt bonus was drowned by
  late-region enemy HP (~×2.6 by the finale). Mega now scales on two axes
  (megaBoltMul/megaBallDmg, state.js): +12% bolt / +9% ball damage per
  region (capped at region 9 so TIME SPIRAL can't run away) and **+10% per
  SURGE rank** — the path literally empowers the button (surge summary +
  tempo synergy line say so). During the window, basics also PIERCE one
  extra target, fire 20% faster, and build half heat (a timed burst on an
  earned meter — the heat-fairness band is measured on sustained non-Mega
  fire and is untouched). Region-7 numbers: ×2.36 baseline, ×2.97 with
  capstone + full SURGE; classic overdrive ball 3→up to ~9 with the same
  investment. Support lasers inherit the multiplier via the shared L.mega
  path.
- build-dist now preserves dist-aetherfall/.git across rebuilds (the output
  directory doubles as the public repo checkout).

---

## 2026-07-21 — AETHERFALL becomes a standalone game (the release-identity move)

Owner: "Create the new version of the game absent any pokemon, fully to the
magitech and light/dark idea." Decisions (owner-picked): new repo + Pages
site · FULL strip · brand = AETHERFALL · affinity front-and-center.

- **Radiant art complete.** The pipeline landed radiant variants for all 259
  ids; `build-art-overrides` now emits TWO maps (base + radiant — a radiant
  file can never shadow the base), and shiny bakes load the real prismatic
  art (hue-rotate stays only as fallback). 259+259 live.
- **Leak audit.** Everything pokemon-visible in the aetherfall runtime is now
  skin-routed: PATHS bond labels (KEEPER'S PACT / AETHER REVIVE patch in the
  active-skin hook + the revive floater reads the live tier name), the
  hardcoded MEW VMAX labels (boss bar, trial round row, wave label),
  KANTO/MEW fallback strings (riftName/homeRegion/missWarn on SKIN.secret),
  the Mega bang (SKIN.strings.megaBang — AETHER SURGE! on aetherfall; the
  sub-copy is mode-honest now, calm classic has no lasers), and **LUMINE
  VMAX → LUMINE ASCENDANT** (VMAX is Pokémon TCG language).
- **data.js split** (agent-executed, deep-equality verified): engine-only
  data.js (1347 lines) + new js/pokeworld.js (the entire pokemon world:
  STARTER_MON, GENS, NAMES, HABITAT_PACKS, boss kits, flavor, the
  assembleSkins call). STARTER_KIT (engine) now carries the shared balance
  numbers; pokemon AND aetherfall rosters both build from it.
  MOTION_PROFILES moved to pokeworld too (dex-id table). Script lists
  updated (index/test/gallery.html); tools retargeted.
- **Skin registry is single-skin capable**: defaultSkinId() = first
  registered skin, assembleSkins tolerates an absent pokemon entry, the
  edition pill renders only when ≥2 skins are installed, and the wordmark is
  SKIN.brand — AETHERFALL titles as AETHERFALL, pokemon keeps WAVEBREAKER.
- **Affinity front-and-center** (affinity skins): the LIGHT ☀ / DARK ☾ pick
  is now two tall ceremonial cards that pulse until chosen; the launch
  button gates on it (CHOOSE ☀ LIGHT OR ☾ DARK); committing flashes the
  card (no return to neutral). In combat: affinity halo on the pilot
  (radiant glints on light), affinity ring on the charge orb, an
  affinity-colored shock on Mega activation, and a permanent ☀/☾ chip
  beside the HUD element readout.
- **The distribution builder** (`npm run build-dist` →
  tools/build-aetherfall-dist.js → dist-aetherfall/, gitignored): all 16 js
  modules with pokeworld.js replaced by an engine-defaults stub and the
  pokemon registry entry stripped ([POKEMON-SKIN-START/END] markers);
  index.html retitled; fonts only (NO assets/sprites); the 518 final PNGs;
  serve.js + README + .nojekyll. Pokemon-termed comment lines dropped
  (full-line + safe trailing), music region labels and MODE defaults mapped
  to realm wording, fallback literals swapped, the Mew konami egg stripped
  ([POKEMON-EGG] markers). Gate inside the tool: node --check on every
  module + a franchise-term residue report — **RESIDUE: none**. Internal
  identifiers (br.poke, pkbrk-* keys, mewVmax flag) ship unchanged by
  design — engine vocabulary, never user-visible.

---

## 2026-07-20 — Rift shards are EARNED + the VMAX bounty is one choose-2 draft

Owner: shards were too easy in region 1 ("perhaps you have to shoot down
enemies that are only temporarily on the screen, and if you miss them, you
miss the shard — this way getting to Mew VMAX feels special"), and the double
upgrade after Mew VMAX read as 2 separated events instead of one event where
you choose 2.

- **RIFT COURIERS (shooter modes).** `spawnRiftShard` no longer drops a homing
  pickup there: it spawns a swift, shiny bare crosser (`SKIN.secret.courier` —
  Abra on pokemon, the bonus-flight species on aetherfall) that crosses the
  cleared field ONCE (~4.2s, `vx = max(210, W·0.26)`, 2 HP). Shot down → the
  shard drops with the legacy generous homing (the shoot-down was the test);
  reaches the far edge → the rift closes (miss handling in the crosser fly-by
  block; drop handling in damageBrick's kill path). Couriers inherit every
  crosser exemption (no formation/solver/overlap/clear participation). The
  spawn announce uses the strip, never a hero card — the player must SEE the
  courier to track it.
- **BREAKER shards (calm classic — no gun, crossers forbidden):** the shard
  itself falls FAST (vy 205) on a swaying, NON-homing line at a random column
  (`pu.swift`) — one pass, paddle-catch it or lose it.
- **VMAX bounty = ONE draft, CHOOSE TWO.** `G.secret.bonusDrafts` +
  `chainBonusDraft` (a second chained hand) are replaced by `G.bonusPicks = 2`
  + `holdBonusPick` (input.js): after the first install the SAME hand stays
  open minus the picked card (survivors re-validated against slot caps /
  eligibility; hand emptied → one fresh deal, still the same event). The draft
  header names the state (RIFT BOUNTY — CHOOSE TWO / ONE MORE PICK, rift
  violet). `G.bonusPicks` lives on G (reset in resetRun), never checkpointed.
- Also fixed in passing: the classic pause-help still said "EARN A BLASTER
  FROM DROPS & DRAFTS" (stale after the calm rework) → ball-only copy.
- **Real state-hygiene bug exposed by the new courier test:** `resetRun` never
  cleared `G.dramaticT`/`G.freeze`, so a fresh run started right after a
  dramatic kill began at ×0.3 slow-mo for ~0.9s (in the suite this leaked from
  the courier shoot-down into the M0 ledger test — a planted charged laser
  moved 4.5px instead of 15px, missed the y<40 cull, and 'wasted charge' went
  undetected). resetRun now zeroes both.
- **Verified** by console sim: courier spawn/flight/shoot-down/catch, courier
  escape closes the rift, classic swift-fall miss (~3.7s), bounty first pick
  holds the same hand (state 'upgrade', remaining ⊂ original), second pick
  resumes play; screenshots of the courier mid-flight + the CHOOSE TWO header.
- **Suite:** 'Kanto Rift Key' test extended (classic one-pass assertions +
  courier shoot-down/escape sections); the two-drafts test rewritten as
  'Mew VMAX bounty: ONE draft event, choose two from the same hand'.

---

## 2026-07-20 — BREAKER goes calm: no enemy fire, no paddle gun

Owner request: "On the normal brick breaker game, take away enemy fire and
the other things related to it (upgrades, weapon on the paddle, etc). It
makes the game too tough. I want it to be a fun, challenging, calm game
without enemy fire coming at you." Scoped to **classic only** (BLASTER /
STARFIGHTER are shooters — untouched). Owner chose **reskin to ball power**
so no draft pick is dead.

Classic already had no flyers/divers, so classic fire came from only two
places: static bricks shooting down, and bosses. Both removed:

- **No enemy fire in classic.** The enemy-fire director skips boss abilities,
  boss volleys, and wave fire in classic; `spawnEnemyShot` is a hard no-op
  there (also neutralizes the phase-transition shockwave, which routes through
  it); beam columns are cleared; the diver shot is guarded. The only loss
  condition is now dropping the ball. Anchor-style bosses (Mewtwo) get a calm
  phase-1 drift since their abilities are off; they still phase + summon guard
  bricks. (update.js)
- **No paddle gun.** `blasterArmed()` returns false in classic, always — no
  LASER auto-fire, no Mega guns, no offense-tier-3 unlock, no charge. Gated the
  auto-laser block, added a `blasterArmed()` guard to `fireCharge` (airtight),
  and hid the paddle's weapon barrels in classic. (state.js / update.js /
  input.js / render.js)
- **Offense reskin (ball power, no dead picks).** VOLLEY: TWIN ORB (`twin`)
  serves a 2nd ball on launch, WIDE ARRAY (`hyper`) widens the paddle +15%.
  IMPACT: POWER CORE (`pulse`) / SHATTER CORE (`impactX`) each add +30% ball
  damage. Mega is now a pure ball overdrive (the ball already pierces + 3–4.2×
  under `megaT`). A LASER pickup remaps to MULTIBALL (`modePower`). New
  classic-facing `cname`/`desc`/`crole`/`csummary` + a `pathSummary` helper;
  shooter modes keep the SAME tiers as real guns via each tier's `sdesc`
  (unchanged). (data.js / input.js / update.js / render.js)
- **Verified** by console sim (both skins: armed=false, 0 shots/lasers/charge/
  columns under all arming sources; reskin: twin→2 balls, hyper 130→149.5px,
  pulse ×1.3, nova ×1.6, laser→multi) + a clean showcase screenshot.
- **Suite:** replaced the now-obsolete 'classic deflector core' and 'classic
  guns' tests with 'classic calm' + 'classic offense reskin'; updated
  'brick-only classic' + mode-smoke. Docs (CLAUDE.md / README) updated.

---

## 2026-07-20 — Continuity pass + a caught regression (78/78 green)

Housekeeping to make the folder self-contained, plus a real bug the
suite gate caught:

- **Docs made current.** Rewrote `NEXT_SESSION_HANDOFF.md` from scratch
  (status, the art-override workflow, deploy loop, gotchas). Archived 10
  implemented plan/handoff docs to `docs/archive/` (+ an index README) —
  root is now just `CLAUDE.md` + `README.md`. Updated CLAUDE.md's title
  invariant to THE THREE DOORS; roadmap M10 SHIPPED note + fixed stale
  checkpoint-v3 / "regions 3-9 default" facts + repointed moved refs.
- **Art:** swept 71 more production finals → **130 overrides live**
  (all vessels + realms 1-5 creatures).
- **Regression caught + fixed.** The full suite (triggered to close the
  open gate) surfaced a crash: the adversarial-review `attackElement()`
  → null fix (correct: a NO-PARTNER pilot is typeless/neutral) broke
  `drawHUD` (render.js:3900), which called `.toUpperCase()` on the
  element assuming junkie always has one — crashing every frame of a
  NO-PARTNER Starfighter run. Fixed: the element readout renders null as
  'NEUTRAL'. Every other `attackElement()` consumer was already
  null-safe. **This is the value of the gate — the review fixes had NOT
  yet cleared a full suite run, and this only manifested in the HUD
  render path no finder dimension covered.** Re-run: 78/78 PASSED at
  `45d7693`.

## 2026-07-20 — The voice & pacing pass (M3/M9 slice)

Two authored layers that previously covered only the opening regions
now cover the whole campaign:

- **Flight-log flavor, all 27 stages × both skins** (`STAGE_FLAVOR` /
  aetherfall `stageFlavor`). One narrative line after every clear, in
  each world's own voice — the pilot's FLIGHT LOG across nine regions
  (migration weather, Coronet cold, rush-hour Unova, stadium Galar,
  paradox Paldea), and the EXPEDITION LOG across nine realms (vow
  gales, the drowned world, the sibyls' boilers, the night board of
  the glass spire, the crucible's ticketed war). Stage-2 lines hook
  the next region; day numbers run 1–27; objective stages reference
  their objective (migration/escort/defend).
- **All nine region grammars authored** (`REGION_GRAMMAR` — was Kanto
  + Johto + a default). Each region paces differently using ONLY the
  tested beat actions: Hoenn gusts in squalls and leaves the migration
  alone; Sinnoh's escort owns its arrival (empty grammar there — the
  traveler IS the story) with avalanche-front raids in the challenge;
  Unova runs rush-hour surge→raid→finalPush; Kalos gifts a bonus
  flock and lets DEFEND carry the challenge; Alola gives a genuine
  mid-wave breather before its trial; Galar rolls stadium pressure in
  waves to a championship finish; Paldea opens aggressive and runs
  the journey in miniature. Live-sim verified: every authored beat
  fires in order on Unova/Alola/Galar/Paldea seeds, zero errors;
  objective stages (2:1, 3:0, 5:1) keep their proven shapes.

## 2026-07-20 — Title overhaul: THE THREE DOORS + the calm roster

User brief: the home screen was overwhelming and the 18-partner grid
doubly so — "simple, clean, visually beautiful, obvious options."

- **Home = three doors.** The selected-hero + copy column + start button
  + mode rail + progression bands collapse into THREE equal game cards
  (columns on wide screens, stacked diorama-beside-text rows on
  phones). Each card: its live diorama (the game explains itself by
  looking like itself), the name, ONE recipe line, ONE play affordance.
  Tapping a card selects that game AND opens partner selection — one
  tap, one decision, Back to change. The daily chip rides the Breaker
  card's diorama corner (it IS a Breaker run); CONTINUE is a slim band
  under the header only when a checkpoint exists; journey/research is
  one quiet footer line (desktop only). `menuLayout` keeps its API
  (quick aliases the selected card; preview/hero alias the card band).
- **Partner screen = one hero, three shelves.** All reading moved into
  a single DETAIL HERO card (sprite, name, ability + type, effect line,
  evolution chain); the 18 partners are small identity tiles (sprite +
  name only) on three labeled shelves — `SKIN.rosterGroups` names them
  (THE CLASSICS / WILD & FIERCE / MYSTICS & TITANS on pokemon; the
  MAGIC/TECH/MAGITECH disciplines with their colors on AETHERFALL).
  Shelf block centers in its room; tiles cap at thumb-friendly sizes;
  NO PARTNER stays a quiet ghost chip. `setupLayout` keeps its API
  (info aliases the hero; new shelf(g)/tile fields).
- The setup-walk test moved to the new contract (tap a card → that
  game's partner screen); the viewport-fit sweep passes at all six
  sizes incl. 310×670 and 667×375. Suite 78/78.

## 2026-07-20 — BREAKER guns: support arm, Starfighter grammar + the
## production-art override layer

**Guns (user report: "incredibly overpowered").** Root cause: Mega and
LASER auto support-fire spawned untyped generic bolts at 0.3–0.6s with
up to 4 barrels, and during Mega EVERY bolt was `explosive` — each one a
~100px fireball hitting everything in radius, free of heat. Effective
Mega auto DPS ≈ 17; LASER t3 ≈ 13. The ball could never compete.
- Support fire is now the PARTNER's typed volley: bolts carry
  `pilotInfo().shape` + `attackElement()` + partner tier in classic too —
  the Starfighter look/feel/type-chart complexity, one grammar across
  modes (PRISM mastery now matters to classic gunplay).
- Numbers: auto cadence 0.8/0.6/0.45s (was 0.6/0.42/0.3), bolts ×0.7;
  `explosive` comes ONLY from FIREBALL — Mega keeps its ×1.25/1.4 bolt
  bonus + HYPERNOVA cadence, never a free fireball carpet. Mega auto
  ≈ 2.2 DPS, LASER t3 ≈ 6.2 — the guns support, the ball clears.
- The CHARGE ARC now runs in classic while armed (hold right-click/
  Shift/FIRE-pad): resonance window, overcharge cost, shell-cracking —
  and never accumulates unarmed (ball-first preserved).
- Suite 77 → 78: 'classic guns: partner-typed support fire, no Mega
  fireball carpet' (typed bolts, 0.7 power, lazy cadence, FIREBALL owns
  AoE, charge armed-only).

**Production-art override layer.** The user's generation pipeline
(art/aetherfall-production/ — style bible, 518-asset manifest, chroma-
key workflow) now plugs straight into the game: `npm run art-overrides`
scans `sprites/final/af-<id>-*.png` → `js/aetherfall-overrides.
generated.js`; `aetherart.js` blits each override ONTO its cached
canvas on load (same object identity — every reference upgrades in
place, procedural bake covers the gap and every unmapped id). Radiant
variants hue-rotate the PNG + keep sparkles/aura. gallery.html reports
coverage ("N overridden by production art"). Local same-origin files
only — the no-remote-fetch rule stands. First 5 finals (Pyromancer,
Thistling line, Velmora) live in-game.

## 2026-07-20 — BREAKER balance: the deflector core (width was a trap)

User report: classic's enemy fire sometimes reads impossible to dodge,
and widening the paddle — sold as a pure upgrade — made it worse.

**Diagnosis (instrumented dodge-bot, 90s seeded runs, Normal):** wave
fire tops out at 3 simultaneous shots (the telegraph cap works), so the
pain wasn't volume — it was the HURTBOX. Classic used the full live
paddle width as the shot target: base 130px × wide tier 1.18 × WIDE
power ×2.05 × Tailwind ×1.3 ≈ 346–409px visual → a 322–432px kill zone
vs shots at ~350–450px/s. An elite 3-fan's prongs land closer together
than that, so every prong clipped — mathematically unavoidable. Bot lost
4 lives in 90s at region 8. Column beams used `paddleW()/2` too, so a
wide paddle could make warned lanes inescapable.

**Fix — the deflector core** (`classicCoreHalf()`, update.js):
- Enemy shots + column beams damage only a FIXED core: 0.42 × BASE
  width (≈55px half). Width mods never touch it — the junkie "upgrades
  never widen the hurtbox" invariant, translated to the paddle.
- The visual wings beyond the core DEFLECT shots free (consumed, spark
  + throttled 'DEFLECTED' floater, no life, no i-frames) — every width
  upgrade is now purely good: more ball reach AND more armor. Aimed
  elite/boss fire still targets your center, so movement stays the
  counterplay.
- Once per run, the first wing save announces the rule; the paddle
  renders the warm vulnerable core + pale wing sheen from level 2 on
  (pure fills, no per-frame gradient/shadow work).
- Safety ceiling: classic wave fire stops scheduling telegraphs past 8
  live non-boss shots (measured max was 3 on Normal — this bounds
  Ace/One-Life × ambush × late-region stacking).
- Blaster beam collision fixed to its base width (WIDE CATCH no longer
  inflates beam hits); junkie untouched.

**After (same seeds, same bot):** R8 4 → 1 lives lost; R2 2 → 1 and the
wave now clears; core pinned at 55px under a 346px paddle. Suite 76 →
77 ('classic deflector core: width is armor, never a bigger target' —
fixed core under stacked width, wing shots + beams deflect free, core
costs exactly 1, the 8-shot ceiling holds).

## 2026-07-20 — AETHERFALL art v2: every design bespoke

Full rewrite of `js/aetherart.js` (~3.9k lines): the ten generic
archetypes are gone; **all 99 designs are authored painters** — 54
creature lines, 18 pilot vessels, 9 sentinels, 9 legendaries, 9 mythics
(259 baked ids incl. forms). Every unit now looks like what it IS:
thorn-bud sprites, living bells, paper-lantern wraiths, bonsai spirits,
anglerfiends, iceberg whales, gear golems, furnace stoves, neon
wireframe hounds, noir trenchcoat phantoms, living billboards,
shattered-pane phantoms, hand-mirror seers, sacred-geometry ley nodes,
satellite-dish palms, electric mantas, double-exposure echo wraiths,
walking castle golems, living swords, photograph ghosts, hourglass
spirits, rising suns. Vessels carry the class fantasy (bone-ribbed
necromancer skiff with scythe prow; tesla-mast stormbinder; drone-hive
swarm carrier; patched drifter with lantern pole). Legendaries are
set-pieces: the armillary Clockwork Regent, pylon-titan Voltrex with a
living arc crown, half-gold/half-chrome Aurelion Prime, stained-glass
Lucerna, crown-strung Marionne.

- **Finish pipeline** (`finishSprite`): every bake gets a cel SHADE
  (alpha-clipped underside gradient), a RIM LIGHT (offset-silhouette
  subtraction, top-left), and an 8-direction STICKER OUTLINE stamped
  from the alpha silhouette — one look unifies all 259 sprites and
  keeps them readable at 36 px combat size.
- **Part library**: blobPath/mirror/teardrop/lens/crescent/flame/
  crystal/gearRing/halo/orbitals/wing×4 (feather/blade/membrane/
  energy)/thruster/plate/eyes×3/visor/skull/runes/lantern/crowns/
  motes/mist/tailSpline. Painters stay 25–45 lines each.
- Forms escalate inside each painter (sprout → circlet → gold crown,
  plus per-design growth); sentinels share a realm painter with
  per-member emblems (`drawGlyph(type)`); bosses ride style-true
  silhouettes (anchor oracle, infinity gale-bird, serpent leviathan,
  bastion clock, flank pylon, swoop carrion angel, phase crescent,
  perimeter blade-fan, charge split-fusion).
- Same contract as v1: deterministic seeded rand, bake-once cache,
  `.complete/.naturalWidth`, zero network, `AF.spriteClassify` kept
  for the suite's asset audit. Console audit: 259/259 ids bake ≥2%
  opaque pixels, radiant variants distinct, zero page errors.

## 2026-07-19 — AETHERFALL rounds S1–S7: the original skin ships

The complete Milestone-10 release-identity build, in one arc. Designs:
`ORIGINAL_SKIN_PLAN.md` (approved) + `S1_SKIN_SPINE_DESIGN.md` (audit).

- **S1 · spine + storage.** `js/skin.js` between config and audio:
  `SKINS` registry, `?skin=` → `SETTINGS.skin` → pokemon resolution,
  `storeKey()` (pokemon keeps LEGACY bare keys — zero migration; other
  skins get `pkbrk-<skin>-*`), `STARTER_KEYS` + runtime `skinStarters()`
  (the config.js STARTERS literal is DEAD), `assembleSkins()` attach-by-
  reference + stub default-fill. Checkpoint **v4** (`skin` + `affinity`
  fields; v1–v3 accepted forever; cross-skin checkpoints treated as
  absent). ~120 consumers migrated to `SKIN.*`; easter eggs (pika chirp,
  MISSINGNO., Ditto, Magikarp, Konami Mew) gated `SKIN.id === 'pokemon'`
  with rand streams kept aligned; Dialga's ×0.85 became data
  (`BOSS_ABILITIES[483].p2FireMul`); `eff === -1` untouched.
- **S2 · classes + strings.** 18 classes over the 18 type keys in three
  disciplines (MAGIC awakens / TECH upgrades / MAGITECH synthesizes),
  engine mods shared verbatim; `SKIN.strings` (dex → CODEX ⬢, shiny →
  RADIANT, catch/research/coach/ending copy), `skinEvolveVerb()`,
  discipline `treeLexicon` voicing the six path names via
  `skinPathName()`, mode-card copy patch, drawGlyph 'sigil' + pokeball
  choke-point redirect.
- **S3 · world.** Nine realms (GREENSPELL MARCHES → SUNDERED CRADLE)
  with palettes, 54 unit lines × 3 forms (realm-based id space r*100+n),
  habitat packs, region intros, stage flavor, acts (THE OLD MAGIC / THE
  ASCENDANCY / THE CONVERGENCE), research rewards, cheat labels, junkie
  items, objective species remaps (courier 401 / beacon 616).
- **S4 · bosses.** All 9 legendaries + 9 mythics + 27 sentinels clone
  their same-slot pokemon kit rows bit-for-bit (style, channels,
  params, projectile kinds, entrance styles) under new ids/names —
  VELMORA (Mewtwo kit) through AURELION PRIME (Koraidon kit); move-name
  strings all original (MIND SPIKE, GALEBREAK, DECREE OF HOURS…). The
  rift secret is skin data (`SKIN.secret` — LUMINE VMAX on aetherfall).
- **S5 · procedural art.** `js/aetherart.js`: deterministic seeded
  parts renderer — 10 body archetypes (wisp/critter/beast/avian/serpent/
  golem/drone/knight/fish/moth) + a bespoke pilot VESSEL archetype, act
  design language (organic → angular+thrusters → chrome+glowing inlays),
  form escalation (circlet → crown), legendary flourishes keyed by boss
  STYLE (third eye / great wings / gear halo / storm pods / crescent /
  six blades / dash fins), radiant hue-shift variants. Baked once,
  cached, `.complete/.naturalWidth` contract — zero call-site changes,
  zero network. getSprite dispatches through `SKIN.spriteMaker`.
- **S6 · affinity.** LIGHT/DARK pick on the difficulty screen (skins
  with `SKIN.affinities`; tap-again clears), 3+3 affinity satellites on
  the STACK_ITEMS machinery (dawn/halo/grace · fang/tithe/hex) swapped
  via `activeSatellites()` — slot rules and web caps untouched; effects
  wired at real chokes (dropChance, kill-mega, shield grant, damage,
  charge damage, score price). Checkpoint carries the pick.
- **S7 · toggle.** The title edition pill IS the switch (render writes
  the rect, input reads it; flip saves + reloads clean of `?skin=`).
  gallery.html gained the 200-look AETHERFALL unit sheet.
- **Tests 71 → 76**: legacy-key preservation, v3→v4 stamping, per-skin
  isolation, S5 asset audit (every id classifies + bakes pixels +
  radiant distinct), affinity trio gating. Migration tests updated v3→v4.

## 2026-07-19 — Milestone 3 Round C: the friendly entity + protect objectives

The first entity-based objective families, on the game's first
FRIENDLY combat entity. Design: `M3_ENTITY_OBJECTIVES.md`.
- **`br.friendly`**: crosser-parity exclusions (solver/overlap/shooter
  pool/snap/slow-mo/clear/director baseline) PLUS laser pass-through
  (no damage, no pierce, no lastHit — and a damageBrick guard so AoE
  can't hurt it either) and a NEW enemy-shot collision (3 heart pips,
  shot consumed, ring+floater). Every 2nd aimed MICRO volley redirects
  onto the friendly (redirect, never add — heavies keep hunting the
  pilot, so interception is the counterplay and dodging stays yours).
- **ESCORT THE TRAVELER** ('3:0' L10, Togepi 175): crosses bottom→top
  at ~34 px/s (~17-20s — retuned from the spec's 55 for journey feel);
  banner shows path % + hearts. **DEFEND THE RELAY** ('5:1' L17,
  Porygon 137): stationary, 22s countdown. Both hold the wave open
  (survive-guard parity + reuse of its reinforcement drip); completion
  = +600, potion at the friendly, survive-style disperse, clear.
- **First objective FAIL state**: friendly faints → `O.failed`, strip
  notice, banner suppressed, wave reverts to a normal attrition clear
  (the clear guard ignores done OR failed objectives). No extra
  punishment.
- **Ledger**: `statsObjective(type, done)` + one OBJECTIVE line in
  results (mastery list shifts a row when present).
- Tests 69 → 71 (escort: pass-through/chip/guard/exit/disperse/faint-
  fail; defend: hold/redirect-vs-heavy/timer). One test fix from the
  first run: the faint branch injected its shot on the very first
  post-reset update (still serve) — primed past the serve→play
  transition. M9 note: near the exit the escort passes behind the
  banner/formation band briefly — consider an exit-lane nudge in the
  region-authoring pass.
- Verified: 71/71 fronted, live escort (banner ♥♥ · 61%) and relay
  (♥♥♥ · 16s) screenshots, console clean, verify-assets OK (175/137
  named + sprited locally).

## 2026-07-19 — Milestone 4 Round D: sentinel rhythm + presentation

The combat template was complete (18 duels); Round D gave round 1 a
rhythm and caught presentation up. Design: `M4_BOSS_KITS.md` ROUND D.
- **Sentinel GUARD/OPENING** (`br.openT`, damageBrick scaling strictly
  on `subBoss`): guarded ×0.55 behind a hexagonal ring tell; firing
  `subAbility` drops that sentinel's guard 2.4s (full damage, first
  hit ×1.2, ring-shatter + `OPENING!`, once-per-wave strip teach
  `SENTINELS GUARD — STRIKE AFTER THEY ATTACK!`). Ledger records
  scaled damage (armor pattern). Choreography invariants intact.
- **Entrance FX**: 13 new motif branches in `drawGauntletEntranceFx`
  — every one of the 27 styles now has bespoke geometry (strokes/arcs
  only, wash scaled by the reduced factor).
- **Transition/defeat garnish**: `br.enrageAnimT = 0.9` on phase-up
  (decays beside `br.flash` in update) → ×1.06 silhouette pulse + 8
  radial speed lines in drawBossMon (motion, no added flash); isBoss
  death → `G.dramaticT ≥ 0.45` + triple type-colored ring echo.
  Known gap: Mew VMAX renders via drawMewVmax, so no enrage pulse
  there (logged).
- **Practice phase selection**: `jumpToGauntletRound(round, phase)` →
  `jumpToBossPhase` clamps to phaseCount and lands mid-band HP (no
  retroactive shockwave/adds — practice caveat); trial screen gained
  a PHASE chip row (2 chips legendary / 3 mythic+secret, resets on
  round/stage change, render + hit-test share `trialLayout` rects);
  `DEV.boss(region, round, {phase})`.
- **Music heat**: `bossMusicHeat()` (audio.js, pure, testable) — 0
  none/phase-1/sentinels/dormant; 1 past phase 1 (or Mega over a live
  boss); 2 last stand. musicTick: heat ≥1 = the old intense layer
  exactly; heat 2 adds off-16th half-gain hats + a quiet off-beat
  diatonic-third counter echo. `buildMusicPattern` untouched
  (soundtrack signatures stable). Semantic shift, intentional: Mega
  during the sentinel round no longer triggers the layer (sentinels
  read 0 — matches "sentinels stay 0").
- Suite 67 → 69 (guard/opening rhythm; phase jump + heat ladder).
  Verified: 69/69 fronted, screenshots (timesplit entrance, sentinel
  guard rings with Zapdos open mid-BOLT STRIKE, trial phase row),
  console clean.
- Still open in M4 (logged, low priority): per-species defeat
  animations; VMAX enrage garnish.

## 2026-07-19 — Milestone 4 Round C: the nine mythicals

Round 3 of every gauntlet now duels by the template — lighter kits
(mythics are 0.82× HP, 3-phase), every signature a sibling reuse.
Design: `M4_BOSS_KITS.md` ROUND C.
- **Gate**: channel-open now keys on a `BOSS_CHANNELS` entry +
  `!secretBoss` only (dropped `!mythic`). Mew VMAX shares `poke.id`
  151 with Mew — the `!secretBoss` clause is load-bearing and TESTED
  (VMAX runs to 8% HP with `BOSS_CHANNELS[151]` present and never
  opens a channel).
- **Infra**: `s.orbit.launchType:'column'` (at launchAt the shot
  becomes a warned lane strike at its x — "the wish comes due");
  `s.feather.home` (capped ~40 px/s stalk toward the pilot);
  `s.feather.swayAmp` (real sway amplitude; old feathers bit-identical
  at 34); `s.gear.dripEvery` (drip every Nth beat; default 1);
  `boss.sweep.image{Species,Kind,LaunchAt,Notice}` (afterimage drops
  parameterized; Koraidon defaults bit-identical). Gear drip inherits
  `s.species`/`s.kind` (Dialga unchanged).
- **Kits** (signature / channel, all `dur 2.4, cd 9, hpFrac 0.15`):
  Mew ECHO BUBBLES (high-sway feathers, fan 4) / GENESIS WAVE rain 6;
  Celebi BLOOM PODS (dripping gears, seed) / LEAF STORM pincer 4;
  Jirachi WISH STARS (stationary orbit anchors, launchType column,
  4.0s) / MILLENNIUM COMET columns 5 ×1.2; Darkrai HAUNTING WISPS
  (homing feathers) / DARK VOID pincer 6 ×1.5; Victini V-SPARKS
  (orbiting launchers, 3.5s) / V-CREATE sweep 6; Diancie JEWEL
  TURRETS (conduits; DIAMOND STORM +1 column per live node) /
  MOONBLAST rain 5; Marshadow SHADOW SNEAK (rush drops 2 fist
  afterimages, 3.0s) / SPECTRAL THIEF clock; Zarude BINDING VINES
  (vine gears, dripEvery 2) / POWER WHIP pincer 6; Pecharunt MOCHI
  PUPPETS (swayAmp 55 feathers, fan 3) / MALIGNANT CHAIN rain 7.
- **Pairing rule held**: no mythic clones its own gauntlet's legendary
  mechanic; cross-gauntlet sibling reuse only.
- **Tests**: two looping duels (A: Kanto–Unova; B: Kalos–Paldea +
  VMAX exclusion), suite 65 → 67. One test-only fix from the first
  run: a warn-value assert had to tolerate the same-frame dt decrement
  (column warns tick down within the spawn frame — assert simultaneity
  + the multiplier's floor, not an absolute value).
- Implementation: two sequential agents (Mew–Victini + infra,
  Diancie–Pecharunt + VMAX guard) over the shared dispatch.
- Next: sentinel openings; entrance-FX/polish column; phase music
  layering; practice mode.

## 2026-07-19 — Milestone 4 Round B: all six remaining legendaries

Every finale legendary now carries the Mewtwo template. Design:
`M4_BOSS_KITS.md` ROUND B section. Infrastructure first, then six kits:
- **Channel params**: `BOSS_CHANNELS` entries take optional
  `params {count, w, gap, warnMul, bounce, color}`; `spawnChannelPunish`
  gained `rain` (distinct gameRand lanes, quick sequence — lanes picked
  by precomputed keys, no gameRand in comparators) and `pincer` (pairs
  close outer→inner, wider-warned center pair), plus `bounce` on sweep
  (second pass, reversed lane order). No-params entries bit-identical —
  the Mewtwo/Lugia/Dialga duel tests all passed untouched.
- **Rayquaza (L9)**: METEOR SHARDS — feather lifecycle generalized with
  `accel` (no sway, commit-fall) and `fan` burst count; phase-2 SKY
  SWEEP drops a 3-comet wake along its path (`boss.sweep.wake`).
  DRAGON ASCENT sweep {6, 0.24}.
- **Zekrom (L15)**: CHARGE CONDUITS — descend-and-hold `s.conduit`
  anchors; each live conduit adds a BOLT STRIKE column at its x.
  FUSION BOLT rain {7, 0.16, #80d8ff}.
- **Yveltal (L18)**: DRAIN WISPS — `s.wisp` spirals home; absorb heals
  +3% maxHp via direct hp mutation (never damageBrick — ledger clean),
  clamped so healing can't re-cross the current phase's entry
  threshold. DARK PULSE pincer {6}.
- **Lunala (L21)**: LUNAR MOTES — `s.mote` anchors exist only during
  PHANTOM PHASE; destroying 2 snaps `phaseT` to 0; a full-duration
  phase converts survivors to aimed crescents. MOONGEIST BEAM columns
  {3, w110, warn×1.3}. **Generic change:** channel-open now clears
  `boss.phaseT` for every boss — a desperation must never be
  uninterruptible (no-op for bosses that never phase).
- **Eternatus (L24)**: VENOM CYSTS — feather-lifecycle drifters flagged
  `s.cyst`; while one lives the phase-1 toxic rain fires 9 instead of
  7 (spawnBossFire reads live cysts, mirroring Zekrom's conduit read).
  ETERNABEAM sweep {4, w90, 0.34}.
- **Koraidon (L27)**: AFTERIMAGES — WILD CHARGE dashes drop 3
  stationary orbit-lifecycle launchers along the path (`s.ghost`
  low-alpha render, single globalAlpha line inside the saved ctx);
  each launches an aimed heavy shock at 3.5s. COLLISION COURSE sweep
  {8, 0.18, bounce} = 16 strikes out-and-back. Duel test runs level 27
  as a trial so `beginEnding()` is never reached.
- Phase-2 cadence garnishes (Lunala/Koraidon) intentionally inherit the
  generic last-stand ×0.62 ability-cd multiplier instead of stacking.
- Verified: suite 59 → 65 (six new duels + all three prior duels as
  regression guards), browser smoke of all six kits + screenshots
  (Zekrom conduit-multiplied BOLT STRIKE, Koraidon afterimage wake),
  console clean, `npm run check`/`verify-assets` green.
- Implementation ran as three sequential agents (Rayquaza+Zekrom /
  Yveltal+Lunala / Eternatus+Koraidon) over the shared dispatch, each
  handing forward the extension shape.
- Next: mythicals + sentinels on the template; entrance FX for the
  styles still on the default banner (skycoil, suncharge, maelstrom,
  timesplit); phase music layering; practice mode.

## 2026-07-19 — Milestone 4 Round A: Lugia + Dialga on the boss template

The Mewtwo duel template (normal-fire answer + charge-interrupt channel +
movement identity + reduced-flash variant) rolled onto the next two
prototype bosses. Design doc: `M4_BOSS_KITS.md`.
- **Shared refactor**: `BOSS_CHANNELS` (data.js) makes the desperation
  channel data-driven — `spawnChannelPunish(boss, pattern)` (update.js)
  dispatches `columns` (Mewtwo, unchanged), `sweep` (5 sequential columns,
  a traveling wall mirrored by boss half), and `clock` (6 clockwise
  strikes, one rotating safe lane starting at the pilot's column). The
  charged-hit interrupt / 1.5s ×1.35 stagger / cd 9 stay uniform template
  constants. Mewtwo's duel test passed untouched — bit-identical.
- **Lugia (L6)**: previously its gust only curved the ball — inert in
  STARFIGHTER. Now: STORM FEATHERS (3 heavy-class 2-HP `aeroring` shots
  on the deferred-shot lifecycle, sine-drift down, burst into 3 aimed
  micros at the ship band, orphan-fizzle, capped at 3), TAILWIND CURRENT
  (`G.gustDir` — player bolts and enemy micros drift ±150/s in shooter
  modes; ball modes untouched; the pilot is never pushed), phase-2
  pursuit (infinity patrol center lerps toward the pilot), AEROBLAST
  sweep channel.
- **Dialga (L12)**: previously `timeWarpT` only slowed the ball — inert
  in STARFIGHTER. Now: CHRONO GEARS (2 anti-phase orbiting 2-HP nodes on
  fixed flank anchors, metronome micro drip, 9s self-expiry), TIME
  DILATION (`enemyShotTimeScale()` next to `ballTimeScale` — square wave
  ×1.7/×0.15 over a 0.45s tick driven by the deterministic
  `G.timeWarpClock`; displacement scaled at integration time, stored
  vx/vy never mutated, audible tick, cast flash now reduceFlash-gated),
  phase-2 volley period ×0.85, ROAR OF TIME clock channel.
- **Side effect noted**: Celebi also sets `timeWarpT`, so its warp now
  lurches shots in shooter modes too — previously inert there;
  thematically consistent, kept.
- Verified: suite 57 → 59 (both new duels + Mewtwo regression green),
  browser duels driven live at desktop/390×844/844×390, console clean,
  reduceFlash checked, `npm run check` + `verify-assets` green.
- Next round: Round B rolls the template across the remaining 6
  legendaries (Rayquaza, Zekrom, Yveltal, Lunala, Eternatus, Koraidon),
  then mythics/sentinels.

## 2026-07-19 — Milestone 3 Round B: objective families (survive)

The first LIVE in-wave objective — a family that changes the win
condition, not just a stat overlay.
- **Framework**: `G.objective` (state.js, set in buildLevel from
  `encounterObjective(lvl)` / `ENCOUNTER_OBJECTIVES` in data.js);
  `updateObjective` (update.js); `drawObjectiveBanner` (render.js — a gold
  top strip naming the objective + a countdown/progress fill).
- **SURVIVE THE MIGRATION**: you can't clear by attrition — periodic
  reinforcements keep the swarm dense; a clear guard holds the wave open
  until the timer ends. On completion the flock DISPERSES (remaining
  flyers become fleeing crossers, so the crosser-exempt clear takes the
  wave) and `G.reinforce = 0` so no grind wave follows. Authored on Hoenn
  challenge (`2:1`, level 8).
- Suite 56 → 57 (survive: no clear-by-attrition, timer, disperse, clear).
- Round C will add the entity-based families (escort / capture / defend).

## 2026-07-19 — Milestone 3 Round A: the reusable encounter director

Generalized Kanto's hardcoded `G.beat` prototype into a data-driven
director (`G.director`), the foundation every region's pacing rides on.
- **Data**: `REGION_GRAMMAR` + `encounterScript(lvl)` (data.js) — each
  region has an `arrival`/`challenge` beat list; unlisted regions fall back
  to `REGION_GRAMMAR_DEFAULT` (never an empty stage). A beat fires ONCE at
  its trigger: `p` (alive/baseline progress threshold) or `afterPrev`
  (seconds after the previous beat fired).
- **Controller**: `updateDirector`/`runBeat` (update.js, replaced
  `updateKantoBeat`). Beat actions: `bonusFlock`, `raid`, `surge`,
  `recovery`, `finalPush` — all reuse existing machinery (spawnBonusFlock,
  squad maneuvers, enemyShotCD/healthDropPity).
- **Threat budget**: `G.director.threatMul` (+ `threatT` window) multiplies
  `starThreatCap` via `directorThreatMul()` — recovery eases it to 0.35,
  surge/finalPush raise it to 1.25–1.4. The "limit simultaneous threat"
  contract is now a real, tested knob.
- **Grammars authored**: Kanto (teaching — bonus flock; raid → recovery),
  Johto (the hunt — surge; raid → recovery → final push). Regions 3-9 get
  the default arc until their M9 pass.
- Behaviour preserved: Kanto's M1 arcs are unchanged, just data-driven.
- Suite 55 → 56 (Kanto arc via the director; generalization + threat-budget
  test with Johto's distinct grammar).

## 2026-07-19 — Mobile-first home and start-flow redesign

- Replaced the crowded three-card title dashboard and duplicate Starfighter
  quick-start with one selected-mode hero: readable description, a single
  **START [MODE]** action, and an equal three-item mode switcher.
- Added large live gameplay dioramas for all modes. Starfighter shows the
  player rig, enemy formation, friendly fire, and incoming shots; Breaker
  shows a Pokémon wall, paddle, rally line, and ball; Blaster shows direct
  volleys and its charged shot.
- Reduced secondary chrome: Daily/Continue sit below the main action,
  Pokédex/Settings move to stable utility targets, and roomy screens use one
  quiet journey/research footer rather than three competing status bands.
- Mobile is the reference layout: stacked preview and copy, 44–50px primary
  touch targets (including the 320×568 compact layout), three partner cards
  per row, and a two-by-two challenge grid. Desktop partner selection moves
  from nine cramped columns to six readable columns.
- Mode selection no longer launches setup immediately; it updates the hero,
  and the primary action opens the selected mode's Partner → Challenge flow.
- Visual QA covered 320×568, 360×800, 390×700, 390×844, and 1280×720;
  browser console stayed clean and the invariant suite remains **55/55**.

## 2026-07-19 — Polish pass: UI fixes + Mew VMAX reward rebalance

Four player-reported items:
- **Results medal overlap**: the objective description ran into the NEW
  MEDAL! / EARNED badge on narrow screens. `drawResults` now measures the
  badge column first and, on phones (`narrow = W < 620`), stacks name+badge
  over the description on a taller row; desktop keeps one line with the
  badge column reserved.
- **OPTION tags covered by hexagons**: the constellation drew each OPTION
  pill inline in the node loops, so a later neighbour painted over it. Pills
  are now COLLECTED (`offerPills`) and drawn in one final pass above every
  node + the pilot core, each on a dark padding cushion.
- **"WIDE PADDLE" in Starfighter**: `wide` (and `laser`) power-ups weren't
  remapped for shooter modes, so pickup announced paddle copy. Added
  `sname`/`sdesc` to those POWERS and made `applyPower`'s announce
  mode-aware (WIDE CATCH / SUPPORT LASERS).
- **Mew VMAX reward** (user decision — two normal picks): retired the
  one-off superpowers. Victory now sets `G.secret.bonusDrafts = 1` and
  drops the rift background (`vmax = false`); the first pick chains a
  second normal draft via `chainBonusDraft` (input.js), then Johto. No
  reroll block (bonus drafts are normal, rerollable). `SECRET_UPGRADES`/
  `applySecretUpgrade` kept only for grandfathered saves. Test rewritten.

## 2026-07-19 — Milestone 2 Round A: resonance, overcharge, Spectral Veil

- **Resonant release**: `RESONANCE_WINDOW` (0.38s, state.js) after the
  charge tops out; `G.chargeFullT` clocks it (update.js charge block);
  `fireCharge(c, resonant)` applies +25% power / +1 pierce / ×0.7 heat +
  chime + `statsResonant()`. FIRE pad label walks % → RESONANT! →
  RELEASE! → OVERCHARGE.
- **Overcharge**: >1.4s on a full charge → `addWeaponHeat(dt*0.4)` — nets
  ≈ +0.12 heat/s over passive cooling, so hoarding costs.
- **Spectral Veil**: `br.specVeil` assigned in buildLevel (region 3+,
  ≤2 spirit-type flyers, junkie, non-boss; one-per-run teach card);
  `specVeilActive` cycles 2.0s on / 1.4s off; charged bolts `continue`
  through active veils in the bolt block (no pierce/lastHit spend);
  dashed-halo shimmer tell in the bareMon render path.
- **Tests** (53 → 55): resonance boost/count, plain-release contrast,
  overcharge net heat, sustained-spam overheat band [5, 10.5]s, fire-rate
  upgrades never crueller; veil active/open windows both directions.

## 2026-07-19 — Milestone 1 Round D (part 2): Kanto sky life + demo audit

- **Distant flocks** (scenery.js `updateFlocks`/`drawFlocks`): loose V
  formations of tiny stroke-drawn bird silhouettes drift across Kanto's
  high sky (≤2 flocks × 5 birds, no gradients, behind the weather layer,
  Kanto-gated). Background life with zero readability cost.
- **Kanto demo audit** (scripted bot, Normal, seed KANTO-AUDIT, fire
  starter, naive steering/dodging, blind 7s charges, no Mega): full
  Kanto in ~205s play, 2 knockouts, finished 1/4 HP, 79 kills. Damage
  taken = micro-class fire almost exclusively (fist/prism/wisp/boulder)
  + 2 Psystrike columns — the readable-danger contract holds. Boss
  clocks: Mewtwo P1 2.8s / P2 14.7s; Mew 11.4/6.1/15.6s. Spam fire →
  27 overheats / 54s locked (the heat lesson bites as designed).
- **Tuning notes for the Milestone 9 pass** (not bugs): Mewtwo P1 melts
  too fast for the focus-orb showcase to breathe (consider +P1 HP share
  or first-orb-volley-on-engage); stage-3 entry pressure can spike a
  1-HP carryover pilot (crystal/heavy at 9s) — potion pity into finales
  may deserve a nudge.
- **Milestone 1 declared COMPLETE**: results/medals/intros (A), authored
  beats (B), the Mewtwo duel (C), flight log + sky life + audited demo
  baseline (D). Remaining Kanto polish rides M2 (combat ecology) and the
  M9 balance pass.

## 2026-07-19 — Milestone 1 Round D (part 1): the flight-log narrative

- `STAGE_FLAVOR`/`stageFlavor` (data.js): one authored expedition-log line
  per stage, surfaced on the results screen (`R.flavor`, italic muted
  wrap under the next-stage tease; hidden on short viewports). Kanto's
  three lines seed the campaign voice and tease Johto; other regions get
  theirs in Milestone 9's polish pass. Zero pacing cost — it rides the
  existing one-tap interstitial.
- Still queued for Round D part 2: Kanto-specific ambient scenery motion
  (drifting flocks over the hills) + the demo polish pass.

## 2026-07-18 — Milestone 1 Round C shipped: the Mewtwo duel

- **Focus orbs** (bossAbility case 150 + `s.orbit` handling in the
  enemy-shot loop): P1 alternates teleport with a three-orb summon —
  2-HP boss shots that ride the summoner (age-frozen while orbiting, so
  the 9s ballistic cull starts at launch), deniable by basic fire,
  launching as aimed heavy shots after ~4s, fizzling if Mewtwo dies.
- **Psystrike channel** (boss block + bolt-block interrupt): <15% HP →
  rooted 2.6s channel (fire quiets, teleport cancelled, abilities pause);
  complete → five warned columns with dodge lanes; a charged hit breaks
  it → 1.5s stagger, boss fire holds, damage ×1.35 (multiplier lives in
  damageBrick next to the mastery stacks). 9s recur cooldown.
- reduceFlash: channel pulse rings are skipped; combat notices + the
  column warn phases carry the danger information.
- Suite 51 → 52 (summon/orbit/deny/launch/fizzle + channel/break/
  stagger-window/columns). Two-phase legendary contract preserved.

## 2026-07-18 — Milestone 1 Round B shipped: Kanto authored beats

- `G.beat` (buildLevel, junkie region-1 non-boss) + `updateKantoBeat`
  (update.js): Arrival's BONUS FLOCK (harmless `br.crosser` fly-bys —
  no flight slot, excluded from the shooter pool, the blocksStatic
  position snap, the dramatic slow-mo, and the clear condition; +150 and
  Mega per chain kill, escape off-screen if ignored) and Challenge's
  RAID → RECOVERY arc (early raid maneuver with warning, then a 3.4s
  fire hold + primed heal pity).
- Suite 50 → 51 (beat arcs, crosser isolation, clear exemption).
- Deliberately Kanto-scoped; Milestone 3 generalizes the grammar.

## 2026-07-18 — Milestone 1 Round A shipped: results, medals, region intros

- **Stage results interstitial**: `G.state === 'results'` between clear and
  draft. `buildStageResults` (state.js) snapshots the cleared level's
  ledger + evaluates `stageObjectives(lvl)`; `drawResults` (render.js)
  renders hero title, ledger rows, objective list with NEW MEDAL / EARNED
  states, the not-saved notice for trial/daily/cheated, and the next-stage
  tease; `advanceResults` (input.js — tap, Space, Enter, Esc; 0.45s dwell
  gate) routes results → pending act ceremony → draft. The ceremony now
  PENDS (its `G.state='ceremony'` override was removed from the clear
  block). Paddle/HUD suppressed during results; announces cleared at entry.
- **Mastery objectives + medals**: `STAGE_OBJECTIVE_SETS` +
  `DEFAULT_OBJECTIVE_SETS` (data.js), Kanto fully authored; `MEDALS` map
  persisted at `pkbrk-medals` (DAILY_RECORDS pattern); new ledger counters
  `intercepts` + `shellCracks` feed the checks.
- **Region intros**: `REGION_INTROS` (data.js) hero card + `SFX.regionIntro`
  sting on every arrival wave; junkie arrivals now grant a 3.4s
  first-volley grace (state.js) so the card honours the lane invariant —
  CLAUDE.md's hero-announcement rule updated to codify the contract.
- **Audio**: `SFX.stageClear` fanfare, `SFX.medal` sparkle, `SFX.regionIntro`.
- **Tests** (suite 48 → 50): results flow (grace window, payload identity,
  dwell gate, tap-through), medal persistence + repeat-clear EARNED
  semantics + results→ceremony→draft ordering.

## 2026-07-18 — Milestone 1 planning (Kanto vertical slice)

M1 decomposes into rounds; each ships through the full quality gates:

- **Round A (SHIPPED — see entry above):** stage-results interstitial (`G.state ===
  'results'` between wave clear and the draft, powered by the M0 ledger),
  Kanto mastery objectives + persistent medals (`pkbrk-medals`,
  `STAGE_OBJECTIVE_SETS` in data.js with per-stage-type defaults for
  unauthored regions), region-intro hero cards (`REGION_INTROS`), and the
  stage-clear/region/medal audio stings. Results must stay ONE TAP to
  continue — arcade pacing is a design invariant.
- **Round B (next):** Kanto authored encounter beats. Arrival: a scripted
  low-risk BONUS FLOCK beat (a swift crossing line of unevolved birds that
  don't fire, rewarding group destruction) when the main squad is half
  down. Challenge: a mid-stage RAID escalation with a warning strip, then
  a recovery beat (brief calm + guaranteed orb/heal drop). Implemented as
  a small Kanto-keyed beat controller (`G.beat`) — deliberately minimal,
  the seed Milestone 3 generalizes into the encounter director.
- **Round C (NEXT — design locked):** Mewtwo rebuilt as the boss-framework
  prototype (shared with Milestone 4). Keep the two-phase STARFIGHTER
  legendary contract (the boss-harness test asserts it; Mew stays the
  three-phase finale) but make the phases mechanically DISTINCT:
  - **P1 · FOCUS ORBS (normal-fire answer):** Mewtwo periodically summons
    three slow psy-orbs that orbit him (spawned as boss enemy-shots with
    `interceptHP 2`, zero velocity + orbit fields). Shot down in time =
    clean deny; ignored ~4s = they launch as aimed HEAVY shots. Teaches
    "normal fire clears the sky".
  - **P2 · PSYSTRIKE CHANNEL (charge answer / desperation):** below ~15%
    HP Mewtwo channels 2.6s behind a big telegraph; uninterrupted, it
    fires a five-column barrage (reuse `G.columnStrikes`); a CHARGED hit
    landing during the channel CANCELS it and staggers him 1.5s (bonus
    window). Implement via `br.channel {t,dur}`, cancel check in the bolt
    block where `L.charged` lands on a channelling boss.
  - Reduced-flash variants for every new effect; boss-harness tests for
    orb deny, orb launch, channel fire, channel interrupt.
- **Round D:** narrative cards + Kanto scenery motion + demo polish pass.

**Decisions:**
- Medals persist by absolute level key ('1'..'27'), so future region
  reordering would need a migration — accepted; levels are stable.
- Trials/dailies/cheated runs EVALUATE objectives on the results screen
  (labelled "not saved") but never write medals — keeps trial jumps from
  farming medals with granted builds.

## 2026-07-18 — Milestone 0 kickoff: baseline audit

**Audit findings (what already exists, to extend rather than duplicate):**
- `G.runStats` (state.js:233, reset at state.js:1309) already tracks
  bricksBroken / bossesDefeated / itemsCaught / damageTaken;
  `G.lastDamageCause` is a display string; `finalizeRun` (update.js:1597)
  snapshots `G.runSummary` for the game-over screen. This is the seed of the
  Milestone-0 stats layer.
- Seeded gameplay RNG exists: `setRunSeed`/`gameRand`/`hashSeed`
  (config.js:31-49). Daily mode uses it (`dailySeed`). Cosmetic effects
  intentionally use raw `Math.random()` so visuals don't repeat.
- Trial mode is already a debug launcher: region × stage grid + gauntlet
  round row (+ Mew VMAX secret tile), grants tree advances via
  `resetRun(startLevel, trial=true)`.
- Cheat panel (pause screen) grants power-up/shield/mega/life/element.
- `test.html` is a 45-check headless invariant suite with
  `window.TEST_RESULTS` automation output.
- README's own roadmap section lists "local balance telemetry" as wanted —
  confirming the stats layer was known-missing.

**Unresolved design decisions:**
- Release identity (fan project vs original universe) — user decision,
  parked until Milestone 10.

**Built this round (Milestone 0):**
- **Stats layer** (state.js `stats*` helpers + hooks across update.js /
  input.js): one record per wave ATTEMPT on `G.runStats.levels` — time,
  kills, damage-in by projectile family (`loseLife(cause, shot)` now takes
  the shot object), damage-out by `meta.source` on `damageBrick`
  (bolt/charge/ball/splash/other), charge uses + wasted charges (laser cull
  checks `L.charged && !bhits && !hits`), overheats + weapons-locked
  seconds, absorbs/deflects, Mega uses, draft picks + rerolls (recorded on
  the CLEARED level's record, before buildLevel opens the next), boss phase
  durations (`br.phaseClockT`, engagement-clocked), knockouts;
  `SESSION_STATS` counts restarts/quits across resets.
- **js/dev.js** (new 11th module, loaded before main.js; local-only):
  URL/console dev launches (`?dev&level=&region=&stage=&round=&mode=&diff=`
  `&starter=&seed=&upg=&real=1`), `window.DEV` API (launch/boss/grant/
  report/download/panel/seed/levels/help), the JSON balance report
  (`devRunReport` — includes why the run ended), and the F9 DOM dashboard
  overlay (deliberately DOM, not canvas: zero hot-loop cost).
- **`jumpToGauntletRound(round)`** extracted into update.js — shared by the
  trial picker, dev launches, and the boss harness.
- **gallery.html**: projectile readability audit rendered by the game's OWN
  `drawProjectiles`/`drawTypedBolt` — 18 type kinds + 43 boss silhouettes ×
  all 4 SHOT_CLASSES + 17 player bolt shapes × 3 tiers, each split
  bright-sky/dark-arena with dashed honest hitR + art-radius overlays.
- **Determinism fix**: `rollUpgradeChoices`' satellite backfill called
  `gameRand()` inside a sort comparator (engine-defined draw count —
  desyncs seeded runs across browsers); now one draw per satellite,
  precomputed. Audit confirmed ALL other sim randomness routes through
  `gameRand()` and all 33 raw `Math.random()` sites are cosmetic-only.
- **3 new tests** (suite 45 → 48): the instrumentation ledger end-to-end,
  the boss phase harness (round jumps, 2/3-phase math, timed phases,
  shockwave + escape spoke, 0.78s damage gate, last-stand adds), and
  seeded dev-launch reproducibility (same seed → identical wave).

**Decisions:**
- Stats stay run-scoped in memory (download to keep); only restart/quit
  counters persist across resets, and nothing touches localStorage — keeps
  the analytics-local guarantee trivially true.
- Boss phase clocks start on first damaging hit (engagement), not entrance
  ceremonies — that is the number balance tuning needs.
- The dashboard is a DOM overlay, not canvas UI: dev-only surface must never
  add cost or hit-test complexity to the game loop.
