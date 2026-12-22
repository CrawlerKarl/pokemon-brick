'use strict';
// The rules of the game. No drawing, no sound: it only pushes events. Units: the diver lives on the plane z=0
// and everything rises towards it from +z.
const XM = 3.5, Y0 = -5.9, Y1 = 3.6, CAMZ = -9, TANV = .84, SHIFT = .10;
const MAXR = [6, 9, 12, 16];

class Sim {
  constructor(o = {}) {
    this.asp = o.asp || .53; this.gentle = !!o.gentle; this.ev = []; this.t = 0; this.beat = 0; this.bpm = 100;
    this.x = 0; this.y = -3; this.vx = 0; this.vy = 0; this.tx = 0; this.ty = -3; this.held = false; this.heldT = 0; this.moved = 0;
    this.world = o.world || 0; this.pw = (o.pw || [0, 0, 0, 0, 0, 0, 0, 0]).slice(); this.fu = { ...(o.fu || {}) }; this.loop = o.loop || 0;
    this.maxHp = this.gentle ? 8 : 5; this.hp = this.maxHp; this.score = o.score || 0; this.chain = 0; this.best = 0; this.meter = o.meter || 0; this.freed = o.freed || 0; this.kills = 0; this.spawned = 0; this.hurts = 0;
    this.foes = []; this.shots = []; this.bolts = []; this.bars = []; this.notes = []; this.comets = []; this.later = []; this.locks = []; this.gate = null; this.boss = null; this.friend = null;
    this.inv = 0; this.cres = 0; this.lockCD = 0; this.haloT = []; this.cam = [0, 0]; this.bend = [0, 0]; this.id = 1; this.lanceT = []; this.flow = 1; this.dist = 0; this.speed = 30; this.lastVolley = 0;
    this.enter(this.world);
  }
  emit(k, o = {}) { o.k = k; this.ev.push(o); return o; }
  get W() { return WORLDS[this.world]; }
  get hard() { return this.world + this.loop * 7; }
  maxLock() { return MAXR[this.pw[0]] + (this.fu.storm ? 6 : 0); }
  enter(w) { this.world = w; this.mode = 'intro'; this.mt = 0; this.sec = 0; this.foes.length = 0; this.bolts.length = 0; this.bars.length = 0; this.notes.length = 0; this.shots.length = 0; this.locks.length = 0; this.later.length = 0; this.comets.length = 0; this.boss = null; this.gate = null; this.wKills = 0; this.wSpawn = 0; this.wHurt = 0; this.emit('world', { w }); }
  // projection shared with the renderer (without its shake and roll)
  hw(z) { return (z - CAMZ) * TANV * this.asp; }
  proj(x, y, z) { const b = z > 0 ? z * z : 0, w = z - CAMZ; return [(x + this.bend[0] * b - this.cam[0]) / (w * TANV * this.asp), (y + this.bend[1] * b - this.cam[1]) / (w * TANV) + SHIFT, w]; }
  aim() { return [this.x / XM * .86, lerp(-.26, .86, (this.y - Y0) / (Y1 - Y0))]; }
  // a point in space under a screen position at depth z
  unproj(nx, ny, z) { const w = z - CAMZ, b = z > 0 ? z * z : 0; return [nx * w * TANV * this.asp + this.cam[0] - this.bend[0] * b, (ny - SHIFT) * w * TANV + this.cam[1] - this.bend[1] * b, z]; }
  beatS() { return 60 / this.bpm; }

  /* ---- input ---- */
  press() { this.held = true; this.heldT = 0; this.moved = 0; }
  drag(dx, dy) { this.tx = clamp(this.tx + dx, -XM, XM); this.ty = clamp(this.ty + dy, Y0, Y1); this.moved += Math.hypot(dx, dy); }
  release() { if (!this.held) return; this.held = false; if (this.locks.length) this.volley(); else if (this.heldT < .28 && this.mode !== 'gate') this.snap(); }
  snap() { const a = this.aim(); let b = null, bd = .75; for (const e of this.targets()) { const p = this.proj(e.x, e.y, e.z), d = Math.hypot((p[0] - a[0]) * this.asp, p[1] - a[1]); if (d < bd) { bd = d; b = e; } } this.emit('snap'); if (b) this.shoot(b, .22, { dmg: 1, n: 0 }); }
  crescendo() { if (this.meter < 100 || this.cres > 0 || (this.mode !== 'wave' && this.mode !== 'boss')) return false; this.meter = 0; this.cres = 4; this.cresB = Math.floor(this.beat); this.bolts.forEach(b => this.popBolt(b)); this.emit('cres', { w: this.world, g: this.freed > 0 ? (this.freed - 1) % 7 : -1 }); return true; }

