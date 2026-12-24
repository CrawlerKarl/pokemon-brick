---
name: balance
description: Measure and tune game balance with the autopilot matrix. Use when changing damage, health, heat, pacing, stage length, boss work, upgrades or difficulty, or when a baseline budget fails.
---

# Balance

`npm run baseline -- --label <what-changed>` runs the seeded matrix and exits red when a budget in `evaluateBudgets`
(`tools/run-baseline.js`) breaks. Always pass `--label`. A filtered run without one overwrites the committed history in
`docs/baselines/`; restore it with `git checkout -- docs/baselines`.

## Choosing a run

| Question | Run |
|---|---|
| One group of cells | `BASE_ONLY=<text>[,<text>] npm run baseline -- --label <x>` |
| A phone, which is what Karl plays on | `BASE_VP=412x775 BASE_QUERY=touch BASE_ONLY=A-sweep-J` |
| ORBIT JUNKIE | `BASE_SKIN=junkyard` |
| Is it only this seed? | `BASE_SEEDX=-b`, `-c`, `-d` |
| Ordinary BREAKER stages | not covered; use the probe in the AFT-027 entry of `docs/IMPLEMENTATION_LOG.md` |

Measure layout, crowd and pacing changes at 1280x900 and at 412x775. Early stages swing by half from seed to seed, so probe more
than one seed.

## Reading a result

- Compare with the same cells on the unchanged code before tuning. A red cell may already have been red.
- Late cells do not respond in a straight line to small changes. Treat one three-seed median moving by less than about
  10% as noise.
- Tune from targeted runs of the affected cells, then finish with one full run.
- The deviations written beside the budgets in the code are deliberate: the scaled BREAKER bot band, the seven-seed
  path medians, the named late outliers, the knockout-attempt limit. Change one only with new evidence.
- The bot is not a person. Its times cannot settle how the first five minutes feel.

## Traps with a history

- `FINALE_WORK` and `FINALE_WORK_MODE` multiply. Change them together.
- Raising late flight Sovereigns beyond their current work sent weak builds into 12 to 25 knockouts. Realms 7 to 9 need nine
  continuous journeys of evidence before going up.
- Answer an elements effect in `FINALE_WORK_MODE_RING`, never in the shared row.
- Any finale work change also raises the matching BOSS RUSH revision.
- Known and accepted: weak builds spend three to four minutes on some realm 8 and 9 stages.

In the pull request, list each number changed, its old and new value, and the matrix result before and after.
