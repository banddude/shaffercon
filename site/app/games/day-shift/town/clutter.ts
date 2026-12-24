// Cones, cans, boxes, balls and lawn flamingos. Bump one and it tips. Run into it and it flies.
// They are back on their feet the next time you come around the block.
import * as T from 'three';
import {HALF_H,HALF_W,parks,places} from '../cityMap';
import {footing} from '../footing';
import {town} from '../infill';
import {at,onWater,streetDistance,streetLines} from '../streetLayout';
import {clear} from '../travel';
import type {Near} from '../crew/walk';
import {townSkin} from './look';
import {dice,M,Mason} from './mason';
import {festive} from '../strings';

export type Junk='cone'|'can'|'box'|'ball'|'flamingo'|'gnome'|'snowman';
export type Knock={kind:Junk;force:number;first:boolean;/** A ball that went a long way. */far?:boolean};
type Make={h:number;r:number;m:number;bounce:number;build:(b:Mason)=>void};
const kinds:Record<Junk,Make>={
 cone:{h:.62,r:.17,m:.6,bounce:.38,build:b=>{b.box(0,-.31,0,.40,.04,.40,0x23262b,{skip:''});b.drum(0,-.27,0,.155,.03,.58,10,0xf0682a);b.drum(0,-.10,0,.122,.088,.13,10,0xf4f1e8,{cap:false});b.drum(0,.10,0,.079,.055,.09,10,0xf4f1e8,{cap:false});}},
 can:{h:.86,r:.27,m:1.3,bounce:.30,build:b=>{b.drum(0,-.43,0,.23,.28,.74,12,0x4f6a5c,{kind:M.metal,cap:0x24282a});for(let i=0;i<3;i++)b.drum(0,-.30+i*.24,0,.255+i*.012,.258+i*.012,.03,12,0x3f564a,{kind:M.metal,cap:false});b.drum(0,.31,0,.30,.29,.05,12,0x7d8a86,{kind:M.metal});b.blob(0,.37,0,.27,.07,.27,0x7d8a86,{kind:M.metal,n:12});b.box(0,.42,0,.16,.03,.04,0x2b2f34);}},
 box:{h:.46,r:.25,m:.5,bounce:.2,build:b=>{b.box(0,-.23,0,.50,.46,.42,0xb98a56,{skip:''});b.box(0,.2305,0,.09,.004,.42,0xd9c39a);b.box(0,-.05,.2105,.20,.14,.004,0xf1ead9,{skip:'k'});}},
 ball:{h:.36,r:.18,m:.35,bounce:.72,build:b=>{b.blob(0,0,0,.18,.18,.18,0xf3f1ea,{n:14});for(let i=0;i<6;i++){const a=i*1.05,y=i%2?.09:-.09,q=Math.sqrt(.0324-y*y);b.blob(Math.cos(a)*q*.93,y*.93,Math.sin(a)*q*.93,.055,.055,.055,i%2?0xc94034:0x2b7fbd,{n:7});}}},
 flamingo:{h:.92,r:.16,m:.3,bounce:.35,build:b=>{for(const s of [-1,1])b.rod([s*.05,-.46,0],[s*.04,.02,0],.012,0x3a3d41,{n:4});b.blob(0,.12,-.02,.13,.13,.23,0xf0608f,{n:10});b.blob(0,.15,-.24,.05,.06,.10,0xe0447a,{n:7});b.rod([0,.18,.16],[0,.36,.24],.032,0xf0608f);b.rod([0,.36,.24],[0,.44,.17],.03,0xf0608f);b.blob(0,.45,.18,.055,.055,.07,0xf0608f,{n:8});b.rod([0,.44,.24],[0,.38,.29],.018,0x23262b);}},
 gnome:{h:.52,r:.15,m:.7,bounce:.25,build:b=>{b.drum(0,-.26,0,.15,.12,.22,9,0x2f5f8f);b.blob(0,-.02,0,.105,.10,.10,0xe8b48a,{n:9});b.blob(0,-.09,.05,.10,.12,.08,0xf4f1e8,{n:8});b.drum(0,.02,0,.13,.0,.26,9,0xc0352b);b.blob(0,-.01,.10,.025,.025,.025,0xe09070,{n:5});}},
 // Inflatable. It is Los Angeles, so there is no other kind.
 snowman:{h:1.30,r:.33,m:.32,bounce:.66,build:b=>{const w=0xf7f9fb,k=0x23262b;b.blob(0,-.34,0,.36,.33,.35,w,{n:14});b.blob(0,.08,0,.26,.24,.25,w,{n:13});b.blob(0,.40,0,.195,.185,.19,w,{n:12});b.drum(0,.255,0,.205,.195,.075,14,0xc9342a);b.box(.13,.02,.20,.09,.26,.045,0xc9342a);b.drum(0,.535,0,.215,.215,.025,14,k);b.drum(0,.555,0,.145,.135,.19,14,k);b.drum(0,.565,0,.149,.147,.04,14,0x2b7fbd,{cap:false});
  b.rod([0,.40,.17],[0,.385,.34],.030,0xf0682a,{n:7});b.rod([0,.385,.34],[0,.382,.37],.012,0xf0682a,{n:5});for(const s of [-1,1]){b.blob(s*.07,.455,.165,.024,.028,.018,k,{n:6});b.rod([s*.22,.14,.02],[s*.50,.30,.06],.018,0x6b4a2c,{n:5});b.rod([s*.40,.245,.04],[s*.46,.35,.02],.012,0x6b4a2c,{n:4});}for(let i=0;i<4;i++)b.blob(-.075+i*.05,.33-.018*(i===1||i===2?1:0),.180,.014,.014,.012,k,{n:5});for(let i=0;i<3;i++)b.blob(0,.17-i*.10,.245-.004*i,.022,.022,.016,k,{n:6});}},
};
type Thing={k:Junk;x0:number;z0:number;yaw:number;x:number;y:number;z:number;vx:number;vy:number;vz:number;q:T.Quaternion;w:T.Vector3;live:boolean;still:number;hit:boolean;gone?:boolean;slot:number};
export type Mover={x:number;z:number;vx:number;vz:number;air:number;r:number;/** The van is a box. */box?:{angle:number;w:number;d:number}};
const names=Object.keys(kinds) as Junk[],o:Near={d:9,nx:0,nz:1},up=new T.Vector3(),want=new T.Vector3(),turn=new T.Quaternion(),spin=new T.Quaternion(),m4=new T.Matrix4(),one=new T.Vector3(1,1,1),pos=new T.Vector3(),axis=new T.Vector3();

