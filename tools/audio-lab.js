#!/usr/bin/env node
'use strict';

// tools/audio-lab.js — HEAR and MEASURE the synthesized audio without a
// speaker. Nobody can listen in the build environment, so this renders the
// real engine (js/audio.js) through an OfflineAudioContext in headless
// Chrome (raw CDP, zero deps, Node 21+ — the gate's approach).
//
//   node tools/audio-lab.js --mix                 print the mix table:
//        every SFX entry (peak / RMS over its sounding span / length) and
//        20 s of every route, boss and title song (verse and chorus RMS,
//        plus HARSHNESS: hf = energy above 3.5 kHz vs the whole, bite =
//        that band's peak over its RMS — high hf/bite = piercing)
//        (--mix sfx | --mix music | --mix menu run one part of it)
//   node tools/audio-lab.js --json out.json --mix  …and save the numbers
//   node tools/audio-lab.js --song menuHeroic --secs 40 --out a.wav
//        render a title song from the top (intro included) to a WAV
//   node tools/audio-lab.js --song route:3 --from chorus --lead 4 --out b.wav
//        a realm's route song (route:N / boss:N), from 4 bars before its
//        first chorus (--from top | verse | chorus; song WAVs fade out);
//        --heat 1|2 plays a boss song with its phase layers (bossMusicHeat)
//   node tools/audio-lab.js --sfx uiLaunch --out c.wav
//
// The score sits around -34 dBFS RMS by design (under the SFX). Add
// --gain 14 to a preview WAV so it is comfortable to audition on its own;
// the printed levels are always the true, un-lifted ones.
//
// Turn a WAV into something a phone plays:
//   afconvert -f m4af -d aac -b 160000 a.wav a.m4a
//
// Levels are dBFS at the default settings (SFX 1.0, music 0.8), measured
// after the master bus (compressor, limiter, soft clip) — what a player gets.

const { spawn } = require('child_process');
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
function arg(name, dflt) {
  const i = process.argv.indexOf('--' + name);
  if (i < 0) return dflt;
  const v = process.argv[i + 1];
  return (v === undefined || v.startsWith('--')) ? true : v;
}
function serveDir(root) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
      if (p.endsWith('/')) p += 'index.html';
      if (!p.startsWith(root)) { res.writeHead(403); res.end(); return; }
      fs.readFile(p, (err, data) => {
        if (err) { res.writeHead(404); res.end('Not found'); return; }
        const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2' };
        res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(data);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}
class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map();
    ws.addEventListener('message', e => {
      const m = JSON.parse(e.data);
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id); this.pending.delete(m.id);
        m.error ? rej(new Error(m.error.message)) : res(m.result);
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
}
async function launchChrome() {
  const bin = (process.env.CHROME_BIN && fs.existsSync(process.env.CHROME_BIN)) ? process.env.CHROME_BIN
    : CHROME_PATHS.find(p => fs.existsSync(p));
  if (!bin) throw new Error('no Chrome/Chromium found — set CHROME_BIN');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'pkbrk-audio-'));
  const proc = spawn(bin, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile,
    '--no-first-run', '--no-default-browser-check', '--mute-audio', '--window-size=800,600', 'about:blank'],
  { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((res, rej) => {
    let buf = '';
    const to = setTimeout(() => rej(new Error('chrome did not expose DevTools in 20s')), 20000);
    proc.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(to); res(m[1]); } });
    proc.on('exit', c => { clearTimeout(to); rej(new Error('chrome exited early (' + c + ')')); });
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
  const cleanup = () => { try { proc.kill('SIGKILL'); } catch (e) {} try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {} };
  return { cdp: new CDP(ws), cleanup };
}

