// somebody yells Taxi, gets in, rides across town, gets out and says something. TWICE=1 does a second one at night.
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(700);
 const who=process.env.WHO||'';
 await p.evaluate(()=>{const g=__ds.game,v=g.data.van;g.data.ride='van';g.data.position={x:v.x,z:v.z};g.data.angle=v.angle;g.wheel.place(v.x,v.z,v.angle);g.hour=15;});await wait(1800);
 const st=()=>p.evaluate(()=>{const l=__ds.game.lifts,g=__ds.game;return {on:l.on,offers:l.offers.map(o=>o.who.id+' '+Math.round(Math.hypot(o.x-g.player.x,o.z-g.player.z))),ride:l.ride&&{who:l.ride.who.id,to:l.ride.to.id,left:+l.ride.left.toFixed(1),par:l.ride.par,mood:+l.ride.mood.toFixed(2)},money:g.data.money,lifts:g.log.lifts};});
 console.log(JSON.stringify(await st()));
 // Roll up to the closest one, a van length back down the street.
 const put=back=>p.evaluate(([back,who])=>{const g=__ds.game,l=g.lifts,o=(who&&l.offers.find(o=>o.who.id===who))||l.offers[0],s=Math.sin(o.yaw),c=Math.cos(o.yaw),x=o.x+s*3.1-c*back,z=o.z+c*3.1+s*back,a=Math.atan2(c,-s);g.data.position={x,z};g.data.angle=a;g.data.van={x,z,angle:a};g.wheel.place(x,z,a);g.look=Math.PI-a;g.speed=0;},[back,who]);
 await put(17);await wait(900);await shot('r0');await put(1.5);await wait(420);await shot('r1');await wait(900);await shot('r2');
 const s1=await st();console.log(JSON.stringify(s1.ride));await wait(1800);await shot('r6');const go=async()=>{const b=p.getByRole('button',{name:/Go$/});await b.first().click();const t=Date.now();let n=0;while(Date.now()-t<Number(process.env.LONG||26000)){await wait(250);const q=await st();if(n++===(process.env.TRAIL?-1:12))await shot('r3');if(!q.ride){console.log('there in',((Date.now()-t)/1000).toFixed(1),'s',JSON.stringify(q.lifts),q.money);return true;}}console.log('still going',JSON.stringify((await st()).ride));return false;};
 await go();await wait(700);await shot('r4');await wait(2200);await shot('r5');
};
