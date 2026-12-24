// give somebody a lift with real steering: a simple driver that follows the dots on the road
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(500);
 await p.evaluate(()=>{const g=__ds.game,v=g.data.van;g.data.ride='van';g.data.position={x:v.x,z:v.z};g.data.angle=v.angle;g.wheel.place(v.x,v.z,v.angle);g.hour=15;});await wait(2600);
 const res=await p.evaluate(async([ms,who])=>{
  const g=__ds.game,l=g.lifts,o=(who&&l.offers.find(o=>o.who.id===who))||l.offers[0],s=Math.sin(o.yaw),c=Math.cos(o.yaw),x=o.x+s*3.1,z=o.z+c*3.1,a=Math.atan2(c,-s);g.data.position={x,z};g.data.angle=a;g.data.van={x,z,angle:a};g.wheel.place(x,z,a);g.look=Math.PI-a;g.speed=0;
  await new Promise(r=>setTimeout(r,500));if(!l.ride)return 'nobody got in';const out={who:l.ride.who.id,to:l.ride.to.id,par:l.ride.par,far:Math.round(l.ride.far),log:[]};const keys={};
  const key=(k,on)=>{if(!!keys[k]===on)return;keys[k]=on;window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:k,key:k,bubbles:true}));document.activeElement?.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:k,key:k,bubbles:true}));};
  const t0=performance.now();let last='',replans=0,first=null;
  // Push the stick toward the dots, the way a thumb does.
  const tick=g.tick.bind(g);let want=null;g.tick=(dt,x,z)=>{tick(dt,want?want.x:x,want?want.z:z);};
  while(performance.now()-t0<ms){await new Promise(r=>setTimeout(r,60));if(!l.ride){out.time=((performance.now()-t0)/1000).toFixed(1);out.stars=g.log.lifts.stars;break;}
   if(g.trail!==first){replans++;first=g.trail;}
   const q=g.trail[0]??l.ride.to,dx=q.x-g.player.x,dz=q.z-g.player.z,d=Math.hypot(dx,dz)||1,end=Math.hypot(l.ride.to.x-g.player.x,l.ride.to.z-g.player.z);{const h=g.data.angle,to=Math.atan2(dx,dz),off=Math.atan2(Math.sin(to-h),Math.cos(to-h)),stuck=performance.now()-(window.__mv??=performance.now())>1400&&Math.abs(g.wheel.pace)<.6;if(Math.abs(g.wheel.pace)>1)window.__mv=performance.now();
    // Turn around like a person: swing the nose, and back off a wall when you hit one.
    if(stuck)window.__back=performance.now()+900;const back=performance.now()<(window.__back||0),aim=back?h+Math.PI+Math.sign(off)*.5:h+Math.max(-1.25,Math.min(1.25,off));// Ease off before a corner.
    const nx=g.trail[1],turn=nx?Math.abs(Math.atan2(Math.sin(Math.atan2(nx.x-q.x,nx.z-q.z)-to),Math.cos(Math.atan2(nx.x-q.x,nx.z-q.z)-to))):0,v=g.wheel.pace,cap=Math.min(back?4:14,Math.abs(off)>.8?4.5:Math.abs(off)>.35?8:14,turn>.5&&d<22?3.5+d*.42:14,3+end*.5),mag=v>cap+1.5?0:v>cap?.25:1;
    if(v>cap+4&&!back)want={x:-Math.sin(h),z:-Math.cos(h)};else want=end<7?{x:0,z:0}:{x:Math.sin(aim)*mag,z:Math.cos(aim)*mag};if(g.wheel.hit>.14)window.__hits=(window.__hits||0)+1;}
   const k=Math.round((performance.now()-t0)/3000);if(k!==last){last=k;out.log.push([Math.round(end),+g.wheel.pace.toFixed(1),g.trail.length,+l.ride.mood.toFixed(1)].join('/'));}}
  g.tick=tick;out.replans=replans;out.hits=window.__hits||0;if(l.ride)out.stuck={x:g.player.x,z:g.player.z,to:l.ride.to};return out;
 },[Number(process.env.LONG||30000),process.env.WHO||'']).catch(e=>String(e).slice(0,300));
 console.log(JSON.stringify(res));await wait(500);await shot('d9');
};
