import * as T from 'three';
import {Person} from './crew/body';
import {castLook,stranger,dress,me,type Me} from './crew/looks';
import {Extra} from './crew/extra';
import type {Stage} from './site/stage';
import type {Bench} from './bench/bench';
import type {Tackle} from './town/tackle';
import {beam,helpSprite,makeCart} from './carts';
import {discard} from './site/clay';
import type {Folk} from './company/favors';
import type {Offer,Paid} from './lifts';
import {lamps} from './company/ops';
import {paint} from '../night-shift/view';
import {streets,setDay,shared,DIP} from './town';
import {Rain,umbrella} from './town/rain';
import {Overhead} from './town/overhead';
import {daylight,shaded,sunDir,slow} from './town/look';
import {compares,easel} from './town/bake';
import {streetDistance} from './streetLayout';
import {nightLights} from './nightLights';
import {landmarks} from './landmarks';
import {present,puppy} from './motion';
import {van,car} from './town/vehicles';
import {eave} from './town/houses';
import {town as buildings} from './infill';
import {Clutter,type Knock,type Mover} from './town/clutter';
import {Wild,type Fuss} from './town/wild';
import {Skids} from './town/skids';
import {Strings,bulbSprite} from './town/bulbs';
import {bulbs,christmas,festive,presentAt} from './strings';
import {ranRed,streetMap,StreetLife,type Corner,type You} from './town/streetlife';
import {makeDeck,rampArt,bubble,pinSprite} from './deck';
import {board as plank} from './board';
import {deckFor} from './skateList';
import {tape} from './tape';
import type {Fx} from './skate';
import {barks} from './company/scenes';
import {places,roads,lakes,parks,streetAt,byId} from './cityMap';
import {Puffs,type Ground} from './crew/puffs';
import {Film,surroundings,type Look} from './film';
import type {Landing} from './crew/gait';
import {railArt} from './railArt';
import {raceArt} from './rallyArt';
import type {Adventure} from './adventure';
import {door,shoreline} from './cityGame';
import {awnings,backup,block,cutaway,ducking,measure,peek,post} from './footing';
import {grinds} from './skate';
import {distance,clamp,clear,sightline,type Point,type Spot} from './travel';

const {lerp}=T.MathUtils;

const pi=Math.PI;
// The town carries its own shadows. Things that move cast a live one, and stand in the shade like everything else.
function live(root:T.Object3D){
 root.traverse(o=>{if(!(o instanceof T.Mesh))return;o.castShadow=o.receiveShadow=true;for(const m of Array.isArray(o.material)?o.material:[o.material])shaded(m);});
}
/** The street is one step down from the sidewalk. */
const step=(x:number,z:number)=>{const d=streetDistance(x,z);return d>.14?0:-DIP*(1-T.MathUtils.smoothstep(d,-.05,.14));};
/** Which neighbor waits at each stop. */
export const hosts:Record<string,string>={shop:'jo',griffith:'celeste',hollywood:'ray',lake:'iris',tacos:'nico',echo:'june',river:'milo',stadium:'lou',market:'rosa',station:'kai',downtown:'sam'};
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
 g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=9;g.shadowOffsetY=4;
 g.fillStyle=done?'#2b7fbd':'#ffffff';g.beginPath();g.arc(64,57,44,0,2*pi);g.fill();g.beginPath();g.moveTo(50,95);g.lineTo(78,95);g.lineTo(64,116);g.fill();
 g.shadowColor='transparent';g.strokeStyle=done?'#ffffff':'#2b7fbd';
 g.beginPath();g.lineCap='round';g.lineWidth=13;
 if(done){g.moveTo(43,57);g.lineTo(57,71);g.lineTo(85,43);}
 else{g.moveTo(64,31);g.lineTo(64,60);g.moveTo(64,81);g.lineTo(64,82);}
 g.stroke();
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 return new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false,fog:false});
}

