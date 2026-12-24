// rain while moving: run, drive, umbrellas, night. Pictures and frame rate.
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.position={x:-20,z:-31};save.angle=1.57;save.elapsed=8*45;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);
 const at=(x,z,a,ride,h)=>p.evaluate(([x,z,a,ride,h])=>{const g=__ds.game,d=g.data;d.position={x,z};d.angle=a;g.look=Math.PI-a;g.tilt=0;g.zoom=1;g.swung=0;d.ride=ride;g.hour=h;d.elapsed=8*45;if(ride==='van')d.van={x,z,angle:a};},[x,z,a,ride,h]);
 const fps=async n=>console.log(n,await p.evaluate(()=>new Promise(r=>{let n=0,w=0,l=performance.now();const t=l;const f=()=>{const q=performance.now();w=Math.max(w,q-l);l=q;n++;if(q-t>1500)r([Math.round(n/(q-t)*1000),Math.round(w)]);else requestAnimationFrame(f);};requestAnimationFrame(f);})));
 const k=p.keyboard;await at(-20,-31,1.57,'foot',18.3);await wait(2500);await k.down('KeyW');await wait(1200);await shot('r0');await fps('run');await k.up('KeyW');
 await at(-20,-28,1.57,'van',20.5);await wait(3600);await k.down('KeyW');await wait(2100);await shot('r1');await fps('drive');await wait(600);await shot('r2');await k.up('KeyW');
 await at(78,60,2.4,'foot',22);await wait(3000);await shot('r3');
 await at(22,-8,0,'foot',12);await wait(3500);await p.evaluate(()=>{__ds.game.tilt=.25;});await wait(500);await shot('r4');await fps('still');
 await at(6,96,2.6,'foot',19.2);await wait(3000);await shot('r5');
 if(process.env.CAM){await p.evaluate(()=>{__ds.game.data.elapsed=20*45;});await wait(3000);await p.keyboard.press('KeyF');await wait(900);await shot('p0');await p.getByRole('button',{name:'Make it rain'}).click();await wait(2600);await shot('p1');console.log(JSON.stringify(await p.evaluate(()=>[__ds.game.camera.rain,__ds.game.rain,__ds.game.wet])));}
};
