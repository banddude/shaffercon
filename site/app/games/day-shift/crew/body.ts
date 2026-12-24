// The person: skeleton, inverse kinematics, face and every animation.
import * as T from 'three';
import {assemble,kit,material,type Colors} from './kit';
import {Gait} from './gait';
import {patches} from './patch';
import {holds,Skater} from './skater';
import {board,curl} from '../board';
import type {RidePose} from '../skate';

export type Look={parts:string[];colors:Colors;height?:number;girth?:number;far?:boolean;
 /** Works for the company, so the company's name is on the clothes. */
 crew?:boolean};
export type Mood='calm'|'happy'|'talk'|'wow'|'sad'|'grit'|'smug'|'zap';
export type Act='none'|'wave'|'cheer'|'dance'|'shrug'|'point'|'thumbs'|'facepalm'|'talk'|'think'|'phone'|'write'|'zap'|'work'|'kneel'|'carry'|'hammer'|'arms'|'sit'|'inspect'|'high'|'slam';
const pi=Math.PI,half=pi/2,{clamp,lerp,smoothstep}=T.MathUtils;
const Y=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0);
const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),v4=new T.Vector3(),v5=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion();
const m1=new T.Matrix4(),m2=new T.Matrix4(),euler=new T.Euler();
const sides=[-1,1] as const;
const wave=(t:number)=>Math.sin(t*2*pi);

type Chain={upper:T.Bone;lower:T.Bone;end:T.Bone;a:T.Vector3;b:T.Vector3;la:number;lb:number;side:number};
/** Orientation that carries a rest direction and hinge onto a new direction and hinge. */
function aim(out:T.Quaternion,rest:T.Vector3,restHinge:T.Vector3,dir:T.Vector3,hinge:T.Vector3){
 const basis=(m:T.Matrix4,d:T.Vector3,h:T.Vector3)=>{
  v3.copy(d).normalize();v4.crossVectors(h,v3).normalize();v5.crossVectors(v3,v4);
  return m.makeBasis(v5,v3,v4);
 };
 basis(m1,rest,restHinge).invert();
 return out.setFromRotationMatrix(basis(m2,dir,hinge).multiply(m1));
}

