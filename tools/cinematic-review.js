#!/usr/bin/env node
'use strict';
// Exercise the live renderer, with actual asset decoding, fresh local storage
// and fixed simulation steps. No gameplay state is written outside Chrome.
const {serveDir,launchChrome,AUTOPILOT} = require('./shot');
const path=require('path'), fs=require('fs');
const root=path.join(__dirname,'..');
const dir=path.join(root,'.gate-shots','cinematic');
fs.mkdirSync(dir,{recursive:true});
async function main(){
  const {srv,port}=await serveDir(root);
  const {cdp,cleanup}=await launchChrome();
  try {
    const {targetId}=await cdp.send('Target.createTarget',{url:'about:blank'});
    const {sessionId}=await cdp.send('Target.attachToTarget',{targetId,flatten:true});
    const send=(key,args={})=>cdp.send(key,args,sessionId);
    const ev=async expression=>{
      const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
      if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
      return r.result.value;
    };
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    await send('Runtime.enable');
    await send('Page.enable');
    const errors=[];
    cdp.on(m=>{if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description)});
    const viewport=(width,height)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<700});
    const save=(file,url)=>fs.writeFileSync(path.join(dir,file),Buffer.from(url.split(',')[1],'base64'));
    await viewport(412,775);
    await send('Page.navigate',{url:'http://127.0.0.1:'+port+'/index.html?skin=aetherfall&dev&touch'});
    for(let i=0;i<80;i++){
      if(await ev("typeof DEV !== 'undefined' && !!W"))break;
      await wait(100);
    }
    await wait(900);
    await ev('frame=()=>{}; ZONE_DEBUG=false;'+AUTOPILOT.replace('i % 7','window.frameIndex++ % 7')+'window.frameIndex=0;true');
    const launch=async(lvl,mode)=>{
      await ev(`resize();frameIndex=0;DEV.launch({level:${lvl},mode:'${mode}',starter:'fire',real:true,seed:'muse'});G.time=0;G.freeze=999;render();true`);
      await ev(`(async()=>{const rec=RealmView.prepare(regionIdx(G.level));await rec.im.decode();await document.fonts.ready;return true})()`);
      await wait(160);
      await ev(`__shotPlay(${lvl%3===0?6:2.8});G.freeze=999;render();true`);
      await wait(150);
    };
    const snap=()=>ev("render();canvas.toDataURL('image/png')");
    if(process.argv.includes('--boards')||process.argv.includes('--film'))await ev("SETTINGS.fx='full';true");
    save('title.png',await snap());
    if (process.argv.includes('--boards')) {
      // Three real render snapshots per realm, without DEV overlays.
      await ev("window.board=document.createElement('canvas');board.width=1236;board.height=775;true");
      for(let r=0;r<9;r++){
        for(let stage=0;stage<3;stage++){
          const lvl=1+r*3+stage;
          await launch(lvl,'junkie');
          if (!await ev(`render();board.getContext('2d').drawImage(canvas,${stage*412},0,412,775);RealmView.cache.size<=2 && !FRAME_ERR.n`))throw Error('stage '+lvl);
        }
        const id=await ev('REALM_ART['+r+'].id');
        save(id+'.jpg',await ev("board.toDataURL('image/jpeg',.94)"));
        console.log('Verified triptych',id);
      }
    } else if (process.argv.includes('--stress')) {
      const samples=[];
      await send('Emulation.setCPUThrottlingRate',{rate:3});
      for(const [width,height,level] of [[360,740,3],[667,375,6],[390,844,24],[1280,800,27],[412,775,1]]){
        await viewport(width,height);
        await wait(150);
        await launch(level,'junkie');
        await send('HeapProfiler.collectGarbage');
        const report=await ev(`(()=>{
          const frames=[];
          for(let i=0;i<90;i++) {
            const t=performance.now();__shotPlay(1/60);render();frames.push(performance.now()-t);
          }
          frames.sort((a,b)=>a-b);
          const images=Array.from(RealmView.cache.values());
          const decoded=images.reduce((sum,a)=>sum+a.im.naturalWidth*a.im.naturalHeight*4,0);
          const before=G.time;paused=true;render();render();paused=false;
          if(G.time!==before||FRAME_ERR.n||!images.length||images.length>2||images.some(a=>a.file.includes('-wide')!==(W>=H)))throw Error('orientation, pause or cache');
          return {level:G.level,w:W,h:H,images:images.length,decoded,median:frames[45],p95:frames[85]};
        })()`);
        report.heap=(await send('Runtime.getHeapUsage')).usedSize;
        samples.push(report);
        console.log(report);
      }
      await send('Emulation.setCPUThrottlingRate',{rate:1});
      // Fail one real request, then allow a retry. A late event from the
      // failed image must not replace a newer successfully decoded one.
      await send('Network.enable');
      await send('Network.setBlockedURLs',{urls:['*realms/Drowned.webp*']});
      await ev('window.failedSky=RealmView.prepare(2);true');
      await wait(500);
      if (!await ev('failedSky.failed && !RealmView.draw(2,false)'))throw Error('fallback');
      await send('Network.setBlockedURLs',{urls:[]});
      await ev('(async()=>{failedSky.retry=0;await RealmView.prepare(2).im.decode();return true})()');
      await wait(100);
      if(!await ev('failedSky.im.onload();RealmView.cache.get(2)!==failedSky && RealmView.cache.get(2).ready'))throw Error('late decode');
      fs.writeFileSync(path.join(dir,'stress.json'),JSON.stringify({cpu:3,frames:90,blockedImageFallback:true,samples},null,2)+'\n');
    } else if (process.argv.includes('--film')) {
      // 7 cuts at 30 fps, drawn to a single fixed-size contact frame.
      await ev('window.film=document.createElement("canvas"); film.width=1296;film.height=1248;true');
      let n=0;
      for (const pair of [[1,4],[2,5],[3,6],[7,10],[13,16],[19,22],[25,27]]) {
        for(let side=0;side<2;side++){
          const l=pair[side];
          await launch(l,'junkie');
          await ev(`if(!${side})window.take=[];frameIndex=0;DEV.launch({level:${l},mode:'junkie',starter:'fire',real:true,seed:'muse'});G.time=0;__shotPlay(${l%3===0?4:.9});true`);
          for(let i=0;i<84;i++){
            const url=await ev(`(()=>{__shotPlay(2/60);G.freeze=999;render();
              if(!${side}) {let tile=document.createElement('canvas');tile.width=412;tile.height=775;tile.getContext('2d').drawImage(canvas,0,0,412,775);take.push(tile);return null}
              const b=film.getContext('2d');b.fillStyle='#0a0e1b';b.fillRect(0,0,1296,1248);
              for(const [idx,x] of [[${pair[0]},20],[${pair[1]},658]]){
                b.fillStyle='#f2ecda';b.font='700 21px Orbitron';b.fillText(genFor(idx).name,x,42);
                b.drawImage(x===20?take[${i}]:canvas,x,66,618,1162);
              }
              return film.toDataURL('image/jpeg',.96)})()`);
            if(url)save('f'+(n++)+'.jpg',url);
          }
        }
      }
      // Finish with both wall modes at a wide aspect ratio.
      await viewport(1000,510); await wait(150);
      for(const [l,mode,y] of [[2,'classic',55],[5,'blaster',679]]){
        await launch(l,mode);
        if(mode==='classic')await ev('window.take=[];true');
        for(let i=0;i<84;i++){
          const url=await ev(`(()=>{__shotPlay(2/60);G.freeze=999;render();
            if(${y}===55){let tile=document.createElement('canvas');tile.width=1000;tile.height=510;tile.getContext('2d').drawImage(canvas,0,0,1000,510);take.push(tile);return null}
            const b=film.getContext('2d');b.fillStyle='#0a0e1b';b.fillRect(0,0,1296,1248);
            b.fillStyle='#f2ecda';b.font='700 21px Orbitron';
            b.fillText('BREAKER',98,39);b.fillText('BLASTER',98,663);
            b.drawImage(take[${i}],98,55,1100,561);b.drawImage(canvas,98,679,1100,561);
            return film.toDataURL('image/jpeg',.95)})()`);
          if(url)save('f'+(n++)+'.jpg',url);
        }
      }
      console.log('Frames:',n);
    } else {
      for(const [w,h] of [[412,775],[667,375],[1280,800],[360,740],[390,844]]) {
        await viewport(w,h); await wait(120);
        const levels=w===412 ? Array.from({length:27},(_,i)=>i+1) : w===667 ? [1,2,3,4,5,6,7,10,13,16,19,22,25] : [1,5,6,24];
        for (const level of levels) {
          const modes=level<=6 && w===412 ? ['junkie','classic','blaster'] : ['junkie'];
          for(const mode of modes){
            await launch(level,mode);
            if(!await ev('RealmView.cache.size<=2 && !!RealmView.cache.get(regionIdx(G.level))?.ready && !FRAME_ERR.n')) throw Error('cache or frame failure at '+level);
            save(w+'-'+mode+'-'+level+'.png',await snap());
          }
        }
        console.log(w+'×'+h+' verified '+levels.length+' levels');
      }
    }
    if(errors.length)throw Error(errors[0]);
  }finally{cleanup();srv.close()}
}
main().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
