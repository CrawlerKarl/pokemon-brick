'use strict';
// Every shape in the game, built from curves. Local axes: x right, y up/back, +z forward (the nose).
// Vertex data: position, normal, [paint A->B, glow, animation weight, pattern coordinate].
class MB {
  constructor() { this.v = []; this.i = []; }
  get n() { return this.v.length / 7; }
  vert(x, y, z, paint = 0, em = 0, w = 0, u = 0) { this.v.push(x, y, z, paint, em, w, u); return this.n - 1; }
  tri(a, b, c) { this.i.push(a, b, c); }
  // grid of points f(u,v) -> [x,y,z,paint,em,w,u]; wrapU closes the ring
  grid(nu, nv, f, wrapU = false) {
    const base = this.n, cu = wrapU ? nu : nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i < cu; i++) { const p = f(i / nu, j / nv); this.vert(p[0], p[1], p[2], p[3], p[4], p[5], p[6] === undefined ? i / nu : p[6]); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * cu + i, b = base + j * cu + (i + 1) % cu, c = a + cu, d = b + cu; this.tri(a, c, b); this.tri(b, c, d); }
    return this;
  }
  // body of elliptical rings along z. prof(t) -> {z,rx,ry,y,x,paint,em,w}
  loft(ns, nr, prof, tint) {
    return this.grid(nr, ns, (u, v) => { const p = prof(v), a = u * TAU, c = Math.cos(a), s = Math.sin(a); const q = tint ? tint(u, v, c, s) : [p.paint || 0, p.em || 0]; return [(p.x || 0) + c * p.rx, (p.y || 0) + s * p.ry, p.z, q[0], q[1], p.w || 0, u]; }, true);
  }
  box(x, y, z, sx, sy, sz, paint = 0, em = 0, w = 0) {
    const f = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    for (const n of f) { const a = n[0] ? [0, 1, 0] : [1, 0, 0], b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], k = this.n;
      for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.vert(x + (n[0] + a[0] * p + b[0] * q) * sx / 2, y + (n[1] + a[1] * p + b[1] * q) * sy / 2, z + (n[2] + a[2] * p + b[2] * q) * sz / 2, paint, em, w, (p + 1) / 2);
      this.tri(k, k + 1, k + 2); this.tri(k, k + 2, k + 3); }
    return this;
  }
  torus(R, r, nr, ns, paint = 0, em = 0, zs = 1, a0 = 0, a1 = TAU) {
    return this.grid(ns, nr, (u, v) => { const a = u * TAU, b = lerp(a0, a1, v), q = R + Math.cos(a) * r; return [Math.cos(b) * q, Math.sin(b) * q, Math.sin(a) * r * zs, paint, em, 0, v * 8]; }, true);
  }
  // blob: displaced sphere. f(x,y,z)-> [radius, paint, em]
  blob(nu, nv, f, cx = 0, cy = 0, cz = 0) {
    return this.grid(nu, nv, (u, v) => { const a = u * TAU, b = v * Math.PI, x = Math.cos(a) * Math.sin(b), y = Math.sin(a) * Math.sin(b), z = -Math.cos(b), r = f(x, y, z); return [cx + x * r[0], cy + y * r[0], cz + z * r[0], r[1] || 0, r[2] || 0, r[3] || 0, u]; }, true);
  }
  // prism along z with n sides, radii at both ends
  cone(n, r0, r1, z0, z1, paint = 0, em = 0, cx = 0, cy = 0, cap = true) {
    this.grid(n, 1, (u, v) => { const a = u * TAU, r = lerp(r0, r1, v); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, lerp(z0, z1, v), paint, em, 0, u]; }, true);
    if (cap) for (const [r, z] of [[r0, z0], [r1, z1]]) if (r > .001) { const c = this.vert(cx, cy, z, paint, em), k = this.n; for (let i = 0; i < n; i++) this.vert(cx + Math.cos(i / n * TAU) * r, cy + Math.sin(i / n * TAU) * r, z, paint, em); for (let i = 0; i < n; i++) this.tri(c, k + i, k + (i + 1) % n); }
    return this;
  }
  xf(from, fn) { for (let k = from; k < this.n; k++) { const o = k * 7, p = fn(this.v[o], this.v[o + 1], this.v[o + 2]); this.v[o] = p[0]; this.v[o + 1] = p[1]; this.v[o + 2] = p[2]; } return this; }
  done(flat = false) {
    let v = this.v, idx = this.i;
    if (flat) { const nv = [], ni = []; for (const k of idx) { ni.push(nv.length / 7); for (let j = 0; j < 7; j++) nv.push(v[k * 7 + j]); } v = nv; idx = ni; }
    const n = v.length / 7, N = new Float32Array(n * 3);
    for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = [idx[t] * 7, idx[t + 1] * 7, idx[t + 2] * 7], ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2], wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; for (const k of [a, b, c]) { const o = k / 7 * 3; N[o] += x; N[o + 1] += y; N[o + 2] += z; } }
    const out = new Float32Array(n * 10);
    for (let k = 0; k < n; k++) { const a = k * 7, o = k * 10, l = Math.hypot(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]) || 1; out.set([v[a], v[a + 1], v[a + 2], N[k * 3] / l, N[k * 3 + 1] / l, N[k * 3 + 2] / l, v[a + 3], v[a + 4], v[a + 5], v[a + 6]], o); }
    return { v: out, i: n > 65000 ? new Uint32Array(idx) : new Uint16Array(idx) };
  }
}
const prof = (pts) => (t) => { // smooth interpolation of a table of [t, ...values]
  let k = 0; while (k < pts.length - 2 && t > pts[k + 1][0]) k++; const a = pts[k], b = pts[k + 1], p0 = pts[Math.max(0, k - 1)], p3 = pts[Math.min(pts.length - 1, k + 2)], s = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), out = [];
  for (let j = 1; j < a.length; j++) { const m1 = (b[j] - p0[j]) / Math.max(1e-4, b[0] - p0[0]) * (b[0] - a[0]), m2 = (p3[j] - a[j]) / Math.max(1e-4, p3[0] - a[0]) * (b[0] - a[0]), s2 = s * s, s3 = s2 * s; out.push((2 * s3 - 3 * s2 + 1) * a[j] + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * b[j] + (s3 - s2) * m2); }
  return out;
};
const nz = (x, y, z, s = 1) => Math.sin(x * 2.1 * s + 1.3) * Math.cos(y * 1.9 * s + .7) * .5 + Math.sin(y * 4.3 * s + z * 3.1 * s) * .28 + Math.sin(z * 5.7 * s + x * 3.7 * s + 2.) * .22;