/** Six hearts that drift up and fade, for the only reason there is. */
function hearts(){
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d')!;g.fillStyle='#ff4f7a';g.strokeStyle='#ffffff';g.lineWidth=5;g.lineJoin='round';g.beginPath();g.moveTo(32,55);g.bezierCurveTo(4,34,8,9,24,10);g.bezierCurveTo(30,11,32,18,32,20);g.bezierCurveTo(32,18,34,11,40,10);g.bezierCurveTo(56,9,60,34,32,55);g.closePath();g.stroke();g.fill();
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const group=new T.Group(),all=Array.from({length:6},()=>{const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false,fog:false}));s.renderOrder=8;group.add(s);return s;});group.visible=false;
 return {group,step(t:number,joy:number,x:number,y:number,z:number){group.visible=joy>.02;if(group.visible)all.forEach((s,i)=>{const k=(t*.62+i/6)%1,a=i*2.4;s.position.set(x+Math.cos(a)*(.16+.22*k),y+.25+.85*k,z+Math.sin(a)*(.16+.22*k));s.scale.setScalar((.10+.09*Math.sin(Math.PI*Math.min(1,k*1.6)))*Math.min(1,joy*1.5));s.material.opacity=Math.min(1,k*8)*(1-k**3);});}};
}
/** How bright the camera is set outdoors. */
const outside=.72;
const vanGap={d:9,nx:0,nz:1},season=festive();
for(const l of buildings){const e=eave(l),z=l.d/2+(e?.d??0)/2;if(e)awnings.push(block(l.x+Math.sin(l.turn)*z,l.z+Math.cos(l.turn)*z,e.w,e.d,l.turn));}
const street:Look={ao:.62,reach:.85,glow:.6,warm:.75,rich:.10,edge:.22};
export async function renderCity(canvas:HTMLCanvasElement,game:Adventure,people:Promise<unknown>=Promise.resolve(),diet=0,/** You start in a room, so the streets can wait. */inside=false){
 const r=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'});r.debug.checkShaderErrors=process.env.NODE_ENV!=='production';slow.shade=!compares(r);
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=outside;
 const film=new Film(r,diet),mirror=surroundings(r);let air:T.Texture=mirror.blank;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.08,480);
 scene.fog=new T.Fog(0xe9cfb4,50,420);
 const sun=new T.DirectionalLight(0xffe1b3,2.04);
 const hemi=new T.HemisphereLight(0xdcecff,0xc09f86,1.5),fill=new T.DirectionalLight(0xffeedd,.95);scene.add(hemi,sun,sun.target,fill,fill.target);
 sun.castShadow=true;sun.shadow.mapSize.set(diet?1024:2048,diet?1024:2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;
 Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:70});
 const shop=byId.shop;
 const town=streets(scene,r,inside);landmarks(scene);let light=1;const cool=new T.Color();
 const highlights=railArt(scene);rampArt(scene);
 const lights=nightLights(scene),circuit=raceArt(scene);let dusk=false;
 const plots=scene.children.filter(o=>o.userData.place);
 scene.environment=air;scene.environmentIntensity=.30;
 /** What the first second cannot do without: the streets, the trees, the sky, signs within a few steps, and you. Everything else walks in a moment later. */
 const ball=new T.Sphere(),yours:T.Object3D[]=[],bones=new Set(['town','ground','leaf-palm','leaf-crown','leaf-blade']);
 const closeBy=(q:T.Object3D)=>{
  const o=q as T.InstancedMesh;for(let k:T.Object3D|null=q;k;k=k.parent){if(yours.includes(k))return true;if(!k.visible)return false;}
  const m=o.material as unknown as T.Material;if(o.name==='sky'||bones.has(m.name)&&(m.name!=='town'||!o.isInstancedMesh))return true;
  if(!o.isMesh||o.isInstancedMesh||m.transparent||!(m instanceof T.MeshStandardMaterial))return false;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();ball.copy(g.boundingSphere!).applyMatrix4(o.matrixWorld);
  return Math.hypot(ball.center.x-game.player.x,ball.center.z-game.player.z)-ball.radius<24;
 };
 const frame0=()=>{const {x,z}=game.player;town.step(x,z,0);camera.position.set(x,3,z+6);camera.lookAt(x,1,z);camera.updateMatrixWorld();scene.updateMatrixWorld();};
 // The people come last. While they are on their way, the graphics driver gets to know the streets.
 frame0();if(!inside)film.early(scene,camera,closeBy);
 try{await people;}catch(e){r.dispose();throw e;}
 const target=new T.Vector3(),ground=new T.Plane(new T.Vector3(0,1,0),0),ray=new T.Raycaster();
 const pivotCorrection=new T.Vector3();
 let who=me(),rank=0,boarding=false;
 const actor=new Person(dress(who)),truck=van(),deck=makeDeck(),dog=puppy(season),boat=swan();truck.dress(game.log.rig.paint,game.log.rig.roof);
 scene.add(actor.root,truck.root,deck,dog.root,boat);
 const love=hearts();scene.add(love.group);let joy=0;
 const badgeMat=[badge(false),badge(true)];
 const shade=new T.MeshBasicMaterial({color:paint.edge,opacity:.16,transparent:true,depthWrite:false});
 const oval=new T.CircleGeometry(1,18).rotateX(-pi/2);
 function shadow(obj:T.Object3D,w:number,d:number){
  const m=new T.Mesh(oval,shade);m.scale.set(w*.8,1,d*.8);m.position.set(0,.02,0);m.visible=false;obj.add(m);return m;
 }
 const feet=new T.Group();scene.add(feet);shadow(feet,.61,.41);
 shadow(truck.root,1.3,2.35);shadow(dog.root,.33,.41);
 const contacts=places.map(({id},i)=>{
   const p=door(id),npc=new Extra(castLook(hosts[id])),mark=new T.Sprite(badgeMat[0]);
   npc.root.position.set(p.x,0,p.z);shadow(npc.root,.52,.34);
   scene.add(npc.root,mark);
   void i;return {id,p,npc,mark,offset:0};
 });
 // Cars, buses and people with places to be. streetlife.ts decides where, this draws them.
 const small=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches,life=new StreetLife(small?14:20,small?9:13,id=>id%16===7?2.9:1.9);
 const autos=life.cars.map(c=>{const o=car(c.id);live(o);shadow(o,1.05,c.half);o.visible=false;scene.add(o);return o;});
 const late:{npc:Extra;busy:number;/** When they jumped out of the way, and how far they got. */hop:number;out:number;/** How open the umbrella is. */dry:number}[]=life.people.map((_,i)=>{const npc=new Extra(stranger(i*3+1));shadow(npc.root,.47,.32);npc.root.visible=false;scene.add(npc.root);return {npc,busy:0,hop:-9,out:0,dry:0};});
 const scram=(w:{npc:Extra;busy:number;hop:number},t:number)=>{if(t-w.hop<3.2)return false;w.hop=t;w.npc.play('cheer','wow');w.busy=t+2.6;return true;};
 const headed=(o:T.Vector3,ahead:number,wide:number)=>{const a=game.data.angle,p=game.player,s=Math.sin(a),c=Math.cos(a),dx=o.x-p.x,dz=o.z-p.z,u=(dx*s+dz*c)*(game.wheel.pace<0?-1:1);return u>-1&&u<ahead&&Math.abs(dx*c-dz*s)<wide;};
 const you:You={x:0,z:0,vx:0,vz:0,r:.4,van:false},lit:{c:Corner|null}={c:null},around:Spot[]=[];let quietStreet=true,bumpAt=-9,waited=0;
 function townsfolk(t:number,dt:number,hide:boolean,fresh:boolean){
   const p=game.player;
   if(hide){game.rigs.length=0;game.passing.far=99;if(!quietStreet){quietStreet=true;life.clear();for(const o of autos)o.visible=false;for(const w of late)w.npc.root.visible=false;}return;}
   const a=game.data,start=fresh||quietStreet,steering=game.driving&&!game.route.length;if(start&&!quietStreet)life.clear();quietStreet=false;
   Object.assign(you,{vx:start||!dt?0:clamp((p.x-you.x)/dt,-30,30),vz:start||!dt?0:clamp((p.z-you.z)/dt,-30,30),x:p.x,z:p.z,van:game.driving});
   around.length=0;if(!game.driving){const s=Math.sin(a.van.angle),c=Math.cos(a.van.angle);for(const o of [-1.4,0,1.4])around.push({x:a.van.x+s*o,z:a.van.z+c*o,r:1.0});}
   for(const f of game.folk)around.push({x:f.cart.x,z:f.cart.z,r:.95},{x:f.x,z:f.z,r:.3});
   for(let i=0;i<late.length;i++)life.people[i].hold=!!late[i].busy;
   if(steering&&game.wheel.hit>.2){const q=game.wheel.way;if(wild.ram(p.x+Math.sin(a.angle)*1.3*q,p.z+Math.cos(a.angle)*1.3*q)){game.deed('hydrant');quiet=0;shout('spout',t,18,'point');}}
   if(steering&&game.wheel.hit>.14){const s=Math.sin(a.angle),c=Math.cos(a.angle),q=game.wheel.way,who=life.bump(p.x+s*2*q,p.z+c*2*q,game.wheel.hit,s*q,c*q);if(who&&t-bumpAt>1.5){bumpAt=t;game.deed('dent');}if(who&&t>quiet-8){hush();const b=bubble(pickOf(barks.dent));scene.add(b);chat={s:b,who:autos[who.id],at:t};quiet=t+6;}}
   game.rigs.length=0;life.rain=dew.rain;life.step(dt,t,you,around,start);
   game.passing.far=99;
   life.cars.forEach((c,i)=>{
    const o=autos[i],d=c.on?distance(c,p):99,over=game.driving&&!steering&&d<2.8;o.visible=c.on&&d<74&&!over;if(!o.visible)return;if(d<game.passing.far){game.passing.far=d;game.passing.v=c.v;}
    const x=c.x+c.px,z=c.z+c.pz;o.position.set(x,-DIP,z);o.rotation.y=c.yaw;o.rotation.z=(c.px*Math.cos(c.yaw)-c.pz*Math.sin(c.yaw))*-.05*Math.min(1,c.sore);o.scale.setScalar(.3+.7*c.shown);
    if(d<11){game.bumps.push(block(x,z,1.9,c.half*2+.1,c.yaw,1.5));const bus=c.half>2.5;game.rigs.push({x,z,angle:c.yaw,kind:bus?'bus':c.id%9===4?'taxi':'car',w:.92,d:c.half,h:bus?2.66:1.38});}
   });
   life.people.forEach((q,i)=>{
    const w=late[i],o=w.npc.root,d=q.on?distance(q,p):99;o.visible=q.on&&d<58;if(!o.visible)return;
    if(w.busy&&t>w.busy){w.busy=0;w.npc.play('none','calm');}
    // Two out of three people own an umbrella. The third one runs his car wash.
    // Point a camera at people and they can't help it.
    if(game.camera&&!game.camera.at&&!game.camera.van&&!w.busy&&d<9){w.busy=t+2.6;w.npc.play((['wave','cheer','thumbs','dance'] as const)[i%4],'happy');}
    const shut=dew.rain<.22||i%3===2;w.dry=clamp(w.dry+(shut?-1:1)*dt*2.6,0,1);if(!w.busy)w.npc.play(w.dry>.05?'thumbs':'none');
    const k=(t-w.hop)/.52,up=k>=0&&k<1?.62*Math.sin(pi*k):0,run=t-w.hop<2.4;w.out+=((run?1.05:0)-w.out)*(1-Math.exp(-dt*(run?8:1.6)));
    o.position.set(q.x-Math.cos(q.yaw)*w.out,up,q.z+Math.sin(q.yaw)*w.out);o.rotation.y=w.busy&&d<9?game.camera&&!game.camera.at?Math.atan2(camera.position.x-q.x,camera.position.z-q.z):Math.atan2(p.x-q.x,p.z-q.z):q.yaw;o.scale.setScalar(.3+.7*q.shown);
    if(steering&&game.speed>3.4&&headed(o.position,2.6+game.speed*.42,1.75)&&scram(w,t)){shout('van',t,9);game.deed('scram');}
    if(d<9&&!(up&&game.driving))game.bumps.push(post(o.position.x,o.position.z,.24,1.7));w.npc.update(t,dt,q.v);
   });
   for(const c of life.honks.splice(0)){const d=distance(c,p);honks.push({pitch:c.pitch,far:d});if(c.sore<2.5&&d<20)game.deed('jam');if(d<13&&c.sore<2.5&&t>quiet-6){hush();const s=bubble(pickOf(barks.jam));scene.add(s);chat={s,who:autos[c.id],at:t};quiet=t+6;}}
   if(steering&&game.speed>4&&ranRed(t,p.x,p.z,you.vx,you.vz,lit)&&shout('red',t,24,'point'))game.deed('red');
   // Stand at a signal long enough and it counts.
   const idle=a.ride==='foot'&&game.speed<.1&&!game.route.length&&streetMap().corners.some(c=>c.g.lit&&Math.hypot(c.x-p.x,c.z-p.z)<11);waited=idle?waited+dt:0;if(waited>1)game.deed('patience',waited,true);
 }
 /** Signs over people shrink away when the camera is about to bump into them. */
 const clearOf=(o:T.Vector3)=>{const d=Math.hypot(camera.position.x-o.x,camera.position.z-o.z);return d>3.4?1:d<1.9?.001:(d-1.9)/1.5;};
 // People on the street have opinions.
 const walkers=late,honks:{pitch:number;far:number}[]=[];let chat:{s:T.Sprite;who:T.Object3D;at:number;/** How high up it floats, and for how long. */up?:number;hold?:number}|null=null,quiet=4,ran=0;
 const pickOf=(a:readonly string[])=>a[Math.floor(Math.random()*a.length)];
 function shout(kind:keyof typeof barks,t:number,range=9,act?:'cheer'|'wave'|'facepalm'|'point'|'shrug'){
   const p=game.player,near=[...walkers.map(w=>w.npc),...contacts.map(c=>c.npc)].filter(n=>n.root.visible&&Math.hypot(n.root.position.x-p.x,n.root.position.z-p.z)<range).sort((a,b)=>a.root.position.distanceTo(actor.root.position)-b.root.position.distanceTo(actor.root.position))[0];
   if(!near)return false;hush();const s=bubble(pickOf(barks[kind]));scene.add(s);chat={s,who:near.root,at:t};quiet=t+7+Math.random()*6;
   const w=walkers.find(x=>x.npc===near);if(w&&act){near.play(act,act==='facepalm'?'sad':'happy');w.busy=t+1.7;}return true;
 }
 /** Everybody hears it. Everybody has something to say. Returns how many cars talked back. */
 function honk(t:number){
   let jumped=false,cars=0;for(const w of walkers)if(w.npc.root.visible&&distance(w.npc.root.position,game.player)<9&&scram(w,t))jumped=true;
   if(jumped||t>quiet-5)shout('honk',t,11);for(const o of autos)if(o.visible&&distance(o.position,game.player)<16)cars++;return cars;
 }
 function hush(){if(chat){chat.s.material.map?.dispose();chat.s.material.dispose();chat.s.removeFromParent();chat=null;}}
 // Somebody with a small problem and something next to them that quit working.
 type Local={f:Folk;npc:Extra;art:T.Group;mark:T.Sprite;at:number};
 let locals:Local[]=[],crowd:Folk[]|null=null;
 function gather(){
   if(crowd===game.folk)return;crowd=game.folk;hush();for(const l of locals){l.npc.dispose();l.npc.root.removeFromParent();discard(l.art);l.mark.material.map?.dispose();l.mark.material.dispose();l.mark.removeFromParent();}
   locals=crowd.map(f=>{
    const npc=new Extra(castLook(f.favor.look)),art=makeCart(f.favor),mark=helpSprite();npc.root.position.set(f.x,0,f.z);npc.root.rotation.y=f.yaw;shadow(npc.root,.5,.34);art.position.set(f.cart.x,0,f.cart.z);art.rotation.y=f.yaw;scene.add(npc.root,art,mark);live(art);return {f,npc,art,mark,at:-9};
   });
 }
 function neighbors(t:number,dt:number,hide:boolean){
   gather();const p=game.player,talking=!!game.camera?.at;
   for(const l of locals){
    const {f,npc,art,mark}=l,d=distance(p,f);if(d<9)game.bumps.push(post(f.x,f.z,.26,1.7),post(f.cart.x,f.cart.z,.92,1.5));npc.root.visible=art.visible=!hide&&d<74;mark.visible=npc.root.visible&&!f.done&&!talking&&d<60;if(!npc.root.visible)continue;
    const near=d<9||talking,turn=near?Math.atan2(p.x-f.x,p.z-f.z):f.yaw,off=Math.atan2(Math.sin(turn-npc.root.rotation.y),Math.cos(turn-npc.root.rotation.y));npc.root.rotation.y+=off*(1-Math.exp(-dt*6));
    npc.gaze=near?eye.set(p.x,1.6,p.z).clone():null;
    const act=talking&&d<3?f.mood==='cheer'?'cheer':'talk':f.done?d<9?'thumbs':'none':d<15?'wave':'think';npc.play(act,f.done||f.mood==='cheer'?'happy':talking?'talk':'sad');npc.update(t,dt,0);
    const far=clamp(camera.position.distanceTo(npc.root.position)/10,.86,2.3)*clearOf(npc.root.position);mark.scale.set(.74*far,.88*far,1);mark.position.set(f.x,2.12*(npc.style.height??1)+.10*Math.sin(t*3.4+f.x),f.z);
   }
 }
 // Everybody who thinks the van is a taxi: waiting at the curb, climbing in, and standing there afterward with an opinion.
 type Fare={o:Offer;npc:Extra;mark:T.Sprite;/** When they started for the door, and from where. */go:number;x:number;z:number;out:number};
 const fares=new Map<number,Fare>(),landed:{npc:Extra;at:number;stars:number;x:number;z:number;yaw:number;walk:number}[]=[];
 function person(look:string){const npc=new Extra(castLook(look));shadow(npc.root,.5,.34);scene.add(npc.root);return npc;}
 function gone(npc:Extra,mark?:T.Sprite){npc.dispose();npc.root.removeFromParent();if(mark){mark.material.map?.dispose();mark.material.dispose();mark.removeFromParent();}}
 function hails(t:number,dt:number,hide:boolean){
   const L=game.lifts,p=game.player,a=game.data,busy=!!shotUp();
   if(!hide)for(const o of L.offers)if(!fares.has(o.key)&&distance(o,p)<96){const npc=person(o.who.id),mark=bubble('Taxi!');scene.add(mark);npc.root.position.set(o.x,0,o.z);npc.root.rotation.y=o.yaw;live(npc.root);fares.set(o.key,{o,npc,mark,go:0,x:o.x,z:o.z,out:0});}
   for(const [key,f] of fares){
    const {o,npc,mark}=f,waiting=L.offers.includes(o),mine=L.ride?.from.key===key,d=distance(o,p);
    if(hide){npc.root.visible=mark.visible=false;if(!waiting){gone(npc,mark);fares.delete(key);}continue;}
    if(!waiting){
     // Across the sidewalk and in through the side door.
     if(!f.go)f.go=t;const k=(t-f.go)/.85;mark.visible=false;if(!mine||k>=1){gone(npc,mark);fares.delete(key);continue;}
     const q=k*k*(3-2*k);npc.root.position.set(f.x+(a.van.x-f.x)*q,.10*Math.sin(pi*k),f.z+(a.van.z-f.z)*q);npc.root.rotation.y=Math.atan2(a.van.x-f.x,a.van.z-f.z);npc.root.scale.setScalar(1-.5*q*q);npc.play('none','happy');npc.update(t,dt,3.4);continue;
    }
    if(d>104){gone(npc,mark);fares.delete(key);continue;}
    npc.root.visible=d<82;if(!npc.root.visible){mark.visible=false;continue;}
    // Nobody stands still while a van slides up to the curb.
    const back=game.driving&&d<4.4&&game.speed>3.2?1.15:0;f.out+=(back-f.out)*(1-Math.exp(-dt*(back?9:2)));f.x=o.x-Math.sin(o.yaw)*f.out;f.z=o.z-Math.cos(o.yaw)*f.out;npc.root.position.set(f.x,0,f.z);
    const turn=d<26?Math.atan2(p.x-f.x,p.z-f.z):o.yaw,off=Math.atan2(Math.sin(turn-npc.root.rotation.y),Math.cos(turn-npc.root.rotation.y));npc.root.rotation.y+=off*(1-Math.exp(-dt*6));npc.gaze=d<12?eye.set(p.x,1.6,p.z).clone():null;
    const eager=game.driving&&!L.ride;npc.play(eager&&d<46?d<20?'cheer':'wave':'none',eager?'happy':'calm');npc.update(t,dt,0);
    mark.visible=eager&&!busy&&d<82;if(mark.visible){const [bw,bh]=mark.userData.base,far=clamp(camera.position.distanceTo(npc.root.position)/8.4,.7,4.2)*(1+.05*Math.sin(t*6+o.key))*clearOf(npc.root.position);mark.scale.set(bw*far,bh*far,1);mark.position.set(f.x,1.98*(npc.style.height??1)+.06*Math.sin(t*5+o.key),f.z);}
    if(!game.driving&&d<9)game.bumps.push(post(f.x,f.z,.26,1.7));
    if(!game.driving&&d<3&&!chat&&t>quiet-7&&!busy){const s=bubble(pickOf(['Where’s your van?','You’re the taxi, right?','I’ll wait for the van.','It says Shaffer. Is that a kind of taxi?']));scene.add(s);chat={s,who:npc.root,at:t};quiet=t+9;}
   }
   // Whatever they think of the ride, they say it out loud.
   if(L.said){const line=L.said;L.said='';if(!hide){hush();const s=bubble(line);scene.add(s);chat={s,who:truck.root,at:t,up:2.62,hold:3.1};quiet=Math.max(quiet,t+6);}}
   for(const q of game.dropped.splice(0)){
    const h=a.van.angle;let sx=-Math.cos(h),sz=Math.sin(h);if(!clear(q.x+sx*2,q.z+sz*2,.5)){sx=-sx;sz=-sz;}
    const npc=person(q.who.id);npc.root.position.set(q.x+sx*1.5,0,q.z+sz*1.5);live(npc.root);landed.push({npc,at:t,stars:q.stars,x:sx,z:sz,yaw:Math.atan2(-sx,-sz),walk:1.25});paid.push(q);hush();quiet=t+8;
   }
   for(let i=landed.length-1;i>=0;i--){
    const q=landed[i],o=q.npc.root,d=distance({x:o.position.x,z:o.position.z},p),age=t-q.at;if(hide||d>60||age>9&&d>17||age>40){gone(q.npc);landed.splice(i,1);continue;}
    const step=q.walk>0?Math.min(q.walk,dt*1.9):0;q.walk-=step;o.position.x+=q.x*step;o.position.z+=q.z*step;
    const turn=q.walk>0?Math.atan2(q.x,q.z):d<14?Math.atan2(p.x-o.position.x,p.z-o.position.z):q.yaw,off=Math.atan2(Math.sin(turn-o.rotation.y),Math.cos(turn-o.rotation.y));o.rotation.y+=off*(1-Math.exp(-dt*9));
    q.npc.play(q.walk>0||age>7?'none':q.stars>4?'cheer':q.stars>2?'thumbs':'think',q.stars>2?'happy':'sad');q.npc.update(t,dt,q.walk>0?1.9:0);if(!game.driving&&d<9)game.bumps.push(post(o.position.x,o.position.z,.26,1.7));
   }
 }
 const paid:Paid[]=[],shotUp=()=>game.camera;
 // One column of light for every address you worked at. Only the credits see them.
 let rays:ReturnType<typeof beam>[]|null=null;const beacons=()=>rays??=lamps().map(p=>{const b=beam(p);scene.add(b);return b;});
 /** The credits camera: where it looks, how far out, how high and which way around. */
 const fly={x:0,z:0,r:9,h:4,a:0,on:false};
 // A big pin floats over today's address, visible from down the block.
 const pin=pinSprite();scene.add(pin);
 const pad=new T.Mesh(new T.RingGeometry(.74,.92,48).rotateX(-pi/2),new T.MeshBasicMaterial({color:0x2b7fbd,transparent:true,opacity:.95,depthWrite:false}));pad.renderOrder=4;scene.add(pad);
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
 actor.root.rotation.order=truck.root.rotation.order='YXZ';
 // Larry was here. And here. And here.
 const pink=new T.InstancedMesh(new T.CylinderGeometry(1,1,.17,14),new T.MeshStandardMaterial({color:0xff6fa8,roughness:.45,emissive:0xff4f93,emissiveIntensity:.35}),tape.length);pink.castShadow=true;pink.frustumCulled=false;scene.add(pink);let peeled=-1;
 // Steel on steel. Hot little streaks that fall behind the trucks.
 const sparks=new T.InstancedMesh(new T.BoxGeometry(.022,.022,.2),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),26);sparks.frustumCulled=false;for(let i=0;i<26;i++)sparks.setColorAt(i,color.setHex([0xfff3c4,0xffd257,0xff9a2e][i%3]));scene.add(sparks);
 // Dust from the wheels.
 // Boots on the street: what they landed on, for the sound, and the dust they kick up.
 const falls:(Landing&{on:Ground})[]=[],kicked=new Puffs(300,shared);scene.add(kicked.mesh);
 actor.gait.land=l=>{
  if(game.boating||game.driving)return;const lawn=parks.some(q=>((l.x-q.x)/q.rx)**2+((l.z-q.z)/q.rz)**2<1)&&!streetAt(l.x,l.z),on:Ground=lawn?'grass':'stone',a=game.data.angle;
  falls.push({...l,on});if(falls.length>6)falls.shift();kicked.step(l,on,Math.sin(a)*game.speed,Math.cos(a)*game.speed);
 };
 // Three days a year there is a present by the garage.
 const box=christmas()?present():null,tag=box&&bulbSprite(true);if(box&&tag){box.position.set(presentAt.x,0,presentAt.z);box.visible=false;scene.add(box,tag);shadow(box,.42,.42);}
 for(const o of [truck.root,dog.root,boat,actor.root,deck,...box?[box]:[]])live(o);
 const wild=new Wild(step,kicked,shared),fuss:Fuss[]=[];let shone=-99;scene.add(wild.group);
 const junk=new Clutter(step),knocks:Knock[]=[],hitter:Mover={x:0,z:0,vx:0,vz:0,air:0,r:.32},went=new T.Vector3();scene.add(junk.group);
 // Weather. It eases in, even when somebody asked for it with a button.
 const rain=new Rain(),dew={rain:0,wet:0,cloud:0,flash:0,bolt:99,next:18,boom:-1,fume:0};scene.add(rain.group);
 const shelter=new T.InstancedMesh(umbrella(),new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide}),late.length),canopies=[0x2b7fbd,0x23262b,0xd8432f,0xf2b632,0x2f8f6b,0xe9e4da,0x7a4fa0];shelter.castShadow=true;shelter.frustumCulled=false;late.forEach((_,i)=>shelter.setColorAt(i,new T.Color(canopies[i*5%7])));shelter.count=0;scene.add(shelter);live(shelter);const cloth=new T.Color();
 const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 function weather(t:number,dt:number,first:boolean){
  const d=dew,k=first?1:1-Math.exp(-dt*2.4);d.rain+=(game.rain-d.rain)*k;d.wet+=(game.wet-d.wet)*k;d.cloud+=(game.cloud-d.cloud)*k;if(d.rain<.004)d.rain=0;if(d.wet<.004)d.wet=0;if(d.cloud<.004)d.cloud=0;
  // One slow, far away flash, and the sound shows up later.
  if(d.rain>.7&&!calm){d.next-=dt;if(d.next<0){d.next=24+Math.random()*34;d.bolt=0;d.boom=.9+Math.random()*2.2;}}
  d.bolt+=dt;d.flash=d.bolt<1.1?.34*Math.min(1,d.bolt*16)*Math.exp(-d.bolt*5)*(1+.5*Math.sin(d.bolt*34)*Math.exp(-d.bolt*6)):0;if(d.boom>0){d.boom-=dt;if(d.boom<=0)fuss.push({kind:'thunder',force:.55+Math.random()*.45});}
  shared.uRain.value=d.rain;shared.uWet.value=d.wet;shared.uFlash.value=d.flash;kicked.soaked=d.wet>.45;
 }
 // Ten porches that used to be brighter. A fixed one comes back a bulb at a time.
 const strung=new Strings(buildings);scene.add(strung.group);let litAt=-99,wired=false,petter=false;const stroke=new T.Vector3();const close2={at:new T.Vector3(),to:new T.Vector3(),on:false};
 // Magnets, ropes and other people's toasters.
 let tackle:Tackle|undefined;const cast={at:new T.Vector3(),to:new T.Vector3(),front:false,on:false};
 function equip(m:typeof import('./town/tackle')){if(tackle)return;tackle=new m.Tackle();scene.add(tackle.group);live(tackle.group);}
 const sky=new Overhead();scene.add(sky.group);
 const skids=new Skids();scene.add(skids.mesh);let fume=0;
 let w=0,h=0,lastTitle=true,first=true,afloat=false,groundLift=0;
 let posed=false,stance=0,facing=false,lens:Look=street;
 const focus=new T.Vector3(),eye=new T.Vector3(),chase={d:6.6,h:3.15,y:1.32,f:55,r:1};let pull=1,side=1,jolt=0,swing=0,lean=0,hidden=0,cut=0,spare=0,vault=0,tuck=0,tucked=0,arm2=0,parkedAt:Point|null=null,droppedAt=-9;
 // Sharp when the phone can keep up, a little softer when it can't.
 let sharp=[1,.78,.6][diet],was=1,lag=.016,slowFor=0,/** The slowest frame that still counts as keeping up. Saving battery, a phone draws 30 pictures a second no matter how easy they are. The title screen noticed. */fine=((globalThis as {__dayShiftPace?:number}).__dayShiftPace??0)>29?.0365:.0235;
 /** How good the picture was the last time that getting softer helped, and how slow it was then. */
 let best:{sharp:number;level:number;lag:number}|null=null;
 function pacing(dt:number){
   if(dt<=0||dt>=.1)return;lag+=(dt-lag)*.04;if(lag<.019)fine=.0235;slowFor=lag>fine?slowFor+dt:0;if(slowFor<1.6)return;
   if(!best||lag<best.lag*.9)best={sharp,level:film.level,lag};
   if(sharp<=.5&&film.level<=1){
     // As soft as it gets, and still exactly 30 a second? Then it was never the picture. The good one comes back.
     if(lag>.031&&lag<.0355&&best.lag<.0355){sharp=best.sharp;film.level=best.level;best=null;fine=.0365;slowFor=0;}return;
   }
   slowFor=0;lag=.018;
   if(sharp<.9&&film.level>2)film.level=2;else if(sharp<.6&&film.level>1)film.level=1;else sharp=Math.max(.5,sharp*.82);
 }
 function draw(t:number,dt:number,intro:boolean){
   const W=canvas.clientWidth||1,H=canvas.clientHeight||1;
   pacing(dt);const solid=game.bumps;solid.length=0;
   if(w!==W||h!==H||sharp!==was){
     w=W;h=H;was=sharp;r.setPixelRatio(Math.max(.7,Math.min(2,devicePixelRatio||1,Math.sqrt(2400000/(W*H)))*sharp));r.setSize(w,h,false);
     camera.aspect=w/h;camera.updateProjectionMatrix();
   }
   const a=game.data,p=game.player,skating=a.ride==='skate';
   const hour=game.camera?.hour??(a.night?23:game.hour),late=!!game.flight||daylight(hour)<.3;
   if(late!==dusk||fly.on!==!!game.flight){
    dusk=late;fly.on=!!game.flight;const haze=scene.fog as T.Fog;haze.near=fly.on?90:60;haze.far=fly.on?420:250;
   }
   // Evening comes on slowly, the lamps come up and the windows follow.
   const to=fly.on?0:daylight(hour),ease=dt*(game.camera?.hour===undefined?.35:3);light=first?to:light+clamp(to-light,-ease,ease);weather(t,dt,first);setDay(light,dew.cloud);
   {const {uSunC:q,uSkyC:e,uDirtC:g}=shared,m=Math.max(q.value.x,q.value.y,q.value.z),n=Math.max(e.value.x,e.value.y,e.value.z);
    sun.intensity=m*pi*.86;sun.color.setRGB(q.value.x/m,q.value.y/m,q.value.z/m);hemi.intensity=n*pi;hemi.color.setRGB(e.value.x/n,e.value.y/n,e.value.z/n);hemi.groundColor.setRGB(g.value.x/n,g.value.y/n,g.value.z/n);}
   fill.intensity=lerp(.8,.55,light);scene.fog!.color.setRGB(shared.uHor.value.x*.8,shared.uHor.value.y*.85,shared.uHor.value.z).lerp(cool.setRGB(shared.uCool.value.x,shared.uCool.value.y,shared.uCool.value.z),.5);r.toneMappingExposure=light>.5?lerp(.92,outside,light*2-1):lerp(1.25,.92,light*2);
   {const haze=scene.fog as T.Fog;haze.far=(fly.on?420:250)*(1-.35*dew.cloud);}
   lights(t,dusk||dew.cloud>.55,a.night||fly.on,fly.on?3.2:1,p.x,p.z);
   const snap=first||lastTitle!==intro||Math.hypot(focus.x-p.x,focus.z-p.z)>14;
   const blend=snap?1:1-Math.exp(-9*dt);
   const shot=game.camera,race=game.race;let start=.08;
   circuit(race,t);
   highlights(skating&&game.skate.spot?game.skate.spot.id:'',t);
   if(race){
     const at=race.data.at,c=race.course;
     const front=c.pose(at+7),back=c.pose(at-4),center=c.pose(at);
     const dir=Math.atan2(front.x-back.x,front.z-back.z);
     const factor=clamp(.79+.27/camera.aspect,.94,1.3);
     camera.position.set(center.x-Math.sin(dir)*10.3*factor,7.75*factor,center.z-Math.cos(dir)*10.3*factor);
     camera.lookAt(center.x+Math.sin(dir)*6.65,.53,center.z+Math.cos(dir)*6.65);
   }else if(game.flight){
     // The last night. Off the street, past every address, then the whole city.
     const f=game.flight,goal=beacons()[f.at]?.position,ease=(n:number)=>1-Math.exp(-dt*n);
     if(!f.t){hush();Object.assign(fly,{x:p.x,z:p.z,r:8,h:3.4,a:pi-a.angle});}f.t+=dt;
     const tx=goal?goal.x:52,tz=goal?goal.z:58,gap=Math.hypot(tx-fly.x,tz-fly.z);
     fly.x+=(tx-fly.x)*ease(goal?1.3:.8);fly.z+=(tz-fly.z)*ease(goal?1.3:.8);fly.r+=((goal?27:100)+gap*.2-fly.r)*ease(1.3);fly.h+=((goal?13:46)+gap*.32-fly.h)*ease(1.3);
     fly.a+=goal?dt*.07:Math.atan2(Math.sin(3.3-fly.a),Math.cos(3.3-fly.a))*ease(.5);
     camera.position.set(fly.x+Math.sin(fly.a)*fly.r,fly.h,fly.z+Math.cos(fly.a)*fly.r);camera.lookAt(fly.x,3-fly.h*.20*clamp(1.5-camera.aspect,.2,1),fly.z);
     if(Math.abs(camera.fov-52)>.05){camera.fov=52;camera.updateProjectionMatrix();}
   }else if(shot){
     if(shot.at){
      const tall=clamp(1.15-camera.aspect,0,.6);camera.position.set(shot.at.x+Math.sin(shot.yaw)*(shot.range+tall*.9),1.62,shot.at.z+Math.cos(shot.yaw)*(shot.range+tall*.9));camera.lookAt(shot.at.x,1.16-tall*.55,shot.at.z);
      if(Math.abs(camera.fov-44)>.05){camera.fov=44;camera.updateProjectionMatrix();}
     }else if(shot.van){
      // Out on the lot. Find the side with the most room, then drift back and forth across it.
      const v=a.van,tilt=.13,f=shot.frame??{x:.5,y:.5,w:1,h:1},roof=shot.wear?.roof??game.log.rig.roof,tall=roof==='bulb'?4.1:roof==='disco'?3.6:2.6,far=Math.max(5.9/(.768*camera.aspect*f.w),(tall+.7)/(.768*f.h),6.4);
      if(Number.isNaN(shot.yaw)){let best=-9;for(let i=0;i<24;i++){const y=i*pi/12,room=Math.min(...[-.3,0,.3].map(o=>backup(v.x,v.z,Math.sin(y+o),Math.cos(y+o),far,1.4,2.8))),score=room/far*2.4+.7*Math.cos(y-v.angle-.75);if(score>best){best=score;shot.yaw=y;}}}
      const y=shot.yaw+.42*Math.sin(t*.42),room=backup(v.x,v.z,Math.sin(y),Math.cos(y),far*Math.cos(tilt),1.4,1.2+far*Math.sin(tilt)),mid=tall*.46;
      camera.position.set(v.x+Math.sin(y)*room,mid+room*Math.tan(tilt),v.z+Math.cos(y)*room);camera.lookAt(v.x,mid,v.z);if(Math.abs(camera.fov-42)>.05){camera.fov=42;camera.updateProjectionMatrix();}
      if(shot.frame){const ox=(.5-f.x)*W,oy=(.5-f.y)*H,q=camera.view;if(!q?.enabled||q.offsetX!==ox||q.offsetY!==oy||q.width!==W||q.height!==H)camera.setViewOffset(W,H,ox,oy,W,H);}
     }else{
      // Your own camera. It goes all the way around you, low or high, and stays out of the walls.
      const tilt=shot.tilt??.12,sy=Math.sin(shot.yaw),sz=Math.cos(shot.yaw),flat=Math.cos(tilt)*shot.range,rise=Math.sin(tilt)*shot.range,up=(game.driving?truck.root:actor.root).position.y+(game.driving?1.2:game.boating?.95:skating?.72:1.02)+shot.range*.035;
      const room=backup(p.x,p.z,sy,sz,flat,up,up+rise)/flat;pull+=(room-pull)*(posed?1-Math.exp(-dt*(room<pull?16:4)):1);
      camera.position.set(p.x+sy*flat*pull,Math.max(up+rise*pull,step(p.x+sy*flat*pull,p.z+sz*flat*pull)+.28),p.z+sz*flat*pull);
      // Close up, a picture is about the face.
      camera.lookAt(p.x,up+(game.driving||game.boating?0:.42*clamp(1.45-shot.range*pull*.5,0,1)),p.z);
      if(Math.abs(camera.fov-46)>.05){camera.fov=46;camera.updateProjectionMatrix();}
      const f=shot.frame;if(f){const x=(.5-f.x)*W,y=(.5-f.y)*H,v=camera.view;if(!v?.enabled||v.offsetX!==x||v.offsetY!==y||v.width!==W||v.height!==H)camera.setViewOffset(W,H,x,y,W,H);}
     }
   }else if(game.fishing){
     // Over the shoulder while it is in the water. Then from out on the water, for the photo.
     const f=game.fishing,b=f.bank,sx=Math.sin(b.face),sz=Math.cos(b.face),front=f.phase==='got'||f.phase==='none',tall=clamp(1.15-camera.aspect,0,.65),cut=!cast.on||cast.front!==front;
     if(front){const d=2.7+tall*1.9,turn=.30+.10*Math.sin(f.t*.5),cx=Math.sin(b.face+turn),cz=Math.cos(b.face+turn),off=camera.aspect>1?.86:0;eye.set(b.x+cx*d+cz*off,1.42,b.z+cz*d-cx*off);target.set(b.x+sx*.16-sz*.12+cz*off,1.04-tall*.62,b.z+sz*.16+sx*.12-cx*off);}
     else{const d=3.5+tall*.6,q=1.05-tall*.7,out=f.phase==='aim'?lerp(b.near,b.far,.45):f.phase==='pull'?lerp(f.out,1.6,f.reel*.7):f.out,back=backup(b.x,b.z,-sx,-sz,d,1.3,2.6)/d;eye.set(b.x-sx*d*back-sz*q,b.low*.25+2.45+(1-back)*.9,b.z-sz*d*back+sx*q);const ahead=d*back+out*.62;
      // Low enough to see the water, high enough to keep the hard hat in the picture.
      target.set(b.x+sx*out*.62,eye.y-ahead*Math.tan((b.low<-1?.39:.35)-(b.low<-1?.09:-.05)*tall),b.z+sz*out*.62);}
     const k=cut?1:1-Math.exp(-dt*3.2);cast.at.lerp(eye,k);cast.to.lerp(target,k);cast.front=front;cast.on=true;
     camera.position.copy(cast.at);camera.lookAt(cast.to);const fov=front?44:54;if(Math.abs(camera.fov-fov)>.05){camera.fov=fov;camera.updateProjectionMatrix();}
   }else if(game.wiring){
     // Across the lawn, looking up at the porch. The board covers the bottom half, so the lights get the top.
     const h=game.wiring,b=game.player,l=buildings[h.at.lot],sx=Math.sin(l.turn),sz=Math.cos(l.turn),tall=clamp(1.15-camera.aspect,0,.65),want=(h.fixed?4.3:2.6)+tall*1.6,d=Math.min(want,backup(b.x,b.z,sx,sz,want,1.6,2.1)),off=camera.aspect>1?h.fixed?2.3:1.35:.35;
     eye.set(b.x+sx*d+sz*off*.5,1.75+(h.fixed?.35:0),b.z+sz*d-sx*off*.5);target.set(l.x+sx*l.d/2+sz*(camera.aspect>1?off:0),1.75-tall*.35+(h.fixed?.1:0),l.z+sz*l.d/2-sx*(camera.aspect>1?off:0));
     const k=close2.on?1-Math.exp(-dt*3):1;close2.at.lerp(eye,k);close2.to.lerp(target,k);close2.on=true;camera.position.copy(close2.at);camera.lookAt(close2.to);if(Math.abs(camera.fov-52)>.05){camera.fov=52;camera.updateProjectionMatrix();}
   }else if(intro){
     camera.position.set(shop.x+4.1,2.62,shop.z+11.65);camera.lookAt(shop.x-.07,1.37,shop.z+5.5);
   }else{
     // Third-person chase view. It swings in behind the direction of travel,
     // quickly in the van and gently on foot, so the skyline stays in frame.
     // On the board the lens rides low and close. Big air pushes it back, so the whole trick stays in the picture.
     const wide=clamp((camera.aspect-.5)*1.2,0,1),ridden=skating?game.skate.pose(game.jump):null,soar=ridden&&ridden.span?clamp((ridden.tall-.55)/1.6,0,1.3):0;
     const rig=game.driving?{d:10.6,h:4.7,y:1.35,f:57,r:2.3}:game.boating?{d:9.6,h:4.6,y:.8,f:55,r:1.4}
       :skating?{d:4.5+soar*.65,h:1.95+soar*.45,y:.95+soar*.15,f:58+soar*2-(game.skate.tempo(0)<.8?5:0),r:4.6}:{d:lerp(5.9,4.9,wide),h:lerp(2.75,2.2,wide),y:1.28,f:54,r:game.route.length?1.5:.95};
     const behind=pi-a.angle,delta=Math.atan2(Math.sin(behind-game.look),Math.cos(behind-game.look));
     if(snap)game.look=behind;
     else{
      const pace=clamp(game.speed/(game.driving?9:skating?3.4:6),0,1);
      // Running straight at the lens should not spin the view around.
      const ease=game.driving||skating||game.route.length?1:Math.abs(delta)>2.5?0:Math.abs(Math.sin(delta))+.15;
      // A finger on the view wins. The follow camera waits its turn, then takes over gently.
      game.swung+=dt;const mine=clamp((game.swung-(game.driving?1.1:1.9))/1.2,0,1);
      game.look+=delta*(1-Math.exp(-dt*rig.r*pace*ease*mine));if(mine>=1&&pace>.3)game.tilt*=Math.exp(-dt*.9);
     }
     for(const k of ['d','h','y','f','r'] as const)chase[k]+=(rig[k]-chase[k])*(snap?1:1-Math.exp(-4*dt));
     const lift=skating?(game.skate.lock?.rail.height||0)*.6+Math.max(0,ridden!.height)*.56+game.lift*.85:game.driving?game.wheel.y*.62:0;
     groundLift+=(lift-groundLift)*(snap?1:1-Math.exp(-8*dt));
     eye.set(p.x,groundLift,p.z);
     focus.lerp(eye,snap?1:1-Math.exp(-(game.driving?14:18)*dt));
     const fast=clamp(game.speed/18,0,1),tilt=skating?0:game.tilt,arm=(chase.d+fast*(game.driving?2.2:1.1))*(1-wide*.12)*(skating?1:game.zoom),lofty=(chase.h-chase.y)*(skating?1:game.zoom),angle=Math.atan2(lofty,arm)+tilt,reach=Math.hypot(arm,lofty),far=Math.max(.8,Math.cos(angle)*reach),rise=Math.max(.35-chase.y,Math.sin(angle)*reach);
     const open=(yaw:number)=>{const sx=Math.sin(yaw),cz=-Math.cos(yaw);return Math.min(sightline(p,sx,cz,far,rise),ducking(p.x,p.z,-sx,-cz,far,1.28,1.28+rise));};
     // How far behind you your own van starts. The view goes over the top of it, or around it when your back is against it.
     const wall=!game.driving&&Math.hypot(p.x-a.van.x,p.z-a.van.z)<far+3.2?block(a.van.x,a.van.z,2.0,4.5,a.van.angle):null;
     const vanAt=(yaw:number)=>{if(wall)for(let d=.3;d<=far;d+=.2)if(measure(wall,p.x-Math.sin(yaw)*d,p.z+Math.cos(yaw)*d,vanGap).d<.2)return d;return 99;},stuck=vanAt(game.look)<1.5;
     const clearWay=(yaw:number)=>stuck&&vanAt(yaw)<1.9?0:open(yaw);
     // Backed up against a building, look along the wall instead of into it.
     if(game.swung>(stuck?.45:1.9)&&clearWay(game.look)<far*.62){
      let best=0;
      for(let i=1;i<=12&&!best;i++)for(const s of side>0?[1,-1]:[-1,1])if(!best&&clearWay(game.look+s*i*pi/12)>far*.82)best=s*i*pi/12;
      if(best){side=Math.sign(best);game.look+=snap?best:best*(1-Math.exp(-3.4*dt));}
     }
     // Swing out to the side during a grind, toward whichever side has room.
     const onRail=skating&&!!game.skate.lock,out=onRail?(open(game.look+.75)>=open(game.look-.75)?.62:-.62):0;
     swing+=(out*(onRail?Math.min(1,game.skate.railTime*1.6):0)-swing)*(1-Math.exp(-dt*3.4));
     // A post right between you and the lens: lean around it. The base line decides, so it never hunts back and forth.
     {const y=game.look+swing,turn=game.driving||game.skate.airborne?0:clamp(peek(p.x,p.z,-Math.sin(y),Math.cos(y),far*pull-spare),-.42,.42);hidden=turn?hidden+dt:0;const to=hidden>.22?turn:0;lean+=(to-lean)*(snap?1:1-Math.exp(-dt*(to?3.4:1.7)));}
     const yaw=game.look+swing+lean,dx=Math.sin(yaw),dz=-Math.cos(yaw);
     const room=open(yaw);
     pull+=(room/far-pull)*(snap?1:1-Math.exp(-(room/far<pull?16:3)*dt));
     const back=vanAt(yaw),over=back<far?clamp(1.34*far/Math.max(1.1,back)-rise,0,4.2):0;vault+=(over-vault)*(snap?1:1-Math.exp(-dt*(over>vault?6:2.4)));
     // With a wall at your back the lens ends up right behind your helmet. Slide it over a shoulder so you still see where you are going.
     const tight=game.driving||game.boating||vault>.3||skating&&(game.skate.airborne||!!game.skate.lock)?0:clamp((.50-pull)/.26,0,1),gap=(k:number)=>sightline(p,dz*k,-dx*k,1.1,.5);
     if(tight&&Math.abs(tuck)<.02)arm2=gap(1)>=gap(-1)-.1?1:-1;{const to=tight?arm2*tight*clamp(gap(arm2)-.4,0,Math.min(.24+.40*wide,.12+.50*far*pull)):0;const k=snap?1:1-Math.exp(-dt*4.5);tuck+=(to-tuck)*k;tucked+=(tight-tucked)*k;}
     const d=far*pull*(1-.2*vault/4.2),up=chase.y+vault+Math.max(rise,.35-chase.y)*(pull*.75+.25)+(1-pull)*(game.driving?3.6:rise>.4?.9-.6*tucked:.2)+(skating?.58*tucked:0),ox=-dz*tuck,oz=dx*tuck;
     camera.position.set(focus.x-dx*d+ox,focus.y+up,focus.z-dz*d+oz);
     jolt=Math.max(0,jolt-dt*(1.6+2.5*jolt));if(jolt>.01){camera.position.x+=Math.sin(t*71)*jolt*.075;camera.position.y+=Math.cos(t*83)*jolt*.10;}
     const near=1-Math.min(1,Math.abs(swing)/.62)*.8;
     const lead=2.4*pull*near*clamp(1-Math.abs(tilt)*1.6,0,1)*(skating||game.driving?1:.55);camera.lookAt(focus.x+dx*(lead+tucked*2.6)+ox,focus.y+chase.y+tucked*(skating?.56:.12),focus.z+dz*(lead+tucked*2.6)+oz);
     const fov=(chase.f+fast*9)*(1-wide*.16);
     if(Math.abs(camera.fov-fov)>.05){camera.fov=fov;camera.updateProjectionMatrix();}
     // Trunks and poles between the lens and you stay out of the picture. It just starts behind them.
     {const f=camera.getWorldDirection(eye),l=Math.hypot(f.x,f.z)||1,v=fov*pi/360,down=Math.atan2(-f.y,l),c=camera.position,high=c.y-step(c.x,c.z)-.2,most=Math.min(down+v>.05?.86*high*Math.cos(v)/Math.sin(down+v):9,d-(game.driving?3.4:.95),4.6);
      const cars=()=>[a.van,...game.rigs].filter(q=>Math.hypot(q.x-c.x,q.z-c.z)<8).map(q=>{const r=q as {x:number;z:number;angle:number;w?:number;d?:number};return block(r.x,r.z,2*(r.w??1),2*(r.d??2.25),r.angle);});
      cut=most>.3?cutaway(c.x,c.z,f.x/l,f.z/l,d,most,Math.tan(v)*camera.aspect,along=>along*l+Math.min(high,along*Math.tan(down+v))*-f.y,cut>0,cars):0;if(cut)start=cut;spare=cut?Math.max(0,most-.2):Math.max(0,spare-dt*6);}
   }
   if(Math.abs(camera.near-start)>.004){camera.near=start;camera.updateProjectionMatrix();}
   if(!game.wiring)close2.on=false;if(!game.fishing)cast.on=false;if(camera.view?.enabled&&(!shot||shot.at))camera.clearViewOffset();
   const hub=shot?.van?a.van:p;first=false;lastTitle=intro;town.step(hub.x,hub.z,t);
   for(const plot of plots){
    const {x,z}=plot.position;
    if(shot||race){
      // A close-up should never put the lens inside the neighbor’s building.
      const dx=camera.position.x-hub.x,dz=camera.position.z-hub.z;
      const k=clamp(((x-hub.x)*dx+(z-hub.z)*dz)/(dx*dx+dz*dz),0,1);
      plot.visible=Math.abs(x-hub.x-dx*k)>6.04||Math.abs(z-hub.z-dz*k)>4.55;
    }else plot.visible=true;
   }
   const style=game.skate?.pose(game.jump);
      const jump=skating&&style?style.height:game.hop;
   const riding=skating&&!!style&&!intro,down=riding&&game.skate.bailed,hx=Math.sin(a.angle),hz=Math.cos(a.angle),off=riding?style.shift??0:0,lifted=riding?game.lift:0;
   {const here=!game.driving||intro;if(snap||here&&!actor.root.visible||afloat!==game.boating)actor.gait.cut();actor.root.visible=here;afloat=game.boating;}
   // Hold still for the camera, and turn to face it when it wanders off.
   const selfie=!!shot&&!shot.at&&!shot.van&&!intro;if(selfie){const off=Math.atan2(Math.sin(shot.yaw-stance),Math.cos(shot.yaw-stance));if(!posed)stance=shot.yaw;else{if(Math.abs(off)>1.15)facing=true;if(facing){stance+=off*(1-Math.exp(-dt*6));if(Math.abs(off)<.06)facing=false;}}}
   const lock=riding?game.skate.lock:null,sink=intro||game.boating?0:lock?lock.rail.kind==='curb'?-DIP:0:step(p.x,p.z);
   actor.root.position.set(intro?shop.x+1.22:p.x-hz*off,intro?0:(down?0:jump)+lifted+sink+(game.boating?.58:0),intro?shop.z+7.3:p.z+hx*off);
   actor.root.rotation.set(riding&&!down?-game.slope:0,intro?.32:selfie&&!game.boating&&!riding?stance:a.angle,0);if(truck.dress(shot?.wear?.paint??game.log.rig.paint,shot?.wear?.roof??game.log.rig.roof))live(truck.root);
   if(skating!==boarding){boarding=skating;actor.restyle(dress(who,rank,skating));}
   if(down){if(actor.act!=='slam')actor.play('slam','wow');actor.update(t,dt,0);}
   else if(riding){if(actor.act!=='none')actor.play('none','calm');actor.ride(style,game.speed,clamp(game.steer,-1,1),t,dt,game.slope);}
   else if(game.boating){actor.play('sit');actor.update(t,dt,0);}
   else{const f=game.fishing;actor.root.rotation.x=tackle?.pose(f,actor,t,dt,game.tugging)??0;if(f||game.wiring||game.petting>0){}else if(selfie&&shot.pose)actor.play(...shot.pose);else if(actor.act==='sit'||actor.act==='slam'||posed)actor.play('none','calm');actor.update(t,dt,intro||selfie?0:game.speed,game.jump>0?1-game.jump/.62:-1);}
   if(game.wiring&&!riding){const h=game.wiring;if(h.fixed){if(litAt<0)litAt=t;}else litAt=-99;actor.play(h.fixed?'cheer':'inspect',h.fixed?'wow':'calm');wired=true;}else if(wired){wired=false;litAt=-99;actor.play('none','calm');}
   {const h=game.wiring,n=h?.fixed?Math.min(bulbs,Math.floor((t-litAt)*22)):0;strung.step(p,game.log.strings,h?.fixed&&n<bulbs?{id:h.at.id,lit:n}:null,t,camera,!!shot||intro||!!race||!!game.jam||!!game.flight||!!game.fishing||!!game.wiring);}
   {const pet=game.petting>0&&!riding&&!selfie;if(pet){actor.play('kneel','happy');actor.hand=stroke.set(-.05+.07*Math.sin(t*7),.70+.035*Math.sin(t*14),.60);petter=true;}else if(petter){petter=false;actor.hand=null;actor.play('none','calm');}}
   actor.gaze=game.petting>0?eye.set(dog.root.position.x,.5,dog.root.position.z).clone():selfie&&!down?camera.position:game.fishing&&tackle?cast.front?camera.position:tackle.spot:null;posed=selfie;tackle?.step(game.fishing,actor,t,dt,kicked,game.tugging);
   // Anything loose on the sidewalk finds out who is coming.
   if(!intro&&!game.boating&&!game.flight&&!race){
    const vx=dt>0?clamp((p.x-went.x)/dt,-30,30):0,vz=dt>0?clamp((p.z-went.z)/dt,-30,30):0;Object.assign(hitter,{x:p.x,z:p.z,vx:snap?0:vx,vz:snap?0:vz,air:game.driving?0:jump+lifted,r:.32,box:game.driving?{angle:a.angle,w:1.95,d:4.3}:undefined});
    junk.step(dt,hitter);for(const k of junk.knocks){knocks.push(k);if(k.first&&k.force>.35&&t>quiet-5)shout(k.kind==='snowman'?'snow':'mess',t,12,'shrug');}if(knocks.length>14)knocks.splice(0,knocks.length-14);
    // Pigeons, plumbing and air support.
    wild.step(t,dt,{x:p.x,z:p.z,pace:snap?0:game.speed,r:game.driving?2.3:.35,air:game.driving?0:jump+lifted},hour);
    for(const f of wild.fuss.splice(0)){if(f.kind==='flock')game.deed('pigeons');if(f.kind==='lights'){if(t-shone>90){shone=t;game.note('The helicopter lost interest.');}continue;}fuss.push(f);}if(fuss.length>14)fuss.splice(0,fuss.length-14);
    if(a.ride==='foot'&&!game.jump&&wild.soaked(p.x,p.z))game.spring();
   }
   went.set(p.x,0,p.z);
   feet.position.set(actor.root.position.x,lifted+sink,actor.root.position.z);feet.visible=actor.root.visible&&!game.boating;
   deck.visible=riding;
   if(down){
    // The board has plans of its own.
    const k=game.skate.slump,far=(k<.82?1-(1-k)**2:.97*(1-(k-.82)/.18))*2.3;
    deck.position.set(p.x+hx*far-hz*k*.5,sink+.16+Math.abs(Math.sin(k*9))*.42*(1-k),p.z+hz*far+hx*k*.5);deck.rotation.set(k*2.2,a.angle+k*4,k<.82?k*10.4:pi*2,'YXZ');
   }else if(riding){
    deck.position.set(p.x-hz*off,jump+lifted+sink,p.z+hx*off);deck.rotation.set(style.pitch-game.slope,a.angle+style.spin,style.roll,'YXZ');
    // It tips about the middle of the grip tape, which is what the shoes are standing on.
    deck.position.y+=plank.top;
    deck.position.add(pivotCorrection.set(0,-plank.top,0).applyQuaternion(deck.quaternion));
   }
   boat.visible=game.boating;boat.position.set(p.x,Math.sin(t*4)*.046,p.z);boat.rotation.y=a.angle;
   truck.root.visible=!game.jam;
   truck.root.position.set(intro?shop.x+4.63:a.van.x,intro?0:step(a.van.x,a.van.z),intro?shop.z+5.7:a.van.z);
   truck.root.rotation.y=intro?-.53:a.van.angle;
   // Called for, and here it is. It drops in on its springs.
   if(!game.driving&&!intro&&!race&&parkedAt&&Math.hypot(a.van.x-parkedAt.x,a.van.z-parkedAt.z)>2.4){droppedAt=t;truck.bounce(.9);for(const s of [-1,1])for(const e of [-1.4,1.4])kicked.burst(a.van.x+Math.sin(a.van.angle)*e+Math.cos(a.van.angle)*s,0,a.van.z+Math.cos(a.van.angle)*e-Math.sin(a.van.angle)*s,.9);}parkedAt={x:a.van.x,z:a.van.z};
   {const k=clamp((t-droppedAt)/.42,0,1);truck.root.scale.setScalar(k<1?Math.max(.05,1-(1-k)**3+.16*Math.sin(k*pi)):1);}
   {
    const v=game.wheel,mine=game.driving&&!intro,free=mine&&!game.route.length;truck.root.rotation.x=free?-v.pitch:0;if(free)truck.root.position.y=Math.max(truck.root.position.y,step(p.x,p.z)+v.y);
    truck.animate(t,mine?free?v.pace:game.speed:0,mine?clamp(game.steer,-1,1):0,free?v.yaw:undefined,free?v.slip:0,free&&v.flying);
    if(free&&v.landed>.12){truck.bounce(Math.min(1,v.landed*1.1));jolt=Math.max(jolt,Math.min(1.3,v.landed*1.1));kicked.slam(p.x,p.z,Math.min(1,v.landed));}
    if(free&&v.hit>.12){jolt=Math.max(jolt,v.hit*1.35);truck.bounce(v.hit*.3);}
    const sliding=free&&!v.flying&&v.slip>.34&&game.speed>2;fume+=dt;const s=Math.sin(a.angle),c=Math.cos(a.angle),puffing=sliding&&dew.wet<.5&&fume>.034;if(puffing)fume=0;dew.fume+=dt;const mist=mine&&!v.flying&&dew.wet>.4&&game.speed>5&&dew.fume>.024;if(mist)dew.fume=0;
    for(const i of [0,1]){const lx=i?.86:-.86,x=p.x+c*lx-s*1.30,z=p.z-s*lx-c*1.30;skids.lay(i,x,z,step(x,z),sliding&&dew.wet<.5);if(puffing)kicked.smoke(x,z,v.vx,v.vz,v.slip);if(mist)for(let q=0;q<2;q++)kicked.spray(x,z,v.vx,v.vz,Math.min(1,game.speed/16));}
   }
   if(box&&tag){
    const on=game.present&&!intro;if(box.visible&&!on&&!intro)for(let i=0;i<9;i++)kicked.smoke(presentAt.x+Math.cos(i*.7)*.4,presentAt.z+Math.sin(i*.7)*.4,Math.cos(i*.7)*1.4,Math.sin(i*.7)*1.4,1);
    box.visible=on;tag.visible=on&&!shot;
    if(on&&!game.driving&&distance(p,presentAt)<9)game.bumps.push(post(presentAt.x,presentAt.z,.40,.62));
    if(on){const hop=Math.max(0,Math.sin(t*9))*(t%3.4<.7?1:0),k=Math.hypot(camera.position.x-presentAt.x,camera.position.z-presentAt.z),size=Math.max(.8,Math.min(2.1,k/10))*(k<3.4?k<1.9?.001:(k-1.9)/1.5:1);box.position.y=step(presentAt.x,presentAt.z)+hop*.13;box.rotation.set(0,.5,hop*.07);tag.scale.set(.70*size,.83*size,1);tag.position.set(presentAt.x,1.15+.10*Math.sin(t*3.1),presentAt.z);}
   }
   dog.root.visible=intro||!!game.dog||game.following;
   if(dog.root.visible){
    const petted=game.petting>0&&!intro&&!shot;joy+=((petted?1:0)-joy)*(1-Math.exp(-dt*(petted?9:4)));if(joy<.01)joy=0;
    const at=petted?{x:p.x+Math.sin(a.angle)*.80,z:p.z+Math.cos(a.angle)*.80}:intro?{x:shop.x+.2,z:shop.z+7.94}:shot&&game.following?{x:p.x+1.05,z:p.z+.45}:game.dog||{x:p.x-1.2-Math.sin(a.angle),z:p.z-Math.cos(a.angle)};
    eye.set(at.x,step(at.x,at.z),at.z);
    dog.root.position.lerp(eye,!game.following||snap||dog.root.position.distanceTo(eye)>8?1:blend);
    dog.root.rotation.y=intro?.57:shot?shot.yaw:Math.atan2(p.x-at.x,p.z-at.z);
    dog.animate(t,game.following&&game.speed>0||petted&&joy<.5,joy);love.step(t,joy,dog.root.position.x,dog.root.position.y+.55,dog.root.position.z);
   }else if(joy){joy=0;love.group.visible=false;}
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
    npc.gaze=d<9?eye.set(p.x,1.6,p.z).clone():null;
    if(d<9)game.bumps.push(post(npc.root.position.x,pt.z,.26,1.7));
    npc.play(d<5&&!stepping&&!game.speed?'talk':d<11&&!stepping?'wave':'none',d<11?'happy':'calm');
    npc.update(t,dt,stepping?3:0);
    mark.visible=!game.jam&&!shot&&d<24;mark.material=badgeMat[+a.completed.includes(id)];
    mark.scale.setScalar((a.track===id?1.12:.82)*clearOf(npc.root.position));
    mark.position.set(npc.root.position.x,2.75+.095*Math.sin(t*3),pt.z);
   }
   if(game.flight||rays)beacons().forEach((b,i)=>{b.visible=!!game.flight&&i<game.flight.lit;if(!b.visible){b.scale.setScalar(.01);return;}b.scale.addScalar((clamp(camera.position.distanceTo(b.position)/42,1,2.6)*(1+.05*Math.sin(t*2+i))-b.scale.x)*(1-Math.exp(-dt*2.6)));b.children[0].rotation.y=Math.atan2(camera.position.x-b.position.x,camera.position.z-b.position.z);});
   neighbors(t,dt,!!game.flight||intro||!!race||!!game.jam||game.boating);
   townsfolk(t,dt,intro||!!race||!!game.jam||game.boating,first||snap);hails(t,dt,intro||!!race||!!game.jam||game.boating||!!game.flight);
   const goal=game.goal,extras=game.objectives,call=game.call;
   pin.visible=pad.visible=!!call&&!intro&&!shot&&!game.flight&&!race&&!game.jam&&!game.boating;
   if(call){{const far=clamp(distance(call,p)/16,1,3.4);pin.scale.set(1.02*far,1.36*far,1);pin.position.set(call.x,2.35+.12*Math.sin(t*2.6),call.z);}pad.position.set(call.x,.17,call.z);pad.scale.setScalar(1+.07*Math.sin(t*4));}
   ring.visible=!!goal&&!intro&&!shot&&goal!==call;const fare=game.lifts.ride,flag=fare&&game.driving?fare.to:game.mark;if(flag&&!intro&&!shot&&!game.fishing&&!game.flight&&!race&&!game.jam&&!game.boating){pin.visible=true;pad.visible=false;const far=clamp(distance(flag,p)/16,1,3.4);pin.scale.set(1.02*far,1.36*far,1);pin.position.set(flag.x,2.35+.12*Math.sin(t*2.6),flag.z);}
   if(goal){
    ring.position.set(goal.x,.16,goal.z);ring.scale.setScalar((game.boating?1.58:fare?3.2:1.15)+Math.sin(t*4)*.09);
   }
   hoops.forEach((o,i)=>{o.visible=game.boating&&a.boat===i;o.position.y=1.58+.09*Math.sin(2.2*t+i);});
   tickets.forEach((o,i)=>{
    o.visible=a.track==='stadium'&&!!extras[i];
    if(o.visible){o.rotation.y=t*2;o.position.set(extras[i].x,1+.12*Math.cos(t*4+i),extras[i].z);}
   });
   const line=[p,...(game.route.length?game.route:game.trail)],gap=game.route.length?1:1.55;
   let n=1,offset=.41+(t*1.6%1)*gap+(gap>1?2.2:0);
   for(const o of dots){
    while(n<line.length&&distance(line[n-1],line[n])<offset){offset-=distance(line[n-1],line[n]);n++;}
    o.visible=n<line.length;
    if(!o.visible)continue;
    const u=line[n-1],v=line[n],k=offset/Math.max(.01,distance(u,v));
    o.position.set(u.x+k*(v.x-u.x),.24,u.z+k*(v.z-u.z));o.scale.setScalar(gap);offset+=gap;
   }
   kicked.tick(dt);const rail=skating?game.skate.lock:null;
   sparkle.visible=!!game.win||!!race?.finished||!!game.jam&&!game.jam.left;
   sparks.visible=!!rail&&rail.along>0&&!grinds[rail.kind].slide&&game.speed>.5;if(skating&&game.skate.skid>.3&&game.speed>2){fume+=dt;if(fume>.03){fume=0;kicked.scuff(p.x-hx*.3,p.z-hz*.3,hx*game.speed,hz*game.speed);}}
   if(sparks.visible&&rail){
    const both=rail.kind===0,back=grinds[rail.kind].on<0;
    for(let i=0;i<26;i++){
      const f=(t*3.4+i*.6180339)%1,at=both?(i%2?-plank.truck:plank.truck):back?-plank.truck:plank.truck,fan=((i*7)%13/13-.5)*1.5*f,fall=f*(1.5+(i%5)*.24);
      matrix.position.set(p.x+rail.ux*(at-fall)+rail.uz*fan,rail.rail.height+.05+f*.52*(1+(i%3)*.4)-f*f*1.15,p.z+rail.uz*(at-fall)-rail.ux*fan);
      matrix.rotation.set(-.4+f*1.5,Math.atan2(rail.ux,rail.uz)+fan*.5,0,'YXZ');matrix.scale.setScalar(Math.max(.01,1.25-f*1.15));matrix.updateMatrix();sparks.setMatrixAt(i,matrix.matrix);
    }
    matrix.scale.setScalar(1);sparks.instanceMatrix.needsUpdate=true;
   }
   if(sparkle.visible){
    sparkle.count=68;
    for(let i=0;i<68;i++){
     const drop=(i*.71+t*.48)%1;
     matrix.position.set(p.x+Math.sin(i*5)*(2+i%6),8-8*drop,p.z+Math.cos(i*5)*(2+i%6));
     matrix.rotation.set(t*4+i,t*2,i+drop*6);matrix.updateMatrix();sparkle.setMatrixAt(i,matrix.matrix);
    }
    sparkle.instanceMatrix.needsUpdate=true;
   }
   if(peeled!==game.log.tape.length){
    peeled=game.log.tape.length;
    tape.forEach((q,i)=>{const on=!game.log.tape.includes(i);matrix.position.set(q.x,on?1.22:-5,q.z);matrix.rotation.set(.16,i,.1);matrix.scale.set(q.r+.045,1,q.r+.045);matrix.updateMatrix();pink.setMatrixAt(i,matrix.matrix);});matrix.scale.setScalar(1);pink.instanceMatrix.needsUpdate=true;
   }
   // Nobody gets to stand inside the lens.
   if(!shot?.at)for(const n of [...walkers.map(w=>w.npc),...contacts.map(c=>c.npc),...locals.map(l=>l.npc)])if(n.root.visible&&Math.hypot(n.root.position.x-camera.position.x,n.root.position.z-camera.position.z)<Math.max(1.5,camera.near+.5)&&camera.position.y<2.6)n.root.visible=false;
   // Canopies ride above the hand that holds them.
   {let n=0;for(const w of walkers){const o=w.npc.root;if(!o.visible||w.dry<.04)continue;const h=(w.npc.style.height??1)*o.scale.x,s=Math.sin(o.rotation.y),c=Math.cos(o.rotation.y),k=w.dry*w.dry*(3-2*w.dry),lx=-.16*h,lz=.32*h;matrix.position.set(o.position.x+c*lx+s*lz,o.position.y+1.20*h,o.position.z-s*lx+c*lz);matrix.rotation.set(-.14+.03*Math.sin(t*2.1+n),o.rotation.y,.05*Math.sin(t*1.3+n*2),'YXZ');matrix.scale.set((.18+.82*k)*h,h,(.18+.82*k)*h);matrix.updateMatrix();shelter.setMatrixAt(n,matrix.matrix);shelter.setColorAt(n,cloth.setHex(canopies[walkers.indexOf(w)*5%7]));n++;}matrix.scale.setScalar(1);shelter.count=n;shelter.visible=n>0;if(n){shelter.instanceMatrix.needsUpdate=true;if(shelter.instanceColor)shelter.instanceColor.needsUpdate=true;}}
   rain.step(dt,camera,p.x,p.z);if(sky.step(t,dt,p.x,p.z,light,dew.cloud,game.look)&&!game.flight)fuss.push({kind:'parrots',force:1});
   // Talk of the town.
   if(chat){const age=t-chat.at,hold=chat.hold??2.45,k=Math.min(1,age*7)*(age>hold-.25?Math.max(0,1-(age-hold+.25)*5):1);if(age>hold||!chat.who.visible)hush();else{const [bw,bh]=chat.s.userData.base;chat.s.position.set(chat.who.position.x,chat.up??2.02,chat.who.position.z);const away=camera.position.distanceTo(chat.s.position),tall=camera.aspect<.9,near=clamp(away/(tall?8.4:7.2),.16,2.6)*k;chat.s.visible=away>1.7;chat.s.scale.set(bw*near,bh*near,1);
    // Keep the whole sentence on the screen, even when the person saying it is at the edge, and out from under the buttons.
    const at=eye.copy(chat.s.position).project(camera).x,up=eye.y,high=away*Math.tan(camera.fov*pi/360),half=bw*near/2/(high*camera.aspect),right=tall&&up+bh*near/high>.56?.52:.97,left=!tall&&game.lifts.ride&&chat.up?Math.min(.1,-1+2*330/(canvas.clientWidth||1)):-.97;chat.s.center.x=.5+clamp(Math.max(0,at+half-right)-Math.max(0,left-at+half),-half*.94,half*.94)/(2*half);}}
   else if(dt&&!intro&&!race&&!shot&&!game.flight&&!game.boating&&t>quiet){
    ran=game.speed>5.5?ran+dt:0;
    if(game.driving&&game.speed>8)shout('van',t,3.6);else if(a.ride==='foot'&&ran>1.2)shout('run',t,3.4);else if(a.ride==='foot'&&game.speed<3)shout(dew.rain>.4&&Math.random()<.7?'rain':season&&Math.random()<.5?'season':'hello',t,3,dew.rain>.4?'shrug':'wave');
   }
   // Live shadows fall the same way as the painted ones. The fill rides with the lens.
   sun.position.copy(sunDir).multiplyScalar(30).add(sun.target.position.set(hub.x,0,hub.z));
   fill.position.copy(camera.position);fill.target.position.set(hub.x,1,hub.z);
   // A talk on the sidewalk gets a real lens. Everything else stays sharp, because you are going there.
   const close=shot?.at?camera.position.distanceTo(eye.set(shot.at.x,1.3,shot.at.z)):selfie&&shot.range<7&&!game.driving?camera.position.distanceTo(eye.set(p.x,1.2,p.z)):0;
   film.calm=game.speed<.3&&!game.jump;
   lens={...street,glow:late?1.25:.6,focus:close?shot?.at?[close+1.4,close+12,.9]:[close+2.6,close+30,clamp((7-shot!.range)/3,0,1)*.62]:undefined};film.render(scene,camera,lens);
 }
 /** Is the blimp in the picture, with nothing in front of it? */
 function spotted(){
  const b=sky.ship.root.position,f=game.camera?.frame,v=eye.copy(b).project(camera);if(!f||v.z>1)return false;const x=v.x*.5+.5,y=.5-v.y*.5;if(Math.abs(x-f.x)>f.w*.44||Math.abs(y-f.y)>f.h*.45)return false;
  // Standing in front of it doesn't count.
  const c=camera.position,dx=b.x-c.x,dz=b.z-c.z,d=Math.hypot(dx,dz),me=game.player,px=me.x-c.x,pz=me.z-c.z,along=(px*dx+pz*dz)/d,off=Math.abs(px*dz-pz*dx)/d;if(along>0&&!game.driving&&off<.42&&c.y+(b.y-c.y)*along/d<actor.root.position.y+2)return false;
  return backup(c.x,c.z,dx/d,dz/d,d,c.y,b.y)>=d-.5;
 }
 /** The part of the screen inside the white corners, sharp enough to print. */
 function still(long=1800){
  const f=game.camera?.frame,W=canvas.clientWidth||1,H=canvas.clientHeight||1;if(!f)return null;
  const wide=f.w*W,tall=f.h*H,k=long/Math.max(wide,tall),{fov,aspect}=camera,c=document.createElement('canvas');
  camera.clearViewOffset();camera.aspect=wide/tall;camera.fov=2*Math.atan(Math.tan(fov*pi/360)*f.h)*180/pi;camera.updateProjectionMatrix();r.setPixelRatio(1);r.setSize(Math.round(wide*k),Math.round(tall*k),false);
  film.render(scene,camera,lens);c.width=canvas.width;c.height=canvas.height;c.getContext('2d')!.drawImage(canvas,0,0);
  camera.fov=fov;camera.aspect=aspect;was=-1;return c;
 }
 /** The camera, the dust and the sidewalk react to what the board just did. */
 /** Everybody close enough to have seen the last trick. */
 function react(f:Fx,t:number){
   let fans=0;if(f.kind==='bank'&&f.power>=3&&!game.jam)for(const w of walkers)if(w.npc.root.visible&&distance(w.npc.root.position,game.player)<24){w.npc.play((['cheer','thumbs','wave'] as const)[fans++%3],'happy');w.busy=t+2.3;}
   if(f.kind==='land'||f.kind==='slam'||f.kind==='rail'||f.kind==='bump'){
     jolt=Math.min(1.5,f.kind==='slam'?1.4:f.kind==='rail'?.4:f.kind==='bump'?.12*f.power:.28*f.power);if(f.kind!=='rail'&&f.kind!=='bump')kicked.burst(game.player.x,game.lift,game.player.z,f.kind==='slam'?1:.4+.15*f.power);
   }
   if(f.kind==='slam')shout('bail',t,14,'facepalm');else if(f.kind==='bank'&&f.power>=4)shout('combo',t,16,'cheer');else if((f.kind==='rail'||f.kind==='over')&&t>quiet-4&&Math.random()<.4)shout('skate',t,11,'point');
   return fans;
 }
 function pick(x:number,y:number):Point|null{
   const b=canvas.getBoundingClientRect();
   ray.setFromCamera(new T.Vector2((x-b.left)*2/b.width-1,1-(y-b.top)*2/b.height),camera);
   for(const {mark,p} of contacts)if(mark.visible&&ray.ray.distanceToPoint(mark.position)<.84)return {...p};
   if(!ray.ray.intersectPlane(ground,target))return null;
   return {x:target.x,z:target.z};
 }
 // The rooms and the workbench come in their own file. The city never waits for them.
 let stage:Stage|undefined,bench:Bench|undefined,/** Ready for the first picture of a room. */polished=!inside;
 function furnish(m:typeof import('./indoors')){
  if(stage)return;stage=api.stage=new m.Stage(who,rank);bench=api.bench=new m.Bench();for(const q of [stage.scene,bench.scene])q.environment=air;if(!inside)hint();
 }
 /** The jobs come up a while after the city does. Enough time to mix their paint, so no step ever waits for it. */
 function hint(){if(stage&&bench)for(const q of [bench,stage])film.hint(q.scene,q.camera,bench.kinds());}
 function style(m:Me,k:number){who=m;rank=k;actor.restyle(dress(who,rank,boarding));}
 /** Draw a room or the workbench with the same renderer. */
 /** Says no while the room is still being set up. */
 function show(what:'site'|'bench',dt=0){
   pacing(dt);shared.uTown.value=0;r.toneMappingExposure=1.12;
   const W=canvas.clientWidth||1,H=canvas.clientHeight||1;
   if(w!==W||h!==H||sharp!==was){w=W;h=H;was=sharp;r.setPixelRatio(Math.max(.8,Math.min(2,devicePixelRatio||1,Math.sqrt(2600000/(W*H)))*Math.max(.6,sharp)));r.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
   const s=what==='site'?stage:bench;if(!s)return false;s.size(w,h);if(!film.prepare(s.scene,s.camera)||!polished)return false;film.render(s.scene,s.camera,s.look);return true;
 }
 function close(){
   stage?.dispose();bench?.dispose();film.dispose();air.dispose();
   const disposed=new Set<T.Material>();
   scene.traverse(o=>{
    if(o instanceof T.Mesh||o instanceof T.Sprite||o instanceof T.Points||o instanceof T.Line){
     o.geometry.dispose();if(o instanceof T.InstancedMesh)o.dispose();
     for(const m of Array.isArray(o.material)?o.material:[o.material])disposed.add(m);
    }
   });
   badgeMat.forEach(m=>disposed.add(m));
   disposed.forEach(m=>{if('map' in m&&m.map instanceof T.Texture)m.map.dispose();m.dispose();});
   r.dispose();
 }
 const board=(n:number)=>deck.paint(deckFor(n).color);
 /** Build the block around the player and compile everything while the loading screen is still up. */
 async function warm(){
  yours.push(actor.root,deck,feet,...(game.driving?[truck.root]:[]),...(game.data.companion?[dog.root]:[]));frame0();if(inside){hint();easel.ask();}
  await film.warm(scene,camera,closeBy,async()=>{await easel.paint(inside?job=>film.chore(job):undefined);shine();const p=game.player;town.step(p.x,p.z,0);},inside);
 }
 /** The real reflections take the place of the blank card. */
 function shine(){if(air!==mirror.blank)return;air=mirror.paint();for(const s of [scene,stage?.scene,bench?.scene])if(s)s.environment=air;mirror.blank.dispose();}
 // You start in a room. The people in there wear the same paint as the people outside, so that gets settled before the chip hears about either of them.
 if(inside){film.same(scene);void film.settle(shine).then(()=>{polished=true;});}
 const api:{stage?:Stage;bench?:Bench}={};
 return Object.assign(api,{equip,plunk:()=>{if(game.fishing)tackle?.splash(game.fishing,kicked);},spotted,still,knocks,fuss,honks,paid,honk,warm,draw,pick,close,furnish,show,style,react,board,falls,rig:{r,film,scene,camera,actor,deck,truck:truck.root,dog,sun,fill}});
}
