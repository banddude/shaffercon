// stand in a list of places and take a picture of each. SPOTS="x,z,a[,ride[,night]];..."
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8')),spots=(process.env.SPOTS||'22,-8,0').split(';').map(s=>s.split(','));
 if(process.env.DRY)save.elapsed=45;save.ride='foot';save.position={x:+spots[0][0],z:+spots[0][1]};save.angle=+spots[0][2];
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 const t0=Date.now();await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});console.log('open',Date.now()-t0,'ms',await p.evaluate(()=>{const l=window.__laps||[];return l.map((x,i)=>x[0]+' '+(i?x[1]-l[i-1][1]:0)).join(', ');}));await wait(900);
 if(!process.env.HUD)await p.addStyleTag({content:'[class*=hud],[class*=Hud],header,nav,[class*=stick],[class*=goal],[class*=mini],[class*=buttons],[class*=actions],[class*=note],[class*=money]{opacity:0!important}'});
 if(process.env.RAIN)await p.evaluate(r=>{window.__rain=r;},process.env.RAIN);
 for(let i=0;i<spots.length;i++){const [x,z,a,ride,night,tilt,zoom]=spots[i];
  await p.evaluate(([x,z,a,ride,night,tilt,zoom])=>{const g=__ds.game,d=g.data;d.position={x:+x,z:+z};d.angle=+a;g.look=Math.PI-(+a);g.tilt=+(tilt||0);g.zoom=+(zoom||1);g.swung=0;d.ride=ride||'foot';g.hour=night==='1'?22.5:night?+night:15;if(window.__rain)g.data.elapsed=+window.__rain*45;if(ride==='van'){d.van={x:+x,z:+z,angle:+a};}},[x,z,a,ride,night,tilt,zoom]);
  await wait(process.env.RAIN?3600:night==='1'?3300:1500);await shot('t'+i);
 }
 const fps=await p.evaluate(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;if(performance.now()-t>1500)r(Math.round(n/1.5));else requestAnimationFrame(f);};requestAnimationFrame(f);}));
 console.log('fps',fps,JSON.stringify(await p.evaluate(async()=>{const i=__ds.world.current.rig.r.info;i.autoReset=false;const f=()=>new Promise(r=>requestAnimationFrame(r));await f();i.reset();await f();await f();const o={calls:Math.round(i.render.calls/2),tris:Math.round(i.render.triangles/2),geo:i.memory.geometries,tex:i.memory.textures};i.autoReset=true;return o;})));
};
