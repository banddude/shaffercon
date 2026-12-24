// the built page, exactly as it ships: title, a slow ride in, the city, then the story's first room
const cp=require('child_process');
module.exports=async({p,ctx,shot,wait})=>{
 const srv=cp.spawn(process.execPath,['server.cjs','8301',process.env.ROOT||'wwwsite'],{stdio:'ignore'});await wait(400);const url='http://127.0.0.1:8301/games/day-shift/';
 try{
 const c=await ctx.newCDPSession(p);await c.send('Network.enable');await c.send('Network.emulateNetworkConditions',{offline:false,latency:200,downloadThroughput:1000*125,uploadThroughput:60000});
 await p.goto(url,{waitUntil:'commit'});await p.evaluate(()=>{try{localStorage.setItem('shaffer-day-shift-sound','off');}catch{}});
 const roam=p.getByRole('button',{name:'Free roam'});await roam.waitFor();await wait(300);await shot('s-title');await roam.click();
 for(let i=0;i<5;i++){await wait(420);await p.mouse.click(200,300);await wait(200);await p.mouse.click(200,300);if(i===2)await shot('s-ride');}
 await shot('s-ride2');const drop=p.getByRole('button',{name:'Drop in'});await drop.waitFor({timeout:30000}).catch(()=>{});await shot('s-ready');if(await drop.count())await drop.click();
 const w0=Date.now();await p.locator('[aria-label="Drag to move"]').waitFor({timeout:30000});console.log('door to city',Date.now()-w0,'ms');await wait(2500);await shot('s-city');
 await c.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
 await p.evaluate(()=>localStorage.clear());await p.goto(url);await p.getByRole('button',{name:/Play now|Continue/}).click();await wait(4500);await shot('s-story');
 console.log(await p.evaluate(()=>JSON.stringify({sw:!!navigator.serviceWorker?.controller,res:performance.getEntriesByType('resource').length,scripts:document.scripts.length})));
 }finally{srv.kill();}
};
