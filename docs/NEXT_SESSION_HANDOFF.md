# Active work • Aetherfall cinematic overhaul

Read docs/CINEMATIC_OVERHAUL_PLAN.md, docs/CINEMATIC_PROGRESS.md and docs/CINEMATIC_ASSETS.md first. Check git status -sb, git log -6 --oneline and git -C dist-aetherfall status -sb. The newest local checkpoint is the tip of codex/aetherfall-cinematic-overhaul. Keep all interrupted files, including untracked masters. Never restore files blindly. Do not push or publish. Do not run concurrent standalone builds. Earlier handoffs are archived.


## 1 • production renderer

Checkpoint parent 074e8cb. Nine source masters and prompts saved. Rendered conditions, parallax, scene reactions and fallback in js/realms.js. Baseline green 223 scenarios, 1607.7 / 1504.6 / 2599.2s. Fast suite 170/170. Greenspell, Belltower and both walls photographed in .gate-shots/cinematic. Wide projections visibly stretch the horizon.

Next — Create dedicated wide paintings, fix compact HUD and check all nine environments. Run npm test before signing off packaging.

Historical handoff in docs/archive/pre-cinematic-handoff.md.
