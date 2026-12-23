// Is every power worth taking? node laststar/tools/powers.js [seeds] [realm]: one build at a time flies a whole realm, no other cards.
global.LS = {}; const p = require('path'), fs = require('fs'), vm = require('vm');
for (const f of ['core', 'data', 'sim', 'bosses']) vm.runInThisContext(fs.readFileSync(p.join(__dirname, '../js', f + '.js'), 'utf8'), { filename: f });
const S = LS.S, n = +process.argv[2] || 4, only = process.argv[3];
function fly(pw, realm, level) {
  let w = 0, b = 0, h = 0, kills = 0; for (let i = 0; i < n; i++) {
    Math.random = LS.rng(50 + i); S.H = 890; S.auto = 1; S.times = []; S.hits = 0; S.start({ seed: 50 + i, vessel: 0, realm, level }); S.pw = { ...pw }; S.hearts = S.maxH = 99; const bot = LS.bot(0.5); LS.input.touch = false; let t = 0;
    while (t < 400 && S.phase !== 'relight') { t += 1 / 60; S.cardAt = 1e9; bot(1 / 60); S.evN = 0; S.update(1 / 60); } b += S.bossT; w += S.play - S.bossT; h += S.hits; }
  return [w / n, b / n, h / n];
}
const sets = [['none', {}], ...Object.keys(LS.POWERS).flatMap(k => [[k + ' 1', { [k]: 1 }, 1, 4], [k + ' 3', { [k]: 3 }]]), ...Object.keys(LS.FUSIONS).flatMap(k => [[k + ' 1', { [k]: 1 }], [k + ' 3', { [k]: 3 }]])];
for (const [i, [name, pw]] of sets.entries()) { if (i % 3 !== +(process.env.PART || i % 3)) continue; if (only && !name.includes(only)) continue; const a = fly(pw, 3, 10); console.log(name.padEnd(13), 'waves', a[0].toFixed(0).padStart(3), 'boss', a[1].toFixed(0).padStart(3), 'hits', a[2].toFixed(1)); }