  /* ---- shooting ---- */
  targets() { const o = []; for (const e of this.foes) if (!e.dead && e.t > .25 && e.z > 3 && e.z < 95) o.push(e); for (const b of this.bolts) if (!b.dead && b.z > 15 && !b.thorn) o.push(b); return o; }
  room(e) { return e.hp - e.lock - e.inb; }
  volley() {
    const L = this.locks.filter(e => !e.dead); this.locks.forEach(e => { e.lock = 0; }); this.locks.length = 0; const n = L.length; if (!n) return;
    const off = Math.abs(this.beat - Math.round(this.beat)) * this.beatS(), on = off < .1, full = n >= this.maxLock(); this.lastVolley = this.t;
    this.fire(L, on, full); this.emit('volley', { n, on, full }); if (on) this.meter = Math.min(100, this.meter + 2.5);
    if (this.pw[2]) { const m = [0, 2, 4, 7][this.pw[2]]; this.after(this.beatS(), () => this.spray(Math.min(m, n + 1), 'echo')); }
    if (this.fu.canon) this.after(this.beatS() * .5, () => this.spray(Math.ceil(n * .8), 'twin'));
    if (this.pw[5] && (full || n >= 8)) { const c = L[Math.floor(n / 2)]; for (let k = 0; k < (this.pw[5] > 2 ? 2 : 1); k++) this.comets.push({ x: c.x + k * 4 - (this.pw[5] > 2 ? 2 : 0), y: c.y, z: Math.max(14, c.z), t: 0, T: this.beatS() * (1 + k * .5) }); this.emit('cometcall'); }
  }
  fire(L, on, full) { // hits land on the grid: consecutive 32nd notes after the next 16th
    const bs = this.beatS(), g = Math.ceil((this.beat + .30 / bs) * 4) / 4, first = (g - this.beat) * bs, step = bs / (L.length > 12 ? 12 : 8), delays = [];
    L.forEach((e, i) => { const T = first + i * step; delays.push(T); this.shoot(e, T, { dmg: 1, on, n: L.length, i, full }); }); this.emit('notes', { delays, on });
  }
  shoot(e, T, o) {
    e.inb = (e.inb || 0) + 1; const s = o.from || [this.x, this.y + .2, .3], a = Math.random() * TAU, r = 3 + Math.random() * 5;
    this.shots.push({ e, t: 0, T: Math.max(.12, T), p0: s, c1: [s[0] + Math.cos(a) * r, s[1] + Math.sin(a) * r + 1.5, s[2] + (o.from ? 3 : -3 + Math.random() * 5)], c2: [Math.cos(a) * r * .9, Math.sin(a) * r * .9, -9], dmg: o.dmg || 1, on: o.on, gen: o.gen || 0, n: o.n || 1, c: o.c === undefined ? (o.i || 0) % 3 : o.c, ex: e.x, ey: e.y, ez: e.z, full: o.full });
  }
  spray(n, src) { // spirits and echoes choose their own targets
    const T = this.targets().filter(e => e.hp - e.inb > 0); if (!T.length) return; const bs = this.beatS(), g = Math.ceil((this.beat + .26 / bs) * 4) / 4, first = (g - this.beat) * bs, delays = [];
    for (let i = 0; i < n; i++) { const e = T[Math.floor(Math.random() * T.length)], a = this.t * 1.7 + i * TAU / 3, d = first + i * bs / 8; delays.push(d); this.shoot(e, d, { dmg: 1, n, i, c: src === 'twin' ? 1 : 2, from: src === 'twin' ? [this.x + Math.cos(a) * 1.7, this.y + Math.sin(a) * 1.2, .2] : undefined }); }
    this.emit('notes', { delays, soft: 1 });
  }
  shotPos(s, u) { // where a shot is at 0..1 of its flight, following its target
    const q = 1 - u, a = q * q * q, b = 3 * q * q * u, c = 3 * q * u * u, d = u * u * u, e = s.e, ex = e.dead ? s.ex : e.x, ey = e.dead ? s.ey : e.y, ez = e.dead ? s.ez : e.z;
    return [a * s.p0[0] + b * s.c1[0] + c * (ex + s.c2[0]) + d * ex, a * s.p0[1] + b * s.c1[1] + c * (ey + s.c2[1]) + d * ey, a * s.p0[2] + b * s.c1[2] + c * Math.max(2, ez + s.c2[2]) + d * ez];
  }
  hit(e, dmg, s) {
    if (e.dead) return; if (e.bolt) { this.popBolt(e); return; }
    e.hp -= dmg; e.flash = 1; this.emit('hit', { x: e.x, y: e.y, z: e.z, c: s ? s.c : 0, on: s && s.on, boss: !!e.node });
    if (s && s.on) { this.meter = Math.min(100, this.meter + .25); }
    if (this.boss) this.score += 40 * dmg;
    if (e.hp <= 0) this.kill(e, s);
  }
  kill(e, s) {
    e.dead = true; const F = FOES[e.type]; this.kills++; this.wKills++; this.chain++; this.best = Math.max(this.best, this.chain); const m = this.mult(), v = s && s.n > 1 ? s.n : 1; this.score += Math.round(F.pts * m * (1 + (v - 1) * .25) * (s && s.on ? 1.5 : 1));
    this.meter = Math.min(100, this.meter + (this.cres > 0 ? 0 : 1.7)); this.emit('kill', { x: e.x, y: e.y, z: e.z, type: e.type, s: e.s, c: s ? s.c : 0, big: e.hpMax > 3, node: !!e.node });
    if (this.pw[4] && !e.node) { const R = [0, 6, 8.5, 11][this.pw[4]]; this.emit('burst', { x: e.x, y: e.y, z: e.z, R }); this.after(.09, () => this.area(e.x, e.y, e.z, R, 1)); }
    if (e.node) this.nodeDown(e);
  }
  area(x, y, z, R, dmg) { for (const e of this.foes) if (!e.dead && Math.hypot(e.x - x, e.y - y, (e.z - z) * .7) < R) this.hit(e, dmg, null); for (const b of this.bolts) if (!b.dead && !b.thorn && Math.hypot(b.x - x, b.y - y, b.z - z) < R) this.popBolt(b); }
  popBolt(b) { if (b.dead) return; b.dead = true; this.score += 25; this.emit('pop', { x: b.x, y: b.y, z: b.z }); }
  after(t, f) { this.later.push({ t, f }); }
  mult() { return 1 + Math.min(4, Math.floor(this.chain / 12)) * .5; }
  tier() { return Math.min(4, Math.floor(this.chain / 12)); }

