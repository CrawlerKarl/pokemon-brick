# Editions, words and elements

One engine runs four editions: `pokemon`, `aetherfall`, `kistorm` and `junkyard` (shown
as ORBIT JUNKIE). `js/skin.js` holds the `SKINS` registry and picks `SKIN` at boot from
`?skin=`, then `SETTINGS.skin`, then `pokemon`.

## What an edition owns

- An edition supplies names, strings, rosters, boss identities, world tables and art
  through `SKIN.*`. The engine owns type keys, matchups, modes, paths, the upgrade web,
  boss mechanics (`BOSS_CHANNELS` pattern and params, `BOSS_STYLE`) and balance numbers.
- `js/data.js` is engine only. Pokémon world data is in `js/pokeworld.js`, which the public
  build replaces with a stub. Shared partner numbers are in `STARTER_KIT`.
- The Pokémon edition uses the original bare storage keys. Every other edition's own state
  goes through `storeKey()`. Settings, music and version are global and never use it.
- A checkpoint stamped by another edition counts as absent.
- Pokémon-only easter eggs gate on the edition but still spend their random draws elsewhere.
- AETHERFALL boss kits copy the engine kits slot for slot. Only identities differ.
- Keep the `[POKEMON-SKIN-START/END]` and `[POKEMON-EGG]` markers. The public build cuts at them.
- `br.poke`, `pkbrk-*`, `mewVmax` and `SKIN.id === 'pokemon'` ship in the public build on
  purpose. They are never visible, and renaming them would fork the engine.
- The paddle's capture-ball hub belongs to Pokémon alone. Other editions get the aether
  gem. When reviewing an edition, check shared drawing code for symbols like this.

## Words

- `typeLabel`, `typeLine`, `typeGlyph` and `typeWord` render types. The partner and pickup nouns come
  from `SKIN.strings`. `SKIN.relicDrops` changes dropped items to relic plates.
- `SKIN.lexicon` is an ordered list of phrase replacements. `applyLexicon` rewrites shared copy
  tables once at boot, touching only shown fields. Text built at runtime wraps `lex()` itself.
  No lexicon means no change, which is the Pokémon presentation.
- Two traps: CHARGE is the held weapon shot, a different system from MEGA, so only a rule that also
  matches MEGA may touch it. Every rule needs word boundaries so OMEGA SERAPH survives.
- In AETHERFALL, MEGA is shown as AETHER SURGE, the `surge` path as CRESCENDO, and the `junkie`
  mode as AETHERFALL. Documents and tests still say STARFIGHTER for that mode.

## AETHERFALL's five elements

- Karl found 18 types "way too many combinations to learn". The ring is EMBER, GROVE, STONE,
  STORM, TIDE and back to EMBER. Each beats the next (double damage, and that element's light shots
  bounce off you) and is weak to the one before it (a quarter). Everything else is even.
- `SKIN.elementFamilies` maps the 18 engine keys onto the five. Ask matchup questions only through
  `typeBeats`, `typeResists`, `typeBeatsList`, `typeWeakList` and `typeCounters`. They fall back
  to the classic charts for Pokémon, so never read `EFFECTIVE` or `RESIST` directly.
- Every enemy drawing path calls `drawEnemyBadge`. Badges carry shape as well as color, and a new
  glyph must be a solid silhouette. Gold means good for the player, which is why STORM is violet.
- Stage 1 hides element UI, but the damage rule is already live, so hiding it cannot change a seed.

## Partner vessels and the LIGHT/DARK oath

- The oath grows with the vessel's form through the `OATH_CH` channels: a small mark at form I,
  unmistakable at form III. LIGHT's radiant art is earned at form III.
- The vessel-select hull is always neutral. The oath appears once sworn, and never hides which
  vessel was picked. FLY UNSWORN (`SETTINGS.affinity = 'none'`) is a real choice and gets no oath art.
- The oath changes only which satellite trio fills empty offers (`activeSatellites()`).
- Pikachu is deliberately overpowered and becomes Raichu in region 5.

## Home, chooser and setup

- The game opens on the edition chooser (`js/chooser.js`), once per tab and again from the edition
  pill. `?skin=`, `?dev`, the suite and automation skip it; `?skins` forces it. A new
  `SKINS` entry gets a card automatically. An edition's `cover()` runs under any edition, so it may not
  read `SKIN`.
- The home screen gives its whole content area to the flight game. BREAKER, BLASTER and the daily run
  open from the Vault. Karl asked for one game on this screen, so do not bring the three doors back.
- PLAY calls `quickPlay` and starts at once with the last vessel, oath and difficulty. No screen may
  go between PLAY and the fight. Vessel, difficulty and practice sit behind the chip in the scene.
- `menuLayout` and `setupLayout` are shared by drawing and tapping.
- A new player sees four archetype cards, FLY SOLO and BROWSE ALL 18. Returning players see
  the full grid: one detail panel, three named shelves, and NO PARTNER as a quiet chip.
- The public site's plain address opens LAST STAR. Any link or reload that must reach an edition needs
  `?skin=` or `?skins`.

## KI STORM (`js/kistorm.js`, `kiart.js`, `kiworld.js`)

- It adopts every AETHERFALL rule and number through `adoptAetherfall`. These files may change
  only names, copy, colors and art. The suite compares the numbers.
- It is an homage to fighting anime with an original cast. Never move a design, world or line toward a
  known show. No orange star orbs: pickups are cut wish stones.
- Five heroes, one per element, each growing that element over three forms. Karl asked for "only a
  few choices". The edition opens on the heroes, and one tap on a hero starts the fight.
- An edition that draws its own actors or worlds uses `skinArt(hook)`. Leftover shared phrases go in
  `COMMON`, applied by `installScreenVoice`. Figures are baked by `KiArt.frame`.

## ORBIT JUNKIE (`js/junkyard.js`, `js/junkstories.js`)

- An homage to the 1995 Space Junkie on AETHERFALL's rules, with its own ordinary flight waves: one
  small species per wave, moving in lines over black, a ship fixed at the bottom, and gun temperature.
  Finales, upgrades and free flight stay AETHERFALL's.
- Empty space is the look. Riders carry `flight.free` and skip the separation solver, so the path must
  provide the spacing. `seatChain` picks a gap that threads a curve that crosses itself.
- Waves are a pure function of `G.encounter.t` and never call `gameRand`. The first flight of each slot
  follows one of the original's fourteen waves.
- Ordinary waves have no explanation cards, conditions, armor or matchup marks.
- Art is smooth and lit, never pixel art and never traced. Only the status font is bitmap.
- Later stages grow through more flights, `waveFire(lvl)`, gold-ringed captains and diving attacks, not
  a denser screen. Test with `BASE_SKIN=junkyard`.
- Worlds are presentation only, so one balance run covers all of them. `JUNK_WORLDS` can add
  a private pack. Never put that file in `js/`, because the public build copies the whole folder.

## Other games

`laststar/` is a separate game with its own engine and storage. Nothing in `js/` imports from it or
the reverse. The only link is `SIBLING_GAMES` in `js/chooser.js`.
