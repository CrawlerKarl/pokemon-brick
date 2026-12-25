'use strict';
// Words and buttons. The playfield itself stays free of text.
const sv = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${x}<path d="${d}"/></svg>`;
const dot = (x, y, r = 1.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="none"/>`;
const ICONS = {
  chorus: sv('M12 20v-5', dot(12, 4, 2.2) + dot(5, 6.5, 2.2) + dot(19, 6.5, 2.2) + dot(8, 11.5, 2.2) + dot(16, 11.5, 2.2)), fork: sv('M12 21v-8M12 13L5 5M12 13l7-8M12 13V4M3 8.500L5 5l3.500 1.500M21 8.500L19 5l-3.500 1.500'),
  echo: sv('M8.500 8a6 6 0 010 8M12.500 5a10.500 10.500 0 010 14M16.500 2.500a15 15 0 010 19', dot(4, 12, 2.4)), twins: sv('M12 7C9 3 5 3 2 5c2 5 6 6 10 5 4 1 8 0 10-5-3-2-7-2-10 2zM12 17c-2-2.500-5-2.500-7-1.500 1.500 3.500 4 4.200 7 3.700 3 .5 5.500-.2 7-3.700-2-1-5-1-7 1.500z'),
  bloom: sv('M12 9V3M12 15v6M9 12H3M15 12h6M9.900 9.900L5.600 5.600M14.100 14.100l4.300 4.300M14.100 9.900l4.300-4.300M9.900 14.100l-4.300 4.300', dot(12, 12, 2.6)), comet: sv('M12.500 11.500L21 3M9.500 9L15 3M15 14.500L21 9', dot(8, 16, 4.4)),
  halo: sv('M12 3a9 9 0 017.800 4.500M20.500 14.500A9 9 0 0113 21M5.500 18.300A9 9 0 014 8', dot(12, 12, 2.8)), lance: sv('M4 20L17 7M17 7l-5 1M17 7l-1 5M19 2v3M22 5h-3'), heal: sv('M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0112 7a4.500 4.500 0 019 1.500c0 3-2 6.500-9 11.500z'),
  storm: sv('M7 21V4M3.500 7.500L7 4l3.500 3.500M17 21V4M13.500 7.500L17 4l3.500 3.500M12 21v-9M10 14l2-2 2 2'), canon: sv('M14 12a6 6 0 11-12 0 6 6 0 0112 0zM22 12a6 6 0 11-12 0 6 6 0 0112 0z'), nova: sv('M12 1.500l2.600 7L22 6l-4.500 6L22 18l-7.400-2.500L12 22.500l-2.600-7L2 18l4.500-6L2 6l7.400 2.500z'), prism: sv('M12 4l8 14H4zM1 13l7-2M15 10l8-3M16 12l7 1M17 14l5 5'),
};
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 21C4.500 15.500 2 12 2 8.300A5.200 5.200 0 0112 6a5.200 5.200 0 0110 2.300C22 12 19.500 15.500 12 21z" fill="#ff4058" stroke="#fff" stroke-width="2"/></svg>';
const el = (tag, cls, html, p) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; if (p) p.appendChild(e); return e; };

