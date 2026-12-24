// the page exactly as it ships: walk up to the water, fish with a real thumb, leave, reload, still there
const cp=require('child_process'),fs=require('fs');
module.exports=async({p,shot,wait})=>{
 const srv=cp.spawn(process.execPath,['server.cjs','8302',process.env.ROOT||'wwwsite'],{stdio:'ignore'});await wait(400);
 try{
 const bad=[];p.on('console',m=>{if(m.type()==='error')bad.push(m.text().slice(0,160));});p.on('pageerror',e=>bad.push('PAGE '+String(e).slice(0,200)));
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=0;save.position={x:45.0,z:45.6};save.angle=1.66;
 await p.goto('http://127.0.0.1:8302/games/day-shift/');await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-sound','off');localStorage.setItem('shaffer-day-shift-v1',s);},JSON.stringify(save));await p.reload();
 const go=async()=>{await p.getByRole('button',{name:'Continue'}).click();const drop=p.getByRole('button',{name:'Drop in'});await Promise.race([drop.waitFor({timeout:30000}),p.locator('[aria-label="City map"]').waitFor({timeout:30000})]).catch(()=>{});if(await drop.count())await drop.click();await p.locator('[aria-label="City map"]').waitFor({timeout:30000});await wait(1800);};
 await go();await shot('p0');let t=Date.now();await p.getByRole('button',{name:'Magnet fish'}).click();const big=p.locator('.fish-big');await big.waitFor({timeout:9000});console.log('fishing up in',Date.now()-t,'ms');await wait(700);await shot('p1');
 // A thumb that only sees what is on the screen.
 await p.evaluate(()=>{let down=false;window.__thumb=setInterval(()=>{const r=document.querySelector('.fish-fish'),b=document.querySelector('.fish-big');if(!r||!b)return;const v=n=>+r.style.getPropertyValue(n),say=k=>b.dispatchEvent(new PointerEvent(k,{bubbles:true,button:0,pointerId:1,isPrimary:true}));
  if(r.dataset.phase==='aim'){if(v('--pin')>.8){say('pointerdown');say('pointerup');}return;}if(r.dataset.phase!=='pull'){if(down){down=false;say('pointerup');}return;}const want=v('--pin')<v('--zone');if(want!==down){down=want;say(want?'pointerdown':'pointerup');}},60);});
 const t1=Date.now();await p.locator('.fish-card').waitFor({timeout:30000});console.log('card after',Date.now()-t1,'ms',JSON.stringify(await p.locator('.fish-card').innerText()));await wait(900);await shot('p2');
 // Then with the keyboard only.
 await p.evaluate(()=>clearInterval(window.__thumb));await p.keyboard.press('Space');await wait(300);console.log('after space',await p.locator('.fish-fish').getAttribute('data-phase'));await p.waitForFunction(()=>+document.querySelector('.fish-fish').style.getPropertyValue('--pin')>.7,null,{timeout:6000,polling:16});await p.keyboard.press('Space');await wait(300);console.log('thrown',await p.locator('.fish-fish').getAttribute('data-phase'));
 let held=false;for(let i=0;i<420;i++){const q=await p.evaluate(()=>{const r=document.querySelector('.fish-fish');return {f:r?.dataset.phase,p:+r?.style.getPropertyValue('--pin'),z:+r?.style.getPropertyValue('--zone')};});if(q.f==='got'||q.f==='none')break;const want=q.f==='pull'&&q.p<q.z;if(want!==held){held=want;await p.keyboard[want?'down':'up']('Space');}await wait(35);}if(held)await p.keyboard.up('Space');
 await wait(700);console.log('keyboard',JSON.stringify(await p.locator('.fish-card').innerText()));await p.keyboard.press('Escape');await wait(900);await shot('p3');
 const kept=await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('shaffer-day-shift-v1')).dispatch?.fish));await p.reload();await go();await p.getByRole('button',{name:'Magnet fish'}).click();await big.waitFor({timeout:9000});await wait(500);await shot('p4');console.log('kept',kept,JSON.stringify(await p.locator('.fish-head').innerText()));
 console.log('bad',JSON.stringify([...new Set(bad)].slice(0,6)));
 }finally{srv.kill();}
};
