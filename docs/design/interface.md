# Interface, text and touch

Karl plays with a thumb on the screen. The middle and bottom are under a hand during play, small grey text is hard to
read, and words are the first thing to cut.

## Building a screen

- Use the kit at the top of `js/render.js` (`UI` colors, `uiPanel`, `uiButton`, `uiChip`, `uiSheet`): dark lit panels,
  a thin edge, one solid main action, gold for rewards, red for danger only.
- Karl asked that "every single button has some animation, every time the screen changes there's some
  transition, and not much is flat". A key sits on a 2 px lip and travels when pressed. Karl turned down heavy drop
  shadows under buttons.
- A new surface registers its taps (`uiHit`, `uiTouch`), its place in `uiSurfaceKey`, and an entrance. Live combat is one
  surface with no transitions inside it.
- Transitions are off in `?dev` (unless `?motion`), in the suite, with reduce-flash or reduced motion, and in frozen
  screenshots, so tests see settled frames.
- Overlays register with `claimSurface`. No two overlap, and at most one creature carries a nameplate.
- Apply all four safe-area insets (`SAFE_T/L/R/B`).
- `resize()` drops the top inset when browser bars already cover it. Without that the HUD floats low in Android browsers.

## Text

- Code asks for Orbitron everywhere. `typeResolve` in `js/setup.js` swaps small sizes to the device's own font, because
  Orbitron closes up when small. Never name the small font in drawing code.
- Phone enlargement and TEXT SIZE use that same single point. Do not add a second scaling path, and never read
  `ctx.font` back; use `save` and `restore`.
- `fitLabel` shrinks to a floor and then shortens with an ellipsis. Text that must be read uses `fitLabelWrap`. If it
  does not fit, give it room; do not lower the floor.
- Secondary greys must stay readable on the lightest panel. The suite checks the contrast.
- Before adding a second line to a control, see whether the screen works without it.

## In play

- Routine feedback is light, not words: `glanceFx`, `shimmerFx`, `cueActor`, `crackFx`, `tickFx` and `effMark`. Text is
  for instructions, objectives, score, combo tiers and real warnings.
- Name an upgrade trigger once per run through `procName`. Add score text with `addScoreFloater`, which merges bursts.
- Cards go through `setAnnounce`, which orders them by kind. During play they become the docked card at the left, whose
  position is shared with notices. Only a hero card may use the center, and only while enemy fire is held.
- `clearAnnouncements(keepKinds)` clears cards at a launch. A hero card may not stay longer than the pause in enemy fire
  that covers it.
- On tall touch screens anything to read goes in the lane under the HUD (`uiTopLaneY()`).
- Player health is one component. Never add a second life display. The build strip is the build's one home.
- The FIRE pad always names its state.
- Matchups show on the creature: gold for strong, a grey shield for weak.
- Screen flashes go through `flashFx`. Red means the player was hurt and nothing else.
- `drawAnnounce` waits while the game is paused or a reveal is running.

## Tips

- A lesson pauses the game once, ever, and waits for a tap (`fieldGuideFrame`). None appear in the first stage, at most
  one per stage, and at least 40 seconds of play apart. The tips setting is on by default.
- Other cards hold long enough to read (`readHold`).

## Touch, vibration and accessibility

- Left-handed mode mirrors the lower pads only. Pause always stays at the upper right.
- Vibration is for essential moments only: `hapticGate` in `js/setup.js` allows interface, charge, warning, damage,
  success and ability kinds, with a shared cooldown. Hits, kills and pickups are silent on purpose, because a strong
  build made the phone buzz without stopping.
- Every accessibility option changes nothing at its default.
- `cbSafeColor` works by meaning ('hpGood'), never by hex value, because some elements own the same colors. Shape
  carries identity.
- Settings are paged and do not scroll. A new row goes on a page with room or a new page.
- The viewport tests cover six sizes. A new layout must pass all of them.

## Staying alive

- `frame()` catches errors in `update()` and `render()` separately and keeps running. Keep new work inside those
  guards. After a freeze report, ask Karl for the last line of the `?fps` readout.
- The service worker is optional. It must not register under `?dev`, tests, automation or localhost (unless `?sw`),
  and every address stays relative because both sites live in a subfolder.
