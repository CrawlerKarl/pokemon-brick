# Active work • Aetherfall cinematic overhaul

Read docs/CINEMATIC_OVERHAUL_PLAN.md, docs/CINEMATIC_PROGRESS.md and docs/CINEMATIC_ASSETS.md first. Check git status -sb, git log -6 --oneline and git -C dist-aetherfall status -sb. The newest local checkpoint is the tip of codex/aetherfall-cinematic-overhaul. Keep all interrupted files, including untracked masters. Never restore files blindly. Do not push or publish. Do not run concurrent standalone builds. Earlier handoffs are archived.


## 9 • traced the lost rite

Checkpoint parent 3e7660d. Trace at 130s in C-S3 had activeRite 1 and only totem 2 alive. It was waiting for a missing predecessor, not losing root progress. Removed the speculative root change. Advance past an empty slot without credit. Added tests for rite, raid, gear, skill and save.

Next — Repeat BASE_ONLY=C-continuous BASE_SEEDX=C npm run baseline -- --label fixed-C and run npm test. Video is encoded and verified, 22.4 seconds, 672 frames.

Historical handoff in docs/archive/pre-cinematic-handoff.md.
