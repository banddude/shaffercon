const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const k=p.keyboard,save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.position={x:22,z:-6};save.angle=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(700);
 const put=(x,z,a,ride='foot',hour=15,zoom=1,tilt=0)=>p.evaluate(([x,z,a,ride,hour,zoom,tilt])=>{const g=__ds.game,d=g.data;d.ride=ride;d.position={x,z};d.angle=a;if(ride==='van')d.van={x,z,angle:a};g.look=Math.PI-a;g.tilt=tilt;g.zoom=zoom;g.swung=-99;g.hour=hour;g.stop();},[x,z,a,ride,hour,zoom,tilt]);
 if(process.env.PART!=='water'){
 for(const [i,[x,z,a,sx,sz,hx,hz]] of [[22,-6,2.6,30,-20,52,-46],[22,-6,2.6,24,-12,30,-60],[60,60,.6,72,72,90,100],[22,-2,3.14,22,-14,20,-50]].entries()){await put(x,z,a,'foot',22.5,1.7,-.28);await p.evaluate(([sx,sz,hx,hz])=>{const w=__ds.world.current.rig.scene.getObjectByName('Street life').userData.wild;w.lit=1;w.spot.set(sx,0,sz);w.goal.set(sx+4,0,sz-4);w.heli.position.set(hx,30,hz);},[sx,sz,hx,hz]);await wait(700);await shot('h'+i);}
 }
 const hyd=await p.evaluate(()=>__ds.world.current.rig.scene.getObjectByName('Street life').userData.wild.hydrants.map(h=>[h.x,h.z]));
 // a hydrant with room for a run-up
 const best=await p.evaluate(hs=>{const o={d:0,nx:0,nz:0},out=[];for(const [x,z] of hs)for(let i=0;i<24;i++){const a=i*Math.PI/12;let ok=true;for(let d=2.9;d<11;d+=.5)if(!__ds.clear(x-Math.sin(a)*d,z-Math.cos(a)*d,1.6)||(__ds.footing(x-Math.sin(a)*d,z-Math.cos(a)*d,o),o.d<1.25)){ok=false;break;}if(ok){out.push([x,z,a]);break;}}return out;},hyd);console.log('open hydrants',best.length,JSON.stringify(best[0]));
 const [x,z,a]=best[+(process.env.H||0)]??[0,0,0];await put(x-Math.sin(a)*10,z-Math.cos(a)*10,a,'van',15,1);await wait(700);await k.down('w');await wait(1250);await shot('v0');await k.up('w');await wait(700);await shot('v1');await k.down('s');await wait(900);await k.up('s');await shot('v2');
 console.log(await p.evaluate(()=>JSON.stringify({tally:__ds.game.log.tally,list:__ds.game.log.list,msg:__ds.game.message,fps:0})));
 await put(x-Math.sin(a)*4,z-Math.cos(a)*4,a,'foot',18.4,1.2);await wait(600);await shot('v3');await k.down('w');for(let i=0;i<14;i++){await wait(70);if(await p.evaluate(()=>__ds.game.hop>1.6))break;}await k.up('w');await shot('v4');await wait(500);await shot('v5');
 console.log(await p.evaluate(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;if(performance.now()-t>1500)r('fps '+Math.round(n/1.5));else requestAnimationFrame(f);};requestAnimationFrame(f);})));
};
