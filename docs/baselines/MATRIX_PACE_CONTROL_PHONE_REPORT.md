# CAMPAIGN MATRIX — PACE-CONTROL-PHONE

Generated 2026-12-12T21:38:04.060Z at `31e79c6d2f` by `npm run baseline -- --label pace-control-phone`.
Deterministic fixtures: seeded `DEV.launch` + a state-derived autopilot stepping `update(1/60)`.
Full per-scenario `DEV.report()` payloads: `docs/baselines/matrix-pace-control-phone.json`.

Determinism check (same seed, same bot, DEX-isolated): **SKIPPED (FILTERED RUN)** — null vs null

## Finales — campaign sweep (junkie · normal · progressive build)

| stage | cleared | duration | boss equivalents | progress share | active-threat share | channels open/broken | KOs |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L3 | yes | 54.4s | 2.96 | 98% | 100% | 1/0 | 0 |
| L6 | yes | 44.1s | 2.57 | 68% | 82% | 1/0 | 0 |
| L9 | yes | 69.1s | 1.73 | 98% | 100% | 1/0 | 0 |
| L12 | yes | 67.5s | 2.46 | 99% | 100% | 2/2 | 0 |
| L15 | yes | 69.1s | 4.80 | 77% | 77% | 1/1 | 1 |
| L18 | yes | 21.3s | 1.43 | 93% | 96% | 1/1 | 0 |
| L21 | yes | 63.6s | 1.09 | 99% | 100% | 1/1 | 0 |
| L24 | yes | 67.3s | 2.26 | 99% | 99% | 2/2 | 0 |
| L27 | yes | 28.7s | 2.33 | 97% | 100% | 2/1 | 0 |

## Non-boss stages — campaign sweep

| stage | cleared | duration | kills | dmg out | dmg out/s | progress share | heat lockout | KOs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| L1 | yes | 22.1s | 23 | 58.0 | 2.6 | 87% | 0% | 0 |
| L2 | yes | 33.8s | 21 | 62.9 | 1.9 | 95% | 0% | 0 |
| L4 | yes | 26.9s | 23 | 73.0 | 2.7 | 97% | 0% | 0 |
| L5 | yes | 13.5s | 26 | 54.3 | 4.0 | 87% | 0% | 0 |
| L7 | yes | 20.5s | 24 | 70.6 | 3.4 | 91% | 0% | 0 |
| L8 | yes | 22.0s | 34 | 88.4 | 4.0 | 100% | 0% | 0 |
| L10 | yes | 43.5s | 97 | 399.4 | 9.2 | 94% | 0% | 0 |
| L11 | yes | 22.0s | 49 | 182.5 | 8.3 | 84% | 0% | 0 |
| L13 | yes | 30.0s | 55 | 320.5 | 10.7 | 88% | 0% | 0 |
| L14 | yes | 24.3s | 54 | 335.5 | 13.8 | 86% | 0% | 0 |
| L16 | yes | 18.2s | 54 | 339.0 | 18.6 | 85% | 0% | 0 |
| L17 | yes | 38.5s | 109 | 672.9 | 17.5 | 91% | 0% | 0 |
| L19 | yes | 46.2s | 90 | 868.3 | 18.8 | 90% | 0% | 0 |
| L20 | yes | 44.1s | 94 | 938.1 | 21.3 | 90% | 0% | 0 |
| L22 | yes | 34.7s | 112 | 1132.7 | 32.6 | 82% | 0% | 0 |
| L23 | yes | 29.0s | 114 | 1175.5 | 40.5 | 81% | 0% | 0 |
| L25 | yes | 32.4s | 110 | 1640.9 | 50.6 | 83% | 0% | 0 |
| L26 | yes | 32.2s | 131 | 1788.9 | 55.6 | 80% | 0% | 0 |

## BUDGETS (AFT-021 — the approved bands)

**RED — 2 hard violation(s):**
- ✗ A-sweep-J05: non-finale cleared in 13.5s (<19s floor)
- ✗ A-sweep-J16: non-finale cleared in 18.2s (<19s floor)

6 target-band warning(s):
- ⚠ A-sweep-J02: 33.8s outside the 20–32s early-act target band
- ⚠ A-sweep-J11: 22.0s outside the 26–48s mid-act target band
- ⚠ A-sweep-J14: 24.3s outside the 26–48s mid-act target band
- ⚠ A-sweep-J23: 29.0s outside the 34–65s late-act target band
- ⚠ A-sweep-J25: 32.4s outside the 34–65s late-act target band
- ⚠ A-sweep-J26: 32.2s outside the 34–65s late-act target band

## ANOMALIES

- A-sweep-J15: 1 knockout(s), build burned and wave retried

## Harness normalizations & known leaks

- `G.time = 0` after every launch: `resetRun` does not reset the page-lifetime clock, and boss volley geometry reads it (`update.js` — `rot = G.time * 0.7`; `const a = G.time + i * ...`), so cross-launch reproducibility requires normalizing it. This is a genuine game-side determinism leak (RNG stream is seeded and clean; shot GEOMETRY drifts with page age) — documented here rather than patched.
- Hit-stop frames (`G.freeze`) are zeroed each bot frame (run-suite storm convention): sim time excludes hit-stop.
- Trial launches auto-bank one seeded upgrade per level travelled; probe grants land on top. Families needing marginal comparisons (E, G) share one seed so the banked base is identical; each scenario's `buildAtStart` in the JSON records the full starting build.
- The determinism pair snapshots/restores DEX/DEXS: catch-ball drops branch on `!DEX.has(id)`.
- Affinity satellite stacks are granted by direct `G.stacks` writes (DEV.grant only routes the base orb/ice/bell trio; `AFFINITY_SATELLITES` is outside its `WEB_SATELLITES` lookup).