function buildMeshes(R) {
  const add = (name, mb, opt, flat) => R.addMesh(name, mb.done(flat), opt);
  let m;
  /* ---------- the diver ---------- */
  m = new MB(); // body, head forward (+z), arms swept back
  const bp = prof([[0, -1.55, .03, .03, .02], [.12, -1.45, .06, .10, .03], [.3, -.95, .10, .09, 0], [.45, -.45, .15, .12, -.01], [.55, -.2, .20, .14, 0], [.66, .15, .17, .13, 0], [.78, .55, .25, .16, .02], [.86, .72, .12, .11, .03], [.89, .78, .08, .08, .04], [1, .86, .07, .08, .05]]);
  m.loft(26, 12, t => { const p = bp(t); return { z: p[0], rx: Math.max(.01, p[1]), ry: Math.max(.01, p[2]), y: p[3], paint: 0 }; }, (u, v, c, s) => [v > .48 && v < .56 ? 1 : 0, s > .93 && v > .3 && v < .86 ? 1.4 : 0]);
  m.blob(14, 10, (x, y, z) => [.17 + (z > 0 ? .02 : 0) + (y > .2 && z < .3 ? .05 : 0), y > -.1 || z < -.2 ? 1 : 0, 0], 0, .07, .98); // head and hood
  for (const s of [-1, 1]) m.grid(6, 9, (u, v) => { const a = u * TAU, r = lerp(.075, .035, v); return [s * (.2 + v * 1.0) + Math.cos(a) * r * .5, .02 + Math.sin(a) * r + v * .05, .58 - v * .62 + Math.cos(a) * r, v > .8 ? 1 : 0, v > .86 ? 1 : 0, 0]; }, true);
  add('diver', m, { cap: 6, rimK: 1.5 });
  m = new MB(); // wing cloth, one mesh for both sides; flaps
  for (const s of [-1, 1]) m.grid(12, 14, (u, v) => { // u: root->tip, v: front->back
    const tipZ = -.04 - .1 * u, front = lerp(.62, tipZ, u), scal = Math.abs(Math.sin(u * Math.PI * 2.5)) * .16, back = lerp(-1.35, -.95, u) - scal * (1 - u * .4) - Math.sin(u * 2.6) * .22, z = lerp(front, back, v), x = lerp(.10, 1.34 - .55 * v * v, u);
    return [s * x, .05 * u + Math.sin(u * 3 + v * 3) * .045 + v * u * .12, z, clamp(v * 1.15 - .12, 0, 1), (v > .93 ? 1.3 : 0) + (Math.abs(((u * 4) % 1) - .5) < .06 && v > .15 ? .55 : 0), u, u]; });
  add('wing', m, { cap: 12, anim: 1, rimK: 1.5 });
  m = new MB(); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) m.grid(3, 10, (u, v) => { const L = 1.5 - k * .16, a = .15 + k * .32, w = Math.sin(v * Math.PI * .93 + .15) * .13, x = .12 + Math.cos(a) * v * L, z = .35 - k * .16 - Math.sin(a) * v * L * .8 + (u - .5) * w * 2.2; return [s * x, .1 + v * .28 - k * .02, z, v, u > .3 && u < .7 ? 1.2 : .3, v * 1.1, u]; });
  add('lightwing', m, { cap: 6, anim: 1, rimK: 1 });
  /* ---------- the hushlings ---------- */
  m = new MB(); // bird
  const bb = prof([[0, -1.1, .02, .01], [.25, -.6, .10, .06], [.55, 0, .22, .18], [.8, .5, .15, .14], [.92, .72, .11, .10], [1, 1.05, .01, .01]]);
  m.loft(14, 8, t => { const p = bb(t); return { z: p[0], rx: Math.max(.01, p[1]), ry: Math.max(.01, p[2]) }; }, (u, v, c, s) => [v > .9 ? 1 : 0, s < -.5 && v > .3 && v < .75 ? 1 : 0]);
  for (const s of [-1, 1]) m.grid(8, 4, (u, v) => { const z = .38 - u * u * .75 + Math.sin(u * 3) * .25 - v * (.62 - u * .38); return [s * (.1 + u * 1.5), .06, z, v > .7 ? 1 : .15 * u, v > .8 ? .9 : 0, u, u]; });
  for (const s of [-1, 1]) m.grid(2, 3, (u, v) => [s * (.03 + v * .34 + u * .1), .02, -.75 - v * .8 + u * .15, v, v * .8, .1, u]);
  add('bird', m, { cap: 90, anim: 1, rimK: 2.4 });
  m = new MB(); // ray: broad manta with a whip tail
  for (const f of [1, -1]) m.grid(18, 10, (u, v) => { const x = (u - .5) * 2, ax = Math.abs(x), front = .85 - ax * .95 - ax * ax * .1 + (ax < .2 ? .05 : 0), back = -.75 + ax * .55, z = lerp(front, back, v), th = .26 * (1 - ax) * Math.sin(Math.PI * Math.min(1, v * .9 + .1)); return [x * 1.6, f * th, z, f < 0 ? 1 : (ax > .8 ? 1 : 0), f > 0 && Math.abs(ax - .45) < .07 && Math.abs(v - .45) < .16 ? 2 : 0, ax, ax]; });
  m.grid(5, 10, (u, v) => { const a = u * TAU, r = .06 * (1 - v) + .012; return [Math.cos(a) * r, Math.sin(a) * r + Math.sin(v * 3) * .1, -.7 - v * 1.9, 0, v > .85 ? 2 : 0, 0]; }, true);
  add('ray', m, { cap: 40, anim: 1, style: 7, rimK: 2.2 });
  m = new MB(); // beetle: armoured shell over a glowing heart
  m.blob(16, 10, (x, y, z) => { const p = Math.abs(((Math.atan2(y, x) / TAU * 6) % 1 + 1) % 1 - .5); return [z < .1 ? .95 - p * .12 : .72, z > .25 ? 1 : 0, z > .45 ? 1.8 : (p < .05 ? .9 : 0)]; });
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, b = m.n; m.cone(5, .13, .01, 0, 1.15, 1, .4); m.xf(b, (x, y, z) => { const r = .75 + z * .62, zz = -.1 + z * .85; return [Math.cos(a) * r - Math.sin(a) * x, Math.sin(a) * r + Math.cos(a) * x, zz + y]; }); }
  add('beetle', m, { cap: 40, rimK: 2 });
  m = new MB(); // dart
  m.cone(4, .02, .42, 1.3, -.2, 0, 0); m.cone(4, .42, .02, -.2, -.9, 1, 1.4);
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU, c = Math.cos(a), s = Math.sin(a), b = m.n; m.vert(c * .3, s * .3, .2); m.vert(c * 1.05, s * 1.05, -1); m.vert(c * .25, s * .25, -.6, 1, 1); m.tri(b, b + 1, b + 2); }
  add('dart', m, { cap: 60, rimK: 2.4 }, true);
  m = new MB(); // jelly
  m.grid(18, 9, (u, v) => { const a = u * TAU, b = v * 1.75, sc = 1 + (v > .8 ? Math.sin(a * 9) * .06 : 0), r = Math.sin(b) * sc; return [Math.cos(a) * r, Math.sin(a) * r, Math.cos(b) * .95, v, (v > .9 ? 1.4 : 0) + (Math.abs(((u * 9) % 1) - .5) < .07 ? .8 : 0), v, u]; }, true);
  m.blob(8, 6, () => [.3, 1, 2], 0, 0, .3);
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; m.grid(2, 12, (u, v) => { const r = .6 - v * .2; return [Math.cos(a + (u - .5) * .3 * (1 - v)) * r, Math.sin(a + (u - .5) * .3 * (1 - v)) * r + Math.sin(v * 7 + k) * .12, -.1 - v * 2.4, 1, .55, v * 1.2, u]; }); }
  add('jelly', m, { cap: 40, anim: 3, rimK: 2 });
  m = new MB(); // drone: a lit cube held by rings
  m.box(0, 0, 0, .85, .85, .85, 0, 0); m.box(0, 0, .3, .5, .5, .5, 1, 1.9); m.box(0, 0, -.42, .55, .55, .2, 1, 1);
  for (const s of [-1, 1]) { m.box(s * .85, 0, 0, .2, 1.2, .5, 0, 0); m.box(s * .97, 0, 0, .06, .9, .2, 1, 1.4); m.box(s * .6, 0, 0, .4, .14, .14, 0, 0); }
  add('drone', m, { cap: 60, rimK: 1.8 }, true);
  m = new MB(); // shard angel: six blades round an eye
  m.blob(10, 8, () => [.34, 1, 2]);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, b = m.n; m.cone(4, .16, .01, 0, 1.3, 0, .15); m.cone(4, .16, .01, 0, -.3, 1, .9); m.xf(b, (x, y, z) => { const r = .5 + z, t = x; return [Math.cos(a) * r - Math.sin(a) * t, Math.sin(a) * r + Math.cos(a) * t, y * .5 - z * .4]; }); }
  add('shard', m, { cap: 60, style: 5, rimK: 1.6 }, true);
  m = new MB(); // inkling: a splash of thorns
  m.blob(12, 9, (x, y, z) => [.5, 0, z > .7 ? 2.4 : 0]);
  for (let k = 0; k < 14; k++) { const y = 1 - (k + .5) / 14 * 2, r = Math.sqrt(1 - y * y), a = k * 2.4, d = [Math.cos(a) * r, Math.sin(a) * r, y], q = qLook(d), b = m.n, L = 1 + hash(k) * .55; m.cone(5, .15, .005, .35, L, 0, 0); m.xf(b, (x, yy, z) => qRot(q, [x, yy, z])); }
  add('inkling', m, { cap: 60, rimK: 3 }, true);
  m = new MB(); // knot: the thorn clamp that silences a giant
  m.blob(12, 9, (x, y, z) => [.62 + Math.max(0, Math.sin(x * 7) * Math.sin(y * 7) * Math.sin(z * 7)) * .4, 1, 1.8]);
  for (let k = 0; k < 9; k++) { const y = 1 - (k + .5) / 9 * 2, r = Math.sqrt(1 - y * y), a = k * 2.4, q = qLook([Math.cos(a) * r, Math.sin(a) * r, y]), b = m.n; m.cone(5, .24, .01, .4, 1.5 + hash(k + 7) * .6, 0, 0); m.xf(b, (x, yy, z) => qRot(q, [x + z * z * .16, yy, z])); }
  add('knot', m, { cap: 40, rimK: 2.6 }, true);
  m = new MB(); m.blob(10, 8, (x, y, z) => [.5 + Math.max(0, Math.sin(x * 9) * Math.sin(y * 9) * Math.sin(z * 9)) * .7, 0, 0]); add('bolt', m, { cap: 90, rimK: 5 }, true);
  /* ---------- gates, bars ---------- */
  m = new MB(); m.torus(1, .06, 48, 8, 0, 1.6); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, b = m.n; m.cone(4, .07, .01, 1.03, k % 3 ? 1.18 : 1.36, 1, 1.2); m.xf(b, (x, y, z) => [Math.cos(a) * z - Math.sin(a) * x, Math.sin(a) * z + Math.cos(a) * x, y]); } add('gate', m, { cap: 6, rimK: 1 });
  m = new MB(); m.grid(8, 24, (u, v) => { const a = u * TAU, r = .5 * (1 + .16 * Math.sin(v * 31) + .1 * Math.sin(v * 13 + 1)); return [(v - .5) * 2, Math.cos(a) * r, Math.sin(a) * r, 0, Math.abs(Math.sin(v * 24)) > .96 ? 1.5 : 0, 0, u]; }, true); add('bar', m, { cap: 16, rimK: 3 });
  /* ---------- world pieces ---------- */
  const roll = { cap: 130, roll: true, rimK: .55 };
  m = new MB(); // floating island: meadow on the side facing you, rock pouring down into the depth
  m.grid(22, 14, (u, v) => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a), e = 1 + nz(c * 1.4, s * 1.4, 0) * .3; if (v < .36) { const r = v / .36 * e; return [c * r, s * r, -.10 - .10 * (1 - r) + nz(c * r * 2, s * r * 2, 1) * .05, 0, 0, 0, u]; } const t = (v - .36) / .64, r = Math.pow(1 - t, .75) * e * (1 + nz(c * 2, s * 2, t * 3) * .22); return [c * r, s * r, -.05 + t * 1.9 * (1 + nz(c, s, 2) * .3), 1, 0, 0, u]; }, true);
  for (let k = 0; k < 9; k++) { const a = hash(k) * TAU, r = Math.sqrt(hash(k + 20)) * .72, s = .07 + hash(k + 40) * .09; m.blob(7, 5, () => [s, 0, 0], Math.cos(a) * r, Math.sin(a) * r, -.17 - s * .5); }
  add('island', m, { ...roll, style: 2 });
  m = new MB(); // tower, roof towards you
  m.box(0, 0, .5, 1, 1, 1, 0); m.box(.1, .05, -.02, .62, .6, .05, 1); m.box(-.2, .2, -.05, .14, .2, .1, 0); m.box(.25, -.2, -.05, .2, .14, .08, 0); m.cone(4, .012, .004, -.02, -.16, 1, 2.6, .1, .05);
  for (const [x, y] of [[-.49, -.49], [.49, -.49], [.49, .49], [-.49, .49]]) m.box(x, y, .5, .03, .03, 1.004, 1, .9);
  add('tower', m, { ...roll, style: 1 });
  m = new MB(); // vine or trunk running down
  m.grid(9, 36, (u, v) => { const a = u * TAU, r = .5 * (1 + .18 * Math.sin(v * 26 + a * 2) + .12 * Math.sin(a * 3 + v * 9)), x = Math.sin(v * TAU) * .8, y = Math.cos(v * TAU) * .8 - .8; return [x + Math.cos(a) * r, y + Math.sin(a) * r, v, Math.sin(a * 2 + v * 11) > .3 ? 1 : 0, 0, 0, u]; }, true); add('trunk', m, { ...roll, rimK: .8 });
  m = new MB(); m.grid(8, 14, (u, v) => { const x = (u - .5) * 2, w = Math.sin(Math.pow(v, .75) * Math.PI) * .46; return [x * w, v * 2 - .1, Math.abs(x) * w * -.35 + Math.sin(v * 2.6) * -.45, 1 - Math.abs(x), Math.abs(x) < .1 ? .5 : 0, v * .25, Math.abs(x) * .5 + v]; }); add('leaf', m, { ...roll, style: 3, anim: 2, rimK: .9 });
  m = new MB(); m.grid(16, 8, (u, v) => { const a = u * TAU, r = Math.sin(v * 1.7); return [Math.cos(a) * r, Math.sin(a) * r, -Math.cos(v * 1.7) * .5, v > .93 ? 1 : 0, v > .93 ? .9 : 0, 0, u]; }, true); for (let k = 0; k < 9; k++) { const a = k * 2.4, v = .25 + k * .13, r = Math.sin(v); m.blob(7, 5, () => [.1 + hash(k) * .07, 1, .25], Math.cos(a) * r, Math.sin(a) * r, -Math.cos(v) * .5); } m.cone(8, .2, .28, -.1, 1.5, 1, .1, 0, 0, false); add('mushroom', m, { ...roll, rimK: .9 });
  m = new MB(); // fluted column, broken
  m.grid(24, 6, (u, v) => { const a = u * TAU, r = .5 * (1 - .07 * Math.abs(Math.sin(a * 6))) * (1 - v * .1); return [Math.cos(a) * r, Math.sin(a) * r, v + (v === 0 ? nz(Math.cos(a) * 2, Math.sin(a) * 2, 0) * .05 : 0), 0, 0, 0, u]; }, true); m.cone(24, .5, .66, .06, .015, 1, 0); m.cone(24, .66, .66, .015, 0, 1, 0); m.cone(24, .6, .6, .95, 1, 1); add('column', m, { ...roll });
  m = new MB(); m.torus(1, .1, 30, 8, 0, 0, 1.6, .35, Math.PI * 1.55); for (let k = 0; k < 9; k++) { const a = .35 + k / 8 * (Math.PI * 1.2), b = m.n; m.box(0, 0, 0, .16, .3, .42, 1); m.xf(b, (x, y, z) => [Math.cos(a) * (1 + y) - Math.sin(a) * x, Math.sin(a) * (1 + y) + Math.cos(a) * x, z]); } add('ruin', m, { ...roll, cap: 30 });
  m = new MB(); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + hash(k), t = .25 + hash(k + 3) * .5, b = m.n; m.grid(6, 9, (u, v) => { const q = u * TAU, r = .1 * (1 - v * .75) + (v > .95 ? -.02 : 0); return [Math.cos(q) * r, Math.sin(q) * r, v, v, v > .8 ? 1.1 : 0, v, u]; }, true); m.xf(b, (x, y, z) => { const r = z * t + z * z * .3; return [x + Math.cos(a + z * .8) * r, y + Math.sin(a + z * .8) * r, -z * (1.1 - t * .5)]; }); } add('coral', m, { ...roll, anim: 2, rimK: .9 });
  m = new MB(); // gear
  const G = 18; m.grid(G * 4, 3, (u, v) => { const k = Math.floor(u * G * 4 + .01) % 4, R1 = k < 2 ? 1.12 : 1, r = v < .3 || v > .9 ? .72 : R1, z = v < .5 ? -.12 : .12; return [Math.cos(u * TAU) * (v === 0 || v === 1 ? .72 : R1), Math.sin(u * TAU) * (v === 0 || v === 1 ? .72 : R1), z, v < .1 || v > .9 ? 1 : 0, 0, 0, u * 3]; }, true); m.grid(36, 1, (u, v) => [Math.cos(u * TAU) * .72, Math.sin(u * TAU) * .72, v ? -.12 : .12, 1, 1.3, 0, u], true); add('gear', m, { ...roll, style: 4, cap: 40 }, true);
  m = new MB(); m.torus(1, .035, 40, 6, 1, .6); m.torus(.8, .05, 40, 6, 0, 0); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, b = m.n; m.box(.9, 0, 0, .24, .08, .12, 0); m.xf(b, (x, y, z) => [Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y, z]); } add('ring', m, { ...roll, cap: 40, style: 4 });
  m = new MB(); m.cone(12, .5, .5, 0, 1, 0); for (let k = 0; k < 6; k++) m.cone(12, .62, .62, k / 6 + .03, k / 6 + .07, 1, k % 2 ? 1.1 : 0); add('pipe', m, { ...roll, style: 4 });
  m = new MB(); m.cone(6, .5, .42, 0, 1.6, 0); m.cone(6, .5, .02, 0, -.7, 1, .12); for (let k = 0; k < 4; k++) { const a = k * 1.7 + .3, b = m.n, s = .35 + hash(k) * .3; m.cone(6, .5 * s, .4 * s, 0, 1.4 * s, 0); m.cone(6, .5 * s, .01, 0, -.8 * s, 1, .2); m.xf(b, (x, y, z) => [x + Math.cos(a) * (.55 - z * .35), y + Math.sin(a) * (.55 - z * .35), z + .5]); } add('crystal', m, { ...roll, style: 5, rimK: .8 }, true);
  m = new MB(); m.grid(4, 26, (u, v) => { const a = u * TAU + v * 1.6, r = .5 * (1 + .1 * Math.sin(v * 40)); return [Math.cos(a) * r, Math.sin(a) * r, v, 0, 0, 0, u]; }, true); add('monolith', m, { ...roll, style: 6, rimK: .5 });
  m = new MB(); m.torus(1, .012, 64, 5, 0, 1.4); add('hoop', m, { ...roll, cap: 40, rimK: 1 });
  m = new MB(); m.box(0, 0, 0, 2, .05, .05, 0, 0); for (let k = -4; k <= 4; k++) m.box(k * .22, -.07, 0, .03, .08, .03, 1, 2.2); add('cable', m, { ...roll, cap: 40 });
  m = new MB(); m.torus(.62, .012, 26, 4, 1, .0); m.blob(12, 12, (x, y, z) => [.6 + .05 * Math.abs(Math.sin(Math.atan2(y, x) * 5)), Math.sin(Math.atan2(y, x) * 5) > 0 ? 1 : 0, z > .8 ? .8 : 0], 0, 0, -.7); m.box(0, 0, .25, .22, .22, .16, 1); for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.box(x * .1, y * .1, -.02, .012, .012, .5, 1); add('balloon', m, { ...roll, cap: 24 });
  buildGiants(R, add);
}

