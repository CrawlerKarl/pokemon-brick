#!/usr/bin/env node
// Rig preview: renders, per sprite id, through the REAL js/aetherlife.js
//   <out>/<id>-grid.png  the art at 512px on a 0–100 coordinate grid (authoring aid)
//   <out>/<id>-rig.png   the grid + every part's polygon, pivot and name
//   <out>/<id>-film.png  8 poses across one animation loop (+ a rest frame first)
// Usage: node tools/rig-preview.js --out DIR [--grid-only] [--rigs DIR] ID [ID...]
//   ids may be numbers (107) or "all". Rigs come from art/rigs/<id>.json
//   (or --rigs DIR). Drives system Chrome over raw CDP (zero deps, like
//   tools/shot.js).
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const os = require('os');

const root = path.join(__dirname, '..');
const finals = path.join(root, 'art', 'aetherfall-production', 'sprites', 'final');
const args = process.argv.slice(2);
let out = null, gridOnly = false, rigDir = path.join(root, 'art', 'rigs'), frames = 8;
const ids = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--out') out = args[++i];
  else if (a === '--grid-only') gridOnly = true;
  else if (a === '--rigs') rigDir = args[++i];
  else if (a === '--frames') frames = parseInt(args[++i], 10);
  else ids.push(a);
}
if (!out || !ids.length) { console.error('usage: rig-preview.js --out DIR [--grid-only] ID...'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });

const files = fs.readdirSync(finals).filter(f => /^af-\d+-.*\.png$/.test(f) && !f.includes('radiant'));
const fileFor = {};
for (const f of files) fileFor[parseInt(f.slice(3), 10)] = f;
const list = ids.includes('all') ? Object.keys(fileFor).map(Number) : ids.map(Number);


const CHROME_PATHS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome', '/usr/bin/chromium-browser', '/usr/bin/chromium', '/opt/pw-browsers/chromium',
];
async function openPage() {
  const bin = (process.env.CHROME_BIN && fs.existsSync(process.env.CHROME_BIN)) ? process.env.CHROME_BIN
    : CHROME_PATHS.find(p => fs.existsSync(p));
  if (!bin) throw new Error('no Chrome/Chromium found — set CHROME_BIN');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'rig-preview-'));
  const proc = spawn(bin, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile,
    '--no-first-run', '--no-default-browser-check', '--mute-audio', '--no-sandbox', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((res, rej) => {
    let buf = '';
    const to = setTimeout(() => rej(new Error('chrome did not expose DevTools in 20s')), 20000);
    proc.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(to); res(m[1]); } });
    proc.on('exit', c => { clearTimeout(to); rej(new Error('chrome exited early (' + c + ')')); });
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
  let n = 0; const pending = new Map();
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
  });
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
    const id = ++n; pending.set(id, { res, rej });
    ws.send(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params }));
  });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const evaluate = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }, sessionId);
    if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text);
    return r.result.value;
  };
  const close = () => { try { proc.kill('SIGKILL'); } catch (e) {} try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {} };
  return { evaluate, close };
}