class UI {
  constructor(root, act) {
    this.root = root; this.act = act; const h = this.hud = el('div', 'hud off', '', root); this.hearts = el('div', 'hearts', '', h); this.pw = el('div', 'pw', '', h);
    this.sc = el('div', 'score sh', '<div class="n">0</div><div class="chain"></div>', h); this.scN = this.sc.firstChild; this.ch = this.sc.lastChild;
    this.pb = el('button', 'pause', '<svg viewBox="0 0 24 24" fill="#fff"><rect x="4" y="3" width="5.500" height="18" rx="2"/><rect x="14.500" y="3" width="5.500" height="18" rx="2"/></svg>', h); this.pb.setAttribute('aria-label', 'Pause'); this.pb.onclick = () => act.pause();
    this.orb = el('button', 'orb', '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" fill="#0b0a2a70" stroke="#ffffff40" stroke-width="6"/><circle class="r" cx="40" cy="40" r="34" fill="none" stroke="#ffd24a" stroke-width="6" stroke-linecap="round" stroke-dasharray="213.6" stroke-dashoffset="213.600" transform="rotate(-90 40 40)"/><path d="M34 54V28l19-5v26" fill="none" stroke="#fff" stroke-width="4.500" stroke-linejoin="round"/><ellipse cx="29.500" cy="54" rx="6" ry="4.600" fill="#fff"/><ellipse cx="48.500" cy="49" rx="6" ry="4.600" fill="#fff"/></svg>', h); this.orb.setAttribute('aria-label', 'Crescendo'); this.ring = this.orb.querySelector('.r');
    this.orb.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); act.crescendo(); });
    this.bo = el('div', 'boss sh off', '<span></span><div><s><i></i></s><s><i></i></s><s><i></i></s></div>', h); this.boN = this.bo.firstChild; this.boI = [...this.bo.querySelectorAll('i')];
    this.big = el('div', 'big sh gone', '<h2></h2><p></p>', root); this.hi = el('div', 'hint sh off', '', h); this.g = el('div', 'gates off', '', h); this.menu = null; this.last = {};
  }
  set(k, v, f) { if (this.last[k] !== v) { this.last[k] = v; f(v); } }
  say(a, b, t = 3) { this.big.firstChild.textContent = a; this.big.lastChild.textContent = b || ''; this.big.classList.remove('gone'); clearTimeout(this.bt); this.bt = setTimeout(() => this.big.classList.add('gone'), t * 1000); }
  hint(t) { this.set('hint', t || '', v => { if (v) this.hi.textContent = v; this.hi.classList.toggle('off', !v); }); }
  frame(s) {
    this.set('hud', s && s.mode !== 'dead' && s.mode !== 'end' && !this.quiet, v => this.hud.classList.toggle('off', !v)); if (!s) return;
    this.set('hp', s.hp + '/' + s.maxHp, () => { this.hearts.innerHTML = ''; for (let i = 0; i < s.maxHp; i++) el('i', i < s.hp ? '' : 'x', HEART, this.hearts); });
    this.set('score', s.score, v => { this.scN.textContent = v.toLocaleString('en-US'); }); this.set('chain', s.chain >= 5 ? s.chain : 0, v => { this.ch.textContent = v ? v + ' in a row' + (s.mult() > 1 ? '  ×' + s.mult() : '') : ''; });
    const m = Math.round(s.cres > 0 ? s.cres * 25 : s.meter); this.set('meter', m, v => { this.ring.style.strokeDashoffset = 213.6 * (1 - v / 100); }); this.set('full', s.meter >= 100 && s.cres <= 0, v => this.orb.classList.toggle('full', v));
    this.set('pw', s.pw.join() + Object.keys(s.fu).join(), () => { this.pw.innerHTML = ''; FUSIONS.forEach(f => { if (s.fu[f.id]) { const b = el('b', 'fu', ICONS[f.id], this.pw); b.style.background = f.c; } }); POWERS.forEach((p, i) => { if (s.pw[i] && !FUSIONS.some(f => s.fu[f.id] && (f.a === i || f.b === i))) { const b = el('b', '', ICONS[p.id] + '<u>' + '<s></s>'.repeat(s.pw[i]) + '</u>', this.pw); b.style.background = p.c; } }); });
    const b = s.boss, bon = b && (s.mode === 'boss') && b.begun; this.set('bon', !!bon, v => { if (v) this.boN.textContent = WORLDS[s.world].giant; this.bo.classList.toggle('off', !v); }); if (bon) { let hp = 0, mx = 0; const n = [4, 5, 6][b.phase]; if (b.open) { const c = b.alive[0]; hp = c ? .3 * c.hp / c.hpMax : 0; } else { for (const e of b.alive) { hp += e.hp; mx = e.hpMax; } hp = .3 + .7 * (mx ? hp / (mx * n) : 1); } this.boI.forEach((i, k) => this.set('b' + k, Math.round((k < b.phase ? 0 : k === b.phase ? hp : 1) * 100), v => { i.style.width = v + '%'; })); }
    this.set('gate', s.gate ? s.gate.opts : null, v => { this.g.classList.toggle('off', !v); if (v) { this.g.innerHTML = ''; this.gc = v.map(o => { const d = el('div', o.gold ? 'gold' : '', (o.fusion ? ICONS[o.fusion.id] : o.heal ? ICONS.heal : ICONS[POWERS[o.i].id]) + `<b>${o.name}</b><span>${o.txt}</span>` + (o.fusion ? '<em>Fusion</em>' : o.close ? '<em>Unlocks fusion</em>' : ''), this.g); d.style.background = o.c + 'e8'; return d; }); this.last.sel = -1; } }); if (s.gate) this.set('sel', s.gate.sel, v => this.gc.forEach((d, i) => d.classList.toggle('on', i === v)));
  }
  close() { if (this.menu) { const m = this.menu; m.classList.add('off'); setTimeout(() => m.remove(), 400); this.menu = null; } }
  open(cls) { this.close(); return this.menu = el('div', 'menu ' + cls, '', this.root); }
  btn(p, t, f, two) { const b = el('button', 'btn' + (two ? ' two' : ''), t, p); b.onclick = () => { this.act.tap(); f(); }; return b; }
  title(st) {
    const m = this.open(''); this.big.classList.add('gone'); el('h1', 'sh', 'FALL<br>SONG', m).nextSibling; const p = el('p', 'sh', 'The song fell out of the sky.<br>Go after it.', m); m.querySelector('h1').style.fontSize = 'clamp(60px,19.5vw,150px)'; p.style.top = 'calc(var(--t) + 8.5vh + clamp(120px,38vw,290px))';
    if (st.reached > 0) { let sel = st.save ? st.save.world : st.reached; const r = el('div', 'row', '', m), cap = () => { go.innerHTML = 'Fall<small>' + WORLDS[sel].name + '</small>'; [...r.children].forEach((c, i) => c.classList.toggle('on', i === sel)); }; WORLDS.forEach((w, i) => { const ok = i <= st.reached, b = el('button', 'sq' + (ok ? '' : ' no'), ok ? String(i + 1) : '', r); b.style.setProperty('--c', w.pal.mid); b.setAttribute('aria-label', ok ? w.name : 'Not reached yet'); if (ok) b.onclick = () => { sel = i; this.act.tap(); this.act.preview(i); cap(); }; }); const go = this.btn(m, 'Fall', () => this.act.play(sel)); cap(); if (st.best) el('p', 'sh', 'Best ' + st.best.toLocaleString('en-US'), m).style.cssText = 'position:static;margin:14px 0 0'; }
    else this.btn(m, 'Fall', () => this.act.play(0));
    this.btn(m, 'Settings', () => this.settings(st, () => this.title(st)), 1);
  }
  settings(st, back) {
    const m = this.open('sheet'), S = st.set; el('h2', '', 'Settings', m); for (const [k, n] of [['music', 'Music'], ['sfx', 'Your notes']]) { const o = el('label', 'opt', n, m), i = el('input', '', '', o); i.type = 'range'; i.min = 0; i.max = 100; i.value = S[k] * 100; i.style.touchAction = 'none'; i.oninput = () => { S[k] = i.value / 100; this.act.set(); }; }
    for (const [k, n] of [['gentle', 'Gentle fall: 8 hearts'], ['calm', 'Calm effects'], ['left', 'Orb on the left']]) { const o = el('div', 'opt', n, m), b = el('button', 'tg' + (S[k] ? ' on' : ''), '', o); b.setAttribute('aria-label', n); b.onclick = () => { S[k] = !S[k]; b.classList.toggle('on', S[k]); this.act.set(); this.act.tap(); }; }
    this.btn(m, 'Done', back);
  }
  pause(st) { const m = this.open('sheet'); el('h2', '', 'Paused', m); this.btn(m, 'Keep falling', () => this.act.resume()); this.btn(m, 'Settings', () => this.settings(st, () => this.pause(st)), 1); this.btn(m, 'Leave', () => this.act.quit(), 1); }
  dead(s) { const m = this.open(''); el('h1', 'sh', 'Silence', m).style.fontSize = 'clamp(50px,16vw,110px)'; el('p', 'sh', WORLDS[s.world].name + '<br>' + s.score.toLocaleString('en-US'), m); this.btn(m, 'Fall again<small>From the top of this world</small>', () => this.act.retry()); this.btn(m, 'Leave', () => this.act.quit(), 1); }
  end(s) { const m = this.open(''); el('h1', 'sh', 'You<br>caught it', m).style.fontSize = 'clamp(40px,12.4vw,100px)'; const p = el('p', 'sh', 'The bottom of the world<br>is its sky.<br><br>' + s.score.toLocaleString('en-US'), m); p.style.top = 'calc(var(--t) + 8.5vh + clamp(105px,33vw,220px))'; this.btn(m, 'Fall deeper<small>Everything you hold, everything harder</small>', () => this.act.deeper()); this.btn(m, 'Rest', () => this.act.quit(), 1); }
}