// ---- the page side -------------------------------------------------------
const LAB = `(() => {
  window.requestAnimationFrame = () => 0; // the game loop stops: the lab owns the scheduler
  const SR = 44100;
  const db = x => x > 0 ? 20 * Math.log10(x) : -120;
  const stats = buf => {
    let peak = 0, sum = 0, n = 0, first = -1, last = -1, bad = 0;
    const N = buf.length, C = buf.numberOfChannels, ch = []; for (let c = 0; c < C; c++) ch.push(buf.getChannelData(c));
    for (let i = 0; i < N; i++) { let a = 0; for (let c = 0; c < C; c++) { const x = ch[c][i]; if (!isFinite(x)) bad++; a = Math.max(a, Math.abs(x)); } if (a > peak) peak = a; if (a > 0.0015) { if (first < 0) first = i; last = i; } }
    let s2 = 0, n2 = 0;
    for (let c = 0; c < C; c++) for (let i = 0; i < N; i++) { const x = ch[c][i]; sum += x * x; n++; if (i >= first && i <= last) { s2 += x * x; n2++; } }
    // HARSHNESS (2026-12-12, the owner: AETHERTIDE was "piercing"): the
    // energy above 3.5 kHz relative to the whole signal (hf, dB — more
    // negative = darker), and the loudest moment of that band over the
    // whole signal's RMS (bite, dB — how far the brightest transient pokes
    // out of the music; noisy run to run, the drums' noise is random).
    // RBJ highpass, Q 0.707.
    const w0 = 2 * Math.PI * 3500 / buf.sampleRate, al = Math.sin(w0) / (2 * Math.SQRT1_2), cw = Math.cos(w0), a0 = 1 + al;
    const b0 = (1 + cw) / 2 / a0, b1 = -(1 + cw) / a0, b2 = b0, a1 = -2 * cw / a0, a2 = (1 - al) / a0;
    let hs = 0, hn = 0, hp = 0;
    for (let c = 0; c < C; c++) { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; const d = ch[c]; for (let i = 0; i < N; i++) { const x = d[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; if (i >= first && i <= last) { hs += y * y; hn++; if (Math.abs(y) > hp) hp = Math.abs(y); } } }
    const hrms = Math.sqrt(hs / Math.max(1, hn));
    return { peak: db(peak), rms: db(Math.sqrt(sum / Math.max(1, n))), rmsActive: db(Math.sqrt(s2 / Math.max(1, n2))), len: first < 0 ? 0 : (last - first) / buf.sampleRate, bad,
      hf: db(hrms) - db(Math.sqrt(s2 / Math.max(1, n2))), bite: db(hp) - db(Math.sqrt(s2 / Math.max(1, n2))) };
  };
  const wav = buf => {
    const N = buf.length, C = buf.numberOfChannels, out = new DataView(new ArrayBuffer(44 + N * C * 2));
    const str = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); out.setUint32(4, 36 + N * C * 2, true); str(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, C, true);
    out.setUint32(24, buf.sampleRate, true); out.setUint32(28, buf.sampleRate * C * 2, true); out.setUint16(32, C * 2, true); out.setUint16(34, 16, true); str(36, 'data'); out.setUint32(40, N * C * 2, true);
    const ch = []; for (let c = 0; c < C; c++) ch.push(buf.getChannelData(c));
    for (let i = 0, o = 44; i < N; i++) for (let c = 0; c < C; c++, o += 2) out.setInt16(o, Math.max(-1, Math.min(1, ch[c][i])) * 32767, true);
    const u8 = new Uint8Array(out.buffer); let bin = ''; const parts = [];
    for (let i = 0; i < u8.length; i += 0x8000) parts.push(String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)));
    return btoa(parts.join(''));
  };
  const hold = () => { try { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); } catch (e) {} };
  const keep = (buf, want) => { const st = stats(buf); if (want) window.__labWav = wav(buf); return st; };
  window.__lab = {
    // spec: a TITLE_SONGS key ('menu' | 'menuHeroic' | 'menuDark' | 'menuTide' | …) | 'route:N' | 'boss:N'; from: 'top' | 'verse' | 'chorus'
    async song(spec, secs, from, wantWav, lead, heat) {
      hold();
      const sv = { music: SETTINGS.music, sfx: SETTINGS.sfx, on: MUSIC.on, paused, scene: window.currentMusicScene, heat: window.bossMusicHeat };
      const ctx = new OfflineAudioContext(2, Math.ceil(secs * SR), SR), prev = audioUseContext(ctx);
      try {
        const m = /^(route|boss):(\\d+)$/.exec(spec), gi = m ? +m[2] : 0, boss = !!m && m[1] === 'boss';
        SETTINGS.music = 0.8; MUSIC.on = true; paused = false;
        window.currentMusicScene = () => ({ genIdx: gi, boss, key: 'lab' });
        window.bossMusicHeat = () => heat | 0; // --heat N: a boss song at phase heat 1 or 2
        musicPat = buildMusicPattern(gi, boss, m ? undefined : spec); MUSIC.scene = 'lab';
        musicApplyScene(musicGraph(ctx), musicPat.cfg, gi, 0);
        const sec = from === 'chorus' ? musicPat.sections.find(x => x.kind === 'chorus') : from === 'verse' ? musicPat.sections[1] : musicPat.sections[0];
        // the bus (compressor + room) is built at 0 and given a quarter second to
        // settle: a sound played into a brand-new bus renders faded-in and quiet
        MUSIC.step = Math.max(0, sec.bar - (lead | 0)) * 16; MUSIC.nextT = 0.3; MUSIC.heat = -1;
        for (let t = 0.25; t < secs - 0.05; t += 0.1) ctx.suspend(t).then(() => { musicTick(); ctx.resume(); });
        const st = keep(await ctx.startRendering(), wantWav);
        st.title = musicPat.cfg.title; st.bpm = musicPat.cfg.bpm;
        st.loop = (musicPat.steps - musicPat.loopStart) * 60 / musicPat.cfg.bpm / 4;
        st.sections = musicPat.sections.map(x => x.name + x.bars).join(' ');
        return st;
      } finally {
        audioUseContext(prev); window.currentMusicScene = sv.scene; window.bossMusicHeat = sv.heat;
        SETTINGS.music = sv.music; SETTINGS.sfx = sv.sfx; MUSIC.on = sv.on; paused = sv.paused;
      }
    },
    async sfx(key, wantWav) {
      const sv = SETTINGS.sfx, ctx = new OfflineAudioContext(2, Math.ceil(2.5 * SR), SR), prev = audioUseContext(ctx);
      try {
        SETTINGS.sfx = 1; audioKit(ctx); // built at 0, played at 0.25 s (see song())
        ctx.suspend(0.25).then(() => {
          if (key === '_oldIntercept') tone(740, 0.08, 'square', 0.05, -300); else SFX[key](key === 'comboUp' ? 2 : key === 'hit' ? 4 : undefined);
          ctx.resume();
        });
        return keep(await ctx.startRendering(), wantWav);
      } finally { audioUseContext(prev); SETTINGS.sfx = sv; }
    },
    sfxKeys: () => Object.keys(SFX),
  };
  return 'ok';
})()`;

