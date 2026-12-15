'use strict';
// Single-line field cues borrow the breadcrumb. The event queue, timers,
// vibration, Field Guide and screen reader still receive the full message.
const FIELD_CUES = Object.freeze({
  'RECOVERY': 'PRESS THE ATTACK',
  'THE FLOCK STIRS!': 'RAID INCOMING · DODGE',
  'THEY BOLT!': 'SURGE · AIM AHEAD',
  'BOMB BRICKS': 'BOMBS BREAK NEARBY BRICKS',
  'SHELL ARMOR!': 'ARMOR · USE CHARGE',
  'SPECTRAL VEIL': 'VEIL · USE BASIC FIRE',
  'SENTINELS GUARD': 'BREAK THE GUARDS FIRST',
  'A RIFT COURIER!': 'INTERCEPT THE COURIER',
  'REINFORCEMENTS!': 'REINFORCEMENTS',
  'FINAL PUSH!': 'FINISH THE WAVE'
});
function fieldCue() {
  if (SKIN.id !== 'aetherfall' || !['play','serve'].includes(G.state)
      || paused || G.tip || G.reveal || G.prove || G.rush) return null;
  const a = G.announce;
  if (a) {
    if (a.hero && (G.state !== 'play' || !G.bricks.some(b=>!b.dead && !b.dormant))) return null;
    return { text: FIELD_CUES[a.name] || a.name, color: a.color, t:a.t, max:a.max };
  }
  return G.combatNotice;
}
function fieldTitle(cue,x,y,w) {
  const col = cue.color || UI.player;
  const t = fitLabel('◆ ' + cue.text, x,y, {size: W<560?11:13,min:9,weight:850,
    family:'system-ui',color:col,align:'left',maxW:w,zone:'topHud'});
  ctx.fillStyle=col;ctx.globalAlpha=.55;
  ctx.fillRect(x,y+8, Math.min(w,t.w)*Math.min(1,Math.max(0,cue.t/(cue.max||1))),1);
  ctx.globalAlpha=1;
  claimSurface(G.announce?'announceStrip':'combatNotice',t.x0,SAFE_T+y-7,t.w,15);
}
function markFieldSubjects(a) {
  const pred=TOAST_MARKS[a.name];
  if (!pred) return;
  ctx.save();
  ctx.strokeStyle=a.color; ctx.globalAlpha=.65; ctx.lineWidth=1.5;
  for(const b of G.bricks) if(!b.dead && !b.dormant && pred(b)){
    ctx.beginPath();ctx.arc(b.bx+G.fx,b.by+G.fy,Math.max(b.w,b.h)*.61,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();
}

// Visual history is bounded and tied to the stage. Nothing here is sampled
// by hit testing, damage, or the simulation's random stream.
const CinemaFX = (() => {
  const events=[];
  function emit(x,y,element,kind='hit',scale=1) {
    if (SKIN.id!=='aetherfall' || SETTINGS.reduceFlash || UI_SYS_STILL || effectsLevel()>=3) return;
    const fam = typeFamily(element) || 'storm';
    const major = kind==='surge'||kind==='finish'||kind==='phase';
    if (events.length >= 24) events.shift();
    events.push({x,y,fam,kind,scale,stamp:G.time,life:major?.74:kind==='break'?.38:.24,
      col:kind==='shield'?'#94f9ff':famInfo(fam).color});
  }
  function draw() {
    if (!events.length || SKIN.id!=='aetherfall' || SETTINGS.reduceFlash || UI_SYS_STILL || effectsLevel()>=3) return;
    const lean=effectsLevel()>=2;
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    for(let i=Math.max(0,events.length-(lean?4:14)); i<events.length;i++){
      const e=events[i], k=(G.time-e.stamp)/e.life;
      if (k<0 || k>=1) continue;
      const major=e.life>.5, r=(major?Math.min(W,H)*.47:e.kind==='break'?32:21)*e.scale;
      const d=(1-(1-k)**3)*r, alpha=(1-k)**1.5;
      ctx.save();ctx.translate(e.x,e.y);
      ctx.globalAlpha=alpha*(major?.52:.32);
      ctx.strokeStyle=ctx.fillStyle=e.col;ctx.lineWidth=major?2.6:1.4;
      const core=Math.min(50,r)*(.8+k);
      ctx.drawImage(glowDisc(e.col),-core,-core,core*2,core*2);
      if(major || e.fam==='tide'||e.kind==='shield'){
        for(let j=0;j<2;j++){
          ctx.beginPath();ctx.arc(0,0,d*(1-j*.23),0,Math.PI*2);ctx.stroke();
        }
      }
      const count=lean?4:major?16:7;
      for(let j=0;j<count;j++){
        ctx.save();ctx.rotate(j*Math.PI*2/count+e.stamp*1.27);
        const v=d*(.62+.38*Math.sin(j*31+e.stamp)**2);
        ctx.translate(v,0);ctx.globalAlpha=alpha*.72;
        ctx.beginPath();
        if(e.fam==='grove'){
          ctx.ellipse(0,0,4.5,1.65,k+j,0,Math.PI*2);ctx.fill();
        }else if(e.fam==='stone'||e.kind==='shield'){
          ctx.rotate(k*3+j);ctx.moveTo(-4,1);ctx.lineTo(1,-3);ctx.lineTo(3,2);ctx.closePath();ctx.fill();
        }else if(e.fam==='storm'){
          ctx.moveTo(-v*.47,0);ctx.lineTo(-4,2);ctx.lineTo(-5,-2);ctx.lineTo(1,0);ctx.stroke();
        }else if(e.fam==='ember'){
          ctx.moveTo(-7,0);ctx.lineTo(3,-1.7);ctx.lineTo(4,1);ctx.fill();
          ctx.fillStyle='#ffe3ab';ctx.fillRect(2,-.8,2,1.6);
        }else{
          ctx.arc(0,0,1+2*k,0,Math.PI*2);ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function engines(x,y,s,col,tilt,dim) {
    if(SKIN.id!=='aetherfall'||UI_SYS_STILL||SETTINGS.reduceShake||effectsLevel()>=2)return;
    ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
    const power=pathLvl('surge'), length=(G.megaT>0?1.7:.68)+power*.065;
    for (const dir of [-1,1]){
      ctx.save();ctx.translate(dir*s*.25,s*.18);
      ctx.globalCompositeOperation='lighter';ctx.fillStyle=col;
      for(let j=0;j<3;j++){
        const w=(3.2+.5*power)*(1-j*.27), h=s*length*(1-j*.22)*(1+.09*Math.sin(G.time*21+dir));
        ctx.globalAlpha=dim*(.18+j*.12); if(j===2)ctx.fillStyle='#fff2d6';
        ctx.beginPath();ctx.moveTo(-w,0);ctx.lineTo(w,0);
        ctx.quadraticCurveTo(w*.7,h*.23,dir*2+tilt*h*.4,h);ctx.closePath();ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function fissures(br,x,y) {
    if (SKIN.id!=='aetherfall' || !(br.hp < br.maxHp) || br.isBoss) return;
    ctx.save();ctx.translate(x,y);ctx.scale(br.w,br.h);
    ctx.beginPath();ctx.moveTo(-.25,-.46);ctx.lineTo(-.12,-.29);ctx.lineTo(-.2,-.19);ctx.lineTo(-.07,-.08);
    if (br.hp <= br.maxHp*.5) {
      ctx.moveTo(.41,.32);ctx.lineTo(.25,.19);ctx.lineTo(.33,.05);ctx.lineTo(.14,-.05);
    }
    ctx.lineWidth=.047;ctx.strokeStyle='#151327b0';ctx.stroke();
    ctx.translate(.015,0);ctx.lineWidth=.014;ctx.strokeStyle='#effbffcc';ctx.stroke();
    ctx.restore();
  }
  return {emit,draw,engines,fissures,reset(){events.length=0;}};
})();

function constellationStage(x,y,r,col,t) {
  ctx.save();ctx.translate(x,y);
  if (SETTINGS.reduceFlash || UI_SYS_STILL) t=0;
  ctx.strokeStyle=ctx.fillStyle=col;
  ctx.globalAlpha*=.45;
  for (let i=0;i<2;i++) {
    ctx.rotate((i?-.5:.15)*t);
    for(let j=0;j<12;j++){
      ctx.rotate(Math.PI/6);
      const d=r*(i?1:.86);
      ctx.lineWidth=j%3===0?1.5:.65;
      ctx.beginPath();ctx.arc(0,0,d,.04,.45);ctx.stroke();
      if(j%3===0) {
        ctx.beginPath();ctx.moveTo(d-5,0);ctx.lineTo(d,3);ctx.lineTo(d+6,0);ctx.lineTo(d,-3);ctx.fill();
      }
    }
  }
  ctx.restore();
}
