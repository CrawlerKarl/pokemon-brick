// One self-contained page: node tools/build.js out.html
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), rd = (f, e = 'utf8') => fs.readFileSync(path.join(R, f), e);
const css = rd('style.css').replace(/url\((fonts\/[^)]+)\)/g, (m, f) => `url(data:font/woff2;base64,${rd(f, 'base64')})`);
const html = rd('index.html')
  .replace('<title>FALLSONG</title>', () => '<title>FALLSONG</title>\n<meta name="claude:search" content="FALLSONG is a 3D one-thumb arcade game. You dive through seven worlds, mark targets by sweeping a ring over them, and let go to fire; every hit plays a note of the song. Free seven giants and collect powers that fuse.">')
  .replace(/<script>if\(location\.search\.includes\('peek'\)\).*?<\/script>'?\)?<\/script>|<script>if\(location\.search\.includes\('peek'\)\).*$/m, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (m, f) => `<script>\n${rd(f).replace(/<\/script/g, '<\\/script')}</script>`);
if (/src="js|tools\/bot/.test(html)) throw new Error('something was left out of the page');
fs.writeFileSync(process.argv[2], html); console.log((html.length / 1024).toFixed(0) + ' KB');
