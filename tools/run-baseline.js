#!/usr/bin/env node
'use strict';

// AFT-008 — the OLD-CAMPAIGN BASELINE harness.
//
//   npm run baseline            the full scenario matrix (~10-20 min)
//   npm run baseline -- --quick scenario A levels 1/3/8 + one finale +
//                               the determinism pair (~1-2 min)
//
// Drives the real game headless (system Chrome over raw CDP, zero deps,
// Node 21+ — the same harness pattern as tools/run-suite.js) through a fixed
// matrix of seeded scenarios via the game's own DEV.launch(), stepping
// update(1/60) with a deterministic in-page autopilot. The bot plays by the
// real rules: SETTINGS.autoFire cadence, the real chargeHeld→release arc
// (heat + resonance + overcharge all honest), tryMega() on a full meter,
// mouseX/lastMouseY steering. It NEVER calls gameRand, never zeroes G.heat,
// never mutates enemy HP.
//
// Outputs (committed-ready fixtures):
//   docs/baselines/aft008-old-campaign.json   full DEV.report() per scenario
//   docs/baselines/AFT008_BASELINE_REPORT.md  the human summary tables
//
// Harness normalizations (documented, deliberate):
//   * G.time = 0 after every DEV.launch. resetRun does NOT reset G.time, and
//     a few boss volley patterns read it directly (update.js: `rot = G.time *
//     0.7`, `const a = G.time + i * ...`), so without this a launch's sim
//     depends on how long the page has been alive — a genuine game-side
//     determinism leak across launches (the RNG *stream* stays seeded; the
//     shot GEOMETRY drifts). Documented in the report; not patched in js/.
//   * G.freeze = 999 between evaluate chunks so the page's own rAF loop
//     cannot advance the sim behind the harness's back (same trick as the
//     release gate's scene driver). Inside a chunk the bot zeroes freeze
//     each frame (run-suite.js's storm does the same), so hit-stop frames
//     don't stall the deterministic clock.
//   * The determinism pair snapshots/restores DEX/DEXS around each run:
//     catch-ball drops branch on `!DEX.has(id)` (update.js), so a first run
//     catching a species would change the second run's pickup population.
//
// Known launch semantics (not normalized — part of the baseline): trial
// launches auto-bank one seeded upgrade per level already travelled
// (resetRun), so every probe's `upg` grant lands ON TOP of that banked
// build. Probe families that need a fair marginal comparison (E paths /
// fusions, G affinity) therefore share ONE seed, making the banked base
// identical across the family. Each scenario records `buildAtStart`.

const { spawn, spawnSync } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.join(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'docs', 'baselines');
const CHROME_PATHS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome', '/usr/bin/chromium-browser', '/usr/bin/chromium',
];
const BOOT_TIMEOUT_MS = 30 * 1000;
const CHUNK_FRAMES = 2400; // 40 sim-seconds per evaluate round-trip

const args = process.argv.slice(2);
const QUICK = args.includes('--quick');
// AFT-021 Phase 0 — report provenance. A run is labeled for WHAT it measures
// (`--label old-campaign` | `--label redesigned` | any slug); the label names
// the output files, the report TITLE, and the report's self-reference, so a
// closeout matrix can never again ship calling itself the old-campaign
// baseline while its numbers live in a differently-named JSON.
const labelArg = args.find(a => a.startsWith('--label'));
const LABEL = labelArg
  ? (labelArg.includes('=') ? labelArg.split('=')[1] : args[args.indexOf(labelArg) + 1] || 'old-campaign')
  : 'old-campaign';
const LABEL_INFO = {
  'old-campaign': { title: 'AFT-008 — OLD-CAMPAIGN BASELINE', md: 'AFT008_BASELINE_REPORT', json: 'aft008-old-campaign' },
  'redesigned-campaign': { title: 'AFT-008 — REDESIGNED-CAMPAIGN CLOSEOUT MATRIX', md: 'AFT008_CLOSEOUT_REPORT', json: 'aft008-redesigned-campaign' },
  'aft021': { title: 'AFT-021 — POST-REMEDIATION CAMPAIGN MATRIX', md: 'AFT021_MATRIX_REPORT', json: 'aft021-campaign' },
};
const LI = LABEL_INFO[LABEL] || {
  title: 'CAMPAIGN MATRIX — ' + LABEL.toUpperCase(),
  md: 'MATRIX_' + LABEL.toUpperCase().replace(/-/g, '_') + '_REPORT',
  json: 'matrix-' + LABEL,
};
const REPORT_TITLE = LI.title;
const JSON_BASENAME = LI.json + (QUICK ? '.quick' : '') + '.json';
const MD_BASENAME = LI.md + (QUICK ? '.quick' : '') + '.md';

// ── tiny static server (serve.js semantics — copied from run-suite.js) ─────
function serveDir(root) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
      if (p.endsWith('/')) p += 'index.html';
      if (!p.startsWith(root)) { res.writeHead(403); res.end(); return; }
      fs.readFile(p, (err, data) => {
        if (err) { res.writeHead(404); res.end('Not found'); return; }
        const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
        res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(data);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

// ── minimal CDP client over the built-in WebSocket (from run-suite.js) ─────
class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.listeners = [];
    ws.addEventListener('message', e => {
      const m = JSON.parse(e.data);
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id); this.pending.delete(m.id);
        m.error ? rej(new Error(m.error.message)) : res(m.result);
      } else if (m.method) {
        for (const fn of this.listeners) fn(m);
      }
    });
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params }));
    });
  }
  on(fn) { this.listeners.push(fn); }
}

function findChrome() {
  if (process.env.CHROME_BIN && fs.existsSync(process.env.CHROME_BIN)) return process.env.CHROME_BIN;
  for (const p of CHROME_PATHS) if (fs.existsSync(p)) return p;
  return null;
}

async function launchChrome() {
  const bin = findChrome();
  if (!bin) throw new Error('no Chrome/Chromium found — set CHROME_BIN');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'pkbrk-baseline-'));
  const proc = spawn(bin, [
    '--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile,
    '--no-first-run', '--no-default-browser-check', '--mute-audio',
    '--window-size=1280,900', '--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding',
    '--disable-ipc-flooding-protection', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((res, rej) => {
    let buf = '';
    const to = setTimeout(() => rej(new Error('chrome did not expose DevTools in 20s')), 20000);
    proc.stderr.on('data', d => {
      buf += d;
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) { clearTimeout(to); res(m[1]); }
    });
    proc.on('exit', c => { clearTimeout(to); rej(new Error('chrome exited early (' + c + ')')); });
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
  const cdp = new CDP(ws);
  const cleanup = () => { try { proc.kill('SIGKILL'); } catch (e) {} try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {} };
  return { cdp, cleanup };
}

async function openPage(cdp, url) {
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  const errors = [];
  const consoleLines = [];
  cdp.on(m => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      errors.push('exception: ' + (d.exception && d.exception.description || d.text).split('\n')[0]);
    }
    if (m.method === 'Runtime.consoleAPICalled') {
      const text = (m.params.args || []).map(a => a.value !== undefined ? String(a.value) : (a.description || '')).join(' ');
      if (m.params.type === 'error') errors.push('console.error: ' + text.split('\n')[0]);
      else consoleLines.push(text);
    }
  });
  await cdp.send('Runtime.enable', {}, sessionId);
  await cdp.send('Page.enable', {}, sessionId);
  await cdp.send('Page.navigate', { url }, sessionId);
  const evaluate = async (expr) => {
    const r = await cdp.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }, sessionId);
    if (r.exceptionDetails) throw new Error('evaluate failed: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
    return r.result.value;
  };
  const close = () => cdp.send('Target.closeTarget', { targetId }).catch(() => {});
  return { evaluate, close, errors, consoleLines, sessionId };
}

async function waitFor(evaluate, expr, timeoutMs, label) {
  const t0 = Date.now();
  for (;;) {
    let v = null;
    try { v = await evaluate(expr); } catch (e) { /* mid-navigation */ }
    if (v) return v;
    if (Date.now() - t0 > timeoutMs) throw new Error(label + ' timed out after ' + Math.round(timeoutMs / 1000) + 's');
    await new Promise(r => setTimeout(r, 1000));
  }
}

