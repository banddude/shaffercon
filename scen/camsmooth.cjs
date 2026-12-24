// walk a long loop through yards and alleys and measure how much the lens jumps from one frame to the next
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const bad=[];p.on('pageerror',e=>bad.push(String(e.stack||e).slice(0,300)));
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=60;save.position={x:29,z:-6};save.angle=1.2;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(700);
 const out=await p.evaluate(async()=>{const g=__ds.game,w=__ds.world.current,c=w.rig.camera,k=g.tick.bind(g);let t=0,turn=0,h=1.2;const rows=[];let last=null,big=[];
  g.tick=(dt,x,z)=>{dt=Math.min(dt,.05);t+=dt;turn-=dt;if(turn<0){turn=1.2+Math.random()*2.2;h+=(Math.random()-.5)*2.6;}g.run=true;k(dt,Math.sin(h),Math.cos(h));if(Math.floor(t/9)!==Math.floor((t-dt)/9)){const s=[[50,3],[23,-53],[66,7],[2,-42],[-17,-8],[98,-9]][Math.floor(t/9)%6];g.data.position={x:s[0],z:s[1]};last=null;g.swung=9;}};
  const end=performance.now()+38000;let n=0,pt=performance.now();while(performance.now()<end){await new Promise(requestAnimationFrame);const now=performance.now(),dt=Math.min(.1,(now-pt)/1000);pt=now;const P=c.position.clone(),q=c.quaternion.clone(),me=[g.player.x,g.player.z];if(last){const v=P.distanceTo(last.P)/Math.max(.008,dt),a=2*Math.acos(Math.min(1,Math.abs(q.dot(last.q))))/Math.max(.008,dt);rows.push([v,a]);if(v>22||a>7)big.push([t.toFixed(1),v.toFixed(0),a.toFixed(1),me.map(x=>x.toFixed(1)).join('/')]);}last={P,q};n++;}
  rows.sort((a,b)=>a[0]-b[0]);const sp=rows.map(r=>r[0]),an=rows.map(r=>r[1]).sort((a,b)=>a-b),at=(l,f)=>l[Math.floor(l.length*f)].toFixed(2);return {n,speed:[at(sp,.5),at(sp,.95),at(sp,.99),at(sp,.999)],turn:[at(an,.5),at(an,.95),at(an,.99),at(an,.999)],big:big.slice(0,14)};});
 console.log(JSON.stringify(out));console.log('bad',JSON.stringify(bad));await shot('a');
};
