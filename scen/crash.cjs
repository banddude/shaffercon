// Skating the way a thumb does it, on a phone. Pictures of every step, in one sheet.
const fs=require('fs');
module.exports=async({p,shot,url,wait,W,H})=>{
 const S=(f,a)=>p.evaluate(f,a),save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));Object.assign(save,JSON.parse(process.env.SAVE||'{}'),{ride:'skate',position:{x:10,z:-11},angle:Math.PI/2});
 await p.goto(url);await S(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);await p.getByRole('button',{name:'Continue'}).click();
 await p.waitForFunction(()=>window.__ds&&__ds.world.current&&document.querySelector('[aria-label="Skating gestures"]'),null,{timeout:60000});await wait(500);
 await S(()=>{__ds.game.hour=+(new URLSearchParams(location.search).get('h')||16);const g=__ds.game;let n=0,t0=performance.now();const f=()=>{n++;requestAnimationFrame(f);};f();window.__fps=()=>{const q=n/((performance.now()-t0)/1000);n=0;t0=performance.now();return +q.toFixed(0);};});
 await S(()=>{window.__ring=[];window.__hang=null;const g=__ds.game,st=g.skate,t0=performance.now(),put=s=>{__ring.push(((performance.now()-t0)/1000).toFixed(3)+' '+s);if(__ring.length>70)__ring.shift();};
  const from=()=>(new Error().stack||'').split('\n').slice(3,7).map(l=>l.trim().replace(/\(?http.*main\.js:/,'@').replace(/at /,'')).join(' < ');
  for(const [o,k] of [[g,'stop'],[g,'board'],[g,'toggleRide'],[g,'jumpNow'],[st,'pick'],[st,'clear'],[st,'land'],[st,'slam'],[st,'late'],[g,'save']]){const f=o[k];if(!f)continue;o[k]=function(...a){if(k!=='save')put(k+'('+a.filter(x=>typeof x==='number').map(x=>+x.toFixed(2)).join(',')+') ride '+g.data.ride+' z '+g.player.z.toFixed(2)+' v '+g.speed.toFixed(2)+' jump '+(+g.jump).toFixed(2)+(k==='stop'||k==='clear'?' '+from():''));return f.apply(this,a);};}
  let last=0,lt=-1,same=0,prev=0;const f=now=>{const j=g.jump;if(st.airborne&&g.time===lt){same++;}else same=0;if(st.airborne&&Math.abs(now-prev)<1)put('tiny frame '+(now-prev));prev=now;lt=g.time;
   if(!__hang&&(same>25||st.airborne&&g.data.ride!=='skate')){__hang={at:((performance.now()-t0)/1000).toFixed(3),same,ride:g.data.ride,jump:j,time:g.time,v:g.speed,slowed:st.slowed,span:st.span,world:!!__ds.world.current,hidden:document.hidden,ops:__ds.ops.mode,talk:!!__ds.ops.talk,panel:__ds.ops.panel,frame:[...(document.querySelector('[class*=frame]')?.children||[])].map(c=>c.className.toString().replace(/_[A-Za-z0-9]+/g,'').slice(0,22)+':'+c.textContent.slice(0,50)),ring:__ring.slice()};}
   requestAnimationFrame(f);};requestAnimationFrame(f);});
 const cdp=await p.context().newCDPSession(p),pts={};const send=type=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:Object.entries(pts).map(([id,q])=>({x:q.x,y:q.y,id:+id}))});
 const down=async(id,x,y)=>{pts[id]={x,y};await send('Start');},move=async(id,x,y)=>{pts[id]={x,y};await send('Move');},up=async id=>{if(pts[id]){delete pts[id];await send('End');}};
 const place=(x,z,a,v=0)=>S(([x,z,a,v])=>{const g=__ds.game;g.stop();g.skate.clear();g.jump=0;g.data.position={x,z};g.data.angle=a;g.data.ride='skate';g.look=Math.PI-a;g.speed=v;},[x,z,a,v]);
 const state=()=>S(()=>{const g=__ds.game,s=g.skate;return {x:+g.player.x.toFixed(1),z:+g.player.z.toFixed(1),v:+g.speed.toFixed(1),air:s.airborne,title:s.title,lock:s.lock?s.railName:'',manual:s.manual,score:s.score,line:s.line,names:s.names.slice(),bail:s.bailed};});
 const until=(f,ms=5000)=>p.waitForFunction(f,null,{polling:'raf',timeout:ms}).catch(async()=>{console.log('never:',String(f).slice(0,80),JSON.stringify(await S(()=>({dialogs:[...document.querySelectorAll('[role=dialog]')].map(d=>(d.getAttribute('aria-label')||'')+' '+d.textContent.slice(0,120)),mode:document.querySelector('[data-mode]')?.dataset.mode,elapsed:__ds.game.data.elapsed,jump:__ds.game.jump,bail:__ds.game.skate.bailed}))));await shot('never');});
 const b=await p.locator('[aria-label="Skating gestures"] > div').boundingBox(),q=await p.locator('button[aria-label="Push"]').boundingBox();const bx=b.x+b.width/2,tail=b.y+b.height*.74,px=q.x+q.width/2,py=q.y+q.height/2;console.log('deck',JSON.stringify(b),'push',JSON.stringify(q));
 const swipe=async(dx,dy,ms=60)=>{await down(2,bx,tail);for(let i=1;i<=3;i++){await wait(ms/3);await move(2,bx+dx*i/3,tail+dy*i/3);}};
 const T0=Date.now(),lim=+(process.env.FOR||60)*1000;let n=0,pops=0;
 while(Date.now()-T0<lim){n++;await place(83,114+Math.random()*2,0,4.6+Math.random()*.7);await until(()=>__ds.game.skate.bailed,3000);const hold=Math.random()*1900;await wait(hold);if(Math.random()<.7){await down(2,bx,tail);await up(2);await wait(100);}await swipe(46,0);
  await wait(300);const s=await state();if(s.air)pops++;await wait(1500);const h=await S(()=>__hang);if(h){console.log('CAUGHT',n,Math.round(hold),JSON.stringify(await state()),JSON.stringify(h,null,1));await shot('never');break;}await up(2);}
 console.log(n,'crashes',pops,'pops');
};