async function main() {
  const { srv, port } = await serveDir(ROOT);
  const { cdp, cleanup } = await launchChrome();
  let code = 0;
  try {
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p) => cdp.send(m, p, sessionId);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Page.navigate', { url: `http://127.0.0.1:${port}/index.html?dev&skin=aetherfall` });
    const ev = async expr => {
      const r = await S('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text);
      return r.result.value;
    };
    for (let i = 0; i < 100; i++) { // wait for the engine
      const ok = await ev(`typeof buildMusicPattern === 'function' && typeof SFX === 'object' && typeof G === 'object' && document.readyState === 'complete'`).catch(() => false);
      if (ok) break;
      await new Promise(r => setTimeout(r, 100));
    }
    await ev(LAB);
    const pullWav = async (file, fade) => {
      const n = await ev('window.__labWav.length');
      const parts = [];
      for (let o = 0; o < n; o += 3000000) parts.push(await ev(`window.__labWav.slice(${o}, ${o + 3000000})`));
      const buf = Buffer.from(parts.join(''), 'base64');
      if (fade) { // a preview is cut mid-song: fade the last `fade` seconds (16-bit stereo, 44.1 kHz)
        const n = Math.min(buf.length - 44, Math.floor(fade * 44100) * 4), start = buf.length - n;
        for (let i = 0; i < n; i += 2) buf.writeInt16LE(Math.round(buf.readInt16LE(start + i) * (1 - i / n)), start + i);
      }
      const gain = Math.pow(10, (+arg('gain', 0) || 0) / 20); // --gain dB: a LISTENING lift for quiet previews
      if (gain !== 1) for (let i = 44; i + 1 < buf.length; i += 2) buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(buf.readInt16LE(i) * gain))), i);
      fs.writeFileSync(file, buf);
      await ev('window.__labWav = null');
    };
    const f1 = x => (x <= -119 ? '  -inf' : x.toFixed(1).padStart(6));
    const out = arg('out'), report = {};
    if (arg('js')) console.log(JSON.stringify(await ev(arg('js'))));
    if (arg('song')) {
      const st = await ev(`__lab.song(${JSON.stringify(arg('song'))}, ${+arg('secs', 40)}, ${JSON.stringify(arg('from', 'top'))}, true, ${+arg('lead', 0) || 0}, ${+arg('heat', 0) || 0})`);
      if (out && out !== true) await pullWav(out, 1.5);
      console.log(`${arg('song')} "${st.title}" ${st.bpm} bpm · loop ${st.loop.toFixed(1)}s · ${st.sections}\n  peak ${f1(st.peak)} dBFS · RMS ${f1(st.rms)} dBFS · hf ${f1(st.hf)} dB · bite ${f1(st.bite)} dB${st.bad ? ' · BAD SAMPLES ' + st.bad : ''}${out && out !== true ? ' → ' + out : ''}`);
    }
    if (arg('sfx')) {
      const st = await ev(`__lab.sfx(${JSON.stringify(arg('sfx'))}, true)`);
      if (out && out !== true) await pullWav(out);
      console.log(`SFX.${arg('sfx')}: peak ${f1(st.peak)} dBFS · RMS ${f1(st.rmsActive)} dBFS over ${st.len.toFixed(2)}s`);
    }
    if (arg('mix')) {
      const keys = ['_oldIntercept'].concat(await ev('__lab.sfxKeys()'));
      report.sfx = {}; report.music = {};
      console.log('SFX (SFX volume 1.0)        peak dBFS   RMS dBFS   length s');
      for (const k of arg('mix') === 'music' || arg('mix') === 'menu' ? [] : keys) {
        // three takes: the detune/noise jitter is random — report the loudest
        let best = null;
        for (let i = 0; i < 3; i++) { const st = await ev(`__lab.sfx(${JSON.stringify(k)}, false)`); if (!best || st.peak > best.peak) best = st; }
        report.sfx[k] = best;
        console.log(`  ${k.padEnd(24)} ${f1(best.peak)}     ${f1(best.rmsActive)}     ${best.len.toFixed(2)}`);
      }
      console.log('\nMUSIC (music volume 0.8, 20 s)          verse RMS  verse peak  chorus RMS  chorus peak   bpm  loop s   hf v/c dB   bite v/c dB');
      const songs = [];
      for (let i = 0; i < 9; i++) songs.push('route:' + i);
      for (let i = 0; i < 9; i++) songs.push('boss:' + i);
      songs.push(...await ev('Array.from(TITLE_SONGS)')); // every title song the TITLE MUSIC setting offers
      for (const sp of arg('mix') === 'sfx' ? [] : arg('mix') === 'menu' ? songs.slice(18) : songs) {
        const v = await ev(`__lab.song(${JSON.stringify(sp)}, 20, 'verse', false)`), c = await ev(`__lab.song(${JSON.stringify(sp)}, 20, 'chorus', false)`);
        report.music[sp] = { title: v.title, bpm: v.bpm, loop: v.loop, verse: v, chorus: c };
        console.log(`  ${(sp + ' ' + v.title).padEnd(36)} ${f1(v.rms)}     ${f1(v.peak)}      ${f1(c.rms)}      ${f1(c.peak)}    ${String(v.bpm).padStart(3)}  ${v.loop.toFixed(1).padStart(5)}  ${f1(v.hf)} ${f1(c.hf)}  ${f1(v.bite)} ${f1(c.bite)}${v.bad || c.bad ? '  BAD SAMPLES' : ''}`);
      }
    }
    if (arg('json') && arg('json') !== true) fs.writeFileSync(arg('json'), JSON.stringify(report, null, 1));
  } catch (e) { console.error('audio-lab: ' + (e && e.message || e)); code = 1; }
  cleanup(); srv.close();
  process.exit(code);
}
main();
