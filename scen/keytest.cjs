const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=45;save.position={x:22,z:-8};save.angle=1.57;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);
 const run=(code,how)=>p.evaluate(async([code,how])=>{const g=__ds.game;const t=how==='window'?window:document.activeElement;t.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,cancelable:true}));const a=g.jump,m=g.message,v=JSON.stringify(g.data.van),r=g.data.ride;t.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true}));await new Promise(r=>setTimeout(r,1200));return [code,how,a,m,v,r,g.data.ride].join(' | ');},[code,how]);
 for(const q of [['Space','window'],['Space','el'],['KeyV','window'],['KeyV','window'],['KeyV','window'],['KeyB','window'],['KeyB','window']])console.log(await run(...q));
 await p.keyboard.press('Space');console.log('real space',await p.evaluate(()=>__ds.game.jump));await wait(900);await p.keyboard.press('v');await wait(300);console.log('real v',await p.evaluate(()=>[__ds.game.data.ride,__ds.game.message].join(' ')));
};
