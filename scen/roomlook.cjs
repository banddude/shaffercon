// how a room looks from the normal camera, in a chat and in close-ups. LIST="kitchen:gfci;bath:light"
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await p.waitForFunction(()=>!!__ds.world.current.stage,null,{timeout:20000});await wait(400);
 await p.evaluate(()=>{const g=__ds.game,c=__ds.ops.call;g.data.position={x:c.x,z:c.z+1};});await wait(300);await p.keyboard.press('KeyE');await wait(900);
 if(process.env.DARK)await p.evaluate(()=>{window.__dark=1;});let i=0;for(const part of (process.env.LIST||'kitchen').split(';')){const [room,id]=part.split(':');
  await p.evaluate(r=>{const s=__ds.ops.stage;s.enter(r,{upgrades:[],rank:2,fixed:false,look:0,wall:0xf4ecdc},{client:'marisol'});s.shot=null;if(window.__dark)s.power=0;},room);await wait(1200);await shot('l'+i+'a');
  await p.evaluate(()=>{const s=__ds.ops.stage;s.meet('marisol');s.shot={kind:'talk',who:'marisol'};});await wait(1200);await shot('l'+i+'b');
  await p.evaluate(id=>{const s=__ds.ops.stage,k=id||Object.keys(s.set.spots)[0],q=s.set.spots[k];s.legs.place(q.stand[0],q.stand[1],0);s.face(q.look[0],q.look[2]);s.shot={kind:'spot',id:k};},id);await wait(1200);await shot('l'+i+'c');i++;}
};