  hurt() {
    if (this.inv > 0 || this.cres > 0 || this.mode === 'freed' || this.mode === 'gate') return; this.hp--; this.hurts++; this.wHurt++; this.inv = 1.8; this.chain = Math.floor(this.chain / 2); this.emit('hurt', { hp: this.hp });
    for (const b of this.bolts) if (b.T - b.t < .9) this.popBolt(b);
    if (this.hp <= 0) { this.mode = 'dead'; this.mt = 0; this.emit('dead'); }
  }

  /* ---- spawning ---- */
  spawn(type, form, i, n, o = {}) {
    const F = FOES[type], hp = F.hp + (F.hp > 1 ? Math.floor(this.hard / 3) + this.loop * 2 : (this.loop ? 1 : 0)); const e = { id: this.id++, type, form, i, n, t: -(o.delay || 0), dir: o.dir || 1, hp, hpMax: hp, s: F.s, x: 0, y: 0, z: 200, px: 0, py: 0, pz: 200, lock: 0, inb: 0, flash: 0, ph: Math.random() * 9, dur: o.dur || 11, fb: Math.floor(Math.random() * 4), seed: Math.random(), dead: false, vx: 0, vy: 0, vz: -1 };
    this.foes.push(e); this.spawned++; this.wSpawn++; return e;
  }
  wave(w) {
    const [, form, type, n, dir] = w;
    if (form === 'bars') { for (let k = 0; k < n; k++) this.after(k * this.beatS() * 2, () => this.bar(k)); return; }
    for (let i = 0; i < n; i++) this.spawn(type, form, i, n, { dir: dir || 1, delay: form === 'stream' || form === 'cross' ? i * .16 : form === 'dive' ? i * .45 : form === 'overtake' ? i * .1 : 0, dur: form === 'dive' ? 99 : 10 });
    this.emit('wave', { form });
  }
  bar(k, o = {}) { const a = o.a !== undefined ? o.a : (k % 3 === 0 ? 0 : k % 3 === 1 ? Math.PI / 2 : (Math.random() < .5 ? .7 : -.7)), aim = o.free ? 0 : 1; this.bars.push({ a, x: aim * (this.x + (Math.random() - .5) * 1.5), y: aim * (this.y + (Math.random() - .5) * 1.5), z: 95, v: 34 + this.hard * 1.5, hw: .55, dead: false }); }
  bolt(x, y, z, tx, ty, T) { if (this.bolts.length > 60) return; this.bolts.push({ bolt: 1, id: this.id++, sx: x, sy: y, sz: z, tx: clamp(tx, -XM - 1, XM + 1), ty: clamp(ty, Y0 - 1, Y1 + 1), t: 0, T, x, y, z, ox: tx - this.x, oy: ty - this.y, hp: 1, lock: 0, inb: 0, dead: false, lead: this.hard > 1 && Math.random() < .55 ? .35 : 0, thorn: this.hard > 0 && Math.random() < Math.min(.72, .3 + this.hard * .08) }); }
  boltT() { return Math.max(1.55, 2.5 - this.hard * .11) * (this.gentle ? 1.25 : 1); }
  noteRun() { const n = 14, a = Math.random() * TAU, sp = (Math.random() < .5 ? -1 : 1) * .28; for (let i = 0; i < n; i++) this.notes.push({ x: Math.cos(a + i * sp) * 2.5, y: -1.1 + Math.sin(a + i * sp) * 3.3, z: 60 + i * 5, dead: false, i }); }

