#!/usr/bin/env node
// Rig travel limits: MEASURES, on the real art, how far each rigged part can
// turn before the mesh tears — and writes art/rigs/limits.json, which
// tools/build-rigs.js ships as each part's `lim` (degrees [toward −, toward +]).
//
// Why: a sprite is ONE layer of painted art on a soft mesh. A limb cannot
// slide over its neighbour the way a cut-out would; past some angle the
// cells between them crush (a fold) or stretch (a smear). That angle depends
// on the art — a wing held clear of the body has room, a leg packed against
// its twin has almost none — so it is measured per part and per direction,
// and the runtime (js/aetherlife.js) lets every part move as far as ITS art
// allows: class gains, the behaviour layer's wind-ups, flinches and trailing
// all stop softly at these limits.
//
// Method: through the REAL js/aetherlife.js, each part is held alone at a
// growing angle (AetherLife.probe — the same raw angle pose() limits; a tail
// is also held mid-ripple). A triangle of visible art counts as TORN when it
// folds, or when either principal stretch of its deformation leaves
// 0.33–1.8 (a smear shears without changing area, so area alone misses it).
// The limit is the last angle at which the torn triangles stay within
// max(2, 4% of the part's own).
//
// Usage: node tools/rig-limits.js [ID ...]     (default: every creature rig)
//   then: node tools/build-rigs.js
// Run after ANY rig edit (polygons, pivots, feather) — build-rigs refuses a
// limits entry whose part count no longer matches its rig.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const os = require('os');

const root = path.join(__dirname, '..');
const finals = path.join(root, 'art', 'aetherfall-production', 'sprites', 'final');
const rigDir = path.join(root, 'art', 'rigs');
const outPath = path.join(rigDir, 'limits.json');
const want = process.argv.slice(2).map(Number).filter(n => n > 0);

const fileFor = {};
for (const f of fs.readdirSync(finals).filter(f => /^af-\d+-.*\.png$/.test(f) && !f.includes('radiant'))) fileFor[parseInt(f.slice(3), 10)] = f;
const all = fs.readdirSync(rigDir).filter(f => /^\d+\.json$/.test(f)).map(f => parseInt(f, 10)).filter(id => id >= 100 && fileFor[id]).sort((a, b) => a - b);
const list = want.length ? want.filter(id => all.includes(id)) : all;

const CHROME_PATHS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome', '/usr/bin/chromium-browser', '/usr/bin/chromium', '/opt/pw-browsers/chromium',
];
async function openPage() {
  const bin = (process.env.CHROME_BIN && fs.existsSync(process.env.CHROME_BIN)) ? process.env.CHROME_BIN
    : CHROME_PATHS.find(p => fs.existsSync(p));
  if (!bin) throw new Error('no Chrome/Chromium found — set CHROME_BIN');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'rig-limits-'));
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

