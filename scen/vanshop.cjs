// money, van shop, every paint and every roof, day and night, and buying one
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=0;save.position={x:22,z:-8};save.angle=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);await p.evaluate(()=>{__ds.game.hour=15;});
 await p.getByRole('button',{name:/Gear and van shop/}).click();await wait(900);await shot('v0');await p.getByRole('tab',{name:'Van'}).click();await wait(1200);await shot('v1');
 if(process.env.TAXI){await p.evaluate(()=>{__ds.game.log.lifts={n:12,stars:55};__ds.game.fit('taxi');__ds.game.fit('salsa');});await wait(900);await shot('t0');await p.getByRole('button',{name:/^Roof/}).click();await p.evaluate(()=>{__ds.game.hour=21.5;});await wait(3300);await shot('t1');return;}
 if(process.env.SHORT)return;
 const tap=async n=>{await p.getByRole('button',{name:n}).first().click({timeout:2500}).catch(e=>console.log('no',String(n)));await wait(700);};
 await tap(/^Flamingo/);await shot('va');await tap(/^Roof/);await tap(/^Surfboard/);await shot('v2');await tap(/^Paint/);await tap(/^Midnight/);await shot('v3');await tap(/^Buy/);await tap(/^Roof/);await tap(/^Giant light bulb/);await tap(/^Buy/);await shot('v4');
 await p.evaluate(()=>{__ds.game.hour=21.5;});await wait(3400);await shot('v5');await tap(/^Disco ball/);await wait(500);await shot('v6');await tap(/^Buy/);await tap(/^Paint/);await tap(/^Sunday purple/);await shot('v7');await tap(/^Solid gold/);await shot('v8');
 await tap(/^Roof/);await tap(/^Disco ball/);await wait(300);await shot('vb');
 console.log(await p.evaluate(()=>JSON.stringify([__ds.game.log.rig,__ds.game.data.money,__ds.game.log.list])));
 await p.getByRole('button',{name:'Close'}).click();await wait(600);await p.evaluate(()=>{const g=__ds.game,v=g.data.van;g.data.position={x:v.x,z:v.z};g.data.ride='van';g.data.angle=v.angle;g.look=Math.PI-v.angle;g.tilt=0;});await wait(1800);await shot('v9');
};
