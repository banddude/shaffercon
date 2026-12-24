// a guided drive across town, one picture every GAP ms. FROM="x,z,a" TO="placeid" or by hand with KEYS
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8')),[x,z,a]=(process.env.FROM||'6,-11,1.57').split(',').map(Number);save.ride='foot';save.position={x,z};save.angle=a;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(700);
 await p.evaluate(([x,z,a,to])=>{const g=__ds.game,d=g.data;d.ride='van';d.position={x,z};d.van={x,z,angle:a};d.angle=a;g.look=Math.PI-a;g.swung=9;g.stop();g.go({x:to[0],z:to[1],name:'There'});},[x,z,a,(process.env.TO||'60,62').split(',').map(Number)]);
 const n=+(process.env.N||16),gap=+(process.env.GAP||700);const log=[];for(let i=0;i<n;i++){await wait(gap);await shot('d'+String(i).padStart(2,'0'));log.push(await p.evaluate(()=>[+__ds.game.player.x.toFixed(0),+__ds.game.player.z.toFixed(0),+__ds.game.speed.toFixed(1),__ds.game.route.length].join(' ')));}console.log(log.join(' | '));
};
