'use strict';
// Turns the simulation into pictures.
const LOOKS = WORLDS.map(w => { const p = w.pal, o = {}; for (const k in p) o[k] = hex(p[k]); return { ...w, ...o, pal: p, bar: w.bar.map(hex), ink: w.ink.map(hex), shot: w.shot.map(hex), boltC: hex(w.bolt), boltG: hex(w.boltG), envs: w.env.map((e, i) => ({ ...e, a: hex(e.A), b: hex(e.B), seed: i * 1000 + 17 })), cloudC: hex(w.clouds.c || '#ffffff'), streakC: hex(w.streak[0]), ld: (() => { const l = Math.hypot(...w.ldir); return w.ldir.map(v => v / l); })() }; });
const GCOL = { whale: ['#2f6fe0', '#fff1d0', '#ffd98a'], train: ['#d8263c', '#ffd27a', '#ffd27a'], moth: ['#ff8a3c', '#fff2b0', '#8affc0'], kraken: ['#ff5a4a', '#ffd9a0', '#7affe8'], heart: ['#c0672c', '#ffcf6a', '#5affff'], seraph: ['#c8d4ff', '#ff9ae0', '#fff0a0'], eclipse: ['#07060c', '#ffffff', '#ffffff'] };
const WHITE = [1, 1, 1], Q0 = [0, 0, 0, 1];
const FACEQ = qLook([0, 0, -1], [0, 1, 0]);
const FLYERS = { bird: 1, ray: 1, dart: 1 };

