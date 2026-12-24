LAST STAR is a separate game with its own engine, rules and storage (`laststar.v1`). `DESIGN.md` in this folder holds its design and
the rules learned from play; read it before changing the game.

- Nothing here imports from `../js/`, and nothing there imports from here.
- `js/sim.js` and `js/bosses.js` never touch the page, so bots can play them in Node. View and audio only read them.
- The main `npm test` barely covers this folder. Use `Q=1 node laststar/tools/balance.js 6 0.5` for whole runs,
  `powers.js` for each power, `rate.js` for time between strikes, `shot.js` for pictures and `listen.js` for songs.
- It is the front page of the public site.
