const fs=require('fs');
module.exports=async({p,rec,shot,url,wait})=>{
 const k=p.keyboard,save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.position={x:22,z:-6};save.angle=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);
 const kinds=(process.env.KINDS||'can,box,flamingo,ball').split(',');
 for(const kind of kinds){
  const spot=await p.evaluate(kind=>{const g=__ds.world.current.rig.scene.children.find(o=>o.children?.some(c=>c.name==='loose cone')),all=g.userData.all.filter(a=>a.k===kind);const n=all.map(a=>({x:a.x0,z:a.z0,d:Math.hypot(a.x0-20,a.z0+20),near:all.filter(b=>Math.hypot(b.x0-a.x0,b.z0-a.z0)<2.5).length})).sort((a,b)=>b.near-a.near||a.d-b.d)[+(0)];return {...n,count:all.length};},kind);
  console.log(kind,JSON.stringify(spot));
  // come at it from the street side, watch from the side
  const at=await p.evaluate(({x,z})=>{const g=__ds.game,d=g.data;for(let i=0;i<16;i++){const a=i*Math.PI/8,px=x-Math.sin(a)*4.5,pz=z-Math.cos(a)*4.5;let ok=true;for(let k=0;k<=8;k++){const u=x-Math.sin(a)*4.5*k/8,v=z-Math.cos(a)*4.5*k/8;if(__ds.clear&&!__ds.clear(u,v,.5))ok=false;}if(ok){d.position={x:px,z:pz};d.angle=a;g.look=Math.PI-a;g.tilt=.1;g.zoom=1.0;g.swung=-6;d.ride='foot';return a;}}return null;},spot);
  await wait(900);await rec('junk-'+kind,async()=>{await k.down('Shift');await k.down('w');await wait(1100);await k.up('w');await k.up('Shift');await wait(900);});
 }
};
