// close-ups inside any room. LIST="bath:light,vanity;larrys:lamp"
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await p.waitForFunction(()=>!!__ds.world.current.stage,null,{timeout:20000});await wait(500);
 await p.evaluate(()=>{const g=__ds.game,c=__ds.ops.call;g.data.position={x:c.x,z:c.z+1};});await wait(300);await p.keyboard.press('KeyE');await wait(900);
 console.log(await p.evaluate(()=>JSON.stringify([__ds.ops.mode,Object.keys(__ds.ops.stage.set.spots)])));
 let i=0;for(const part of (process.env.LIST||'bath:light,vanity').split(';')){const [room,ids]=part.split(':');
  console.log(room,await p.evaluate(r=>{const s=__ds.ops.stage;s.enter(r,{upgrades:[],rank:2,fixed:false,look:0,wall:0xf4ecdc},{client:'marisol'});return Object.keys(s.set.spots).join(' ');},room));
  for(const id of ids==='all'?await p.evaluate(()=>Object.keys(__ds.ops.stage.set.spots)):ids.split(',')){await p.evaluate(id=>{__ds.ops.stage.shot={kind:'spot',id};},id);await wait(1100);await shot('q'+String(i++).padStart(2,'0'));}
  await p.evaluate(()=>{__ds.ops.stage.shot=null;});await wait(900);await shot('q'+String(i++).padStart(2,'0'));}
};
