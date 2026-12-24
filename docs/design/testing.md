# Testing and debugging

- `npm test` runs syntax, assets, the invariant suite (`test.html` in headless Chrome), a boot of every edition, the
  vocabulary scan, the public build, an offline boot, phone scenes and effect storms. Results land in
  `.gate-report.json` and pictures in `.gate-shots/`. `--fast` stops before the public build, `--suite` runs the suite alone, and
  `--scenes <edition>` runs one edition's scenes and storms.
- The gate cannot feel a slow player, an untouched screen or a very full build. When Karl says something felt wrong,
  look for what the harness never does before trusting a green result.
- Write a known failure as `xtest` and turn it into `test` with the fix. An `xtest` left behind is unfinished work.
- Flyer tests choose patterns at random. If one fails, run it a few times before deciding what it means. Flyer against wall is
  strictly zero. Flyer against flyer allows a few one-frame touches.
- A phone scene must prove its named state with `expect`. Adding or removing shipped art changes the expected count in the
  gate's `standalone art package` step.

## Features that sleep under test

Boss reveals, tips, the voyage, the proving shot, the quick pick and merged early results are off in the suite, so
timing tests stay stable. A test opts in with `__SUITE_REVEALS`, `__SUITE_TIPS`, `__SUITE_VOYAGE`, `__SUITE_PROVE`,
`__SUITE_QUICK` or `__SUITE_MERGE` on `window`. A new full-screen interruption needs the same switch. Under `?dev`, tips
need `?tips`, the proving shot needs `?prove` and transitions need `?motion`.

## Reaching a state

- `?dev&level=14&mode=junkie&diff=normal&seed=S` opens a seeded trial, or use `region=&stage=&round=` and
  `upg=arsenal:3`. In the console, `DEV.help()` lists the rest and F9 opens the balance panel.
- `resetRun` puts the ship back at its starting place and clears timers. Without that, a seeded launch depends on the run
  before it.
- To step the game by hand, loop `update(1/60)` and set `mouseX` and `lastMouseY`. `G.freeze = 999` holds a frame.
- `?touch` turns on touch controls on a desktop. `?fps` shows speed, `?pace` shows upgrade timing, `?zones` draws the safe
  areas. `node serve.js` serves the game on port 8741, or `PORT`.
