// milliseconds of script per frame, by part, on foot / van / lift / crowd of awnings
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=45;save.position={x:22,z:-8};save.angle=1.57;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(2500);
 await p.evaluate(()=>{const w=__ds.world.current,g=__ds.game;window.__t={draw:0,tick:0,n:0,max:0,r:0};const d=w.draw.bind(w),k=g.tick.bind(g);w.draw=(...a)=>{const t=performance.now();d(...a);const q=performance.now()-t;__t.draw+=q;__t.n++;__t.max=Math.max(__t.max,q);};g.tick=(...a)=>{const t=performance.now();k(...a);__t.tick+=performance.now()-t;};const r=w.rig.r,o=r.render.bind(r);r.render=(...a)=>{const t=performance.now();o(...a);__t.r+=performance.now()-t;};});
 const go=async(name,ms=2600)=>{await p.evaluate(()=>{Object.assign(__t,{draw:0,tick:0,n:0,max:0,r:0});});const t=Date.now();await wait(ms);const q=await p.evaluate(()=>({...__t}));const s=(Date.now()-t)/1000;console.log(name.padEnd(16),(q.n/s).toFixed(0)+' fps | draw',(q.draw/q.n).toFixed(2),'(three',(q.r/q.n).toFixed(2)+') tick',(q.tick/q.n).toFixed(2),'worst',q.max.toFixed(1),'ms');};
 await go('standing');await p.keyboard.down('d');await go('running');await p.keyboard.up('d');
 await p.evaluate(()=>{const g=__ds.game;g.data.position={x:-128.3,z:-16.3};g.look=Math.PI-4.57;});await wait(1500);await go('by awnings');
 await p.evaluate(()=>{const g=__ds.game,v=g.data.van;g.data.position={x:v.x,z:v.z-2.1};g.look=0;g.swung=9;});await wait(900);await go('behind the van');
 await p.evaluate(()=>{const g=__ds.game,v=g.data.van;g.data.position={x:v.x,z:v.z};g.data.ride='van';g.data.angle=v.angle;g.wheel.place(v.x,v.z,v.angle);});await wait(2400);await p.keyboard.down('w');await go('driving');await p.keyboard.up('w');
 await p.evaluate(()=>{const g=__ds.game,l=g.lifts,o=l.offers[0];if(!o)return;const s=Math.sin(o.yaw),c=Math.cos(o.yaw),x=o.x+s*3.1,z=o.z+c*3.1;g.data.position={x,z};g.data.van={x,z,angle:0};g.wheel.place(x,z,0);});await wait(900);await go('with a rider');
};
