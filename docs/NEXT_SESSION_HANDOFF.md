# Active work • Aetherfall cinematic overhaul

Read docs/CINEMATIC_OVERHAUL_PLAN.md, docs/CINEMATIC_PROGRESS.md and docs/CINEMATIC_ASSETS.md first. Check git status -sb, git log -6 --oneline and git -C dist-aetherfall status -sb. The newest local checkpoint is the tip of codex/aetherfall-cinematic-overhaul. Keep all interrupted files, including untracked masters. Never restore files blindly. Do not push or publish. Do not run concurrent standalone builds. Earlier handoffs are archived.


## 1–4 • portrait and wide review

Checkpoint parent 23f8a83. node tools/cinematic-review.js captured 27 stages, both walls in stages 1–6 and four other screen sizes. Full gate 170/170. 708 offline images, 12.1 MiB and 2.95 full / 2.92 minimum overdraw.

Next — Begin the paced gameplay work while completing boss effects and gear. Save fresh matrix with npm run baseline -- --label cinematic-after. Film with node tools/cinematic-review.js --film after visual review.

Historical handoff in docs/archive/pre-cinematic-handoff.md.
