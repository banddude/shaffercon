// side view of the walk: start, run, curb down, curb up, stop. TILE: frames every STEP ms from the canvas
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const k=p.keyboard,save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));const [x,z,a]=(process.env.AT||'14,-5.2,1.57').split(',').map(Number);save.ride='foot';save.position={x,z};save.angle=a;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);
 // hold the camera at the side, whatever the game wants
 await p.evaluate(([x,z,a])=>{const g=__ds.game;g.data.position={x,z};g.data.angle=a;window.__cam=()=>{g.look=Math.PI-a-Math.PI/2*(+1);g.tilt=.0;g.zoom=.62;g.swung=9;};window.__hold=setInterval(window.__cam,4);},[x,z,a]);await wait(500);
 const n=+(process.env.N||18),step=+(process.env.STEP||83);const grab=async(name)=>{const c=await p.evaluate(()=>{const r=document.querySelector('canvas');return r.toDataURL('image/jpeg',.8);});fs.writeFileSync('out/'+name+'.jpg',Buffer.from(c.split(',')[1],'base64'));};
 // slow everything down so every picture is one real step of the game
 await k.down(process.env.KEY||'d');for(let i=0;i<n;i++){await wait(step);await shot('g'+String(i).padStart(2,'0'));if(i===n-5)await k.up(process.env.KEY||'d');}
 console.log(await p.evaluate(()=>JSON.stringify({x:__ds.game.player.x,z:__ds.game.player.z,look:__ds.game.look,sp:__ds.game.speed})));void grab;
};
