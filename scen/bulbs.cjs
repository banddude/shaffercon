// a dead string of lights: walk up, test, swap, look at it. LOT="x,z,turn,d" HOUR= for the clock
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const bad=[];p.on('pageerror',e=>bad.push(String(e.stack||e).slice(0,300)));const [x,z,a]=(process.env.LOT||'14.62,9.3,1.571').split(',').map(Number),hour=+(process.env.HOUR||15);
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=60;save.position={x:x+Math.sin(a)*4.5,z:z+Math.cos(a)*4.5};save.angle=a+Math.PI;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(700);
 await p.evaluate(h=>{const g=__ds.game;Object.defineProperty(g,'rain',{get:()=>0,configurable:true});g.hour=h;},hour);await wait(1900);await shot('b0');
 await p.evaluate(([x,z,a])=>{const g=__ds.game;g.data.position={x,z};g.data.angle=a+Math.PI;g.look=-a;},[x,z,a]);await wait(900);await shot('b1');console.log(await p.evaluate(()=>JSON.stringify([__ds.game.strand,__ds.game.player])));
 await p.getByRole('button',{name:'Fix the lights'}).click();await p.waitForFunction(()=>__ds.game.wiring,null,{timeout:8000});await wait(900);await shot('b2');
 for(let n=0;n<6;n++){const i=await p.evaluate(()=>{const h=__ds.game.wiring;return h.found?-1:Math.floor((h.lo+h.hi)/2);});if(i<0)break;await p.getByRole('button',{name:new RegExp('^Bulb '+(i+1)+'(,|$)')}).click();await wait(260);if(n===1)await shot('b3');}
 await wait(300);await shot('b4');await p.getByRole('button',{name:/^Swap bulb/}).click();await wait(420);await shot('b5');await wait(1700);await shot('b6');console.log(await p.evaluate(()=>JSON.stringify([__ds.game.log.strings,document.querySelector('[class*=card]')?.innerText])));
 await p.getByRole('button',{name:'Nice'}).click();await wait(900);await shot('b7');console.log('bad',JSON.stringify(bad));
};
