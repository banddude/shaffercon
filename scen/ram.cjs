// how does the van meet a hydrant? numbers first
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const k=p.keyboard,save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.position={x:22,z:-6};save.angle=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(700);
 const hyd=await p.evaluate(()=>__ds.world.current.rig.scene.getObjectByName('Street life').userData.wild.hydrants.map(h=>[h.x,h.z]));
 const best=await p.evaluate(hs=>{const o={d:0,nx:0,nz:0},out=[];for(const [x,z] of hs)for(let i=0;i<24;i++){const a=i*Math.PI/12;let ok=true;for(let d=3.2;d<12;d+=.5){const X=x-Math.sin(a)*d,Z=z-Math.cos(a)*d;__ds.footing(X,Z,o);if(!__ds.clear(X,Z,1.4)||o.d<1.4){ok=false;break;}}if(ok){out.push([x,z,a]);break;}}return out;},hyd);console.log('open',best.length,'of',hyd.length);
 for(const n of (process.env.HS||'0,1,2').split(',')){const [x,z,a]=best[+n];
  await p.evaluate(([x,z,a])=>{const g=__ds.game,d=g.data;d.ride='van';d.position={x,z};d.van={x,z,angle:a};d.angle=a;g.look=Math.PI-a;g.tilt=0;g.zoom=1;g.swung=9;g.hour=15;g.stop();window.__hit=[];const q=()=>{window.__hit.push([+g.wheel.hit.toFixed(2),+g.wheel.pace.toFixed(1),+g.player.x.toFixed(1),+g.player.z.toFixed(1)]);if(window.__hit.length<200)requestAnimationFrame(q);};q();},[x-Math.sin(a)*11,z-Math.cos(a)*11,a]);await wait(500);
  await k.down('w');await wait(1300);await shot('r'+n);await k.up('w');await wait(700);await shot('s'+n);
  console.log('hydrant',x.toFixed(1),z.toFixed(1),'a',(a*57.3).toFixed(0),JSON.stringify(await p.evaluate(()=>{const h=window.__hit,m=h.reduce((b,q)=>q[0]>b[0]?q:b,[0]);return {max:m,end:h[h.length-1],tally:__ds.game.log.tally,list:__ds.game.log.list};})));
 }
};
