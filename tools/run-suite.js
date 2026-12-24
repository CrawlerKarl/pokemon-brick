#!/usr/bin/env node
'use strict';

// AFT-005A — the headless release gate. `npm test` for real.
//
// One command runs, in order:
//   1. npm run check          (syntax on every module)
//   2. npm run verify-assets  (every roster id named + sprited)
//   3. the invariant suite    (test.html in headless Chrome — the same 79
//      checks as the fronted tab, no 20-minute babysitting; the suite drives
//      its own sim clock, so headless runs it at CPU speed)
//   4. both-skin boot smoke   (index.html?skin=pokemon and ?skin=aetherfall
//      each boot with zero uncaught errors, worlds assembled)
//   5. the vocabulary scan    (RUNTIME walk of the aetherfall shared copy
//      tables: zero player-facing \bMEGA\b — the AFT-003 enforcement; a
//      static grep can't do this because the engine tables legitimately
//      carry MEGA and the lexicon rewrites them at boot)
//   6. npm run build-dist     (must print "RESIDUE: none")
//   7. dist boot smoke        (the built standalone boots, aetherfall skin,
//      zero errors, vocabulary scan clean)
//
// Zero dependencies: raw CDP over Node's built-in WebSocket (Node 21+).
// Failure = non-zero exit; any uncaught page error or console.error fails.
//
//   npm test              the full gate
//   npm test -- --fast    steps 1–5 only (skip dist/scenes/storm)
//   npm test -- --suite   step 3 only (the invariant suite alone)
//
// AFT-005B adds, to the full gate: DETERMINISTIC MOBILE SCENES — the game is
// driven through every named screen at two phone viewports, each frame's
// fitted labels are asserted inside the viewport (the AFT-001 zone log makes
// this checkable), and a screenshot of every scene lands in .gate-shots/ for
// human review — plus the ARTIFACT-STORM benchmark: a seeded worst-case
// effects load timed over 120 frames (reported always; only a catastrophic
// regression fails the gate, since absolute ms are machine-dependent).

const { spawn, spawnSync } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.join(__dirname, '..');
const CHROME_PATHS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome', '/usr/bin/chromium-browser', '/usr/bin/chromium',
];
const SUITE_TIMEOUT_MS = 5 * 60 * 1000; // the suite runs in ~10s — a hang fails fast
const BOOT_TIMEOUT_MS = 30 * 1000;

const args = process.argv.slice(2);
const realmFiles = require('../js/realms').flatMap(a => [a.file, a.wide]);
const FAST = args.includes('--fast');
const SUITE_ONLY = args.includes('--suite');
// --scenes <skin>: only that edition's phone scenes + storms (screenshots land
// in .gate-shots/<skin>/) — the quick look while drawing a reskin
const SCENES_ONLY = args.includes('--scenes') ? args[args.indexOf('--scenes') + 1] || 'aetherfall' : null;
// every edition with AETHERFALL's rules flies the same scenes and budgets
const SCENE_SKINS = ['aetherfall', 'kistorm', 'junkyard'];
// scenes that photograph a mechanic an edition leaves out by design
// (ORBIT JUNKIE's ordinary waves carry no objectives: SKIN.introMute)
const SCENES_ABSENT = { junkyard: ['objective', 'lanes-objective'] };
const scenesFor = skin => SCENES.filter(s => !(SCENES_ABSENT[skin] || []).includes(s.name));

