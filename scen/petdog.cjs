// stand still, pet the dog
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const bad=[];p.on('pageerror',e=>bad.push(String(e.stack||e).slice(0,300)));
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=60;save.position={x:29,z:-6};save.angle=1.2;save.completed=['station'];save.companion=true;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(700);
 await p.evaluate(()=>{const g=__ds.game;Object.defineProperty(g,'rain',{get:()=>0,configurable:true});g.hour=15.5;});await wait(1900);await shot('d0');
 await p.evaluate(()=>{const g=__ds.game;g.look=Math.PI-g.data.angle+1.15;g.tilt=-.12;g.zoom=.62;g.swung=0;});await wait(500);
 await p.getByRole('button',{name:'Pet Pancake'}).click();await wait(650);await shot('d1');await wait(700);await shot('d2');await wait(700);await shot('d3');await wait(1700);await shot('d4');
 console.log(await p.evaluate(()=>JSON.stringify([__ds.game.log.tally,__ds.game.petting])));console.log('bad',JSON.stringify(bad));
};
