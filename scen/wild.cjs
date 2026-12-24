// pigeons, a hydrant and the helicopter
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const k=p.keyboard,save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.position={x:22,z:-6};save.angle=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(700);
 const put=(x,z,a,ride='foot',hour=15,zoom=1)=>p.evaluate(([x,z,a,ride,hour,zoom])=>{const g=__ds.game,d=g.data;d.ride=ride;d.position={x,z};d.angle=a;if(ride==='van')d.van={x,z,angle:a};g.look=Math.PI-a;g.tilt=0;g.zoom=zoom;g.swung=9;g.hour=hour;g.stop();},[x,z,a,ride,hour,zoom]);
 const info=await p.evaluate(()=>{const w=__ds.world.current.rig.scene.getObjectByName('Street life').userData.wild;return {flocks:w.flocks.map(f=>[+f.x.toFixed(1),+f.z.toFixed(1),f.birds.length]),hyd:w.hydrants.map(h=>[+h.x.toFixed(1),+h.z.toFixed(1)])};});console.log('flocks',info.flocks.length,JSON.stringify(info.flocks.slice(0,40)),'hydrants',info.hyd.length,JSON.stringify(info.hyd.slice(0,12)));
 const f=info.flocks[+(process.env.F||0)];await put(f[0]+4.5,f[1]+3.5,Math.atan2(-4.5,-3.5),'foot',15,.7);await wait(900);await shot('w0');await wait(1200);await shot('w1');
 await k.down('w');await wait(520);await shot('w2');await wait(260);await shot('w3');await k.up('w');await wait(500);await shot('w4');
 // drive at a hydrant from the open side
 const h=info.hyd[+(process.env.H||0)];const from=await p.evaluate(([x,z])=>{for(let i=0;i<24;i++){const a=i*Math.PI/12;let ok=true;for(let d=2.6;d<9;d+=.4)if(!__ds.clear(x-Math.sin(a)*d,z-Math.cos(a)*d,1.3))ok=false;if(ok)return a;}return 0;},h);
 await put(h[0]-Math.sin(from)*8.5,h[1]-Math.cos(from)*8.5,from,'van',15,1);await wait(700);await k.down('w');await wait(1100);await shot('w5');await k.up('w');await wait(900);await shot('w6');await wait(900);await shot('w7');
 console.log(await p.evaluate(()=>JSON.stringify({tally:__ds.game.log.tally,list:__ds.game.log.list})));
 await put(h[0]-Math.sin(from)*3.5,h[1]-Math.cos(from)*3.5,from,'foot',15,1);await wait(500);await k.down('w');await wait(420);await k.up('w');await wait(250);await shot('w8');
 // the helicopter
 await put(22,-6,2.6,'foot',22.5,1.5);await p.evaluate(()=>{const w=__ds.world.current.rig.scene.getObjectByName('Street life').userData.wild;w.lit=1;w.spot.set(28,0,-16);w.goal.set(26,0,-20);w.heli.position.set(40,30,-28);__ds.game.tilt=-.25;});await wait(1200);await shot('w9');await wait(1500);await shot('w10');await wait(1500);await shot('w11');
};
