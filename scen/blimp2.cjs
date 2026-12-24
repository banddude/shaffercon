// the blimp up close, from its own camera
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=0;save.position={x:22,z:-8};save.angle=0;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);
 await p.addStyleTag({content:'[class*=hud],[class*=stick],[class*=goal],[class*=mini],[class*=actions],[class*=note],[class*=wallet],[class*=phone],[class*=toast]{opacity:0!important}'});
 await p.evaluate(()=>{const q=__ds.world.current.rig,old=q.film.render.bind(q.film);window.__sky=()=>q.scene.getObjectByName('Overhead').userData.sky;const cam=q.camera.clone();cam.fov=46;
  q.film.render=(s,c,l)=>{const f=window.__view;if(!f)return old(s,c,l);const b=__sky().ship.root;b.updateMatrixWorld();const at=b.position.clone();cam.aspect=c.aspect;cam.position.set(...f).applyMatrix4(b.matrixWorld);cam.lookAt(at);cam.updateProjectionMatrix();cam.updateMatrixWorld();old(s,cam,l);};
  __sky().shift=Math.PI/2-(performance.now()/1000*.026+2.1);});
 let i=0;for(const [v,h] of [[[26,-6,3],15],[[-26,-6,3],15],[[6,-16,20],17.6],[[22,-9,10],21.5]]){await p.evaluate(([v,h])=>{window.__view=v;__ds.game.hour=h;},[v,h]);await wait(i<2?700:3200);await shot('z'+i++);}
};
