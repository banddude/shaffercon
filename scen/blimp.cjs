// look up: the blimp from both sides, day and night, the parrots, the planes, and a postcard with it
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);
 await p.evaluate(()=>{window.__sky=()=>__ds.world.current.rig.scene.getObjectByName('Overhead').userData.sky;});
 const look=async(x,z,a,lap,hour,tilt)=>{await p.evaluate(([x,z,a,lap,hour,tilt])=>{const g=__ds.game,d=g.data;__sky().shift=lap-(performance.now()/1000*.026+2.1);d.position={x,z};d.angle=a;g.look=Math.PI-a;g.tilt=tilt;g.zoom=1;g.swung=0;g.hour=hour;d.elapsed=0;},[x,z,a,lap,hour,tilt]);};
 const H=Math.PI/2;
 await look(22,-8,-.12,H-.05,15,-.16);await wait(1800);await shot('b0');await look(22,-8,-.12,H-.05,21.5,-.16);await wait(3600);await shot('b1');await look(22,-8,-.12,H-.05,17.8,-.16);await wait(3000);await shot('b2');
 await look(20,122,Math.PI,H-.05,15,-.42);await wait(1800);await shot('b3');
 await look(22,-8,-.12,0,9,-.10);await wait(2500);for(let n=0;n<1;n++){await p.evaluate(()=>{__sky().wait=0;});await wait(300);await p.evaluate(()=>{const f=__sky().fly,q=__ds.game.player;f.dx=.35;f.dz=.94;f.x=q.x-f.dx*30;f.z=q.z-f.dz*30;f.y=9;f.t=0;});await wait(2900);await shot('b4');await wait(500);await shot('b5');await wait(500);await shot('b6');}
 await look(22,-8,-.12,H-.05,17.2,0);await wait(1500);await p.keyboard.press('KeyF');await wait(900);
 await p.evaluate(()=>{const b=__sky().ship.root.position,c=__ds.game.camera,q=__ds.game.player;c.yaw=Math.atan2(q.x-b.x,q.z-b.z);c.tilt=-.24;c.range=4;});await wait(1200);await shot('b7');await p.getByRole('button',{name:'Take the picture'}).click();await wait(1500);await shot('b8');console.log('list',await p.evaluate(()=>JSON.stringify([__ds.game.log.list,__ds.world.current.spotted()])));
};
