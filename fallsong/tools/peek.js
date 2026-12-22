// Headless look at one moment: node tools/peek.js out.jpg "<setup js using sim,view>" [WxH] [frames] [secs]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const [out, js = '', vp = '412x860', secs = '3'] = process.argv.slice(2), [w, h] = vp.split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() !== 'debug' && !/GPU stall|GL Driver/.test(m.text())) console.log(m.text()); });
  await p.addInitScript(() => { window.__KEEP = true; window.__MANUAL = true; });
  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?peek');
  await p.evaluate(js => { window.PEEK(js); }, js); await p.evaluate(() => document.fonts.ready);
  const T = secs.split(',').map(Number); for (let i = 0; i < T.length; i++) { await p.evaluate(s => window.PSTEP(s), T[i]); await p.waitForTimeout(450); await p.screenshot({ path: T.length > 1 ? out.replace('.jpg', '-' + i + '.jpg') : out, type: 'jpeg', quality: 90 }); }
  await b.close();
})();
