const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=0;save.position={x:22,z:-8};save.angle=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);
 await p.addStyleTag({content:'[class*=hud],[class*=stick],[class*=goal],[class*=mini],[class*=actions],[class*=note],[class*=wallet],[class*=phone],[class*=toast]{opacity:0!important}'});
 await p.evaluate(()=>{const q=__ds.world.current.rig,old=q.film.render.bind(q.film);window.__sky=()=>q.scene.getObjectByName('Overhead').userData.sky;const cam=q.camera.clone();cam.fov=50;__ds.game.hour=10;
  q.film.render=(s,c,l)=>{const v=window.__at;if(!v)return old(s,c,l);const f=__sky().flock.position;cam.aspect=c.aspect;cam.position.set(f.x+v[0],f.y+v[1],f.z+v[2]);cam.lookAt(f);cam.updateProjectionMatrix();cam.updateMatrixWorld();old(s,cam,l);};});
 await p.evaluate(()=>{__sky().wait=0;});await wait(1500);await p.evaluate(()=>{window.__at=[7,-3,6];});await wait(300);await shot('q0');await p.evaluate(()=>{window.__at=[-4,2,3];});await wait(300);await shot('q1');await p.evaluate(()=>{window.__at=null;const g=__ds.game,f=__sky().fly;g.look=Math.PI-Math.atan2(f.dx,f.dz);g.tilt=-.15;g.swung=0;});for(let i=0;i<3;i++){await wait(1100);await shot('q'+(2+i));}
};
