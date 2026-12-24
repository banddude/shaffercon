// Long random session. Prints what the graphics card and the page are holding every so often. MIN=8
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const bad=[];p.on('pageerror',e=>bad.push('PAGE '+String(e.stack||e).slice(0,400)));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))bad.push(m.text().slice(0,300));});
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=0;save.position={x:22,z:-8};
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','on');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&__ds.world.current.stage&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(1500);
 const c=await p.context().newCDPSession(p);await c.send('Performance.enable');
 const look=async n=>{await c.send('HeapProfiler.collectGarbage').catch(()=>{});const m=Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value])),g=await p.evaluate(()=>{const w=__ds.world.current;if(!w?.rig)return 'flat';const i=w.rig.r.info;let kids=0;w.rig.scene.traverse(()=>kids++);return [i.memory.geometries,i.memory.textures,i.programs.length,kids,__ds.ops.mode,__ds.game.data.ride].join(' ');});console.log(n.padEnd(8),'heap',(m.JSHeapUsedSize/1e6).toFixed(1),'nodes',m.Nodes,'listeners',m.JSEventListeners,'| geo tex prog objects',g);};
 await look('start');const end=Date.now()+Number(process.env.MIN||8)*60000;let n=0;
 while(Date.now()<end){n++;
  await p.evaluate(n=>{const g=__ds.game;if(__ds.ops.mode!=='city'||g.jam||g.race)return;g.hour=(n*3.1)%24;const r=['foot','van','skate'][n%3];if(r==='van'){g.data.position={x:g.data.van.x,z:g.data.van.z};}g.data.ride=r;if(r==='van'){g.data.angle=g.data.van.angle;}},n);
  for(let i=0;i<6;i++){const k=['w','a','d','w'][Math.floor(Math.random()*4)];await p.keyboard.down('w');await p.keyboard.down(k);await wait(700+Math.random()*900);await p.keyboard.up(k);if(Math.random()<.3)await p.keyboard.press(' ');if(Math.random()<.2)await p.keyboard.press('h');}
  await p.keyboard.up('w');
  // Send them somewhere else in town, so new blocks get built.
  await p.evaluate(n=>{const g=__ds.game,v=['shop','echo','lab','downtown','tacos','river','lake','market'];const q=__ds.ops.walkable?.[n%50]??null;const xs=[[22,-8],[95,4],[-90,30],[60,-60],[-40,-50],[110,40],[-110,-30],[0,55]][n%8];const c=__ds.clear;g.data.position={x:xs[0],z:xs[1]};if(g.data.ride==='van')g.data.van={x:xs[0],z:xs[1],angle:g.data.angle};},n);await wait(500);
  const panel=n%5;if(panel===0){await p.keyboard.press('f');await wait(900);await p.keyboard.press('Escape');}else if(panel===1){await p.keyboard.press('m');await wait(500);await p.keyboard.press('Escape');}
  else if(panel===2){await p.evaluate(()=>__ds.show('kit'));await wait(900);await p.evaluate(()=>{const g=__ds.game;g.log.rig.paint=['white','purple','gold','salsa'][Math.floor(Math.random()*4)];g.log.rig.roof=['disco','bulb','surf','ladder'][Math.floor(Math.random()*4)];});await wait(400);await p.evaluate(()=>__ds.show('play'));}
  else if(panel===3){await p.evaluate(()=>{const g=__ds.game;g.data.ride='foot';const c=__ds.ops.call;g.data.position={x:c.x,z:c.z+1};});await wait(300);await p.keyboard.press('e');await wait(2600);const out=p.getByRole('button',{name:'Go outside'});if(await out.count())await out.click();await wait(500);}
  if(n%4===0)await look('turn '+n);
  if(await p.evaluate(()=>document.querySelector('[role=dialog]')&&!document.querySelector('[aria-label="City map"]')))await p.keyboard.press('Escape').catch(()=>{});
 }
 await look('end');console.log('turns',n,'bad',JSON.stringify([...new Set(bad)].slice(0,6)));await shot('s0');
};