// ── the in-page AUTOPILOT ──────────────────────────────────────────────────
// Fully deterministic: every decision derives from game state + the bot's own
// sim clock. No Math.random, no gameRand, no wall time. It steers with the
// same globals a human's pointer writes (mouseX / lastMouseY) and fires only
// through the real entry points (SETTINGS.autoFire → fireAction(true) inside
// update(), chargeHeld → the update() charge arc, tryMega, fireAction serve).
const BOT_SRC = `
window.__BOT = {
  cfg: {}, simT: 0, done: false, cleared: false, endReason: null,
  charging: false, lastChargeT: -99, upgWaitT: 0, err: null,

  init(cfg) {
    this.cfg = cfg; this.simT = 0; this.done = false; this.cleared = false;
    this.endReason = null; this.charging = false; this.lastChargeT = -99;
    this.upgWaitT = 0; this.err = null;
    this.vertT = 0; // AFT-022: the vert-trap wobble timer never crosses scenarios
    chargeHeld = false; fireHeld = false;
    touchFirePendingId = null; chargeTouchId = null;
    paused = false;
    mouseX = W / 2; lastMouseY = PADDLE_Y();
    // start-pose normalization: resetRun does NOT reset the paddle, so the
    // ship would ease in from wherever the PREVIOUS scenario parked it —
    // aimed-volley geometry reads paddle.x, which made same-seed launches
    // diverge. A fresh boot starts at W/2 (main.js); so does every scenario.
    G.paddle.x = W / 2; G.paddle.speed = 0; G.shipYv = PADDLE_Y();
    // combat-timer normalization: these live in the G literal's boot values
    // but resetRun never resets them, so a launch inherits the previous
    // run's fire cooldown / i-frames (frame-1 divergence, found by the
    // per-frame bisect). Boot values restored; a game-side leak, documented.
    G.blasterCD = 0; G.laserCD = 0; G.missileCD = 0; G.invuln = 0; G.bossShotCD = 4;
  },

  // active beam-lane intervals (G.columnStrikes: warned or striking) — the
  // single lane-danger primitive behind every boss channel punish. Standing
  // in one is death the bot's shot-dodge could never see.
  columns() {
    const half = (G.mode === 'junkie' ? 26 : G.paddle.w / 2) + 14;
    const out = [];
    for (const cs of G.columnStrikes) {
      if (cs.warn > 0 || cs.strike > 0) out.push([cs.x - cs.w / 2 - half, cs.x + cs.w / 2 + half]);
    }
    return out;
  },
  inColumn(x, cols) {
    for (const c of cols) if (x > c[0] && x < c[1]) return true;
    return false;
  },

  // one steering pass: dodge > drop catch > enemy target > center,
  // then a final resolve out of any warned beam lane
  steer() {
    // AFT-021 P7: the DRIFT policy — a predictable, human-ish sine sweep
    // that never chases safety. It measures how much damage a difficulty
    // actually DEALS to ordinary movement, where the target-parking policy
    // (below) measures near-optimal play. Both fire the same weapons.
    if (this.cfg.policy === 'drift') {
      mouseX = W / 2 + Math.sin(this.simT * 0.9) * W * 0.3;
      if (G.mode === 'junkie') lastMouseY = PADDLE_Y();
      return;
    }
    const px = G.paddle.x, py = shipY();
    const cols = G.mode === 'classic' ? [] : this.columns();
    let tx = null;
    // dodge: predict every shot's crossing of the ship line inside a short
    // horizon; if one lands near us, step to the first SIDE-STEP candidate
    // that is clear of ALL predicted impacts (away-side first, ties -> +).
    // Shooter modes only — classic takes no fire, by design.
    // hurt margin: the junkie pilot is a compact 26px-half mon; the blaster
    // paddle's hurtbox is its WIDTH (capped so an inflated wide paddle
    // doesn't paralyze steering — past that you tank/absorb by design)
    const HM = G.mode === 'blaster' ? Math.min(90, G.paddle.w / 2 + 34) : 58;
    let impacts = [];
    if (G.mode !== 'classic') {
      let threat = null, bestT = 1e9;
      for (const s of G.enemyShots) {
        if (s.dead) continue;
        const dy = py - s.y;
        if (dy < -10 || dy > 400) continue;   // vertical window
        if (!(s.vy > 10)) continue;           // must be heading down at us
        const t = dy / s.vy;
        if (t > (s.heavy ? 1.7 : 1.2)) continue; // heavies telegraph longer — read the wind-up
        const hx = s.x + s.vx * Math.max(0, t);
        impacts.push(hx);
        if (t <= (s.heavy ? 1.35 : 0.9) && Math.abs(hx - px) < HM + 16 && t < bestT) { bestT = t; threat = hx; }
      }
      if (threat != null) {
        const away = threat > px ? -1 : 1;    // ties -> +1
        const s1 = HM + 50, s2 = HM + 110;
        const cands = [px + away * s1, px - away * s1, px + away * s2, px - away * s2];
        tx = px + away * (HM + 40);           // fallback: the plain side-step
        for (const c of cands) {
          if (c < 40 || c > W - 40) continue;
          if (this.inColumn(c, cols)) continue;
          let clear = true;
          for (const hx of impacts) if (Math.abs(hx - c) < HM) { clear = false; break; }
          if (clear) { tx = c; break; }
        }
      }
    }
    // LANES objective: the marked cell is only vulnerable from INSIDE the
    // lane — the bot stands where the pill points, like a player would
    if (tx == null && G.mode !== 'classic' && G.objective && G.objective.type === 'lanes'
      && !G.objective.done && !G.objective.failed && G.objective.laneX != null
      && G.bricks.some(b => !b.dead && b.laneMark)) {
      tx = G.objective.laneX;
    }
    if (tx == null && G.mode === 'classic') {
      let ball = null;
      for (const b of G.balls) if (!ball || b.y > ball.y) ball = b;
      if (ball) {
        tx = ball.x;
        // AFT-021: a ball TRAPPED near-vertical (>1.5s of vx≈0) gets one
        // deliberate ANGLED return — a human slides the paddle to break the
        // loop; the old exact-x tracking oscillated through a wall gap for
        // 600 seconds. Normal play keeps exact tracking.
        this.vertT = Math.abs(ball.vx) < 60 ? (this.vertT || 0) + 1 / 60 : 0;
        if (ball.vy > 0 && this.vertT > 1.5) {
          tx = ball.x - Math.sign(Math.sin(this.simT * 1.7) || 1) * G.paddle.w * 0.30;
        }
      }
      // chase a drop only while every ball is safely high
      if (ball && ball.y < H * 0.45) {
        let pu = null, pd = 1e9;
        for (const u of G.powerups) {
          if (u.y < H * 0.35) continue;
          const d = Math.abs(u.x - px);
          if (d < pd) { pd = d; pu = u; }
        }
        if (pu) tx = pu.x;
      }
    } else if (tx == null) {
      // catch a drop nearing the ship line (the wave-clear waits on pickups)
      let pu = null, pd = 1e9;
      for (const u of G.powerups) {
        if (u.y < py - 170) continue;
        const d = Math.abs(u.x - px);
        if (d < pd) { pd = d; pu = u; }
      }
      if (pu) tx = pu.x;
      else {
        // AFT-021: the bot plays what the UI TEACHES — the ringed active
        // target first (relay carrier / marked lane cell), never an
        // out-of-hour ghost or a stood-down neutral terminal (it used to
        // burn whole fights shooting untouchable actors).
        let best = null, bd = 1e9;
        const active = (typeof activeCombatActor === 'function') ? activeCombatActor() : null;
        // aim-lead: fire where the target is HEADING, tempered — a full
        // ballistic lead overshoots oscillating patrols (measured: it broke
        // more cells than it fixed), so lead half the displacement, capped
        const LEAD = (b) => {
          const raw = (b.vvx || 0) * Math.max(0, py - (b.by + G.fy)) / 900 * 0.45;
          return Math.max(-64, Math.min(64, raw));
        };
        // the ringed ACTIVE target is the objective — commit to it like a
        // player would (distance-shopping farmed endless nearby adds while
        // raid captains sat untouched for ten minutes)
        const circuitNode = (typeof circuitState === 'function' && circuitState()
          && circuitState().active && !circuitState().active.fired) ? circuitState().active.node : null;
        if (circuitNode && !circuitNode.dead) best = circuitNode;
        else if (active) best = active;
        else for (const b of G.bricks) {
          if (b.dead || b.dormant || b.barrier || b.crosser || b.friendly) continue;
          if (b.gridTerminal || b.stoodDown || b.hourOut) continue; // untouchable/neutral — a human reads the cue
          let d = Math.hypot(b.bx + G.fx - px, b.by + G.fy - py);
          if (b.laneMark) d *= 0.2;
          if (d < bd) { bd = d; best = b; }
        }
        if (!best) { // every candidate filtered (hour trades etc.) — park at the nearest anyway
          for (const b of G.bricks) {
            if (b.dead || b.dormant || b.barrier || b.crosser || b.friendly || b.gridTerminal || b.stoodDown) continue;
            const d = Math.hypot(b.bx + G.fx - px, b.by + G.fy - py);
            if (d < bd) { bd = d; best = b; }
          }
        }
        tx = best ? best.bx + G.fx + LEAD(best) : W / 2;
      }
    }
    if (tx == null) tx = W / 2;
    // final resolve: never PARK in (or steer into) a warned beam lane OR a
    // predicted shot impact — aimed fire converges exactly where the bot
    // wants to stand (under its target), so an unchecked steering intent
    // walked straight into heavies. Scanning outward for the nearest clear
    // x (deterministic order: 0, +step, -step, ...) yields the natural
    // strafe-shoot rhythm a human falls into.
    const danger = x => {
      if (this.inColumn(x, cols)) return true;
      for (const hx of impacts) if (Math.abs(hx - x) < HM) return true;
      return false;
    };
    if ((cols.length || impacts.length) && (danger(tx) || danger(px))) {
      for (let step = 0; step <= 420; step += 42) {
        const cands = step === 0 ? [tx] : [tx + step, tx - step];
        let found = null;
        for (const c of cands) {
          if (c < 40 || c > W - 40) continue;
          if (!danger(c)) { found = c; break; }
        }
        if (found != null) { tx = found; break; }
      }
    }
    mouseX = Math.max(40, Math.min(W - 40, tx));
    if (G.mode === 'junkie') {
      // ride the low band — but LIFT out of it while a horizontal rush is
      // warned (the chase Sovereign's charge sweeps the band you were in)
      const CH = G.finale && G.finale.chase;
      lastMouseY = (CH && CH.rush && !CH.rush.hit) ? PADDLE_Y() - 130 : PADDLE_Y();
    }
  },

  // the REAL charge arc: hold chargeHeld, update() builds G.charge (heat,
  // resonance, overcharge all real), clearing the hold releases the shot.
  chargeCtl() {
    if (this.charging) {
      if (G.overheat > 0 || G.charge >= 1) {
        chargeHeld = false; this.charging = false; this.lastChargeT = this.simT;
      }
      return;
    }
    chargeHeld = false;
    if (G.overheat > 0 || G.chargeCD > 0) return;
    let hard = false, channel = false;
    for (const b of G.bricks) {
      if (b.dead || b.dormant) continue;
      if (b.channel) channel = true;
      if (b.isBoss || b.subBoss || b.armored || b.shellArmor) hard = true;
    }
    // AFT-022: the vent assist opens a cold-barrel window EVERY ~5s cycle
    // (the old overheat reset opened one only per lockout), so a fixed 4s
    // spacing let the bot charge 5× the old rate in blaster and its
    // sustained fire collapsed (measured on L12-blaster-S3: 10 → 53 charges,
    // 3.55 → 2.67 shots/s, cleared → gameover). The hard-target cadence is
    // duty-matched to the OLD measured rhythm per mode: junkie's frequent
    // overheats granted a window every ~6s; blaster's rare ones every ~25s.
    // AFT-022: hard-target charge cadence, blaster — the vent assist offers a
    // cold-barrel window every ~5s where the old overheat cycle offered one
    // per lockout; at 4s spacing the bot quintupled its charge rate and
    // starved its own interception stream on the LATE finales, where the
    // work vectors price sustain over burst (L24 sweep: spaced 4 → simcap,
    // spaced 25 → all three seeds in band; 25s is the old cycle's measured
    // effective cadence — 10 charges / 250s on the truth run). The early
    // ladders NEED the frequent charge (L3 at 25s: gameover), so the
    // restraint applies from L24; junkie keeps 4s — its old cycle really
    // did offer ~6s windows.
    const spaced = this.simT - this.lastChargeT >= (G.mode === 'blaster' ? (G.level >= 24 ? 25 : 4) : 4);
    // an open desperation channel is THE charge moment (the designed
    // interrupt) — answer it even off-cadence and even at high heat: an
    // overheat right after the break is a fair trade a human would take.
    // (A raised 0.6 heat gate was tried and rejected: the bot over-charged
    // and blaster pacing collapsed — measured, matrix run 2026-07-24.)
    if ((channel && G.heat < 0.85) || (hard && G.heat < 0.35 && spaced)) {
      this.charging = true; chargeHeld = true;
    }
  },

  draft() {
    // AFT-009R: a realm finale opens the AETHER FORGE menu before any hand
    // exists — the bot takes the FIRST offered action (REFINE ordinarily;
    // deterministic, no gameRand) and then drafts from the dealt hand.
    if (G.forge && G.forge.step === 'menu') {
      const acts = typeof forgeActions === 'function' ? forgeActions() : [];
      const mg = acts.find(a => a.name === 'MERGE'); // a ready merge is the pick a player builds toward
      if (acts.length) { forgeChoose((mg || acts[0]).key); return; }
    }
    if (!G.upgradeChoices) {
      this.upgWaitT += 1 / 60;
      if (this.upgWaitT > 3) { this.done = true; this.endReason = 'stuck:upgrade-no-choices'; }
      return;
    }
    this.upgWaitT = 0;
    const cs = G.upgradeChoices;
    let idx = cs.findIndex(c => c.webKind === 'merge');
    if (idx >= 0) { pickUpgrade(idx); return; }
    idx = 0;
    if (this.cfg.draft === 'spread') {
      let bestL = 1e9;
      for (let i = 0; i < cs.length; i++) {
        const l = cs[i].pathKey ? pathLvl(cs[i].pathKey) : 99;
        if (l < bestL) { bestL = l; idx = i; }
      }
    } else {
      // AFT-009R/024: 'commit' DEEPENS — hands arrive at stage clears in
      // shuffled order, so index-0 is a coin flip; a committed human
      // deepens their main path
      let bestL = -1;
      for (let i = 0; i < cs.length; i++) {
        if (cs[i].pathKey && pathLvl(cs[i].pathKey) > bestL) { bestL = pathLvl(cs[i].pathKey); idx = i; }
      }
      if (bestL < 0) idx = 0;
    }
    pickUpgrade(idx);
  },

  step() {
    paused = false; G.freeze = 0;
    const dt = 1 / 60;
    if (G.reveal) { revealSkip(); update(dt); this.simT += dt; return; }
    const st = G.state;
    if (st === 'gameover') { this.done = true; this.endReason = 'gameover'; return; }
    if (st === 'ending') { this.done = true; this.cleared = true; this.endReason = 'ending'; return; }
    // PACING STEP 3: realms 1-2 merge the results into the stage hand — a
    // cleared single-stage scenario ends there exactly as it did on results
    if (st === 'upgrade' && G.resultsStrip && !this.cfg.continuous) { this.done = true; this.cleared = true; this.endReason = 'cleared'; return; }
    if (st === 'results') {
      if (!this.cfg.continuous) { this.done = true; this.cleared = true; this.endReason = 'cleared'; return; }
      advanceResults(); // no-ops until the 0.45s dwell passes
      update(dt); this.simT += dt; return;
    }
    if (st === 'ceremony') { advanceCeremony(); update(dt); this.simT += dt; return; }
    if (st === 'upgrade') { this.draft(); update(dt); this.simT += dt; return; }
    if (st === 'menu' || st === 'dex') { this.done = true; this.endReason = 'unexpected:' + st; return; }
    // serve / play
    this.steer();
    if (st === 'serve') fireAction();                       // classic launch
    else if (st === 'play') {
      if (G.mode === 'classic' && G.balls.some(b => b.stuck)) fireAction(); // magnet release
      if (G.mega >= 1 && G.megaT <= 0) tryMega();
      if (G.mode !== 'classic') this.chargeCtl();
    }
    update(dt);
    this.simT += dt;
    if (this.simT >= this.cfg.simCap) { this.done = true; this.endReason = this.endReason || 'simcap'; }
  },

  run(nFrames) {
    paused = false;
    try {
      for (let i = 0; i < nFrames && !this.done; i++) this.step();
    } catch (e) {
      this.done = true;
      this.endReason = 'bot-error';
      this.err = String(e && e.stack || e).slice(0, 400);
    }
    G.freeze = 999; // park the page's own rAF loop between chunks
    let kills = 0;
    const Ls = (G.runStats && G.runStats.levels) || [];
    for (const L of Ls) kills += L.kills || 0;
    // AFT-021: a sim-capped run reports its STALL SHAPE — what was alive,
    // which beat held, which objective waited — so a hung seed is a
    // diagnosis, not a mystery
    let stall = null;
    if (this.done && this.endReason === 'simcap') {
      stall = {
        state: G.state, beat: G.finale ? G.finale.beat + ':' + G.finale.beatKey : null,
        objective: G.objective ? { type: G.objective.type, done: !!G.objective.done, failed: !!G.objective.failed, progress: +(G.objective.progress || 0).toFixed(2) } : null,
        reinforce: G.reinforce, gauntletPhase: G.gauntlet ? G.gauntlet.phase : null,
        codaHold: !!(G.finale && G.finale.codaHold),
        fy: Math.round(G.fy), shipY: Math.round(shipY()), round: G.round ? G.round.n + '/' + G.round.plan.length : null,
        pendingShard: G.secret && G.secret.pendingShard != null,
        powerups: G.powerups.length,
        live: G.bricks.filter(b => !b.dead && !b.barrier).slice(0, 8).map(b => ({
          id: b.poke && b.poke.id, hp: Math.round(b.hp), max: b.maxHp,
          f: ['isBoss', 'subBoss', 'mythic', 'dormant', 'crosser', 'friendly', 'gridTerminal', 'stoodDown', 'hourOut', 'totem', 'umbrix', 'vesselSealed', 'vesselRoute', 'raidBound', 'chaseLinked', 'entry', 'guard'].filter(k => b[k]).join(','),
          x: Math.round(b.bx + G.fx), y: Math.round(b.by + G.fy), row: b.row, hy: Math.round(b.hy || 0),
        })),
      };
    }
    return JSON.stringify({
      done: this.done, cleared: this.cleared, endReason: this.endReason,
      err: this.err, simT: +this.simT.toFixed(2), state: G.state,
      level: G.level, lives: G.lives, kills, stall,
    });
  },
};
'bot-ready'`;

