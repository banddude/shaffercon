// stand where a post is between the lens and the player, and see if the camera leans
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);
 const S=(process.env.SPOTS||'6,96,2.6').split(';').map(s=>s.split(',').map(Number));let i=0;
 for(const [x,z,a] of S){await p.evaluate(([x,z,a])=>{const g=__ds.game,d=g.data;d.position={x,z};d.angle=a;g.look=Math.PI-a;g.tilt=0;g.zoom=1;g.swung=0;d.elapsed=0;g.hour=15;},[x,z,a]);await wait(150);await shot('l'+i+'a');await wait(1900);await shot('l'+i+'b');i++;}
 // and a long run, to be sure it does not wobble: how fast does the view turn while running straight?
 const yaws=await p.evaluate(()=>new Promise(r=>{const g=__ds.game,c=__ds.world.current.rig.camera,o=[];let n=0;const f=()=>{const e=c.matrixWorld.elements;o.push(Math.atan2(e[8],e[10]));if(++n<240)requestAnimationFrame(f);else r(o);};g.data.position={x:-20,z:-31};g.data.angle=1.57;g.look=Math.PI-1.57;requestAnimationFrame(f);window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));}));
 await p.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'})));
 let worst=0,sum=0;for(let i=20;i<yaws.length;i++){const d=Math.abs(Math.atan2(Math.sin(yaws[i]-yaws[i-1]),Math.cos(yaws[i]-yaws[i-1])))*60;worst=Math.max(worst,d);sum+=d;}console.log('turn rate rad/s worst',worst.toFixed(2),'mean',(sum/220).toFixed(3));
};
