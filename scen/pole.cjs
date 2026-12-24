// stand where a post is between the lens and the player, and see if the camera leans
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);
 const S=(process.env.SPOTS||'6,96,2.6').split(';').map(s=>s.split(',').map(Number));let i=0;
 for(const [x,z,a] of S){await p.evaluate(([x,z,a])=>{const g=__ds.game,d=g.data;d.position={x,z};d.angle=a;g.look=Math.PI-a;g.tilt=0;g.zoom=1;g.swung=0;d.elapsed=0;g.hour=15;},[x,z,a]);await wait(150);await shot('l'+i+'a');await wait(1900);await shot('l'+i+'b');i++;}
 // long runs down the sidewalk: how fast does the view turn, and does it wobble?
 for(const [x,z,a] of (process.env.RUNS||'-20,-31,1.57;22,-8,0;40,-23,1.57;6,96,2.6;-60,-90,3.1').split(';').map(s=>s.split(',').map(Number))){
  await p.evaluate(([x,z,a])=>{const g=__ds.game,d=g.data;d.position={x,z};d.angle=a;g.look=Math.PI-a;g.tilt=0;g.zoom=1;g.swung=9;d.elapsed=0;},[x,z,a]);await wait(300);
  const rec=p.evaluate(()=>new Promise(r=>{const g=__ds.game,c=__ds.world.current.rig.camera,o=[];const t0=performance.now();const f=()=>{const e=c.matrixWorld.elements,q=g.data.position;o.push([Math.atan2(e[8],e[10]),q.x,q.z,g.look]);if(performance.now()-t0<5200)requestAnimationFrame(f);else r(o);};requestAnimationFrame(f);}));
  await p.keyboard.down('KeyW');const o=await rec;await p.keyboard.up('KeyW');
  let worst=0,flips=0,last=0,path=0,over=0;for(let i=1;i<o.length;i++){const d=Math.atan2(Math.sin(o[i][0]-o[i-1][0]),Math.cos(o[i][0]-o[i-1][0]))*60;path+=Math.hypot(o[i][1]-o[i-1][1],o[i][2]-o[i-1][2]);worst=Math.max(worst,Math.abs(d));if(Math.abs(d)>.12){if(last&&Math.sign(d)!==last)flips++;last=Math.sign(d);}if(Math.abs(d)>1)over++;}
  console.log('run',x,z,'path',path.toFixed(1),'m, fastest turn',worst.toFixed(2),'rad/s, reversals',flips,'frames over 1 rad/s',over,'of',o.length);
 }
};