  path(e, t, dt) {
    const i = e.i, n = e.n, d = e.dir, k = n > 1 ? i / n : 0, ent = Math.exp(-Math.max(0, t) * 1.7); let x, y, z; const cy = 7;
    switch (e.form) {
      case 'ring': { const a = k * TAU + t * .75 * d, R = 8 + Math.sin(t * .9) * 2; x = Math.cos(a) * R; y = cy + Math.sin(a) * R * 1.25; z = 28; break; }
      case 'spiral': { const a = k * TAU * 1.6 + t * 1.05 * d, R = 2.5 + k * 9.5; x = Math.cos(a) * R; y = cy + Math.sin(a) * R * 1.25; z = 25 + k * 12; break; }
      case 'stream': { const u = t * 1.05; x = Math.sin(u * 1.1) * 11 * d; y = cy + Math.sin(u * 1.7 + 1) * 10; z = 29 + Math.cos(u) * 9; break; }
      case 'vee': { const c = i - (n - 1) / 2; x = c * 3.4 + Math.sin(t * .8) * 3; y = cy + 5 - Math.abs(c) * 2.6 + Math.sin(t * 1.3) * 2; z = 26 + Math.abs(c) * 2; break; }
      case 'wall': { const cols = n > 9 ? 4 : 3, c = i % cols, r = Math.floor(i / cols), rows = Math.ceil(n / cols); x = (c - (cols - 1) / 2) * 5.4 + Math.sin(t * .9 + r) * 2; y = cy + (r - (rows - 1) / 2) * 5.6; z = 30 + Math.sin(t * 1.1 + c * 1.3) * 5; break; }
      case 'cross': { const u = t * 6.5 - 17; x = Math.sin(clamp(u / 17, -1, 9) * 1.57) * 15 * d; y = cy + d * 4 + Math.sin(t * 1.5) * 5; z = 27 + Math.cos(t * .9) * 5; break; }
      case 'helix': { const a = t * 1.25 * d + i * .42 + (i % 2) * Math.PI; x = Math.cos(a) * 7.5; y = cy + Math.sin(a) * 9; z = 20 + i * 1.8; break; }
      case 'bloom': { const a = k * TAU + Math.sin(t * .5) * .8, R = 1.5 + (10 + Math.sin(t * 1.3) * 3) * smooth(0, 2.2, t) * (i % 2 ? 1 : .6); x = Math.cos(a) * R; y = cy + Math.sin(a) * R * 1.25; z = 28 + (i % 2) * 5; break; }
      case 'drift': { const a = i * 2.4; x = Math.cos(a) * (3 + k * 9) + Math.sin(t * .6 + i) * 2; y = cy - 6 + ((i * 3.7) % 13) + t * .7 + Math.sin(t * 1.2 + i) * 1.2; z = 24 + (i * 5) % 16; break; }
      case 'overtake': { const a = k * TAU + t * .5, R = 7 + 3 * smooth(1, 3, t); const zz = -16 + t * 27; x = Math.cos(a) * R; y = 2 + 5 * smooth(.8, 2.5, t) + Math.sin(a) * R * 1.25; z = Math.min(zz, 32 + Math.sin(t + i) * 4); return [x, y, z]; }
      case 'dive': { if (t < 1.1) { const a = i * 2.1; x = Math.cos(a) * 9; y = cy + Math.sin(a) * 8; z = 34 + 80 * Math.exp(-t * 3); return [x, y, z]; } const v = 13 + this.hard * .8, tl = Math.max(.15, e.z / v); const px = e.x + (this.x - e.x) / tl * dt, py = e.y + (this.y - e.y) / tl * dt; return [px, py, e.z - v * dt * (this.cres > 0 ? .4 : 1)]; }
      default: x = y = 0; z = 30;
    }
    return [x + Math.cos(k * TAU) * ent * 6, y + Math.sin(k * TAU) * ent * 6, z + ent * 85];
  }