/* ---------- the seven giants ---------- */
function buildGiants(R, add) {
  let m; const o = { cap: 8, rimK: 1.5 };
  // Whale of morning. Length ~2 along z, swims with anim 2
  const wp = prof([[0, -1.25, .02, .015, .06], [.08, -1.1, .05, .06, .05], [.25, -.75, .11, .13, .02], [.45, -.25, .25, .25, -.02], [.65, .25, .35, .31, -.04], [.82, .66, .33, .27, -.03], [.94, .95, .22, .17, -.02], [1, 1.06, .02, .02, -.02]]);
  m = new MB(); m.loft(44, 26, t => { const p = wp(t); return { z: p[0], rx: Math.max(.004, p[1]), ry: Math.max(.004, p[2]), y: p[3], w: Math.pow(1 - t, 1.5) }; }, (u, v, c, s) => { const g = s < -.35 && v > .45; const pl = g && Math.abs(((c * 7) % 1 + 1) % 1 - .5) < .1 ? 1 : 0; const star = hash(Math.floor(u * 26) * 13 + Math.floor(v * 44) * 7) > .93 && s > -.1 ? 1.5 : 0; const eye = v > .83 && v < .87 && Math.abs(c) > .93 && s < .1 && s > -.3 ? 3 : 0; return [g ? 1 : 0, pl * .6 + star + eye]; });
  for (const s of [-1, 1]) { m.grid(12, 5, (u, v) => { const z = .42 - u * .62 + Math.sin(u * 2.6) * .16 - v * (.3 - u * .2) * (1 + .1 * Math.sin(u * 20)); return [s * (.28 + u * .98), -.12 - u * .1, z, v > .75 ? 1 : 0, v > .8 ? .9 : 0, .12 + u * .25, u]; }); m.grid(8, 4, (u, v) => { const z = -1.08 - u * .26 - v * (.24 - u * .16) + (u < .2 ? 0 : 0); return [s * u * .55, .06, z, v > .7 ? 1 : 0, v > .7 ? 1 : 0, 1, u]; }); }
  m.grid(6, 3, (u, v) => { const z = -.28 - u * .2 - v * .2 * (1 - u); return [0, .2 + u * .18, z, v, v > .8 ? 1 : 0, .3, u]; });
  add('whale', m, { ...o, anim: 2, style: 7 });
  // Train: engine + coaches
  m = new MB(); m.cone(16, .5, .5, -1.1, .7, 0); m.cone(16, .5, .3, .7, 1.05, 1, 0); m.cone(16, .22, .22, 1.05, 1.12, 1, 3); m.box(0, .42, -.6, .95, .5, .9, 0); m.box(0, .5, -.6, .98, .2, .6, 1, 1.6); m.cone(10, .13, .2, 0, .01, 0, 0, 0, 0); for (const z of [-.7, -.2, .3]) m.cone(18, .53, .53, z, z + .05, 1, .5); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const b = m.n; m.cone(14, .24, .24, -.05, .05, 1, .3); m.xf(b, (x, y, z) => [s * .5 + z, y - .42, x - .8 + k * .5]); } for (let k = 0; k < 5; k++) { const b = m.n; m.box(0, 0, 0, .04, .04, .75, 1, .2); m.xf(b, (x, y, z) => [x + (k - 2) * .17 * (.6 + (z + .37)), y - .5 - (z + .37) * .1, z + 1.15]); } add('engine', m, { ...o, cap: 3 }, true);
  m = new MB(); m.box(0, 0, 0, .95, .92, 1.75, 0); m.box(0, .5, 0, .7, .14, 1.7, 1); m.box(0, .08, 0, .98, .3, 1.5, 1, 1.5); for (let k = -3; k <= 3; k++) m.box(0, .08, k * .23, 1.0, .32, .05, 0); m.box(0, 0, -.98, .3, .3, .3, 0); for (const s of [-1, 1]) for (const z of [-.55, .55]) { const b = m.n; m.cone(12, .2, .2, -.05, .05, 1, .2); m.xf(b, (x, y, zz) => [s * .46 + zz, y - .48, x + z]); } add('coach', m, { ...o, cap: 14 }, true);
  // Mother moth
  m = new MB(); const mp = prof([[0, -1.1, .02, .02], [.15, -.9, .14, .14], [.4, -.3, .2, .19], [.6, .1, .17, .17], [.75, .35, .2, .2], [.9, .6, .13, .13], [1, .74, .02, .02]]); m.loft(28, 14, t => { const p = mp(t), b = t < .6 ? 1 + .1 * Math.sin(t * 60) : 1 + .06 * Math.sin(t * 90); return { z: p[0], rx: Math.max(.01, p[1] * b), ry: Math.max(.01, p[2] * b) }; }, (u, v) => [Math.sin(v * 60) > .3 ? 1 : 0, v > .9 ? .5 : 0]);
  for (const s of [-1, 1]) { m.blob(8, 6, () => [.06, 1, 2.5], s * .1, .03, .64); m.grid(4, 12, (u, v) => [s * (.05 + v * .42 + (u - .5) * .1 * Math.sin(v * 3)), .1 + v * .1, .68 + Math.sin(v * 1.6) * .5, 1, .6, 0, u]); } add('mothbody', m, { ...o, cap: 2 });
  m = new MB(); for (const s of [-1, 1]) { const eye = (x, y, cx, cy, r) => { const d = Math.hypot(x - cx, y - cy) / r; return d < .3 ? 2.2 : d < .55 ? 0 : d < .72 ? 1.6 : d < 1 ? .2 : 0; };
    m.grid(22, 14, (u, v) => { const a = lerp(1.05, -.2, v), L = 1.65 * (.86 + .14 * Math.sin(v * 3)) * (1 + .03 * Math.sin(v * 40)), x = .1 + Math.cos(a) * u * L, z = .25 + Math.sin(a) * u * L * .85, e = eye(u, v, .66, .5, .24); return [s * x, u * .16, z, e > 0 ? 1 : (u > .88 ? 1 : (Math.sin(v * 26) > .55 ? .6 : 0)), e || (u > .95 ? 1 : 0), u, u]; });
    m.grid(16, 10, (u, v) => { const a = lerp(-.25, -1.25, v), L = 1.2 * (1 + .05 * Math.sin(v * 24)) * (v > .8 ? 1.25 : 1), x = .1 + Math.cos(a) * u * L, z = .02 + Math.sin(a) * u * L, e = eye(u, v, .6, .45, .24); return [s * x, u * .08 - .02, z, e > 0 ? 1 : (u > .86 ? 1 : 0), e || (u > .94 ? 1 : 0), u * .8, u]; }); } add('mothwing', m, { ...o, cap: 2, anim: 1, style: 3 });
  // Kraken: mantle + arms
  m = new MB(); const kp = prof([[0, -1.7, .02, .02], [.2, -1.25, .42, .4], [.5, -.55, .62, .58], [.72, -.05, .5, .46], [.86, .25, .55, .5], [1, .5, .3, .28]]); m.loft(32, 26, t => { const p = kp(t); return { z: p[0], rx: Math.max(.01, p[1]), ry: Math.max(.01, p[2]), w: 1 - t }; }, (u, v, c, s) => [Math.sin(u * 40) * Math.sin(v * 24) > .35 ? 1 : 0, (v > .78 && v < .9 && Math.abs(Math.abs(c) - .86) < .16 && s > 0) ? 3 : (Math.sin(u * 40) * Math.sin(v * 24) > .8 ? .8 : 0)]); for (const s of [-1, 1]) m.grid(8, 6, (u, v) => [s * (.35 + u * .75), 0, -1.35 + v * .9 - u * .15, u, u > .85 ? .9 : 0, 1, u]); add('kraken', m, { ...o, cap: 2, anim: 3, style: 7 });
  m = new MB(); m.grid(10, 40, (u, v) => { const a = u * TAU, r = .16 * Math.pow(1 - v, .8) + .015, su = Math.sin(a) < -.6; return [Math.cos(a) * r, Math.sin(a) * r, v * 3, su ? 1 : 0, su && Math.sin(v * 90) > .5 ? 1.2 : 0, v, u]; }, true); add('arm', m, { ...o, cap: 20, anim: 4, style: 7 });
  // Engine heart
  m = new MB(); m.blob(24, 16, (x, y, z) => { const a = Math.abs(((Math.atan2(y, x) / TAU * 12) % 1 + 1) % 1 - .5); return [a < .1 ? .92 : 1, a < .1 ? 1 : 0, a < .06 ? 2 : (z < -.75 ? 2.6 : 0)]; }); add('heart', m, { ...o, cap: 3, style: 4 });
  m = new MB(); m.grid(60, 4, (u, v) => { const k = Math.floor(u * 20) % 2, q = [[.86, -.14], [1.0, -.16], [1.06 + k * .08, 0], [1.0, .16], [.86, .14]][Math.round(v * 4)], a = u * TAU * .86; return [Math.cos(a) * q[0], Math.sin(a) * q[0], q[1], v < .3 ? 1 : 0, v < .2 ? 1.3 : 0, 0, u * 4]; }); add('ringarc', m, { ...o, cap: 6, style: 4 }, true);
  // Glass seraph
  m = new MB(); m.blob(14, 10, (x, y, z) => [.5 * (1 - .25 * Math.abs(x)) * (z < 0 ? 1.1 : .8), z < -.2 ? 1 : 0, 0]); m.box(0, .02, -.5, .5, .05, .1, 1, 3); m.cone(5, .16, .01, .1, 1.7, 0, .1); m.torus(.95, .03, 40, 6, 1, 1.8); add('mask', m, { ...o, cap: 2, style: 5 }, true);
  m = new MB(); m.grid(4, 10, (u, v) => { const w = Math.sin(Math.pow(v, .6) * Math.PI) * .17, a = u * TAU; return [Math.cos(a) * w, v * 2.4, Math.sin(a) * w * .22, u > .4 ? 1 : 0, v > .9 ? 1.2 : (Math.abs(Math.cos(a)) > .9 ? .5 : 0), 0, v]; }, true); add('blade', m, { ...o, cap: 24, style: 5 }, true);
  // The eclipse
  m = new MB(); m.blob(40, 26, () => [1, 0, 0]); add('sun', m, { ...o, cap: 2, rimK: 5 });
  m = new MB(); m.grid(30, 8, (u, v) => { const x = (u - .5) * 2, h = Math.sqrt(Math.max(0, 1 - x * x)) * .52, y = lerp(-h, h, v), d = Math.hypot(x * 1.9, y * 2) ; return [x, y, -.25 * Math.sqrt(Math.max(0, 1 - Math.min(1, x * x + y * y))), d < .34 || (d > .6 && d < .7) ? 0 : 1, d < .34 ? 0 : d < .6 ? 1.3 : d < .7 ? 0 : .35, 0, v]; }); add('eye', m, { ...o, cap: 2 });
  m = new MB(); m.cone(5, .22, .02, 0, 1.6, 0); m.cone(5, .22, .02, 0, -.6, 0); add('splinter', m, { ...o, cap: 60, rimK: 3 }, true);
}
if (typeof module !== 'undefined') module.exports = { MB };
