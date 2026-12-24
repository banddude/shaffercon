// brand new player: title, free roam, walk, look, drive, skate, then the garage
module.exports=async({p,shot,url,wait,W})=>{
 const k=p.keyboard;await p.goto(url);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('shaffer-day-shift-sound','off');});await p.reload();await wait(500);await shot('r-title');
 await p.getByRole('button',{name:'Free roam'}).click();await wait(250);await shot('r-load');
 await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]')||document.querySelector('canvas')&&document.querySelectorAll('[role=status]').length&&__ds.world.current,null,{timeout:60000});await wait(1600);await shot('r-start');
 await k.down('w');await wait(900);await shot('r-run');await k.up('w');await k.press('v');await wait(700);await k.press('v');await wait(900);await shot('r-van');
 console.log(JSON.stringify(await p.evaluate(()=>({ride:__ds.game.data.ride,pos:__ds.game.player,van:__ds.game.data.van,msg:__ds.game.message}))));
 await k.down('w');await wait(1500);await shot('r-drive');await k.up('w');await k.press('v');await wait(500);await k.press('b');await wait(800);await shot('r-skate');
 await k.press('b');await wait(300);
 await p.evaluate(()=>{const c=__ds.ops.call;__ds.game.data.position={x:c.x,z:c.z+1};});await wait(700);await shot('r-door');await k.press('e');await wait(1800);await shot('r-in');
 console.log(JSON.stringify(await p.evaluate(()=>({mode:__ds.ops.mode,panel:__ds.ops.panel}))));
};
