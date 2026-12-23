// One self-contained page: node laststar/tools/build_single.js out.html
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8'), b64 = f => fs.readFileSync(path.join(root, f)).toString('base64');
let h = rd('index.html'); const css = rd('style.css').replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`);
h = h.replace('<link rel="stylesheet" href="style.css">', () => `<style>${css}</style>`);
const data = Object.fromEntries(fs.readdirSync(path.join(root, 'assets')).filter(f => f.endsWith('.webp')).map(f => [f.slice(0, -5), b64('assets/' + f)]));
let first = true; h = h.replace(/<script src="(js\/[^"]+)"><\/script>/g, (_, f) => { const s = `<script>${rd(f).replace(/<\/script/g, '<\\/script')}</script>` + (first ? `\n<script>LS.DATA=${JSON.stringify(data)}</script>` : ''); first = false; return s; });
if (/(src|href)="(?!data:)/.test(h.replace(/<script>[\s\S]*?<\/script>/g, ''))) throw new Error('something still points outside the page');
fs.writeFileSync(process.argv[2], h); console.log(process.argv[2], (h.length / 1e6).toFixed(1) + ' MB');
