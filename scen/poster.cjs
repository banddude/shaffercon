// cover art. SHOTS=json file or string: [{p,yaw,van,vanYaw,cam,at,fov,trick,air,grab,hour,...}]
const fs=require('fs');
module.exports=async({p,shot,url,wait,W,H})=>{
 const list=require(__dirname+'/../shots.cjs');
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.position={x:list[0].p[0],z:list[0].p[1]};
 save.elapsed=45;await p.addInitScript(()=>{const D=Date,off=D.UTC(2026,5,12,20)-D.now();class E extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off);}static now(){return D.now()+off;}}window.Date=E;});
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(1200);
 await p.addStyleTag({content:'[class*=frame] > *:not([class*=world]),[class*=world] > *:not(canvas){opacity:0!important}'});
 for(let i=0;i<list.length;i++){const o=list[i];
  await p.evaluate(o=>{
   const g=__ds.game,w=__ds.world.current,ops=__ds.ops;ops.c.me={...ops.c.me,skin:2,style:'crop',...(o.me||{})};w.style(ops.c.me,o.rank??0);
   const P=o.p,yaw=o.yaw??0;g.stop();g.data.position={x:P[0],z:P[1]};g.data.angle=yaw;g.data.ride=o.ride||'skate';g.data.van={x:P[0]+(o.van?.[0]??0),z:P[1]+(o.van?.[1]??0),angle:o.vanYaw??yaw};g.data.companion=!!o.dog;g.hour=o.hour??16.2;
   const st=g.skate;delete st.step;st.clear();if(g.data.ride==='skate'){st.pick(o.trick??0,g.player,0,1.1);g.jump=st.span*(1-(o.air??.5));st.prey=()=>null;if(o.grab){st.grab(o.grab);for(let i=0;i<12;i++)st.step(.001,g.jump,g.player,yaw,5,.1);st.grabK=1;st.more=o.more??0;}}
   if(!g.__tick)g.__tick=g.tick;g.tick=()=>{};st.step=()=>false;g.lift=o.lift??0;g.look=Math.PI-yaw;
   const rig=w.rig,film=rig.film;if(!film.__r)film.__r=film.render.bind(film);
   film.render=(scene,camera,look)=>{
    const {actor,dog,deck,truck}=rig;scene.traverse(q=>{if(q.isSprite)q.visible=false;});scene.children.forEach(c=>{if(c.geometry?.type==='RingGeometry'||c.geometry?.type==='TorusGeometry')c.visible=false;});
    if(o.empty)for(const r of g.rigs)scene.children.forEach(c=>{if(Math.hypot(c.position.x-r.x,c.position.z-r.z)<.02)c.visible=false;});actor.mood=o.mood||'happy';for(let i=0;i<20;i++)actor.face(2,.05);if(o.arm){actor.armTo(1,...o.arm);}actor.bone.head.rotation.y+=o.turn??0;actor.bone.head.rotation.x+=o.nod??0;actor.root.updateMatrixWorld(true);
    if(o.dog){dog.root.visible=true;dog.root.position.set(P[0]+o.dog[0],o.dog[4]??0,P[1]+o.dog[1]);dog.root.rotation.y=o.dog[2]??0;dog.root.scale.setScalar(o.dog[3]??1);}
    const c=o.cam,a=o.at;camera.fov=o.fov??42;camera.updateProjectionMatrix();camera.position.set(P[0]+c[0],c[1],P[1]+c[2]);camera.lookAt(P[0]+a[0],a[1],P[1]+a[2]);if(o.roll)camera.rotateZ(o.roll);
    rig.fill.position.copy(camera.position);rig.fill.target.position.set(P[0],1.5,P[1]);if(o.fill)rig.fill.intensity=o.fill;
    film.__r(scene,camera,{...look,focus:o.focus});
   };
   g.__hour=o.hour??16.2;},o);
  await wait(o.wait??1500);await shot(o.n||'t'+i);
 }
};