  /* ---- the giants ---- */
  startBoss() {
    const id = this.W.gid; this.mode = 'boss'; this.mt = 0; this.boss = { id, t: 0, phase: 0, alive: [], sat: 0, rage: 0, nextAtk: 0, open: 0, speed: 1, beat: 0, col: 0, total: 3, k: 0 }; this.boss.pose = GIANT[id].pose(0, this.boss); this.emit('boss', { id });
  }
  bossHp() { const h = this.hard; return 5 + h * 3.4 + this.power() * (this.world === 6 ? 1.9 : 1.25); }
  power() { return this.pw.reduce((a, b) => a + b, 0) + Object.keys(this.fu).length * 2; }
  addNodes() { const b = this.boss, n = [4, 5, 6][b.phase], hp = Math.round(this.bossHp() * (1 + b.phase * .2)); for (let i = 0; i < n; i++) { const e = this.spawn('knot', 'node', i, n); e.node = i + 1; e.hp = e.hpMax = hp; b.alive.push(e); } b.open = 0; this.emit('nodes'); }
  nodeDown(e) {
    const b = this.boss; if (!b) return; b.alive = b.alive.filter(x => x !== e);
    if (e.type === 'core') { b.phase++; b.col = b.phase / 3; b.open = 0; this.emit('phase', { p: b.phase, x: e.x, y: e.y, z: e.z }); this.bolts.forEach(q => this.popBolt(q)); this.foes.forEach(f => { if (!f.node && !f.dead) this.kill(f); }); if (b.phase >= 3) { this.mode = 'freed'; this.mt = 0; b.free = 1; b.ft = 0; this.freed = Math.max(this.freed, this.world + 1); this.hp = Math.min(this.maxHp, this.hp + 2); this.score += 10000 * (this.world + 1); this.emit('freed', { id: b.id, w: this.world, x: e.x, y: e.y, z: e.z }); } else b.wait = 1.6; return; }
    b.col = (b.phase + .7 * (1 - b.alive.length / [4, 5, 6][b.phase])) / 3;
    if (!b.alive.length) { const c = this.spawn('core', 'node', 0, 1); c.node = 99; c.hp = c.hpMax = Math.round(this.bossHp() * (2.6 + b.phase * .5)); c.s = 2.3; b.alive.push(c); b.open = 1; this.emit('open', { x: this.x, y: this.y }); }
  }
  attack(b) {
    const w = this.world, T = this.boltT(), p = b.phase, src = b.alive.length ? pick(b.alive) : { x: b.pose.pos[0], y: b.pose.pos[1], z: b.pose.pos[2] }, S = [src.x, src.y, src.z], X = this.x, Y = this.y;
    const aimed = (n, sp) => { for (let i = 0; i < n; i++) this.bolt(...S, X + (i - (n - 1) / 2) * sp, Y + (i % 2) * .6, T + i * .05); };
    const ring = (n, R) => { const g = Math.random() * TAU; for (let i = 0; i < n; i++) { const a = g + i / n * TAU * .78; this.bolt(...S, X + Math.cos(a) * R, Y + Math.sin(a) * R, T); } this.bolt(...S, X, Y, T + .25); };
    const rain = (n) => { for (let i = 0; i < n; i++) this.after(i * this.beatS() * .5, () => this.boss && this.bolt(...S, this.x + (Math.random() - .5) * 2.4, this.y + (Math.random() - .5) * 2.4, T)); };
    const comb = () => { const k0 = this.bolts.length, v = Math.random() < .5, g = Math.floor(Math.random() * 4); for (let i = 0; i < 5; i++) if (i !== g) for (let j = 0; j < 2; j++) this.bolt(...S, v ? -XM + i * XM / 2 : (j - .5) * 4, v ? this.y + (j - .5) * 3 : Y0 + i * (Y1 - Y0) / 4, T + .3); for (let i = k0; i < this.bolts.length; i++) { const q = this.bolts[i]; q.fix = 1; } };
    const darts = (n) => { for (let i = 0; i < n; i++) this.spawn('dart', 'dive', i, n, { delay: i * .35, dur: 99 }); };
    const kit = [[() => aimed(3, 1.7), () => rain(4), () => ring(6, 2.4)], [() => rain(6), () => aimed(5, 1.5), () => { this.bar(0); this.bar(1); }], [() => ring(7, 2.5), () => darts(4), () => aimed(5, 1.5)], [() => { this.bar(1); this.after(this.beatS() * 2, () => this.bar(0)); }, () => ring(8, 2.4), () => rain(8)], [() => comb(), () => { for (let i = 0; i < 3; i++) this.after(i * this.beatS() * 2, () => this.bar(i)); }, () => aimed(6, 1.4)], [() => ring(9, 2.3), () => comb(), () => darts(7), () => { this.bar(2); this.bar(2); }], [() => comb(), () => ring(9, 2.4), () => { for (let i = 0; i < 4; i++) this.after(i * this.beatS() * 2, () => this.bar(i)); }, () => darts(8), () => rain(10)]][w];
    kit[b.k++ % (p === 0 ? 2 : kit.length)](); this.emit('attack', { x: S[0], y: S[1], z: S[2] });
  }

  /* ---- gates ---- */
  openGate() {
    const opts = [], fuse = FUSIONS.filter(f => !this.fu[f.id] && this.pw[f.a] >= 2 && this.pw[f.b] >= 2); fuse.slice(0, 1).forEach(f => opts.push({ fusion: f, name: f.name, txt: f.txt, c: f.c, gold: 1 }));
    // lean towards partners of what you already hold, so fusions arrive
    const pool = POWERS.map((p, i) => ({ i, w: this.pw[i] >= 3 ? 0 : (this.pw[i] ? 2.2 : 1) + (this.pw[p.pair] ? 2 : 0) + (this.pw[p.pair] >= 2 && this.pw[i] < 2 ? 2 : 0) })).filter(p => p.w > 0);
    const heal = this.hp <= 2; while (opts.length < (heal ? 2 : 3) && pool.length) { let r = Math.random() * pool.reduce((a, p) => a + p.w, 0), k = 0; while (k < pool.length - 1 && (r -= pool[k].w) > 0) k++; const p = pool.splice(k, 1)[0], P = POWERS[p.i]; opts.push({ i: p.i, rank: this.pw[p.i] + 1, name: P.name, txt: P.txt[this.pw[p.i]], c: P.c, close: this.pw[P.pair] >= 2 && this.pw[p.i] === 1 }); }
    if (heal || opts.length < 3) opts.push({ heal: 1, name: 'Breath', txt: 'Two hearts back', c: '#ff4d6a' });
    opts.sort(() => Math.random() - .5); this.mode = 'gate'; this.mt = 0; const n = opts.length; opts.forEach((o, i) => { o.x = (i - (n - 1) / 2) * 2.55; o.y = -.6 + (i === 1 ? .5 : 0); }); this.gate = { opts, z: 120, sel: 1 }; this.locks.forEach(e => { e.lock = 0; }); this.locks.length = 0; this.emit('gate', { opts });
  }
  take(o) { if (o.fusion) this.fu[o.fusion.id] = 1; else if (o.heal) this.hp = Math.min(this.maxHp, this.hp + 2); else this.pw[o.i] = o.rank; this.emit('take', { o, x: this.x, y: this.y }); }

