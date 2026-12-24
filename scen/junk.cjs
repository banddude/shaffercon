// run through the clutter and film it
const fs=require('fs');
module.exports=async({p,rec,shot,url,wait})=>{
 const k=p.keyboard,save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.position={x:22,z:-6};save.angle=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);
 // find a row of cones on a street and drive the van down it
 const spot=await p.evaluate(()=>{const g=__ds.world.current.rig.scene.children.find(o=>o.children?.some(c=>c.name==='loose cone'));const all=g?.userData.all;return all?all.filter(a=>a.k==='cone').slice(0,60).map(a=>[a.x0,a.z0]):[];});
 const row=(()=>{for(let i=0;i+6<spot.length;i++){const a=spot[i],b=spot[i+5];const d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(Math.abs(d-8.5)<.3)return [a,b];}return null;})();
 console.log('cones',spot.length,JSON.stringify(row));
 if(row){const [a,b]=row,l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,ang=Math.atan2(dx,dz);
  await p.evaluate(([x,z,ang])=>{const g=__ds.game,d=g.data;d.position={x,z};d.angle=ang;d.van={x,z,angle:ang};d.ride='van';g.look=Math.PI-ang;g.stop&&g.stop();},[a[0]-dx*9,a[1]-dz*9,ang]);await wait(900);
  await rec('junk',async()=>{await k.down('w');await wait(2600);await k.up('w');await wait(900);});await shot('j1');}
};
