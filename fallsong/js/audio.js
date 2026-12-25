'use strict';
// The music. Every instrument is synthesised into short samples when the game loads, then a small
// sequencer plays seven arrangements of ONE melody. Your shots are part of it: each hit is scheduled
// on the grid and plays the next note of the chord that is sounding.
const SCALE = { ion: [0, 2, 4, 5, 7, 9, 11], lyd: [0, 2, 4, 6, 7, 9, 11], mix: [0, 2, 4, 5, 7, 9, 10], dor: [0, 2, 3, 5, 7, 9, 10], aeo: [0, 2, 3, 5, 7, 8, 10] };
const PROG = [0, 4, 5, 3, 0, 4, 3, 0];
// [beat, scale degree, length]
const TUNE = [[0, 4, 2], [2, 2, 1], [3, 4, 1], [4, 6, 1.5], [5.5, 4, .5], [6, 8, 2], [8, 7, 2], [10, 5, 1], [11, 7, 1], [12, 5, 3], [16, 4, 2], [18, 7, 1], [19, 9, 1], [20, 8, 1.5], [21.5, 6, .5], [22, 4, 2], [24, 5, 1], [25, 7, 1], [26, 5, 1], [27, 3, 1], [28, 4, 2], [30, 2, 1], [31, 0, 1]];
const SONGS = [
  { bpm: 104, key: 50, sc: 'ion', lead: 'horn', arp: 'epiano', arpP: [0, 2, 4, 2, 7, 4, 2, 4], kick: 'x...x...x...x...', snare: '........x.......', hat: '..x...x...x...x.', bass: 'x.....x.x.......', pad: 'strings', arpOn: 1, swing: 0 },
  { bpm: 122, key: 54, sc: 'aeo', lead: 'warmsaw', arp: 'warmpluck', arpP: [0, 4, 7, 4, 2, 7, 4, 9], kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...xx', bass: '..x...x...x...x.', pad: 'warmsaw', arpOn: 1, swing: 0 },
  { bpm: 100, key: 55, sc: 'mix', lead: 'flute', arp: 'mallet', arpP: [0, 4, 2, 7, 4, 2, 9, 4], kick: 'x.....x...x.....', snare: '....t..t....t.t.', hat: 'x.xxx.x.x.xxx.x.', bass: 'x..x....x..x..x.', pad: 'strings', arpOn: 1, swing: .16 },
  { bpm: 88, key: 48, sc: 'dor', lead: 'cello', arp: 'epiano', arpP: [0, 7, 4, 9, 2, 7, 4, 11], kick: 'x.........x.....', snare: '........x.......', hat: '....x.......x...', bass: 'x.......x..x....', pad: 'choir', arpOn: 1, swing: 0 },
  { bpm: 132, key: 52, sc: 'aeo', lead: 'horn', arp: 'warmpluck', arpP: [0, 0, 7, 0, 4, 0, 7, 2], kick: 'x..x..x.x..x..x.', snare: '....x..t....x.tt', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.xxx.xxx.xxx.xx', pad: 'cello', arpOn: 1, swing: 0 },
  { bpm: 112, key: 57, sc: 'lyd', lead: 'choir', arp: 'harp', arpP: [0, 2, 4, 7, 9, 7, 4, 2], kick: 'x.......x.......', snare: '............x...', hat: '..x...x...x...x.', bass: 'x.......x.....x.', pad: 'choir', arpOn: 1, swing: 0 },
  { bpm: 108, key: 50, sc: 'aeo', lead: 'cello', arp: 'epiano', arpP: [0, 4, 7, 4, 2, 4, 7, 9], kick: 'x..x............', snare: '................', hat: '................', bass: 'x...............', pad: 'cello', arpOn: 0, swing: 0 },
];
const VOICES = ['horn', 'warmsaw', 'flute', 'cello', 'horn', 'choir']; // what each freed giant sings with
const TITLE = { bpm: 84, key: 50, sc: 'ion', lead: 'cello', arp: 'epiano', arpP: [0, 4, 7, 4, 2, 7, 4, 9], kick: '................', snare: '................', hat: '................', bass: 'x...............', pad: 'strings', arpOn: 1, swing: 0 };

// Runs in a worker while the title screen is up. Self-contained: it is sent across as source text.
function bakeSamples(store) {
    const SR = 32000, N = 1024;
    const table = (amp, f0) => { const t = new Float32Array(N + 1); let mx = 0; for (let h = 1; h < 40 && h * f0 < 9000; h++) { const a = amp(h, h * f0); if (a < .0005) continue; const p = h * h * 1.7; for (let i = 0; i <= N; i++) t[i] += a * Math.sin(TAU * h * i / N + p); } for (const v of t) mx = Math.max(mx, Math.abs(v)); for (let i = 0; i <= N; i++) t[i] /= mx || 1; return t; };
    const lpf = (c) => (f) => 1 / (1 + Math.pow(f / c, 3)); const gau = (f, c, w) => Math.exp(-Math.pow((f - c) / w, 2));
    const defs = {
      strings: { a: h => 1 / h, br: lpf(2100), dk: lpf(1300), det: [-7, 0, 6], att: .35, vib: 3, sus: 1 }, warmsaw: { a: h => 1 / h, br: lpf(1700), dk: lpf(900), det: [-9, 8], att: .05, vib: 0, sus: 1 },
      cello: { a: h => (h % 2 ? 1 : .8) / Math.pow(h, .9), br: (f) => lpf(1500)(f) * (1 + gau(f, 420, 160) * .9), dk: lpf(900), det: [-2, 2], att: .12, vib: 9, sus: 1 },
      horn: { a: h => Math.exp(-h * .28), br: lpf(1500), dk: lpf(700), det: [-2, 2], att: .09, vib: 4, sus: 1, sw: 1 }, flute: { a: h => [0, 1, .32, .14, .05, .03][h] || 0, br: () => 1, dk: () => .9, det: [0], att: .07, vib: 11, sus: 1, noise: .05 },
      choir: { a: h => 1 / Math.pow(h, .55), br: f => gau(f, 620, 170) + .55 * gau(f, 1080, 200) + .16 * gau(f, 2500, 400) + .22 * gau(f, 250, 200), dk: f => gau(f, 520, 170) + .4 * gau(f, 950, 200) + .25 * gau(f, 250, 200), det: [-11, -4, 5, 12], att: .3, vib: 9, sus: 1 },
      epiano: { a: h => [0, 1, .42, .1, .14, .02, .04][h] || 0, br: () => 1, dk: f => lpf(700)(f), det: [-1.5, 1.5], att: .004, dec: 1.9, bd: 6 }, warmpluck: { a: h => 1 / h, br: lpf(1900), dk: lpf(420), det: [-6, 6], att: .004, dec: 4.2, bd: 9 },
      mallet: { a: h => [0, 1, .05, 0, .26, 0, 0, 0, 0, .03][h] || 0, br: () => 1, dk: (f) => lpf(600)(f), det: [0], att: .002, dec: 5, bd: 18 }, harp: { a: h => 1 / Math.pow(h, 1.5), br: lpf(2300), dk: lpf(800), det: [-1, 1], att: .002, dec: 2.6, bd: 7 },
      bass: { a: h => 1 / Math.pow(h, 1.25), br: lpf(620), dk: lpf(210), det: [-3, 3], att: .006, dec: 1.7, bd: 7 },
    };
    const range = { bass: [28, 34, 40, 46, 52], cello: [36, 42, 48, 54, 60, 66, 72], horn: [36, 42, 48, 54, 60, 66, 72], strings: [42, 48, 54, 60, 66, 72, 78], choir: [48, 54, 60, 66, 72, 78] };
    for (const k in defs) for (const m of range[k] || [48, 54, 60, 66, 72, 78, 84]) {
      const D = defs[k], f0 = 440 * Math.pow(2, (m - 69) / 12), A = table((h, f) => D.a(h) * D.br(f), f0), B = table((h, f) => D.a(h) * D.dk(f), f0), dur = D.sus ? 3.4 : Math.min(3, 5 / D.dec), n = Math.floor(SR * dur), out = new Float32Array(n), G = .5 / Math.sqrt(D.det.length); let nz = 0;
      for (const c of D.det) { let p = hash(m + c) * N; const inc = f0 * Math.pow(2, c / 1200) * N / SR; for (let i = 0; i < n; i++) { const t = i / SR, v = D.vib ? 1 + Math.sin(t * 32 + c) * D.vib * .00035 * Math.min(1, t * 2) : 1; p += inc * v; if (p >= N) p -= N * Math.floor(p / N); const j = p | 0, f = p - j, b = D.sus ? (D.sw ? 1 - Math.min(1, t * 5) * .75 : .35 + .25 * Math.sin(t * 1.8 + c)) : 1 - Math.exp(-t * D.bd); out[i] += ((A[j] + (A[j + 1] - A[j]) * f) * (1 - b) + (B[j] + (B[j + 1] - B[j]) * f) * b) * G; } }
      for (let i = 0; i < n; i++) { const t = i / SR; let e = Math.min(1, t / D.att); if (!D.sus) e *= Math.exp(-t * D.dec) * Math.min(1, (dur - t) * 12); if (D.noise) { nz += ((Math.random() * 2 - 1) - nz) * .25; out[i] += nz * D.noise; } out[i] *= e; }
      if (D.sus) { const x = Math.floor(SR * .5), s = Math.floor(SR * .9); for (let i = 0; i < x; i++) { const u = i / x, e = n - x + i; out[e] = out[e] * Math.sqrt(1 - u) + out[s - x + i] * Math.sqrt(u); } store(k, m, out, [s / SR, n / SR]); } else store(k, m, out);
    }
    const drum = (name, dur, f) => { const n = Math.floor(SR * dur), d = new Float32Array(n); let l = 0, h = 0; const st = { lp: (x, c) => (l += (x - l) * c), hp: (x, c) => { h += (x - h) * c; return x - h; } }; for (let i = 0; i < n; i++) d[i] = f(i / SR, st) * Math.min(1, (dur - i / SR) * 60); store(name, 60, d); };
    const W = () => Math.random() * 2 - 1;
    drum('kick', .42, t => Math.sin(TAU * (46 * t + 62 * (1 - Math.exp(-t * 26)) / 26)) * Math.exp(-t * 8.5) * Math.min(1, t * 700)); drum('snare', .28, (t, s) => (s.lp(W(), .34) * Math.exp(-t * 19) * 1.5 + Math.sin(TAU * 176 * t) * Math.exp(-t * 26) * .5) * .8); drum('hat', .09, (t, s) => s.lp(s.hp(W(), .5), .5) * Math.exp(-t * 62) * .8);
    drum('tom', .5, t => Math.sin(TAU * (88 * t + 50 * (1 - Math.exp(-t * 18)) / 18)) * Math.exp(-t * 8) * .9); drum('boom', 2.6, (t, s) => Math.sin(TAU * (31 * t + 60 * (1 - Math.exp(-t * 9)) / 9)) * Math.exp(-t * 1.9) + s.lp(W(), .05) * Math.exp(-t * 3.4) * 1.6); drum('wind', 2.2, (t, s) => s.lp(W(), .02 + .16 * Math.pow(t / 2.2, 2)) * Math.sin(Math.min(1, t / 2.2) * 3.1416) * 1.5);
    drum('wash', 2.4, (t, s) => s.lp(s.hp(W(), .1), .3) * Math.exp(-t * 2.2) * .55); drum('thud', .3, (t, s) => s.lp(W(), .12) * Math.exp(-t * 16) * 1.6 + Math.sin(TAU * 96 * t) * Math.exp(-t * 20) * .5); drum('swish', .3, (t, s) => s.lp(W(), .22) * Math.sin(Math.min(1, t / .3) * 3.1416) * .8);
    drum('whale', 3.4, t => { const f = 92 + 60 * Math.sin(t * 1.7) * Math.sin(t * .9) + 14 * Math.sin(t * 5), u = t / 3.4; drum.p = (t === 0 ? 0 : drum.p) + f / SR; const p = drum.p * TAU; return (Math.sin(p) * .6 + Math.sin(p * 2) * .25 + Math.sin(p * 3) * .1) * Math.sin(u * 3.1416); });
  }

class Song {
  constructor() { this.ctx = null; this.on = false; this.buf = {}; this.bpm = 104; this.beat = 0; this.lvl = 0; this.S = TITLE; this.freed = 0; this.vol = { music: .8, sfx: .8 }; this.cap = {}; this.shotN = 0; this.mode = ''; this.full = 0; }
  // must run inside a tap
  start() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { this.build(new C({ latencyHint: 'interactive' })); this.ctx.resume(); this.t0 = this.ctx.currentTime + .15; this.next = 0; this.on = true; this.timer = setInterval(() => this.pump(), 45); } catch (e) { this.ctx = null; }
  }
  build(ctx) {
    this.ctx = ctx; const g = (v, to) => { const n = ctx.createGain(); n.gain.value = v; n.connect(to); return n; };
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .006; comp.release.value = .2; this.out = g(.9, ctx.destination); const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .08; comp.connect(lim); lim.connect(this.out);
    this.lp = ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 15000; this.lp.Q.value = .4; this.lp.connect(comp); this.music = g(this.vol.music, this.lp); this.sfx = g(this.vol.sfx, comp);
    this.duck = g(1, this.music); this.drum = g(1, this.music);
    const ir = ctx.createBuffer(2, ctx.sampleRate * 2.4, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const t = i / ctx.sampleRate; l += ((Math.random() * 2 - 1) - l) * (.42 * Math.exp(-t * 1.2) + .06); d[i] = l * Math.exp(-t * 2.3) * Math.min(1, t * 60); } }
    const cv = ctx.createConvolver(); cv.buffer = ir; const rv = g(.85, this.lp); cv.connect(rv); this.rev = cv;
    this.dl = ctx.createDelay(1.5); const fb = g(.34, this.dl), dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 2200; this.dl.connect(dlp); dlp.connect(fb); g(.5, this.music); const dw = g(.5, this.lp); dlp.connect(dw);
    this.raw.forEach(q => this.take(q)); this.raw = [];
  }
  setVol(k, v) { this.vol[k] = v; if (this.ctx) (k === 'music' ? this.music : this.sfx).gain.setTargetAtTime(v, this.ctx.currentTime, .05); }

  /* ---- instruments ---- */
  // raw samples arrive from the worker (or the fallback); wrap them once there is an audio context
  take(q) { if (!this.ctx) { this.raw.push(q); return; } const b = this.ctx.createBuffer(1, q.d.length, 32000); b.copyToChannel(q.d, 0); (this.buf[q.name] = this.buf[q.name] || []).push({ m: q.m, b, loop: q.loop }); }
  prepare() {
    this.raw = []; const src = `const TAU=Math.PI*2,hash=${hash.toString()};const bakeSamples=${bakeSamples.toString()};bakeSamples((name,m,d,loop)=>postMessage({name,m,d,loop},[d.buffer]));postMessage(0);`;
    try { const w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); w.onmessage = (e) => { if (e.data) this.take(e.data); else { this.ready = true; w.terminate(); } }; w.onerror = () => this.slowBake(); } catch (e) { this.slowBake(); }
  }
  slowBake() { if (this.sb) return; this.sb = 1; setTimeout(() => { bakeSamples((name, m, d, loop) => this.take({ name, m, d, loop })); this.ready = true; }, 400); }
  play(name, midi, t, dur, gain, o = {}) {
    if (!this.on && !o.force) return; const L = this.buf[name]; if (!L) return; let s = L[0]; for (const q of L) if (Math.abs(q.m - midi) < Math.abs(s.m - midi)) s = q; const c = this.ctx, n = c.createBufferSource(), g = c.createGain(); n.buffer = s.b; n.playbackRate.value = Math.pow(2, (midi - s.m) / 12); const at = Math.max(t, c.currentTime);
    g.gain.setValueAtTime(gain, at); if (s.loop) { n.loop = true; n.loopStart = s.loop[0]; n.loopEnd = s.loop[1]; const rel = o.rel || .35; g.gain.setValueAtTime(gain, at + Math.max(.05, dur - .05)); g.gain.exponentialRampToValueAtTime(.0008, at + dur + rel); }
    n.connect(g); let last = g; if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = o.pan; g.connect(p); last = p; } last.connect(o.bus || this.duck); if (o.rev) { const r = c.createGain(); r.gain.value = o.rev; last.connect(r); r.connect(this.rev); } if (o.del) { const r = c.createGain(); r.gain.value = o.del; last.connect(r); r.connect(this.dl); } n.start(at); if (s.loop) n.stop(at + dur + (o.rel || .35) + .05); return n;
  }
  /* ---- harmony ---- */
  deg(d) { const s = SCALE[this.scale || this.S.sc], o = Math.floor(d / 7); return this.S.key + s[((d % 7) + 7) % 7] + o * 12; }
  chord(beat) { return PROG[Math.floor(beat / 4) % 8 < 0 ? 0 : Math.floor(beat / 4) % 8]; }
  time(b) { return this.t0 + b * 60 / this.bpm; }
  song(S, freed, w) { this.S = S; this.freed = freed || 0; this.w = w; this.scale = S.sc; this.full = 0; if (this.ctx) { this.bpm = S.bpm; this.t0 = this.ctx.currentTime + .12; this.next = 0; this.dl.delayTime.setTargetAtTime(60 / S.bpm * .75, this.ctx.currentTime, .1); } else this.bpm = S.bpm; this.beat = -.1; }
  // called every frame: returns the smoothed musical position
  clock(dt) {
    this.beat += dt * this.bpm / 60; if (this.on && this.ctx.state === 'running') { const lat = Math.min(.25, this.ctx.outputLatency || this.ctx.baseLatency || 0), a = (this.ctx.currentTime - lat - this.t0) * this.bpm / 60, e = a - this.beat; this.beat += Math.abs(e) > .35 ? e : e * Math.min(1, dt * 4); } return this.beat;
  }
  pump() {
    if (!this.on || this.ctx.state !== 'running') return; const now = this.ctx.currentTime; if (this.time(this.next / 4) < now - .3) this.next = Math.ceil((now - this.t0) * this.bpm / 60 * 4);
    while (this.time(this.next / 4) < now + .16) { this.tick(this.next); this.next++; }
  }
  tick(n) { // one sixteenth
    const S = this.S, st = n % 16, b = n / 4, sw = st % 2 ? (S.swing || 0) * 60 / this.bpm / 4 : 0, t = this.time(b) + sw, I = this.lvl, c = this.chord(b), spb = 60 / this.bpm, bar = Math.floor(b / 4), hush = S === SONGS[6], f = hush ? this.full : 1;
    const hit = (p) => { const ch = p[st]; return ch && ch !== '.' ? ch : 0; };
    if (I >= 1) { const K = hush && this.full < 2 ? S.kick : hush ? SONGS[0].kick : S.kick; if (hit(K)) { this.play('kick', 60, t, 1, .8 * (I < 2 ? .7 : 1), { bus: this.drum }); if (this.duck) { const g = this.duck.gain; g.cancelScheduledValues(t); g.setValueAtTime(.72, t); g.linearRampToValueAtTime(1, t + spb * .45); } } }
    if (I >= 2 && f) { const s = hit(hush ? SONGS[0].snare : S.snare); if (s) this.play(s === 't' ? 'tom' : 'snare', s === 't' ? 60 + (st % 3) * 3 : 60, t, 1, s === 't' ? .45 : .42, { bus: this.drum, rev: .12 }); const h = hit(hush ? SONGS[1].hat : S.hat); if (h) this.play('hat', 60, t, 1, .16 + (st % 4 === 2 ? .07 : 0), { bus: this.drum, pan: .2 }); }
    if (I >= 3 && st % 16 === 14 && bar % 4 === 3) for (let i = 0; i < 3; i++) this.play('tom', 58 + i * 3, t + i * spb / 6, 1, .45, { bus: this.drum, rev: .2 });
    if (hit(I >= 1 ? S.bass : 'x...............')) { const len = S.bass.split('x').length > 8 ? .22 : .8; let m = this.deg(c) - 12; while (m > 47) m -= 12; while (m < 33) m += 12; this.play('bass', m, t, len, (I < 1 ? .4 : .62) * (S.bass.split('x').length > 8 ? .6 : 1), { bus: this.duck }); }
    if (st === 0) { // chord bed
      const v = [c, c + 2, c + 4, c + (bar % 2 ? 6 : 7)]; v.forEach((d, i) => { let m = this.deg(d); while (m > 69) m -= 12; while (m < 52) m += 12; this.play(S.pad, m, t, spb * 4 - .1, (S.pad === 'choir' ? .10 : .085) * (I < 1 ? 1.15 : 1), { rev: .35, pan: (i - 1.5) * .3, rel: .7 }); });
    }
    if (S.arpOn || f > 1) if (I >= 1.5 || (I < 1 && st % 2 === 0) || (I >= 1 && st % 2 === 0)) { const k = st % 2 === 0 ? st / 2 : -1; if (k >= 0 || (I >= 2.5)) { const d = c + S.arpP[(k >= 0 ? k : (st + 5) >> 1) % 8]; let m = this.deg(d) + 12; while (m > 81) m -= 12; this.play(S.arp, m, t, .3, (k >= 0 ? .15 : .08) * (I < 1 ? .8 : 1), { rev: .15, del: .16, pan: Math.sin(n * .7) * .35 }); } }
    // the tune: this world's voice, joined by every giant you have freed
    const loud = I >= 2.4 || I < 1; if (loud && f) { const lb = b % 32; for (const q of TUNE) if (Math.abs(q[0] - lb) < .01) { let m = this.deg(q[1]) + 12; while (m > 79) m -= 12; const V = [[S.lead, .19]]; if (I >= 1) for (let i = Math.max(0, this.freed - 3); i < this.freed; i++) if (VOICES[i] !== S.lead && !V.some(x => x[0] === VOICES[i])) V.push([VOICES[i], .10]); if (this.mode === 'freed' && this.w !== undefined) V[0] = [VOICES[this.w] || S.lead, .28]; V.forEach((x, i) => this.play(x[0], i % 2 ? m - 12 : (x[0] === 'cello' || x[0] === 'horn') ? m - (m > 72 ? 12 : 0) : m, t, q[2] * spb * .95, x[1], { rev: .32, del: .08, pan: i ? (i % 2 ? .35 : -.35) : 0, rel: .3 })); } }
  }
  /* ---- answering the game ---- */
  lim(k, gap) { const n = this.ctx.currentTime; if (this.cap[k] && n - this.cap[k] < gap) return false; this.cap[k] = n; return true; }
  follow(sim) {
    this.mode = sim.mode; let I = 1; const m = sim.mode, tr = sim.tier(); if (m === 'intro') I = .5; else if (m === 'wave') I = 1.6 + Math.min(1.4, sim.sec * .35 + tr * .3); else if (m === 'gate') I = 1; else if (m === 'boss') I = sim.boss && sim.boss.begun ? 3.2 : 1; else if (m === 'freed') I = 3; else if (m === 'dead') I = .2; else if (m === 'end') I = .9; if (sim.cres > 0) I = 4; this.lvl = I; this.freed = sim.freed;
    if (sim.world === 6) { this.full = !sim.boss ? 0 : sim.boss.free ? 3 : sim.boss.phase; if (m === 'end') this.full = 3; const sc = this.full >= 2 ? 'ion' : 'aeo'; if (sc !== this.scale) this.scale = sc; }
    if (this.lp) { const f = m === 'dead' ? 420 : m === 'gate' && !sim.held ? 1400 : sim.cres > 0 ? 17000 : sim.inv > 1.1 ? 900 : 15000; if (f !== this.lpf) { this.lpf = f; this.lp.frequency.setTargetAtTime(f, this.ctx.currentTime, .12); } }
  }
  events(sim) {
    if (!this.on) return; const c = this.ctx, now = c.currentTime, F = this.sfx, ch = this.chord(Math.max(0, this.beat)), S = this.S;
    for (const e of sim.ev) switch (e.k) {
      case 'lock': if (this.lim('lock', .03)) { let m = this.deg(ch + [0, 2, 4, 7, 9, 11, 14, 16][Math.min(7, (e.n - 1) % 8)]) + 12; while (m > 84) m -= 12; this.play('mallet', m, now, .1, .13 + (e.full ? .1 : 0), { bus: F, rev: .06 }); if (e.full) this.play('mallet', Math.min(84, m + 7), now + .05, .1, .16, { bus: F, rev: .2 }); } break;
      case 'notes': e.delays.forEach((d, i) => { if (i > 15) return; const P = [0, 2, 4, 7, 9, 11, 14]; let m = this.deg(ch + P[i % 7]) + (e.soft ? 0 : 12); while (m > 82) m -= 12; this.play(e.soft ? 'harp' : S.arp === 'epiano' ? 'warmpluck' : 'epiano', m, now + d, .3, e.soft ? .13 : .27, { bus: F, rev: .25, del: .15, pan: (i % 2 ? .3 : -.3) * Math.min(1, i / 4) }); if (e.on) this.play('harp', Math.min(88, m + 12), now + d, .3, .12, { bus: F, rev: .35, pan: .2 }); }); break;
      case 'volley': this.play('swish', 60 + Math.min(8, e.n), now, .2, .16, { bus: F }); if (e.on) this.play('kick', 64, now, .3, .35, { bus: F }); break;
      case 'snap': this.play('swish', 70, now, .2, .1, { bus: F }); break;
      case 'kill': if (this.lim('kill', .045)) this.play('thud', e.big ? 52 : 62 + Math.random() * 4, now, .2, e.big ? .5 : .22, { bus: F, rev: e.big ? .25 : .05 }); break;
      case 'pop': if (this.lim('pop', .05)) this.play('mallet', 55, now, .1, .10, { bus: F }); break;
      case 'burst': if (this.lim('burst', .08)) this.play('thud', 54, now, .2, .28, { bus: F, rev: .2 }); break;
      case 'comet': this.play('boom', e.nova ? 57 : 62, now, 1, .8, { bus: F, rev: .3 }); this.play('wash', 60, now, 1, .3, { bus: F, rev: .3 }); break;
      case 'cometcall': this.play('wind', 72, now, 1, .22, { bus: F }); break;
      case 'hurt': this.play('boom', 66, now, 1, .7, { bus: F }); this.play('cello', this.deg(ch) - 1, now, .35, .3, { bus: F, rel: .4 }); break;
      case 'block': this.play('mallet', this.deg(ch + 4) + 12, now, .2, .3, { bus: F, rev: .3 }); break;
      case 'near': if (this.lim('near', .15)) this.play('swish', 66, now, .2, .2, { bus: F }); break;
      case 'note': if (this.lim('note', .03)) { let m = this.deg(ch + [0, 1, 2, 4, 5, 7, 8][e.i % 7] + (e.i > 6 ? 7 : 0)) + 12; while (m > 86) m -= 12; this.play('harp', m, now, .2, .2, { bus: F, rev: .25, del: .1 }); } break;
      case 'gate': this.play('wind', 60, now, 1, .3, { bus: F, rev: .2 }); break;
      case 'take': [0, 2, 4, 7, 9, 11, 14].forEach((d, i) => this.play('harp', Math.min(88, this.deg(ch + d) + 12), now + i * .055, .4, .24, { bus: F, rev: .4, del: .2 })); this.play('boom', 64, now, 1, .55, { bus: F, rev: .2 }); if (e.o.fusion) [0, 2, 4, 7].forEach(d => this.play('choir', this.deg(ch + d) + (d > 4 ? 0 : 12), now, 1.6, .2, { bus: F, rev: .6, rel: 1 })); break;
      case 'cres': this.play('boom', 60, now, 2, .9, { bus: F, rev: .4 }); this.play('wash', 60, now, 1, .5, { bus: F, rev: .4 }); [0, 2, 4, 7, 9].forEach((d, i) => { let m = this.deg(ch + d) + 12; while (m > 79) m -= 12; this.play(e.g >= 0 ? VOICES[e.g] || 'choir' : 'choir', m, now, 2.8, .17, { bus: F, rev: .6, rel: 1.2, pan: (i - 2) * .3 }); }); break;
      case 'boss': this.play('wind', 55, now, 2, .6, { bus: F, rev: .3 }); this.play('boom', 55, now + 1.4, 2, 1, { bus: F, rev: .5 }); this.play('whale', [60, 55, 67, 52, 50, 70, 45][sim.world], now + 1.5, 3, .55, { bus: F, rev: .9, del: .3 }); break;
      case 'open': this.play('choir', this.deg(ch + 4) + 12, now, 1, .25, { bus: F, rev: .6 }); break;
      case 'phase': this.play('boom', 58, now, 2, 1, { bus: F, rev: .5 }); this.play('wash', 58, now, 2, .5, { bus: F, rev: .4 }); this.play('whale', [64, 58, 70, 56, 53, 73, 48][sim.world], now + .3, 3, .5, { bus: F, rev: .9, del: .3 }); break;
      case 'freed': [0, 4, 7, 9, 11].forEach((d, i) => { let m = this.deg(d) + (i ? 12 : 0); while (m > 79) m -= 12; this.play('strings', m, now, 3.5, .2, { bus: F, rev: .7, rel: 2 }); }); break;
      case 'attack': this.play('tom', 52, now, 1, .5, { bus: F, rev: .3 }); break;
      case 'world': this.play('wash', 55, now, 2, .5, { bus: F, rev: .5 }); this.play('boom', 60, now, 2, .6, { bus: F, rev: .4 }); break;
      case 'dead': this.play('whale', 48, now, 3, .4, { bus: F, rev: .9 }); break;
    }
  }
  tap() { if (this.on) this.play('mallet', 74, this.ctx.currentTime, .1, .25, { bus: this.sfx, rev: .2 }); }
}
