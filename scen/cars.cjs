// drive into traffic, and jump over it on the board
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const k=p.keyboard,save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.position={x:22,z:-6};save.angle=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(1500);
 // find a moving car nearby and line up behind it / beside it
 const line=(mode)=>p.evaluate(mode=>{const g=__ds.game,d=g.data,rigs=g.rigs.filter(r=>r);const s=__ds.world.current.rig.scene;const c=rigs.map(r=>({...r})).sort((a,b)=>Math.hypot(a.x-g.player.x,a.z-g.player.z)-Math.hypot(b.x-g.player.x,b.z-g.player.z))[0];if(!c)return null;return c;},mode);
 console.log('rigs',JSON.stringify(await p.evaluate(()=>__ds.game.rigs.slice(0,3))));
 for(let n=0;n<3;n++){
  const c=await line('ram');if(!c){console.log('no car');await wait(900);continue;}
  await p.evaluate(c=>{const g=__ds.game,d=g.data,a=(c.a??c.angle??0);const s=Math.sin(a),q=Math.cos(a);const x=c.x+s*13,z=c.z+q*13;d.ride='van';d.position={x,z};d.van={x,z,angle:a+Math.PI};d.angle=a+Math.PI;g.look=Math.PI-d.angle;g.tilt=0;g.zoom=1;g.swung=9;g.hour=15;g.stop();window.__hit=[];const w=()=>{window.__hit.push(+g.wheel.hit.toFixed(2));if(window.__hit.length<240)requestAnimationFrame(w);};w();},c);
  await wait(60);await k.down('w');await wait(700);await shot('c'+n);await wait(450);await shot('e'+n);await k.up('w');await wait(700);console.log('max hit',await p.evaluate(()=>Math.max(...window.__hit)),await p.evaluate(()=>JSON.stringify({t:__ds.game.log.tally,l:__ds.game.log.list})));
 }
};
