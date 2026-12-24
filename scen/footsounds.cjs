// Skating the way a thumb does it, on a phone. Pictures of every step, in one sheet.
const fs=require('fs');
module.exports=async({p,shot,url,wait,W,H})=>{
 const S=(f,a)=>p.evaluate(f,a),save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));Object.assign(save,JSON.parse(process.env.SAVE||'{}'),{ride:'foot',position:{x:-14,z:24},angle:Math.PI/2});
 await p.addInitScript(()=>{const old=AudioNode.prototype.connect;window.__taps=[];AudioNode.prototype.connect=function(d,...r){if(d instanceof AudioDestinationNode){const a=d.context.createAnalyser();a.fftSize=2048;old.call(this,a);window.__taps.push(a);}return old.call(this,d,...r);};});
 await p.goto(url);await S(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','on');},JSON.stringify(save));await p.reload();await wait(400);await p.getByRole('button',{name:'Continue'}).click();
 await p.waitForFunction(()=>window.__ds&&__ds.world.current&&document.querySelector('[class*=stick]'),null,{timeout:60000});await wait(500);
 await S(()=>{__ds.game.hour=+(new URLSearchParams(location.search).get('h')||16);const g=__ds.game;let n=0,t0=performance.now();const f=()=>{n++;requestAnimationFrame(f);};f();window.__fps=()=>{const q=n/((performance.now()-t0)/1000);n=0;t0=performance.now();return +q.toFixed(0);};});
 const cdp=await p.context().newCDPSession(p),pts={};const send=type=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:Object.entries(pts).map(([id,q])=>({x:q.x,y:q.y,id:+id}))});
 const down=async(id,x,y)=>{pts[id]={x,y};await send('Start');},move=async(id,x,y)=>{pts[id]={x,y};await send('Move');},up=async id=>{if(pts[id]){delete pts[id];await send('End');}};
 const place=(x,z,a,v=0)=>S(([x,z,a,v])=>{const g=__ds.game;g.stop();g.skate.clear();g.jump=0;g.data.position={x,z};g.data.angle=a;g.data.ride='skate';g.look=Math.PI-a;g.speed=v;},[x,z,a,v]);
 const state=()=>S(()=>{const g=__ds.game,s=g.skate;return {x:+g.player.x.toFixed(1),z:+g.player.z.toFixed(1),v:+g.speed.toFixed(1),air:s.airborne,title:s.title,lock:s.lock?s.railName:'',manual:s.manual,score:s.score,line:s.line,names:s.names.slice(),bail:s.bailed};});
 const until=(f,ms=5000)=>p.waitForFunction(f,null,{polling:'raf',timeout:ms}).catch(async()=>{console.log('never:',String(f).slice(0,80),JSON.stringify(await S(()=>({dialogs:[...document.querySelectorAll('[role=dialog]')].map(d=>(d.getAttribute('aria-label')||'')+' '+d.textContent.slice(0,120)),mode:document.querySelector('[data-mode]')?.dataset.mode,elapsed:__ds.game.data.elapsed,jump:__ds.game.jump,bail:__ds.game.skate.bailed}))));await shot('never');});

 const swipe=async(dx,dy,ms=60)=>{await down(2,bx,tail);for(let i=1;i<=3;i++){await wait(ms/3);await move(2,bx+dx*i/3,tail+dy*i/3);}};
 await S(()=>{window.__ear={on:false,peak:0,sum:0,n:0};const b=new Float32Array(2048);setInterval(()=>{if(!__ear.on)return;for(const a of __taps){a.getFloatTimeDomainData(b);for(const v of b){__ear.peak=Math.max(__ear.peak,Math.abs(v));__ear.sum+=v*v;__ear.n++;}}},30);});
 const hear=async(name,f)=>{await S(()=>Object.assign(__ear,{on:true,peak:0,sum:0,n:0}));await f();const r=await S(()=>{__ear.on=false;return {taps:__taps.length,peak:+(20*Math.log10(__ear.peak||1e-9)).toFixed(1),rms:+(10*Math.log10(__ear.sum/(__ear.n||1)||1e-12)).toFixed(1)};});console.log(name.padEnd(12),'peak',r.peak,'dB  average',r.rms,'dB  taps',r.taps);};
 console.log('music off',await S(()=>{let n=0;for(const v of Object.values(__ds.audio))if(v&&v.track&&v.channels){v.track.disconnect();n++;}return n;}));await S(()=>{__ds.game.hour=11;});const foot=(x,z,a)=>S(([x,z,a])=>{const g=__ds.game;g.stop();g.data.position={x,z};g.data.angle=a;g.data.ride='foot';g.look=Math.PI-a;},[x,z,a]);
 const stick=async(dx,dy,ms)=>{await down(1,80,H-80);await move(1,80+dx/2,H-80+dy/2);await move(1,80+dx,H-80+dy);await wait(ms);await up(1);};
 await foot(-14,24,Math.PI/2);await wait(1500);await hear('street',()=>wait(1500));
 for(const k of [1,2]){await foot(-14,24,Math.PI/2);await wait(500);await hear('walk '+k,()=>stick(0,-22,1700));await foot(-14,24,Math.PI/2);await wait(500);await hear('run '+k,()=>stick(0,-62,1900));}
 await foot(-14,24,Math.PI/2);await wait(400);await hear('jump',async()=>{await S(()=>__ds.game.jumpNow());await wait(1100);});
 await S(()=>{const g=__ds.game,v=g.data.van;v.x=-14;v.z=24;v.angle=Math.PI/2;g.stop();g.data.position={x:v.x,z:v.z};g.data.angle=v.angle;g.data.ride='van';g.wheel.place(v.x,v.z,v.angle);});await wait(700);
 await hear('van idle',()=>wait(1200));await hear('van go',()=>stick(0,-62,2200));await wait(900);console.log('where',JSON.stringify(await S(()=>({x:__ds.game.player.x,v:__ds.game.speed,ride:__ds.game.data.ride}))));
};
