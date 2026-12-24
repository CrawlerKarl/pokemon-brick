# Active work • Aetherfall cinematic overhaul

Read docs/CINEMATIC_OVERHAUL_PLAN.md, docs/CINEMATIC_PROGRESS.md and docs/CINEMATIC_ASSETS.md first. Check git status -sb, git log -6 --oneline and git -C dist-aetherfall status -sb. The newest local checkpoint is the tip of codex/aetherfall-cinematic-overhaul. Keep all interrupted files, including untracked masters. Never restore files blindly. The public Aetherfall site deploys from the standalone main branch. The workshop is separate. Do not run concurrent standalone builds. Earlier handoffs are archived.

## In review • early weapon merges (2026-12-22)

Branch claude/project-thread-gxbkqi, js/merges.js. Read the top entry of docs/IMPLEMENTATION_LOG.md. Not released. After it merges, build the standalone and check a merged build on the physical Pixel with ?fps.

## Public release • f014882

Checkpoint parent 54d7bf1. Published the verified Aetherfall standalone at https://crawlerkarl.github.io/aetherfall/ on request. GitHub Pages built f014882. All 27 changed files matched, and Chrome touch emulation launched Stage 1 with zero frame errors. The workshop remains local.

Next — Check the physical Pixel using https://crawlerkarl.github.io/aetherfall/?fps and docs/cinematic/REVIEW.md. The 14 soft pacing advisories still apply.

Historical handoff in docs/archive/pre-cinematic-handoff.md.
