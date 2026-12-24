// Things in the city with a life of their own: pigeons, a fire hydrant having a very bad day,
// and the helicopter that circles all night and never says why.
import * as T from 'three';
import {HALF_H,HALF_W,parks,places,roads} from '../cityMap';
import {footing} from '../footing';
import {skateSolids} from '../rails';
import {onWater,streetDistance} from '../streetLayout';
import {clear} from '../travel';
import type {Near} from '../crew/walk';
import type {Puffs} from '../crew/puffs';
import {town} from '../infill';
import {townSkin} from './look';
import {dice,M,Mason} from './mason';

export type Fuss={kind:'flock'|'spout'|'spray'|'lights'|'chop'|'thunder'|'parrots';force:number};
type Bird={x:number;y:number;z:number;yaw:number;vx:number;vy:number;vz:number;to:number;peck:number;fly:number;beat:number;size:number};
type Flock={x:number;z:number;birds:Bird[];up:number};
type Spout={x:number;z:number;age:number;puddle:T.Mesh;jet:T.Mesh;hiss:number;flow:number};
const o:Near={d:9,nx:0,nz:1},m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),pos=new T.Vector3(),size=new T.Vector3(),local=new T.Matrix4();
const MOST=36,RUN=24;

function bird(){
 const b=new Mason();b.at(0,0);
 b.blob(0,.145,-.01,.075,.078,.145,0x8d939c,{n:9});b.blob(0,.195,.085,.047,.052,.046,0x5b7466,{n:8});b.blob(0,.238,.105,.041,.044,.046,0x59636f,{n:8});
 b.rod([0,.236,.145],[0,.228,.182],.011,0x2f3236,{n:5});b.box(0,.128,-.205,.075,.018,.15,0x4d535d,{skip:''});for(const s of [-1,1])b.rod([s*.028,0,.012],[s*.028,.085,.0],.0085,0xc96a55,{n:4});
 for(const s of [-1,1])b.blob(s*.036,.246,.120,.009,.010,.009,0xe8743a,{n:5});
 return b.mesh(townSkin(),'pigeon').geometry;
}
function wing(){
 const b=new Mason();b.at(0,0);const a:[number,number,number]=[0,0,.085],c:[number,number,number]=[.17,0,.055],d:[number,number,number]=[.29,0,-.045],f:[number,number,number]=[.13,0,-.10],g:[number,number,number]=[0,0,-.105];
 b.quad(a,c,f,g,0x9aa0a9,0,{n:[0,1,0]});b.quad(c,d,d,f,0x484e58,0,{n:[0,1,0]});b.quad(g,f,c,a,0xc9ced4,0,{n:[0,-1,0]});b.quad(f,d,d,c,0x9aa0a9,0,{n:[0,-1,0]});
 return b.mesh(townSkin(),'wing').geometry;
}
export class Wild{
 readonly group=new T.Group();readonly fuss:Fuss[]=[];private flocks:Flock[]=[];private near:Flock[]=[];private bodies:T.InstancedMesh;private wings:T.InstancedMesh;private lookAt=0;
 private spouts:Spout[]=[];private pipe=new T.CylinderGeometry(.36,.11,1,14,10,true).translate(0,.5,0);private gush:T.ShaderMaterial;readonly hydrants=skateSolids().filter(p=>p.kind==='hydrant');
 private heli=new T.Group();private rotor=new T.Group();private tail=new T.Mesh();private beam:T.Mesh<T.ConeGeometry,T.ShaderMaterial>;private pool:T.Mesh<T.CircleGeometry,T.ShaderMaterial>;private spot=new T.Vector3(0,0,40);private goal=new T.Vector3(0,0,40);private blink:T.Mesh[]=[];private lit=0;private thump=0;
 constructor(private floor:(x:number,z:number)=>number,private spray:Puffs,light:{uSunC:{value:T.Vector3};uSkyC:{value:T.Vector3}}){
  this.gush=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:{value:0},uSunC:light.uSunC,uSkyC:light.uSkyC},
   vertexShader:'uniform float uT;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;float a=uv.x*6.2832;p.xz*=1.+.16*uv.y*sin(uT*17.+uv.y*9.+a*2.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
   fragmentShader:`uniform float uT;uniform vec3 uSunC,uSkyC;varying vec2 vUv;
void main(){float a=vUv.x*6.2832,y=vUv.y,s=.5+.5*sin(a*7.+sin(y*8.-uT*15.)*1.5),b=.5+.5*sin(y*23.-uT*40.+a*3.),k=(.50+.32*s+.30*s*b)*(1.-smoothstep(.55,1.,y+.12*b));if(k<.02)discard;
 vec3 c=vec3(.80,.93,1.04)*(uSkyC*.95+uSunC*(.24+.16*s));gl_FragColor=vec4(c,min(.92,k));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  this.group.name='Street life';this.group.userData.wild=this;
  const add=(x:number,z:number,n:number,r:()=>number)=>{
   if(Math.abs(x)>HALF_W-6||Math.abs(z)>HALF_H-6||onWater(x,z,1.5)||!clear(x,z,1.1)||footing(x,z,o).d<.9||streetDistance(x,z)<.7||this.flocks.some(f=>Math.hypot(f.x-x,f.z-z)<17))return false;
   const f:Flock={x,z,birds:[],up:0};for(let i=0;i<n;i++)f.birds.push({x:0,y:0,z:0,yaw:0,vx:0,vy:0,vz:0,to:0,peck:r()*3,fly:0,beat:r()*6,size:.94+r()*.22});this.settle(f,r);this.flocks.push(f);return true;
  };
  // By the front doors with crumbs, in the parks, and on any corner with a snack bar.
  const r=dice(4711);
  for(const p of places)for(let i=0;i<14;i++){const a=r()*6.28,k=7+r()*6;if(add(p.x+Math.cos(a)*k,p.z+Math.abs(Math.sin(a))*k,6+Math.floor(r()*3),r))break;}
  for(const p of parks)for(let j=0;j<2;j++)for(let i=0;i<8;i++){const a=r()*6.28,k=.2+r()*.5;if(add(p.x+Math.cos(a)*p.rx*k,p.z+Math.sin(a)*p.rz*k,5+Math.floor(r()*4),r))break;}
  for(const l of town)if(l.kind==='shop'&&l.seed%5===0){const v=l.d/2+1.9,u=(r()-.5)*l.w;add(l.x+Math.sin(l.turn)*v+Math.cos(l.turn)*u,l.z+Math.cos(l.turn)*v-Math.sin(l.turn)*u,4+Math.floor(r()*3),r);}
  const skin=townSkin();
  this.bodies=new T.InstancedMesh(bird(),skin,MOST);this.wings=new T.InstancedMesh(wing(),skin,MOST*2);for(const m of [this.bodies,this.wings]){m.frustumCulled=false;m.castShadow=true;m.count=0;this.group.add(m);}
  // The helicopter.
  const b=new Mason();b.at(0,0);b.blob(0,0,.5,1.05,1.0,1.75,0x22303f,{n:12});b.blob(0,.12,1.35,.86,.72,1.05,0x9fc4dc,{kind:M.glass,n:12});b.box(0,-.12,.2,2.12,.18,2.2,0xf3efe6,{skip:''});b.rod([0,.25,-1],[0,.55,-5],.17,0x22303f,{n:7});b.box(0,.45,-5.1,.10,1.35,.62,0xf3efe6,{skip:''});b.box(0,.5,-4.4,1.5,.07,.42,0x22303f,{skip:''});b.rod([0,.8,.2],[0,1.3,.2],.10,0x5f666d);
  for(const s of [-1,1]){b.rod([s*.95,-1.35,-1.1],[s*.95,-1.35,1.7],.06,0x5f666d);for(const z of [-.5,1])b.rod([s*.95,-1.35,z],[s*.55,-.7,z],.05,0x5f666d);}
  const body=b.mesh(skin,'Helicopter');this.heli.add(body);
  const blade=new Mason();blade.at(0,0);blade.box(0,0,0,9.4,.045,.24,0x2b2f34,{skip:''});blade.box(0,0,0,.24,.045,9.4,0x2b2f34,{skip:''});this.rotor.add(blade.mesh(skin,'Rotor'));this.rotor.position.set(0,1.32,.2);
  const small=new Mason();small.at(0,0);small.box(0,0,0,.04,1.5,.12,0x2b2f34,{skip:''});small.box(0,.69,0,.04,.12,1.5,0x2b2f34,{skip:''});this.tail=small.mesh(skin,'Tail rotor');this.tail.position.set(.14,.2,-5.05);this.tail.position.y=.45;this.heli.add(this.rotor,this.tail);
  for(const [x,y,z,c] of [[-1.1,-.1,.4,0xff3b30],[1.1,-.1,.4,0x3bff6a],[0,1.0,-5.2,0xffffff]] as const){const l=new T.Mesh(new T.SphereGeometry(.13,8,6),new T.MeshBasicMaterial({color:c,toneMapped:false}));l.position.set(x,y,z);this.heli.add(l);this.blink.push(l);}
  const soft=(code:string)=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uK:{value:0}},vertexShader:'varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float uK;varying vec2 vUv;varying vec3 vN,vV;void main(){'+code+'\n#include <colorspace_fragment>\n}'});
  this.beam=new T.Mesh(new T.ConeGeometry(1,1,28,1,true).translate(0,-.5,0),soft('float e=pow(clamp(abs(dot(normalize(vN),normalize(vV))),.0001,1.),1.6),h=clamp(vUv.y,.0001,1.);gl_FragColor=vec4(vec3(.80,.90,1.)*e*(.05+.24*pow(h,1.7))*smoothstep(0.,.06,h)*uK,1.);'));
  this.pool=new T.Mesh(new T.CircleGeometry(1,36).rotateX(-Math.PI/2),soft('float r=length(vUv-.5)*2.;gl_FragColor=vec4(vec3(.86,.93,1.)*((1.-smoothstep(.72,1.,r))*.42+(1.-smoothstep(0.,.9,r))*.16)*uK,1.);'));
  for(const m of [this.beam,this.pool]){m.renderOrder=4;m.frustumCulled=false;this.group.add(m);}
  this.heli.visible=this.beam.visible=this.pool.visible=false;this.group.add(this.heli);
 }
 private settle(f:Flock,r:()=>number=Math.random){f.up=0;for(const b of f.birds){const a=r()*6.28,k=.3+r()*1.7;b.x=f.x+Math.cos(a)*k;b.z=f.z+Math.sin(a)*k;b.y=0;b.yaw=b.to=r()*6.28;b.fly=0;b.vx=b.vy=b.vz=0;}}
 /** Something solid hit something solid at (x,z). If there was a hydrant there, there isn't anymore. */
 ram(x:number,z:number){
  const h=this.hydrants.find(p=>Math.hypot(p.x-x,p.z-z)<1.75);if(!h||this.spouts.some(s=>s.x===h.x&&s.z===h.z&&s.age<RUN+20))return false;
  const puddle=new T.Mesh(new T.CircleGeometry(1,30).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x16242e,transparent:true,opacity:0,depthWrite:false}));puddle.renderOrder=3;puddle.position.set(h.x,this.floor(h.x,h.z)+.007,h.z);this.group.add(puddle);
  const jet=new T.Mesh(this.pipe,this.gush);jet.position.set(h.x,this.floor(h.x,h.z)+.62,h.z);jet.renderOrder=3;this.group.add(jet);
  if(this.spouts.length>3)this.dry(this.spouts[0]);this.spouts.push({x:h.x,z:h.z,age:0,puddle,jet,hiss:0,flow:0});this.fuss.push({kind:'spout',force:1});return true;
 }
 private dry(s:Spout){s.jet.removeFromParent();s.puddle.removeFromParent();s.puddle.geometry.dispose();(s.puddle.material as T.Material).dispose();this.spouts.splice(this.spouts.indexOf(s),1);}
 /** Is this spot in the water? */
 soaked(x:number,z:number,r=.95){return this.spouts.some(s=>s.age<RUN&&Math.hypot(s.x-x,s.z-z)<r);}
 step(t:number,dt:number,p:{x:number;z:number;pace:number;r:number;air:number},hour:number){
  dt=Math.min(dt,.05);
  if(t>this.lookAt||t<this.lookAt-2){this.lookAt=t+.5;this.near=this.flocks.filter(f=>{const d=Math.hypot(f.x-p.x,f.z-p.z);if(f.up&&(d>46||d>24&&t-f.up>30))this.settle(f);return d<46;}).slice(0,6);}
  let n=0;
  for(const f of this.near){
   const calm=p.r+(p.pace>5?2.0:p.pace>1.2?1.0:.35);
   if(!f.up&&f.birds.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<calm)&&p.air<2){f.up=t;this.fuss.push({kind:'flock',force:Math.min(1,p.pace/9+.35)});for(const b of f.birds){const a=Math.atan2(b.x-p.x,b.z-p.z)+(Math.random()-.5)*1.5,v=2.6+Math.random()*2.6+p.pace*.18;b.fly=.0001-Math.random()*.22;b.vx=Math.sin(a)*v;b.vz=Math.cos(a)*v;b.vy=2.7+Math.random()*1.7;b.to=a;}}
   for(const b of f.birds){
    if(n>=MOST)break;let pitch=0,roll=0,flap=0,open=0;
    if(f.up){
     b.fly+=dt;if(b.fly<=0)pitch=-.1;else{
      const k=b.fly;b.vy+=(k<1.6?1.1:-.4)*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;b.vx*=1+.32*dt;b.vz*=1+.32*dt;const bend=Math.sin(k*1.3+b.beat)*.7*dt,c=Math.cos(bend),s=Math.sin(bend),vx=b.vx;b.vx=vx*c-b.vz*s;b.vz=vx*s+b.vz*c;b.yaw=Math.atan2(b.vx,b.vz);roll=Math.sin(k*1.3+b.beat)*.45;pitch=-Math.atan2(b.vy,Math.hypot(b.vx,b.vz))*.7;open=1;flap=k<2.4||Math.sin(k*2.1+b.beat)>-.2?Math.sin(k*34+b.beat)*1.05:.22;}
     if(b.fly>6.5)continue;
    }else{
     // Walk a little, stop, look for lunch.
     b.peck-=dt;if(b.peck<-1.5-b.size){b.peck=1+Math.random()*2.6;b.to=b.yaw+(Math.random()-.5)*2.8;if(Math.hypot(b.x-f.x,b.z-f.z)>1.9)b.to=Math.atan2(f.x-b.x,f.z-b.z);}
     if(b.peck>0){const turn=Math.atan2(Math.sin(b.to-b.yaw),Math.cos(b.to-b.yaw));b.yaw+=turn*(1-Math.exp(-dt*7));const go=(Math.sin(t*9+b.beat)>.1?.62:.16)*dt;b.x+=Math.sin(b.yaw)*go;b.z+=Math.cos(b.yaw)*go;pitch=Math.sin(t*9+b.beat)*.07;}
     else pitch=Math.max(0,Math.sin(t*7.5+b.beat*3))*.95;
    }
    const y=b.y+this.floor(b.x,b.z);q.setFromEuler(e.set(pitch,b.yaw,roll,'YXZ'));m4.compose(pos.set(b.x,y,b.z),q,size.setScalar(b.size*1.15));this.bodies.setMatrixAt(n,m4);
    for(const s of [0,1]){const side=s?-1:1;q.setFromEuler(open?e.set(0,0,flap*side,'YXZ'):e.set(.05,side*1.32,-side*1.18,'YXZ'));local.compose(pos.set(side*(open?.045:.058),open?.19:.186,open?.02:.055),q,size.set(side*(open?1:.86),1,open?1:.9));local.premultiply(m4);this.wings.setMatrixAt(n*2+s,local);}
    n++;
   }
  }
  if(this.bodies.count!==n){this.bodies.count=n;this.wings.count=n*2;}if(n){this.bodies.instanceMatrix.needsUpdate=this.wings.instanceMatrix.needsUpdate=true;}
  // Water, straight up, on the city's dime.
  for(const s of [...this.spouts]){
   s.age+=dt;const k=Math.min(1,s.age*3)*clampOff((RUN-s.age)/3),far=Math.hypot(s.x-p.x,s.z-p.z);
   if(k>0&&far<70){s.flow+=dt*(far<34?165:60);for(;s.flow>1;s.flow--)this.spray.water(s.x,this.floor(s.x,s.z)+.75,s.z,k);s.hiss-=dt;if(s.hiss<0&&far<26){s.hiss=.24;this.fuss.push({kind:'spray',force:k/(1+far/6)});}}
   s.jet.visible=k>.02&&far<90;s.jet.scale.set(1,.05+4.9*k*(1+.05*Math.sin(t*13)),1);this.gush.uniforms.uT.value=t;
   const m=s.puddle.material as T.MeshBasicMaterial;s.puddle.scale.setScalar(.4+3.4*(1-Math.exp(-s.age/7)));m.opacity=.36*Math.min(1,s.age/2)*clampOff((RUN+22-s.age)/20);if(s.age>RUN+22)this.dry(s);
  }
  // After dark it comes out. Nobody knows where it lives.
  const dark=hour>19.7||hour<4.9;this.lit+=((dark?1:0)-this.lit)*(1-Math.exp(-dt*.5));const on=this.lit>.02;this.heli.visible=this.beam.visible=this.pool.visible=on;if(!on)return;
  if(this.spot.distanceTo(this.goal)<3||Math.hypot(this.goal.x-p.x,this.goal.z-p.z)>120){const road=roads[Math.floor(Math.random()*roads.length)],[x,z]=road.points[Math.floor(Math.random()*road.points.length)];if(Math.hypot(x-p.x,z-p.z)<95&&Math.abs(x)<HALF_W&&Math.abs(z)<HALF_H)this.goal.set(x,0,z);else this.goal.set(p.x+(Math.random()-.5)*80,0,p.z+(Math.random()-.5)*80);}
  const dx=this.goal.x-this.spot.x,dz=this.goal.z-this.spot.z,l=Math.hypot(dx,dz)||1,v=Math.min(l,9*dt);if(Math.hypot(this.spot.x-p.x,this.spot.z-p.z)>150)this.spot.copy(this.goal);this.spot.x+=dx/l*v;this.spot.z+=dz/l*v;
  const want=pos.set(this.spot.x+19*Math.sin(t*.11),31+1.4*Math.sin(t*.7),this.spot.z+19*Math.cos(t*.11)),h=this.heli.position;if(h.distanceTo(want)>90)h.copy(want);const px=h.x,pz=h.z;h.lerp(want,1-Math.exp(-dt*.8));
  if(dt>0){const vx=(h.x-px)/dt,vz=(h.z-pz)/dt;if(vx*vx+vz*vz>.2){const yaw=Math.atan2(vx,vz),d=Math.atan2(Math.sin(yaw-this.heli.rotation.y),Math.cos(yaw-this.heli.rotation.y));this.heli.rotation.y+=d*(1-Math.exp(-dt*1.4));this.heli.rotation.z=-d*.22;this.heli.rotation.x=.09;}}
  this.rotor.rotation.y=t*31;this.tail.rotation.x=t*44;this.blink.forEach((b,i)=>{b.visible=i===2?t%1.1<.09:true;});
  const from=size.copy(h).setY(h.y-1.1),x=this.spot.x,z=this.spot.z,down=pos.set(x-from.x,-from.y+.05,z-from.z),len=down.length();this.beam.position.copy(from);this.beam.scale.set(4.6,len,4.6);this.beam.quaternion.setFromUnitVectors(DOWN,down.multiplyScalar(1/len));this.beam.material.uniforms.uK.value=this.lit;
  this.pool.position.set(x,this.floor(x,z)+.03,z);this.pool.scale.setScalar(4.9);this.pool.material.uniforms.uK.value=this.lit;
  if(Math.hypot(x-p.x,z-p.z)<4.2)this.fuss.push({kind:'lights',force:1});
  const near=Math.hypot(h.x-p.x,h.y,h.z-p.z);this.thump-=dt;if(this.thump<0){this.thump=.118;if(near<95)this.fuss.push({kind:'chop',force:this.lit/(1+(near/34)**2)});}
 }
}
const DOWN=new T.Vector3(0,-1,0),clampOff=(v:number)=>Math.max(0,Math.min(1,v));