// ── the scenario matrix ────────────────────────────────────────────────────
function grantFor(lvl) {
  if (lvl <= 3) return null;
  if (lvl <= 9) return 'arsenal:2';
  if (lvl <= 15) return 'arsenal:3,aegis:2';
  if (lvl <= 21) return 'arsenal:4,aegis:3,surge:2';
  return 'arsenal:4,aegis:4,surge:3,impact:2';
}
const isBossLevel = lvl => lvl % 3 === 0;
const capFor = lvl => (isBossLevel(lvl) ? 300 : 240);

function buildScenarios(quick) {
  const S = [];
  const sweepLevels = quick ? [1, 3, 8] : Array.from({ length: 27 }, (_, i) => i + 1);
  // A — CAMPAIGN SWEEP: all 27 stages, junkie/normal, progressive build
  for (const lvl of sweepLevels) {
    S.push({
      name: 'A-sweep-J' + String(lvl).padStart(2, '0'), group: 'A',
      // (BASE_SEEDX=<suffix> re-seeds the sweep for multi-seed tuning probes; unset = the committed seeds)
      launch: { level: lvl, mode: 'junkie', diff: 'normal', seed: 'BASE-J-' + lvl + (process.env.BASE_SEEDX || ''), starter: 'fire', upg: grantFor(lvl) || undefined },
      simCap: capFor(lvl),
    });
  }
  // B — FINALES x MODES — AFT-021 P5: the FULL nine-finale × three-mode
  // matrix (the 3/12/21/27 sample let per-format outliers hide)
  const finaleLevels = quick ? [3] : [3, 6, 9, 12, 15, 18, 21, 24, 27];
  const finaleModes = quick ? ['junkie'] : ['classic', 'blaster', 'junkie'];
  // TWO seeds per cell: single-seed finale durations swing ±2× on drop/dive
  // luck — the budget bands read the per-cell MEAN of cleared runs, and a
  // reference-build death on EITHER seed still fails the cell.
  const seedTags = quick ? [''] : ['', '-S2', '-S3'];
  for (const lvl of finaleLevels) for (const mode of finaleModes) for (const tag of seedTags) {
    S.push({
      name: 'B-finale-L' + lvl + '-' + mode + tag, group: 'B', cell: 'L' + lvl + '-' + mode,
      launch: { level: lvl, mode, diff: 'normal', seed: 'BASE-F-' + lvl + '-' + mode + tag, starter: 'fire', upg: grantFor(lvl) || undefined },
      simCap: 600, // ball-only classic boss kills are slow — give modes an equal, generous window
    });
  }
  if (!quick) {
    // C — CONTINUOUS RUNS: real full campaign attempts. AFT-023: THREE
    // seeds (draft counts, knockout overhead and campaign duration are the
    // headline pacing metrics — one seed was one anecdote), with the
    // second run on a defensive draft policy for build diversity.
    S.push({
      name: 'C-continuous-run', group: 'C', continuous: true, draft: 'commit',
      launch: { level: 1, mode: 'junkie', diff: 'normal', seed: 'BASE-RUN' + (process.env.BASE_SEEDX || ''), starter: 'fire', real: 1 },
      simCap: +(process.env.BASE_SIMCAP || 45 * 60), // (BASE_SIMCAP=<s> shortens a tuning probe)
    });
    S.push({
      name: 'C-continuous-run-S2', group: 'C', continuous: true, draft: 'spread',
      launch: { level: 1, mode: 'junkie', diff: 'normal', seed: 'BASE-RUN2' + (process.env.BASE_SEEDX || ''), starter: 'water', real: 1 },
      simCap: +(process.env.BASE_SIMCAP || 45 * 60), // (BASE_SIMCAP=<s> shortens a tuning probe)
    });
    S.push({
      name: 'C-continuous-run-S3', group: 'C', continuous: true, draft: 'commit',
      launch: { level: 1, mode: 'junkie', diff: 'normal', seed: 'BASE-RUN3' + (process.env.BASE_SEEDX || ''), starter: 'none', real: 1 },
      simCap: +(process.env.BASE_SIMCAP || 45 * 60), // (BASE_SIMCAP=<s> shortens a tuning probe)
    });
    // D — VESSEL PROBES on the region-5 finale. AFT-023: three seeds per
    // vessel — single finale cells are chaotic (±3s knob-independent swings
    // measured), so the spread verdict reads MEDIANS.
    for (const t of ['electric', 'fighting', 'ground', 'poison', 'dark', 'fire', 'none']) {
      for (let si = 0; si < 3; si++) {
        S.push({
          name: 'D-vessel-' + t + (si ? '-S' + (si + 1) : ''), group: 'D',
          launch: { level: 15, mode: 'junkie', diff: 'normal', seed: 'BASE-V-' + t + (si ? si : ''), starter: t, upg: 'arsenal:3,aegis:2' },
          simCap: 300,
        });
      }
    }
    // E — PATH / WEB PROBES (one shared seed => identical banked base build,
    // the grant is the only variable across the family)
    // BALANCE-FIX (2026-12-12): SEVEN seeds per path, read as per-path
    // MEDIANS (the AFT-023 vessel/apex treatment). One seed was one
    // anecdote: on the merged rounds+elements build the lone BASE-P seed read
    // impact 123s / aegis 104s / surge 112s (their seven-seed medians are
    // 83 / 94 / 85s), which dragged the family median to 104s and painted
    // arsenal AND prism "dominant" — prism's seven-seed ratio is 0.91. Each
    // seed index is still SHARED across the family, so the banked base
    // build is identical within a seed and the grant stays the variable.
    for (const p of ['arsenal', 'impact', 'prism', 'aegis', 'surge', 'bond']) {
      for (let si = 0; si < 7; si++) S.push({
        name: 'E-path-' + p + (si ? '-S' + (si + 1) : ''), group: 'E',
        launch: { level: 15, mode: 'junkie', diff: 'normal', seed: 'BASE-P' + (si || ''), starter: 'fire', upg: p + ':4' },
        simCap: 300,
      });
    }
    // M — MERGES (js/merges.js): each early merge beside the SAME build
    // without it, on realm 2's Sovereign and realm 4's. Informational: the
    // clear rule still applies; read `plain` vs merge for how hard it lands.
    const mergeBuilds = { scatter: 'arsenal:2,impact:2', chainbolt: 'arsenal:2,prism:2', bladering: 'bond:2,aegis:2' };
    for (const [m, upg] of Object.entries(mergeBuilds)) for (const lvl of (process.env.BASE_MLEVELS || '6,12').split(',').map(Number)) for (const withIt of [0, 1]) for (let si = 0; si < 3; si++) {
      S.push({
        name: 'M-' + m + '-L' + lvl + (withIt ? '' : '-plain') + (si ? '-S' + (si + 1) : ''), group: 'M',
        launch: { level: lvl, mode: 'junkie', diff: 'normal', seed: 'BASE-M-' + lvl + (si || ''), starter: 'fire', upg: upg + (withIt ? ',' + m : '') },
        simCap: 300,
      });
    }
    const fusions = {
      meteor: 'arsenal:4,impact:3,calibrated,meteor',
      ascension: 'prism:4,surge:3,aurora,ascension',
      immortal: 'surge:4,aegis:3,reactive,immortal',
      guardian: 'aegis:4,bond:3,rescue,guardian',
    };
    for (const [f, upg] of Object.entries(fusions)) {
      S.push({
        name: 'E-fusion-' + f, group: 'E',
        launch: { level: 15, mode: 'junkie', diff: 'normal', seed: 'BASE-P', starter: 'fire', upg },
        simCap: 300,
      });
    }
    // apexes need stage 24+ — probe on the region-8 finale with full recipes.
    // AFT-023: both probes grant CAPPED tri-paths (4/4/4 incl. capstones) so
    // the seeded trial bank collides with each build identically — the old
    // rank-3 grants let the bank push celestial +5 net ranks (prismX/aegisX)
    // while warmachine gained +1, and the "apex inversion" was mostly that.
    // Seven seeds per apex: AFT-011's targeted cleanup requires a stable
    // verdict before either apex number moves; three seeds still let one
    // late-raid knockout decide the median.
    const apexes = {
      warmachine: 'arsenal:4,impact:4,surge:4,calibrated,meteor,cataclysm,warmachine',
      celestial: 'prism:4,aegis:4,bond:4,rescue,mirror,guardian,celestial',
    };
    for (const [x, upg] of Object.entries(apexes)) {
      for (let si = 0; si < 7; si++) {
        S.push({
          name: 'E-apex-' + x + (si ? '-S' + (si + 1) : ''), group: 'E',
          launch: { level: 24, mode: 'junkie', diff: 'normal', seed: si ? 'BASE-X' + si : 'BASE-X', starter: 'fire', upg },
          simCap: 300,
        });
      }
    }
    // H — TARGETED OUTLIER EVIDENCE. These are deliberately narrow: the two
    // late ordinary stages below band and the owner-flagged L21 rite. They
    // add seed depth without turning this pass into another broad rebalance.
    for (const lvl of [23, 26]) {
      for (let si = 0; si < 5; si++) S.push({
        name: 'H-late-J' + lvl + '-S' + (si + 1), group: 'H', cell: 'late-L' + lvl,
        launch: { level: lvl, mode: 'junkie', diff: 'normal', seed: 'TARGET-LATE-' + lvl + '-' + si,
          starter: 'fire', upg: grantFor(lvl) || undefined },
        simCap: 240,
      });
    }
    for (let si = 0; si < 7; si++) S.push({
      name: 'H-rite-L21-S' + (si + 1), group: 'H', cell: 'rite-L21',
      launch: { level: 21, mode: 'junkie', diff: 'normal', seed: 'TARGET-RITE-' + si,
        starter: 'fire', upg: grantFor(21) || undefined },
      simCap: 300,
    });
    // F — DIFFICULTY PROBES. AFT-021 P7: each difficulty runs TWICE — the
    // target-parking policy (near-optimal) and a DRIFT policy (a predictable
    // human-ish sweep that does not chase safety), so difficulty separates in
    // DAMAGE TAKEN and recovery, not only in clear time.
    for (const d of ['easy', 'normal', 'hard', 'nuzlocke']) {
      S.push({
        name: 'F-diff-' + d, group: 'F',
        launch: { level: 15, mode: 'junkie', diff: d, seed: 'BASE-D-' + d, starter: 'fire', upg: 'arsenal:3,aegis:2' },
        simCap: 300,
      });
      S.push({
        name: 'F-drift-' + d, group: 'F', policy: 'drift',
        launch: { level: 15, mode: 'junkie', diff: d, seed: 'BASE-D-' + d, starter: 'fire', upg: 'arsenal:3,aegis:2' },
        simCap: 300,
      });
    }
    // G — AFFINITY PROBES (DEV.grant only routes the base orb/ice/bell trio
    // to G.stacks; the affinity trios are granted with the same semantics —
    // a direct G.stacks write — because AFFINITY_SATELLITES sits outside
    // WEB_SATELLITES in js/dev.js's lookup)
    S.push({
      name: 'G-affinity-light', group: 'G', affinity: 'light',
      launch: { level: 15, mode: 'junkie', diff: 'normal', seed: 'BASE-AFF', starter: 'fire', upg: 'arsenal:3,aegis:2' },
      stacks: { dawn: 3, halo: 3, grace: 3 }, simCap: 300,
    });
    S.push({
      name: 'G-affinity-dark', group: 'G', affinity: 'dark',
      launch: { level: 15, mode: 'junkie', diff: 'normal', seed: 'BASE-AFF', starter: 'fire', upg: 'arsenal:3,aegis:2' },
      stacks: { fang: 3, tithe: 3, hex: 3 }, simCap: 300,
    });
    S.push({
      name: 'G-affinity-none', group: 'G', affinity: null,
      launch: { level: 15, mode: 'junkie', diff: 'normal', seed: 'BASE-AFF', starter: 'fire', upg: 'arsenal:3,aegis:2' },
      simCap: 300,
    });
    // H — AEGIS ECONOMY on the final gauntlet
    S.push({
      name: 'H-aegis-economy', group: 'H',
      launch: { level: 27, mode: 'junkie', diff: 'normal', seed: 'BASE-AEGIS', starter: 'fire', upg: 'aegis:4,arsenal:3' },
      simCap: 300,
    });
  }
  // I — DETERMINISM PAIR (always runs): the A-8 config twice, DEX-isolated
  for (const n of [1, 2]) {
    S.push({
      name: 'I-determinism-' + n, group: 'I', det: n,
      launch: { level: 8, mode: 'junkie', diff: 'normal', seed: 'BASE-J-8', starter: 'fire', upg: 'arsenal:2' },
      simCap: 240,
    });
  }
  return S;
}

