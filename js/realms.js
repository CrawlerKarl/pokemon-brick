'use strict';
// Single list used by both the renderer and standalone packager. All positions
// are fractions of the painted plate. Highlights stay off the central lane.
const REALM_ART = [
  ['Greenspell', '#a2ffd5', '#133c4a', 'ward', .15, .78],
  ['Belltower', '#ffca76', '#382057', 'gale', .945, .51],
  ['Drowned', '#81ecff', '#084361', 'swell', .08, .68],
  ['Foundry', '#ffae62', '#62243b', 'clock', .89, .73],
  ['Chrome', '#7dffff', '#282859', 'grid', .10, .76],
  ['Glass', '#f7b3ff', '#4c3168', 'glass', .91, .69],
  ['Atolls', '#a8afff', '#28345a', 'eclipse', .14, .73],
  ['Crucible', '#ffa88a', '#6a173d', 'crown', .11, .70],
  ['Cradle', '#ffe1a2', '#41204c', 'orbit', .85, .77]
].map(([id, light, dusk, kind, x, y]) => ({
  id, light, dusk, kind, x, y, file: 'art/aetherfall-production/realms/' + id + '.webp'
}));
if (typeof module !== 'undefined' && module.exports) module.exports = REALM_ART;

const RealmView = (() => {
  const cache = new Map();
  const enabled = !new URLSearchParams(typeof location === 'undefined' ? '' : location.search).has('plainSky');
  let bake = null, drift = 0, last = -1;
  function request(index) {
    if (!REALM_ART[index]) return null;
    const found = cache.get(index);
    if (found && (!found.failed || performance.now() < found.retry)) return found;
    const im = new Image(), rec = { im, ready: false, failed: false };
    cache.set(index, rec);
    im.decoding = 'async';
    im.onload = () => {
      // A late response never installs a plate over a different realm.
      if (cache.get(index) === rec) rec.ready = im.naturalWidth > 0;
    };
    im.onerror = () => { rec.failed = true; rec.retry = performance.now() + 30000; };
    im.src = REALM_ART[index].file;
    return rec;
  }
  function prepare(index, next) {
    for (const [i, rec] of cache) if (i !== index && i !== next) {
      rec.im.onload = rec.im.onerror = null;
      cache.delete(i);
    }
    if (bake && bake.index !== index) bake = null;
    const rec = request(index);
    if (next != null && rec && rec.ready) request(next);
    return rec;
  }
  // Fit the low horizon on wide displays without stretching edge landmarks.
  // The atmosphere between them has a soft, continuously varying projection.
  function compose(c, im, w, h) {
    const iw = im.naturalWidth, ih = im.naturalHeight;
    const aspect = (w / h) / (iw / ih);
    if (aspect <= 1.2) {
      c.drawImage(im, 0, 0, w, h);
      return;
    }
    const stretch = Math.min(1.36, Math.sqrt(aspect));
    const edge = stretch / aspect, columns = Math.ceil(w / 3);
    const u = x => x + (1 - edge) * Math.sin(2 * Math.PI * x) / (2 * Math.PI);
    // Map destination back to source with the steepest slope at the edges.
    for (let i = 0; i < columns; i++) {
      const x = Math.floor(i * w / columns), x1 = Math.floor((i + 1) * w / columns);
      const a = u(x / w), b = u(x1 / w);
      c.drawImage(im, iw * a, 0, iw * (b - a), ih, x, 0, x1 - x, h);
    }
  }
  function build(index, stage, im, key, menu, boss) {
    const art = REALM_ART[index], cv = document.createElement('canvas');
    const scale = Math.min(1.45, 1650 / Math.max(W, H));
    const w = cv.width = Math.ceil(W * scale * 1.04), h = cv.height = Math.ceil(H * scale * 1.04);
    const c = cv.getContext('2d');
    compose(c, im, w, h);
    // Grade once. Enemy silhouettes and the player lane are deliberately
    // darker than the horizon, even in an exceptionally bright illustration.
    c.fillStyle = art.dusk + ['12','36','52'][stage]; c.fillRect(0, 0, w, h);
    const shade = c.createLinearGradient(0, 0, 0, h);
    const stops = menu ? [[0,.38],[.6,.09],[1,.23]]
      : [[0,.48],[.32,.31],[.56,.29],[.695,.5],[.78,.15],[.92,.21],[1,.65]];
    for (const [p, a] of stops) shade.addColorStop(p, 'rgba(3,5,23,' + Math.min(.85, a + stage * .055) + ')');
    c.fillStyle = shade; c.fillRect(0,0,w,h);
    if (boss) {
      const side = Math.min(w * .88, h * .76);
      c.globalAlpha = stage === 1 ? .095 : .047;
      c.drawImage(boss, (w-side)/2, -side*.15, side, side);
      c.globalAlpha = 1;
    }
    // A separate strip of valley mist slides over the foothills, never over
    // actors. Baked in two overlapping lobes, so no tile seam can pass the ship.
    const mist = document.createElement('canvas');
    mist.width = 384; mist.height = 48;
    const m = mist.getContext('2d'), rnd = sRand(171+index*137);
    for (let i=0; i<30; i++) {
      const x = rnd()*384, y = 12+rnd()*24, r = 12+rnd()*44;
      m.globalAlpha = .025 + rnd()*.06;
      m.drawImage(glowDisc(art.light), x-r,y-10,r*2,20);
    }
    return { key, cv, mist, index };
  }
  function draw(index, menu) {
    if (!enabled || SKIN.id !== 'aetherfall' || !W || !H) return false;
    const stage = menu ? 0 : stageIdx(G.level);
    const rec = prepare(index, !menu && stage === 2 && index < 8 ? index+1 : null);
    if (!rec || !rec.ready) return false;
    const boss = !menu && stage < 2 && G.mode === 'junkie' ? fsSovereignSprite(index) : null;
    const key = [index, stage, W, H, menu, boss ? 1+(boss._artVer || 0) : 0].join('|');
    if (!bake || bake.key !== key) {
      bake = build(index, stage, rec.im, key, menu, boss);
      drift = 0;
    }
    const fx = effectsLevel(), still = fx >= 3 || UI_SYS_STILL || SETTINGS.reduceShake;
    const t = still ? 0 : G.time, dt = Math.max(0,Math.min(.1,t-last)); last=t;
    drift += ((menu ? 0 : G.paddle.x/W*2-1)-drift)*Math.min(1,dt*3.4);
    const dx = still ? 0 : Math.sin(t*.19)*.004-drift*.009;
    const lift = !menu && G.mode === 'junkie' ? flightLift() : 0;
    const dy = still ? 0 : .012*lift + .004*Math.sin(t*.26);
    ctx.save();
    ctx.drawImage(bake.cv, W*(dx-.02), H*(dy-.02), W*1.04,H*1.04);
    if (!still) {
      if (fx < 2) {
        ctx.globalAlpha = .64;
        ctx.drawImage(bake.mist, W*(-.18 + .12*Math.sin(t*.14) - .036*drift), H*(.69 + .012*Math.sin(.3*t)), W*1.36,H*.14);
        ctx.globalAlpha = 1;
      }
      atmosphere(index, stage, t, menu, fx, dx, dy);
      if (!menu) drawAmbient(index);
    }
    ctx.restore();
    return true;
  }
  function atmosphere(index, stage, t, menu, fx, dx, dy) {
    const a = REALM_ART[index], o = !menu && G.objective;
    const f = !menu && G.finale, beat = f ? f.beat || 0 : 0;
    const progress = o ? Math.min(1, o.progress || o.rung/3 || 0) : 0;
    const power = Math.min(1, progress + (beat ? .4 : 0) + (G.state==='resolve' ? .6 : 0));
    const x = W*(a.x*1.04+dx-.02), y = H*(a.y*1.04+dy-.02), r = Math.min(W,H)*.1;
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=.18+.24*power+.05*Math.sin(t*2);
    ctx.drawImage(glowDisc(a.light), x-r,y-r,r*2,r*2);
    ctx.strokeStyle=ctx.fillStyle=a.light; ctx.lineWidth=1;
    // Stage 2 carries the strongest weather. During a finale each phase
    // pushes the edge animation faster and the landscape lights up on victory.
    const speed = (1 + stage*.27 + beat*.15) * (G.megaT > 0 && !menu ? 1.75 : 1);
    const wind = a.kind === 'gale' ? 22 : 5;
    for (let i=0;i<(fx>=2?9:32);i++) {
      const z = .32+(i*37%43)/62, rise = index===3 || index===0 || index===7;
      const ph = (i*.618 + t*speed*z*(rise ? .042 : .089))%1;
      const px = ((i*19.71)%1)*W + Math.sin(t*.5+i)*wind-18*z*drift;
      const py = H*(rise ? 1-ph : ph);
      const outer = px < W*.16 || px > W*.84;
      ctx.globalAlpha = (.16+.12*power)*Math.sin(ph*Math.PI)*(outer ? 1 : .43);
      if (outer && (index===0 || index===1 || index===5)) {
        ctx.beginPath();ctx.ellipse(px,py,3.6*z,1.5*z,t*z+i,0,Math.PI*2);ctx.fill();
      } else ctx.fillRect(px,py,1.2*z, z*(rise?2:4));
    }
    if (fx<2) landmark(a.kind, x, y, r, t*speed, power, stage, o, f);
    ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
  }
  function landmark(kind,x,y,r,t,p,stage,o,f) {
    const tau = Math.PI*2;
    ctx.globalAlpha=.18+.26*p;
    if (kind==='ward' || kind==='gale') {
      const n = kind==='ward' ? (o && o.total ? o.total-o.left : 0) : (o && o.rung || 0);
      for (let i=0;i<3;i++) {
        const xx = i===0 ? x : i===1 ? W-x : W*.16;
        const yy = i===0 ? y : H*(i===1?.72:.79);
        const lit = i<n || p>=.6 || stage===2;
        ctx.globalAlpha=lit ? .42 : .12+.04*Math.sin(t+i);
        ctx.drawImage(glowDisc(ctx.fillStyle),xx-r*.7,yy-r*.7,r*1.4,r*1.4);
        if(lit) {
          const pulse = (t*.31+i*.31)%1;
          ctx.globalAlpha=.29*(1-pulse);
          ctx.beginPath();ctx.ellipse(xx,yy,r*pulse,r*pulse*(kind==='ward'?.32:1),0,0,tau);ctx.stroke();
        }
      }
    } else if (kind==='swell' || kind==='crown') {
      for(let j=0;j<4;j++){
        ctx.beginPath();ctx.ellipse(W/2,H*(.79+.016*j),W*(.37+.04*Math.sin(t*.5+j)),r*(.3+j*.11),0,.12,Math.PI-.12);ctx.stroke();
      }
    } else if (kind==='grid' || kind==='glass') {
      for (let j=0;j<12;j++) {
        const xx = (j%2 ? .96 : .04)*W + Math.sin(j*36)*W*.036;
        const yy = H*(.56+(j*7%13)*.024);
        ctx.globalAlpha=.13+(Math.sin(t+2*j)+1)*.09+p*.18;
        ctx.fillRect(xx,yy,kind==='grid'?3:1,kind==='grid'?1.7:9);
      }
    } else {
      const phase = kind==='clock' && f && f.beat===1 ? -t : t;
      for(let j=0;j<3;j++){
        ctx.beginPath();ctx.ellipse(x,y,r*(.6+j*.22),r*(kind==='orbit'?.3:.6+j*.22),j*.5,phase*.17+j,phase*.17+j+4.4);ctx.stroke();
      }
    }
  }
  return { draw, prepare, cache, enabled };
})();
