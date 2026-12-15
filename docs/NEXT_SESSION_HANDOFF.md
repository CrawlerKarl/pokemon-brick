# Active work • Aetherfall cinematic overhaul

Read docs/CINEMATIC_OVERHAUL_PLAN.md, docs/CINEMATIC_PROGRESS.md and docs/CINEMATIC_ASSETS.md first. Check git status -sb, git log -6 --oneline and git -C dist-aetherfall status -sb. The newest local checkpoint is the tip of codex/aetherfall-cinematic-overhaul. Keep all interrupted files, including untracked masters. Never restore files blindly. Do not push or publish. Do not run concurrent standalone builds. Earlier handoffs are archived.

## 7 and 12 • enlarged text

Checkpoint parent ec4ce6b. Verified draft and map at 135% text, motion and flashes reduced. Fixed the cropped draft prompts and metadata. Nine triptychs saved. Full-effects film encoded and verified at 1296×1248. Browser gate passed before last label change.

Next — npm test > .gate-shots/cinematic/complete.log 2>&1 verifies and rebuilds after the text change. Copy .gate-report.json to docs/cinematic/after/gate.json on success. Package dist without its Git metadata and record the final summary.

Historical handoff in docs/archive/pre-cinematic-handoff.md.