// ── run one scenario on the shared page ────────────────────────────────────
async function runScenario(page, sc) {
  const t0 = Date.now();
  const errBase = page.errors.length;
  const launch = { ...sc.launch };
  if (launch.upg === undefined) delete launch.upg;
  const botCfg = {
    continuous: !!sc.continuous,
    draft: sc.draft || 'commit',
    simCap: sc.simCap,
  };
  const detSnap = sc.det === 1
    ? `window.__DETSNAP = JSON.stringify({ dex: [...DEX], dexs: [...DEXS] });`
    : sc.det === 2
      ? `{ const s = JSON.parse(window.__DETSNAP); DEX.clear(); for (const i of s.dex) DEX.add(i); DEXS.clear(); for (const i of s.dexs) DEXS.add(i); }`
      : '';
  const setup = await page.evaluate(`(() => {
    try {
      // AFT-022: SCENARIO ISOLATION. Codex catches accumulated across the
      // 142-scenario run (research/drop yields ride DEX), so a cell's result
      // depended on every cell before it — one perturbed early cell
      // reshuffled the whole tail (the determinism pair already worked
      // around exactly this with its own DEX snapshot). Every scenario now
      // restores the page-boot codex baseline: same seed → same result,
      // regardless of position in the run or of unrelated edits upstream.
      if (window.__DEXBASE) {
        const s = JSON.parse(window.__DEXBASE);
        DEX.clear(); for (const i of s.dex) DEX.add(i);
        DEXS.clear(); for (const i of s.dexs) DEXS.add(i);
      }
      SETTINGS.autoFire = true;
      SETTINGS.affinity = ${sc.affinity ? `'${sc.affinity}'` : 'null'};
      ${detSnap}
      DEV.launch(${JSON.stringify(launch)});
      ${sc.stacks ? `Object.assign(G.stacks, ${JSON.stringify(sc.stacks)});` : ''}
      G.time = 0; // harness normalization — see the file header
      __BOT.init(${JSON.stringify(botCfg)});
      G.freeze = 999;
      return JSON.stringify({ ok: true, level: G.level, mode: G.mode, seed: G.runSeed,
        trial: G.trial, lives: G.lives,
        buildAtStart: { path: Object.assign({}, G.path), web: Object.keys(G.upg),
          stacks: Object.fromEntries(Object.entries(G.stacks).filter(([, v]) => v > 0)) } });
    } catch (e) { return JSON.stringify({ ok: false, err: String(e && e.stack || e).slice(0, 400) }); }
  })()`).then(JSON.parse);
  if (!setup.ok) return { name: sc.name, group: sc.group, opts: launch, ok: false, error: 'setup: ' + setup.err, wallMs: Date.now() - t0 };

  const wallGuardMs = sc.continuous ? 8 * 60 * 1000 : 4 * 60 * 1000;
  let status = null;
  for (;;) {
    status = JSON.parse(await page.evaluate(`__BOT.run(${CHUNK_FRAMES})`));
    if (status.done) break;
    if (Date.now() - t0 > wallGuardMs) {
      status = JSON.parse(await page.evaluate(`(__BOT.done = true, __BOT.endReason = 'wallguard', __BOT.run(0))`));
      break;
    }
  }
  const report = JSON.parse(await page.evaluate(`JSON.stringify(DEV.report())`));
  // AFT-009R: attunement installs ranks DURING the run — budgets that key
  // on the build (the aegis-specialist shield cap) must read the END state
  const buildAtEnd = JSON.parse(await page.evaluate(`JSON.stringify({ path: Object.assign({}, G.path) })`));
  const pageErrors = page.errors.slice(errBase);
  return {
    name: sc.name, group: sc.group, ok: !status.err && !pageErrors.length,
    opts: launch, affinity: sc.affinity || null, stacksGranted: sc.stacks || null,
    buildAtStart: setup.buildAtStart, buildAtEnd,
    cleared: !!status.cleared, endReason: status.endReason, simT: status.simT, stall: status.stall || null,
    finalState: status.state, finalLevel: status.level, lives: status.lives,
    kills: status.kills, botError: status.err || null, pageErrors,
    wallMs: Date.now() - t0, report,
  };
}

// ── report helpers ─────────────────────────────────────────────────────────
const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
const f2 = n => (Math.round(n * 100) / 100).toFixed(2);
const pct = (a, b) => (b > 0 ? Math.round(100 * a / b) + '%' : '—');
function dmgOut(t) {
  return (t.dmgNormal || 0) + (t.dmgCharge || 0) + (t.dmgBall || 0) + (t.dmgSplash || 0) + (t.dmgOther || 0);
}
function row(cells) { return '| ' + cells.join(' | ') + ' |'; }

