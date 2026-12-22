# FALLSONG

A self-contained 3D one-thumb game. You dive through seven nested worlds after a song that fell out of the sky. Everything (meshes, clouds, instruments, music) is made in code; the only files loaded are two typefaces.

## Play
- Hold and drag: steer, and sweep the ring over things to mark them. Let go: one shot per mark, and each hit is a note that lands on the beat.
- Let go on the beat for gold: stronger, and it fills the orb faster.
- Full orb: the last giant you freed dives past and marks everything.
- Dark thorns with a white glint cannot be marked. Move out of the red ring.
- Each world has three waves, a gate with three powers after each, then a giant in three phases. A freed giant adds its instrument to the music.
- Two powers at rank 2 fuse.

## Files (loaded in this order, plain scripts)
| File | Owns |
|---|---|
| `js/worlds.js` | world colours, waves, foes, powers, fusions |
| `js/giants.js` | giant poses and weak points |
| `js/sim.js` | all rules. No page access, so it runs in Node. It reports what happened through `sim.ev` |
| `js/gl.js`, `js/mesh.js`, `js/view.js` | renderer, shapes, and the picture of a sim |
| `js/audio.js` | instruments (baked in a worker) and the sequencer. One tune, seven arrangements |
| `js/ui.js`, `js/main.js` | words and buttons; input, saving, frame loop |

## Tools
- `node fallsong/tools/balance.js 6 .6` plays whole runs with a practice bot. It moves all the time, so it is hit less than a person would be.
- `fallsong/tools/strip.sh name "<setup>" "2,5"` takes stills of any moment.
- `node fallsong/tools/live.js outdir 412x860 "<steps>"` drives the real page.
- `node fallsong/tools/build.js out.html` writes the one-file version.
- `?fps` shows speed; `?q=0..3` starts at a set detail level (0 is the best).

Speed: about 10 to 15 draw calls. The game drops detail when frames run long and holds an even 60 on faster screens.
