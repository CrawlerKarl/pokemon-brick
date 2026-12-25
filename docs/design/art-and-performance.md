# Art, motion and performance

Karl's standard: creatures "should move like a living creature, not a still picture sliding across the screen", and nothing
should look flat.

## Judging it

- Look at play size on a phone: `node tools/shot.js --vp 412x775`. Use `--film out.png` for creature motion.
  Ten near-identical frames is a failure, however good the large preview looks.
- `gallery.html` shows every projectile on light and dark with its true hit size. Check it after any projectile change,
  also with `?skin=aetherfall`.
- The preview pane pauses when it loses focus, so judge from `shot.js` frames.
- Its autopilot is for looking, never evidence of balance.

## Creatures

- AETHERFALL creatures are lit from the top left in screen space and posed on skeletons (`js/aetherlife.js`). This is off
  for Pokémon (`livingArtOn()`), whose drawing stays as it is.
- A creature on a skeleton skips the whole-sprite sway and breathing. Never stack both.
- Behavior drives the limbs: effort, dives, wind-up, flinch and looking at the player. It reads the simulation and
  writes nothing back. Riders in formation stay in step with their squad.
- Posing happens before drawing, in one atlas per frame. When space runs out every tile shrinks; none falls back to a
  still picture. `drawBricks` decides how a boss is routed, because `bareMon()` is false for bosses.
- Dark creatures get a lighter contour and a pale backlight. Never put a dark shadow behind a dark sprite.
- Tint with `source-atop`. `lighter` also paints transparent pixels and shows the sprite's box.
- Hits flash the creature's own silhouette, with recoil and squash in drawing only (`br.kx`, `br.ky`). Do not paint a shape
  over its middle.
- `br.flash` also decides piercing hits, so it fades in `update()` and drawing only reads it.
- Production art is optional everywhere. Procedural art covers any missing id.
- Sprite motion (`updateSpriteKinematics`) advances in update, with facing held briefly so it does not flicker.

## Shots

- AETHERFALL enemy shots are baked volumes with a white core, a dark outline and a light that stays put as the shot turns
  (`litShotSprite`). Player bolts use the relic art, so the two sides never look alike.

## Scenery

- `docs/REALM_LOOK_GUIDE.md` sets the look and brightness limits for each realm. A realm's flight scenery is one painter in
  `FLIGHTSCAPES` plus `FLIGHT_WEATHER`. A realm without one uses its painted plate (`js/realms.js`).
- The middle of the screen stays calm. Only the far layer may enter it. Scenery is never brighter or more saturated than
  the creatures.
- STARFIGHTER flies over a dark stage. Do not put a bright daytime sky behind the actors.
- Scenery uses its own seeded generator, never `gameRand`. Flight scenery bakes also avoid `Math.random`.
- In flight `bgGen` carries an extra 100, so read the stage from `G.level`. The Sovereign's silhouette is baked into the flight
  wash and is not a layer of its own.
- All scenery goes through `drawSceneryLayers`, which the lowest quality level also bakes into one still plate.
- `js/cinematic.js` is presentation only.

## Performance

- A phone is slowed by full-screen painting more than by JavaScript. The gate counts gradients, blurs and painted screens
  per frame and fails over budget. Bake a new full-screen wash into an existing layer.
- Bake effects once: `shotSprite`, `auraSprite`, `glowSprite`, `glintSprite`, `getSilhouette`, `aetherRelicBake`. One line
  of per-shot blur in one edition once caused a boss-fight slowdown the gate missed, so an edition with its own
  drawing needs its own storm test.
- `effectsLevel()` lowers quality from both work time and real frame timing. Lower levels may thin decoration. They never
  remove enemy shots, warnings, hit feedback, objectives, the ship, boss health or controls, and never change
  the simulation. The lowest resolution applies only at a device pixel ratio of 2 or more, or text goes soft.
- `paceSkip` draws every second beat on screens above 100 Hz for an even 60 frames. `?fps` shows the readout; ask Karl
  for it before guessing about phone speed.
- Caps on flyers, squads, particles and rings protect readability as well as speed. The ball and the ship must never
  get lost.
- `node tools/profile-boss.js` replays a throttled phone boss fight with time per drawing function.
