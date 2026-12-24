// free roam from nothing: the hint bar, a van jump, the banner and the list
module.exports=async({p,shot,url,wait,W,H})=>{
 const k=p.keyboard;await p.goto(url);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('shaffer-day-shift-sound','off');});await p.reload();await wait(500);
 await p.getByRole('button',{name:'Free roam'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]')&&document.querySelector('[class*=actions]'),null,{timeout:60000});await wait(1500);await shot('t0');
 await p.evaluate(()=>{const g=__ds.game,d=g.data;d.ride='van';d.position={x:6,z:-11};d.van={x:6,z:-11,angle:Math.PI/2};d.angle=Math.PI/2;g.look=Math.PI/2;g.stop();});await wait(500);
 await k.down('w');await wait(2500);await shot('t1');await wait(1200);await k.up('w');await wait(500);await shot('t2');await wait(900);await shot('t3');
 console.log(await p.evaluate(()=>JSON.stringify({list:__ds.game.log.list,tally:__ds.game.log.tally,air:__ds.game.log.air,money:__ds.game.data.money,msg:__ds.game.message})));
 await wait(3000);await p.locator('[class*=goal]').first().click();await wait(500);await shot('t4');
 await p.keyboard.press('Escape');await wait(300);await p.getByRole('button',{name:'Pause'}).click();await wait(400);await shot('t5');
};
