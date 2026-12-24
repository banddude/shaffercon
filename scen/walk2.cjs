// walk the first room and the city with keys, record both
const fs=require('fs');
module.exports=async({p,rec,shot,url,wait})=>{
 const k=p.keyboard;await p.goto(url);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('shaffer-day-shift-sound','off');});await p.reload();await wait(300);
 await p.getByRole('button',{name:'Play now'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&__ds.ops.mode==='site',null,{timeout:60000});await wait(900);
 let n=0;while(await p.evaluate(()=>!!(__ds.ops.talk||__ds.ops.card||__ds.ops.panel))&&n++<60){if(await p.evaluate(()=>!!__ds.ops.panel)){await p.locator('[role=dialog] button').last().click({timeout:2000}).catch(()=>{});await wait(300);}else{await k.press('Space');await wait(130);}}
 await rec('room',async()=>{await wait(200);await k.down('w');await wait(1500);await k.up('w');await k.down('d');await wait(1500);await k.up('d');await k.down('s');await wait(1200);await k.down('a');await wait(900);await k.up('s');await wait(1300);await k.up('a');await k.down('Shift');await k.down('w');await wait(700);await k.down('d');await wait(700);await k.up('w');await k.up('d');await k.up('Shift');await wait(400);});
 await shot('room2');
 console.log(JSON.stringify(await p.evaluate(()=>({x:__ds.world.current.stage.x,z:__ds.world.current.stage.z,sp:__ds.world.current.stage.speed}))));
};
