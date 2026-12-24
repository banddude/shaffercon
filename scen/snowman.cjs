// find the closest inflatable snowman, look at him, run into him
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const bad=[];p.on('pageerror',e=>bad.push(String(e.stack||e).slice(0,300)));
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=60;save.position={x:29,z:-6};save.angle=1.2;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(700);
 const near=await p.evaluate(()=>{const g=__ds.game;Object.defineProperty(g,'rain',{get:()=>0,configurable:true});g.hour=16;let all=null;__ds.world.current.rig.scene.traverse(o=>{if(o.userData.all)all=o.userData.all;});const n={};for(const t of all)n[t.k]=(n[t.k]||0)+1;const s=all.filter(t=>t.k==='snowman').sort((a,b)=>Math.hypot(a.x-g.player.x,a.z-g.player.z)-Math.hypot(b.x-g.player.x,b.z-g.player.z));return {n,s:s.slice(0,8).map(t=>[t.x,t.z,t.yaw])};});
 console.log(JSON.stringify(near));
 for(const i of [0,4,3]){const [x,z,a]=near.s[i];await p.evaluate(([x,z,a])=>{const g=__ds.game;g.data.position={x:x+Math.sin(a)*2.6,z:z+Math.cos(a)*2.6};g.data.angle=a+Math.PI;g.look=-a+.95;g.tilt=-.05;g.zoom=.9;g.swung=0;},[x,z,a]);await wait(1500);await shot('s'+[0,4,3].indexOf(i));}
 await p.evaluate(()=>{const g=__ds.game;const k=g.tick.bind(g);const a=g.data.angle;let n=0;g.tick=(dt,x,z)=>{n+=dt;g.run=n<1.1;k(dt,n<.75?Math.sin(a):0,n<.75?Math.cos(a):0);};});await wait(620);await shot('s3');await wait(260);await shot('s4');await wait(300);await shot('s5');
 console.log('bad',JSON.stringify(bad));
};
