// free roam from nothing: the hint bar, a van jump, the banner and the list
module.exports=async({p,shot,url,wait})=>{
 const k=p.keyboard;await p.goto(url);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('shaffer-day-shift-sound','off');});await p.reload();await wait(500);
 await p.getByRole('button',{name:'Free roam'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]')&&document.querySelector('[class*=actions]'),null,{timeout:60000});await wait(1500);
 await p.evaluate(([x,z,a])=>{const g=__ds.game,d=g.data;d.ride='van';d.position={x,z};d.van={x,z,angle:a};d.angle=a;g.look=Math.PI-a;g.tilt=0;g.zoom=1;g.swung=9;g.stop();},[6,-11,Math.PI/2]);await wait(600);
 await k.down('w');await wait(2300);await shot('t0');await wait(700);await k.up('w');await wait(350);await shot('t1');await wait(900);await shot('t2');
 console.log(await p.evaluate(()=>JSON.stringify({list:__ds.game.log.list,tally:__ds.game.log.tally,air:__ds.game.log.air,money:__ds.game.data.money,msg:__ds.game.message})));
 await wait(3000);await shot('t3');await p.locator('[class*=goal]').first().click();await wait(600);await shot('t4');
 await p.keyboard.press('Escape');await wait(400);
 // the rest of the triggers, straight through the rules
 const r=await p.evaluate(()=>{const g=__ds.game;g.deed('slide',2,true);g.deed('mess',15);g.deed('clean',430,true);g.deed('jam',3);return JSON.stringify({list:g.log.list,tally:g.log.tally,money:g.data.money});});console.log(r);await wait(500);
 await p.locator('[class*=goal]').first().click();await wait(600);await shot('t5');
};
