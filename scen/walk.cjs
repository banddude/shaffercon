const fs=require('fs');
module.exports=async({p,rec,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.position={x:93,z:-3.5};
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 const t0=Date.now();await p.getByRole('button',{name:'Continue'}).click();
 await p.waitForFunction(()=>window.__ds&&__ds.world.current&&document.querySelector('canvas')&&!document.querySelector('[role=status]'),null,{timeout:60000});console.log('open ms',Date.now()-t0);
 await wait(1200);const st=await p.evaluate(()=>({mode:__ds.ops.mode,panel:__ds.ops.panel,talk:!!__ds.ops.talk,pos:__ds.game.player}));console.log(JSON.stringify(st));
 const gl=await p.evaluate(()=>{const g=document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER);});console.log(gl);
 await shot('walk0');
 const k=p.keyboard;
 await rec('walk',async()=>{
  await wait(400);await k.down('w');await wait(1800);await k.down('d');await wait(900);await k.up('w');await wait(1100);await k.up('d');await wait(700);
  await k.down('a');await wait(1300);await k.up('a');await k.down('s');await wait(1300);await k.up('s');await wait(900);
 });
 await shot('walk1');
 const fps=await p.evaluate(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;if(performance.now()-t>2000)r(n/2);else requestAnimationFrame(f);};requestAnimationFrame(f);}));console.log('fps',fps);
};
