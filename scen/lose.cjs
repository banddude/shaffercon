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
 const lose=()=>S(()=>{const r=__ds.world.current.rig.r;r.getContext().getExtension('WEBGL_lose_context').loseContext();});
 const look=async t=>console.log(t,JSON.stringify(await state()),JSON.stringify(await S(()=>({w:!!__ds.world.current,time:+__ds.game.time.toFixed(2),jump:+__ds.game.jump.toFixed(2),ride:__ds.game.data.ride,surface:!!document.querySelector('[aria-label="Skating gestures"]'),status:document.querySelector('[role=status]')?.textContent?.slice(0,60)}))));
 for(const when of ['before','air','after']){
  await place(83,113,0,5);await until(()=>__ds.game.player.z>115.2,3000);if(when==='before')await lose();await down(2,bx,tail);await up(2);if(when==='air')await lose();await wait(100);await swipe(46,0);if(when==='after')await lose();
  for(let k=0;k<9;k++){await look(when+' '+k);await wait(k<4?250:900);}await up(2);await look(when+' end');await shot('lost-'+when);await wait(1500);}
};