export class Person{
 readonly root=new T.Group();
 readonly mesh:T.SkinnedMesh;
 readonly bone:Record<string,T.Bone>={};
 private rest:Record<string,T.Vector3>={};
 private legs:Chain[];private arms:Chain[];
 act:Act='none';actAt=0;mood:Mood='calm';
 /** 0 is standing, 1 is loaded like a spring. */
 squat=0;
 gaze:T.Vector3|null=null;          // world point to look at
 hand:T.Vector3|null=null;          // root-space point the right hand works on
 private look2={x:0,y:0};private blinkAt=1.4;private blink=0;private dart={x:0,y:0,next:0};
 readonly gait=new Gait();private blend={air:0,kneel:0,carry:0};
 private readonly skater=new Skater();private rodeAt=-9;private shown:Act='none';
 private seed=Math.random()*20;private cell:T.Mesh|null=null;
 constructor(public style:Look){
  const list:T.Bone[]=[];
  for(const [name,parent,at] of kit().head.bones){
   const b=new T.Bone();b.name=name;const here=new T.Vector3(...at);
   this.rest[name]=here;
   if(parent>=0){const up=list[parent];b.position.copy(here).sub(this.rest[up.name]);up.add(b);}
   else{b.position.copy(here);this.root.add(b);}
   list.push(b);this.bone[name]=b;
  }
  // Toes, so a boot can bend where a foot does. kit.ts hands the front of every shoe to these two.
  for(const [n,s] of [['L',1],['R',-1]] as const){const b=new T.Bone(),here=new T.Vector3(s*.118,.03,.103);b.name='toe'+n;this.rest[b.name]=here;b.position.copy(here).sub(this.rest['foot'+n]);this.bone['foot'+n].add(b);list.push(b);this.bone[b.name]=b;}
  this.mesh=new T.SkinnedMesh(assemble(style.parts,style.colors,style.far),material());
  this.root.add(this.mesh);this.root.updateMatrixWorld(true);
  this.mesh.bind(new T.Skeleton(list));
  this.bone.head.scale.setScalar(1.09);for(const s of ['L','R'])this.bone['hand'+s].scale.setScalar(1.1);
  this.mesh.castShadow=true;this.mesh.receiveShadow=true;
  this.mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),1.5);
  this.mesh.geometry.boundingSphere=this.mesh.boundingSphere;
  this.root.scale.setScalar(style.height??1);this.badge();
  const chain=(u:string,l:string,e:string,side:number):Chain=>{
   const a=this.rest[l].clone().sub(this.rest[u]),b=this.rest[e].clone().sub(this.rest[l]);
   return {upper:this.bone[u],lower:this.bone[l],end:this.bone[e],a,b,la:a.length(),lb:b.length(),side};
  };
  this.legs=sides.map(s=>{const n=s>0?'L':'R';return chain('thigh'+n,'shin'+n,'foot'+n,s);});
  this.arms=sides.map(s=>{const n=s>0?'L':'R';return chain('arm'+n,'fore'+n,'hand'+n,s);});
 }
 private prints:T.Mesh[]=[];
 private badge(){for(const m of this.prints)m.removeFromParent();this.prints=[];if(!this.style.crew)return;for(const {bone,mesh} of patches(this.style.parts,this.rest)){this.bone[bone].add(mesh);this.prints.push(mesh);}}
 restyle(style:Look){
  this.style=style;this.mesh.geometry.dispose();
  this.mesh.geometry=assemble(style.parts,style.colors,style.far);
  this.mesh.geometry.boundingSphere=this.mesh.boundingSphere;
  this.root.scale.setScalar(style.height??1);this.badge();
 }
 dispose(){if(this.cell){this.cell.geometry.dispose();(this.cell.material as T.Material).dispose();}this.mesh.geometry.dispose();this.mesh.skeleton.dispose();}
 play(act:Act,mood?:Mood){if(this.act!==act){this.act=act;this.actAt=0;}if(mood)this.mood=mood;}

 // ---------------------------------------------------------------- helpers
 private spin(b:T.Bone,out:T.Quaternion){out.identity();for(let o:T.Object3D|null=b;o&&o!==this.root;o=o.parent)out.premultiply(o.quaternion);return out;}
 private at(b:T.Bone,out:T.Vector3){out.set(0,0,0);for(let o:T.Object3D|null=b;o&&o!==this.root;o=o.parent)out.applyQuaternion(o.quaternion).add(o.position);return out;}
 /** Two-link IK in root space. The pole says which way the knee or elbow points. */
 private reach(c:Chain,goal:T.Vector3,pole:T.Vector3,end?:T.Quaternion){
  const from=this.at(c.upper,new T.Vector3()),dir=v1.subVectors(goal,from);
  const d=clamp(dir.length(),.06,c.la+c.lb-.003);dir.normalize();
  const hinge=v2.crossVectors(pole,dir);if(hinge.lengthSq()<1e-6)hinge.copy(X);hinge.normalize();
  const along=(d*d+c.la*c.la-c.lb*c.lb)/(2*d),off=Math.sqrt(Math.max(0,c.la*c.la-along*along));
  const bend=new T.Vector3().crossVectors(dir,hinge).normalize();
  const knee=new T.Vector3().copy(dir).multiplyScalar(along).addScaledVector(bend,off);
  const tip=new T.Vector3().copy(dir).multiplyScalar(d).sub(knee);
  const h=hinge.clone();
  const up=aim(new T.Quaternion(),c.a,X,knee,h),low=aim(new T.Quaternion(),c.b,X,tip,h);
  this.spin(c.upper.parent as T.Bone,q1).invert();
  c.upper.quaternion.copy(q1).multiply(up);
  c.lower.quaternion.copy(up).invert().multiply(low);
  if(end)c.end.quaternion.copy(low).invert().multiply(end);
 }
 private arm(i:number,swing:number,spread:number,bend:number,twist=0,wrist=0,k=1){
  const a=this.arms[i],s=a.side;
  q1.setFromEuler(euler.set(-swing,twist*s,spread*s,'YXZ'));a.upper.quaternion.slerp(q1,k);
  q1.setFromEuler(euler.set(-bend,0,0));a.lower.quaternion.slerp(q1,k);
  q1.setFromEuler(euler.set(-wrist,0,0));a.end.quaternion.slerp(q1,k);
 }
 private armTo(i:number,x:number,y:number,z:number,k=1,out=.7){
  const a=this.arms[i],s=a.side;
  const u=a.upper.quaternion.clone(),l=a.lower.quaternion.clone();
  this.reach(a,new T.Vector3(x,y,z),new T.Vector3(s*out,-1,-.35));
  a.upper.quaternion.slerp(u,1-k);a.lower.quaternion.slerp(l,1-k);
 }

 // ---------------------------------------------------------------- face
 private face(t:number,dt:number){
  const b=this.bone,m=this.mood;
  if(t>this.blinkAt){this.blink=.16;this.blinkAt=t+1.6+Math.random()*3.4;}
  this.blink=Math.max(0,this.blink-dt);
  if(t>this.dart.next){this.dart={x:(Math.random()-.5)*.5,y:(Math.random()-.5)*.22,next:t+.7+Math.random()*2.6};}
  let ex=this.dart.x*.6,ey=this.dart.y*.6;
  if(this.gaze){ex=clamp(this.look2.x*1.1,-.55,.55);ey=clamp(this.look2.y,-.35,.35);}
  const wide=m==='wow'||m==='zap',narrow=m==='smug'||m==='grit';
  const shut=this.blink>0?Math.sin(this.blink/.16*pi):0;
  const open=wide?-1.05:narrow?-.38:m==='sad'?-.36:m==='happy'?-.60:-.68;
  for(const s of sides){
   const n=s>0?'L':'R';
   b['eye'+n].rotation.set(-ey,ex,0);
   b['lid'+n].rotation.x=lerp(open,1.0,shut)+ey*-.35;
   const brow=b['brow'+n],raise=wide?.020:m==='happy'?.012:m==='talk'?.005:m==='grit'?-.010:m==='sad'?.004:m==='smug'&&s>0?.014:0;
   brow.position.y=this.rest['brow'+n].y-this.rest.head.y+raise+.0025*Math.sin(t*1.3+this.seed);
   brow.rotation.z=s*(m==='grit'?.34:m==='sad'?-.36:m==='smug'?-.12:-.02);
  }
  const talk=m==='talk'||this.act==='talk',beat=Math.abs(Math.sin(t*13)*.6+Math.sin(t*21.7)*.4);
  let sx=1,sy=0,flip=0,line=1;
  if(talk){sx=.70+.2*Math.sin(t*9);sy=.22+.58*beat;}
  else if(m==='happy'){sx=1.08;sy=.86;}
  else if(m==='wow'){sx=.56;sy=.95;}
  else if(m==='zap'){sx=1.18;sy=.62+.3*wave(t*9);}
  else if(m==='sad'){line=.82;flip=1;}
  else if(m==='grit'){sx=.98;sy=.42;}
  else if(m==='smug')line=.9;
  const mouth=b.mouth,k=1-Math.exp(-dt*24),smile=b.smile,shows=sy<.12;
  mouth.scale.x+=(sx-mouth.scale.x)*k;mouth.scale.y+=(sy-mouth.scale.y)*k;
  // Narrower lips have to sit farther forward, because a face is round.
  mouth.visible=true;if(shows)mouth.scale.setScalar(.001);else{if(mouth.scale.x<.1)mouth.scale.set(sx,sy,1);mouth.scale.z=mouth.scale.x**2;}
  smile.scale.setScalar(shows?line:.001);smile.rotation.z=flip?pi:m==='smug'?.22:0;
 }
 /** Turn the neck and eyes toward a world point without breaking the neck. */
 private lookAt(dt:number,base:number){
  let yaw=0,pitch=0;
  if(this.gaze){
   v1.copy(this.gaze);this.root.worldToLocal(v1);v1.sub(this.rest.head);
   yaw=clamp(Math.atan2(v1.x,v1.z)-base,-1.15,1.15);pitch=clamp(Math.atan2(v1.y-.1,Math.hypot(v1.x,v1.z)),-.6,.6);
   if(Math.abs(Math.atan2(v1.x,v1.z)-base)>2.3)yaw=0;
  }
  const k=1-Math.exp(-7*dt);
  this.look2.x+=(yaw-this.look2.x)*k;this.look2.y+=(pitch-this.look2.y)*k;
  const b=this.bone;
  b.neck.rotation.set(-this.look2.y*.35,this.look2.x*.35,0);
  b.head.rotation.set(-this.look2.y*.5,this.look2.x*.5,0);
 }

 // ---------------------------------------------------------------- on foot
 /** speed is world units per second. air runs 0..1 through a jump, or -1 on the ground. */
 update(t:number,dt:number,speed=0,air=-1){
  const b=this.bone,f=this.blend,ease=(k:number)=>1-Math.exp(-dt*k);
  t+=this.seed;this.actAt+=dt;
  f.air+=((air>=0?1:0)-f.air)*ease(air>=0?26:15);
  f.kneel+=((this.act==='kneel'?1:0)-f.kneel)*ease(8);f.carry+=((this.act==='carry'?1:0)-f.carry)*ease(9);
  // The boots are placed in the world, so measure where the body really is.
  this.root.updateWorldMatrix(true,false);
  const e=this.root.matrixWorld.elements,yaw=Math.atan2(e[8],e[10]),g=this.gait;
  g.update(dt,e[12],e[14],yaw,Math.max(.5,Math.hypot(e[0],e[2])),speed,air>=0,f.carry);
  const m=g.move,r=g.run,h=g.hip,c=g.chest,breathe=Math.sin(t*2.1),lean=g.lean*1.15;
  const low=this.squat;b.hips.position.set(h.x,h.y+breathe*.0025*(1-m)-.30*f.kneel-.23*low,h.z-.05*low);
  // Hips and ribs turn against each other, and the back between them takes up the difference.
  b.hips.rotation.set(lean*.30,h.yaw,h.roll+g.bank*.45,'YXZ');
  b.spine.rotation.set(lean*.48+.30*f.kneel+.42*low+breathe*.006,(c.yaw-h.yaw)*.45,-c.side-h.roll+g.bank*.30,'YXZ');
  b.chest.rotation.set(lean*.22-breathe*.012,(c.yaw-h.yaw)*.55,c.roll+c.side+g.bank*.20,'YXZ');
  // The head rides level while everything under it works.
  this.lookAt(dt,0);
  b.head.rotation.x-=lean*.86-.10*f.kneel+.34*low;b.head.rotation.y-=c.yaw*.80;b.head.rotation.z-=g.bank*.75+c.roll*.8;
  this.legs.forEach((leg,i)=>{
   const s=leg.side,q=g.reach(i,yaw),goal=new T.Vector3(q.x,q.y,q.z);let roll=q.roll,turn=q.yaw;
   if(f.air>.01){
    const up=Math.sin(pi*clamp(air<0?1:air,0,1));
    v3.set(s*.12,.10+.20*up*(i?1:.55),-.012+(i?.15:-.17)*up);goal.lerp(v3,f.air);roll=lerp(roll,.45*up,f.air);turn*=1-f.air;
   }
   if(f.kneel>.01){v3.set(s*.13,i?.10:.13,i?.24:-.33);goal.lerp(v3,f.kneel);roll=lerp(roll,i?0:1.15,f.kneel);}
   q3.setFromEuler(euler.set(roll,turn,0,'YXZ'));
   this.reach(leg,goal,new T.Vector3(s*.10+Math.sin(turn)*.6,.05,1),q3.clone());
   b[s>0?'toeL':'toeR'].rotation.x=-Math.min(1.1,lerp(q.bend,i?0:1.15,f.kneel))*(1-f.air);
  });
  // Arms hang from the shoulders and swing the way the recorded ones did.
  this.arms.forEach((a,i)=>{
   this.arm(i,.03*breathe*(1-m),.085+.012*breathe+Math.abs(g.bank)*.4,.20,.0,.06);
   if(m>.01){
    const w=g.hang[i],k=a.la+a.lb,from=this.at(a.upper,new T.Vector3()),u=a.upper.quaternion.clone(),l=a.lower.quaternion.clone(),out=a.side*(.035+.02*r);
    this.reach(a,new T.Vector3(from.x+w.wx*k+out,from.y+w.wy*k,from.z+w.wz*k),new T.Vector3(w.ex+out,w.ey,w.ez));
    a.upper.quaternion.slerp(u,1-m);a.lower.quaternion.slerp(l,1-m);
    // Palms hang in toward the legs.
    a.end.quaternion.multiply(q1.setFromEuler(euler.set(-.10*r,0,-a.side*(.20-.08*r)*m)));
   }
   if(f.air>.02)this.arm(i,.35,.62+.30*Math.sin(pi*clamp(air,0,1)),.55,0,0,f.air*.85);
   if(f.carry>.01)this.armTo(i,a.side*.155,1.075+(h.y-.85),.33,f.carry,.9);
   if(low>.01)this.arm(i,-.95,.22,.30,0,0,low);
  });
  if(this.act!=='kneel'&&this.act!=='carry'&&this.act!=='none')this.gesture(t,dt);
  else this.shown='none';
  if(this.hand)this.armTo(0,this.hand.x,this.hand.y,this.hand.z,1,.55);
  if(this.act==='phone'&&!this.cell){const r=this.rest.head;this.cell=new T.Mesh(new T.BoxGeometry(.016,.17,.082),new T.MeshStandardMaterial({color:0x1b1d21,roughness:.35}));this.cell.position.set(-.172-r.x,1.545-r.y,.05-r.z);this.cell.rotation.set(-.35,.12,.10);this.bone.head.add(this.cell);}
  if(this.cell)this.cell.visible=this.act==='phone';
  this.face(t,dt);
 }

 // ---------------------------------------------------------------- acting
 private gesture(t:number,dt:number){
  const b=this.bone,a=this.actAt,k=smoothstep(a,0,.22),A=this.act;
  if(this.shown!==A)this.shown=A;
  const s=Math.sin,big=Math.sin(t*7.5);
  switch(A){
   case 'wave':this.arm(0,.35,2.45+.30*s(t*11),.55,0,0,k);b.spine.rotation.z+=.05*k;break;
   case 'talk':{
    const g=s(t*2.3)*.5+.5,h=s(t*3.1+1)*.5+.5;
    this.arm(0,.42+.35*g,.24,1.05+.45*h,.35,.2,k*.92);this.arm(1,.36+.30*h,.20,.85+.40*g,.35,.2,k*.72);
    b.chest.rotation.y+=.07*s(t*1.7)*k;b.head.rotation.x+=.05*s(t*4.4)*k;b.head.rotation.z=.06*s(t*1.9)*k;break;}
   case 'think':this.armTo(0,.03,1.40,.16,k,.2);this.armTo(1,-.10,1.13,.20,k,.6);b.head.rotation.z=.11*k;b.head.rotation.x-=.06*k;break;
   case 'phone':this.armTo(0,-.165,1.52,.055,k,.8);b.head.rotation.z=-.07*k;break;
   case 'write':this.armTo(1,.10,1.12,.27,k,.8);this.armTo(0,.03+.03*s(t*9),1.17+.012*s(t*13),.27,k,.8);b.head.rotation.x+=.34*k;break;
   case 'inspect':this.armTo(0,-.05+.05*s(t*2),1.36+.03*s(t*3),.36,k,.5);this.armTo(1,.13,1.12,.22,k,.8);b.spine.rotation.x+=.20*k;b.head.rotation.x+=.08*s(t*1.6)*k;break;
   case 'point':this.arm(0,1.50,.10,.08,0,0,k);b.chest.rotation.y+=.16*k;break;
   case 'thumbs':this.armTo(0,-.17,1.24,.35,k,.7);break;
   case 'shrug':{const e=k*(1-smoothstep(a,1.1,1.6)*.6);this.arm(0,.55,.52,1.35,-.9,.2,e);this.arm(1,.55,.52,1.35,-.9,.2,e);b.head.rotation.z=.16*e;b.chest.position.y=.14+.014*e;break;}
   case 'facepalm':this.armTo(0,-.01,1.53,.175,k,.9);b.head.rotation.x+=.36*k;b.head.rotation.y=.10*s(t*3)*k;b.spine.rotation.x+=.12*k;break;
   case 'arms':this.armTo(0,.115,1.155,.185,k,1.2);this.armTo(1,-.115,1.115,.20,k,1.2);break;
   case 'cheer':{
    const hop=Math.abs(s(t*8));b.hips.position.y+=.085*hop*k;
    this.arm(0,.3,2.75+.16*big,.35,0,0,k);this.arm(1,.3,2.75-.16*big,.35,0,0,k);
    this.legs.forEach(l=>this.reach(l,new T.Vector3(l.side*.13,.10+.075*hop*k,-.012),new T.Vector3(l.side*.2,0,1)));break;}
   case 'high':this.arm(0,2.9,.25,.12,0,0,k);break;
   case 'dance':{
    const beat=t*2.0,x=s(beat*pi),y=Math.abs(s(beat*2*pi)),n=Math.floor(beat/4)%3;
    b.hips.position.x+=.075*x*k;b.hips.position.y-=(.03+.055*y)*k;b.hips.rotation.z=.15*x*k;b.hips.rotation.y=.24*x*k;b.spine.rotation.z=-.17*x*k;b.chest.rotation.y=-.30*x*k;b.head.rotation.z=.14*x*k;b.head.rotation.x+=.10*y*k;
    if(n===0){this.arm(0,.6+.9*y,.35,1.55,0,0,k);this.arm(1,.6+.9*(1-y),.35,1.55,0,0,k);}
    else if(n===1){this.arm(0,.2,1.55+.35*x,.95*(1+x*.5),0,0,k);this.arm(1,.2,1.55-.35*x,.95*(1-x*.5),0,0,k);}
    else{this.arm(0,.25,2.6+.25*x,.45,0,0,k);this.arm(1,.3,.55,1.75,.6,0,k);}
    this.legs.forEach(l=>{const up=Math.max(0,l.side*x)*.075*k;this.reach(l,new T.Vector3(l.side*(.15+.02*y),.10+up,-.012+.03*l.side*x),new T.Vector3(l.side*.28,0,1));});break;}
   case 'zap':{
    const j=()=> (Math.random()-.5)*.17;b.hips.position.x+=j()*.4;b.hips.position.y+=.06+j()*.3;
    b.spine.rotation.set(-.12+j(),j(),j());b.head.rotation.set(-.12+j(),j(),j());
    this.arm(0,.5+j(),1.55+j(),.35+j(),0,0,1);this.arm(1,.5+j(),1.55+j(),.35+j(),0,0,1);
    this.legs.forEach(l=>this.reach(l,new T.Vector3(l.side*.21+j()*.3,.15,j()*.4),new T.Vector3(l.side*.6,0,1)));break;}
   case 'work':{
    const r=a*8.5;this.armTo(0,-.05+.018*s(r),1.22+.018*Math.cos(r),.40,k,.55);this.armTo(1,.12,1.20,.38,k,.6);b.spine.rotation.x+=.09*k;b.head.rotation.x+=.13*k;break;}
   case 'hammer':{
    const c=(a*1.55)%1,h=c<.55?smoothstep(c,0,.55):1-smoothstep(c,.55,.70);
    this.arm(0,1.0+1.5*h,.18,1.1*h+.25,0,0,k);this.armTo(1,.08,.98,.34,k,.6);b.spine.rotation.x+=(.22-.20*h)*k;break;}
   case 'slam':{
    // Down on the belly, legs over the head, a moment to reflect, back up.
    const down=smoothstep(a,0,.16),up=smoothstep(a,.70,1.02),lie=down*(1-up),kick=smoothstep(a,.10,.24)*(1-smoothstep(a,.34,.62));
    b.hips.position.y=lerp(b.hips.position.y,.19,lie);b.hips.position.z+=.30*lie;b.hips.rotation.set(1.52*lie,0,.06*s(a*30)*lie*(1-smoothstep(a,.3,.6)));b.spine.rotation.set(-.10*lie-.25*kick,0,0);b.chest.rotation.set(-.12*lie,0,0);b.head.rotation.set(-.55*lie,.12*s(a*9)*up,0);
    this.arm(0,2.55,.55,.35,0,0,lie);this.arm(1,2.55,.55,.35,0,0,lie);
    this.legs.forEach(l=>{const g=new T.Vector3(l.side*lerp(.112,.16,lie),lerp(.10,lerp(.12,.86,kick),lie),lerp(-.012,lerp(-.52,-.12,kick),lie));q3.setFromEuler(euler.set(lerp(0,1.5+1.2*kick,lie),0,0));this.reach(l,g,new T.Vector3(l.side*.2,-1,-.3).lerp(new T.Vector3(l.side*.1,.05,1),1-lie),q3.clone());});break;}
   case 'sit':{
    b.hips.position.y=.50;b.hips.position.z=-.10;
    this.legs.forEach(l=>this.reach(l,new T.Vector3(l.side*.13,.10,.34),new T.Vector3(l.side*.12,1,.6)));
    this.arm(0,.72,.10,.80,0,0,k);this.arm(1,.72,.10,.80,0,0,k);break;}
  }
  void dt;
 }

 // ---------------------------------------------------------------- on the board
 /** Turn a bone so its front faces one way and its top leans another, both measured around the body. */
 private stand(yaw:number,ux:number,uy:number,uz:number,out:T.Quaternion){
  const up=v1.set(ux,uy,uz).normalize(),front=v2.set(Math.sin(yaw),0,Math.cos(yaw));front.addScaledVector(up,-front.dot(up)).normalize();
  return out.setFromRotationMatrix(m1.makeBasis(v3.crossVectors(up,front),up,front));
 }
 private readonly rq=[0,1,2,3,4,5,6].map(()=>new T.Quaternion());private readonly rv=[0,1,2,3,4,5].map(()=>new T.Vector3());
 /** Ride the board. Shoes stay glued to the grip unless the deck is going around, and a grab ends with a hand on it. */
 ride(p:RidePose,speed:number,steer:number,t:number,dt:number,slope=0){
  const b=this.bone,k=this.skater,[turn,deck,flat,whole,hip,chest,foot]=this.rq,[at,sole,air,goal,grip,wrist]=this.rv;this.actAt+=dt;
  if(Math.abs(t-this.rodeAt)>.5)k.reset();this.rodeAt=t;k.step(p,speed,steer,t+this.seed,dt);
  const n=k.now,size=this.root.scale.x,top=board.top/size;
  turn.setFromAxisAngle(Y,p.yaw);
  // Carving leans the rider, not the wheels. A ramp tips the board more than it tips him.
  whole.setFromEuler(euler.set(k.tip+(slope||p.climb)*.42*(slope?1:-1),0,k.roll));
  deck.setFromEuler(euler.set(p.pitch,p.spin,p.roll,'YXZ')).multiply(q1.setFromAxisAngle(Y,p.seat));
  flat.copy(turn);
  // Where the ankles go: on the deck, or following it from just above while it spins.
  const feet=this.legs.map((leg,i)=>{
   const o=i?22:28,x=n[o],y=n[o+1],z=n[o+2],glued=(1-p.loose)*k.stuck[i];
   sole.set(x,y+curl(z)*glued,z).divideScalar(size).applyQuaternion(deck);air.set(x,y,z).divideScalar(size).applyQuaternion(flat);
   const spot=sole.clone().lerp(air,1-glued);spot.y+=top;
   const aimed=new T.Quaternion().copy(deck).slerp(flat,1-glued).multiply(foot.setFromEuler(euler.set(n[o+4],n[o+3]-half,n[o+5],'YXZ')));
   return {leg,spot,aimed,o,i};
  });
  // Hips, then the back in three bends, then the head, which would rather stay level.
  const ux=n[6],uz=n[7],uy=Math.sqrt(Math.max(.05,1-ux*ux-uz*uz)),bend=(q:T.Quaternion,yaw:number,m:number,side:number)=>{
   this.stand(yaw-half,ux*m,uy*m+(1-m),uz*m,q);if(side)q.multiply(q2.setFromAxisAngle(v4.set(0,0,1),side));return q.premultiply(turn).premultiply(whole);};
  bend(hip,n[3],.50,0);bend(chest,n[4],1.32,n[5]);
  at.set(n[0],n[1]+k.dip,n[2]).divideScalar(size);at.y+=top;at.applyQuaternion(turn).applyQuaternion(whole);
  const spine=q3.copy(hip).slerp(chest,.52);
  b.hips.quaternion.copy(hip);b.spine.quaternion.copy(hip).invert().multiply(spine);b.chest.quaternion.copy(spine).invert().multiply(chest);
  b.hips.position.copy(at);
  // A knee only bends so far and a leg is only so long.
  for(let round=0;round<3;round++){let low=0;for(const f of feet){if(p.loose>.5||f.o>=0&&k.stuck[f.i]<.5&&n[f.o+1]>.02)continue;const from=this.at(f.leg.upper,v5),far=f.spot.distanceTo(from),room=f.leg.la+f.leg.lb-.006;if(far>room){const dy=from.y-f.spot.y,flatly=Math.sqrt(Math.max(0,far*far-dy*dy));low=Math.max(low,dy-Math.sqrt(Math.max(.01,room*room-flatly*flatly)));}}if(low<=.0005)break;b.hips.position.y-=low;}
  const hold=holds[p.grip],firm=smoothstep(p.grab,0,1),hand=hold&&firm>.002?((p.lead>0)===hold.lead?1:0):-1;
  if(hold&&hand>=0){
   // The hold, on the board. Fingers wrap the edge from outside, and the wrist sits just past them.
   const [hx,,hz]=hold.at,end=Math.abs(hz)===1,ex=hx*(board.wide+.004),ez=end?hz*(board.half-.012):hz,s=p.lead,arm=this.arms[hand];
   grip.set(ex,curl(ez)-(end?.004:.008),ez*s).divideScalar(size).applyQuaternion(deck);grip.y+=top;
   const palm=v4.set(end?0:-hx,.25,end?-hz*s:0).normalize().applyQuaternion(deck),fingers=air.set(end?0:-hx*.62,-1,end?-hz*s*.62:0).normalize().applyQuaternion(deck);
   wrist.copy(grip).addScaledVector(fingers,-.092);
   this.clasp.setFromRotationMatrix(m1.makeBasis(v1.copy(palm).multiplyScalar(-arm.side),v2.copy(fingers).multiplyScalar(-1),v3.crossVectors(v1,v2)));
   // Fold until the hand gets there. What is left over, the sleeve makes up.
   const o=hand?10:16,loose=sole.set(n[o+3],n[o+4],n[o+5]).multiplyScalar(arm.la+arm.lb).applyQuaternion(turn).applyQuaternion(whole);
   for(let round=0;round<5;round++){const from=this.at(arm.upper,goal),to=air.copy(from).add(loose).lerp(wrist,firm),miss=from.distanceTo(to)-(arm.la+arm.lb)*.985;if(miss<=.001)break;b.hips.position.add(at.subVectors(to,from).normalize().multiplyScalar(miss));}
  }
  b.neck.quaternion.identity();b.head.quaternion.identity();
  {const yaw=clamp(n[8],n[4]-1.45,n[4]+1.45),q=this.stand(yaw-half,ux*.22,1,uz*.22,q1).multiply(q2.setFromAxisAngle(X,n[9])).premultiply(turn).premultiply(q3.identity().slerp(whole,.35));
   const local=chest.invert().multiply(q);b.neck.quaternion.identity().slerp(local,.42);b.head.quaternion.copy(b.neck.quaternion).invert().multiply(local);}
  for(const f of feet){const o=f.i?34:37;goal.set(n[o],n[o+1]+.04,n[o+2]).applyQuaternion(flat);this.reach(f.leg,f.spot,goal.clone(),f.aimed);b[f.i?'toeL':'toeR'].rotation.x=k.stuck[f.i]<.6?-clamp(n[f.o+4],0,.9)*(1-k.stuck[f.i]):0;}
  // Arms, from the shoulders out. Elbows first, hands follow.
  this.arms.forEach((a,i)=>{
   const o=i?10:16,len=a.la+a.lb,from=this.at(a.upper,new T.Vector3());
   goal.set(n[o+3],n[o+4],n[o+5]).multiplyScalar(len).applyQuaternion(turn).applyQuaternion(whole).add(from);
   const pole=new T.Vector3(n[o],n[o+1],n[o+2]).applyQuaternion(turn).applyQuaternion(whole);
   if(i===hand){
    goal.lerp(wrist,firm);const out=new T.Vector3(hold!.at[0]*.9,.15,(hold!.lead?.5:-.5)*p.lead+hold!.at[2]*.3*p.lead).applyQuaternion(turn);pole.lerp(out,firm);
    const miss=goal.distanceTo(from)/((a.la+a.lb)*.992),long=clamp(miss,1,1.16);a.lower.position.copy(a.a).multiplyScalar(long);a.end.position.copy(a.b).multiplyScalar(long);
    const la=a.la,lb=a.lb;a.la*=long;a.lb*=long;this.reach(a,goal,pole);a.la=la;a.lb=lb;
    this.spin(a.lower,q1).invert().multiply(this.clasp);a.end.quaternion.identity().slerp(q1,firm);
   }else{a.lower.position.copy(a.a);a.end.position.copy(a.b);this.reach(a,goal,pole);a.end.quaternion.setFromEuler(euler.set(-.12,0,-a.side*.10));}
  });
  this.mood=p.proud>.2?'happy':p.locked||p.span?'grit':this.mood==='zap'?'calm':this.mood==='wow'||this.mood==='grit'?'happy':this.mood;
  this.face(t,dt);
 }
 private readonly clasp=new T.Quaternion();
}
