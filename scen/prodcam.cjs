// the page exactly as it ships: free roam, pause, camera, one picture, then back to the game
const cp=require('child_process');
module.exports=async({p,shot,wait})=>{
 const srv=cp.spawn(process.execPath,['server.cjs','8302',process.env.ROOT||'wwwsite'],{stdio:'ignore'});await wait(400);
 try{
 const bad=[];p.on('console',m=>{if(m.type()==='error')bad.push(m.text().slice(0,160));});p.on('pageerror',e=>bad.push('PAGE '+String(e).slice(0,200)));
 await p.goto('http://127.0.0.1:8302/games/day-shift/');await p.evaluate(()=>{try{localStorage.setItem('shaffer-day-shift-sound','off');}catch{}});
 await p.getByRole('button',{name:'Free roam'}).click();const drop=p.getByRole('button',{name:'Drop in'});await Promise.race([drop.waitFor({timeout:30000}),p.locator('[aria-label="City map"]').waitFor({timeout:30000})]).catch(()=>{});if(await drop.count())await drop.click();
 await p.locator('[aria-label="City map"]').waitFor({timeout:30000});await wait(3000);await shot('c0');
 await p.getByRole('button',{name:'Pause'}).click();await wait(400);const t=Date.now();await p.getByRole('button',{name:'Camera'}).click();await p.getByRole('button',{name:'Take the picture'}).waitFor({timeout:15000});console.log('camera up in',Date.now()-t,'ms');await wait(1300);await shot('c1');
 await p.getByRole('button',{name:'The boss'}).click();await wait(900);await p.getByRole('button',{name:'Take the picture'}).click();await wait(1500);await shot('c2');
 const dl=p.waitForEvent('download',{timeout:4000}).catch(()=>null);await p.evaluate(()=>{navigator.canShare=undefined;});await p.getByRole('button',{name:/Share or save|Save picture/}).click();const d=await dl;console.log('download',d?d.suggestedFilename():'none');
 await p.getByRole('button',{name:'Done'}).click();await wait(2600);await shot('c3');console.log('bad',JSON.stringify([...new Set(bad)].slice(0,6)));
 }finally{srv.kill();}
};
