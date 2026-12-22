# AGENTS.md — rules for any AI working on this game

Read this first, then `CLAUDE.md` (the full invariants) and
`docs/NEXT_SESSION_HANDOFF.md` (current status). These rules apply to every
assistant, whatever tool you run in.

## Where to work

- **All source changes go in `github.com/CrawlerKarl/pokemon-brick`** (this
  repo). It is the workshop and the only source of truth for both editions.
- **Never hand-edit `github.com/CrawlerKarl/aetherfall`.** It is generated
  output: `npm run build-dist` rebuilds it into `dist-aetherfall/` and wipes
  every file except `.git`, so any edit made there is overwritten on the next
  release. That includes the password gate: edit `cloud/` here, never the
  copy in aetherfall. Make the change here, then rebuild.

## How to work

1. Start each task from a fresh `git fetch origin main`, on a new branch cut
   from `origin/main`.
2. Push your branch to GitHub before you finish. Never leave work local-only;
   an unpushed branch is lost work.
3. Open a pull request into `main`. **Do not merge to `main`, push to `main`,
   or release anywhere without Karl's explicit go-ahead.** (Pushing `main`
   here deploys the workshop's Pages site; pushing the aetherfall repo
   deploys the game, including the password-gated family site on
   Cloudflare.)
4. Before asking for review, run both gates and paste both results in the PR:
   - `npm test` — the release gate (~70s, headless Chrome, Node 21+; the dist
     step needs `cwebp`). It must end green.
   - `npm run baseline -- --label <what-changed>` — the balance gate (~4-5
     min). Always pass `--label`; an unlabelled filtered run overwrites the
     committed fixtures in `docs/baselines/` (restore them with
     `git checkout -- docs/baselines`).
5. If you add or remove art, update the expected count in the
   **`AFT-011 standalone art package`** step of `tools/run-suite.js` (it
   counts the production WebPs, realm plates included) and run
   `npm run verify-assets`.
6. List every balance change in the PR with its numbers: damage multipliers,
   Focus/resonance income, boss work (`FINALE_WORK*`), stage timings, and the
   baseline result before and after.
7. Run only one `npm run build-dist` at a time (it takes
   `.dist-build.lock`). Never commit `dist-aetherfall/` to this repo.

## Approved designs — keep them unless Karl asks to change them

- Realm music has **no chime notes** (no chime/glock lead in realm songs).
- The **Dec 12 side cards** (the left-docked toast) and the **realm name
  display** stay as they are.
- **Realm 1's scrolling flyover** (`FLIGHTSCAPES`) stays behind the flight game.
- The **BREAKER ball does not steer itself** — no ball steering or homing.

Everything else in `CLAUDE.md`'s "Design invariants" also holds.
