---
name: creature-art
description: Add or replace AETHERFALL creature, vessel, boss or weapon art, or edit creature skeletons. Use when new files land under art/aetherfall-production or when changing art/rigs.
---

# Creature art

Masters are 1254 px files in `art/aetherfall-production/sprites/source`. They are Karl's work: ask before deleting or rewriting any.

## New or changed art

```
python3 tools/build-aetherfall-previews.py   # 320 px portraits and radiants
python3 tools/build-aetherfall-reveals.py    # 512 px boss portraits
npm run art-overrides                        # the map the game loads
npm run verify-assets
```

- Files are named `af-<id>-<slug>.png`. A partial set is safe because procedural art covers the gaps.
- Backgrounds use two key colors, green and magenta. Let `detect_chroma()` read it from the frame. Assuming green left 12
  vessels on a solid block.
- Match previews and reveals to the framing of that id's own final (`final_subject_ratio`). One ratio for all made ships grow on
  screen when the large art loaded.
- Update the expected count in the gate's `standalone art package` step if the number of shipped files changed.

## Skeletons

Follow `art/rigs/RIGGING_GUIDE.md`. After any edit run `node tools/rig-limits.js <id>` and then `node tools/build-rigs.js`.
Never edit `js/*.generated.js` by hand.

- Use a phase offset of 0.5 to mirror a side. A negative `amp` is invalid.
- Judge the motion in play with `node tools/shot.js --vp 412x775 --film out.png`, not from the large filmstrip.
- A wing painted folded against the body can only flutter. A real flap needs new art, so say that instead of raising numbers.
