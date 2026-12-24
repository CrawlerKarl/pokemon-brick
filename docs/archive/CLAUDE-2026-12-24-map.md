# Where every old CLAUDE.md rule went

The old file is kept word for word in `docs/archive/CLAUDE-2026-12-24.md`. Pages are in `docs/design/` unless a path is given.
"Reason kept, detail in code" means the page states the rule and why, while exact numbers and step lists stay in the code and the tests.

| Old section or rule (old line) | New home |
|---|---|
| What it is, file overview (7) | AGENTS.md intro; the file map stays in README |
| BREAKER, BLASTER, STARFIGHTER (38 to 115) | combat.md |
| Home screen, Vault, partner screen (71 to 115) | editions.md |
| Editing, storage (116) | AGENTS.md rules 3 and 4 |
| Verifying (123), dev launches, shot.js, gallery | AGENTS.md checks; testing.md; art-and-performance.md |
| Combat ledger (156) | combat.md |
| Baseline and its three calibrations (184) | `balance` skill |
| Deploying (229) | AGENTS.md; `release` skill; `pages.yml` |
| Editions, KI STORM, chooser, LAST STAR (243 to 315) | editions.md; `laststar/CLAUDE.md` |
| Type words, five elements, lexicon, oath (316 to 377, 405) | editions.md |
| `source-atop` (378) | art-and-performance.md |
| Announce queue (381), text fitting (397, 640) | interface.md |
| Boss reveal (387) | encounters.md |
| Save bundle (411) | progression.md |
| Shared wave generator (418) | AGENTS.md rule 8; combat.md |
| ACE pressure, enemy fire, thin shots (424 to 446) | combat.md |
| Lit enemy fire (447) | art-and-performance.md |
| No enemy fire in BREAKER (467) | AGENTS.md rule 7; combat.md |
| Web node brightness (476) | progression.md |
| Songs, menu sounds, warm score, original music (482 to 551) | audio.md |
| Flyers, walls, flocks, authored waves, crossers, friendlies (552 to 620) | combat.md |
| Director, objectives (586 to 603) | encounters.md |
| Auto-fire vent, charge arc, armor and veil, weapon clock (621, 650, 699, 734) | combat.md |
| Seeded launch position (630) | testing.md; AGENTS.md rule 1 |
| Edge clamp (636) | combat.md |
| Pause never mirrors (646) | interface.md |
| Boss channels (657) | encounters.md |
| Resolution and results (704) | encounters.md |
| Screen surfaces (725) | interface.md |
| Finale work (742) | encounters.md; `balance` skill |
| Sprite movement in update, campaign ending (750) | art-and-performance.md; encounters.md |
| Bare creatures (767), habitats (833) | combat.md |
| Finale formats, ladder, boss presentation, morph (769 to 832) | encounters.md |
| Attunement, Forge, decision surfaces, stage dividend, quick pick (838 to 934) | progression.md |
| Late rounds, opening schedule, voyage, knockout resume (935 to 1057) | encounters.md |
| Paths, web, fusions, apexes (1058 to 1126) | progression.md |
| Pills, route, icons, visibility, web camera (1127 to 1206) | progression.md |
| Readability caps (1207) | art-and-performance.md |
| HUD ownership, combat text, light cues, tips, toast, flash (1210 to 1326) | interface.md |
| Haptics (1233) | interface.md, **rewritten**: the old rule described code that no longer exists |
| Bosses below the HUD (1297) | encounters.md |
| BREAKER walls, phone wall (1327, 1702) | combat.md |
| Service worker (1336), crash guard (1739) | interface.md |
| BOSS RUSH (1344), boss log (1710) | encounters.md |
| Scenery, deep stage, flightscapes, realm plates (1357, 1502, 1509, 1584) | art-and-performance.md; `docs/REALM_LOOK_GUIDE.md` |
| Measure at a phone (1366) | AGENTS.md; `balance` skill |
| Solver covers everyone (1375), one clean move (1601) | combat.md |
| Panel kit, motion, readable text, type system (1385 to 1501) | interface.md |
| STARFIGHTER shown as AETHERFALL (1427) | editions.md |
| Draft keys and showcase (1454) | progression.md |
| ORBIT JUNKIE (1530), paddle hub (1717) | editions.md |
| Merges (1558) | progression.md |
| Hit feel, living art, dark creatures, skeletons, limbs (1617 to 1701) | art-and-performance.md; `creature-art` skill; `RIGGING_GUIDE.md` |
| Accessibility (1722) | interface.md |
| Performance (1750) | art-and-performance.md; AGENTS.md rule 10 |
| Working style (1818) | CLAUDE.md |
| Standalone release (1824) | `release` skill; AGENTS.md; editions.md |
| Art pipeline (1850 to 1869) | `creature-art` skill |

## Removed on purpose

| Text | Why |
|---|---|
| "Read `README.md` first" | It added about 30,000 tokens, and parts of the README are out of date |
| "Resuming after a break? Start at NEXT_SESSION_HANDOFF" | It points at a finished branch from mid-December |
| "Commit to `main` and `git push`, that's all" | Contradicts how you work now: branch, pull request, your go-ahead |
| "Run the gate before every commit", `node --check` after every edit | The hook, the gate and the pull request check do this |
| "There is no live human tester" and foreground-tab advice | You test on a phone, and the gate has been headless since July |
| "Fine to delegate to subagents; reserve top models" | Written for earlier models |
| Hand-written counts (16 modules, 150 checks, 34 scenes, 223 scenarios, 518 pictures) | All were wrong; the tools print the real ones |
| BOSS RUSH revision 2, three-rank fusions at final form only | Stale; the page now names the constant or function that decides |
| Dates, ticket ids and stories of past fixes | Kept in the archive and the implementation log |
| Exact tuning values already in code | Copies go stale; the tests hold the real ones |
