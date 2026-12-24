# Music and sound

Nobody can listen in this environment. Render a preview with `node tools/audio-lab.js --song <key> --from chorus --secs 40
--out x.wav` and send it to Karl before a musical change ships. `--mix` prints loudness and harshness for every song.

- All music is original and composed by a deterministic arranger (`buildMusicPattern`). No recordings and no melodies
  that recall a commercial game.
- `ADVENTURE_MUSIC` stays byte for byte the same. The suite checks its hash and the public build rewrites text in it. To
  change how AETHERFALL sounds, edit the `AETHER_SCORE` overlay.
- Karl likes warm sound: "not so plinky, more musical", and not piercing. EMBERWAKE is the model. AETHERFALL melodies use
  the patches in `AETHER_WARM`, with a soft top end and no bells, plucks or chimes.
- A new song needs a `MUSIC_SONGS` entry with intro, verses, bridge and choruses in a 60 to 90 second loop. The suite
  checks its structure.
- The title song is a player setting (`SETTINGS.menuSong`, `TITLE_SONGS`). Store it only when the player picks one, and
  never rename a song key.
- `bossMusicHeat()` is the only link from boss phase to music. Keep it pure, and keep `buildMusicPattern` unaware of phases.
- Menus use their own sounds (`SFX.uiKey`, `uiSelect`, `uiOpen` and the rest). `SFX.power` is for rewards. Shooting down a
  shot uses the quiet `SFX.intercept()`.
