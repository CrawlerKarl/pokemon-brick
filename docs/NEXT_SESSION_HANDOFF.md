# Active work • Aetherfall cinematic overhaul

Read docs/CINEMATIC_OVERHAUL_PLAN.md, docs/CINEMATIC_PROGRESS.md and docs/CINEMATIC_ASSETS.md first. Check git status -sb, git log -6 --oneline and git -C dist-aetherfall status -sb. The newest local checkpoint is the tip of codex/aetherfall-cinematic-overhaul. Keep all interrupted files, including untracked masters. Never restore files blindly. Do not push or publish. Do not run concurrent standalone builds. Earlier handoffs are archived.

## 12 • local verification complete

Checkpoint parent 5bf9ac8. All 174 checks, 78 mobile scenes, offline restart and 223 simulation cases passed. Nine seeded journeys completed. See docs/cinematic/REVIEW.md for timing caveats, galleries and all reproduction commands. Local outputs are in /Users/andariel/.codex/visualizations/2026/12/15/01a27784-4b62-7361-8b28-550293f6058b/Aetherfall.zip and Aetherfall.mp4. Generated dist changes are expected and remain unpublished.

Next — No implementation phase is pending. For device sign-off follow the physical-device section of docs/cinematic/REVIEW.md. To restart the local preview serve the extracted Aetherfall folder on 127.0.0.1 port 8741. Rebuild only with npm run build-dist or npm test.

Historical handoff in docs/archive/pre-cinematic-handoff.md.
