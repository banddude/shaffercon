// look up: the blimp from both sides, day and night, the parrots, the planes, and a postcard with it
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);
 await p.evaluate(()=>{window.__sky=()=>__ds.world.current.rig.scene.getObjectByName('Overhead').userData.sky;});
 const near=async(side,dist,hour,tilt)=>{const o=await p.evaluate(([side,dist,hour,tilt])=>{const b=__sky().ship.root,g=__ds.game,d=g.data,y=b.rotation.y,x=b.position.x+Math.cos(y)*side*dist,z=b.position.z-Math.sin(y)*side*dist;d.position={x:Math.max(-140,Math.min(140,x)),z:Math.max(-120,Math.min(120,z))};const a=Math.atan2(b.position.x-d.position.x,b.position.z-d.position.z);d.angle=a;g.look=Math.PI-a;g.tilt=tilt;g.zoom=1;g.swung=0;g.hour=hour;d.elapsed=0;return [b.position.x,b.position.y,b.position.z,d.position.x,d.position.z];},[side,dist,hour,tilt]);console.log(JSON.stringify(o.map(v=>+v.toFixed(1))));};
 await near(1,48,15,-.35);await wait(1800);await shot('b0');await near(-1,48,15,-.35);await wait(1800);await shot('b1');await near(1,90,15,-.12);await wait(1500);await shot('b2');await near(1,60,21.5,-.30);await wait(3600);await shot('b3');
 await near(1,70,9,-.05);await wait(2500);await p.evaluate(()=>{__sky().wait=0;});await wait(5200);await shot('b4');await wait(700);await shot('b5');await wait(700);await shot('b6');
 await near(1,62,17.6,0);await wait(1500);await p.keyboard.press('KeyF');await wait(900);
 const got=await p.evaluate(()=>{const b=__sky().ship.root.position,c=__ds.game.camera,q=__ds.game.player;c.yaw=Math.atan2(q.x-b.x,q.z-b.z);c.tilt=-.2;c.range=5;return true;});await wait(1200);await shot('b7');await p.getByRole('button',{name:'Take the picture'}).click();await wait(1500);await shot('b8');console.log('list',await p.evaluate(()=>JSON.stringify([__ds.game.log.list,__ds.world.current.spotted()])));
};
