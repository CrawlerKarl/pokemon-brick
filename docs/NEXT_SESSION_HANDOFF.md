# Active work • Aetherfall cinematic overhaul

Read docs/CINEMATIC_OVERHAUL_PLAN.md, docs/CINEMATIC_PROGRESS.md and docs/CINEMATIC_ASSETS.md first. Check git status -sb, git log -6 --oneline and git -C dist-aetherfall status -sb. The newest local checkpoint is the tip of codex/aetherfall-cinematic-overhaul. Keep all interrupted files, including untracked masters. Never restore files blindly. Do not push or publish. Do not run concurrent standalone builds. Earlier handoffs are archived.


## 9 • flight, return and vent skills

Checkpoint parent 97eee84. Counterfire on a graze and elite pairs on the same threat budget. Accurate returns power link damage, late wall help, tapered bonuses on slow fights, vent and charge timing. Fast gate logging under .gate-shots/cinematic/fast3.log.

Next — npm run baseline -- --label cinematic-after then BASE_ONLY=C-continuous BASE_SEEDX=B and C with labels cinematic-B and cinematic-C. Inspect timings against control. Finish worlds, gear, route and music.

Historical handoff in docs/archive/pre-cinematic-handoff.md.
