---
paths:
  - "js/render.js"
  - "js/update.js"
  - "js/state.js"
  - "js/input.js"
  - "js/data.js"
  - "js/config.js"
  - "js/setup.js"
  - "js/main.js"
---

These files hold every system. Before changing how something behaves, read the page for that area in `docs/design/`:

- `combat.md`: weapons, enemy shots, flocks, shields, modes
- `encounters.md`: `buildLevel` stages, rounds, objectives, bosses, finales, knockouts
- `progression.md`: hands, Forge, paths, web, checkpoints, build strip
- `interface.md`: menus, HUD, text, cards, touch, vibration, frame errors
- `art-and-performance.md`: sprites, scenery, effects, quality levels, frame rate

Simulation draws from `gameRand()`, drawing never does, and drawing never writes state that play reads.
