# Active work • Aetherfall cinematic overhaul

Read docs/CINEMATIC_OVERHAUL_PLAN.md, docs/CINEMATIC_PROGRESS.md and docs/CINEMATIC_ASSETS.md first. Check git status -sb, git log -6 --oneline and git -C dist-aetherfall status -sb. The newest local checkpoint is the tip of codex/aetherfall-cinematic-overhaul. Keep all interrupted files, including untracked masters. Never restore files blindly. Do not push or publish. Do not run concurrent standalone builds. Earlier handoffs are archived.

## 2–7 and 9–12 • nine journeys

Checkpoint parent 53dc530. B 1308.2, 2673.3, 1766.5s and C 1660.4, 2349.6, 2331.5s all clear. 174/174, offline and stress passed. Final lighting now cached even on minimum and appearance preview uses the active affinity blend. Redo media and gate after this finish.

Next — Run npm test to gate-ship.log. Run node tools/cinematic-review.js --boards then --film and re-encode the 672-frame silent clip with a fresh name. Confirm release-cinema.log and create per-realm review checkpoints.

Historical handoff in docs/archive/pre-cinematic-handoff.md.
