// Skating the way a thumb does it, on a phone. Pictures of every step, in one sheet.
const fs=require('fs');
module.exports=async({p,shot,url,wait,W,H})=>{
 const S=(f,a)=>p.evaluate(f,a),save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));Object.assign(save,JSON.parse(process.env.SAVE||'{}'),{ride:'skate',position:{x:10,z:-11},angle:Math.PI/2});
 await p.goto(url);await S(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);await p.getByRole('button',{name:'Continue'}).click();
 await p.waitForFunction(()=>window.__ds&&__ds.world.current&&document.querySelector('[aria-label="Skating gestures"]'),null,{timeout:60000});await wait(500);
 await S(()=>{__ds.game.hour=+(new URLSearchParams(location.search).get('h')||16);const g=__ds.game;let n=0,t0=performance.now();const f=()=>{n++;requestAnimationFrame(f);};f();window.__fps=()=>{const q=n/((performance.now()-t0)/1000);n=0;t0=performance.now();return +q.toFixed(0);};});
 const cdp=await p.context().newCDPSession(p),pts={};const send=type=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:Object.entries(pts).map(([id,q])=>({x:q.x,y:q.y,id:+id}))});
 const down=async(id,x,y)=>{pts[id]={x,y};await send('Start');},move=async(id,x,y)=>{pts[id]={x,y};await send('Move');},up=async id=>{if(pts[id]){delete pts[id];await send('End');}};
 const place=(x,z,a,v=0)=>S(([x,z,a,v])=>{const g=__ds.game;g.stop();g.skate.clear();g.jump=0;g.data.position={x,z};g.data.angle=a;g.data.ride='skate';g.look=Math.PI-a;g.speed=v;},[x,z,a,v]);
 const state=()=>S(()=>{const g=__ds.game,s=g.skate;return {x:+g.player.x.toFixed(1),z:+g.player.z.toFixed(1),v:+g.speed.toFixed(1),air:s.airborne,title:s.title,lock:s.lock?s.railName:'',manual:s.manual,score:s.score,line:s.line,names:s.names.slice(),bail:s.bailed};});
 const until=(f,ms=5000)=>p.waitForFunction(f,null,{polling:'raf',timeout:ms}).catch(async()=>{console.log('never:',String(f).slice(0,80),JSON.stringify(await S(()=>({dialogs:[...document.querySelectorAll('[role=dialog]')].map(d=>(d.getAttribute('aria-label')||'')+' '+d.textContent.slice(0,120)),mode:document.querySelector('[data-mode]')?.dataset.mode,elapsed:__ds.game.data.elapsed,jump:__ds.game.jump,bail:__ds.game.skate.bailed}))));await shot('never');});
 const b=await p.locator('[aria-label="Skating gestures"] > div').boundingBox(),q=await p.locator('button[aria-label="Push"]').boundingBox();const bx=b.x+b.width/2,tail=b.y+b.height*.74,px=q.x+q.width/2,py=q.y+q.height/2;console.log('deck',JSON.stringify(b),'push',JSON.stringify(q));
 await S(()=>{let s=+7;window.__rnd=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};});
 const seed=+(process.env.SEED||7);await S(n=>{for(let i=0;i<n*13;i++)__rnd();},seed);
 for(let k=0;k<12;k++){
  // Roll for a second and a half from somewhere random, the way a player would, and look.
  const from=await S(()=>{const g=__ds.game,c=__ds.clear;for(let t=0;t<4000;t++){const x=-150+300*__rnd(),z=-120+260*__rnd(),a=Math.floor(__rnd()*4)*Math.PI/2+(__rnd()-.5)*.5;let ok=true;for(let d=0;d<9;d+=.5)if(!c(x+Math.sin(a)*d,z+Math.cos(a)*d,.5,false)){ok=false;break;}
    // Close to something solid on at least one side: that is where cameras get stuck.
    if(ok&&[1,-1].some(s=>!c(x+Math.cos(a)*s*2.2,z-Math.sin(a)*s*2.2,.3,false)))return [x,z,a];}return [0,0,0];});
  await place(from[0],from[1],from[2],4.5);await wait(1500);await shot('c'+String(k).padStart(2,'0'));console.log(k,from.map(v=>v.toFixed(1)).join(' '));}
};