const limPath = path.join(rigDir, 'limits.json');
const limits = fs.existsSync(limPath) ? JSON.parse(fs.readFileSync(limPath, 'utf8')) : {};
(async () => {
  const page = await openPage();
  await page.evaluate('var SKIN = { id: "aetherfall" }; var SETTINGS = {};\n' + fs.readFileSync(path.join(root, 'js', 'aetherlife.js'), 'utf8') + '\n;window.AetherLife = AetherLife; 1');
  for (const id of list) {
    const f = fileFor[id];
    if (!f) { console.error(`no art for ${id}`); continue; }
    const png = 'data:image/png;base64,' + fs.readFileSync(path.join(finals, f)).toString('base64');
    let rig = null;
    const rp = path.join(rigDir, id + '.json');
    if (!gridOnly && fs.existsSync(rp)) {
      try { rig = JSON.parse(fs.readFileSync(rp, 'utf8')); } catch (e) { console.error(`${id}: bad json: ${e.message}`); continue; }
      // show what SHIPS: the measured travel limits ride each part (tools/rig-limits.js)
      const lim = limits[id];
      if (lim && lim.length === rig.parts.length) rig.parts.forEach((p, i) => { if (lim[i]) p.lim = lim[i]; });
    }
    const fn = async ({ png, rig, id, frames, name }) => {
      const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = png; });
      // stand in for an aetherart canvas: production art, version 1
      const cv = document.createElement('canvas'); cv.width = cv.height = 128;
      cv.getContext('2d').drawImage(img, 0, 0, 128, 128);
      cv.complete = true; cv.naturalWidth = 128; cv._artVer = 1;
      const S = 512, M = 40;
      function gridCanvas() {
        const c = document.createElement('canvas'); c.width = c.height = S + M * 2;
        const q = c.getContext('2d');
        q.fillStyle = '#1b2030'; q.fillRect(0, 0, c.width, c.height);
        // checker under the art so transparency reads
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { q.fillStyle = (x + y) % 2 ? '#262c3e' : '#20263a'; q.fillRect(M + x * 32, M + y * 32, 32, 32); }
        q.imageSmoothingQuality = 'high';
        q.drawImage(cv, M, M, S, S);
        q.font = '12px monospace'; q.textAlign = 'center'; q.textBaseline = 'middle';
        for (let i = 0; i <= 20; i++) {
          const p = M + i * S / 20, major = i % 2 === 0;
          q.strokeStyle = major ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.13)';
          q.lineWidth = 1;
          q.beginPath(); q.moveTo(p, M); q.lineTo(p, M + S); q.stroke();
          q.beginPath(); q.moveTo(M, p); q.lineTo(M + S, p); q.stroke();
          if (major) {
            q.fillStyle = '#ffe28a';
            q.fillText(String(i * 5), p, M / 2); q.fillText(String(i * 5), p, M + S + M / 2);
            q.fillText(String(i * 5), M / 2, p); q.fillText(String(i * 5), M + S + M / 2, p);
          }
        }
        q.fillStyle = '#fff'; q.textAlign = 'left'; q.font = 'bold 13px monospace';
        q.fillText(`${id} ${name}`, M + 4, 12);
        return c;
      }
      const outp = {};
      const g = gridCanvas();
      outp.grid = g.toDataURL('image/png');
      if (!rig) return outp;
      window.AETHERFALL_RIGS = { [id]: rig };
      AetherLife.setEnabled(true); AetherLife.reset();
      // overlay
      const o = gridCanvas(), q = o.getContext('2d');
      const cols = ['#ff5252', '#40c4ff', '#69f0ae', '#ffd740', '#e040fb', '#ff9e40', '#b2ff59', '#18ffff', '#ff80ab', '#ffffff'];
      (rig.parts || []).forEach((p, i) => {
        const col = cols[i % cols.length];
        q.strokeStyle = col; q.fillStyle = col + '33'; q.lineWidth = 2;
        q.beginPath();
        p.poly.forEach(([x, y], j) => { const X = M + x / 100 * S, Y = M + y / 100 * S; j ? q.lineTo(X, Y) : q.moveTo(X, Y); });
        q.closePath(); q.fill(); q.stroke();
        if (p.piv) {
          const X = M + p.piv[0] / 100 * S, Y = M + p.piv[1] / 100 * S;
          q.fillStyle = col; q.beginPath(); q.arc(X, Y, 6, 0, Math.PI * 2); q.fill();
          q.strokeStyle = '#000'; q.lineWidth = 1.5; q.stroke();
        }
        let cx = 0, cy = 0; p.poly.forEach(([x, y]) => { cx += x; cy += y; });
        cx /= p.poly.length; cy /= p.poly.length;
        q.font = 'bold 12px monospace'; q.textAlign = 'center';
        q.lineWidth = 3; q.strokeStyle = '#000';
        const label = `${p.n || i}:${p.m}`;
        q.strokeText(label, M + cx / 100 * S, M + cy / 100 * S);
        q.fillStyle = col; q.fillText(label, M + cx / 100 * S, M + cy / 100 * S);
      });
      if (rig.body && rig.body.piv) {
        const X = M + rig.body.piv[0] / 100 * S, Y = M + rig.body.piv[1] / 100 * S;
        q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.moveTo(X - 9, Y); q.lineTo(X + 9, Y); q.moveTo(X, Y - 9); q.lineTo(X, Y + 9); q.stroke();
      }
      outp.rig = o.toDataURL('image/png');
      // filmstrip: rest + N poses across one loop
      const F = 200, n = frames + 1;
      const fc = document.createElement('canvas'); fc.width = F * n; fc.height = F + 18;
      const fq = fc.getContext('2d');
      fq.fillStyle = '#1b2030'; fq.fillRect(0, 0, fc.width, fc.height);
      const period = rig.period || 1.6;
      const s = F / (1 + AetherLife.PAD * 2) * 0.98;
      for (let i = 0; i < n; i++) {
        fq.save();
        fq.translate(i * F + F / 2, F / 2);
        if (i === 0) fq.drawImage(cv, -s / 2, -s / 2, s, s);
        else {
          AetherLife.begin();
          const ok = AetherLife.drawCentered(fq, cv, id, s, ((i - 1) / frames) * period);
          if (!ok) { fq.fillStyle = '#f44'; fq.fillText('NO RENDER', -30, 0); }
        }
        fq.restore();
        fq.fillStyle = '#ffe28a'; fq.font = '12px monospace'; fq.textAlign = 'center';
        fq.fillText(i === 0 ? 'REST' : `t=${((i - 1) / frames).toFixed(2)}`, i * F + F / 2, F + 10);
        fq.strokeStyle = '#333'; fq.strokeRect(i * F, 0, F, F);
      }
      outp.film = fc.toDataURL('image/png');
      return outp;
    };
    let res;
    try {
      res = await page.evaluate('(' + fn.toString() + ')(' + JSON.stringify({ png, rig, id, frames, name: f.replace(/^af-\d+-|\.png$/g, '') }) + ')');
    } catch (e) { console.error(`${id}: ${e.message}`); continue; }
    const save = (k) => res[k] && fs.writeFileSync(path.join(out, `${id}-${k}.png`), Buffer.from(res[k].split(',')[1], 'base64'));
    save('grid'); save('rig'); save('film');
    console.log(`${id}: ${Object.keys(res).join(' ')}`);
  }
  page.close();
})();
