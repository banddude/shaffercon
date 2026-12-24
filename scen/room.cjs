module.exports=async({p,rec,shot,url,wait})=>{
 await p.goto(url);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('shaffer-day-shift-sound','off');});await p.reload();await wait(400);
 await shot('title');
 await p.getByRole('button',{name:'Play now'}).click();
 await p.waitForFunction(()=>window.__ds&&__ds.world.current&&__ds.ops.mode==='site',null,{timeout:60000});
 await wait(1500);await shot('room0');
 let n=0;while(await p.evaluate(()=>!!(__ds.ops.talk||__ds.ops.card||__ds.ops.panel))&&n++<60){const c=await p.evaluate(()=>{const o=__ds.ops;return {talk:o.talk&&JSON.stringify(o.talk).slice(0,120),card:o.card&&JSON.stringify(o.card).slice(0,120),panel:o.panel};});if(n<14)console.log(n,JSON.stringify(c));
  if(c.panel){await shot('panel-'+c.panel);const b=p.locator('[role=dialog] button').last();await b.click({timeout:2000}).catch(()=>{});await wait(400);}else{await p.keyboard.press('Space');await wait(260);}}
 console.log(await p.evaluate(()=>JSON.stringify({obj:__ds.ops.objective,acts:__ds.ops.actions.map(a=>a.label)})));
 await shot('room1');const k=p.keyboard;
 await rec('room',async()=>{await wait(300);await k.down('w');await wait(1300);await k.up('w');await k.down('d');await wait(1600);await k.up('d');await k.down('s');await wait(1200);await k.up('s');await k.down('a');await wait(1800);await k.up('a');await wait(600);});
 await shot('room2');
};
