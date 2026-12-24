// the LA list shows you where: list, dots on foot, dots in the van, arrival
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const bad=[];p.on('pageerror',e=>bad.push(String(e.stack||e).slice(0,300)));
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=60;save.position={x:22,z:-8};save.angle=+(process.env.A||1.2);
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(1200);
 await p.evaluate(()=>{Object.defineProperty(__ds.game,'rain',{get:()=>0,configurable:true});});
 const list=async()=>{await p.getByRole('button',{name:'Pause'}).click();await wait(250);await p.getByRole('button',{name:/^LA list/}).click();await wait(500);};
 await list();await shot('l0');await p.getByRole('button',{name:/Show me where: Magnet fish 5/}).click();await wait(1300);await shot('l1');
 console.log(await p.evaluate(()=>JSON.stringify([__ds.game.mark,__ds.game.trail.length,document.querySelector('[class*=goal]').innerText])));
 await p.locator('[class*=goal]').first().click();await wait(2600);await shot('l2');console.log(await p.evaluate(()=>JSON.stringify([__ds.game.route.length,__ds.game.player])));
 await p.keyboard.press('KeyM');await wait(700);await shot('l3');await p.keyboard.press('KeyM');await wait(300);
 await p.evaluate(()=>{const g=__ds.game;if(g.mark)g.go(g.mark);});await p.waitForFunction(()=>!__ds.game.mark,null,{timeout:16000}).catch(()=>console.log('never arrived'));await wait(700);await shot('l4');console.log(await p.evaluate(()=>JSON.stringify([__ds.game.mark,__ds.game.message])));
 await p.evaluate(()=>{const g=__ds.game,v=g.data.van;g.data.ride='van';g.data.position={x:v.x,z:v.z};g.data.angle=v.angle;g.wheel.place(v.x,v.z,v.angle);});await wait(700);
 await list();await p.getByRole('button',{name:/Show me where: (Take the van|Jump all)/}).first().click();await wait(1300);await shot('l5');await p.locator('[class*=goal]').first().click();await wait(3000);await shot('l6');
 await list();await shot('l7');console.log('bad',JSON.stringify(bad));
};
