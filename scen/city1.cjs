const fs=require('fs');
module.exports=async({p,rec,shot,url,wait})=>{
 const k=p.keyboard,save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.position={x:+(process.env.X||24),z:+(process.env.Z||-14)};save.angle=+(process.env.A||0);
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(1000);
 await shot('c0');
 await rec('city',async()=>{await wait(200);await k.down('w');await wait(1700);await k.down('d');await wait(700);await k.up('w');await wait(700);await k.up('d');await k.down('s');await wait(1100);await k.up('s');await k.down('a');await wait(900);await k.down('w');await wait(1200);await k.up('a');await k.down('Shift');await wait(1300);await k.press('Space');await wait(800);await k.up('w');await k.up('Shift');await wait(600);
  await p.mouse.move(600,300);await p.mouse.down();for(let i=0;i<20;i++){await p.mouse.move(600-i*14,300+i*3);await wait(16);}await p.mouse.up();await wait(500);});
 await shot('c1');
 console.log(JSON.stringify(await p.evaluate(()=>({pos:__ds.game.player,look:__ds.game.look,tilt:__ds.game.tilt}))));
 const fps=await p.evaluate(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;if(performance.now()-t>1500)r(Math.round(n/1.5));else requestAnimationFrame(f);};requestAnimationFrame(f);}));console.log('fps',fps);
};
