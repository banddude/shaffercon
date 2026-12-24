// magnet fishing: walk up to the sign, throw, pull, and see what it is. ONLY=junk lines up all twenty things. BANK=0..3
const fs=require('fs');
const banks=[[44.93,45.1,1.66],[52.50,-34.44,-1.795],[111.37,-73.96,-.563],[152.69,108.75,1.17]];
module.exports=async({p,shot,url,wait})=>{
 const bad=[];p.on('pageerror',e=>bad.push(String(e.stack||e).slice(0,300)));const [x,z,a]=banks[+(process.env.BANK||0)];
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=+(process.env.AT||45);save.position={x:x-Math.sin(a)*3.4,z:z-Math.cos(a)*3.4};save.angle=a;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(1500);
 await p.evaluate(()=>{Object.defineProperty(__ds.game,'rain',{get:()=>0,configurable:true});});await wait(500);await shot('f0');
 console.log(await p.evaluate(([x,z])=>{const g=__ds.game;g.data.position={x,z};return JSON.stringify(g.bank);},[x,z]));await wait(900);await shot('fb');
 await p.getByRole('button',{name:'Magnet fish'}).click();await p.waitForFunction(()=>__ds.game.fishing,null,{timeout:8000});await wait(900);await shot('f1');
 const list=['cart','keys','socket','toaster','pan','hubcap','scooter','bike','sign','legs','larry','safe','trophy','drum','anvil','pedal','grounds','manhole','extinguisher','magnet'];
 if(process.env.ONLY==='junk'){
  for(const [i,id] of list.entries()){await p.evaluate(([id,heavy])=>{const f=__ds.game.fishing;f.catch={id,name:id,line:'Line.',pay:9,heavy};f.phase='got';f.t=.9;},[id,1+i%3]);await wait(520);await shot('j'+i);}
  console.log('bad',JSON.stringify(bad));return;
 }
 const big=p.locator('[class*=fish-big],[class*=big]').first();
 await p.waitForFunction(()=>__ds.game.fishing.swing>.9,null,{timeout:9000,polling:16});await big.dispatchEvent('pointerdown',{button:0,pointerId:1,isPrimary:true});await big.dispatchEvent('pointerup',{button:0,pointerId:1});
 await p.waitForFunction(()=>__ds.game.fishing.phase==='fly'&&__ds.game.fishing.t>.42,null,{timeout:4000,polling:16});await shot('f2');
 await p.waitForFunction(()=>__ds.game.fishing.phase==='sink'&&__ds.game.fishing.t>.12,null,{timeout:4000,polling:16});await shot('f3');
 if(process.env.WHAT)await p.evaluate(id=>{const f=__ds.game.fishing;const k=f.step.bind(f);let once=true;f.step=(dt,h)=>{const e=k(dt,h);if(once&&(e==='clunk'||e==='lost'&&!f.catch)){once=false;f.phase='pull';f.reel=.22;f.catch={...(f.catch||{}),...id};return 'clunk';}return e;};},JSON.parse(process.env.WHAT));
 await p.waitForFunction(()=>__ds.game.fishing.phase!=='sink',null,{timeout:6000,polling:16});
 // A robot thumb on the real button.
 await p.evaluate(()=>{const f=__ds.game.fishing;window.__bot=setInterval(()=>{const b=document.querySelector('[class*=big]');if(!b||f.phase!=='pull'){return;}const want=f.pin+f.v*.12<f.zone,is=__ds.game.tugging;if(want!==is)b.dispatchEvent(new PointerEvent(want?'pointerdown':'pointerup',{bubbles:true,button:0,pointerId:1,isPrimary:true}));},30);});
 await wait(1300);await shot('f4');await p.waitForFunction(()=>__ds.game.fishing.phase!=='pull'||__ds.game.fishing.reel>.84,null,{timeout:20000,polling:16});await shot('f5');
 await p.waitForFunction(()=>__ds.game.fishing.phase!=='pull',null,{timeout:20000,polling:16});await wait(1100);await shot('f6');
 console.log(await p.evaluate(()=>JSON.stringify([__ds.game.fishing.phase,__ds.game.fishing.catch,__ds.game.log.fish,__ds.game.log.tally,document.querySelector('[class*=card]')?.innerText])));
 await p.getByRole('button',{name:'Throw again'}).click();await wait(700);await shot('f7');console.log(await p.evaluate(()=>__ds.game.fishing.phase));
 await p.keyboard.press('Space');await p.waitForFunction(()=>{const f=__ds.game.fishing;return f.phase==='pull'||f.phase==='none';},null,{timeout:9000,polling:16});await p.evaluate(()=>{const f=__ds.game.fishing;if(f.phase==='pull'){clearInterval(window.__bot);__ds.game.tugging=false;f.reel=.004;f.pin=0;f.zone=.8;}});await p.waitForFunction(()=>__ds.game.fishing.phase==='none',null,{timeout:6000,polling:30});await wait(900);await shot('f8');await p.getByRole('button',{name:/Things found/}).click();await wait(300);await shot('fs');await p.getByRole('button',{name:'Close'}).click();
 await p.getByRole('button',{name:'Done'}).click();await wait(900);await shot('f9');console.log(await p.evaluate(()=>[!!__ds.game.fishing,__ds.game.data.ride].join()));
 await p.keyboard.press('KeyM');await wait(700);await shot('fm');console.log('bad',JSON.stringify(bad));
};