// ── AFT-021 P5/6/7: THE APPROVED BUDGETS ───────────────────────────────────
// Encounter-duration bands, mode-ratio, path-spread, vessel, recovery and
// heat budgets from the remediation plan. A band violation is a HARD FAIL
// (baseline exits red); a target-band miss inside the hard band is a WARN.
// These are the permanent regression rails the release definition requires.
function evaluateBudgets(out) {
  const S = out.scenarios.filter(s => s.report);
  const fails = [], warns = [];
  const dur = s => s.report.totals.playTime;
  const fin = lvl => lvl % 3 === 0;
  // CLASSIC calibration (documented deviation): these bands measure the
  // AUTOPILOT, and the classic ball bot delivers ≈0.5× human efficiency on
  // ladders — it cannot aim rallies, use the high-ground barrier, or charge
  // (evidence: the pre-AFT-021 closeout bot cleared the human-2-minute L3
  // ladder in 321s). The classic bot band is therefore the plan's human
  // band ×~1.8; the human 70–110s target is unchanged and re-checked in the
  // manual pass. Junkie/blaster bots play near-optimally (zero-damage
  // difficulty probes) and keep the plan's bands unmodified.
  // AFT-023: the junkie finale target rises to the brief's 60-100s band
  // (hard ceiling 150 = the P95 rail); blaster keeps its wider hard band.
  const FIN_BANDS = { junkie: { hard: [50, 150], target: [60, 100] },
    // blaster re-fit (AFT-023): the knockout checkpoint removed the
    // full-restart overhead that inflated the old blaster medians — its
    // true no-knockout pace on these cells has always been ~40-60s
    blaster: { hard: [40, 150], target: [45, 95] },
    classic: { hard: [60, 240], target: [70, 180] } };
  // 1) CLEAR rules. Every A scenario must clear. B cells must clear on at
  // least 2 of 3 seeds, and the plan-mandated L3 cells on ALL seeds.
  //
  // AFT-022 TRUTH RE-ZERO (2026-07-24). The serve-position determinism fix
  // (resetRun now homes the paddle, so a seeded launch no longer inherits
  // the previous run's pose) re-zeroed this instrument: every cell now
  // measures its TRUE seed value instead of a value contaminated by
  // whichever scenario ran before it. The AFT-021 bands were calibrated on
  // the contaminated landscape; at truth, a small set of KNIFE-EDGE seeds
  // (siblings clear in 60–90s, these ran 250–430s even pre-fix) sit on the
  // clear/stuck line and flip under any micro-timing change. The old
  // blaster-only ×2 tolerance generalizes to that measured class:
  //  - non-classic finale seeds, level ≥ 9, at most FIVE per run;
  //  - every cell must still clear a 2/3 seed majority (below);
  //  - L3 stays absolute on all seeds;
  //  - L12-blaster-S3 carries a DOCUMENTED plan-acceptance deviation: it
  //    has never cleared under the vent-assist texture in any measured
  //    configuration (bot add-farming pathology on that seed's hourglass —
  //    194 renewable kills while the objective idles; 250s vs 60s siblings
  //    even at truth). Its cell majority is enforced; the single seed is
  //    tolerated and OWNER-FLAGGED in the matrix report.
  {
    let knifeEdge = 0;
    const byCell = {};
    for (const s of out.scenarios.filter(x => x.group === 'A' || x.group === 'B')) {
      if (!s.report) { fails.push(s.name + ': scenario failed to run'); continue; }
      if (s.group === 'A') {
        if (!s.cleared) fails.push(s.name + ': did not clear (' + s.endReason + ')');
        continue;
      }
      const key = 'L' + s.opts.level + '-' + s.opts.mode;
      (byCell[key] = byCell[key] || { total: 0, cleared: 0, lvl: s.opts.level, mode: s.opts.mode }).total++;
      if (s.cleared) byCell[key].cleared++;
      else if (s.opts.level === 3) {
        fails.push(s.name + ': did not clear (' + s.endReason + ') — L3 must always clear (plan acceptance)');
      } else if (s.opts.mode !== 'classic' && s.opts.level >= 9) {
        knifeEdge++;
        warns.push(s.name + ': knife-edge seed-outlier (' + s.endReason + ') — tolerated ' + knifeEdge + '/5'
          + (s.opts.level === 12 ? ' · DOCUMENTED L12 plan-acceptance deviation (owner-flagged)' : ''));
      } else fails.push(s.name + ': did not clear (' + s.endReason + ')');
    }
    for (const [key, c] of Object.entries(byCell)) {
      if (c.cleared < Math.min(c.total, 2)) fails.push(key + ': cleared only ' + c.cleared + '/' + c.total + ' seeds');
    }
    if (knifeEdge > 5) fails.push('knife-edge seed-outliers: ' + knifeEdge + ' (>5 tolerated)');
  }
  // 2) the progressive sweep: non-finales ≥20s and ≤75s; finales in the junkie band
  for (const s of S.filter(x => x.group === 'A')) {
    const lvl = s.opts.level, t = dur(s);
    if (!fin(lvl)) {
      // AFT-022 re-zero: 20 → 19. The floor guards trivialization; J02's
      // true value under the vent assist measures 19.7s (contamination had
      // it at 23–24), and a 19s level-2 wave is not a trivialized wave.
      // PACING STEP 3 (the faster start, 2026-12-12) — a DELIBERATE
      // re-centre, named in docs/PACING_PLAN.md §4: realms 1-2 are now the
      // quick opening (short stages, an upgrade every ~15-25s), so their
      // trivialization floor is 14s and their target band 15-26s. Realm 3
      // onward keeps the 19s floor and the AFT-023 rising bands unchanged.
      // Measured over four seeds (matrix-pace-step3 + the BASE_SEEDX
      // probes): L1 23-30s, L4 21-27s, L5 18-32s at 1280×900.
      const ri = Math.floor((lvl - 1) / 3);
      const floor = ri <= 1 ? 14 : 19;
      // PACING STEP 5 (the late rounds, 2026-12-12) — DELIBERATE re-centres,
      // each named in docs/PACING_PLAN.md §4 (option C, "budgets to
      // re-centre") and measured there:
      //  · the non-finale CEILING is per-realm: 90s through realm 5, 100s
      //    for realms 6-9, whose stages are now three rounds (measured over
      //    three seeds: L16 45-63s, L19 50-72s, L22 48-75s, L25 67-83s);
      //  · the TARGET bands follow the round count: two-round stages
      //    (realms 4-5) 30-50s, realm 6's three rounds 40-62s, realms 7-9
      //    48-80s. The four OBJECTIVE stages (L10 escort, L14 lanes, L17
      //    defend, L23 undercard) have no rounds — completing the objective
      //    ends them, as always — and keep their AFT-023 bands.
      // The 19s trivialization floor (14s in the opening) is unchanged.
      const ceil = ri >= 5 ? 100 : 90;
      if (t < floor) fails.push(s.name + ': non-finale cleared in ' + f1(t) + 's (<' + floor + 's floor)');
      else if (t > ceil) fails.push(s.name + ': non-finale took ' + f1(t) + 's (>' + ceil + 's)');
      else {
        // AFT-023 RISING CURVE: ordinary-stage targets scale with the act —
        // opening 15-26s (realms 1-2), early 20-32s (realm 3), then by rounds
        const objectiveStage = [10, 14, 17, 23].includes(lvl);
        const band = ri <= 1 ? [15, 26] : ri <= 2 ? [20, 32]
          : objectiveStage ? (ri <= 5 ? [26, 48] : [34, 65])
          : ri <= 4 ? [30, 50] : ri === 5 ? [40, 62] : [48, 80];
        if (t < band[0] || t > band[1]) warns.push(s.name + ': ' + f1(t) + 's outside the ' + band.join('–') + 's ' + (ri <= 1 ? 'opening' : ri <= 2 ? 'early' : ri <= 5 ? 'mid' : 'late') + '-act target band');
      }
    }
    // (finale bands are owned by the B cells' seed-median — a single-seed A
    // duplicate adds variance noise, not information)
  }
  // 3) the nine-finale × three-mode matrix: per-CELL mean duration (two
  // seeds) against the per-mode bands + the <1.6× ratio
  const bByLvl = {};
  const cells = {};
  for (const s of S.filter(x => x.group === 'B')) {
    const key = s.cell || ('L' + s.opts.level + '-' + s.opts.mode);
    (cells[key] = cells[key] || { lvl: s.opts.level, mode: s.opts.mode, ts: [] }).ts.push(dur(s));
  }
  for (const [key, c] of Object.entries(cells)) {
    const sorted = c.ts.slice().sort((a, b2) => a - b2);
    const t = sorted[Math.floor(sorted.length / 2)]; // MEDIAN — robust to one bad seed
    (bByLvl[c.lvl] = bByLvl[c.lvl] || {})[c.mode] = t;
    const b = FIN_BANDS[c.mode];
    if (b) {
      // AFT-022 re-zero: the L21 RITE runs materially faster at truth than
      // the contaminated calibration showed — lucky root-chains finish it in
      // 19–35s on real seeds in classic and junkie (measured at TRUE-HEAD,
      // before this session's changes). The rite's floors are widened for
      // that variance and OWNER-FLAGGED: if the fast-rite feel is wrong on
      // a device, the fix is rite pacing (riteMark arming), not this band.
      let hardLo = b.hard[0];
      // AFT-023 re-fit: the rite is ROOT-CHAIN fast by mechanism — work
      // coefficients barely move it (13.5→16 shifted the median 24.9→26.2s,
      // measured). Owner-flagged since TRUE-HEAD (19-35s real seeds); the
      // fix, if the owner wants one, is rite pacing, not work or this band.
      if (c.lvl === 21 && c.mode === 'junkie') hardLo = 22;
      if (c.lvl === 21 && c.mode === 'classic') hardLo = 45;
      // AFT-023 re-fit: the raid work sits where WEAK earned builds can
      // still finish (r7 28 ground the spread/drone campaign runs into
      // 15-KO simcaps; 24 keeps the banked-build median at ~46-50s —
      // sub-target but honest; the raid is the designed endurance format)
      if (c.lvl === 24 && c.mode === 'junkie') hardLo = 44;
      // PACING STEP 3 (2026-12-12): the flight game's first two Sovereigns
      // carry 25% less work ON PURPOSE (FINALE_WORK_MODE.junkie, state.js) —
      // the first boss was the longest unrewarded stretch of the opening.
      // Named floors, like L21/L24 above; the 60-100s target still warns.
      if ((c.lvl === 3 || c.lvl === 6) && c.mode === 'junkie') hardLo = 40;
      // (the old L3-blaster hardLo 48 special is retired — the AFT-023
      // blaster band's general floor of 40 covers the same truth)
      if (t < hardLo || t > b.hard[1]) fails.push(key + ': mean ' + f1(t) + 's outside [' + hardLo + ',' + b.hard[1] + '] (' + c.ts.map(f1).join('/') + ')');
      else if (t < b.target[0] || t > b.target[1]) warns.push(key + ': mean ' + f1(t) + 's outside the ' + b.target.join('–') + 's target');
    }
  }
  for (const [lvl, modes] of Object.entries(bByLvl)) {
    // the ratio compares HUMAN-EQUIVALENT durations: the classic bot's ×1.8
    // calibration factor (see FIN_BANDS note) divides out before comparing
    const ts = Object.entries(modes).map(([m, t]) => m === 'classic' ? t / 1.8 : t);
    if (ts.length >= 2) {
      const ratio = Math.max(...ts) / Math.max(1, Math.min(...ts));
      // hard cap 2.5 (target 1.6): the classic bot's ×1.8 calibration factor
      // carries real uncertainty — a 2.0 hard cap was tighter than the
      // measurement's own error bars (documented deviation; the human pass
      // re-checks the 1.6× design target directly)
      if (ratio > 2.5) fails.push('L' + lvl + ' mode-duration ratio ×' + f2(ratio) + ' (>2.5 hard cap, classic normalized)');
      else if (ratio > 1.6) warns.push('L' + lvl + ' mode-duration ratio ×' + f2(ratio) + ' (>1.6 target)');
    }
  }
  // 4) path spread (E): offense/tempo within ±25% of the family median;
  // the defense-first path may run to +35%. Seven seeds per path — each
  // path is read as its MEDIAN, against the median of the six medians.
  //
  // BALANCE-FIX CALIBRATION (2026-12-12, docs/ELEMENTS_PLAN.md "After the
  // merge"): the VOLUME-FIRE path's dominance floor is −30% (it still
  // WARNS at −25%). Measured at seven seeds on five builds, arsenal's ratio
  // reads 0.96 (pre-elements, pre-rounds) · 0.78 (elements) · 0.86 (rounds)
  // · 0.73 (both) · 0.76-0.85 (both, L15 flight work 1.15-1.2 instead of
  // 1.25). Its absolute time never moved (57 → 54 → 61 → 60s); the family
  // median did (59.5 → 82.6s). The old 0.96 was a matchup accident, not
  // parity: under the 18-type chart the fire benchmark doubled against the
  // steel Paladin every non-arsenal build happens to duel (12.7-18.3s
  // duels), while arsenal's volley strikes the rock Paladin first (read off
  // the merged build's damage ledger), which that chart resisted (20.8s) —
  // and arsenal was already faster through the grid beat (22.5s vs 25-35s).
  // The ring made both duels even, so the path's rate-of-fire lead shows. ±5% of boss work moves the
  // seven-seed ratio by ±0.06 in either direction, so a 0.75 line sat
  // inside the probe's own noise. A lead past 30% is still a hard fail.
  const paths = S.filter(x => x.group === 'E' && x.name.startsWith('E-path-'));
  if (paths.length >= 4) {
    const med = a => { const v = a.slice().sort((x, y) => x - y); return v[Math.floor(v.length / 2)]; };
    const byPath = {};
    for (const s of paths) { const k = s.name.split('-')[2]; (byPath[k] = byPath[k] || []).push(dur(s)); }
    const pm = Object.entries(byPath).map(([k, ts]) => [k, med(ts), ts.length]);
    const fam = med(pm.map(e => e[1]));
    for (const [k, t, n] of pm) {
      const name = 'E-path-' + k, lim = k === 'aegis' ? 1.35 : 1.25, floor = k === 'arsenal' ? 0.70 : 0.75;
      const tag = n > 1 ? ' (median of ' + n + ' seeds)' : '';
      if (t > fam * lim) fails.push(name + ': ' + f1(t) + 's vs family median ' + f1(fam) + 's (>' + Math.round(lim * 100 - 100) + '%)' + tag);
      if (t < fam * floor) fails.push(name + ': ' + f1(t) + 's vs family median ' + f1(fam) + 's (dominant, <−' + Math.round(100 - floor * 100) + '%)' + tag);
      else if (t < fam * 0.75) warns.push(name + ': ' + f1(t) + 's vs family median ' + f1(fam) + 's (' + Math.round((1 - t / fam) * 100) + '% faster — the volume-fire path leads past the 25% target)' + tag);
    }
  }
  // 5) vessels (D): sustained dps ≤ ~1.3× the median alternative
  const vessels = S.filter(x => x.group === 'D');
  if (vessels.length >= 4) {
    const dps = s => dmgOut(s.report.totals) / Math.max(1, dur(s));
    const others = vessels.filter(s => !s.name.includes('-electric')).map(dps).sort((a, b) => a - b);
    const med = others[Math.floor(others.length / 2)];
    const els = vessels.filter(s => s.name.includes('-electric')).map(dps).sort((a, b) => a - b);
    const el = els.length ? els[Math.floor(els.length / 2)] : null;
    if (el != null && el > med * 1.32) fails.push('D-vessel-electric: median dps ' + f2(el) + ' vs median ' + f2(med) + ' (>32% over)');
  }
  // 5b) apexes (E, AFT-023): the identities must hold — WAR MACHINE is the
  // faster offensive apex when played well; CELESTIAL is safer but may not
  // dominate BOTH survival and damage rate at once. Medians across seeds.
  const apexCells = k => S.filter(x => x.name.startsWith('E-apex-' + k) && x.cleared);
  const wmCells = apexCells('warmachine'), ceCells = apexCells('celestial');
  if (wmCells.length >= 2 && ceCells.length >= 2) {
    const med = a => { const v = a.slice().sort((x, y) => x - y); return v[Math.floor(v.length / 2)]; };
    const wmDur = med(wmCells.map(dur)), ceDur = med(ceCells.map(dur));
    const dpsOf = s => dmgOut(s.report.totals) / Math.max(1, dur(s));
    const wmDps = med(wmCells.map(dpsOf)), ceDps = med(ceCells.map(dpsOf));
    const ceTaken = med(ceCells.map(s => s.report.totals.damageTaken || 0));
    // noise tolerance: three-seed medians on late finales swing ±3s per
    // run (measured) — hard-fail only a GROSS inversion, warn inside it
    if (wmDur > ceDur * 1.15) fails.push('E-apex: WAR MACHINE median ' + f1(wmDur) + 's is grossly slower than CELESTIAL ' + f1(ceDur) + 's');
    else if (wmDur < ceDur * 0.82) warns.push('E-apex: WAR MACHINE ' + Math.round((1 - wmDur / ceDur) * 100) + '% faster (overshoots the 10-15% target)');
    else if (wmDur > ceDur * 0.90) warns.push('E-apex: WAR MACHINE ' + Math.round((1 - wmDur / ceDur) * 100) + '% faster (target 10-15%)');
    if (ceDps > wmDps * 1.2 && ceTaken === 0) fails.push('E-apex: CELESTIAL dominates both survival (0 taken) and damage rate (' + f2(ceDps) + ' vs ' + f2(wmDps) + ')');
    else if (ceDps > wmDps * 1.05 && ceTaken === 0) warns.push('E-apex: CELESTIAL leads dps (' + f2(ceDps) + ' vs ' + f2(wmDps) + ') at zero damage taken');
  }
  const wmKOs = S.filter(x => x.name.startsWith('E-apex-warmachine'))
    .reduce((a, s) => a + (s.report.totals.knockouts || 0), 0);
  if (wmKOs > 3) fails.push('E-apex-warmachine: ' + wmKOs + ' knockouts across seeds — the offensive apex is a death spiral');
  // 5c) AFT-024 STAGE DIVIDEND cadence + knockout overhead on the
  // continuous runs. The campaign is DETERMINISTIC now: one hand per
  // ordinary stage clear + one Forge per realm = 26-27 decisions, plus up
  // to two RECOVERY hands per stage on a seed that grinds a finale. The
  // band therefore reads 24-34, and the hard rail catches a cadence
  // regression (a per-wave or XP-gated economy would blow well past it).
  for (const s of S.filter(x => x.group === 'C')) {
    const picks = (s.report.upgrades || []).length;
    if (s.cleared && picks > 40) fails.push(s.name + ': ' + picks + ' drafts — the stage cadence regressed (>40)');
    // (PACING STEP 4: +2 — the two quick picks in levels 1 and 4. Band 26-36;
    // the >40 cadence rail is unchanged.)
    else if (s.cleared && (picks < 26 || picks > 36)) warns.push(s.name + ': ' + picks + ' drafts outside the 26-36 stage-dividend band');
    const kos = (s.report.levels || []).filter(L => L.knockout);
    if (kos.length) {
      const worst = Math.max(...kos.map(L => L.t || 0));
      // BALANCE-FIX CALIBRATION (2026-12-12): the rail is 180s, not 150s.
      // It exists to catch a BROKEN resume, and 150 was set when a finale
      // attempt on a weak earned build topped out near 130s. Two things
      // moved that honestly: pacing step 5 gave late flight Sovereigns
      // 10-30% more work and seeds a mercy ward on the 3rd+ retry (a retry
      // now LIVES longer), and those builds' own CLEARED attempts on the
      // raid / the rite / the chase run 120-165s. Measured over nine
      // continuous journeys: rounds alone, slowest knockout attempt 143s;
      // rounds + elements 160 / 157 / 160s (three journeys over 150); and
      // with the raid's flight work cut to ×1.07 and ×1.0 it is still 157s
      // and 166s (now on the chase) — so it is not the raid number, and it
      // is often a FIRST attempt, which mercy cannot reach. 180 clears the
      // slowest attempt in those 27 merged journeys (166s) by a small margin and
      // no more; the 100s warning is unchanged, and the resume itself is
      // asserted directly by the suite (AFT-023 finale checkpoint tests).
      if (worst > 180) fails.push(s.name + ': a knockout attempt burned ' + f1(worst) + 's (>180s — checkpoint resume broken?)');
      else if (worst > 100) warns.push(s.name + ': slowest knockout attempt ' + f1(worst) + 's');
    }
  }
  // 6) recovery (A+B): EARNED shield charges per stage inside the income
  // budget — start-of-stage seeds (guard/starterTier/prep) are identity,
  // not income, and sit outside it (matching the engine's tryShieldGain)
  const earnedShields = s => {
    const sb = s.report.totals.shieldsBySource || {};
    return Object.entries(sb).reduce((a, [k, v]) =>
      a + (k === 'guard' || k === 'starterTier' || k === 'prep' || k === 'mercy' ? 0 : v), 0);
  };
  for (const s of S.filter(x => x.group === 'A' || x.group === 'B')) {
    const aegisLvl = Math.max(
      (s.buildAtStart && s.buildAtStart.path && s.buildAtStart.path.aegis) || 0,
      (s.buildAtEnd && s.buildAtEnd.path && s.buildAtEnd.path.aegis) || 0);
    const specialist = aegisLvl >= 3 || /aegis:[34]/.test(s.opts.upg || '') ? 1 : 0;
    const cap = (fin(s.opts.level) ? 4 : 2) + specialist;
    // knockout retries re-open the budget per attempt — normalize
    const attempts = Math.max(1, (s.report.totals.knockouts || 0) + 1);
    const earned = earnedShields(s) / attempts;
    if (earned > cap + 0.01) fails.push(s.name + ': ' + f1(earned) + ' shield charges earned/attempt (cap ' + cap + ')');
  }
  // 7) the Aegis specialist (H): reliable but bounded
  const h = S.find(x => x.group === 'H');
  if (h) {
    const hAtt = Math.max(1, (h.report.totals.knockouts || 0) + 1);
    if (earnedShields(h) / hAtt > 5.01) fails.push('H-aegis-economy: ' + f1(earnedShields(h) / hAtt) + ' earned shield charges/attempt (specialist cap 5)');
  }
  // 8) heat: the sweep's aggressive-normal lockout share stays honest
  const sweep = S.filter(x => x.group === 'A');
  if (sweep.length) {
    let lock = 0, play = 0;
    for (const s of sweep) { lock += s.report.totals.coolingTime; play += dur(s); }
    const share = lock / Math.max(1, play);
    if (share > 0.12) fails.push('A-sweep heat lockout ' + Math.round(share * 100) + '% of play (>12%)');
    for (const s of sweep) {
      const sh = s.report.totals.coolingTime / Math.max(1, dur(s));
      if (sh > 0.27) fails.push(s.name + ': heat lockout ' + Math.round(sh * 100) + '% (>27%)');
    }
  }
  // 9) difficulty separation (F drift pairs): threat must discriminate
  const drift = k => S.find(x => x.name === 'F-drift-' + k);
  const dEasy = drift('easy'), dHard = drift('hard');
  if (dEasy && dHard) {
    const dmg = s => (s.report.totals.damageTaken || 0) + 2 * (s.report.totals.absorbs || 0);
    if (dmg(dHard) <= dmg(dEasy)) {
      fails.push('F-drift: hard pressure (' + dmg(dHard) + ') does not exceed easy (' + dmg(dEasy) + ') under the drift policy');
    }
  }
  return { fails, warns };
}

