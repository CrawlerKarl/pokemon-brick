'use strict';
// How each giant moves. One source of truth: the simulation reads the anchor points where the hush
// has clamped on (nodes), and the renderer reads the same pose for the parts.
const GIANT = {
  whale: { scale: 11.5, name: 'whale', nodes: 6,
    pose(t, g) {
      const s = g.speed || 1, a = t * .42 * s, x = Math.sin(a) * 6.5, y = 7 + Math.sin(a * 1.7) * 5, z = 33 + Math.cos(a) * 7, f = [Math.cos(a) * 1, Math.cos(a * 1.7) * .55 + .12, -Math.sin(a) * .55];
      const q = qMul(qLook(f, [.0, .75, -1]), qAxis(0, 0, 1, Math.sin(t * .6) * .18)); return { pos: [x, y, z], q, ph: t * 2.1, amp: .16 };
    },
    local: [[0, .32, .3], [.86, -.14, .12], [-.86, -.14, .12], [0, .22, -.35], [0, .14, -.95], [0, .25, .72]],
    node(p, i) { const l = this.local[i], w = Math.pow(clamp((1.06 - l[2]) / 2.3, 0, 1), 1.5), S = this.scale; const v = [l[0] + Math.cos(p.ph * .7 + l[2] * 1.7) * p.amp * .35 * w, l[1] + Math.sin(p.ph + l[2] * 2.4) * p.amp * w, l[2]]; const r = qRot(p.q, [v[0] * S, v[1] * S, v[2] * S]); return [p.pos[0] + r[0], p.pos[1] + r[1], p.pos[2] + r[2]]; } },
  train: { scale: 2.7, nodes: 6, cars: 10,
    at(t) { const a = t * .62; return [Math.sin(a) * 10.5, 5 + Math.sin(a * 1.63 + .6) * 11, 32 + Math.cos(a * .81) * 11]; },
    pose(t, g) { const cars = [], n = this.cars; for (let k = 0; k < n; k++) { const u = t * (g.speed || 1) - k * (k ? .285 : 0) - (k ? .06 : 0), p = this.at(u), p2 = this.at(u + .06); cars.push({ pos: p, q: qLook([p2[0] - p[0], p2[1] - p[1], p2[2] - p[2]], [0, .3, -1]) }); } return { pos: cars[0].pos, q: cars[0].q, cars }; },
    node(p, i) { const c = p.cars[[2, 4, 6, 8, 9, 0][i]], r = qRot(c.q, [0, 1.75, 0]); return [c.pos[0] + r[0], c.pos[1] + r[1], c.pos[2] + r[2]]; } },
  moth: { scale: 8.6, nodes: 6,
    pose(t) { const x = Math.sin(t * .5) * 5, y = 6 + Math.sin(t * .83) * 4, z = 31 + Math.sin(t * .37) * 5; return { pos: [x, y, z], q: qMul(qLook([Math.cos(t * .5) * .3, 1, .28], [0, .2, -1]), qAxis(0, 0, 1, Math.sin(t * .7) * .22)), ph: t * 3.1, amp: .5 }; },
    local: [[1.05, 0, .95], [-1.05, 0, .95], [.6, 0, -.55], [-.6, 0, -.55], [0, .2, -.7], [0, .22, .45]],
    node(p, i) { const l = this.local[i], S = this.scale, w = i < 4 ? clamp(Math.abs(l[0]) * .6, 0, 1) : 0, a = (Math.sin(p.ph - w * 1.1) * p.amp + p.amp * .12) * w, x = Math.abs(l[0]), r = qRot(p.q, [Math.sign(l[0]) * x * Math.cos(a) * S, (l[1] + x * Math.sin(a)) * S + .4, l[2] * S]); return [p.pos[0] + r[0], p.pos[1] + r[1], p.pos[2] + r[2]]; } },
  kraken: { scale: 6.2, nodes: 6, arms: 8,
    pose(t) { const x = Math.sin(t * .4) * 3.5, y = 6 + Math.sin(t * .61) * 3, z = 38 + Math.sin(t * .33) * 4, arms = []; for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * TAU + Math.sin(t * .3) * .25, sp = .62 + .16 * Math.sin(t * .9 + k * 1.7); arms.push({ a, q: qLook([Math.cos(a) * sp * 1.05, Math.sin(a) * sp * 1.3, -.75], [0, 1, 0]), ph: t * 1.7 + k * 1.3, base: [x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, z - 2.5] }); } return { pos: [x, y, z], q: qLook([Math.sin(t * .4) * -.25, -.35 + Math.sin(t * .5) * .1, -1], [0, 1, .2]), ph: t * 2, amp: .07, arms }; },
    armAmp: .30,
    node(p, i) { const k = [0, 3, 5, 6, 1, 2][i], r = p.arms[k], L = 6.4, v = .62, z = v * 3, l = [Math.sin(r.ph + z * 3.1) * this.armAmp * v, Math.cos(r.ph * .83 + z * 2.6) * this.armAmp * v, z], o = qRot(r.q, [l[0] * L, l[1] * L, l[2] * L]); return [r.base[0] + o[0], r.base[1] + o[1], r.base[2] + o[2]]; } },
  heart: { scale: 4.4, nodes: 6, rings: [7.2, 10, 12.8],
    pose(t, g) { const pos = [Math.sin(t * .3) * 2, 6 + Math.sin(t * .47) * 2, 36], beat = g.beat || 0, k = Math.exp(-((beat % 1 + 1) % 1) * 4); return { pos, q: qEul(Math.sin(t * .4) * .3, Math.sin(t * .33) * .4, t * .25), pulse: 1 + k * .08, rings: this.rings.map((R, i) => ({ R, q: qEul(Math.sin(t * (.31 + i * .07) + i * 2) * .75, Math.cos(t * (.27 + i * .05) + i) * .75, t * (.55 - i * .14) * (i % 2 ? -1 : 1)) })) }; },
    node(p, i) { const r = p.rings[i % 3], a = (i < 3 ? .22 : .62) * TAU, v = qRot(r.q, [Math.cos(a) * r.R, Math.sin(a) * r.R, 0]); return [p.pos[0] + v[0], p.pos[1] + v[1], p.pos[2] + v[2]]; } },
  seraph: { scale: 4.2, nodes: 6, blades: 12,
    pose(t, g) { const pos = [Math.sin(t * .55) * 4.5, 6.5 + Math.sin(t * .9) * 2.5, 32 + Math.sin(t * .4) * 4], op = .5 + .5 * Math.sin(t * .8), bl = []; for (let k = 0; k < 12; k++) { const lay = k % 2, a = Math.PI / 2 + (k - 5.5) * (.30 + op * .22) + (lay ? .06 : 0) + Math.sin(t * 1.3 + k) * .04, L = (lay ? 4.4 : 5.2) * (1 - Math.abs(k - 5.5) * .035); bl.push({ a, L, q: qMul(qAxis(0, 0, 1, a - Math.PI / 2), qAxis(1, 0, 0, -.25 + op * .35 + lay * .18)), base: [pos[0] + Math.cos(a) * 2.2, pos[1] + Math.sin(a) * 2.2, pos[2] + 1.2 + lay * .5] }); } return { pos, q: qEul(-.1, Math.sin(t * .55) * -.25, Math.sin(t * .7) * .1), bl }; },
    node(p, i) { const b = p.bl[[0, 11, 3, 8, 5, 6][i]], v = qRot(b.q, [0, b.L * 1.55, -.5]); return [b.base[0] + v[0], b.base[1] + v[1], b.base[2] + v[2]]; } },
  eclipse: { scale: 7.5, nodes: 6,
    pose(t) { return { pos: [Math.sin(t * .23) * 2.5, 6.5 + Math.sin(t * .31) * 2, 42], q: qEul(Math.sin(t * .3) * .12, Math.sin(t * .21) * .15, 0), t }; },
    node(p, i) { const a = i / 6 * TAU + p.t * .45, R = 11.5 + Math.sin(p.t * .8 + i * 2) * 1.5; return [p.pos[0] + Math.cos(a) * R, p.pos[1] + Math.sin(a) * R * 1.15, p.pos[2] - 6 + Math.sin(a * 2 + p.t) * 3]; } },
};
const giantCore = (id, p) => { // where the heart opens once the clamps are gone
  const S = GIANT[id].scale, o = { whale: [0, .33 * S, .55 * S], train: [0, 0, 3.1], moth: [0, .25 * S, .1 * S], kraken: [0, 0, .62 * S], heart: [0, 0, 0], seraph: [0, 0, 0], eclipse: [0, 0, 0] }[id], r = qRot(p.q, o), k = { heart: 5.2, seraph: 3.4, eclipse: 8.6 }[id] || 0;
  return [p.pos[0] + r[0], p.pos[1] + r[1], p.pos[2] + r[2] - k];
};
if (typeof module !== 'undefined') Object.assign(module.exports, { GIANT, giantCore });
