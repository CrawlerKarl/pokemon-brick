'use strict';
// A middling player: sweeps the reticle over targets, lets go when full or on a timer, sidesteps what it notices.
class Bot {
  constructor(skill = .6, seed) { this.k = skill; this.t = 0; this.hold = 0; this.gx = 0; this.gy = -2; this.re = 0; }
  drive(s, dt) {
    this.t += dt; this.hold += dt; this.re -= dt; if (!s.held && this.hold > .12) { s.press(); this.hold = 0; }
    let tx = 0, ty = -2, dodge = false; const look = .55 + this.k * .75;
    for (const b of s.bolts) if (hash(b.id) < (this.k < .1 ? 0 : .35 + this.k * .6) && !b.past && b.T - b.t < look && Math.hypot(b.tx - s.x, b.ty - s.y) < 1.25) { const dx = s.x - b.tx || .1, dy = s.y - b.ty, l = Math.hypot(dx, dy) || 1; tx = s.x + dx / l * 2; ty = s.y + dy / l * 2; dodge = true; if (Math.abs(tx) > 3.3) { tx = -Math.sign(tx); } }
    for (const r of s.bars) if (!r.past && r.z / r.v < look * 1.3) { const c = Math.cos(r.a), q = Math.sin(r.a), d = -(s.x - r.x) * q + (s.y - r.y) * c; if (Math.abs(d) < 1.4) { const g = d >= 0 ? 1 : -1; tx = s.x - q * g * 2; ty = s.y + c * g * 2; dodge = true; } }
    if (!dodge && s.gate) { const o = s.gate.opts; let b = 0; o.forEach((q, i) => { const v = (q.fusion ? 9 : 0) + (q.heal && s.hp < 4 ? 5 : 0) + (q.close ? 3 : 0); if (v > b) { b = v; this.pickI = i; } }); if (b === 0) this.pickI = s.sec % o.length; tx = o[this.pickI].x; ty = -.5; }
    else if (!dodge) { let best = null, bd = 1e9; const a = s.aim(); for (const e of s.targets()) { if (s.room(e) <= 0) continue; const p = s.proj(e.x, e.y, e.z), d = Math.hypot(p[0] - a[0], p[1] - a[1]) - (e.bolt ? .1 : 0) - (e.type === 'dart' ? .3 : 0); if (d < bd && Math.abs(p[0]) < 1.1) { bd = d; best = p; } } if (best) { tx = best[0] / .86 * 3.5; ty = Y0 + (best[1] + .26) / 1.12 * (Y1 - Y0); } }
    const v = (7 + this.k * 9) * dt, dx = clamp(tx - s.tx, -v, v), dy = clamp(ty - s.ty, -v, v); s.drag(dx, dy);
    if (s.held && s.mode !== 'gate' && s.locks.length && (s.locks.length >= s.maxLock() || this.hold > 1.1)) { const off = Math.abs(s.beat - Math.round(s.beat)) * s.beatS(); if (off < .09 || Math.random() > this.k * .5) { s.release(); this.hold = 0; } } else if (s.held && !s.locks.length && this.hold > 2) { s.release(); this.hold = 0; }
    if (s.meter >= 100 && (s.foes.length > 5 || s.mode === 'boss')) s.crescendo();
  }
}
if (typeof module !== 'undefined') module.exports = { Bot }; else window.Bot = Bot;
