'use strict';
(() => {
  const canvas = document.getElementById('c'), Q = new URLSearchParams(location.search), KEY = 'fallsong';
  const st = { save: null, reached: 0, best: 0, seen: 0, set: { music: .8, sfx: .8, gentle: false, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, left: false } };
  try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.assign(st, o, { set: { ...st.set, ...o.set } }); } catch (e) { /* first visit, or storage is blocked */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* play on without saving */ } };
  if (window.__MANUAL) return peek();
  let V; try { V = new View(canvas); } catch (e) { document.getElementById('ui').innerHTML = '<div class="menu sheet"><h2>FALLSONG</h2><p>This browser cannot draw 3D (WebGL 2). Try Chrome, Edge or Safari on a newer device.</p></div>'; return; }
  const song = new Song(); song.prepare(); song.vol.music = st.set.music; song.vol.sfx = st.set.sfx;
  let sim = new Sim({ asp: innerWidth / innerHeight }), state = 'title', slow = 1, slowT = 0, hintT = 0, volleys = 0, ended = false; sim.y = sim.ty = -1.2; song.song(TITLE, 0);
  const act = {
    tap() { song.start(); song.tap(); }, set() { song.setVol('music', st.set.music); song.setVol('sfx', st.set.sfx); V.calm = st.set.calm; document.body.classList.toggle('left', st.set.left); store(); },
    preview(w) { V.setWorld(w); V.fadeT = { t: .5, c: LOOKS[w].deep }; }, crescendo() { if (state === 'play') sim.crescendo(); },
    play(w) { const keep = st.save && st.save.world === w ? st.save : null; begin(keep || { world: w, freed: w, pw: starter(w) }); }, retry() { begin(st.save && st.save.world === sim.world ? st.save : { world: sim.world, freed: sim.world, pw: starter(sim.world) }); },
    deeper() { begin({ ...sim.save(), world: 0, loop: sim.loop + 1 }); }, pause() { if (state === 'play') { state = 'pause'; ui.pause(st); if (song.ctx) song.ctx.suspend(); } }, resume() { ui.close(); state = 'play'; if (song.ctx) song.ctx.resume(); last = 0; },
    quit() { if (song.ctx) song.ctx.resume(); state = 'title'; const g = sim.freed; sim = new Sim({ asp: innerWidth / innerHeight, freed: Math.min(4, st.reached) }); sim.ev.length = 0; sim.y = sim.ty = -1.2; V.setWorld(st.save ? st.save.world : 0); V.grayK = 1; V.dawn = 0; song.song(TITLE, 0); song.lvl = .5; ui.quiet = false; ui.frame(null); ui.hud.classList.add('off'); ui.last.hud = false; ui.title(st); },
  };
  // starting a later world without a save: a fair hand of powers
  const starter = (w) => { const p = [0, 0, 0, 0, 0, 0, 0, 0]; let n = w * 3; const o = [0, 4, 6, 1, 3, 7, 2, 5]; for (let r = 0; n > 0 && r < 3; r++) for (const i of o) if (n > 0 && r < 2) { p[i]++; n--; } return p; };
  const ui = new UI(document.getElementById('ui'), act);
  function begin(o) { ui.close(); song.start(); if (song.ctx) song.ctx.resume(); sim = new Sim({ ...o, asp: innerWidth / innerHeight, gentle: st.set.gentle }); state = 'play'; ended = false; volleys = 0; V.dawn = 0; V.grayK = 1; last = 0; }
  act.set(); ui.title(st); V.setWorld(st.save ? st.save.world : 0);

  /* ---- touch, mouse, keys ---- */
  const ptr = new Map(); let main = null, lastTap = 0; const unit = () => 2 * TANV * -CAMZ / innerHeight * 1.3;
  addEventListener('pointerdown', e => { if (state !== 'play' || e.target.closest('button')) return; song.start(); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (e.pointerType === 'mouse') { if (e.button === 2) sim.crescendo(); else { main = e.pointerId; sim.press(); } return; } if (main === null) { main = e.pointerId; sim.press(); } else if (e.pointerId !== main) sim.crescendo(); });
  const mv = e => { if (state !== 'play') return; if (e.pointerType === 'mouse') { const nx = e.clientX / innerWidth * 2 - 1, ny = 1 - e.clientY / innerHeight * 2; sim.tx = clamp(nx / .86 * XM * (sim.asp > 1 ? sim.asp : 1), -XM, XM); sim.ty = clamp(Y0 + (ny + .26) / 1.12 * (Y1 - Y0), Y0, Y1); return; } const p = ptr.get(e.pointerId); if (!p || e.pointerId !== main) return; const k = unit(); sim.drag((e.clientX - p[0]) * k, -(e.clientY - p[1]) * k); p[0] = e.clientX; p[1] = e.clientY; };
  addEventListener('pointermove', mv, { passive: true });
  const up = e => { ptr.delete(e.pointerId); if (e.pointerId === main) { main = null; sim.release(); } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('touchmove', e => { if (e.target.type !== 'range') e.preventDefault(); }, { passive: false });
  const keys = {}; addEventListener('keydown', e => { if (e.repeat) return; keys[e.code] = 1; if (state === 'play') { if (e.code === 'Space') { e.preventDefault(); sim.press(); } if (e.code === 'KeyX' || e.code === 'ShiftLeft') sim.crescendo(); if (e.code === 'Escape' || e.code === 'KeyP') act.pause(); } else if (state === 'pause' && (e.code === 'Escape' || e.code === 'KeyP')) act.resume(); }); addEventListener('keyup', e => { keys[e.code] = 0; if (e.code === 'Space' && state === 'play') sim.release(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { act.pause(); if (song.ctx) song.ctx.suspend(); } else if (state === 'title' && song.ctx) song.ctx.resume(); });

  /* ---- one guiding line at a time, in the first world only ---- */
  function hints() {
    if (sim.mode === 'gate') return ui.hint(st.seen < 1 || sim.sec === 0 && sim.world === 0 ? 'Fly through one' : ''); if (sim.world === 1 && sim.sec === 0 && sim.mode === 'wave' && st.seen < 3) return ui.hint(sim.mt < 9 ? 'Thorns cannot be marked. Dodge them.' : ''); if (st.seen >= 1 && !(sim.mode === 'boss' && st.seen < 2)) return ui.hint(''); const touch = matchMedia('(pointer: coarse)').matches;
    if (sim.mode === 'wave') { if (sim.meter >= 100) ui.hint('Tap the orb'); else if (volleys < 3) ui.hint(sim.locks.length >= 3 ? (touch ? 'Now let go' : 'Now release') : sim.held ? 'Sweep the ring over them' : touch ? 'Hold and drag' : 'Hold the button'); else if (volleys < 9) ui.hint('Let go on the beat for gold'); else ui.hint(sim.sec === 0 ? 'Dodge the red rings' : ''); }
    else if (sim.mode === 'boss' && sim.boss.begun) ui.hint(sim.boss.phase > 0 ? '' : sim.boss.open ? 'Now its heart' : 'Break the thorns'); else ui.hint('');
  }
  function events() {
    for (const e of sim.ev) switch (e.k) {
      case 'world': song.song(SONGS[e.w], sim.freed, e.w); ui.say(WORLDS[e.w].name, WORLDS[e.w].line, 3.4); st.save = JSON.parse(JSON.stringify(sim.save())); st.reached = Math.max(st.reached, e.w); if (e.w > 0) st.seen = Math.max(st.seen, 1); store(); break;
      case 'boss': ui.say(WORLDS[sim.world].giant, '', 3); break; case 'volley': volleys++; if (navigator.vibrate && !st.set.calm) navigator.vibrate(8); break; case 'hurt': if (navigator.vibrate) navigator.vibrate(45); slow = .35; slowT = .22; break;
      case 'phase': slow = .22; slowT = .75; break; case 'comet': slow = .5; slowT = .12; break; case 'take': slow = .4; slowT = .25; break;
      case 'freed': slow = .2; slowT = 1.1; st.seen = Math.max(st.seen, 2); store(); setTimeout(() => state === 'play' && ui.say(e.w < 6 ? 'Free' : 'Sound', e.w < 6 ? WORLDS[e.w].giant + ' falls with you now' : 'It was never gone. It was waiting.', 3.8), 1700); break;
      case 'dead': st.best = Math.max(st.best, sim.score); store(); break; case 'end': st.best = Math.max(st.best, sim.score); st.save = null; store(); break;
    }
  }
  /* ---- the frame ---- */
  let last = 0, acc = [], beatMs = 0, probe = [], ring = [], quiet = 0, rung = Math.min(3, +(Q.get('q') || 0)); const DPR = [1.75, 1.4, 1.1, .85], MS = [4, 4, 2, 2]; const fps = Q.has('fps') ? el('div', 'fps sh', '', document.getElementById('ui')) : null;
  function fit() { V.rung = rung; V.R.msaa = MS[rung]; V.R.resize(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, DPR[rung])); sim.asp = innerWidth / innerHeight; }
  addEventListener('resize', fit); fit();
  function frame(now) {
    requestAnimationFrame(frame); if (!last) { last = now; return; } const el0 = now - last;
    if (probe.length < 50) { probe.push(el0); if (probe.length === 50) { const s = probe.slice().sort((a, b) => a - b); beatMs = s[8]; } } if (beatMs && beatMs < 9.6 && el0 < 13.5) return; // a fast screen gets an even 60
    last = now; const raw = Math.min(.1, el0 / 1000), dt = Math.min(.034, raw), w0 = performance.now();
    if (state === 'pause') { return; }
    slowT -= raw; const sl = slowT > 0 ? slow : 1; const beat = song.clock(raw);
    if (state === 'play') { const kx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), ky = (keys.ArrowUp || keys.KeyW ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0); if (kx || ky) sim.drag(kx * 11 * dt, ky * 11 * dt); sim.step(dt * sl, beat, song.bpm); events(); song.follow(sim); song.events(sim); hints(); ui.frame(sim); if (!ended && ((sim.mode === 'dead' && sim.mt > 1.5) || (sim.mode === 'end' && sim.mt > .2))) { ended = true; if (sim.mode === 'dead') ui.dead(sim); else ui.end(sim); } }
    else { sim.t += dt; sim.dist += 26 * dt; sim.x = Math.sin(sim.t * .5) * .4; sim.vx = Math.cos(sim.t * .5) * .8; sim.y = -1.2 + Math.sin(sim.t * .7) * .2; song.lvl = .5; }
    V.render(sim, dt * (sl < 1 ? Math.max(sl, .3) : 1), { beat, bpm: song.bpm }, { title: state === 'title' }); sim.ev.length = 0;
    // give up detail before giving up smoothness
    ring.push(raw * 1000); if (ring.length > 60) ring.shift(); quiet += raw; if (quiet > 2.5 && ring.length === 60) { const a = ring.reduce((x, y) => x + y) / 60; if (a > 20.5 && rung < 3) { rung++; fit(); ring.length = 0; quiet = 0; } }
    if (fps && Math.random() < .1) fps.textContent = Math.round(1000 / (ring.reduce((x, y) => x + y, 0) / Math.max(1, ring.length))) + ' fps  ' + (performance.now() - w0).toFixed(1) + ' ms  detail ' + (3 - rung);
  }
  requestAnimationFrame(frame); window.__game = { get sim() { return sim; }, V, song, ui, act, st, get state() { return state; } };

  function peek() { // still frames for review, driven by tools/peek.js
    window.PEEK = (js) => {
      const V = new View(canvas), R = V.R; R.msaa = 4; R.resize(innerWidth, innerHeight, devicePixelRatio); const sim = new Sim({ asp: innerWidth / innerHeight }), ui = new UI(document.getElementById('ui'), {}); V.titleK = 0; const o = {}, bot = window.Bot ? new Bot(.8) : null, clock = { beat: 0, bpm: 110 };
      const draw = R.draw.bind(R); let live = false; R.draw = (a, b) => { if (live) draw(a, b); }; new Function('sim', 'V', 'o', 'bot', 'ui', js)(sim, V, o, bot, ui); V.setWorld(sim.world); let t = 0; const dt = 1 / 60;
      return window.PSTEP = (s) => { while (t < s) { clock.beat += dt * clock.bpm / 60; if (o.each) o.each(sim, t); if (bot && !o.nobot) bot.drive(sim, dt); if (!o.title) sim.step(dt, clock.beat, clock.bpm); else { sim.dist += 26 * dt; } live = t + dt >= s; V.render(sim, dt, clock, o); ui.frame(sim); sim.ev.length = 0; t += dt; }
        console.log('t', s, 'draws', R.draws, 'tris', Math.round(R.tris), 'mode', sim.mode, 'hp', sim.hp, 'foes', sim.foes.length, 'score', sim.score); }; };
  }
})();
