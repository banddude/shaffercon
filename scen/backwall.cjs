// back against a wall: turn the view into it, walk about, and film what the lens does
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const bad=[];p.on('pageerror',e=>bad.push(String(e.stack||e).slice(0,300)));
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=60;save.position={x:29,z:-6};save.angle=1.2;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(700);
 let i=0;const S=(process.env.AT||'33.5,-9.4,0').split(';').map(q=>q.split(',').map(Number));
 for(const [x,z,look] of S){
  await p.evaluate(([x,z,l])=>{const g=__ds.game;Object.defineProperty(g,'rain',{get:()=>0,configurable:true});g.hour=15;g.data.position={x,z};g.look=l;g.data.angle=Math.PI-l;g.tilt=0;g.zoom=1;g.swung=0;},[x,z,look]);
  await wait(900);await shot('w'+i+++'');
  // hold the view into the wall as a thumb would, while walking left and right along it
  await p.evaluate(()=>{const g=__ds.game;globalThis.__hold=setInterval(()=>{g.swung=0;},30);});
  await p.keyboard.down('KeyD');await wait(650);await shot('w'+i+++'');await p.keyboard.up('KeyD');await p.keyboard.down('KeyA');await wait(900);await shot('w'+i+++'');await p.keyboard.up('KeyA');
  await p.evaluate(()=>clearInterval(__hold));await wait(3600);await shot('w'+i+++'');
 }
 console.log('bad',JSON.stringify(bad));
};
