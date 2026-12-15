# Active work • Aetherfall cinematic overhaul

Read docs/CINEMATIC_OVERHAUL_PLAN.md, docs/CINEMATIC_PROGRESS.md and docs/CINEMATIC_ASSETS.md first. Check git status -sb, git log -6 --oneline and git -C dist-aetherfall status -sb. The newest local checkpoint is the tip of codex/aetherfall-cinematic-overhaul. Keep all interrupted files, including untracked masters. Never restore files blindly. Do not push or publish. Do not run concurrent standalone builds. Earlier handoffs are archived.


## 9 • balance correction

Checkpoint parent e19614c. The first full matrix failed L9 normalized mode spread at 2.75. Restricted the precision damage bonus to ordinary Breaker walls. Finale timing earns 15 points instead. No thresholds changed. Review4 passed on all five sizes.

Next — Run npm run baseline -- --label cinematic-final for the corrected balance and compare the B and C journeys. Keep the initial report for audit.

Historical handoff in docs/archive/pre-cinematic-handoff.md.
