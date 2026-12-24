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
 const swipe=async(dx,dy,ms=60)=>{await down(2,bx,tail);for(let i=1;i<=3;i++){await wait(ms/3);await move(2,bx+dx*i/3,tail+dy*i/3);}};
 await S(()=>{window.__hang=[];let since=0,clock=0,still=0;const f=()=>{const g=__ds.game,t=performance.now();if(g.skate.airborne){if(!since)since=t;if(t-since>2600&&!__hang.length)__hang.push({v:g.speed,z:g.player.z,x:g.player.x,jump:g.jump,time:g.time,span:g.skate.span,world:!!__ds.world.current});}else since=0;if(g.time===clock){if(!still)still=t;if(t-still>1500&&__hang.length<2)__hang.push({frozen:1,v:g.speed,time:g.time,world:!!__ds.world.current});}else{still=0;clock=g.time;}requestAnimationFrame(f);};f();});
 const dump=()=>S(()=>({hang:__hang,frame:[...(document.querySelector('[class*=frame]')?.children||[])].map(c=>c.className.toString().replace(/_[A-Za-z0-9]+/g,'').slice(0,26)+':'+c.textContent.slice(0,60)),jump:__ds.game.jump,time:__ds.game.time}));
 const T0=Date.now(),lim=+(process.env.FOR||70)*1000;let n=0,ok=0,miss=0;
 while(Date.now()-T0<lim){n++;const z=112+Math.random()*1.6,v=4.4+Math.random()*2;
  await place(83,z,0,v);await until(()=>__ds.game.player.z>115.2,3000);await down(2,bx,tail);await up(2);await wait(60+Math.random()*120);await swipe(46,(Math.random()-.5)*30,40+Math.random()*60);
  const got=await p.waitForFunction(()=>__ds.game.skate.lock||__ds.game.skate.bailed||!__ds.game.skate.airborne&&__ds.game.player.z>118||__hang.length,null,{polling:'raf',timeout:4000}).then(()=>1).catch(()=>0);
  const s=await state(),h=await S(()=>__hang.length);if(s.lock)ok++;else miss++;if(h||!got){console.log('CAUGHT',n,JSON.stringify(s),JSON.stringify(await dump()));await shot('never');break;}
  await up(2);if(n%3===0)await wait(300);}
 console.log(n,'runs',ok,'locked',miss,'not');
};
