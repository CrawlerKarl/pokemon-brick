# Aetherfall • Cinematic overhaul

The target is an illustrated arcade adventure for phones and desktop. Keep the 27-stage campaign, three modes, existing controls, accessibility settings, saved progress and offline standalone. The workshop retains its other edition. Make changes on codex/aetherfall-cinematic-overhaul and keep publishing separate.

[Public site](https://crawlerkarl.github.io/aetherfall/) · Standalone release f014882 passed the live launch check. Physical device sign-off and balance tuning remain open.

## Implementation sequence

All twelve implementation phases and the setup checkpoint are saved locally. The [playtest guide and visual comparisons](cinematic/REVIEW.md) cover the changes, verification and remaining device checks. See [progress](CINEMATIC_PROGRESS.md) for evidence and [handoff](NEXT_SESSION_HANDOFF.md) for interrupted work.

| Phase | Status | Deliverable and acceptance test |
|---|---|---|
| 0 | Verified | Commit this plan, asset register and recovery record. Tag workshop baseline. Capture original screenshots, suite, package, pacing and performance results. Separate existing failures from regressions. |
| 1 | Verified both orientations | Extend Canvas scenery with a realm manifest, cached illustrated skies, region weather, animated depth, event lighting and procedural fallback. Async decode, eviction and late-load guard. Preserve deterministic play, reduced effects and offline asset verification. |
| 2 | Verified | Greenspell. Enchanted woodland, luminous vegetation and ward stones at arrival, rain and ward reactions in challenge, Oracle storm at finale. Inspect all three modes and conditions. |
| 3 | Verified | Belltower. Monastery dusk, crosswind and lantern motion, bells lighting towers, Zephyrion storm. Compare video and frame cost across six opening stages. |
| 4 | Verified | Ember sparks, Grove leaves, Stone crystal debris, Storm arcs and Tide ripples. Recoil, shield and critical feedback, engine trails, brick fractures, Surge and finishing blows. Protect hostile shot visibility. |
| 5 | Verified in browser | Connect all nine existing finale encounters to foreshadowing, skippable reveals, phase changes, anticipation, damage and defeat. Forest wards, temple gale, rising sea, reversed clock, grid blackout, fractured reflections, eclipse, crumbling arena and reassembled cosmos. Verify no duplicate transitions. |
| 6 | 108 combinations tested | Reflect Volley, Impact, Prism, Aegis, Surge and Relic in wings, emitter, conduits, armor, engines and orbiting gear. Show installations, previews and inspection for all 18 classes, three forms and both affinities. Keep collisions unchanged. |
| 7 | Verified in browser | Illustrated title and vessel showcase, live modes, compact notices and protected status lane. Improve upgrade preview, Codex, dossier, map, results, settings and accessible controls. Test small screens and enlarged text. |
| 8 | All seven verified and checkpointed | Finish each remaining realm individually. 8A Drowned Expanse, 8B Foundry Peaks, 8C Chrome Sprawl, 8D Spire of Glass, 8E Rift Atolls, 8F Crucible, 8G Sundered Cradle. Three stage-specific states, reactive details, finales, fallback, screenshots and a checkpoint per realm. |
| 9 | Verified • remaining soft targets logged | Starfighter near misses, counterfire, coordinated elites. Breaker precision returns, linked brick puzzles and last-brick help, no hostile fire. Blaster manual cooling, vulnerable armor and wall reach. Compare weak builds, short encounters and late rounds with baseline. |
| 10 | Verified | Optional between-stage risks, hidden challenges and deterministic variants. Crest cosmetics, path synergies, personal bests, highlights and seeded challenges. Preserve ordinary campaign, retries, daily integrity, export/import and checkpoint compatibility. |
| 11 | Browser suite passed | Extend current score, ambience and boss transitions. Distinct elemental, upgrade and victory cues. Preserve title choice, mix limits, visual alternatives and mute controls. |
| 12 | Live launch verified • device pending | Run full regression, three-mode comparative pacing, portrait/landscape recordings, memory and throttled performance checks, save/import and offline tests. Document remaining physical-device checks. Build locally. Publication followed as a separately requested step. |

## Engineering and verification

- The game owns simulation, collisions, timers and seeded random streams. Presentation observes them. Bake expensive work once, adapt to the effects ladder and use a static fallback under load.
- Target 60 FPS on Pixel 9 XL. Emulation cannot certify device performance. Preserve full/lean/minimum overdraw ceilings 6.5/5.6/3.4 screens. Keep all 690 original production WebPs plus declared new art under 24 MiB.
- Test narrow portrait (360, 390, 412), landscape 667×375 and desktop 1280×800. Exercise missing files, late decode, transitions, pause, orientation, accessibility and offline restart.
- Run npm test -- --fast for iterative work. Run npm test for full verification, including asset checks, standalone generation, offline proof, viewport scenes and load tests. Serialize builds. Never edit the generated checkout by hand.
- Use separately labelled npm run baseline reports. Compare continuous journeys for offensive, defensive and no-partner builds with three seed suffixes. Check late ordinary 48–80s, late flight finale 80–100s and 45-minute timeouts without changing gates to hide failures.
- Keep checkpoint migration v1–5 intact. Add fields only for information that must survive reload. Trial, rush and daily must not grant campaign-only progress.

## Saving and resuming

Write sources, artwork and evidence to disk as produced. Before long operations record the task, exact command, inputs, outputs and recovery step. Commit each useful slice and realm locally, aiming for intervals under 15–20 minutes. Clearly label incomplete checkpoints. On restart inspect the latest branch tip and uncommitted work before continuing. Do not reset or discard interrupted edits. See the recovery journal for actual progress.
