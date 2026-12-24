// every room from the normal camera. LIST="bath,kitchen" ; optional LOOK=radians
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const bad=[];p.on('pageerror',e=>bad.push(String(e.stack||e).slice(0,300)));
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await p.waitForFunction(()=>!!__ds.world.current.stage,null,{timeout:20000});await wait(400);
 await p.evaluate(()=>{const g=__ds.game,c=__ds.ops.call;g.data.position={x:c.x,z:c.z+1};});await wait(300);await p.keyboard.press('KeyE');await wait(900);
 let i=0;for(const room of process.env.LIST.split(',')){
  await p.evaluate(r=>{const s=__ds.ops.stage;s.enter(r,{upgrades:[],rank:2,fixed:false,look:0,wall:0xf4ecdc},{client:'marisol'});},room);
  await wait(1300);await shot('r'+String(i++).padStart(2,'0'));}
 console.log('bad',JSON.stringify(bad));
};
