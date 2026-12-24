// walk out of the garage with the van at home: can you see yourself?
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=0;save.position={x:16.9,z:-18};delete save.van;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&__ds.world.current.stage&&!document.querySelector('[role=status]'),null,{timeout:40000});await wait(900);
 const say=async n=>console.log(n,await p.evaluate(()=>JSON.stringify({van:__ds.game.data.van,p:__ds.game.player,look:+__ds.game.look.toFixed(2),cam:__ds.world.current.rig.camera.position.toArray().map(v=>+v.toFixed(1))})));
 if(process.env.VCALL){let k=0;for(const [x,z,l] of [[45,-14,0.4],[-20,-31,2.1],[70,10,-1.2]]){await p.evaluate(([x,z,l])=>{const g=__ds.game;g.data.position={x,z};g.look=l;g.data.angle=Math.PI-l;g.data.van={x:0,z:60,angle:0};},[x,z,l]);await wait(900);await p.keyboard.press('v');await wait(250);await shot('c'+k++);await wait(600);await shot('c'+k++);await wait(1300);await shot('c'+k++);}return;}
 let i=0;const at=async(dx,dz,look)=>{await p.evaluate(([dx,dz,l])=>{const g=__ds.game,v=g.data.van;g.data.position={x:v.x+dx,z:v.z+dz};g.look=l;g.data.angle=Math.PI-l;},[dx,dz,look]);await wait(1500);await say('at');await shot('e'+i++);};
 // The van is right behind you, then beside you, then a few steps back.
 await at(0,2.1,Math.PI);await at(0,-2.1,0);await at(-3.4,0,-Math.PI/2);await at(0,3.6,Math.PI);
 {await p.evaluate(()=>{const g=__ds.game,c=__ds.ops.call;g.data.position={x:c.x,z:c.z+.6};});await wait(300);await p.keyboard.press('e');await wait(2200);await p.getByRole('button',{name:'Go outside'}).click();await wait(1800);await say('out');await shot('e'+i++);}
};