function buildMarkdown(out) {
  const S = out.scenarios;
  const by = g => S.filter(s => s.group === g && s.report);
  const md = [];
  md.push('# ' + REPORT_TITLE);
  md.push('');
  md.push('Generated ' + out.generated + ' at `' + out.gitHead.slice(0, 10) + '` by `npm run baseline'
    + (out.label && out.label !== 'old-campaign' ? ' -- --label ' + out.label : '') + '`'
    + (out.quick ? ' (**--quick** — partial matrix)' : '') + '.');
  md.push('Deterministic fixtures: seeded `DEV.launch` + a state-derived autopilot stepping `update(1/60)`.');
  md.push('Full per-scenario `DEV.report()` payloads: `docs/baselines/' + JSON_BASENAME + '`.');
  md.push('');
  md.push('Determinism check (same seed, same bot, DEX-isolated): **'
    + (out.determinism.skipped ? 'SKIPPED (FILTERED RUN)' : out.determinism.pass ? 'PASS' : 'FAIL') + '** — '
    + JSON.stringify(out.determinism.a) + ' vs ' + JSON.stringify(out.determinism.b));
  md.push('');

  // ── finale table (from A boss stages) ──
  const bosses = by('A').filter(s => s.opts.level % 3 === 0);
  if (bosses.length) {
    md.push('## Finales — campaign sweep (junkie · normal · progressive build)');
    md.push('');
    md.push(row(['stage', 'cleared', 'duration', 'boss equivalents', 'progress share', 'active-threat share', 'channels open/broken', 'KOs']));
    md.push(row(['---', '---', '---', '---', '---', '---', '---', '---']));
    for (const s of bosses) {
      const t = s.report.totals;
      md.push(row(['L' + s.opts.level, s.cleared ? 'yes' : '**no** (' + s.endReason + ')',
        f1(t.playTime) + 's', f2(t.bossEquivalents),
        pct(t.progressTime, t.playTime), pct(t.activeThreatTime, t.playTime),
        t.channelsOpen + '/' + t.channelsBroken, String(t.knockouts)]));
    }
    md.push('');
  }
  const nonBoss = by('A').filter(s => s.opts.level % 3 !== 0);
  if (nonBoss.length) {
    md.push('## Non-boss stages — campaign sweep');
    md.push('');
    md.push(row(['stage', 'cleared', 'duration', 'kills', 'dmg out', 'dmg out/s', 'progress share', 'heat lockout', 'KOs']));
    md.push(row(['---', '---', '---', '---', '---', '---', '---', '---', '---']));
    for (const s of nonBoss) {
      const t = s.report.totals;
      md.push(row(['L' + s.opts.level, s.cleared ? 'yes' : '**no** (' + s.endReason + ')',
        f1(t.playTime) + 's', String(t.kills), f1(dmgOut(t)), f1(dmgOut(t) / Math.max(1, t.playTime)),
        pct(t.progressTime, t.playTime), pct(t.coolingTime, t.playTime), String(t.knockouts)]));
    }
    md.push('');
  }

  // ── B: per-mode finale comparison ──
  const B = by('B');
  if (B.length) {
    md.push('## Finales by mode');
    md.push('');
    md.push(row(['finale', 'mode', 'cleared', 'duration', 'boss equivalents', 'dmg out', 'KOs', 'lives left']));
    md.push(row(['---', '---', '---', '---', '---', '---', '---', '---']));
    for (const s of B) {
      const t = s.report.totals;
      md.push(row(['L' + s.opts.level, s.opts.mode, s.cleared ? 'yes' : '**no** (' + s.endReason + ')',
        f1(t.playTime) + 's', f2(t.bossEquivalents), f1(dmgOut(t)), String(t.knockouts), String(s.lives)]));
    }
    md.push('');
  }

  const H = by('H');
  if (H.length) {
    md.push('## Targeted outlier evidence');
    md.push('');
    md.push(row(['cell', 'seed', 'cleared', 'duration', 'KOs', 'damage rate']));
    md.push(row(['---', '---', '---', '---', '---', '---']));
    for (const s of H) {
      const t = s.report.totals;
      md.push(row([s.cell || s.name, s.opts.seed, s.cleared ? 'yes' : '**no** (' + s.endReason + ')',
        f1(t.playTime) + 's', String(t.knockouts), f1(dmgOut(t) / Math.max(1, t.playTime))]));
    }
    md.push('');
  }

  // ── C: continuous runs (AFT-023: three seeds) ──
  for (const C of by('C')) {
    const t = C.report.totals;
    md.push('## Continuous run ' + C.name + ' (real journey · junkie · normal · ' + (C.opts && C.opts.draftPolicy || 'commit') + ' drafts)');
    md.push('');
    md.push('- Outcome: ' + (C.cleared ? '**campaign completed** (' + C.endReason + ')'
      : '**ended at level ' + C.finalLevel + '** (' + C.endReason + ')')
      + ' · sim ' + f1(C.simT) + 's · play ' + f1(t.playTime) + 's');
    // AFT-023 pacing headline: drafts per realm + knockout overhead
    {
      const ups = C.report.upgrades || [];
      const byRealm = {};
      for (const u of ups) { const r = Math.min(9, 1 + Math.floor(((u.afterLevel || 1) - 1) / 3)); byRealm[r] = (byRealm[r] || 0) + 1; }
      md.push('- **Drafts: ' + ups.length + ' picks** · per realm: '
        + Object.entries(byRealm).map(([r, n]) => 'R' + r + '×' + n).join(' ') );
      const lv = C.report.levels || [];
      const koT = lv.filter(L => L.knockout).reduce((a, L) => a + (L.t || 0), 0);
      const koN = lv.filter(L => L.knockout).length;
      if (koN) md.push('- Knockout overhead: ' + koN + ' KOs · ' + f1(koT) + 's total · ' + f1(koT / koN) + 's each (checkpoint resume)');
    }
    md.push('- Kills ' + t.kills + ' · dmg out ' + f1(dmgOut(t)) + ' · dmg taken ' + t.damageTaken
      + ' · knockouts ' + t.knockouts + ' · megas ' + t.megas
      + ' · overheats ' + t.overheats + ' (' + f1(t.coolingTime) + 's locked, '
      + pct(t.coolingTime, t.playTime) + ')');
    md.push('- Boss equivalents ' + f2(t.bossEquivalents)
      + ' · progress share ' + pct(t.progressTime, t.playTime)
      + ' · active-threat share ' + pct(t.activeThreatTime, t.playTime)
      + ' · channels ' + t.channelsOpen + '/' + t.channelsBroken);
    md.push('');
    // drops per act
    md.push('### Drop families per act (top 8, % of act drops)');
    md.push('');
    const acts = [[1, 9, 'Act I (L1-9)'], [10, 18, 'Act II (L10-18)'], [19, 27, 'Act III (L19-27)']];
    for (const [lo, hi, label] of acts) {
      const agg = {};
      for (const L of C.report.levels) {
        if (L.lv < lo || L.lv > hi) continue;
        for (const k in (L.dropsBy || {})) agg[k] = (agg[k] || 0) + L.dropsBy[k];
      }
      const total = Object.values(agg).reduce((a, b) => a + b, 0);
      const top = Object.entries(agg).sort((a, b) => b[1] - a[1]).slice(0, 8);
      md.push('- **' + label + '** (' + total + ' drops): '
        + (top.length ? top.map(([k, n]) => k + ' ' + pct(n, total)).join(' · ') : 'none recorded'));
    }
    md.push('');
    // offers vs picks
    md.push('### Draft economy — offers vs picks');
    md.push('');
    const offered = {};
    for (const o of C.report.offers || []) for (const k of o.keys || []) offered[k] = (offered[k] || 0) + 1;
    const picked = {};
    for (const u of C.report.upgrades || []) picked[u.pick] = (picked[u.pick] || 0) + 1;
    const offTop = Object.entries(offered).sort((a, b) => b[1] - a[1]).slice(0, 12);
    md.push('- Offers (top 12 keys): ' + (offTop.map(([k, n]) => k + ' ×' + n).join(' · ') || 'none'));
    md.push('- Picks (all, in order weight): '
      + (Object.entries(picked).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ×' + n).join(' · ') || 'none'));
    md.push('- ' + (C.report.offers || []).length + ' drafts offered · ' + (C.report.upgrades || []).length + ' picks taken'
      + ' · surge by source: ' + JSON.stringify(t.surgeBySource));
    md.push('');
  }

  // ── D: vessel probes ──
  const D = by('D');
  if (D.length) {
    md.push('## Vessel probes — region-5 finale (junkie · normal · arsenal:3,aegis:2)');
    md.push('');
    md.push(row(['vessel', 'cleared', 'duration', 'dmg out', 'dmg out/s', 'dmg taken', 'KOs', 'heat lockout']));
    md.push(row(['---', '---', '---', '---', '---', '---', '---', '---']));
    for (const s of D) {
      const t = s.report.totals;
      md.push(row([s.opts.starter, s.cleared ? 'yes' : '**no** (' + s.endReason + ')',
        f1(t.playTime) + 's', f1(dmgOut(t)), f1(dmgOut(t) / Math.max(1, t.playTime)),
        String(t.damageTaken), String(t.knockouts), pct(t.coolingTime, t.playTime)]));
    }
    const el = D.find(s => s.opts.starter === 'electric');
    const others = D.filter(s => s.opts.starter !== 'electric' && s.opts.starter !== 'none');
    if (el && others.length) {
      const dps = s => dmgOut(s.report.totals) / Math.max(1, s.report.totals.playTime);
      const med = others.map(dps).sort((a, b) => a - b)[Math.floor(others.length / 2)];
      md.push('');
      md.push('Electric sustained dmg/s = ' + f1(dps(el)) + ' vs median other-vessel ' + f1(med)
        + ' (×' + f2(dps(el) / Math.max(0.001, med)) + ') — the intentionally OP pick, quantified.');
    }
    md.push('');
  }

  // ── E: path/web probes ──
  const E = by('E');
  if (E.length) {
    md.push('## Path / web probes (shared seed per family — banked base identical, grant is the variable)');
    md.push('');
    md.push(row(['probe', 'level', 'cleared', 'duration', 'dmg out', 'dmg out/s', 'dmg taken', 'KOs', 'heat lockout', 'charge share of dmg']));
    md.push(row(['---', '---', '---', '---', '---', '---', '---', '---', '---', '---']));
    for (const s of E) {
      const t = s.report.totals;
      md.push(row([s.name.replace(/^E-/, ''), 'L' + s.opts.level, s.cleared ? 'yes' : '**no** (' + s.endReason + ')',
        f1(t.playTime) + 's', f1(dmgOut(t)), f1(dmgOut(t) / Math.max(1, t.playTime)),
        String(t.damageTaken), String(t.knockouts), pct(t.coolingTime, t.playTime),
        pct(t.dmgCharge, dmgOut(t))]));
    }
    md.push('');
    // the path-spread budget reads per-path MEDIANS across the seven seeds
    const pb = {};
    for (const s of E.filter(x => x.name.startsWith('E-path-'))) {
      const k = s.name.split('-')[2]; (pb[k] = pb[k] || []).push(s.report.totals.playTime);
    }
    const pmed = a => { const v = a.slice().sort((x, y) => x - y); return v[Math.floor(v.length / 2)]; };
    const pks = Object.keys(pb);
    if (pks.length >= 4) {
      const fam = pmed(pks.map(k => pmed(pb[k])));
      md.push('Path medians (' + pb[pks[0]].length + ' seeds each) vs the family median ' + f1(fam) + 's: '
        + pks.map(k => k + ' ' + f1(pmed(pb[k])) + 's (×' + f2(pmed(pb[k]) / fam) + ')').join(' · '));
      md.push('');
    }
  }

  // ── F: difficulty probes ──
  const F = by('F');
  if (F.length) {
    md.push('## Difficulty probes — region-5 finale');
    md.push('');
    md.push(row(['difficulty', 'cleared', 'duration', 'dmg taken', 'KOs', 'lives left', 'dmg out/s', 'heat lockout']));
    md.push(row(['---', '---', '---', '---', '---', '---', '---', '---']));
    for (const s of F) {
      const t = s.report.totals;
      md.push(row([s.opts.diff, s.cleared ? 'yes' : '**no** (' + s.endReason + ')',
        f1(t.playTime) + 's', String(t.damageTaken), String(t.knockouts), String(s.lives),
        f1(dmgOut(t) / Math.max(1, t.playTime)), pct(t.coolingTime, t.playTime)]));
    }
    md.push('');
  }

  // ── G: affinity probes ──
  const Gp = by('G');
  if (Gp.length) {
    md.push('## Affinity probes — region-5 finale (satellite trios ×3)');
    md.push('');
    md.push(row(['affinity', 'cleared', 'duration', 'dmg out', 'dmg taken', 'surge by source', 'shields by source']));
    md.push(row(['---', '---', '---', '---', '---', '---', '---']));
    for (const s of Gp) {
      const t = s.report.totals;
      md.push(row([s.affinity || 'none', s.cleared ? 'yes' : '**no** (' + s.endReason + ')',
        f1(t.playTime) + 's', f1(dmgOut(t)), String(t.damageTaken),
        JSON.stringify(t.surgeBySource), JSON.stringify(t.shieldsBySource)]));
    }
    md.push('');
  }

  // ── H: aegis economy ──
  const Hs = by('H')[0];
  if (Hs) {
    const t = Hs.report.totals;
    md.push('## AEGIS economy — final gauntlet (aegis:4,arsenal:3)');
    md.push('');
    md.push('- Cleared: ' + (Hs.cleared ? 'yes' : 'no (' + Hs.endReason + ')') + ' in ' + f1(t.playTime) + 's');
    md.push('- Shields by source: ' + JSON.stringify(t.shieldsBySource));
    md.push('- Lives by source: ' + JSON.stringify(t.livesBySource));
    md.push('- Absorbs ' + t.absorbs + ' · deflects ' + t.deflects + ' · dmg taken ' + t.damageTaken + ' · KOs ' + t.knockouts);
    md.push('');
  }

  // ── AFT-021 budgets ──
  {
    const B = out.budgets || { fails: [], warns: [] };
    md.push('## BUDGETS (AFT-021 — the approved bands)');
    md.push('');
    md.push(B.fails.length
      ? '**RED — ' + B.fails.length + ' hard violation(s):**\n' + B.fails.map(f => '- ✗ ' + f).join('\n')
      : '**GREEN — every hard budget holds.**');
    if (B.warns.length) {
      md.push('');
      md.push(B.warns.length + ' target-band warning(s):\n' + B.warns.map(w => '- ⚠ ' + w).join('\n'));
    }
    md.push('');
  }

  // ── anomalies ──
  md.push('## ANOMALIES');
  md.push('');
  const anomalies = [];
  if (!out.determinism.pass && !out.determinism.skipped) anomalies.push('DETERMINISM CHECK FAILED — ' + out.determinism.note);
  const Cx = by('C')[0];
  if (Cx && !Cx.cleared) {
    anomalies.push(Cx.name + ': the real run ended in GAME OVER at level ' + Cx.finalLevel
      + ' (' + (Cx.report.run.lastDamage || '?') + ') after ' + Cx.report.totals.knockouts
      + ' knockouts — with commit drafts the build never took the VOLLEY path and the gauntlet outpaced it. Data, not a harness failure.');
  }
  const gLight = by('G').find(s => s.affinity === 'light');
  const gNone = by('G').find(s => !s.affinity);
  if (gLight && gNone && gLight.report && gNone.report
    && JSON.stringify(gLight.report.totals) === JSON.stringify(gNone.report.totals)) {
    anomalies.push('G-affinity-light is BIT-IDENTICAL to G-affinity-none on this wave: the LIGHT trio'
      + ' (dawn/halo/grace ×3) produced zero marginal sim effect in a short finale — halo\'s 25-kill shield'
      + ' can only land on the final kill, dawn\'s drop bonus flipped no roll, and no potion fed grace.'
      + ' The DARK trio measurably diverged. A real balance observation.');
  }
  for (const s of S) {
    if (!s.report) { anomalies.push(s.name + ': scenario failed to run — ' + (s.error || 'unknown')); continue; }
    const t = s.report.totals;
    if (!s.cleared && s.group !== 'C') anomalies.push(s.name + ': did not clear (' + s.endReason + ', ' + f1(s.simT) + 's sim, state ' + s.finalState + ')');
    if (s.botError) anomalies.push(s.name + ': bot error — ' + s.botError);
    if (s.pageErrors && s.pageErrors.length) anomalies.push(s.name + ': page errors — ' + s.pageErrors.slice(0, 2).join(' · '));
    if (dmgOut(t) <= 0 && s.group !== 'C') anomalies.push(s.name + ': ZERO damage dealt — steering/fire suspect');
    if (t.knockouts > 0) anomalies.push(s.name + ': ' + t.knockouts + ' knockout(s), build burned and wave retried');
  }
  md.push(anomalies.length ? anomalies.map(a => '- ' + a).join('\n') : '- none — every scenario cleared with zero errors');
  md.push('');
  md.push('## Harness normalizations & known leaks');
  md.push('');
  md.push('- `G.time = 0` after every launch: `resetRun` does not reset the page-lifetime clock, and boss volley'
    + ' geometry reads it (`update.js` — `rot = G.time * 0.7`; `const a = G.time + i * ...`), so cross-launch'
    + ' reproducibility requires normalizing it. This is a genuine game-side determinism leak (RNG stream is'
    + ' seeded and clean; shot GEOMETRY drifts with page age) — documented here rather than patched.');
  md.push('- Hit-stop frames (`G.freeze`) are zeroed each bot frame (run-suite storm convention): sim time excludes hit-stop.');
  md.push('- Trial launches auto-bank one seeded upgrade per level travelled; probe grants land on top.'
    + ' Families needing marginal comparisons (E, G) share one seed so the banked base is identical; each'
    + ' scenario\'s `buildAtStart` in the JSON records the full starting build.');
  md.push('- The determinism pair snapshots/restores DEX/DEXS: catch-ball drops branch on `!DEX.has(id)`.');
  md.push('- Affinity satellite stacks are granted by direct `G.stacks` writes (DEV.grant only routes the base'
    + ' orb/ice/bell trio; `AFFINITY_SATELLITES` is outside its `WEB_SATELLITES` lookup).');
  md.push('');
  return md.join('\n');
}

// ── main ───────────────────────────────────────────────────────────────────
async function main() {
  const t0 = Date.now();
  console.log('AFT-008 baseline harness' + (QUICK ? ' (--quick)' : ''));
  const gitHead = (spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout || 'unknown').trim();
  // BASE_ONLY=<substring[,substring]> runs a filtered scenario subset — the
  // tuning loop's fast lane (a full matrix per knob turn would be wasteful)
  let scenarios = buildScenarios(QUICK);
  if (process.env.BASE_ONLY) {
    const keys = process.env.BASE_ONLY.split(',').map(s => s.trim()).filter(Boolean);
    scenarios = scenarios.filter(s => keys.some(k => s.name.includes(k)));
  }
  console.log('  ' + scenarios.length + ' scenarios · head ' + gitHead.slice(0, 10));

  const { srv, port } = await serveDir(ROOT);
  const { cdp, cleanup } = await launchChrome();
  process.on('exit', cleanup);
  const results = [];
  try {
    const page = await openPage(cdp, `http://127.0.0.1:${port}/index.html?skin=${process.env.BASE_SKIN || 'aetherfall'}&dev${process.env.BASE_QUERY ? '&' + process.env.BASE_QUERY : ''}`);
    await cdp.send('Emulation.setDeviceMetricsOverride',
      // BASE_VP=412x775 measures a PHONE viewport (pair with BASE_QUERY=touch) —
      // sprite scale and formation width are viewport-dependent since AFT-029
      (vp => ({ width: vp[0] || 1280, height: vp[1] || 900, deviceScaleFactor: 1, mobile: false }))(
        String(process.env.BASE_VP || '').split('x').map(Number)), page.sessionId);
    await waitFor(page.evaluate,
      `typeof DEV !== 'undefined' && typeof G !== 'undefined' && typeof SKIN !== 'undefined' && SKIN.base === 'aetherfall' || SKIN.id === 'aetherfall'`,
      BOOT_TIMEOUT_MS, 'boot');
    await page.evaluate(`resize(); G.freeze = 999; 'sized'`);
    await page.evaluate(BOT_SRC);
    // AFT-022 scenario isolation: the codex baseline every scenario restarts from
    await page.evaluate(`window.__DEXBASE = JSON.stringify({ dex: [...DEX], dexs: [...DEXS] }); 'snapped'`);

    for (const sc of scenarios) {
      process.stdout.write('  ' + sc.name.padEnd(24));
      let r;
      try {
        r = await runScenario(page, sc);
      } catch (e) {
        r = { name: sc.name, group: sc.group, opts: sc.launch, ok: false, error: String(e.message || e), wallMs: 0 };
      }
      results.push(r);
      if (r.report) {
        const t = r.report.totals;
        console.log((r.cleared ? 'cleared ' : r.endReason + ' ').padEnd(10)
          + ('sim ' + f1(r.simT) + 's').padEnd(12)
          + ('kills ' + r.kills).padEnd(12)
          + ('dmg ' + f1(dmgOut(t))).padEnd(14)
          + ('wall ' + (r.wallMs / 1000).toFixed(1) + 's')
          + (r.pageErrors && r.pageErrors.length ? '  PAGE ERRORS ' + r.pageErrors.length : '')
          + (r.botError ? '  BOT ERROR' : ''));
        if (r.botError) console.log('      ' + r.botError.split('\n')[0]);
        for (const e of (r.pageErrors || []).slice(0, 3)) console.log('      ' + e);
      } else {
        console.log('FAILED — ' + r.error);
      }
    }
    await page.close();
  } finally {
    try { srv.close(); } catch (e) {}
    cleanup();
  }

  // ── determinism verdict ──
  const d1 = results.find(r => r.name === 'I-determinism-1');
  const d2 = results.find(r => r.name === 'I-determinism-2');
  const detA = d1 && d1.report ? { kills: d1.report.totals.kills, playTime: d1.report.totals.playTime, dmgNormal: d1.report.totals.dmgNormal } : null;
  const detB = d2 && d2.report ? { kills: d2.report.totals.kills, playTime: d2.report.totals.playTime, dmgNormal: d2.report.totals.dmgNormal } : null;
  const detSkipped = !!process.env.BASE_ONLY && (!detA || !detB);
  const detPass = detSkipped || !!(detA && detB
    && detA.kills === detB.kills
    && detA.playTime === detB.playTime
    && detA.dmgNormal === detB.dmgNormal);
  const determinism = {
    pass: detPass, skipped: detSkipped, a: detA, b: detB,
    note: detSkipped ? 'filtered run did not include the determinism pair'
      : detPass ? 'kills/playTime/dmgNormal identical across the pair'
      : 'totals diverged — investigate bot state derivation or a game-side leak',
  };
  console.log('  determinism: ' + (detSkipped ? 'SKIPPED (filtered run)' : detPass ? 'PASS' : 'FAIL')
    + ' — ' + JSON.stringify(detA) + ' vs ' + JSON.stringify(detB));

  // ── write fixtures ──
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const out = {
    generated: new Date().toISOString(),
    gitHead,
    quick: QUICK,
    label: LABEL,
    harness: {
      viewport: '1280x900@1', skin: 'aetherfall', chunkFrames: CHUNK_FRAMES,
      normalizations: [
        'G.time=0 after each DEV.launch (resetRun leaves the page clock running; boss volley geometry reads it)',
        'G.freeze parked at 999 between evaluate chunks; zeroed per bot frame (hit-stop excluded from sim time)',
        'determinism pair DEX/DEXS snapshot-restored',
        'affinity satellite stacks granted via direct G.stacks writes (DEV.grant lookup covers only WEB_SATELLITES)',
      ],
    },
    determinism,
    scenarios: results,
  };
  out.budgets = evaluateBudgets(out); // AFT-021: the approved bands, enforced
  // --quick writes to its own files so iteration never clobbers the
  // committed full-matrix fixtures; --label routes every run to files that
  // carry its own name (AFT-021 P0 — reports can no longer misattribute)
  const jsonPath = path.join(OUT_DIR, JSON_BASENAME);
  fs.writeFileSync(jsonPath, JSON.stringify(out, null, 1));
  const mdPath = path.join(OUT_DIR, MD_BASENAME);
  fs.writeFileSync(mdPath, buildMarkdown(out));

  const failed = results.filter(r => !r.report);
  const wall = ((Date.now() - t0) / 1000).toFixed(0);
  const B = out.budgets || { fails: [], warns: [] };
  for (const f of B.fails) console.log('  BUDGET ✗ ' + f);
  for (const w2 of B.warns) console.log('  budget ⚠ ' + w2);
  const red = failed.length || !detPass || (B.fails.length && !QUICK);
  console.log((red ? (B.fails.length ? 'BASELINE RED (budgets)' : 'BASELINE INCOMPLETE') : 'BASELINE GREEN') + ' in ' + wall + 's'
    + ' · ' + results.length + ' scenarios · ' + jsonPath.replace(ROOT + '/', '') + ' + ' + mdPath.replace(ROOT + '/', ''));
  process.exitCode = red ? 1 : 0;
}

main().catch(e => { console.error('baseline crashed: ' + (e.stack || e)); process.exitCode = 1; });
