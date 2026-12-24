// stand on a corner and watch. AT="x,z,angle[,ride]" SECS=20
const fs=require('fs');
module.exports=async({p,rec,shot,url,wait})=>{
 const k=p.keyboard,save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8')),[x,z,a,ride]=(process.env.AT||'-39.5,76,0.4').split(',');save.ride='foot';save.position={x:+x,z:+z};save.angle=+a;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(1200);
 await p.evaluate(([x,z,a,ride,hour])=>{const g=__ds.game,d=g.data;d.ride=ride||'foot';d.position={x:+x,z:+z};d.angle=+a;if(ride==='van')d.van={x:+x,z:+z,angle:+a};g.look=Math.PI-(+a);g.tilt=+(0);g.zoom=1.6;g.swung=-60;g.hour=+(hour||15);},[x,z,a,ride,process.env.HOUR]);
 await wait(1500);const n=+(process.env.N||9),gap=+(process.env.GAP||1500);for(let i=0;i<n;i++){await shot('t'+i);await wait(gap);}
 console.log(await p.evaluate(()=>new Promise(r=>{let n=0,w=0,l=performance.now(),t=l;const f=()=>{const q=performance.now();w=Math.max(w,q-l);l=q;n++;if(q-t>2000)r('fps '+(n/2)+' worst '+w.toFixed(0)+' '+JSON.stringify({c:__ds.world.current.rig.r.info.render.calls}));else requestAnimationFrame(f);};requestAnimationFrame(f);})));
};
