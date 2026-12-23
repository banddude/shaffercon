import * as T from 'three';
import {electrician} from '../night-shift/models';
import {paint} from '../night-shift/view';
import {streets} from './streets';
import {nightLights} from './nightLights';
import {landmarks} from './landmarks';
import {person,puppy,skateboard,van,car} from './motion';
import {places,roads,lakes,byId} from './cityMap';
import {railArt} from './railArt';
import {raceArt} from './rallyArt';
import type {Adventure} from './adventure';
import {door,shoreline} from './cityGame';
import {distance,clamp,type Point} from './travel';

const pi=Math.PI;
function sky(top:string,bottom:string){
 const c=document.createElement('canvas');c.width=4;c.height=256;
 const g=c.getContext('2d')!,fill=g.createLinearGradient(0,0,0,256);
 fill.addColorStop(0,top);fill.addColorStop(.62,bottom);g.fillStyle=fill;g.fillRect(0,0,4,256);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
// Lit, opaque meshes cast and receive the sun. Flat signs and decals stay as painted.
function shade3d(root:T.Object3D){
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return;
  const m=Array.isArray(o.material)?o.material[0]:o.material;
  if(m.transparent||m instanceof T.MeshBasicMaterial)return;
  o.castShadow=o.receiveShadow=true;
 });
}
function swan(){
 const root=new T.Group();
 function oval(tint:number,x:number,y:number,z:number,w:number,h:number,d:number){
  const part=new T.Mesh(new T.SphereGeometry(1,12,9),new T.MeshStandardMaterial({color:tint,roughness:.64}));
  root.add(part);part.scale.set(w,h,d);part.position.set(x,y,z);return part;
 }
 const foam=0xfffcf3;
 oval(foam,0,.26,0,1,.38,1.67);
 oval(paint.blue,0,.53,0,.78,.13,1.1);
 for(const s of [-1,1]){
  oval(foam,s*.81,.64,-.3,.25,.51,1.06).rotation.x=.33;
  oval(paint.edge,s*.202,1.81,1.33,.048,.057,.08);
 }
 oval(foam,0,1,1.18,.2,.83,.23).rotation.x=.13;
 oval(foam,0,1.76,1.28,.241,.255,.289);
 oval(0xff7625,0,1.7,1.61,.16,.086,.21);
 return root;
}
// One floating badge per neighbor, independent of device fonts.
function badge(done:boolean){
 const c=document.createElement('canvas');c.width=c.height=128;
 const g=c.getContext('2d')!;
 g.fillStyle=done?'#54ffe1':'#ffbb35';g.lineWidth=8;g.strokeStyle='#111c34';
 g.beginPath();g.arc(64,57,47,0,2*pi);g.fill();g.stroke();
 g.beginPath();g.lineCap='round';g.lineWidth=13;
 if(done){g.moveTo(41,57);g.lineTo(56,72);g.lineTo(87,41);}
 else{g.moveTo(64,30);g.lineTo(64,57);g.moveTo(64,79);g.lineTo(64,80);}
 g.stroke();
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 return new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false});
}

