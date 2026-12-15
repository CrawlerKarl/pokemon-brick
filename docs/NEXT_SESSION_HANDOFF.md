# Active work • Aetherfall cinematic overhaul

Read docs/CINEMATIC_OVERHAUL_PLAN.md, docs/CINEMATIC_PROGRESS.md and docs/CINEMATIC_ASSETS.md first. Check git status -sb, git log -6 --oneline and git -C dist-aetherfall status -sb. The newest local checkpoint is the tip of codex/aetherfall-cinematic-overhaul. Keep all interrupted files, including untracked masters. Never restore files blindly. Do not push or publish. Do not run concurrent standalone builds. Earlier handoffs are archived.


## 12 • release verification

Checkpoint parent 04002bc. Offline gate now requires every one of the 690 original paths and the 18 plates. The stress review checks rotation, sim pause, blocked network images and stale loads under throttling. The 22.4s film is saved outside the build.

Next — npm test > .gate-shots/cinematic/gate-final.log 2>&1 runs the full suite including the standalone build. Also inspect stress.log, fixed-C.log and release-cinema.log under .gate-shots/cinematic. Record review stills by realm.

Historical handoff in docs/archive/pre-cinematic-handoff.md.