class View {
  constructor(canvas) {
    this.R = new Renderer(canvas); buildMeshes(this.R); this.look = LOOKS[0]; this.shake = 0; this.roll = 0; this.ca = 0; this.hurt = 0; this.sat = 1; this.fadeT = null; this.beatK = 0; this.time = 0; this.spinD = 0; this.fov = 1; this.titleK = 1; this.summon = null; this.hist = []; this.rung = 0; this.buf = new Float32Array(240); this.white = 0; this.friends = []; this.calm = false;
  }
  setWorld(w) { this.look = LOOKS[w]; }
  burst(x, y, z, c, n, sp, size, o = {}) { const R = this.R; if (this.rung > 1) n = Math.ceil(n * .55); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, b = Math.acos(Math.random() * 2 - 1), v = sp * (.35 + Math.random() * .9); R.particle(x, y, z, Math.cos(a) * Math.sin(b) * v, Math.sin(a) * Math.sin(b) * v, Math.cos(b) * v * .7, o.cols ? pick(o.cols) : c, size * (.6 + Math.random() * .8), (o.life || .7) * (.6 + Math.random() * .7), o.kind === undefined ? 1 : o.kind, o.drag || 2.4, o.stick || 0); } }
  wave(x, y, z, k = 1, s = 1) { const p = this.R.project ? this.R.project(x, y, z) : [0, 0]; if (this.R.VP && p[2] > 0) this.R.wave(p[0], p[1], this.calm ? k * .4 : k, s); }
  events(sim) {
    const L = this.look, S = L.shot, R = this.R;
    for (const e of sim.ev) switch (e.k) {
      case 'kill': { const c = S[e.c % 3], big = e.big || e.node; this.burst(e.x, e.y, e.z, c, big ? 26 : 12, big ? 26 : 17, big ? .34 : .26, { cols: [c, L.ink[1], WHITE] }); this.burst(e.x, e.y, e.z, c, big ? 12 : 5, 7, .3, { cols: S, kind: 3, life: 1.9, drag: 1.2 }); R.particle(e.x, e.y, e.z, 0, 0, 0, c, big ? 7 : 3.6, .5, 2, 1); R.particle(e.x, e.y, e.z, 0, 0, 0, mix3(c, WHITE, .5), big ? 8 : 4, .28, 4, 1); if (big) { this.wave(e.x, e.y, e.z, .5, .7); this.shake = Math.max(this.shake, .22); } break; }
      case 'hit': { const c = S[e.c % 3]; this.burst(e.x, e.y, e.z - 1, c, e.on ? 7 : 4, 13, .2, { cols: [c, WHITE] }); if (e.on) R.particle(e.x, e.y, e.z, 0, 0, 0, S[1], 3.2, .35, 2, 1); break; }
      case 'pop': this.burst(e.x, e.y, e.z, L.boltG, 6, 9, .22); break;
      case 'spark': this.burst(e.x, e.y, e.z, S[e.c % 3], 2, 8, .18); break;
      case 'burst': R.particle(e.x, e.y, e.z, 0, 0, 0, hex('#ff6be8'), e.R, .55, 2, 1); R.particle(e.x, e.y, e.z, 0, 0, 0, hex('#ff6be8'), e.R * .9, .3, 0, 1); this.burst(e.x, e.y, e.z, hex('#ff8af0'), 8, e.R * 2.6, .4, { kind: 3, life: .8 }); break;
      case 'comet': { const c = hex('#ff7ae8'), k = e.nova ? 2.4 : 1; this.burst(e.x, e.y, e.z, c, 46, 40 * k, .5, { cols: [c, WHITE, S[1], S[0]] }); for (let i = 0; i < 3; i++) R.particle(e.x, e.y, e.z, 0, 0, 0, i ? c : WHITE, (9 + i * 6) * k, .5 + i * .16, 2, 1); R.particle(e.x, e.y, e.z, 0, 0, 0, mix3(c, WHITE, .4), 15 * k, .4, 0, 1); this.wave(e.x, e.y, e.z, 1.2); this.shake = Math.max(this.shake, .6); break; }
      case 'hurt': this.hurt = 1; this.shake = .9; this.ca = 1; this.burst(sim.x, sim.y, 0, L.boltG, 22, 9, .12); this.wave(sim.x, sim.y, 0, 1.2); break;
      case 'block': this.burst(e.x, e.y, 0, hex('#5affb0'), 16, 8, .1); R.particle(sim.x, sim.y, 0, 0, 0, 0, hex('#5affb0'), 2.2, .4, 2, 1); break;
      case 'near': this.burst(sim.x, sim.y, 0, WHITE, 6, 6, .07); break;
      case 'note': this.burst(e.x, e.y, 0, S[1], 5, 5, .09); R.particle(e.x, e.y, 0, 0, 0, 0, S[1], .9, .3, 2, 1); break;
      case 'volley': if (e.on) { R.particle(sim.x, sim.y, 0, 0, 0, 0, S[1], 2.6, .4, 2, 1); this.wave(sim.x, sim.y, 0, .25 + e.n * .02); } this.kick = 1; break;
      case 'snap': this.kick = .5; break;
      case 'take': { const c = hex(e.o.c); this.burst(sim.x, sim.y, 0, c, 60, 12, .16, { cols: [c, WHITE], life: 1.1 }); this.burst(sim.x, sim.y, 0, c, 16, 5, .18, { kind: 3, life: 1.6, cols: S }); for (let i = 0; i < 3; i++) R.particle(sim.x, sim.y, 0, 0, 0, 0, c, 2.5 + i * 1.8, .5 + i * .2, 2, 1); this.wave(sim.x, sim.y, 0, e.o.fusion ? 2 : 1.1); this.flash(c, e.o.fusion ? .7 : .35); break; }
      case 'cres': this.wave(sim.x, sim.y, 0, 2); this.flash(WHITE, .6); if (e.g >= 0) this.summon = { id: WORLDS[e.g].gid, t: 0, side: sim.x > 0 ? -1 : 1 }; this.ca = .6; break;
      case 'boss': this.shake = .5; break;
      case 'open': this.ca = .5; break;
      case 'phase': this.flash(WHITE, .55); this.shake = 1; for (let i = 0; i < 4; i++) R.particle(e.x, e.y, e.z, 0, 0, 0, S[i % 3], 14 + i * 8, .8 + i * .2, 2, 1); this.burst(e.x, e.y, e.z, S[1], 90, 40, .5, { cols: [...S, WHITE], life: 1.2 }); this.wave(e.x, e.y, e.z, 2, .8); break;
      case 'freed': this.flash(WHITE, .9); this.friends = []; this.burst(e.x, e.y, e.z, S[1], 160, 24, .5, { kind: 3, cols: [...S, hex('#ffffff')], life: 3, drag: .8 }); break;
      case 'world': this.setWorld(e.w); this.fadeT = { t: 0, c: LOOKS[e.w].deep }; this.summon = null; this.wave(0, 0, 50, 1.5); break;
      case 'friends': this.wave(0, 6, 40, .4); break;
    }
  }
  flash(c, a) { this.fl = { c: c.map(v => Math.min(1, v)), a: this.calm ? a * .3 : a }; }
  // where the camera stands. title: circling the diver; play: behind, looking down the fall
  camera(sim, dt, title) {
    const R = this.R; this.titleK = damp(this.titleK, title ? 1 : 0, 2.6, dt); const k = this.titleK, t = this.time; this.shake = Math.max(0, this.shake - dt * 1.7); const sh = this.calm ? 0 : this.shake * this.shake * .5;
    const jx = (Math.sin(t * 61) + Math.sin(t * 37)) * sh * .5, jy = (Math.sin(t * 53) + Math.cos(t * 41)) * sh * .5; this.roll = damp(this.roll, -sim.vx * .012, 6, dt);
    const land = R.asp > 1 ? 1 : 0, cp = [sim.cam[0] + jx, sim.cam[1] + jy, CAMZ]; let pos = cp, fwd = [0, 0, 1], up = [Math.sin(this.roll), Math.cos(this.roll), 0], tan = TANV * this.fov, shift = SHIFT;
    if (k > .001) { const e = k * k * (3 - 2 * k), a = Math.sin(t * .13) * .5 + .75, dz = land ? 1 : 1.25, tp = [sim.x + Math.sin(a) * 5 * dz, sim.y + 1.6, -Math.cos(a) * 4.6 * dz], tl = [sim.x - .1, sim.y - .35, .1], tf = [tl[0] - tp[0], tl[1] - tp[1], tl[2] - tp[2]], l = Math.hypot(...tf); pos = pos.map((v, i) => lerp(v, tp[i], e)); fwd = fwd.map((v, i) => lerp(v, tf[i] / l, e)); up = [lerp(up[0], -.12, e), 1, 0]; tan = lerp(tan, .62, e); shift = lerp(shift, -.04, e); }
    if (sim.mode === 'freed' && sim.boss) { const e = smooth(.4, 2.5, sim.mt) * (1 - smooth(6.8, 8.3, sim.mt)); pos = [pos[0] + e * 2.4, pos[1] - e * .6, pos[2] - e * 2.5]; fwd = [fwd[0] - e * .10, fwd[1] + e * .05, 1]; }
    R.bendV = [sim.bend[0] * (1 - k), sim.bend[1] * (1 - k)]; R.setCamera({ pos, fwd, up, tan, shift });
  }
  render(sim, dt, clock, o = {}) {
    const R = this.R, L = this.look; this.time += dt; const t = this.time; this.beatK = Math.exp(-(((clock.beat % 1) + 1) % 1) * 4.5); this.kick = Math.max(0, (this.kick || 0) - dt * 4); this.hurt = Math.max(0, this.hurt - dt * 1.6); this.ca = Math.max(sim.cres > 0 ? .35 : 0, this.ca - dt * 1.4);
    this.fov = damp(this.fov, sim.cres > 0 ? 1.16 : sim.mode === 'gate' ? .97 : 1 + this.beatK * .006, 5, dt); this.spinD += L.spin * dt * (sim.mode === 'freed' ? .3 : 1);
    R.begin(t, sim.dist); if (!R.VP) { R.bendV = [0, 0]; } this.camera(sim, dt, o.title); this.events(sim);
    const hush = sim.world === 6 && !o.title, sat = hush && sim.boss && sim.boss.free ? 1.2 : 1; this.sat = damp(this.sat, sat, 1.5, dt); this.dawn = damp(this.dawn || 0, hush && sim.boss && sim.boss.free ? 1 : 0, .7, dt);
    this.env(sim, L, dt); if (R.sN < 1) R.sprite(0, 0, -50, .01, WHITE, 0); R.sSplit = R.sN;
    this.diver(sim, L, dt, o); if (!o.title) { this.foes(sim, L, dt, clock); this.giant(sim, L, dt); this.shots(sim, L, dt); this.reticle(sim, L, clock); this.gates(sim, L, dt); }
    // screen fades: arrival, flashes
    const f = R.fade; f[3] = 0; if (this.fadeT) { const q = this.fadeT; q.t += dt; f[0] = q.c[0]; f[1] = q.c[1]; f[2] = q.c[2]; f[3] = 1 - smooth(.1, 1.3, q.t); if (q.t > 1.3) this.fadeT = null; }
    if (sim.mode === 'freed' && sim.mt > 7.2) { const c = this.look.deep; f[0] = Math.min(1, c[0] + .5); f[1] = Math.min(1, c[1] + .5); f[2] = Math.min(1, c[2] + .5); f[3] = Math.max(f[3], smooth(7.2, 8.45, sim.mt)); }
    if (this.fl) { this.fl.a -= dt * 2.2; if (this.fl.a <= 0) this.fl = null; else if (this.fl.a > f[3]) { f[0] = this.fl.c[0]; f[1] = this.fl.c[1]; f[2] = this.fl.c[2]; f[3] = Math.min(.8, this.fl.a) * (this.calm ? .4 : .8); } }
    for (const w of R.waves) w.t += dt * 1.3; R.waves = R.waves.filter(w => w.t < 1);
    const D = this.dawn, d1 = LOOKS[0], m = (a, b) => D > .001 ? mix3(a, b, D) : a; const look = { deep: m(L.deep, d1.deep), mid: m(L.mid, d1.mid), high: m(L.high, d1.high), light: m(L.light, d1.light), amb: m(L.amb, d1.amb), rim: m(L.rim, d1.rim), emis: L.emis, ray: m(L.ray, d1.ray), ldir: L.ld, fog: L.fog, roll: this.spinD + this.roll * .6, sky: L.sky, bloom: lerp(L.bloom, .5, D), bloomT: lerp(L.bloomT, .92, D), rays: L.rays, vig: lerp(L.vig, .35, D), cover: lerp(L.cover, .5, D) };
    R.draw(look, { beat: this.beatK, ca: this.calm ? 0 : this.ca, rays: this.rung < 2, hurt: this.hurt * .7, sat: this.sat * (sim.mode === 'dead' ? .25 : 1), bloomLv: this.rung > 2 ? 4 : 5 });
  }
  env(sim, L, dt) {
    const R = this.R, D = sim.dist, far = 330, thin = this.rung > 2 ? .6 : 1, boss = !!sim.boss && sim.mode !== 'end'; this.clear = damp(this.clear || 0, boss ? 1 : 0, 1.2, dt); const cl = this.clear;
    if (L.clouds.n) { const n = Math.floor(L.clouds.n * thin), c = []; for (let i = 0; i < n; i++) { const z0 = i / n * far, q = (z0 - D * .8) / far, cy = Math.floor(q), z = (q - cy) * far - 8, h = i * 7 + cy * 131, a = hash(h) * TAU, r = lerp(L.clouds.r[0], L.clouds.r[1], Math.pow(hash(h + 1), .8)) + cl * smooth(75, 45, z) * 15; c.push([z, Math.cos(a) * r, Math.sin(a) * r, lerp(L.clouds.s[0], L.clouds.s[1], hash(h + 2)), hash(h + 3) * .5 - .25]); } c.sort((a, b) => b[0] - a[0]); for (const k of c) R.sprite(k[1], k[2], k[0], k[3], L.cloudC, L.clouds.a, 10, k[4], 0); }
    for (const s of L.envs) {
      const n = Math.max(2, Math.floor(s.n * thin)), sym = s.sym || 0;
      for (let i = 0; i < n; i++) {
        const row = sym ? Math.floor(i / sym) : i, rows = sym ? Math.ceil(n / sym) : n, q = ((row + hash(s.seed + row) * .5) / rows * far - D) / far, cy = Math.floor(q), len = s.len || 0, z = (q - cy) * (far + len) - 14 - len, h = s.seed + row * 13 + cy * 977, H = (k) => hash(h + k * 3.7);
        let a = H(1) * TAU + (sym ? (i % sym) / sym * TAU : 0), r = lerp(s.r[0], s.r[1], H(2)); if (s.side) { a = Math.round(H(1) * 3) * Math.PI / 2 + H(9) * .4; } if (r > 5) r += cl * smooth(80, 50, z) * smooth(8, 24, z) * 12; let sc = lerp(s.s[0], s.s[1], H(3)), rot; if (r <= 5 && cl > .02) sc *= 1 + cl * .5; const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (s.flat) rot = qAxis(0, 0, 1, H(4) * TAU + (s.turn ? this.time * s.turn * (H(5) > .5 ? 1 : -1) : 0) * (s.side ? 0 : 1) + (s.side ? a - H(4) * TAU + Math.PI / 2 : 0));
        else if (s.q) rot = qAxis(0, 0, 1, Math.round(H(4) * 4) * Math.PI / 2 + a * .0);
        else if (s.up) rot = qMul(qAxis(1, 0, 0, -.5), qAxis(0, 0, 1, Math.sin(this.time + i) * .1));
        else if (s.face) rot = qMul(qLook([-Math.cos(a), -Math.sin(a), -.7 - H(5) * .5], [0, 0, 1]), qAxis(1, 0, 0, -.4 + H(6) * .5));
        else if (s.out) rot = qMul(qLook([Math.cos(a), Math.sin(a), 1.1], [0, 0, 1]), qAxis(0, 0, 1, H(5) * 3));
        else if (s.tilt) rot = qMul(qAxis(-Math.sin(a), Math.cos(a), 0, (H(5) - .3) * s.tilt), qAxis(0, 0, 1, H(6) * TAU));
        else rot = qAxis(0, 0, 1, H(4) * TAU);
        const sz = len || sc * (s.zs || 1) * (s.q ? .6 + H(7) : 1), v = .82 + H(8) * .36;
        R.put(s.m, x, y, z, sc, sc * (s.q ? .7 + H(5) * .6 : 1), sz, rot, s.a.map(c => c * v), s.em || 0, s.b, 0, H(6) * 9 + this.time * 1.2, s.face ? .25 : .12, 0, 0);
      }
    }
    // things rushing past
    this.sp = (this.sp || 0) + dt * (this.rung > 1 ? 26 : 46) * (this.titleK > .5 ? .6 : 1); while (this.sp > 1) { this.sp--; const a = Math.random() * TAU, r = 2.5 + Math.random() * 16, x = Math.cos(a) * r + sim.cam[0], y = Math.sin(a) * r + sim.cam[1], z = 30 + Math.random() * 50; const roll = Math.random(); if (L.motes && roll < .45) R.particle(x, y, z, (Math.random() - .5) * 3, (Math.random() - .5) * 3, 0, L.emis, .22, 3, 0, .5, 1); else if (L.bubbles && roll < .5) R.particle(x, y, z, 0, 1, 0, L.rim, .2 + Math.random() * .35, 3, 2, .5, 1); else if (L.embers && roll < .6) R.particle(x, y, z, (Math.random() - .5) * 6, 5, 0, L.emis, .16, 2.6, 0, .4, 1); else R.particle(x, y, z, 0, 0, 0, L.streakC, .07 * (.6 + L.streak[1]), 2.6, 1, .5, 1); }
  }
  diver(sim, L, dt, o) {
    const R = this.R, t = this.time, x = sim.x, y = sim.y, hidden = sim.mode === 'dead' ? smooth(0, 1.4, sim.mt) : 0, blink = sim.inv > 0 && Math.sin(t * 34) > .2 && sim.mode !== 'dead' ? .8 : 0, bank = clamp(-sim.vx * .075, -1.15, 1.15), spin = sim.mode === 'freed' && sim.mt < 1.4 ? easeOut(sim.mt / 1.4) * TAU : 0;
    const q = qMul(qAxis(1, 0, 0, -.62 - clamp(sim.vy * .035, -.45, .45)), qMul(qAxis(0, 1, 0, clamp(sim.vx * .03, -.4, .4)), qAxis(0, 0, 1, bank + spin + Math.sin(t * .9) * .05))), S = .92, cloth = hex('#ff5436'), cloth2 = hex('#ffc34a'), body = hex('#f6efe6'), dark = hex('#2a1640'), gold = sim.inv > 0 ? blink : 0;
    const form = Math.min(2, Math.floor(sim.freed / 2)), wsc = 1 + form * .12; R.put('diver', x, y, 0, S, S, S, q, body, 1, dark, gold, 0, 0, hidden, 0);
    R.put('wing', x, y, 0, S * wsc, S, S * wsc, q, cloth, .7, cloth2, gold + this.kick * .12, t * 7, .16 + this.kick * .35 + Math.min(.2, Math.abs(sim.vy) * .02), hidden, 0);
    const lw = Math.max(sim.cres > 0 ? 1.5 : 0, form * .45); if (lw > 0) R.put('lightwing', x, y, 0, lw * 1.1, lw, lw * 1.1, q, L.shot[1], .7, mix3(L.shot[1], WHITE, .4), 0, t * 5, .3, hidden, 0);
    // two long scarves that remember where you have been
    this.hs = this.hs ? [damp(this.hs[0], x, 26, dt), damp(this.hs[1], y, 26, dt)] : [x, y]; this.hist.unshift(this.hs); if (this.hist.length > 60) this.hist.pop(); const n = 26, P = this.buf, N = 2 + form; if (!hidden) for (let s = 0; s < N; s++) { const sd = N > 1 ? s / (N - 1) - .5 : 0, a0 = qRot(q, [sd * .34, .17, .5]), len = 3.6 - Math.abs(sd) * .8; for (let i = 0; i < n; i++) { const u = i / (n - 1), fi = u * 34, k0 = Math.min(this.hist.length - 1, Math.floor(fi)), k1 = Math.min(this.hist.length - 1, k0 + 1), f = fi - Math.floor(fi), hx = lerp(this.hist[k0][0], this.hist[k1][0], f), hy = lerp(this.hist[k0][1], this.hist[k1][1], f), w = Math.pow(u, 1.3); P[i * 3] = hx + a0[0] + Math.sin(t * 4.2 - u * 7.5 + s * 1.7) * .42 * w + sd * w * 2.2; P[i * 3 + 1] = hy + a0[1] - u * len * .82; P[i * 3 + 2] = a0[2] - u * len * .75 + Math.cos(t * 3.4 - u * 6 + s) * .5 * w; } R.ribbon(P, n, v => (.04 + .075 * Math.sin(Math.min(1, v * 1.5) * 1.57)) * (1 - Math.pow(v, 4) * .8), s % 2 ? cloth2 : cloth, () => 1, 0, -1); }
    // spirits
    for (let i = 0; i < sim.pw[3]; i++) { const a = sim.t * 1.7 + i * TAU / 3, sx = x + Math.cos(a) * 1.7, sy = y + Math.sin(a) * 1.2, c = hex('#5ad0ff'); R.put('lightwing', sx, sy, .2, .42, .42, .42, q, c, 1.6, WHITE, 0, t * 9 + i, .5, 0, 0); R.sprite(sx, sy, .2, .5, c, .8, 0, 0, L.add > .5 ? 1 : .3); }
    // halo blades
    const H = sim.haloT.length; for (let i = 0; i < H; i++) { const ready = sim.haloT[i] <= 0, a0 = t * 3.4 + i / H * TAU, len = TAU / H * .6, c = hex('#2dff9a'); for (let k = 0; k < 9; k++) { const a = a0 + k / 8 * len; P[k * 3] = x + Math.cos(a) * 1.75; P[k * 3 + 1] = y + Math.sin(a) * 1.75; P[k * 3 + 2] = Math.sin(a * 2) * .3; } R.ribbon(P, 9, v => .13 * v + .01, c, v => (ready ? .95 : .14) * v, L.add * .7, 1); }
  }
  foes(sim, L, dt, clock) {
    const R = this.R, t = this.time, A = L.ink[0], B = L.ink[1], add = L.add;
    for (const e of sim.foes) {
      if (e.dead || e.t < 0 || e.z > 170) continue; const pulse = 1 + this.beatK * .06, s = e.s * pulse * (e.lock ? 1.08 : 1); let q;
      if (e.node) { const core = e.type === 'core'; if (core) { const k = 1 + this.beatK * .2, c = L.shot[1]; R.sprite(e.x, e.y, e.z, 5.2 * k, c, .5, 0, 0, add); R.sprite(e.x, e.y, e.z - .2, 2.6 * k, mix3(c, WHITE, .5), 1, 5, t, add); R.sprite(e.x, e.y, e.z - .3, 2.5 + .4 * Math.sin(t * 6), c, .9, 1, 0, add * .6, .03); const f = e.hp / e.hpMax; R.sprite(e.x, e.y, e.z - 1, 3.3, WHITE, .95, 8, 0, .2, f); } else { q = qEul(t * .8 + e.ph, t * .6, e.ph); R.put('knot', e.x, e.y, e.z, s, s, s, q, A, 1.4, L.boltG, e.flash * .7, 0, 0, 0, 0); R.sprite(e.x, e.y, e.z, 2.6, L.boltG, .5 + this.beatK * .2, 0, 0, add); if (e.hp < e.hpMax) R.sprite(e.x, e.y, e.z - 2, 2.1, WHITE, .9, 8, 0, .2, e.hp / e.hpMax); } }
      else {
        if (FLYERS[e.type]) { const f = [e.vx, e.vy + .01, e.type === 'dart' ? e.vz - 4 : e.vz * .45]; q = qMul(qLook(f, [0, e.type === 'dart' ? 1 : .25, -1]), qAxis(0, 0, 1, e.type === 'dart' ? t * 7 : clamp(-e.vx * .03, -.6, .6))); }
        else if (e.type === 'jelly') q = qLook([Math.sin(t + e.i) * .2, .75, .55], [0, 0, -1]); else q = qMul(qLook([e.vx * .05, e.vy * .05, -1]), qAxis(0, 0, 1, e.type === 'drone' ? Math.sin(t * 2 + e.i) * .4 : t * .9 + e.ph));
        const jl = e.type === 'jelly', gl = e.type === 'shard'; R.put(e.type, e.x, e.y, e.z, s, s, s, q, jl ? mix3(B, WHITE, .55) : gl ? mix3(A, B, .1) : A, 1.3, B, e.flash * .8, t * (e.type === 'bird' ? 9 : 5) + e.ph, e.type === 'bird' ? .75 : e.type === 'ray' ? .45 : .22, 0, 0);
        R.sprite(e.x, e.y, e.z + .5, s * 1.5, B, .22, 0, 0, add); if (e.hpMax > 3 && e.hp < e.hpMax) R.sprite(e.x, e.y, e.z - 2, s * 1.25, WHITE, .8, 8, 0, .2, e.hp / e.hpMax);
      }
      if (e.lock) for (let k = 0; k < Math.min(3, e.lock); k++) R.sprite(e.x, e.y, e.z - s, s * (1.35 + k * .3), L.shot[k % 3], 1, 2, t * (k % 2 ? -3 : 3) + k, add * .5, k ? 0 : .6);
    }
    for (const b of sim.bolts) { if (b.dead) continue; const near = 1 - clamp((b.T - b.t) / 1.3, 0, 1), s = .5; if (b.thorn) { const d = [b.tx - b.sx, b.ty - b.sy, -b.sz]; R.put('splinter', b.x, b.y, b.z, 1.1, 1.1, 1.5, qMul(qLook(d), qAxis(0, 0, 1, t * 8)), L.boltC, 1, L.boltG, 0, 0, 0, 0, 0); R.sprite(b.x, b.y, b.z - 1.2, .8, WHITE, .9, 5, t * 3, add); } else R.put('bolt', b.x, b.y, b.z, s, s, s, qEul(t * 6, t * 5, b.id), L.boltC, 1, L.boltG, 0, 0, 0, 0, 0); R.sprite(b.x, b.y, b.z, 1.15, L.boltG, .85, 0, 0, add); if (!b.thorn) R.sprite(b.x, b.y, b.z - .3, .75, L.boltG, .9, 1, 0, .1, .04); if (near > 0 && b.t < b.T) { R.sprite(b.tx, b.ty, 0, .62, L.boltG, near * .75, 1, 0, .1, .03); R.sprite(b.tx, b.ty, 0, .62 + (1 - near) * 1.6, L.boltG, near * .7, 1, 0, .1, 0); R.sprite(b.tx, b.ty, 0, .6, L.boltG, near * .3, 3, 0, .2); } if (b.lock) R.sprite(b.x, b.y, b.z - .6, 1.3, L.shot[1], 1, 2, t * 4, .4, .6); }
    for (const b of sim.bars) { const q = qAxis(0, 0, 1, b.a), k = smooth(70, 12, b.z); R.put('bar', b.x, b.y, b.z, 26, .85, .85, q, L.bar[0], 1.2, L.bar[1], 0, 0, 0, b.z < 0 ? Math.min(.92, .35 - b.z * .3) : 0, 0); if (b.z > 0 && k > 0) R.sprite(b.x, b.y, 0, .85, L.bar[1], k * .75, 7, b.a, .15, 14); }
    for (const n of sim.notes) if (n.z < 90) { const k = 1 + this.beatK * .3; R.sprite(n.x, n.y, n.z, .62 * k, L.shot[1], .95, 5, t * 2 + n.i, add); R.sprite(n.x, n.y, n.z, .34 * k, L.shot[1], .9, 3, 0, add * .4); R.sprite(n.x, n.y, n.z, .2 * k, WHITE, 1, 3, 0, 0); }
  }
  drawGiant(id, p, gray, L, alpha = 0, sc = 1) {
    const R = this.R, G = GIANT[id], c = GCOL[id].map(hex), S = G.scale * sc, em = 1.1, P = p.pos;
    if (id === 'whale') R.put('whale', ...P, S, S, S, p.q, c[0], em, c[1], 0, p.ph, p.amp, alpha, gray);
    else if (id === 'train') p.cars.forEach((k, i) => { R.put(i ? 'coach' : 'engine', k.pos[0], k.pos[1], k.pos[2], S, S, S, k.q, i ? (i % 2 ? c[0] : hex('#7a1430')) : hex('#2c1a4a'), 1.4, c[1], 0, 0, 0, alpha, gray); if (!i && gray < .9) { const f = qRot(k.q, [0, 0, 1.2 * S]); R.sprite(k.pos[0] + f[0], k.pos[1] + f[1], k.pos[2] + f[2], 4, c[2], .8 * (1 - gray), 0, 0, 1); } });
    else if (id === 'moth') { R.put('mothbody', ...P, S, S, S, p.q, c[0], em, c[1], 0, 0, 0, alpha, gray); R.put('mothwing', ...P, S, S, S, p.q, c[0], em, c[1], 0, p.ph, p.amp, alpha, gray); }
    else if (id === 'kraken') { R.put('kraken', ...P, S, S, S, p.q, c[0], em, c[1], 0, p.ph, p.amp, alpha, gray); for (const a of p.arms) R.put('arm', ...a.base, 6.4 * sc, 6.4 * sc, 6.4 * sc, a.q, c[0], em, c[1], 0, a.ph, G.armAmp, alpha, gray); }
    else if (id === 'heart') { const k = S * p.pulse; R.put('heart', ...P, k, k, k, p.q, c[0], 1.6, c[1], 0, 0, 0, alpha, gray); p.rings.forEach((r, i) => R.put('ringarc', ...P, r.R * sc, r.R * sc, r.R * sc * .8, r.q, i % 2 ? c[0] : hex('#7a3a30'), 1.3, c[1], 0, 0, 0, alpha, gray)); R.sprite(P[0], P[1], P[2], 9 * p.pulse * sc, c[1], .35 * (1 - gray * .8), 0, 0, .8); }
    else if (id === 'seraph') { const k = S * .9; R.put('mask', ...P, k, k, k, p.q, c[0], em, c[1], 0, 0, 0, alpha, gray); p.bl.forEach((b, i) => { const l = b.L * .78; R.put('blade', ...b.base, 5.2 * sc, l * sc, 5.2 * sc, b.q, i % 2 ? c[0] : hex('#b0a0ff'), 1, i % 3 ? c[1] : c[2], 0, i, 0, alpha, gray); }); }
    else if (id === 'eclipse') {
      const t = this.time, free = this.dawn || 0; R.sprite(P[0], P[1], P[2] + 2, 15 + this.beatK * 1.2, mix3(WHITE, hex('#ffb04a'), free), .55 - free * .33, 0, 0, 1 - free * .7); R.sprite(P[0], P[1], P[2] + 1, S * 1.42, WHITE, .9, 1, 0, .9, .05); for (let i = 0; i < 3; i++) R.sprite(P[0], P[1], P[2] + 1.5, S * (1.7 + i * .5 + ((t * .35 + i * .33) % 1) * .5), WHITE, .35 * (1 - ((t * .35 + i * .33) % 1)), 1, 0, 1, 0);
      R.put('sun', ...P, S, S, S, p.q, free > .01 ? mix3([0, 0, 0], hex('#ffb347'), free) : [0, 0, 0], 0, WHITE, free * .06, 0, 0, alpha, 0); const op = this.eyeK = damp(this.eyeK || 0, this.eyeOpen ? 1 : .08, 4, this.dt || .016); if (free < .6) R.put('eye', P[0], P[1], P[2] - S * .93, S * .8, S * .8 * op, S * .8, p.q, [0, 0, 0], 1.2, WHITE, 0, 0, 0, alpha, 0);
      for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + t * (i % 2 ? .12 : -.09), r = 12 + (i % 5) * 1.8 + Math.sin(t * .7 + i) + free * 40, x = P[0] + Math.cos(a) * r, y = P[1] + Math.sin(a) * r, s = .7 + hash(i) * 1.1; R.put('splinter', x, y, P[2] + 3 + Math.sin(i * 3) * 4, s, s, s * 1.6, qMul(qLook([-Math.cos(a), -Math.sin(a), -.2], [0, 0, 1]), qAxis(0, 0, 1, t + i)), L.ink[0], 0, WHITE, 0, 0, 0, 0, 0); }
    }
  }
  giant(sim, L, dt) {
    const b = sim.boss, R = this.R, t = this.time; this.dt = dt;
    if (b) {
      const p = b.pose; let dis = 0, pp = p; const inn = b.free ? 1 : easeOut(clamp(b.t / 3.2, 0, 1)); this.eyeOpen = b.open || (b.t < 5 && b.t > 2.5); this.grayK = damp(this.grayK === undefined || b.t < .1 ? 1 : this.grayK, b.free ? 0 : .92 - b.col * .75, 2.5, dt);
      const shift = (ox, oy, oz) => { const add = v => [v[0] + ox, v[1] + oy, v[2] + oz], q = { ...p, pos: add(p.pos) }; if (p.cars) q.cars = p.cars.map(c => ({ ...c, pos: add(c.pos) })); if (p.arms) q.arms = p.arms.map(c => ({ ...c, base: add(c.base) })); if (p.bl) q.bl = p.bl.map(c => ({ ...c, base: add(c.base) })); return q; };
      if (inn < 1) pp = shift(0, 0, (1 - inn) * 190); else if (b.free) { const u = b.ft; if (b.id !== 'eclipse') pp = shift(Math.sin(u * .8) * 1.5, -smooth(4.5, 8, u) * 4, -smooth(1, 3.5, u) * 7 + Math.pow(Math.max(0, u - 4.6), 2) * 9); if (Math.random() < .5) this.burst(pp.pos[0] + (Math.random() - .5) * 12, pp.pos[1] + (Math.random() - .5) * 12, pp.pos[2], WHITE, 1, 4, .4, { kind: 3, cols: L.shot, life: 2 }); }
      this.drawGiant(b.id, pp, this.grayK, L, dis);
      if (sim.world === 6 && (b.phase === 2 || b.free) && sim.mode !== 'dead') for (let i = 0; i < 6; i++) { const id = WORLDS[i].gid, a = t * .22 + i / 6 * TAU, G = GIANT[id], q = G.pose(t + i * 3, { beat: sim.beat }), T = [Math.cos(a) * 15, 7 + Math.sin(a) * 21, 58 + Math.sin(a * 2) * 5], k = .5, w = (v) => [T[0] + (v[0] - q.pos[0]) * k, T[1] + (v[1] - q.pos[1]) * k, T[2] + (v[2] - q.pos[2]) * k]; const o = { ...q, pos: T }; if (q.cars) o.cars = q.cars.slice(0, 6).map(c => ({ ...c, pos: w(c.pos) })); if (q.arms) o.arms = q.arms.map(c => ({ ...c, base: w(c.base) })); if (q.bl) o.bl = q.bl.map(c => ({ ...c, base: w(c.base) })); this.drawGiant(id, o, 0, L, 0, k); }
    } else this.grayK = 1;
    const s = this.summon; if (s) { // a freed giant answers the crescendo and dives past you
      s.t += dt; const G = GIANT[s.id], q = G.pose(t * 1.3, { beat: sim.beat, speed: 1.4 }), z = -26 + s.t * 30, T = [s.side * (7 - s.t * 1.2), 4 - s.t * .5, z], k = .75, w = (v) => [T[0] + (v[0] - q.pos[0]) * k, T[1] + (v[1] - q.pos[1]) * k, T[2] + (v[2] - q.pos[2]) * k], o = { ...q, pos: T }; if (s.id === 'whale') o.q = qMul(qLook([-s.side * .12, -.05, 1], [-s.side * .5, 1, -.3]), qAxis(0, 0, 1, Math.sin(t) * .15)); if (s.id === 'moth') o.q = qLook([0, .35, 1], [0, 1, -.35]); if (s.id === 'kraken') { o.q = qLook([0, .2, -1], [0, 1, 0]); } if (q.cars) o.cars = q.cars.map((c, i) => ({ pos: [T[0] + Math.sin(t * 2 - i * .5) * 1.2, T[1] + Math.cos(t * 1.7 - i * .45) * 1.2, z - i * 5.2 * k], q: qLook([Math.cos(t * 2 - i * .5) * .2, 0, 1], [0, 1, 0]) })); if (q.arms) o.arms = q.arms.map(c => ({ ...c, base: w(c.base) })); if (q.bl) o.bl = q.bl.map(c => ({ ...c, base: w(c.base) }));
      if (s.id !== 'eclipse') this.drawGiant(s.id, o, 0, L, 0, k); for (let i = 0; i < 2; i++) this.burst(T[0] + (Math.random() - .5) * 8, T[1] + (Math.random() - .5) * 6, z, WHITE, 1, 5, .3, { kind: 3, cols: L.shot, life: 1.6 }); if (s.t > 5) this.summon = null; }
  }
  shots(sim, L, dt) {
    const R = this.R, P = this.buf, n = this.rung > 1 ? 10 : 14, add = L.add;
    for (const s of sim.shots) { const u = clamp(s.t / s.T, 0, 1), span = .42, c = L.shot[s.c % 3], w = s.on ? .30 : .21; let k = 0; for (let i = 0; i < n; i++) { const v = u - span * (1 - i / (n - 1)); if (v < 0) continue; const p = sim.shotPos(s, v); P[k++] = p[0]; P[k++] = p[1]; P[k++] = p[2]; } k /= 3; if (k > 1) R.ribbon(P, k, v => w * (.12 + v * .9), c, v => v * v, add, s.on ? 1 : .8); const h = sim.shotPos(s, u); R.sprite(h[0], h[1], h[2], w * 5, c, .7, 0, 0, add); R.sprite(h[0], h[1], h[2], w * 1.6, WHITE, 1, 0, 0, add); }
    // lance and prism
    sim.lanceT.forEach((e, i) => { if (e.dead) return; const c = hex(i % 2 ? '#7affc0' : '#2dff9a'), a = this.time * 3.4 + i * TAU / 4, fx = sim.fu.prism ? sim.x + Math.cos(a) * 1.75 : sim.x, fy = sim.fu.prism ? sim.y + Math.sin(a) * 1.75 : sim.y + .5; for (let k = 0; k < 8; k++) { const u = k / 7, j = Math.sin(this.time * 40 + k * 2) * .1 * Math.sin(u * 3.14); P[k * 3] = lerp(fx, e.x, u) + j; P[k * 3 + 1] = lerp(fy, e.y, u) + j; P[k * 3 + 2] = lerp(.5, e.z, u); } R.ribbon(P, 8, v => .16 + .1 * this.beatK + v * .25, c, () => .9, add, 1); R.sprite(e.x, e.y, e.z - 1, 2 + this.beatK, c, .8, 5, this.time * 5, add); });
    for (const c of sim.comets) { const u = c.t / c.T, e = u * u; for (let k = 0; k < 14; k++) { const v = Math.max(0, e - (1 - k / 13) * .3); P[k * 3] = lerp(c.x + 16, c.x, v); P[k * 3 + 1] = lerp(c.y + 34, c.y, v); P[k * 3 + 2] = lerp(-4, c.z, v); } R.ribbon(P, 14, v => .2 + v * 1.7, hex('#ff5ae0'), v => v * .9, add, 1); R.sprite(P[39], P[40], P[41], 4.5, hex('#ff8af0'), .9, 0, 0, add); R.sprite(c.x, c.y, c.z, 9 * (1.3 - e * .3), hex('#ff5ae0'), .6 * u, 1, 0, .3, .01); }
    if (sim.held && sim.locks.length && this.rung < 3) for (const e of sim.locks) { if (e.dead) continue; P[0] = sim.x; P[1] = sim.y + .3; P[2] = .5; P[3] = (sim.x + e.x) / 2; P[4] = (sim.y + e.y) / 2 + 1; P[5] = e.z * .4; P[6] = e.x; P[7] = e.y; P[8] = e.z; R.ribbon(P, 3, () => .035, L.shot[1], () => .45, add, 0); }
  }
  reticle(sim, L, clock) {
    if (sim.mode === 'gate' || sim.mode === 'freed' || sim.mode === 'dead' || sim.mode === 'end' || sim.mode === 'intro') return; const R = this.R, a = sim.aim(), z = 22, p = sim.unproj(a[0], a[1], z), n = sim.locks.length, m = sim.maxLock(), full = n >= m, c = full ? L.shot[1] : L.shot[0], b = ((clock.beat % 1) + 1) % 1, s = 4.3 * (sim.held ? 1 : .82), on = Math.min(b, 1 - b) * sim.beatS() < .1, add = L.add * .4;
    R.sprite(p[0], p[1], z, s, WHITE, sim.held ? .9 : .5, 4, this.time * .5, add, 12); R.sprite(p[0], p[1], z, s * .16, c, .9, 3, 0, add); if (sim.held) { R.sprite(p[0], p[1], z, s * 1.16, c, 1, 8, 0, add, n / m); R.sprite(p[0], p[1], z, s * (1.1 + (1 - b) * .8), on ? L.shot[1] : WHITE, .25 + b * .5, 1, 0, add, on ? .05 : 0); } if (full) R.sprite(p[0], p[1], z, s * (1.35 + this.beatK * .15), L.shot[1], .9, 1, 0, add, .05);
  }
  gates(sim, L, dt) {
    const g = sim.gate; if (!g) return; const R = this.R, t = this.time; g.opts.forEach((o, i) => { const c = hex(o.c), s = 1.16 * (i === g.sel ? 1.1 : .94) * smooth(120, 90, g.z), z = Math.max(0, g.z); R.put('gate', o.x, o.y, z, s, s, s, qAxis(0, 0, 1, t * (i === g.sel ? .8 : .25) * (i % 2 ? 1 : -1)), o.gold ? hex('#fff0b0') : c, i === g.sel ? 1.5 : .8, WHITE, 0, 0, 0, 0, 0); R.sprite(o.x, o.y, z + .1, s, c, i === g.sel ? .95 : .55, 6, 0, .15, t); if (i === g.sel || o.gold) R.sprite(o.x, o.y, z + .2, s * 1.9, o.gold ? hex('#ffd24a') : c, .5 + this.beatK * .2, 0, 0, L.add * .6); if (Math.random() < .3) R.particle(o.x + (Math.random() - .5) * 2, o.y + (Math.random() - .5) * 2, z, 0, 0, -9, c, .1, .7, 0, .5, 0); });
  }
}
