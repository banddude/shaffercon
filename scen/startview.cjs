// a brand new player in free roam: where is everything
module.exports=async({p,shot,url,wait})=>{
 const bad=[];p.on('pageerror',e=>bad.push(String(e.stack||e).slice(0,300)));
 await p.goto(url);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('shaffer-day-shift-sound','off');});await p.reload();await wait(500);
 await p.getByRole('button',{name:'Free roam'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(2500);
 console.log(await p.evaluate(()=>{const c=__ds.world.current.rig.camera,g=__ds.game,v=c.getWorldDirection(c.position.clone());return JSON.stringify({cam:c.position.toArray().map(x=>+x.toFixed(2)),dir:v.toArray().map(x=>+x.toFixed(2)),me:g.player,angle:g.data.angle,van:g.data.van,call:[__ds.ops.call.x,__ds.ops.call.z]});}));
 await shot('g0');
 if(process.env.GIFT){const at=process.env.GIFT.split(',').map(Number);await p.evaluate(([x,z])=>{const g=__ds.game;g.data.position={x:x-1.3,z:z+1.1};g.data.angle=2.3;g.look=Math.PI-2.3;g.swung=0;},at);await wait(1200);await shot('g1');{const d=await p.evaluate(async([x,z])=>{const g=__ds.game,k=g.tick.bind(g);let n=0,least=9;g.tick=(dt,a,b)=>{n+=dt;const dx=x-g.player.x,dz=z-g.player.z;k(dt,n<1.4?dx:0,n<1.4?dz:0);least=Math.min(least,Math.hypot(x-g.player.x,z-g.player.z));};await new Promise(r=>setTimeout(r,1900));g.tick=k;return least;},at);console.log('closest',d.toFixed(2));await shot('g4');}const b=p.getByRole('button',{name:'Open the present'});console.log('button',await b.count());if(await b.count()){await b.click();await wait(350);await shot('g2');await wait(900);await shot('g3');console.log(await p.evaluate(()=>JSON.stringify([__ds.game.data.money,__ds.game.log.gift,__ds.game.gift])));}}
 console.log('bad',JSON.stringify(bad));
};