// runs in the page: limits for one rig → [[neg, pos] | null, ...] (degrees)
const measure = async ({ png, rig, id }) => {
  const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = png; });
  const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const q = cv.getContext('2d', { willReadFrequently: true });
  q.drawImage(img, 0, 0, N, N);
  cv.complete = true; cv.naturalWidth = N; cv._artVer = 1;
  const al = q.getImageData(0, 0, N, N).data;
  // measure on the rig WITHOUT any previous limits, on the finest lattice
  const bare = JSON.parse(JSON.stringify(rig)); for (const p of bare.parts) delete p.lim;
  window.AETHERFALL_RIGS = { [id]: bare };
  AetherLife.setEnabled(true); AetherLife.reset();
  const m = AetherLife.meshFor(id, cv, true);
  if (!m) return null;
  const idx = m.idx, R = m.rest, nT = idx.length / 3;
  // a triangle carries visible art if ANY of a 3×3 sample of its cell is
  // opaque (a thin tail is narrower than a cell — its centre can be empty)
  const alphaAt = (x, y) => al[(Math.max(0, Math.min(N - 1, y * N | 0)) * N + Math.max(0, Math.min(N - 1, x * N | 0))) * 4 + 3];
  const opaque = new Uint8Array(nT), inv = new Float32Array(nT * 4);
  for (let t = 0; t < nT; t++) {
    const a = idx[t * 3], b = idx[t * 3 + 1], c = idx[t * 3 + 2];
    const x0 = Math.min(R[a * 2], R[b * 2], R[c * 2]), x1 = Math.max(R[a * 2], R[b * 2], R[c * 2]);
    const y0 = Math.min(R[a * 2 + 1], R[b * 2 + 1], R[c * 2 + 1]), y1 = Math.max(R[a * 2 + 1], R[b * 2 + 1], R[c * 2 + 1]);
    let on = 0;
    for (let sy = 0; sy < 3 && !on; sy++) for (let sx = 0; sx < 3; sx++) if (alphaAt(x0 + (x1 - x0) * (sx + 0.5) / 3, y0 + (y1 - y0) * (sy + 0.5) / 3) > 140) { on = 1; break; }
    opaque[t] = on;
    // inverse of the rest edge matrix [e1 e2]
    const e1x = R[b * 2] - R[a * 2], e1y = R[b * 2 + 1] - R[a * 2 + 1], e2x = R[c * 2] - R[a * 2], e2y = R[c * 2 + 1] - R[a * 2 + 1];
    const det = e1x * e2y - e2x * e1y;
    inv[t * 4] = e2y / det; inv[t * 4 + 1] = -e2x / det; inv[t * 4 + 2] = -e1y / det; inv[t * 4 + 3] = e1x / det;
  }
  // TORN = the art in a triangle is visibly damaged: folded over, crushed,
  // or SHEARED (a smear keeps its area — so this reads the deformation's
  // principal stretches, not the area ratio)
  const S_MAX = 1.8, S_MIN = 0.33;
  const torn = (o) => {
    let n = 0;
    for (let t = 0; t < nT; t++) {
      if (!opaque[t]) continue;
      const a = idx[t * 3], b = idx[t * 3 + 1], c = idx[t * 3 + 2];
      const f1x = o[b * 2] - o[a * 2], f1y = o[b * 2 + 1] - o[a * 2 + 1], f2x = o[c * 2] - o[a * 2], f2y = o[c * 2 + 1] - o[a * 2 + 1];
      const m00 = f1x * inv[t * 4] + f2x * inv[t * 4 + 2], m01 = f1x * inv[t * 4 + 1] + f2x * inv[t * 4 + 3];
      const m10 = f1y * inv[t * 4] + f2y * inv[t * 4 + 2], m11 = f1y * inv[t * 4 + 1] + f2y * inv[t * 4 + 3];
      const det = m00 * m11 - m01 * m10;
      if (det <= 0) { n++; continue; }
      const tr = m00 * m00 + m01 * m01 + m10 * m10 + m11 * m11;
      const disc = Math.sqrt(Math.max(0, tr * tr - 4 * det * det));
      const s1 = Math.sqrt((tr + disc) / 2), s2 = Math.sqrt(Math.max(0, (tr - disc) / 2));
      if (s1 > S_MAX || s2 < S_MIN) n++;
    }
    return n;
  };
  const DEG = Math.PI / 180, out = [];
  m.parts.forEach((p, pi) => {
    if (p.m === 'pulse' || p.m === 'bob') { out.push(null); return; }
    // the part's own visible triangles (any strongly-weighted vertex)
    const strong = new Uint8Array(m.nv);
    for (let j = 0; j < p.vi.length; j++) if (p.vw[j] > 0.5) strong[p.vi[j]] = 1;
    let own = 0;
    for (let t = 0; t < nT; t++) if (opaque[t] && (strong[idx[t * 3]] || strong[idx[t * 3 + 1]] || strong[idx[t * 3 + 2]])) own++;
    const allow = Math.max(2, Math.round(own * 0.04));
    const top = Math.round((AetherLife.LIMIT[p.cls] || 0.6) / DEG);
    const lim = [0, 0];
    for (let d = 0; d < 2; d++) {
      const sign = d ? 1 : -1; let ok = 0;
      for (let deg = 2; deg <= top; deg += 2) {
        let worst = torn(AetherLife.probe(m, pi, sign * deg * DEG));
        // a tail must also survive its own ripple at this amplitude
        if (p.m === 'wave') for (let k = 0; k < 8 && worst <= allow; k++) worst = Math.max(worst, torn(AetherLife.probe(m, pi, deg * DEG, k / 8 * Math.PI * 2)));
        if (worst > allow) break;
        ok = deg;
      }
      lim[d] = ok;
    }
    out.push(lim);
  });
  return out;
};

(async () => {
  const page = await openPage();
  await page.evaluate('var SKIN = { id: "aetherfall" }; var SETTINGS = {};\n' + fs.readFileSync(path.join(root, 'js', 'aetherlife.js'), 'utf8') + '\n;window.AetherLife = AetherLife; 1');
  const limits = fs.existsSync(outPath) && want.length ? JSON.parse(fs.readFileSync(outPath, 'utf8')) : {};
  let done = 0, tight = 0, parts = 0;
  for (const id of list) {
    const png = 'data:image/png;base64,' + fs.readFileSync(path.join(finals, fileFor[id])).toString('base64');
    const rig = JSON.parse(fs.readFileSync(path.join(rigDir, id + '.json'), 'utf8'));
    let res;
    try { res = await page.evaluate('(' + measure.toString() + ')(' + JSON.stringify({ png, rig, id }) + ')'); }
    catch (e) { console.error(`${id}: ${e.message}`); continue; }
    if (!res || res.length !== rig.parts.length) { console.error(`${id}: no result`); continue; }
    limits[id] = res; done++;
    res.forEach((l, i) => { if (!l) return; parts++; const au = rig.parts[i].amp || 0; if (Math.min(l[0], l[1]) < au) tight++; });
  }
  page.close();
  const sorted = {};
  for (const k of Object.keys(limits).map(Number).sort((a, b) => a - b)) sorted[k] = limits[k];
  fs.writeFileSync(outPath, '{\n' + Object.entries(sorted).map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(',\n') + '\n}\n');
  console.log(`rig-limits: ${done} rigs, ${parts} parts measured → art/rigs/limits.json (${tight} parts have less room than their authored stroke on one side — those keep the authored stroke)`);
})().catch(e => { console.error(e); process.exit(1); });
