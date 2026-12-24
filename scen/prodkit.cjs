// the page exactly as it ships: open the van shop, buy a paint job and a roof, leave, reload, look again
const cp=require('child_process'),fs=require('fs');
module.exports=async({p,shot,wait})=>{
 const srv=cp.spawn(process.execPath,['server.cjs','8302',process.env.ROOT||'wwwsite'],{stdio:'ignore'});await wait(400);
 try{
 const bad=[];p.on('console',m=>{if(m.type()==='error')bad.push(m.text().slice(0,160));});p.on('pageerror',e=>bad.push('PAGE '+String(e).slice(0,200)));
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=0;save.position={x:22,z:-8};delete save.log?.rig;
 await p.goto('http://127.0.0.1:8302/games/day-shift/');await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-sound','off');localStorage.setItem('shaffer-day-shift-v1',s);},JSON.stringify(save));await p.reload();
 const go=async()=>{await p.getByRole('button',{name:'Continue'}).click();const drop=p.getByRole('button',{name:'Drop in'});await Promise.race([drop.waitFor({timeout:30000}),p.locator('[aria-label="City map"]').waitFor({timeout:30000})]).catch(()=>{});if(await drop.count())await drop.click();await p.locator('[aria-label="City map"]').waitFor({timeout:30000});await wait(2600);};
 await go();await shot('k0');let t=Date.now();await p.getByRole('button',{name:/Gear and van shop/}).click();await p.getByRole('tab',{name:'Van'}).waitFor({timeout:9000});console.log('shop up in',Date.now()-t,'ms');await p.getByRole('tab',{name:'Van'}).click();await wait(1500);
 await p.getByRole('button',{name:/^Shaffer blue/}).click();await wait(600);await shot('k1');await p.getByRole('button',{name:/^Buy/}).click();await wait(300);await p.getByRole('button',{name:/^Roof/}).click();await p.getByRole('button',{name:/^Surfboard/}).click();await p.getByRole('button',{name:/^Buy/}).click();await wait(700);await shot('k2');
 await p.getByRole('button',{name:'Close'}).click();await wait(1500);await shot('k3');await p.reload();await go();await p.getByRole('button',{name:/Gear and van shop/}).click();await p.getByRole('tab',{name:'Van'}).click();await wait(1500);await shot('k4');
 console.log(await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('shaffer-day-shift-v1')).log?.rig??'no rig')));console.log('bad',JSON.stringify([...new Set(bad)].slice(0,6)));
 }finally{srv.kill();}
};
