// film the van: speed, slide, ramp, crash, horn. PART=slide,ramp,crash,horn
const fs=require('fs');
module.exports=async({p,rec,shot,url,wait})=>{
 const k=p.keyboard,save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.position={x:22,z:-6};save.angle=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);
 const put=(x,z,a)=>p.evaluate(([x,z,a])=>{const g=__ds.game,d=g.data;d.ride='van';d.position={x,z};d.van={x,z,angle:a};d.angle=a;g.look=Math.PI-a;g.tilt=0;g.zoom=1;g.swung=9;g.stop();},[x,z,a]);
 const parts=(process.env.PART||'slide,ramp').split(',');
 const log=async n=>console.log(n,await p.evaluate(()=>{const g=__ds.game,w=g.wheel;return JSON.stringify({x:+w.x.toFixed(1),z:+w.z.toFixed(1),a:+(w.a*57.3).toFixed(0),v:+w.pace.toFixed(1),slip:+w.slip.toFixed(2),y:+w.y.toFixed(2),msg:g.message,money:g.data.money});}));
 for(const part of parts){
  if(part==='slide'){await put(22.7,-22,0);await wait(700);await rec('van-slide',async()=>{await k.down('w');await wait(1900);await log('fast');await k.down('d');await k.down('Space');await wait(750);await log('slide');await k.up('Space');await wait(300);await k.up('d');await wait(900);await log('out');await k.up('w');await wait(300);});}
  if(part==='ramp'){await put(6,-11,Math.PI/2);await wait(700);await rec('van-ramp',async()=>{await k.down('w');await wait(2300);await log('air');await wait(900);await k.up('w');await log('down');await wait(700);});await shot('ramp-end');}
  if(part==='crash'){await put(22.7,0,0);await wait(700);await rec('van-crash',async()=>{await k.down('w');await wait(1500);await k.down('a');await wait(900);await log('crash');await k.up('a');await k.up('w');await k.down('s');await wait(1300);await log('back');await k.up('s');await wait(300);});}
  if(part==='horn'){const at=await p.evaluate(()=>{const s=__ds.world.current.rig.scene,me=__ds.game.player;let best=null;const vis=[];s.traverse(o=>{if(o.isSkinnedMesh&&o.visible){const v=o.getWorldPosition(o.position.clone());vis.push([v.x,v.z]);}});return vis.slice(0,12);});console.log('people',JSON.stringify(at));await k.press('h');await wait(400);await shot('horn1');await wait(300);await shot('horn2');}
 }
};
