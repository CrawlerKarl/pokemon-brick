# CAMPAIGN MATRIX — ELEMENTS-V1-PHONE

Generated 2026-12-13T00:59:04.212Z at `090c75c732` by `npm run baseline -- --label elements-v1-phone`.
Deterministic fixtures: seeded `DEV.launch` + a state-derived autopilot stepping `update(1/60)`.
Full per-scenario `DEV.report()` payloads: `docs/baselines/matrix-elements-v1-phone.json`.

Determinism check (same seed, same bot, DEX-isolated): **SKIPPED (FILTERED RUN)** — null vs null

## Finales — campaign sweep (junkie · normal · progressive build)

| stage | cleared | duration | boss equivalents | progress share | active-threat share | channels open/broken | KOs |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L3 | yes | 37.2s | 3.24 | 98% | 100% | 1/0 | 0 |
| L6 | yes | 29.9s | 2.63 | 53% | 59% | 1/1 | 0 |
| L9 | yes | 49.7s | 1.73 | 97% | 100% | 1/1 | 0 |
| L12 | yes | 127.6s | 4.92 | 98% | 100% | 1/1 | 1 |
| L15 | yes | 45.6s | 2.40 | 100% | 100% | 1/1 | 0 |
| L18 | yes | 17.5s | 1.43 | 90% | 95% | 1/0 | 0 |
| L21 | yes | 52.8s | 1.09 | 98% | 98% | 1/1 | 0 |
| L24 | yes | 168.1s | 8.87 | 100% | 100% | 3/1 | 3 |
| L27 | yes | 81.7s | 4.66 | 98% | 100% | 2/1 | 1 |

## Non-boss stages — campaign sweep

| stage | cleared | duration | kills | dmg out | dmg out/s | progress share | heat lockout | KOs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| L1 | yes | 21.8s | 18 | 36.0 | 1.7 | 89% | 0% | 0 |
| L2 | yes | 16.8s | 14 | 28.0 | 1.7 | 89% | 0% | 0 |
| L4 | yes | 16.5s | 23 | 73.0 | 4.4 | 85% | 0% | 0 |
| L5 | yes | 14.1s | 25 | 50.3 | 3.6 | 87% | 0% | 0 |
| L7 | yes | 14.1s | 24 | 69.9 | 5.0 | 87% | 0% | 0 |
| L8 | yes | 22.0s | 34 | 96.8 | 4.4 | 100% | 0% | 0 |
| L10 | yes | 43.0s | 79 | 289.8 | 6.7 | 96% | 0% | 0 |
| L11 | yes | 22.8s | 50 | 224.5 | 9.8 | 84% | 0% | 0 |
| L13 | yes | 34.2s | 55 | 284.4 | 8.3 | 89% | 0% | 0 |
| L14 | yes | 24.5s | 55 | 324.7 | 13.3 | 86% | 0% | 0 |
| L16 | yes | 17.4s | 55 | 365.3 | 21.0 | 80% | 0% | 0 |
| L17 | yes | 32.8s | 82 | 452.1 | 13.8 | 89% | 0% | 0 |
| L19 | yes | 44.0s | 90 | 890.2 | 20.2 | 90% | 0% | 0 |
| L20 | yes | 33.5s | 94 | 906.9 | 27.1 | 87% | 0% | 0 |
| L22 | yes | 30.8s | 112 | 1156.7 | 37.6 | 82% | 0% | 0 |
| L23 | yes | 29.2s | 114 | 1232.6 | 42.2 | 82% | 0% | 0 |
| L25 | yes | 34.5s | 110 | 1472.4 | 42.7 | 84% | 0% | 0 |
| L26 | yes | 32.9s | 131 | 1658.3 | 50.4 | 81% | 0% | 0 |

## BUDGETS (AFT-021 — the approved bands)

**RED — 2 hard violation(s):**
- ✗ A-sweep-J07: non-finale cleared in 14.1s (<19s floor)
- ✗ A-sweep-J16: non-finale cleared in 17.4s (<19s floor)

7 target-band warning(s):
- ⚠ A-sweep-J05: 14.1s outside the 15–26s opening-act target band
- ⚠ A-sweep-J11: 22.8s outside the 26–48s mid-act target band
- ⚠ A-sweep-J14: 24.5s outside the 26–48s mid-act target band
- ⚠ A-sweep-J20: 33.5s outside the 34–65s late-act target band
- ⚠ A-sweep-J22: 30.8s outside the 34–65s late-act target band
- ⚠ A-sweep-J23: 29.2s outside the 34–65s late-act target band
- ⚠ A-sweep-J26: 32.9s outside the 34–65s late-act target band

## ANOMALIES

- A-sweep-J12: 1 knockout(s), build burned and wave retried
- A-sweep-J24: 3 knockout(s), build burned and wave retried
- A-sweep-J27: 1 knockout(s), build burned and wave retried

## Harness normalizations & known leaks

- `G.time = 0` after every launch: `resetRun` does not reset the page-lifetime clock, and boss volley geometry reads it (`update.js` — `rot = G.time * 0.7`; `const a = G.time + i * ...`), so cross-launch reproducibility requires normalizing it. This is a genuine game-side determinism leak (RNG stream is seeded and clean; shot GEOMETRY drifts with page age) — documented here rather than patched.
- Hit-stop frames (`G.freeze`) are zeroed each bot frame (run-suite storm convention): sim time excludes hit-stop.
- Trial launches auto-bank one seeded upgrade per level travelled; probe grants land on top. Families needing marginal comparisons (E, G) share one seed so the banked base is identical; each scenario's `buildAtStart` in the JSON records the full starting build.
- The determinism pair snapshots/restores DEX/DEXS: catch-ball drops branch on `!DEX.has(id)`.
- Affinity satellite stacks are granted by direct `G.stacks` writes (DEV.grant only routes the base orb/ice/bell trio; `AFFINITY_SATELLITES` is outside its `WEB_SATELLITES` lookup).
