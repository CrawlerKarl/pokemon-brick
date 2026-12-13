# CAMPAIGN MATRIX — PACE-STEP5-PHONE

Generated 2026-12-13T00:55:09.136Z at `090c75c732` by `npm run baseline -- --label pace-step5-phone`.
Deterministic fixtures: seeded `DEV.launch` + a state-derived autopilot stepping `update(1/60)`.
Full per-scenario `DEV.report()` payloads: `docs/baselines/matrix-pace-step5-phone.json`.

Determinism check (same seed, same bot, DEX-isolated): **SKIPPED (FILTERED RUN)** — null vs null

## Finales — campaign sweep (junkie · normal · progressive build)

| stage | cleared | duration | boss equivalents | progress share | active-threat share | channels open/broken | KOs |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L3 | yes | 40.4s | 3.24 | 98% | 100% | 2/0 | 0 |
| L6 | yes | 35.0s | 2.63 | 60% | 77% | 1/1 | 0 |
| L9 | yes | 69.1s | 1.73 | 98% | 100% | 1/0 | 0 |
| L12 | yes | 85.3s | 2.40 | 99% | 100% | 2/2 | 0 |
| L15 | yes | 52.2s | 2.37 | 100% | 100% | 1/1 | 0 |
| L18 | yes | 24.1s | 1.40 | 96% | 96% | 1/1 | 0 |
| L21 | yes | 68.0s | 1.08 | 98% | 100% | 1/1 | 0 |
| L24 | yes | 138.5s | 6.78 | 100% | 100% | 3/2 | 2 |
| L27 | yes | 47.8s | 2.32 | 98% | 100% | 2/1 | 0 |

## Non-boss stages — campaign sweep

| stage | cleared | duration | kills | dmg out | dmg out/s | progress share | heat lockout | KOs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| L1 | yes | 17.1s | 18 | 36.0 | 2.1 | 86% | 0% | 0 |
| L2 | yes | 20.4s | 14 | 28.0 | 1.4 | 91% | 0% | 0 |
| L4 | yes | 16.5s | 23 | 73.0 | 4.4 | 85% | 0% | 0 |
| L5 | yes | 14.1s | 25 | 50.3 | 3.6 | 87% | 0% | 0 |
| L7 | yes | 21.2s | 24 | 71.2 | 3.4 | 92% | 0% | 0 |
| L8 | yes | 22.0s | 34 | 86.7 | 3.9 | 100% | 0% | 0 |
| L10 | yes | 19.4s | 35 | 90.4 | 4.7 | 100% | 0% | 0 |
| L11 | yes | 27.6s | 60 | 212.9 | 7.7 | 79% | 0% | 0 |
| L13 | yes | 39.9s | 67 | 391.8 | 9.8 | 86% | 0% | 0 |
| L14 | yes | 24.3s | 54 | 335.5 | 13.8 | 86% | 0% | 0 |
| L16 | yes | 37.9s | 102 | 739.1 | 19.5 | 79% | 0% | 0 |
| L17 | yes | 38.5s | 109 | 672.9 | 17.5 | 91% | 0% | 0 |
| L19 | yes | 42.1s | 90 | 860.9 | 20.4 | 84% | 0% | 0 |
| L20 | yes | 45.4s | 94 | 864.1 | 19.0 | 85% | 0% | 0 |
| L22 | yes | 50.6s | 170 | 1801.5 | 35.6 | 78% | 0% | 0 |
| L23 | yes | 29.0s | 114 | 1175.5 | 40.5 | 81% | 0% | 0 |
| L25 | yes | 55.5s | 170 | 2438.4 | 43.9 | 81% | 0% | 0 |
| L26 | yes | 43.0s | 171 | 2550.1 | 59.3 | 76% | 0% | 0 |

## BUDGETS (AFT-021 — the approved bands)

**GREEN — every hard budget holds.**

9 target-band warning(s):
- ⚠ A-sweep-J05: 14.1s outside the 15–26s opening-act target band
- ⚠ A-sweep-J10: 19.4s outside the 26–48s mid-act target band
- ⚠ A-sweep-J11: 27.6s outside the 30–50s mid-act target band
- ⚠ A-sweep-J14: 24.3s outside the 26–48s mid-act target band
- ⚠ A-sweep-J16: 37.9s outside the 40–62s mid-act target band
- ⚠ A-sweep-J19: 42.1s outside the 48–80s late-act target band
- ⚠ A-sweep-J20: 45.4s outside the 48–80s late-act target band
- ⚠ A-sweep-J23: 29.0s outside the 34–65s late-act target band
- ⚠ A-sweep-J26: 43.0s outside the 48–80s late-act target band

## ANOMALIES

- A-sweep-J24: 2 knockout(s), build burned and wave retried

## Harness normalizations & known leaks

- `G.time = 0` after every launch: `resetRun` does not reset the page-lifetime clock, and boss volley geometry reads it (`update.js` — `rot = G.time * 0.7`; `const a = G.time + i * ...`), so cross-launch reproducibility requires normalizing it. This is a genuine game-side determinism leak (RNG stream is seeded and clean; shot GEOMETRY drifts with page age) — documented here rather than patched.
- Hit-stop frames (`G.freeze`) are zeroed each bot frame (run-suite storm convention): sim time excludes hit-stop.
- Trial launches auto-bank one seeded upgrade per level travelled; probe grants land on top. Families needing marginal comparisons (E, G) share one seed so the banked base is identical; each scenario's `buildAtStart` in the JSON records the full starting build.
- The determinism pair snapshots/restores DEX/DEXS: catch-ball drops branch on `!DEX.has(id)`.
- Affinity satellite stacks are granted by direct `G.stacks` writes (DEV.grant only routes the base orb/ice/bell trio; `AFFINITY_SATELLITES` is outside its `WEB_SATELLITES` lookup).