  /* ---- one step ---- */
  step(dt, beat, bpm) {
    const pb = this.beat; this.beat = beat; this.bpm = bpm; this.t += dt; this.mt += dt; const slow = this.cres > 0 ? .4 : 1, ed = dt * slow; this.inv = Math.max(0, this.inv - dt);
    const newBeat = Math.floor(beat) !== Math.floor(pb), half = Math.floor(beat * 2) !== Math.floor(pb * 2);
    // the diver
    const ox = this.x, oy = this.y; this.x = damp(this.x, this.tx, 17, dt); this.y = damp(this.y, this.ty, 17, dt); this.vx = damp(this.vx, (this.x - ox) / Math.max(dt, 1e-4), 14, dt); this.vy = damp(this.vy, (this.y - oy) / Math.max(dt, 1e-4), 14, dt);
    this.cam[0] = damp(this.cam[0], this.x * .42, 7, dt); this.cam[1] = damp(this.cam[1], (this.y + 2) * .34 - .2, 7, dt);
    const bt = this.dist * .006; this.bend[0] = Math.sin(bt) * .0011; this.bend[1] = Math.sin(bt * .73 + 2) * .0009;
    this.dist += this.speed * this.flow * dt; if (this.held) this.heldT += dt;
    for (const l of this.later) l.t -= dt; const due = this.later.filter(l => l.t <= 0); if (due.length) { this.later = this.later.filter(l => l.t > 0); due.forEach(l => l.f()); }
    if (this.mode === 'dead') { this.move(ed * .3); return; }
    this.lockStep(dt); this.move(ed); this.flight(dt); this.boltStep(ed); this.powers(dt, newBeat, half);
    if (this.cres > 0) { this.cres -= dt; if (half) { const T = this.targets(); if (T.length) for (let i = 0; i < 9; i++) { const e = T[Math.floor(Math.random() * T.length)]; this.shoot(e, .3 + i * .03, { dmg: 1 + Math.floor(this.hard / 3), n: 9, i, on: 1, from: [this.x + (Math.random() - .5) * 7, this.y + (Math.random() - .5) * 7, -4] }); } this.emit('notes', { delays: [.3, .36, .42, .48], on: 1 }); } if (this.cres <= 0) this.emit('cresend'); }
    if (this.mode === 'boss' || this.mode === 'freed') this.bossStep(ed, newBeat);
    this.flowStep(dt, newBeat);
    this.foes = this.foes.filter(e => !e.dead || e.inb > 0 && false); this.bolts = this.bolts.filter(b => !b.dead); this.bars = this.bars.filter(b => !b.dead); this.notes = this.notes.filter(b => !b.dead); if (this.locks.length) this.locks = this.locks.filter(e => !e.dead);
  }
  lockStep(dt) {
    if (!this.held || this.mode === 'gate') return; this.lockCD -= dt; const a = this.aim(); if (this.lockCD > 0 || this.locks.length >= this.maxLock()) return;
    let b = null, bd = .165; for (const e of this.targets()) { if (this.room(e) <= 0) continue; if (e.lockT && this.t - e.lockT < .14) continue; const p = this.proj(e.x, e.y, e.z), d = Math.hypot((p[0] - a[0]) * this.asp, p[1] - a[1]) - (e.bolt ? -1.6 : (e.s || 1) * .35) / p[2]; if (d < bd) { bd = d; b = e; } }
    if (b) { b.lock++; b.lockT = this.t; this.locks.push(b); this.lockCD = .05; this.emit('lock', { n: this.locks.length, full: this.locks.length >= this.maxLock() }); }
  }
  move(dt) {
    for (const e of this.foes) {
      e.t += dt; e.flash = Math.max(0, e.flash - dt * 6); if (e.node) continue; if (e.t < 0) { e.z = 200; continue; }
      e.px = e.x; e.py = e.y; e.pz = e.z; let p;
      if (e.t > e.dur) { const u = e.t - e.dur, l = Math.hypot(e.x, e.y - 3) || 1; p = [e.x + e.x / l * u * 22 * dt, e.y + (e.y - 3) / l * u * 22 * dt, e.z - (8 + u * 30) * dt]; if (e.z < -9) { e.dead = true; e.gone = true; e.lock = 0; continue; } } else p = this.path(e, e.t, dt);
      if (e.t - dt < 0) { e.px = p[0]; e.py = p[1]; e.pz = p[2] + .1; } e.x = p[0]; e.y = p[1]; e.z = p[2]; const k = Math.max(dt, 1e-4); e.vx = damp(e.vx, (e.x - e.px) / k, 8, dt); e.vy = damp(e.vy, (e.y - e.py) / k, 8, dt); e.vz = damp(e.vz, (e.z - e.pz) / k, 8, dt);
      if (e.type === 'dart' && e.z < 1.2) { if (Math.hypot(e.x - this.x, e.y - this.y) < 1.1) this.hurt(); e.dead = true; e.gone = true; this.emit('pop', e); }
    }
  }
  flight(dt) { for (const s of this.shots) { s.t += dt; if (!s.e.dead) { s.ex = s.e.x; s.ey = s.e.y; s.ez = s.e.z; } if (s.t >= s.T) { s.done = true; s.e.inb = Math.max(0, s.e.inb - 1); if (s.e.dead) { this.emit('spark', { x: s.ex, y: s.ey, z: s.ez, c: s.c }); } else { const e = s.e; this.hit(e, s.dmg, s); if (s.on) this.area(e.x, e.y, e.z, 3.2, 0); if (this.pw[1] && s.gen < (this.fu.storm ? 2 : 1) && this.shots.length < 90) { const T = this.targets().filter(q => q !== e && q.hp - q.inb > 0); T.sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y, a.z - e.z) - Math.hypot(b.x - e.x, b.y - e.y, b.z - e.z)); const m = s.gen ? 1 : this.pw[1]; for (let i = 0; i < m && i < T.length; i++) this.shoot(T[i], .16 + i * .05, { from: [s.ex, s.ey, s.ez], gen: s.gen + 1, c: s.c, i, n: s.n }); } } } } this.shots = this.shots.filter(s => !s.done);
    for (const c of this.comets) { c.t += dt; if (c.t >= c.T) { c.done = true; const nova = this.fu.nova; this.emit('comet', { x: c.x, y: c.y, z: c.z, nova }); this.area(c.x, c.y, c.z, nova ? 45 : 9, [0, 3, 5, 7][this.pw[5]] + Math.floor(this.hard / 2)); } } this.comets = this.comets.filter(c => !c.done); }
  boltStep(dt) {
    const q = 1 - Math.exp(-dt * 5), px = this.lx === undefined ? this.x : this.lx, py = this.ly === undefined ? this.y : this.ly; this.lx = this.x; this.ly = this.y; if (dt > 0) { this.mvx = lerp(this.mvx || 0, (this.x - px) / dt, q); this.mvy = lerp(this.mvy || 0, (this.y - py) / dt, q); }
    for (const b of this.bolts) { b.t += dt; if (!b.fix && b.T - b.t > (this.gentle ? 1 : .72 - this.hard * .015)) { const k = 1 - Math.exp(-dt * (1.6 + this.hard * .5)); b.tx += (clamp(this.x + b.ox + (this.mvx || 0) * b.lead, -XM - .6, XM + .6) - b.tx) * k; b.ty += (clamp(this.y + b.oy + (this.mvy || 0) * b.lead, Y0 - .6, Y1 + .6) - b.ty) * k; } const u = b.t / b.T; b.x = lerp(b.sx, b.tx, Math.min(1.2, u)); b.y = lerp(b.sy, b.ty, Math.min(1.2, u)); b.z = b.sz * (1 - u); if (!b.past && b.t >= b.T) { b.past = 1; if (Math.hypot(b.tx - this.x, b.ty - this.y) < .9) { if (this.haloT.some(h => h <= 0) && this.inv <= 0) { const k = this.haloT.findIndex(h => h <= 0); this.haloT[k] = [0, 9, 7.5, 6][this.pw[6]]; this.emit('block', { x: b.x, y: b.y, k }); this.popBolt(b); } else { this.hurt(); b.dead = true; } } else if (Math.hypot(b.tx - this.x, b.ty - this.y) < 1.5) { this.meter = Math.min(100, this.meter + 1); this.emit('near', { x: b.x, y: b.y }); } } if (b.z < -8) b.dead = true; }
    for (const r of this.bars) { r.z -= r.v * dt; if (!r.past && r.z <= 0) { r.past = 1; const c = Math.cos(r.a), s = Math.sin(r.a), d = Math.abs(-(this.x - r.x) * s + (this.y - r.y) * c); if (d < r.hw + .42) this.hurt(); else this.emit('near', { x: this.x, y: this.y, bar: 1 }); } if (r.z < -9) r.dead = true; }
    for (const n of this.notes) { n.z -= 24 * dt; if (n.z < 1.2 && Math.hypot(n.x - this.x, n.y - this.y) < 1.35) { n.dead = true; this.meter = Math.min(100, this.meter + 1.1); this.score += 50; this.emit('note', { x: n.x, y: n.y, i: n.i }); } else if (n.z < -8) n.dead = true; }
  }
  powers(dt, nb, half) {
    const live = this.mode === 'wave' || this.mode === 'boss'; const H = this.pw[6] ? this.pw[6] + 1 : 0; while (this.haloT.length < H) this.haloT.push(0); for (let i = 0; i < H; i++) this.haloT[i] = Math.max(0, this.haloT[i] - dt);
    if (!live) { this.lanceT = []; return; }
    if (nb && this.pw[3] && Math.floor(this.beat) % 2 === 0) this.spray(this.pw[3], 'twin');
    if (this.pw[7] || this.fu.prism) { // the lance burns while you hold; the prism burns always
      const want = (this.held ? this.pw[7] : 0) + (this.fu.prism ? 4 : 0); this.lanceT = this.lanceT.filter(e => !e.dead && e.z > 3).slice(0, want);
      if (want && half) { const a = this.aim(), T = this.targets().filter(e => !this.lanceT.includes(e)).map(e => { const p = this.proj(e.x, e.y, e.z); return [Math.hypot((p[0] - a[0]) * this.asp, p[1] - a[1]), e]; }).filter(q => q[0] < (this.fu.prism ? 9 : .3)).sort((p, q) => p[0] - q[0]); while (this.lanceT.length < want && T.length) this.lanceT.push(T.shift()[1]); this.lanceT.forEach(e => this.hit(e, this.pw[7] > 2 && half ? 2 : 1, null)); if (this.lanceT.length) this.emit('burn', { n: this.lanceT.length }); }
      if (!want) this.lanceT = [];
    }
  }
  bossStep(dt, nb) {
    const b = this.boss, G = GIANT[b.id]; if (!b) return; b.beat = this.beat; b.t += dt * (b.free ? 1 : 1 + b.phase * .12); b.pose = G.pose(b.t, b);
    if (b.free) { b.ft += dt; return; }
    for (const e of b.alive) { const p = e.type === 'core' ? giantCore(b.id, b.pose) : G.node(b.pose, (e.node - 1) % G.nodes); e.px = e.x; e.x = p[0]; e.y = p[1]; e.z = Math.max(5, p[2]); }
    if (b.wait !== undefined) { b.wait -= dt; if (b.wait <= 0) { b.wait = undefined; this.addNodes(); } return; }
    if (!b.alive.length && this.mt > 3.4 && !b.begun) { b.begun = 1; this.addNodes(); }
    if (nb && b.begun && b.alive.length) { if (b.nextAtk-- <= 0) { b.nextAtk = [5, 4, 3][b.phase] - (this.hard > 4 ? 1 : 0) + (this.gentle ? 2 : 0); this.attack(b); } if (this.world === 6 && b.phase === 2 && Math.floor(this.beat) % 4 === 0) { this.spray(8, 'echo'); this.emit('friends'); } }
  }
  flowStep(dt, nb) {
    const live = this.foes.length;
    if (this.mode === 'intro' && this.mt > (this.world || this.loop ? 3.6 : 4.2)) { this.mode = 'wave'; this.mt = 0; this.wi = 0; this.wt = 0; this.emit('go'); this.noteRun(); }
    else if (this.mode === 'wave') {
      const S = WAVES[this.world][this.sec]; this.wt += dt; if (this.wi < S.length) { const early = this.wi > 0 && live <= 1 && this.wt > 1.2; if (this.wt >= S[this.wi][0] || early) { this.wave(S[this.wi++]); this.wt = 0; if (this.wi === 2) this.noteRun(); } } else if (!live && !this.bars.length && this.wt > 2.5 && !this.later.length) { this.openGate(); }
      if (nb) this.foeFire();
    }
    else if (this.mode === 'gate') { const g = this.gate, sp = g.z > 62 ? 62 : 15; g.z -= sp * dt * (this.held ? 1 : .22); let bd = 9; g.opts.forEach((o, i) => { const d = Math.abs(o.x - this.x); if (d < bd) { bd = d; g.sel = i; } }); if (g.z <= 0) { this.take(g.opts[g.sel]); this.gate = null; this.sec++; this.mt = 0; if (this.sec >= 3) this.startBoss(); else { this.mode = 'wave'; this.wi = 0; this.wt = -.4; this.noteRun(); } } }
    else if (this.mode === 'freed' && this.mt > 8.5) { if (this.world < 6) this.enter(this.world + 1); else { this.mode = 'end'; this.mt = 0; this.emit('end'); } }
  }
  foeFire() { const B = Math.floor(this.beat), cap = 5 + this.hard * 4; let n = this.bolts.length; for (const e of this.foes) { const F = FOES[e.type]; if (!F.fire || e.node || e.t < 1.4 || e.t > e.dur || n >= cap || e.z < 14) continue; if ((B + e.fb * 3 + e.i) % Math.max(4, F.fire - Math.floor(this.hard * .8)) !== 0) continue; const T = this.boltT(), k = F.spread || 1; for (let j = 0; j < k; j++) { this.bolt(e.x, e.y, e.z, this.x + (j - (k - 1) / 2) * 1.7, this.y + (Math.random() - .5) * (k > 1 ? 1 : 1.6), T); n++; } this.emit('fire', { x: e.x, y: e.y, z: e.z }); } }
  save() { return { world: this.world, pw: this.pw, fu: this.fu, score: this.score, freed: this.freed, loop: this.loop, meter: this.meter }; }
}
if (typeof module !== 'undefined') Object.assign(module.exports, { Sim });
