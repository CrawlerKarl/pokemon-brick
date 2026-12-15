# Active work • Aetherfall cinematic overhaul

Read docs/CINEMATIC_OVERHAUL_PLAN.md, docs/CINEMATIC_PROGRESS.md and docs/CINEMATIC_ASSETS.md first. Check git status -sb, git log -6 --oneline and git -C dist-aetherfall status -sb. The newest local checkpoint is the tip of codex/aetherfall-cinematic-overhaul. Keep all interrupted files, including untracked masters. Never restore files blindly. Do not push or publish. Do not run concurrent standalone builds. Earlier handoffs are archived.


## 11–12 • live score and capture

Checkpoint parent 6ad1e26. Field music follows combo, Surge and boss beats. Quiet ambient response once per phrase. Element, transition, install and victory sounds use existing budgets. Corrected 223-scenario matrix passed. Additional retries pending.

Next — node tools/cinematic-review.js --film captures 672 frames to .gate-shots/cinematic. Compile docs/cinematic/encode.swift and verify.swift with swiftc. From that folder run encode "$PWD/showreel.mp4" 672 then verify "$PWD/showreel.mp4".

Historical handoff in docs/archive/pre-cinematic-handoff.md.