export class Clutter{
 readonly group=new T.Group();private all:Thing[]=[];private meshes={} as Record<Junk,T.InstancedMesh>;private shown={} as Record<Junk,Thing[]>;private lx=1e9;private lz=1e9;readonly knocks:Knock[]=[];
 constructor(private floor:(x:number,z:number)=>number){
  const put=(k:Junk,x:number,z:number,yaw=0)=>{if(Math.abs(x)>HALF_W-3||Math.abs(z)>HALF_H-4||onWater(x,z,.6)||!clear(x,z,.3)||footing(x,z,o).d<.32||this.all.some(a=>Math.abs(a.x0-x)<.42&&Math.abs(a.z0-z)<.42))return;this.all.push({k,x0:x,z0:z,yaw,x,y:0,z,vx:0,vy:0,vz:0,q:new T.Quaternion(),w:new T.Vector3(),live:false,still:0,hit:false,slot:-1});};
  const snow=festive();for(const l of town){
   const r=dice(l.seed*13+Math.round(l.x)),c=Math.cos(l.turn),s=Math.sin(l.turn),w=l.w/2,d=l.d/2,here=(k:Junk,u:number,v:number,yaw=l.turn)=>put(k,l.x+u*c+v*s,l.z-u*s+v*c,yaw);
   if(l.kind==='house'){const q=r(),e=r()<.5?-1:1;if(q<.30){here('flamingo',e*(w-.9),d+1.35,l.turn+.5);here('flamingo',e*(w-1.6),d+1.75,l.turn-.6);if(q<.12)here('flamingo',e*(w-1.0),d+2.1,l.turn+2);}else if(q<.52)here('gnome',e*1.35,d+1.1);if(snow&&(q>.62||q<.10))here('snowman',-e*(w-1.5),d+1.45,l.turn+(q-.7)*.8);if(r()<.28)here('ball',-e*(w-1.2),d+1.6);if(r()<.5){here('can',-e*(w-.4),d+2.2);if(r()<.5)here('can',-e*(w-1.1),d+2.25);}}
   else if(l.kind==='shop'){const e=r()<.5?-1:1;if(r()<.55){here('box',e*(w-.4),d+.85);here('box',e*(w-1.0),d+.95,l.turn+.3);if(r()<.5)here('box',e*(w-.55),d+1.4,l.turn-.4);}if(r()<.4)here('can',-e*(w-.3),d+1.05);if(r()<.25)for(let i=0;i<3;i++)here('cone',-e*(w-1.4-i*.9),d+1.3);}
   else{const e=r()<.5?-1:1;if(r()<.6){here('can',e*(w-.5),d+.8);here('can',e*(w-1.2),d+.8);}if(r()<.3)here('ball',0,d+1.2);if(r()<.35)here('box',-e*(w-.6),d+.7,l.turn+.5);}
  }
  for(const p of parks){const r=dice(Math.round(p.x*3+p.z));for(let i=0;i<4;i++){const a=r()*6.28,k=.25+r()*.45;put('ball',p.x+Math.cos(a)*p.rx*k,p.z+Math.sin(a)*p.rz*k);}}
  // Road work. Somebody left at three o'clock.
  const r=dice(5150);for(const l of streetLines){if(l.len<26||r()<.42)continue;const side=r()<.5?-1:1,u0=8+r()*(l.len-22);for(let i=0;i<7;i++){const [x,,z]=at(l,u0+i*1.7,side*(l.half-.75),0);if(streetDistance(x,z,l.road)>1.2&&!places.some(q=>Math.hypot(q.x-x,q.z-z)<9))put('cone',x,z);}}
  this.group.userData.all=this.all;
  for(const k of names){const b=new Mason();kinds[k].build(b);const g=b.mesh(townSkin(),k).geometry,m=new T.InstancedMesh(g,townSkin(),48);m.frustumCulled=false;m.castShadow=true;m.count=0;m.name='loose '+k;this.meshes[k]=m;this.shown[k]=[];this.group.add(m);}
 }
 private stand(t:Thing){t.x=t.x0;t.z=t.z0;t.y=kinds[t.k].h/2;t.vx=t.vy=t.vz=0;t.w.set(0,0,0);t.q.setFromAxisAngle(up.set(0,1,0),t.yaw);t.live=false;t.still=0;t.gone=false;}
 private place(t:Thing){pos.set(t.x,t.y+this.floor(t.x,t.z),t.z);const m=this.meshes[t.k];m.setMatrixAt(t.slot,m4.compose(pos,t.q,one));m.instanceMatrix.needsUpdate=true;}
 private look(x:number,z:number){
  if(Math.hypot(x-this.lx,z-this.lz)<6)return;this.lx=x;this.lz=z;
  for(const k of names){const list=this.shown[k];list.length=0;for(const t of this.all)if(t.k===k){const d=Math.hypot(t.x-x,t.z-z);if(t.slot<0||d>58)this.stand(t);t.slot=-1;if(Math.hypot(t.x-x,t.z-z)<46&&list.length<48){t.slot=list.length;list.push(t);}}this.meshes[k].count=list.length;for(const t of list)this.place(t);}
 }
 step(dt:number,p:Mover){
  this.look(p.x,p.z);this.knocks.length=0;dt=Math.min(dt,.05);const pace=Math.hypot(p.vx,p.vz),bc=p.box?Math.cos(p.box.angle):1,bs=p.box?Math.sin(p.box.angle):0;
  for(const k of names)for(const t of this.shown[k]){
   const {h,r,m,bounce}=kinds[k],dx=t.x-p.x,dz=t.z-p.z;
   if(Math.abs(dx)<4&&Math.abs(dz)<4&&p.air<t.y+h*.4){
    let nx=0,nz=0,deep=0;
    if(p.box){const u=dx*bc-dz*bs,v=dx*bs+dz*bc,a=p.box.w/2+r-Math.abs(u),b=p.box.d/2+r-Math.abs(v);if(a>0&&b>0){const su=Math.sign(u)||1,sv=Math.sign(v)||1;if(a<b){nx=su*bc;nz=-su*bs;deep=a;}else{nx=sv*bs;nz=sv*bc;deep=b;}}}
    else{const d=Math.hypot(dx,dz)||1,e=p.r+r-d;if(e>0){nx=dx/d;nz=dz/d;deep=e;}}
    if(deep>0){
     const into=Math.max(0,(p.vx-t.vx)*nx+(p.vz-t.vz)*nz);t.x+=nx*deep;t.z+=nz*deep;
     if(into>.25||pace<.3){
      const kick=into*(1.15+.35/(.5+m)),lift=Math.min(5.2,into*(p.box?.42:.30)/(.6+m*.5));t.vx+=nx*kick+p.vx*.18;t.vz+=nz*kick+p.vz*.18;t.vy=Math.max(t.vy,lift*(k==='ball'?.8:1));
      t.w.set(nz*into*2.4/(.4+h),(Math.random()-.5)*into*1.6,-nx*into*2.4/(.4+h));if(!t.live||into>2.2)this.knocks.push({kind:k,force:Math.min(1,into/9),first:!t.hit&&into>1.4});if(into>1.4)t.hit=true;t.live=true;t.still=0;
     }
    }
   }
   if(!t.live)continue;
   t.vy-=15*dt;t.x+=t.vx*dt;t.z+=t.vz*dt;t.y+=t.vy*dt;
   // Which way up is it? A tipped cone rests on its side, a barely bumped one rocks back.
   up.set(0,1,0).applyQuaternion(t.q);const lie=k==='ball'?1:Math.abs(up.y),rest=k==='ball'?r:h/2*lie+r*Math.sqrt(1-lie*lie);
   if(t.y<rest){const hit=-t.vy;t.y=rest;if(hit>.9){t.vy=hit*bounce;t.w.multiplyScalar(.72);if(hit>2.4)this.knocks.push({kind:k,force:Math.min(.6,hit/16),first:false});}else t.vy=0;const drag=k==='ball'?.55:3.6;t.vx*=Math.exp(-drag*dt);t.vz*=Math.exp(-drag*dt);if(k==='ball')t.w.set(t.vz/r,0,-t.vx/r);else t.w.multiplyScalar(Math.exp(-3.2*dt));}
   const wall=footing(t.x,t.z,o,Math.max(0,t.y-r));if(wall.d<r){t.x+=wall.nx*(r-wall.d);t.z+=wall.nz*(r-wall.d);const v=t.vx*wall.nx+t.vz*wall.nz;if(v<0){t.vx-=wall.nx*v*(1+bounce);t.vz-=wall.nz*v*(1+bounce);}}
   const w=t.w.length();if(w>.001){spin.setFromAxisAngle(axis.copy(t.w).multiplyScalar(1/w),w*dt);t.q.premultiply(spin);}
   const slow=Math.hypot(t.vx,t.vz)<.35&&Math.abs(t.vy)<.3&&t.y<rest+.02;
   if(slow&&k!=='ball'){up.set(0,1,0).applyQuaternion(t.q);if(up.y>.72)want.set(0,1,0);else want.set(up.x,0,up.z).normalize();turn.setFromUnitVectors(up,want);spin.identity().slerp(turn,1-Math.exp(-9*dt));t.q.premultiply(spin);t.w.multiplyScalar(Math.exp(-10*dt));}
   if(k==='ball'&&!t.gone&&Math.hypot(t.x-t.x0,t.z-t.z0)>13){t.gone=true;this.knocks.push({kind:k,force:.05,first:false,far:true});}
   t.still=slow?t.still+dt:0;if(t.still>.9)t.live=false;this.place(t);
  }
 }
}
