// node laststar/tools/balance.js [runs] [skill] [realm]: bots play whole runs, prints pace per realm.
global.LS = {}; const p = require('path'), fs = require('fs'), vm = require('vm');
for (const f of ['core', 'data', 'sim', 'bosses']) vm.runInThisContext(fs.readFileSync(p.join(__dirname, '../js', f + '.js'), 'utf8'), { filename: f });
const S = LS.S, runs = +process.argv[2] || 3, skill = +(process.argv[3] || 0.7), from = +(process.argv[4] || 0);
for (let r = 0; r < runs; r++) {
  let sd = 1000 + r; Math.random = LS.rng(sd);
  S.H = 890; S.auto = 1; S.times = []; S.hits = 0; S.start({ seed: sd, vessel: r % 6, realm: from }); const bot = LS.bot(skill); LS.input.touch = false;
  let real = 0, last = 0, realm = S.realm, log = [], cards = [], hits0 = 0, maxShots = 0, maxE = 0, evc = {}, bossAt = 0, picks = 0, ko = 0, heat = 0, hn = 0;
  while (real < 2400) {
    real += 1 / 60; if (S.cards) { const i = LS.botPick(S.cards), c = S.choose(i); picks++; cards.push(c.key + (c.rank > 1 ? c.rank : '') + '@' + S.play.toFixed(0)); continue; }
    bot(1 / 60); S.evN = 0; S.update(1 / 60); for (let i = 0; i < S.evN; i++) evc[S.ev[i].k] = (evc[S.ev[i].k] || 0) + 1;
    if (!isFinite(S.stars[0].x + S.ship.x)) throw new Error('NaN at ' + S.play);
    maxShots = Math.max(maxShots, S.shots.n); maxE = Math.max(maxE, S.E.length); heat += S.rally; hn++;
    if (S.phase === 'warp' && realm === S.realm && S.pt < 0.02) { }
    if (S.realm !== realm || S.mode === 'win') { log.push(`R${realm + 1} ${(S.play - last).toFixed(0)}s boss ${(S.times.at(-1) || 0).toFixed(0)}s L${S.level} hit${S.hits - hits0} sh${maxShots} e${maxE} ral${(heat / hn).toFixed(0)}`); last = S.play; realm = S.realm; hits0 = S.hits; maxShots = maxE = heat = hn = 0; }
    if (S.mode === 'win') break; if (S.mode === 'over') { ko++; if (ko > 12) break; log.push('KO@' + S.phase + S.wave); S.mode = 'play'; S.retry(); last = S.play; realm = S.realm; hits0 = S.hits; }
  }
  if (process.env.Q) console.log(`${LS.VESSELS[r % 6].name.padEnd(13)} ${S.mode} ${(S.play / 60).toFixed(1)}m kos ${ko} hits ${S.hits} best ${S.best} | ${log.map(l => (l.match(/^R\d (\d+)s boss (\d+)s.*hit(\d+)/) || [0, l, '', '']).slice(1).join('/')).join(' ')}`); else console.log(`\n== run ${r} ${LS.VESSELS[r % 6].name} ${S.mode} ${(S.play / 60).toFixed(1)}min score ${S.score} best rally ${S.best} kos ${ko}\n` + log.join('\n') + '\n' + cards.join(' ') + '\n' + JSON.stringify(evc));
}