// ── tiny static server (serve.js semantics: no-store, same mime map) ───────
function serveDir(root) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
      if (p.endsWith('/')) p += 'index.html';
      if (!p.startsWith(root)) { res.writeHead(403); res.end(); return; }
      fs.readFile(p, (err, data) => {
        if (err) { res.writeHead(404); res.end('Not found'); return; }
        const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
        res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(data);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

// ── minimal CDP client over the built-in WebSocket ─────────────────────────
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
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'pkbrk-gate-'));
  const proc = spawn(bin, [
    '--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile,
    '--no-first-run', '--no-default-browser-check', '--mute-audio',
    '--window-size=1280,900', '--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding',
    '--disable-ipc-flooding-protection',
    // LAST STAR and the creature skeletons need WebGL. A machine with no graphics
    // card (GitHub's) only gets it in software, and Chrome now asks for that by name
    '--enable-unsafe-swiftshader', 'about:blank',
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

// open a fresh page, collect console errors + exceptions, return helpers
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

async function waitFor(evaluate, expr, timeoutMs, label, onPoll) {
  const t0 = Date.now();
  for (;;) {
    let v = null;
    try { v = await evaluate(expr); } catch (e) { /* mid-navigation */ }
    if (v) return v;
    if (Date.now() - t0 > timeoutMs) throw new Error(label + ' timed out after ' + Math.round(timeoutMs / 1000) + 's');
    if (onPoll) onPoll();
    await new Promise(r => setTimeout(r, 1500));
  }
}

// the AFT-003 vocabulary enforcement: walk the shared copy tables AT RUNTIME
// under the aetherfall skin — player-facing \bMEGA\b anywhere is a failure.
// AFT-023b widens the ban to franchise vocabulary (POKÉDEX/POKÉMON in any
// casing or accent, and the SKIN.strings table joins the walked roots) so a
// dex-flavored string can never again reach an AETHERFALL player unnoticed.
const VOCAB_SCAN = `(() => {
  const roots = { PATHS, STARTER_KIT, STACK_ITEMS, AFFINITIES, SECRET_UPGRADES,
    WEB_MERGES, WEB_BRIDGES, WEB_FUSIONS, WEB_APEXES, WEB_SATELLITES, CHEAT_ITEMS, MODES,
    SKIN_STRINGS: SKIN.strings };
  const BAD = /\\bMEGA\\b|pok[e\u00e9]mon|pok[e\u00e9]dex|pok[e\u00e9]ball/i;
  const leftover = []; const seen = new Set();
  // identifier keys are ENGINE vocabulary (icon: 'pokeball' is a glyph key
  // the renderer remaps per skin at draw time) — only COPY keys are scanned,
  // the same split applyLexicon honors
  const IDENT = new Set(['icon', 'key', 'family', 'kind', 'glyph', 'dexGlyph', 'pattern']);
  const walk = (o, p) => {
    if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
    for (const k of Object.keys(o)) {
      if (IDENT.has(k)) continue;
      const v = o[k];
      if (typeof v === 'string') { if (BAD.test(v)) leftover.push(p + '.' + k); }
      else if (Array.isArray(v) && v.every(x => typeof x === 'string')) v.forEach((s, i) => { if (BAD.test(s)) leftover.push(p + '.' + k + '[' + i + ']'); });
      else walk(v, p + '.' + k);
    }
  };
  for (const [n, r] of Object.entries(roots)) walk(r, n);
  return JSON.stringify({ skin: SKIN.id, leftover, lexSample: lex('MEGA READY!') });
})()`;

// ── AFT-005B: deterministic mobile scenes + the artifact storm ─────────────
// AFT-021 Phase 0: every scene carries an `expect` — the state it CLAIMS to
// capture, asserted in-page right before the screenshot. A screenshot name
// can no longer disagree with the actual game state (the old `results` scene
// silently captured a serve announcement for weeks). Each capture also emits
// a metadata sidecar (<scene>-<viewport>.json) recording what was on screen.
const SCENES = [
  { name: 'home', js: `G.state='menu'; advOpen=false; trialOpen=false; menuPage='modes';`,
    expect: `G.state==='menu' && !advOpen` },
  { name: 'skin-chooser', js: `openSkinChooser();`,
    expect: `G.state==='menu' && menuPage==='skins' && skinChooserLayout().cards.length===Object.keys(SKINS).length+Object.keys(SIBLING_GAMES).length` },
  { name: 'vault', js: `closeSkinChooser(); vaultOpen=true;`,
    expect: `G.state==='menu' && vaultOpen && vaultLayout().modes.length===2` },
  // THE VOYAGE (2026-12-12): the journey map between realms, mid-leg (a
  // real journey's realm-2 doorstep — the launch is a trial, so the scene
  // clears the flag rather than writing a checkpoint)
  { name: 'voyage', js: `vaultOpen=false; advOpen=false; upgradeTreeOpen=false; DEV.launch({level:4,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; G.reveal=null; G.trial=false; G.state='play'; beginVoyage(); G.voyage.t=1.5;`,
    expect: `G.state==='voyage' && !!G.voyage && G.voyage.to===1 && G.level===4` },
  { name: 'settings-save', js: `vaultOpen=false; G.state='menu'; advOpen=true; settingsPage=2;`,
    expect: `G.state==='menu' && advOpen && settingsPage===2` },
  // AFT-010: the ACCESS page — its rows must render and fit like every other
  { name: 'settings-access', js: `G.state='menu'; advOpen=true; settingsPage=3;`,
    expect: `G.state==='menu' && advOpen && settingsPage===3 && activeToggles()===ACCESS_TOGGLES` },
  // AFT-023: the setup surfaces were never screenshotted (flagged gap) —
  // the guided first-session view, the full grid, and the oath row with
  // the UNSWORN chip all ride the fitted-label containment contract now.
  { name: 'vessel-select-guided', js: `G.state='menu'; advOpen=false; trialOpen=false; menuPage='setup'; setupStep='pilot'; pilotBrowseAll=false; window.__dex0=new Set(DEX); DEX.clear(); window.__ck0=RUN_CKPT; RUN_CKPT=null; SETTINGS.starter='fire';`,
    expect: `G.state==='menu' && menuPage==='setup' && (heroPicks() ? setupLayout().picks : setupLayout().simple)===true` },
  { name: 'vessel-select-grid', js: `pilotBrowseAll=true; SETTINGS.starter='fire';`,
    expect: `G.state==='menu' && setupStep==='pilot' && !setupLayout().simple` },
  { name: 'challenge-oath', js: `setupStep='difficulty'; SETTINGS.affinity=null; if(window.__ck0!==undefined)RUN_CKPT=window.__ck0; if(window.__dex0)for(const id of window.__dex0)DEX.add(id); pilotBrowseAll=false;`,
    expect: `G.state==='menu' && setupStep==='difficulty' && (!SKIN.affinities || !!setupLayout().affNone)` },
  { name: 'arrival', js: `advOpen=false; DEV.launch({level:1,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<40;i++)update(1/60);`,
    expect: `G.state==='play' && G.level===1 && G.mode==='junkie'` },
  { name: 'objective', js: `DEV.launch({level:8,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<100;i++)update(1/60);`,
    expect: `G.state==='play' && !!G.objective && !G.objective.done && !G.objective.failed` },
  { name: 'charge', js: `chargeHeld=true; G.charge=0.85; G.chargeFullT=0; G.overheat=0; G.chargeCD=0; update(1/60);`,
    expect: `G.charge>0.5` },
  { name: 'surge-ready', js: `chargeHeld=false; G.charge=0; G.chargeCD=0.3; G.mega=1; G.megaT=0; for(let i=0;i<12;i++)update(1/60);`,
    expect: `G.mega>=1 && G.megaT<=0 && G.state==='play'` },
  { name: 'boss-reveal', js: `DEV.launch({level:3,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<8;i++)update(1/60); jumpToGauntletRound(1); for(let i=0;i<45;i++)update(1/60);`,
    expect: `!!G.reveal` },
  { name: 'boss-combat', js: `revealSkip(); for(let i=0;i<220;i++)update(1/60);`,
    expect: `!G.reveal && G.bricks.some(b=>!b.dead && !b.dormant && (b.isBoss||b.subBoss))` },
  { name: 'relay-finale', js: `DEV.launch({level:6,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<8;i++)update(1/60); while(G.reveal){revealSkip(); update(0.5);} for(let i=0;i<180;i++)update(1/60);`,
    expect: `G.finale && G.finale.format==='relay' && G.state==='play'` },
  { name: 'raid-finale', js: `DEV.launch({level:24,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<8;i++)update(1/60); while(G.reveal){revealSkip(); update(0.5);} for(let i=0;i<200;i++)update(1/60);`,
    expect: `G.finale && G.finale.format==='raid' && G.state==='play'` },
  { name: 'lanes-objective', js: `DEV.launch({level:14,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<120;i++)update(1/60);`,
    expect: `G.state==='play' && G.objective && G.objective.type==='lanes'` },
  { name: 'siege-finale', js: `DEV.launch({level:9,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<8;i++)update(1/60); while(G.reveal){revealSkip(); update(0.5);} for(const b of G.bricks) if(b.siegeColossus&&!b.dead){b.hp=0.5; damageBrick(b,2,b.bx,b.by,null,{source:'bolt'});} for(let i=0;i<300;i++)update(1/60);`,
    expect: `G.finale && G.finale.format==='siege'` },
  { name: 'hourglass-finale', js: `DEV.launch({level:12,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<8;i++)update(1/60); while(G.reveal){revealSkip(); update(0.5);} for(let i=0;i<200;i++)update(1/60);`,
    expect: `G.finale && G.finale.format==='hourglass' && G.state==='play'` },
  { name: 'chase-finale', js: `DEV.launch({level:27,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<8;i++)update(1/60); while(G.reveal){revealSkip(); update(0.5);} for(let i=0;i<200;i++)update(1/60);`,
    expect: `G.finale && G.finale.format==='chase' && G.state==='play'` },
  { name: 'draft', js: `G.state='upgrade'; G.stateT=1; if(!G.upgradeChoices) rollUpgradeChoices();`,
    expect: `G.state==='upgrade' && !!G.upgradeChoices` },
  { name: 'web', js: `upgradeTreeOpen=true;`,
    expect: `G.state==='upgrade' && upgradeTreeOpen===true` },
  { name: 'resolve', js: `upgradeTreeOpen=false; DEV.launch({level:5,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<30;i++)update(1/60); G.objective=null; G.reinforce=0; G.powerups.length=0; const lv=G.bricks.filter(b=>!b.dead&&!b.crosser&&!b.friendly&&!b.barrier); lv.slice(4).forEach(b=>{b.dead=true;}); disperseSwarm(); for(let i=0;i<14;i++){paused=false;G.freeze=0;update(1/60);}`,
    expect: `G.state==='resolve' && G.enemyShots.length===0 && G.columnStrikes.length===0` },
  // (level 8: realms 1-2 merge the results into the stage hand — see 'early-clear')
  { name: 'results', js: `upgradeTreeOpen=false; DEV.launch({level:8,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<10;i++)update(1/60); G.objective=null; G.reinforce=0; G.powerups.length=0; for(const b of G.bricks){if(!b.dead)b.dead=true;} for(let i=0;i<600 && G.state!=='results';i++){paused=false; G.freeze=0; update(1/60);} for(let i=0;i<45;i++){paused=false; G.freeze=0; update(1/60);} upgradeTreeOpen=false;`,
    expect: `G.state==='results' && !!G.results && G.stateT>0.5` },
  { name: 'trial-picker', js: `G.state='menu'; trialOpen=true; trialSel.region=0; trialSel.stage=2; trialSel.round=1; trialSel.phase=1;`,
    expect: `G.state==='menu' && trialOpen===true` },
  { name: 'codex', js: `G.state='dex'; trialOpen=false; dexTab='grid'; dossierDetail=null; dexScroll=0;`,
    expect: `G.state==='dex' && dexTab==='grid'` },
  // AFT-013: the BOSS DOSSIER tab — a mix of met/unmet casts (in-memory log
  // only, never saved), then a met Sovereign's page with a non-empty record
  { name: 'dossier-list', js: `G.state='dex'; trialOpen=false; dexDetail=null; dossierDetail=null; dexTab='boss'; dexScroll=0; for(const k of Object.keys(bossLog())) delete bossLog()[k]; for(const r of [0,1]) for(const c of bossCast(r)) { if(c.role==='secret') continue; const e=bossLogTouch(c.key); e.seen=1; if(c.role!=='mythic') e.wins=1; } const e0=bossLogTouch(String(SKIN.gens[2].boss.id)); e0.seen=1;`,
    expect: `G.state==='dex' && dexTab==='boss' && !dossierDetail && dossierTileRects.some(t=>t.seen) && dossierTileRects.some(t=>!t.seen)` },
  { name: 'dossier-page', js: `const k0=String(SKIN.gens[0].boss.id); const e=bossLogTouch(k0); e.seen=1; e.wins=3; e.kos=2; e.best.junkie=83.4; e.phase.junkie={1:40.1,2:43.3}; e.best.classic=121.7; dossierDetail={key:k0};`,
    expect: `G.state==='dex' && dexTab==='boss' && !!dossierDetail && !!dossierPageRects && bossDossier(dossierDetail.key).role==='legendary' && bossDossier(dossierDetail.key).record.wins===3 && bossDossier(dossierDetail.key).record.best.length===2` },
  { name: 'ending', js: `beginEnding(); paused=false; G.freeze=0; for(let i=0;i<60;i++)update(1/60);`,
    expect: `G.state==='ending'` },
  { name: 'gameover', js: `G.state='gameover'; G.stateT=1;`,
    expect: `G.state==='gameover'` },
  // BOSS RUSH: a skipped-stage RUSH ARMORY hand, then the nine-split summary
  { name: 'rush-armory', js: `upgradeTreeOpen=false; advOpen=false; DEV.launch({level:3,mode:'junkie',diff:'normal',seed:'SHOT'}); startBossRush('SHOT'); paused=false; G.freeze=0; G.reveal=null; for(let i=0;i<10;i++)update(1/60); G.level=4; G.rush.armory=2; rushArmoryNext(); G.stateT=1.5; draftSel=null;`,
    expect: `G.state==='upgrade' && !!G.upgradeChoices && rushArmoryHand() && G.rush.armoryN===1` },
  { name: 'rush-summary', js: `upgradeTreeOpen=false; advOpen=false; startBossRush('SHOT'); G.reveal=null; const R=G.rush; R.splits=[71.2,95.4,88.0,142.6,120.9,99.1,133.7,151.3,118.5].map((t,i)=>({lvl:3*(i+1),realm:i,t,kos:i===4?1:0})); R.idx=9; R.t=R.splits.reduce((a,s)=>a+s.t,0); R.kos=1; R.penalty=20; R.done=true; R.summary={complete:true,total:R.t+20,newBest:true,prior:null}; G.announce=null; G.announceQueue=[]; G.state='gameover'; G.stateT=1;`,
    expect: `G.state==='gameover' && !!G.rush && G.rush.summary && G.rush.summary.complete && G.rush.splits.length===9` },
  // AFT-009R: the mid-wave ATTUNEMENT draft (frozen fight behind the cards)
  // AFT-024: the STAGE DIVIDEND hand — dealt at an ordinary clear, widened
  // by banked resonance (this scene captures the earned 5-card hand)
  { name: 'stage-dividend', js: `SETTINGS.leftHanded=false; upgradeTreeOpen=false; advOpen=false; DEV.launch({level:4,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<40;i++)update(1/60); G.clearedStage=0; G.upgradeChoices=null; G.attune.pending=2; dealStageDividend(); G.state='upgrade'; G.stateT=1.5; draftSel=0;`,
    expect: `G.state==='upgrade' && !!G.upgradeChoices && G.upgradeChoices.length===5` },
  // PACING: THE QUICK PICK (two cards on an empty field between level 1's
  // mini-rounds) and the merged early stage clear (results strip + hand)
  { name: 'quick-pick', js: `SETTINGS.leftHanded=false; upgradeTreeOpen=false; advOpen=false; DEV.launch({level:1,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<20;i++)update(1/60); for(const b of G.bricks){if(!b.dead)b.dead=true;} G.powerups.length=0; for(let i=0;i<400 && G.state!=='upgrade';i++){paused=false; G.freeze=0; G.dramaticT=0; update(1/60);} for(let i=0;i<70;i++){paused=false; G.freeze=0; update(1/60);} draftSel=0;`,
    expect: `G.state==='upgrade' && !!G.quickPick && G.upgradeChoices.length===2 && !G.bricks.some(b=>!b.dead) && G.enemyShots.length===0` },
  { name: 'early-clear', js: `draftSel=null; upgradeTreeOpen=false; DEV.launch({level:2,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<10;i++)update(1/60); G.reinforce=0; G.powerups.length=0; for(const b of G.bricks){if(!b.dead)b.dead=true;} for(let i=0;i<600 && G.state!=='upgrade';i++){paused=false; G.freeze=0; G.dramaticT=0; update(1/60);} for(let i=0;i<70;i++){paused=false; G.freeze=0; update(1/60);}`,
    expect: `G.state==='upgrade' && !!G.resultsStrip && !!G.upgradeChoices && !G.results` },
  // PACING STEP 5: the late rounds — ROUND 2/3 in the HUD breadcrumb after an
  // empty-field breath, and a finale reading BOSS ROUND 2/3 from its beats
  { name: 'late-round', js: `draftSel=null; upgradeTreeOpen=false; DEV.launch({level:22,mode:'junkie',diff:'normal',seed:'SHOT',upg:'arsenal:3,aegis:2'}); paused=false; G.freeze=0; for(let i=0;i<30;i++)update(1/60); for(let g=0;g<600 && G.round && G.round.n<2;g++){for(const b of G.bricks){if(!b.dead&&!b.barrier&&!b.crosser&&!b.friendly)b.dead=true;} G.powerups.length=0; for(let i=0;i<4;i++){paused=false; G.freeze=0; G.dramaticT=0; update(1/60);}} for(let i=0;i<100;i++){paused=false; G.freeze=0; G.dramaticT=0; update(1/60);}`,
    expect: `G.state==='play' && G.level===22 && G.round && G.round.n===2 && roundInfo().total===3 && !G.upgradeChoices && G.bricks.some(b=>b.rnd&&!b.dead)` },
  { name: 'boss-round', js: `draftSel=null; upgradeTreeOpen=false; DEV.launch({level:27,mode:'junkie',diff:'normal',seed:'SHOT',upg:'arsenal:4,aegis:3'}); paused=false; G.freeze=0; G.reveal=null; for(let i=0;i<60;i++)update(1/60); jumpToGauntletRound(1); G.reveal=null; for(let i=0;i<120;i++){paused=false; G.freeze=0; G.reveal=null; update(1/60);}`,
    expect: `G.state==='play' && G.level===27 && roundInfo() && roundInfo().boss && roundInfo().n===2 && roundInfo().total===3` },
  // AFT-009R: the realm AETHER FORGE action menu
  { name: 'forge-menu', js: `DEV.launch({level:6,mode:'junkie',diff:'normal',seed:'SHOT',upg:'arsenal:2,impact:2'}); paused=false; G.freeze=0; G.starterLvl=2; for(let i=0;i<10;i++)update(1/60); G.reveal=null; G.state='upgrade'; G.stateT=1; G.clearedStage=2; G.upgradeChoices=null; G.forge={step:'menu'};`,
    expect: `G.state==='upgrade' && !!G.forge && forgeActions().length >= 1` },
  // MERGES: the hand that offers one, its map node, and each weapon in play
  { name: 'merge-hand', js: `upgradeTreeOpen=false; G.forge=null; DEV.launch({level:4,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<20;i++)update(1/60); G.path={};G.upg={};G.stacks={}; for(const k of ['arsenal','impact'])for(let i=0;i<2;i++)advancePath(k); G.upgradeChoices=null; rollUpgradeChoices(); G.state='upgrade'; G.stateT=1.5; draftSel=G.upgradeChoices.findIndex(c=>c.webKind==='merge');`,
    expect: `G.state==='upgrade' && draftSel>=0 && G.upgradeChoices[draftSel].webKind==='merge'` },
  { name: 'merge-map', js: `treeListMode=false; upgradeTreeOpen=true; treeSel={kind:'merge',mi:0,pi:0,ti:0};`,
    expect: `upgradeTreeOpen && treeSel.kind==='merge'` },
  { name: 'merge-scatter', js: `G.forge=null; upgradeTreeOpen=false; draftSel=null; DEV.launch({level:5,mode:'junkie',diff:'normal',seed:'SHOT',upg:'arsenal:3,impact:2,scatter'}); paused=false; G.freeze=0; G.lives=99; for(let i=0;i<150;i++){paused=false;G.freeze=0;G.heat=0;const b=G.bricks.find(q=>!q.dead&&!q.crosser);if(b)mouseX=b.bx+G.fx;if(i%4===0)fireAction(true);update(1/60);} G.lives=G.livesMax;`,
    expect: `G.state==='play' && upgN('scatter')===1 && mergesOn()` },
  { name: 'merge-chainbolt', js: `G.forge=null; upgradeTreeOpen=false; draftSel=null; DEV.launch({level:5,mode:'junkie',diff:'normal',seed:'SHOT',upg:'arsenal:2,prism:2,chainbolt'}); paused=false; G.freeze=0; G.lives=99; for(let i=0;i<150;i++){paused=false;G.freeze=0;G.heat=0;const b=G.bricks.find(q=>!q.dead&&!q.crosser);if(b)mouseX=b.bx+G.fx;if(i%4===0)fireAction(true);update(1/60);} G.lives=G.livesMax;`,
    expect: `G.state==='play' && upgN('chainbolt')===1 && mergesOn()` },
  { name: 'merge-bladering', js: `G.forge=null; upgradeTreeOpen=false; draftSel=null; DEV.launch({level:5,mode:'junkie',diff:'normal',seed:'SHOT',upg:'bond:2,aegis:2,bladering'}); paused=false; G.freeze=0; G.lives=99; for(let i=0;i<200;i++){paused=false;G.freeze=0;G.heat=0;const b=G.bricks.find(q=>!q.dead&&!q.crosser);if(b)mouseX=b.bx+G.fx;if(i%4===0)fireAction(true);update(1/60);} G.lives=G.livesMax;`,
    expect: `G.state==='play' && upgN('bladering')===1 && mergesOn()` },
  // AFT-022 F3: LAST in the list — it flips leftHanded, and the per-viewport
  // prep resets it before the next viewport's sweep begins
  { name: 'left-handed-combat', js: `SETTINGS.leftHanded=true; upgradeTreeOpen=false; advOpen=false; DEV.launch({level:2,mode:'junkie',diff:'normal',seed:'SHOT'}); paused=false; G.freeze=0; for(let i=0;i<60;i++)update(1/60); G.combo=5;`,
    expect: `G.state==='play' && SETTINGS.leftHanded===true && touchButtons().pause.x > W*0.7 && touchButtons().mega.x < W/2` },
];
// the on-screen truth captured beside every screenshot — human review of
// .gate-shots/ can trust what each artifact was actually showing
const SCENE_META = `({
  state: G.state, level: G.level, mode: G.mode, reveal: !!G.reveal, paused: paused,
  stateT: +G.stateT.toFixed(2),
  objective: G.objective ? { type: G.objective.type, done: !!G.objective.done, failed: !!G.objective.failed } : null,
  finale: G.finale ? { format: G.finale.format, beat: G.finale.beat } : null,
  announce: G.announce ? { kind: G.announce.kind || null, name: G.announce.name } : null,
  liveActors: G.bricks.filter(b => !b.dead && !b.dormant).length,
  enemyShots: G.enemyShots.length, columnStrikes: G.columnStrikes.length,
  overlays: { trialOpen: trialOpen, upgradeTreeOpen: upgradeTreeOpen, advOpen: advOpen, cheatOpen: typeof cheatOpen !== 'undefined' ? cheatOpen : null },
  controls: (typeof IS_TOUCH !== 'undefined' && IS_TOUCH && (G.state === 'play' || G.state === 'serve')) ? touchButtons() : null,
})`;
const SHOT_VIEWPORTS = [[390, 844], [667, 375]];
async function runScenes(cdp, port, skin) {
  const t0 = Date.now();
  const shotsDir = path.join(ROOT, '.gate-shots', skin === 'aetherfall' ? '' : skin);
  fs.mkdirSync(shotsDir, { recursive: true });
  const failures = [];
  let shots = 0;
  // one page, both viewports, then the storm — page boots are the expensive
  // part, and a device-metrics switch + resize() is all a viewport change is
  const page = await openPage(cdp, `http://127.0.0.1:${port}/index.html?skin=${skin}&dev&touch`);
  const sid = page.sessionId;
  const booted = await waitFor(page.evaluate,
    `typeof SKIN !== 'undefined' && typeof DEV !== 'undefined' && typeof G !== 'undefined'`,
    BOOT_TIMEOUT_MS, 'scene boot').catch(() => null);
  if (!booted) { await page.close(); return { failures: ['scene page: boot failed'], shots: 0, ms: Date.now() - t0 }; }
  for (const [vw, vh] of SHOT_VIEWPORTS) {
    await cdp.send('Emulation.setDeviceMetricsOverride',
      { width: vw, height: vh, deviceScaleFactor: 2, mobile: true }, sid);
    await page.evaluate(`resize(); ZONE_DEBUG = true; upgradeTreeOpen = false; advOpen = false; SETTINGS.leftHanded = false; 'ok'`);
    for (const sc of scenesFor(skin)) {
      const res = await page.evaluate(`(() => {
        try {
          // capture hygiene (harness-only, never game code): scenes share one
          // frozen page, so a card announced by an earlier scene's launch
          // (e.g. TRIAL MODE) would otherwise bleed into this capture — each
          // scene starts announce-clean; its OWN setup may still announce.
          G.announce = null; G.announceQueue.length = 0; G.combatNotice = null;
          ${sc.js}
          G.freeze = 999; render();
          const expectOk = ${sc.expect ? `!!(${sc.expect})` : 'true'};
          const meta = ${SCENE_META};
          const out = (zoneLog || []).filter(b => b.x0 < -0.5 || b.x1 > W + 0.5)
            .map(b => (b.zone || '?') + ':' + String(b.text).slice(0, 34));
          // AFT-021 P2: the overlay collision contract, enforced at REAL
          // phone geometry on every captured scene — no two claimed
          // non-background surfaces may overlap
          const claims = (surfaceLog || []).filter(s => !s.bg);
          const olp = [];
          for (let i = 0; i < claims.length; i++) for (let j = i + 1; j < claims.length; j++) {
            const a = claims[i], b = claims[j];
            if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) olp.push(a.name + '×' + b.name);
          }
          // AFT-021 P3: at most ONE world-anchored actor nameplate per frame —
          // co-actors read from the roster rail, never a label pileup
          const lblN = (actorLabelLog || []).length;
          return JSON.stringify({ ok: true, expectOk, meta, out, olp, lblN, w: W, h: H });
        } catch (e) { return JSON.stringify({ ok: false, err: String(e && e.message || e).slice(0, 120) }); }
      })()`).then(JSON.parse).catch(e => ({ ok: false, err: e.message }));
      if (!res.ok) { failures.push(sc.name + '@' + vw + 'x' + vh + ': ' + res.err); continue; }
      // AFT-021 P0: a named screenshot must PROVE its state — capturing the
      // wrong screen is a gate failure, never a silently mislabeled artifact
      if (!res.expectOk) {
        failures.push(sc.name + '@' + vw + 'x' + vh + ': did not reach its named state (expected ' + sc.expect
          + ' · actual state=' + (res.meta && res.meta.state) + ')');
      }
      if (res.out.length) failures.push(sc.name + '@' + vw + 'x' + vh + ': labels out of viewport — ' + res.out.slice(0, 3).join(' · '));
      if (res.olp && res.olp.length) failures.push(sc.name + '@' + vw + 'x' + vh + ': overlapping surfaces — ' + res.olp.slice(0, 4).join(' · '));
      if (res.lblN > 1) failures.push(sc.name + '@' + vw + 'x' + vh + ': ' + res.lblN + ' world-anchored actor labels (max 1)');
      if (res.meta) {
        fs.writeFileSync(path.join(shotsDir, sc.name + '-' + vw + 'x' + vh + '.json'),
          JSON.stringify({ scene: sc.name, viewport: vw + 'x' + vh, expect: sc.expect || null, expectOk: res.expectOk, ...res.meta }, null, 1));
      }
      const shot = await cdp.send('Page.captureScreenshot', { format: 'png' }, sid).catch(() => null);
      if (shot) { fs.writeFileSync(path.join(shotsDir, sc.name + '-' + vw + 'x' + vh + '.png'), Buffer.from(shot.data, 'base64')); shots++; }
    }
  }
  for (const e of page.errors) failures.push('scene page: ' + e);
  return { failures, shots, ms: Date.now() - t0, page, sid };
}
async function runStorm(cdp, port, reuse, skin) {
  const t0 = Date.now();
  let page = reuse && reuse.page, sid = reuse && reuse.sid;
  if (!page) { // fallback: a fresh page if the scene page didn't survive
    page = await openPage(cdp, `http://127.0.0.1:${port}/index.html?skin=${skin}&dev&touch`);
    sid = page.sessionId;
    const booted = await waitFor(page.evaluate,
      `typeof DEV !== 'undefined' && typeof G !== 'undefined'`, BOOT_TIMEOUT_MS, 'storm boot').catch(() => null);
    if (!booted) { await page.close(); return { err: 'storm page failed to boot', ms: Date.now() - t0 }; }
  }
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, sid);
  const res = await page.evaluate(`(async () => {
    try {
      resize(); ZONE_DEBUG = false; upgradeTreeOpen = false; advOpen = false;
      // instrument the context: gradient allocations + shadowBlur passes per
      // frame are MACHINE-PORTABLE budgets (absolute ms are not) — and since
      // AFT-025 so is PAINTED AREA: drawImage dest px per frame over W*H is
      // the overdraw ledger (a phone's compositor dies by full-screen layers,
      // which a fast desktop never feels)
      if (!window.__GC) {
        window.__GC = { grad: 0, blur: 0, diDest: 0 };
        const pL = ctx.createLinearGradient.bind(ctx), pR = ctx.createRadialGradient.bind(ctx);
        ctx.createLinearGradient = (...a) => { __GC.grad++; return pL(...a); };
        ctx.createRadialGradient = (...a) => { __GC.grad++; return pR(...a); };
        const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'shadowBlur');
        Object.defineProperty(ctx, 'shadowBlur', {
          set(v) { if (v > 0) __GC.blur++; d.set.call(this, v); },
          get() { return d.get.call(this); },
        });
        const pDI = ctx.drawImage.bind(ctx);
        ctx.drawImage = function (img, ...a) {
          let dw = (img && (img.naturalWidth || img.width)) || 0;
          let dh = (img && (img.naturalHeight || img.height)) || 0;
          if (a.length === 4) { dw = a[2]; dh = a[3]; }
          else if (a.length === 8) { dw = a[6]; dh = a[7]; }
          __GC.diDest += Math.abs(dw * dh);
          return pDI(img, ...a);
        };
      }
      const timed = (frames, perFrame) => {
        const times = [];
        let shotSum = 0;
        __GC.grad = 0; __GC.blur = 0; __GC.diDest = 0;
        for (let i = 0; i < frames; i++) {
          const a = performance.now();
          paused = false; G.freeze = 0;
          if (perFrame) perFrame(i);
          update(1/60); render();
          times.push(performance.now() - a);
          shotSum += G.enemyShots.length;
        }
        times.sort((x, y) => x - y);
        return { avg: +(times.reduce((s2, v) => s2 + v, 0) / times.length).toFixed(2),
          p95: +times[Math.floor(times.length * 0.95)].toFixed(2),
          grad: +(__GC.grad / frames).toFixed(1), blur: +(__GC.blur / frames).toFixed(1),
          layers: +(__GC.diDest / frames / (W * H)).toFixed(2),
          shotsAvg: +(shotSum / frames).toFixed(1) };
      };
      // ── pass A: the WAVE storm (Surge + forced burst/ring load) ──
      DEV.launch({ level: 24, mode: 'junkie', diff: 'hard', seed: 'STORM', upg: 'arsenal:4,surge:4,impact:4,prism:3' });
      paused = false; G.freeze = 0;
      for (let i = 0; i < 90; i++) update(1/60);
      G.mega = 1; tryMega();
      for (let i = 0; i < 6; i++) { burst(W/2, H/2, '#ffd54f', 70, 420, 1); ringFx(W/2, H/2, '#80d8ff', 10, 200, 5, 0.7); }
      const wave = timed(120);
      // ── pass B: the BOSS storm — the reported real-device drop scenario:
      // the region-1 finale at last stand, guards live, player firing ──
      SETTINGS.autoFire = true;
      DEV.launch({ level: 3, mode: 'junkie', diff: 'hard', seed: 'BOSSTORM' });
      paused = false; G.freeze = 0;
      for (let i = 0; i < 10; i++) update(1/60);
      jumpToGauntletRound(1, 3);
      while (G.reveal) update(0.5);
      const pin = () => { const b = G.bricks.find(x => !x.dead && x.isBoss); if (b) b.hp = Math.max(b.hp, Math.round(b.maxHp * 0.2)); return b; };
      for (let i = 0; i < 180; i++) { G.freeze = 0; pin(); update(1/60); }
      // the AETHERFALL weapon art loads ON DEMAND (AFT-011) — a synchronous
      // loop can never receive it, silently benchmarking the vector fallback
      // instead of what a real phone draws. One render REQUESTS it, one real
      // beat lets it ARRIVE, then the measured passes hit the production path.
      render();
      await new Promise(r => setTimeout(r, 600));
      const bossFull = timed(120, i => { const b = pin(); mouseX = b ? b.bx + G.fx + Math.sin(i * 0.08) * 80 : W / 2; });
      SETTINGS.fx = 'reduced';
      const bossLean = timed(90, i => { const b = pin(); mouseX = b ? b.bx + G.fx : W / 2; });
      // ── pass C: the deepest rung — the AFT-025 background plate + trims ──
      SETTINGS.fx = 'minimal';
      for (let i = 0; i < 30; i++) { G.freeze = 0; pin(); update(1/60); render(); }
      const bossMin = timed(90, i => { const b = pin(); mouseX = b ? b.bx + G.fx : W / 2; });
      // ── pass D: the DENSE-SHOT probe — 40 held typed projectiles through
      // the real renderer. This is the load a finale actually produces, and
      // the fixture that catches any per-shot blur/gradient regression (the
      // drawAetherRelic per-shot shadowBlur hid from the sparse passes).
      SETTINGS.fx = 'full';
      SETTINGS.autoFire = false; // the player's lasers must not thin the probe field
      const probeTypes = ['fire', 'water', 'electric', 'grass', 'psychic', 'dark', 'steel', 'ice'];
      for (let i = 0; i < 40; i++) {
        spawnEnemyShot({ x: 30 + (i % 8) * (W - 60) / 7, y: 120 + Math.floor(i / 8) * 60,
          vx: 0, vy: 8, type: probeTypes[i % probeTypes.length],
          classKey: i % 7 === 6 ? 'heavy' : i % 3 === 0 ? 'micro' : 'standard' });
      }
      render();
      await new Promise(r => setTimeout(r, 400)); // the probe's own shot art arrives
      const probe = timed(60, i => { const b = pin(); mouseX = b ? b.bx + G.fx : W / 2; });
      SETTINGS.fx = 'auto'; SETTINGS.autoFire = false;
      return JSON.stringify({ ok: true, wave, bossFull, bossLean, bossMin, probe,
        avg: wave.avg, p95: wave.p95,
        counts: { particles: G.particles.length, shots: G.enemyShots.length, lasers: G.lasers.length, rings: G.rings.length } });
    } catch (e) { return JSON.stringify({ ok: false, err: String(e && e.message || e).slice(0, 140) }); }
  })()`).then(JSON.parse).catch(e => ({ ok: false, err: e.message }));
  await page.close();
  return { ...res, ms: Date.now() - t0 };
}

// AFT-015: cheap static PWA assertions for one site root (workshop or dist)
function pwaStatic(siteRoot) {
  const bad = [];
  try {
    const m = JSON.parse(fs.readFileSync(path.join(siteRoot, 'manifest.webmanifest'), 'utf8'));
    if (!m.name || !m.short_name) bad.push('manifest name');
    if (m.start_url !== './' || m.scope !== './') bad.push('manifest start_url/scope must be "./"');
    if (!Array.isArray(m.icons) || !m.icons.some(i => i.purpose === 'maskable')) bad.push('manifest maskable icon');
    for (const i of m.icons || []) if (/^\//.test(i.src) || !fs.existsSync(path.join(siteRoot, i.src))) bad.push('icon missing: ' + i.src);
    const html = fs.readFileSync(path.join(siteRoot, 'index.html'), 'utf8');
    if (!/<link rel="manifest" href="manifest\.webmanifest">/.test(html)) bad.push('index.html lacks manifest link');
    if (!/name="theme-color"/.test(html)) bad.push('theme-color');
    const hrefs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(x => x[1]).filter(u => /^\//.test(u));
    if (hrefs.length) bad.push('absolute URL in index.html: ' + hrefs[0]);
    const sw = path.join(siteRoot, 'sw.js');
    if (!fs.existsSync(sw)) bad.push('sw.js missing');
    else if (spawnSync(process.execPath, ['--check', sw]).status !== 0) bad.push('sw.js fails node --check');
  } catch (e) { bad.push(e.message); }
  return bad;
}

// ── the gate steps ─────────────────────────────────────────────────────────
const report = { steps: [], failures: [] };
function step(name, ok, detail, ms) {
  report.steps.push({ name, ok, detail, ms });
  console.log((ok ? '  ✓ ' : '  ✗ ') + name + (detail ? ' — ' + detail : '') + (ms != null ? ' (' + (ms / 1000).toFixed(1) + 's)' : ''));
  if (!ok) report.failures.push(name + (detail ? ': ' + detail : ''));
}

function runNpm(script) {
  const t0 = Date.now();
  const r = spawnSync('npm', ['run', script], { cwd: ROOT, encoding: 'utf8' });
  return { ok: r.status === 0, out: (r.stdout || '') + (r.stderr || ''), ms: Date.now() - t0 };
}

async function main() {
  const t0 = Date.now();
  console.log('WAVEBREAKER release gate' + (SUITE_ONLY ? ' (--suite)' : FAST ? ' (--fast)' : ''));

  if (!SUITE_ONLY && !SCENES_ONLY) {
    const c = runNpm('check');
    step('syntax check (npm run check)', c.ok, c.ok ? fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).length + ' modules' : c.out.split('\n').slice(-4).join(' '), c.ms);
    if (!c.ok) return finish(1);
    const v = runNpm('verify-assets');
    step('asset verification', v.ok, v.ok ? '' : v.out.split('\n').slice(-4).join(' '), v.ms);
    if (!v.ok) return finish(1);
    const a = spawnSync('node', ['tools/check-agent-config.js'], { cwd: ROOT, encoding: 'utf8' });
    step('AI instructions match the code', a.status === 0, (a.stdout || '').trim() + (a.stderr || '').trim());
    if (a.status !== 0) return finish(1);
  }

  {
    const bad = pwaStatic(ROOT);
    step('PWA static contract (workshop)', bad.length === 0, bad.join('; '));
    if (bad.length) return finish(1);
  }

  const { srv, port } = await serveDir(ROOT);
  const { cdp, cleanup } = await launchChrome();
  process.on('exit', cleanup);

  try {
    if (SCENES_ONLY) return finish(await scenesAndStorm(SCENES_ONLY) ? 0 : 1);

    // ── step 3: the invariant suite ──
    {
      const t = Date.now();
      const page = await openPage(cdp, `http://127.0.0.1:${port}/test.html`);
      let printed = 0;
      const done = await waitFor(page.evaluate, 'window.TEST_DONE === true', SUITE_TIMEOUT_MS, 'invariant suite', () => {
        // stream [TEST] progress lines as they land
        while (printed < page.consoleLines.length) {
          const l = page.consoleLines[printed++];
          if (l.startsWith('[TEST')) console.log('    ' + l);
        }
      }).catch(e => { step('invariant suite', false, e.message); return null; });
      if (!done) return finish(1);
      const res = await page.evaluate('JSON.stringify({ r: window.TEST_RESULTS, errs: window.__ERRORS })');
      const { r, errs } = JSON.parse(res);
      const failed = r.filter(x => x.status === 'FAIL');
      const passed = r.filter(x => x.status === 'PASS').length;
      const pageErrs = page.errors.concat(errs || []);
      for (const f of failed) console.log('    FAIL ' + f.name + ' — ' + f.detail);
      for (const e of pageErrs) console.log('    PAGE ERROR ' + e);
      step('invariant suite', failed.length === 0 && pageErrs.length === 0,
        passed + '/' + r.length + ' passed' + (pageErrs.length ? ' · ' + pageErrs.length + ' page errors' : ''), Date.now() - t);
      report.suite = { passed, total: r.length, failed: failed.map(f => f.name) };
      await page.close();
      if (failed.length || pageErrs.length) return finish(1);
    }

    // ── steps 4+5: both-skin boot smoke + vocabulary scan ──
    for (const skin of ['pokemon', ...SCENE_SKINS]) {
      const t = Date.now();
      const page = await openPage(cdp, `http://127.0.0.1:${port}/index.html?skin=${skin}`);
      const ok = await waitFor(page.evaluate,
        `typeof SKIN !== 'undefined' && SKIN.id === '${skin}' && typeof G !== 'undefined' && SKIN.gens && SKIN.gens.length === 9`,
        BOOT_TIMEOUT_MS, skin + ' boot').catch(e => { step('workshop boot: ' + skin, false, e.message); return null; });
      if (!ok) return finish(1);
      // a beat for async errors to surface (sprite loads, first frames)
      await new Promise(r => setTimeout(r, 1000));
      step('workshop boot: ' + skin, page.errors.length === 0,
        page.errors.length ? page.errors[0] : 'world assembled, 0 errors', Date.now() - t);
      if (page.errors.length) return finish(1);
      // AFT-015: the registration guard — the gate must never be under a worker
      {
        const regs = await page.evaluate(`navigator.serviceWorker.getRegistrations().then(r => r.length)`);
        step('service worker guard (' + skin + ')', regs === 0, regs === 0 ? '0 registrations under the gate' : regs + ' registration(s) leaked');
        if (regs !== 0) return finish(1);
      }
      if (skin === 'aetherfall') {
        const scan = JSON.parse(await page.evaluate(VOCAB_SCAN));
        const clean = scan.leftover.length === 0 && scan.lexSample === 'SURGE READY!';
        step('vocabulary scan (no player-facing MEGA)', clean,
          clean ? 'lex("MEGA READY!") → "' + scan.lexSample + '"' : scan.leftover.slice(0, 5).join(', '));
        if (!clean) return finish(1);
      }
      await page.close();
    }

    if (FAST || SUITE_ONLY) return finish(0);

    // ── step 6: the dist build + RESIDUE ──
    {
      const b = runNpm('build-dist');
      const residue = b.out.includes('RESIDUE: none');
      step('build-dist + RESIDUE: none', b.ok && residue,
        b.ok ? (residue ? '' : 'RESIDUE FOUND — see npm run build-dist') : b.out.split('\n').slice(-4).join(' '), b.ms);
      if (!b.ok || !residue) return finish(1);
    }

    {
      const bad = pwaStatic(path.join(ROOT, 'dist-aetherfall'));
      const sw = fs.readFileSync(path.join(ROOT, 'dist-aetherfall', 'sw.js'), 'utf8');
      const pre = (sw.match(/"art\/[^"]+\.webp"/g) || []).length;
      if (pre !== 690 + realmFiles.length) bad.push('incorrect precache count ' + pre);
      const originals=fs.readFileSync(path.join(ROOT,'docs/cinematic/before/production-art.txt'),'utf8').trim().split(/\r?\n/);
      const expected=new Set([...originals,...realmFiles]);
      if(expected.size!==690+realmFiles.length)bad.push('incomplete production manifest');
      for (const file of expected) if (!sw.includes(JSON.stringify(file)) || !fs.existsSync(path.join(ROOT,'dist-aetherfall',file))) bad.push('missing offline image ' + file);
      if (/pok[e\u00e9]/i.test(fs.readFileSync(path.join(ROOT, 'dist-aetherfall', 'manifest.webmanifest', ''), 'utf8'))) bad.push('franchise term in dist manifest');
      step('PWA static contract (dist)', bad.length === 0, bad.join('; ') || pre + ' WebP precached');
      if (bad.length) return finish(1);
      const o = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'check-offline.js')], { encoding: 'utf8', timeout: 180000 });
      const line = ((o.stdout || '') + (o.stderr || '')).trim().split('\n').pop();
      step('offline boot (dist, service worker)', o.status === 0, line);
      if (o.status !== 0) return finish(1);
    }

    // AFT-011 package contract: the standalone ships the complete production
    // library as WebP and no runtime PNG masters. Keep both count and bytes in
    // the gate so a future art pass cannot silently restore the 37 MB risk.
    {
      const artRoot = path.join(ROOT, 'dist-aetherfall', 'art', 'aetherfall-production');
      const files = fs.readdirSync(artRoot, { recursive: true }).map(f => path.join(artRoot, f))
        .filter(f => fs.statSync(f).isFile());
      const webps = files.filter(f => f.endsWith('.webp'));
      const pngs = files.filter(f => f.endsWith('.png'));
      const bytes = webps.reduce((n, f) => n + fs.statSync(f).size, 0);
      const realms = webps.filter(f => realmFiles.includes(path.relative(path.join(ROOT,'dist-aetherfall'), f).split(path.sep).join('/')));
      const clean = realms.length === realmFiles.length && webps.length - realms.length === 690 && pngs.length === 0 && bytes < 24 * 1024 * 1024;
      step('AFT-011 standalone art package', clean,
        webps.length + ' WebP · ' + pngs.length + ' PNG · ' + (bytes / 1048576).toFixed(1) + ' MB');
      if (!clean) return finish(1);
    }

    // ── step 7: dist boot smoke + vocabulary scan ──
    {
      const t = Date.now();
      const distRoot = path.join(ROOT, 'dist-aetherfall');
      const { srv: dsrv, port: dport } = await serveDir(distRoot);
      const page = await openPage(cdp, `http://127.0.0.1:${dport}/index.html?skin=aetherfall`);
      // Three portrait phone proxies: compact/entry, current mid-range, and
      // large flagship. CPU throttling makes the cold-start number useful on
      // this desktop; DEV.art() keeps physical-device follow-up comparable.
      const phoneProfiles = [
        { name: 'compact', width: 320, height: 568, cpu: 6 },
        { name: 'mid', width: 390, height: 844, cpu: 4 },
        { name: 'large', width: 430, height: 932, cpu: 3 },
      ];
      const artProfiles = [];
      let ok = true;
      await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }, page.sessionId);
      for (const phone of phoneProfiles) {
        await cdp.send('Emulation.setDeviceMetricsOverride',
          { width: phone.width, height: phone.height, deviceScaleFactor: 2, mobile: true }, page.sessionId);
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: phone.cpu }, page.sessionId);
        await cdp.send('Page.reload', { ignoreCache: true }, page.sessionId);
        const boot = await waitFor(page.evaluate,
          `typeof SKIN !== 'undefined' && SKIN.id === 'aetherfall' && typeof G !== 'undefined' && document.title === 'AETHERFALL'`,
          BOOT_TIMEOUT_MS, 'dist boot ' + phone.name).catch(e => { step('dist boot', false, e.message); return null; });
        if (!boot) { ok = false; break; }
        await new Promise(r => setTimeout(r, 1000));
        artProfiles.push({ profile: phone, art: JSON.parse(await page.evaluate('JSON.stringify(DEV.art())')) });
      }
      if (ok) {
        // Walk every realm boundary in one session and force its queued-next
        // bundle to settle. Because trimAetherfallArtCaches runs at each
        // launch, the maximum is a campaign peak for the bounded policy, not
        // an opening-screen snapshot.
        await cdp.send('Emulation.setDeviceMetricsOverride',
          { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, page.sessionId);
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }, page.sessionId);
        const realmMemory = [];
        for (let ri = 0; ri < 9; ri++) {
          await page.evaluate(`DEV.launch({level:${ri * 3 + 1},mode:'junkie',diff:'normal',starter:'fire',seed:'AFT011-MEM-${ri}'}); flushAetherfallRealmPrefetch(); 'launched'`);
          await new Promise(r => setTimeout(r, 500));
          realmMemory.push(JSON.parse(await page.evaluate('JSON.stringify(DEV.art().memory)')));
        }
        const campaignPeakMB = Math.max(...realmMemory.map(m => m.decodedMB));
        const scan = JSON.parse(await page.evaluate(VOCAB_SCAN));
        const artClean = artProfiles.length === phoneProfiles.length && artProfiles.every(p =>
          p.art.stream.firstFrameMs < 3000 && p.art.memory.decodedMB < 28 && p.art.stream.failed === 0)
          && campaignPeakMB < 28;
        const clean = page.errors.length === 0 && scan.leftover.length === 0 && scan.lexSample === 'SURGE READY!' && artClean;
        step('dist boot + vocabulary scan', clean,
          clean ? artProfiles.map(p => p.profile.name + ' ' + p.profile.width + '×' + p.profile.height + '@'
            + p.profile.cpu + '×: ' + Math.round(p.art.stream.firstFrameMs) + 'ms/' + p.art.memory.decodedMB + 'MB').join(' · ')
            + ' · campaign peak ' + campaignPeakMB + 'MB · 0 art failures · 0 MEGA'
            : (page.errors[0] || scan.leftover.slice(0, 5).join(', ') || JSON.stringify(artProfiles)), Date.now() - t);
        report.aft011 = { phoneProfiles: artProfiles, realmMemory, campaignPeakMB };
        if (!clean) { dsrv.close(); return finish(1); }
      } else { dsrv.close(); return finish(1); }
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }, page.sessionId);
      await page.close();
      dsrv.close();
    }

    // every reskin that ships on the public site boots there too, and the skin
    // chooser there offers exactly the shipped editions
    {
      const t = Date.now(), { srv: dsrv, port: dport } = await serveDir(path.join(ROOT, 'dist-aetherfall'));
      const bad = [];
      for (const skin of SCENE_SKINS) {
        const page = await openPage(cdp, `http://127.0.0.1:${dport}/index.html?skins&skin=${skin}`);
        const up = await waitFor(page.evaluate, `typeof SKIN !== 'undefined' && SKIN.id === '${skin}' && typeof skinChooserLayout === 'function'`, BOOT_TIMEOUT_MS, 'dist ' + skin).catch(e => { bad.push(e.message); return null; });
        if (up) {
          await new Promise(r => setTimeout(r, 1000));
          const got = await page.evaluate(`menuPage + ':' + skinChooserLayout().cards.map(c => c.id).join()`);
          if (got !== 'skins:' + SCENE_SKINS.concat('laststar').join()) bad.push(skin + ' chooser is ' + got);
          bad.push(...page.errors);
        }
        await page.close();
      }
      // the plain address is LAST STAR
      const front = await openPage(cdp, `http://127.0.0.1:${dport}/index.html`);
      await waitFor(front.evaluate, `location.pathname === '/laststar/index.html' && typeof LS !== 'undefined' && LS.ready === true`, BOOT_TIMEOUT_MS, 'front page: LAST STAR').catch(async e => bad.push(e.message + ' — ' + (await front.evaluate(`location.pathname + ' · ' + document.body.innerText.trim().slice(0, 160)`).catch(() => 'page unreadable'))));
      bad.push(...front.errors);
      await front.close();
      dsrv.close();
      step('dist editions + skin chooser', bad.length === 0, bad.join('; ') || SCENE_SKINS.join(' · '), Date.now() - t);
      if (bad.length) return finish(1);
    }

    for (const skin of SCENE_SKINS) if (!await scenesAndStorm(skin)) return finish(1);

    return finish(0);
  } finally {
    try { srv.close(); } catch (e) {}
    cleanup();
  }

  async function scenesAndStorm(skin) {
    const tag = skin === 'aetherfall' ? '' : ' [' + skin + ']';
    // ── AFT-005B: mobile scenes + label containment + screenshots ──
    let scenePage = null;
    {
      const sc = await runScenes(cdp, port, skin);
      for (const f of sc.failures) console.log('    SCENE ' + f);
      step('mobile scenes + fitted-label containment' + tag, sc.failures.length === 0,
        (scenesFor(skin).length * SHOT_VIEWPORTS.length) + ' scenes · ' + sc.shots + ' screenshots → .gate-shots/' + (tag ? skin + '/' : ''), sc.ms);
      report['scenes' + tag] = { shots: sc.shots, failures: sc.failures };
      if (sc.failures.length) { if (sc.page) sc.page.close(); return false; }
      scenePage = sc.page ? { page: sc.page, sid: sc.sid } : null;
    }
    // ── AFT-005B/018: the artifact storms (wave + BOSS) on the scene page ──
    {
      const st = await runStorm(cdp, port, scenePage, skin);
      const catastrophic = st.ok && (st.wave.avg > 50 || st.bossFull.avg > 50);
      // machine-PORTABLE budgets: GPU state changes + painted screens per
      // frame, not ms — the boss fight may never regress back into per-frame
      // gradient/blur churn (probe: 40 live typed shots through the real
      // renderer — per-SHOT blur reads as 40+, the bake reads as single
      // digits) nor back into the full-screen layer stack AFT-025 collapsed.
      const overBudget = st.ok && (st.bossFull.grad > 8 || st.bossFull.blur > 14 || st.bossLean.blur > 6
        || st.bossMin.blur > 6 || st.probe.blur > 8 || st.probe.grad > 8
        || st.probe.shotsAvg < 25 // the probe went hollow — its shots died; the blur number proves nothing
        || st.bossFull.layers > 6.5 || st.bossLean.layers > 5.6 || st.bossMin.layers > 3.4);
      step('artifact storms (wave + boss)' + tag, !!st.ok && !catastrophic && !overBudget,
        st.ok
          ? 'wave ' + st.wave.avg + 'ms · boss ' + st.bossFull.avg + 'ms (grad ' + st.bossFull.grad + ' · blur ' + st.bossFull.blur + ' · ' + st.bossFull.layers + ' screens/frame; lean blur ' + st.bossLean.blur + '; min ' + st.bossMin.layers + ' screens; probe ' + st.probe.shotsAvg + ' shots → blur ' + st.probe.blur + ')'
          : (st.err || 'failed'), st.ms);
      report['storm' + tag] = st;
      if (scenePage) scenePage.page.close();
      if (!st.ok || catastrophic || overBudget) return false;
    }
    return true;
  }

  function finish(code) {
    const total = ((Date.now() - t0) / 1000).toFixed(0);
    report.ok = code === 0; report.totalSeconds = +total;
    try { fs.writeFileSync(path.join(ROOT, '.gate-report.json'), JSON.stringify(report, null, 2)); } catch (e) {}
    console.log((code === 0 ? 'GATE GREEN' : 'GATE RED') + ' in ' + total + 's'
      + (report.suite ? ' · suite ' + report.suite.passed + '/' + report.suite.total : ''));
    process.exitCode = code;
    return code;
  }
}

main().catch(e => { console.error('gate crashed: ' + (e.stack || e)); process.exitCode = 1; });