export function renderCity(canvas:HTMLCanvasElement,game:Adventure){
 const r=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'});
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.12;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.08,480);
 scene.background=sky('#5aa7ee','#ffd9bc');scene.fog=new T.Fog(0xffd9bc,48,223);
 const sun=new T.DirectionalLight(0xffe1b3,2.04);
 sun.position.set(-7,11,6);
 const hemi=new T.HemisphereLight(0xd8ecff,0xb9a08c,1.55);scene.add(hemi,sun,sun.target);
 sun.intensity=3.1;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;
 Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:80});
 const shop=byId.shop;
 const cut=streets(scene);landmarks(scene);
 const highlights=railArt(scene);
 const lights=nightLights(scene),circuit=raceArt(scene);let dusk=false;
 const plots=scene.children.filter(o=>o.userData.place);
 const target=new T.Vector3(),ground=new T.Plane(new T.Vector3(0,1,0),0),ray=new T.Raycaster();
 const pivotCorrection=new T.Vector3();
 const actor=electrician(),truck=van(),deck=skateboard(),dog=puppy(),boat=swan();
 scene.add(actor.root,truck.root,deck,dog.root,boat);
 const badgeMat=[badge(false),badge(true)];
 const shade=new T.MeshBasicMaterial({color:paint.edge,opacity:.23,transparent:true,depthWrite:false});
 const oval=new T.CircleGeometry(1,18).rotateX(-pi/2);
 function shadow(obj:T.Object3D,w:number,d:number){
  const m=new T.Mesh(oval,shade);m.scale.set(w,1,d);m.position.set(.045,.114,-.05);obj.add(m);return m;
 }
 const feet=new T.Group();scene.add(feet);shadow(feet,.61,.41);
 shadow(truck.root,1.3,2.35);shadow(dog.root,.33,.41);
 const contacts=places.map(({id},i)=>{
   const p=door(id),npc=person(i),mark=new T.Sprite(badgeMat[0]);
   npc.root.position.set(p.x,0,p.z);shadow(npc.root,.52,.34);
   scene.add(npc.root,mark);
   return {id,p,npc,mark,offset:0};
 });
 // Background traffic yields to the character and the parked van.
 const routes=roads.flatMap(({points,width})=>points.slice(1).flatMap(([x,z],i)=>{
   const [a,b]=points[i],len=Math.hypot(x-a,z-b);
   return len<23?[]:[{x:a,z:b,dx:(x-a)/len,dz:(z-b)/len,len,width}];
 }));
 const traffic=routes.map(({x,z,dx,dz,len,width},i)=>{
   const walk=i%3===0||i===1,npc=walk?person(i+12):null;
   const obj=npc?.root||car(i),dir=i%2?-1:1;
   const side=(walk?width*.5+1.08:width*.235)*dir;
   obj.rotation.y=Math.atan2(dx*dir,dz*dir);shadow(obj,walk?.47:1.05,walk?.32:1.86);scene.add(obj);
   let pos=(i*13.71+7)%len;
   return (t:number,dt:number,intro:boolean)=>{
    const next=(pos+len+dir*dt*(walk?1.43:5.45+i%4))%len;
    const dest={x:x+next*dx-side*dz,z:z+next*dz+side*dx};
    const moving=distance(dest,game.player)>(walk?1.08:3.6)&&distance(dest,game.data.van)>3.87;
    if(moving)pos=next;
    obj.position.set(x+pos*dx-side*dz,0,z+pos*dz+side*dx);
    const echo=lakes[1];
    obj.visible=!game.race&&!game.jam&&!(game.boating&&Math.hypot((obj.position.x-echo.x)/(echo.rx+1),(obj.position.z-echo.z)/(echo.rz+1))<1)&&!intro&&distance(obj.position,game.player)<58&&distance(obj.position,game.player)>(walk?.82:2.8)&&distance(obj.position,game.data.van)>2.88;
    if(obj.visible){obj.scale.setScalar(clamp(Math.min(pos,len-pos)/2,.04,1));npc?.animate(t,moving);}
   };
 });
 const material=(color:number)=>new T.MeshBasicMaterial({color});
 const gold=material(paint.gold),mint=material(paint.mint);
 const ring=new T.Mesh(new T.TorusGeometry(1.04,.063,7,48),gold);
 ring.rotation.x=pi/2;scene.add(ring);
 const dot=new T.SphereGeometry(.105,6,5);
 const dots=Array.from({length:28},()=>{const o=new T.Mesh(dot,mint);scene.add(o);return o;});
 const tickets=Array.from({length:3},()=>{
   const o=new T.Mesh(new T.BoxGeometry(1.16,.62,.1),gold);
   const band=new T.Mesh(new T.BoxGeometry(.118,.625,.108),material(paint.hot));band.position.x=.31;o.add(band);scene.add(o);return o;
 });
 const hoops=shoreline.map((p,i)=>{
   const o=new T.Mesh(new T.TorusGeometry(1.66,.106,8,38),gold);
   o.position.set(p.x,1.55,p.z);
   const prev=shoreline[i-1]||lakes[1];
   o.rotation.y=Math.atan2(p.x-prev.x,p.z-prev.z);scene.add(o);return o;
 });
 const sparkle=new T.InstancedMesh(new T.BoxGeometry(.09,.21,.05),gold,68);
 const color=new T.Color(),matrix=new T.Object3D();
 for(let i=0;i<68;i++)sparkle.setColorAt(i,color.setHex([paint.blue,paint.hot,paint.gold,paint.mint][i%4]));
 sparkle.material=material(0xffffff);scene.add(sparkle);sparkle.frustumCulled=false;
 shade3d(scene);let shaded=0;
 let w=0,h=0,zoom=0,lastTitle=true,first=true,lastSpot=-1,groundLift=0;
 const focus=new T.Vector3(),eye=new T.Vector3();
 function draw(t:number,dt:number,intro:boolean){
   const W=canvas.clientWidth||1,H=canvas.clientHeight||1;
   if(w!==W||h!==H){
     w=W;h=H;r.setPixelRatio(Math.min(1.6,devicePixelRatio||1,Math.sqrt(1900000/(W*H))));r.setSize(w,h,false);
     camera.aspect=w/h;camera.updateProjectionMatrix();
   }
   const a=game.data,p=game.player,skating=a.ride==='skate';
   if(a.night!==dusk){
    dusk=a.night;
    hemi.intensity=dusk?1.25:1.55;
    hemi.color.setHex(dusk?0xbccaff:0xd8ecff);
    sun.intensity=dusk?1.2:3.1;sun.color.setHex(dusk?0xa4b5ff:0xffe1b3);
    scene.fog!.color.setHex(dusk?0x554676:0xffd9bc);
    (scene.background as T.Texture).dispose();scene.background=dusk?sky('#171a45','#554676'):sky('#5aa7ee','#ffd9bc');
   }
   lights(t,dusk);
   const snap=first||lastTitle!==intro||Math.hypot(focus.x-p.x,focus.z-p.z)>14;
   const blend=snap?1:1-Math.exp(-9*dt);
   zoom+=((game.driving?.44:game.boating?.21:0)+Math.min(.26,game.speed*.013)-zoom)*blend;
   const shot=game.camera,race=game.race;
   circuit(race,t);
   highlights(skating&&game.skate.spot?game.skate.spot.id:'',t);
   if(race){
     const at=race.data.at,c=race.course;
     const front=c.pose(at+7),back=c.pose(at-4),center=c.pose(at);
     const dir=Math.atan2(front.x-back.x,front.z-back.z);
     const factor=clamp(.79+.27/camera.aspect,.94,1.3);
     camera.position.set(center.x-Math.sin(dir)*10.3*factor,7.75*factor,center.z-Math.cos(dir)*10.3*factor);
     camera.lookAt(center.x+Math.sin(dir)*6.65,.53,center.z+Math.cos(dir)*6.65);
   }else if(game.jam?.cam){
     // Keep the camera on the approach axis for the full line. The controls
     // project through the same angle, even after a 180 or a boardslide.
     const yaw=game.viewAngle,dx=Math.sin(yaw),dz=-Math.cos(yaw);
     const k=clamp(.76+.12/camera.aspect,.86,1.1);
     const fov=51+Math.min(12,game.speed*1.3);if(Math.abs(camera.fov-fov)>.1){camera.fov+=(fov-camera.fov)*blend;camera.updateProjectionMatrix();}
     const lift=game.skate.lock?.rail.height||0;
     groundLift+= (lift-groundLift)*blend;
     eye.set(p.x,groundLift*.54,p.z);
     focus.lerp(eye,snap||game.jam.mark!==lastSpot?1:1-Math.exp(-16*dt));
     camera.position.set(focus.x-dx*6.12*k,focus.y+3.55*k,focus.z-dz*6.12*k);
     camera.lookAt(focus.x+dx*1.6,focus.y+1,focus.z+dz*1.6);
   }else if(shot){
     const radius=shot.range*(game.driving?1.5:1);
     camera.position.set(p.x+Math.sin(shot.yaw)*radius,1.6+radius*.18,p.z+Math.cos(shot.yaw)*radius);
     camera.lookAt(p.x,1.23+radius*.06,p.z);
   }else if(intro){
     camera.position.set(shop.x+4.1,2.62,shop.z+11.65);camera.lookAt(shop.x-.07,1.37,shop.z+5.5);
   }else{
     const factor=(1+zoom+clamp((1-camera.aspect)*.48,0,.3))*(game.jam?.68:skating?.87:game.driving?1:.74);
     eye.set(p.x+Math.sin(a.angle)*game.speed*(skating?clamp(camera.aspect*.16,.06,.155):.088),0,p.z+Math.cos(a.angle)*game.speed*(skating?.14:.088));
     focus.lerp(eye,blend);
     camera.position.set(focus.x,(game.jam?5.8:9.25)*factor,focus.z+10.6*factor);
     camera.lookAt(focus.x,game.jam?1.02+(game.skate.lock?.rail.height||0)*.53:.37,focus.z-1.38*factor);
   }
   lastSpot=game.jam?.mark??-1;first=false;lastTitle=intro;cut(p.x,p.z,t,game.boating,game.driving||game.boating?undefined:a.van);
   for(const plot of plots){
    const {x,z}=plot.position;
    if(shot||race||game.jam?.cam){
      // A close-up should never put the lens inside the neighbor’s building.
      const dx=camera.position.x-p.x,dz=camera.position.z-p.z;
      const k=clamp(((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz),0,1);
      plot.visible=Math.abs(x-p.x-dx*k)>6.04||Math.abs(z-p.z-dz*k)>4.55;
    }else plot.visible=intro||Math.abs(x-p.x)>6.55||z<p.z-4.4||z>p.z+18+zoom*11;
   }
   const style=game.skate?.pose(game.jump);
   if(!game.jam&&camera.fov!==51){camera.fov=51;camera.updateProjectionMatrix();}
   const jump=skating&&style?style.height:1.27*Math.sin(pi*game.jump/.62);
   actor.root.visible=!game.driving||intro;
   actor.root.position.set(intro?shop.x+1.22:p.x,intro?0:jump+(game.boating?.58:0),intro?shop.z+7.3:p.z);
   actor.root.rotation.y=intro?.32:shot&&!game.boating?shot.yaw:a.angle;
   actor.animate(t,dt,skating||game.boating||intro?0:Math.min(1,game.speed/5.36),false);
   if(skating&&style)actor.rideBoard(style,game.speed,clamp(game.steer,-1,1),t,dt);
   feet.position.set(actor.root.position.x,0,actor.root.position.z);feet.visible=actor.root.visible&&!game.boating;
   deck.visible=skating&&!intro;deck.position.set(p.x,jump,p.z);
   if(style&&skating){
    deck.rotation.set(style.pitch,a.angle+style.spin,style.roll,'YXZ');
    deck.position.y+=.16;
    deck.position.add(pivotCorrection.set(0,-.16,0).applyQuaternion(deck.quaternion));
   }
   boat.visible=game.boating;boat.position.set(p.x,Math.sin(t*4)*.046,p.z);boat.rotation.y=a.angle;
   truck.root.visible=!game.jam;
   truck.root.position.set(intro?shop.x+4.63:a.van.x,0,intro?shop.z+5.7:a.van.z);
   truck.root.rotation.y=intro?-.53:a.van.angle;
   truck.animate(t,game.driving?game.speed:0,clamp(game.steer,-1,1));
   dog.root.visible=intro||!!game.dog||game.following;
   if(dog.root.visible){
    const at=intro?{x:shop.x+.2,z:shop.z+7.94}:shot&&game.following?{x:p.x+1.05,z:p.z+.45}:game.dog||{x:p.x-1.2-Math.sin(a.angle),z:p.z-Math.cos(a.angle)};
    eye.set(at.x,0,at.z);
    dog.root.position.lerp(eye,!game.following||snap||dog.root.position.distanceTo(eye)>8?1:blend);
    dog.root.rotation.y=intro?.57:shot?shot.yaw:Math.atan2(p.x-at.x,p.z-at.z);
    dog.animate(t,game.following&&game.speed>0);
   }
   for(const contact of contacts){
    const {id,p:pt,npc,mark}=contact;
    const d=distance(p,pt);
    npc.root.visible=mark.visible=!intro&&!race&&!game.jam&&d<46;
    if(!npc.root.visible)continue;
    // Guided routes end at the pinned doorstep. Give the neighbor a
    // spot next to the visitor, including when the van is left at the curb.
    const room=(offset:number,margin:number)=>{
     const x=pt.x+offset,z=pt.z;
     if(!game.driving&&Math.hypot(p.x-x,p.z-z)<1.12+margin)return false;
     if(dog.root.visible&&Math.hypot(dog.root.position.x-x,dog.root.position.z-z)<.85+margin)return false;
     const dx=x-a.van.x,dz=z-a.van.z,c=Math.cos(a.van.angle),s=Math.sin(a.van.angle);
     return Math.abs(dx*c-dz*s)>1.58+margin||Math.abs(dx*s+dz*c)>2.69+margin;
    };
    if(room(0,.72))contact.offset=0;
    else if(!room(contact.offset,.1))contact.offset=[-1.55,1.55,-3.15,3.15,-4.14,4.76].find(n=>room(n,.18))??0;
    const destination=pt.x+contact.offset,drift=destination-npc.root.position.x;
    const stepping=!shot&&!snap&&Math.abs(drift)>.05;
    npc.root.position.x+=stepping?clamp(drift,-dt*6,dt*6):drift;
    npc.root.rotation.y=shot?shot.yaw:stepping?Math.sign(drift)*pi/2:d<7?Math.atan2(p.x-npc.root.position.x,p.z-pt.z):.24;
    npc.animate(t,stepping);
    mark.visible=!game.jam&&!shot&&d<24;mark.material=badgeMat[+a.completed.includes(id)];
    mark.scale.setScalar(a.track===id?1.12:.82);
    mark.position.set(npc.root.position.x,2.75+.095*Math.sin(t*3),pt.z);
   }
   traffic.forEach(step=>step(t,dt,intro));
   const goal=game.goal,extras=game.objectives;
   ring.visible=!!goal&&!intro&&!shot;
   if(goal){
    ring.position.set(goal.x,.16,goal.z);ring.scale.setScalar((game.boating?1.58:1.15)+Math.sin(t*4)*.09);
   }
   hoops.forEach((o,i)=>{o.visible=game.boating&&a.boat===i;o.position.y=1.58+.09*Math.sin(2.2*t+i);});
   tickets.forEach((o,i)=>{
    o.visible=a.track==='stadium'&&!!extras[i];
    if(o.visible){o.rotation.y=t*2;o.position.set(extras[i].x,1+.12*Math.cos(t*4+i),extras[i].z);}
   });
   const line=[p,...game.route];
   let n=1,offset=.41+t*1.6%1;
   for(const o of dots){
    while(n<line.length&&distance(line[n-1],line[n])<offset){offset-=distance(line[n-1],line[n]);n++;}
    o.visible=n<line.length;
    if(!o.visible)continue;
    const u=line[n-1],v=line[n],k=offset/Math.max(.01,distance(u,v));
    o.position.set(u.x+k*(v.x-u.x),.24,u.z+k*(v.z-u.z));offset+=1;
   }
   const clean=skating&&game.skate.perfect&&game.skate.landing>0;
   sparkle.visible=!!game.win||!!race?.finished||!!game.jam&&!game.jam.left||clean;
   if(game.skate.lock&&skating){
    const grind=game.skate.lock;
    sparkle.visible=grind.kind!==3;
    sparkle.count=14;
    for(let i=0;i<sparkle.count;i++){
      const f=(t*5+i*.404)%1,r=(i%2?1:-1)*f*.24;
      const rear=grind.kind===2?-.393:grind.kind===1?.393:i%3?.393:-.393;
      const trail=rear+f*.91;
      matrix.position.set(p.x-grind.ux*trail+grind.uz*r,grind.rail.height+.04+Math.sin(f*Math.PI)*.19,p.z-grind.uz*trail-grind.ux*r);
      matrix.rotation.set(t+i,a.angle,f*8);matrix.scale.set(.33,.49,.3);matrix.updateMatrix();sparkle.setMatrixAt(i,matrix.matrix);
    }
    matrix.scale.setScalar(1);sparkle.instanceMatrix.needsUpdate=true;
   }else if(clean){
    const k=1-game.skate.landing/.22;
    sparkle.count=18;
    for(let i=0;i<sparkle.count;i++){
     const rad=(.32+k*(1.16+.23*(i%3))),u=i*pi/9;
     matrix.position.set(p.x+Math.cos(u)*rad,.17+Math.sin(k*pi)*(.28+.14*(i%3)),p.z+Math.sin(u)*rad);
     matrix.rotation.set(u,-u,k*7);matrix.updateMatrix();sparkle.setMatrixAt(i,matrix.matrix);
    }
    sparkle.instanceMatrix.needsUpdate=true;
   }else if(sparkle.visible){
    sparkle.count=68;
    for(let i=0;i<68;i++){
     const drop=(i*.71+t*.48)%1;
     matrix.position.set(p.x+Math.sin(i*5)*(2+i%6),8-8*drop,p.z+Math.cos(i*5)*(2+i%6));
     matrix.rotation.set(t*4+i,t*2,i+drop*6);matrix.updateMatrix();sparkle.setMatrixAt(i,matrix.matrix);
    }
    sparkle.instanceMatrix.needsUpdate=true;
   }
   // Keep the shadow box around the player. Late-built scenery joins within a second.
   sun.position.set(p.x-14,24,p.z+11);sun.target.position.set(p.x,0,p.z);
   if(t-shaded>1){shaded=t;shade3d(scene);}
   r.render(scene,camera);
 }
 function pick(x:number,y:number):Point|null{
   const b=canvas.getBoundingClientRect();
   ray.setFromCamera(new T.Vector2((x-b.left)*2/b.width-1,1-(y-b.top)*2/b.height),camera);
   for(const {mark,p} of contacts)if(mark.visible&&ray.ray.distanceToPoint(mark.position)<.84)return {...p};
   if(!ray.ray.intersectPlane(ground,target))return null;
   return {x:target.x,z:target.z};
 }
 function close(){
   const disposed=new Set<T.Material>();
   scene.traverse(o=>{
    if(o instanceof T.Mesh||o instanceof T.Sprite||o instanceof T.Points||o instanceof T.Line){
     o.geometry.dispose();if(o instanceof T.InstancedMesh)o.dispose();
     for(const m of Array.isArray(o.material)?o.material:[o.material])disposed.add(m);
    }
   });
   badgeMat.forEach(m=>disposed.add(m));
   if(scene.background instanceof T.Texture)scene.background.dispose();
   disposed.forEach(m=>{if('map' in m&&m.map instanceof T.Texture)m.map.dispose();m.dispose();});
   r.dispose();
 }
 return {draw,pick,close};
}
