# Active work • Aetherfall cinematic overhaul

Read docs/CINEMATIC_OVERHAUL_PLAN.md, docs/CINEMATIC_PROGRESS.md and docs/CINEMATIC_ASSETS.md first. Check git status -sb, git log -6 --oneline and git -C dist-aetherfall status -sb. The newest local checkpoint is the tip of codex/aetherfall-cinematic-overhaul. Keep all interrupted files, including untracked masters. Never restore files blindly. Do not push or publish. Do not run concurrent standalone builds. Earlier handoffs are archived.


## 0 verified, 1 in progress

Checkpoint parent d6ad397. npm test passed 169/169 with 78 mobile scenes and 690 offline images. Original reports and examples are in docs/cinematic/before. The full source pacing run (npm run baseline -- --label cinematic-before) is logging to .gate-shots/cinematic/before.log. Art production started. Built-in imagegen inputs and completed plates are saved by realm under art/mockups/cinematic.

Next — Implement the realm manifest, asynchronous renderer and verified packaging. Check for remaining *-art.txt prompts without a matching master before resuming generation.

Historical handoff in docs/archive/pre-cinematic-handoff.md.
