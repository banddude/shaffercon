// Palms, shade trees and jacarandas. Drawn in bulk: full crowns close by, simple ones down the street.
import * as T from 'three';
import {leafMaterial} from './look';
import {dice} from './mason';

export type Tree={x:number;z:number;h:number;kind:'palm'|'tree';seed:number};
type Buf={p:number[];n:number[];u:number[];s:number[];t:number[];i:number[]};
const fresh=():Buf=>({p:[],n:[],u:[],s:[],t:[],i:[]});
function geometry(b:Buf){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));
 g.setAttribute('sway',new T.Float32BufferAttribute(b.s,1));g.setAttribute('tint',new T.Float32BufferAttribute(b.t,3));g.setIndex(b.i);return g;
}
const lin=(h:number)=>{const c=new T.Color(h);return [c.r,c.g,c.b];};
/** One arching frond, folded along its rib. */
function frond(b:Buf,turn:number,lift:number,long:number,droop:number,wide:number,col:number[],seg:number){
 const c=Math.cos(turn),s=Math.sin(turn),at=b.p.length/3,up=new T.Vector3(),q=(t:number):[number,number]=>[Math.cos(lift)*long*t*(1-.12*t*t),Math.sin(lift)*long*t-droop*t*t*long];
 for(let i=0;i<=seg;i++){
  const t=i/seg,[r,y]=q(t),[r2,y2]=q(t+.04),l=Math.hypot(r2-r,y2-y)||1,nx=-(y2-y)/l,ny=(r2-r)/l,w=wide*Math.sin(Math.PI*Math.min(1,.10+.90*Math.pow(t,.72)))*(t<.08?.35:1)+.02;
  for(const e of [-1,0,1]){const fall=e?w*.42:0;b.p.push(c*(r+nx*0)-s*e*w,y-fall,s*r+c*e*w);up.set(c*nx-s*e*.55,ny+.25,s*nx+c*e*.55).normalize();b.n.push(up.x,up.y,up.z);b.u.push((e+1)/2,t);b.s.push(.25+t*1.1);b.t.push(...col);}
  if(i<seg)for(const e of [0,1]){const a=at+i*3+e,d=a+3;b.i.push(a,a+1,d,a+1,d+1,d);}
 }
}
function palmCrown(near:boolean){
 const b=fresh(),r=dice(41),green=lin(0x5d8a34),young=lin(0x86a83e),dry=lin(0xa88a4e),n=near?19:9,seg=near?5:2;
 for(let i=0;i<n;i++){const k=i/n,a=i*2.399963+r()*.3,lift=1.18-k*1.65;frond(b,a,lift,2.0+.5*Math.sin(k*Math.PI)+r()*.25,.30+.42*k,near?.40:.56,k<.25?young:k>.86?dry:green,seg);}
 if(near)for(let i=0;i<9;i++)frond(b,i*.7+.2,-1.05-r()*.25,1.15+r()*.4,.02,.26,dry,2);
 return geometry(b);
}
function trunk(sides:number){
 const b=fresh(),c=lin(0x8d7c6a);for(let j=0;j<=1;j++)for(let i=0;i<=sides;i++){const a=i/sides*Math.PI*2,r=j?.085:.165;b.p.push(Math.cos(a)*r,j,Math.sin(a)*r);b.n.push(Math.cos(a),0,Math.sin(a));b.u.push(i/sides,2+j);b.s.push(j*.12);b.t.push(...c);}
 for(let i=0;i<sides;i++){const a=i,d=i+sides+1;b.i.push(a,d,a+1,a+1,d,d+1);}return geometry(b);
}
function lump(b:Buf,x:number,y:number,z:number,rx:number,ry:number,n:number,m:number,seed:number){
 const at=b.p.length/3,r=dice(seed),wob=Array.from({length:(n+1)*(m+1)},()=>.90+.22*r());
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const q=j/m*Math.PI,a=i/n*Math.PI*2,k=j===0||j===m?1:wob[j*(n+1)+i%n],c=Math.cos(a)*Math.sin(q),s=Math.sin(a)*Math.sin(q),u=Math.cos(q);b.p.push(x+c*rx*k,y+u*ry*k,z+s*rx*k);const l=Math.hypot(c/rx,u/ry,s/rx);b.n.push(c/rx/l,u/ry/l,s/rx/l);b.u.push(i/n,0);b.s.push(.10+.10*(y+u*ry));b.t.push(1,1,1);}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=at+j*(n+1)+i,d=a+n+1;if(j)b.i.push(a,a+1,d);if(j<m-1)b.i.push(a+1,d+1,d);}
}
function canopy(near:boolean){
 const b=fresh();if(near){lump(b,0,.02,0,.62,.46,12,8,3);lump(b,.42,-.10,.16,.44,.34,10,7,5);lump(b,-.36,-.06,.30,.46,.36,10,7,7);lump(b,-.10,-.10,-.44,.46,.34,10,7,9);lump(b,.14,.26,-.04,.40,.30,10,7,11);}
 else{lump(b,0,0,0,.80,.50,7,5,3);lump(b,.1,.22,0,.44,.32,6,4,5);}return geometry(b);
}
export class Plants{
 readonly group=new T.Group();private sets:{near:T.InstancedMesh;far:T.InstancedMesh;list:{m:T.Matrix4;c:T.Color;x:number;z:number}[];reach:number}[]=[];private lx=1e9;private lz=1e9;
 constructor(trees:readonly Tree[],private range=62){
  const palm=leafMaterial('palm'),crown=leafMaterial('crown'),palms=trees.filter(t=>t.kind==='palm'),rest=trees.filter(t=>t.kind==='tree'),o=new T.Object3D(),jac=[0x9a7fd6,0x8c70cc],leafy=[0x4f7d33,0x5f8a38,0x6d8f4a,0x3f6e3a,0x7a9a48,0x86985e];
  const pose=(t:Tree,f:(r:()=>number)=>void)=>{const r=dice(t.seed+3);o.rotation.set(0,r()*6.28,0);o.scale.set(1,1,1);o.position.set(t.x,0,t.z);f(r);o.updateMatrix();return o.matrix.clone();};
  const lean=(t:Tree)=>{const r=dice(t.seed+9);return [(r()-.5)*.10,(r()-.5)*.10];};
  this.add(trunk(8),trunk(4),palm,palms.map(t=>({x:t.x,z:t.z,c:new T.Color(1,1,1),m:pose(t,()=>{const [a,b]=lean(t);o.rotation.set(a,o.rotation.y,b,'YXZ');o.scale.set(1+(t.h-6)*.06,t.h,1+(t.h-6)*.06);})})),999,1);
  this.add(palmCrown(true),palmCrown(false),palm,palms.map(t=>({x:t.x,z:t.z,c:new T.Color().setScalar(.82+dice(t.seed)()*.36),m:pose(t,r=>{const [a,b]=lean(t),y=o.rotation.y,e=new T.Euler(a,y,b,'YXZ'),top=new T.Vector3(0,t.h,0).applyEuler(e);o.position.set(t.x+top.x,top.y,t.z+top.z);o.rotation.set(a*2,y,b*2,'YXZ');o.scale.setScalar(.86+r()*.32+(t.h-6)*.03);})})),range,2);
  this.add(canopy(true),canopy(false),crown,rest.map(t=>{const r=dice(t.seed+1),q=r();return {x:t.x,z:t.z,c:new T.Color(q<.3?jac[Math.floor(r()*2)]:leafy[Math.floor(r()*leafy.length)]).multiplyScalar(q<.3?1.15:1),m:pose(t,k=>{o.position.y=t.h*.74;const s=t.h*(.50+k()*.12);o.scale.set(s,s*(.86+k()*.25),s);})};}),range,1);
 }
 private add(near:T.BufferGeometry,far:T.BufferGeometry,mat:T.Material,list:{m:T.Matrix4;c:T.Color;x:number;z:number}[],reach:number,layer:number){
  const make=(g:T.BufferGeometry)=>{const m=new T.InstancedMesh(g,mat,Math.max(1,list.length));m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.setColorAt(0,new T.Color(1,1,1));this.group.add(m);return m;};
  const s={near:make(near),far:make(far),list,reach};s.near.layers.enable(layer);this.sets.push(s);this.all();
 }
 /** Everything at full detail, for the one picture the sun takes. */
 all(){for(const s of this.sets){s.list.forEach((t,i)=>{s.near.setMatrixAt(i,t.m);s.near.setColorAt(i,t.c);});s.near.count=s.list.length;s.far.count=0;s.near.instanceMatrix.needsUpdate=true;s.near.instanceColor!.needsUpdate=true;}this.lx=1e9;}
 look(x:number,z:number){
  if(Math.hypot(x-this.lx,z-this.lz)<7)return;this.lx=x;this.lz=z;
  for(const s of this.sets){let a=0,b=0;for(const t of s.list){const close=Math.hypot(t.x-x,t.z-z)<Math.min(s.reach,this.range);const m=close?s.near:s.far,i=close?a++:b++;m.setMatrixAt(i,t.m);m.setColorAt(i,t.c);}
   for(const [m,n] of [[s.near,a],[s.far,b]] as const){m.count=n;m.instanceMatrix.needsUpdate=true;m.instanceColor!.needsUpdate=true;}}
 }
}

/** Tufts of grass around your boots. They follow you from lawn to lawn. */
export class Turf{
 readonly mesh:T.InstancedMesh;private x=1e9;private z=1e9;
 constructor(private lawn:(x:number,z:number)=>boolean,private n=1500,private far=15){
  const b=fresh(),r=dice(7);for(let k=0;k<5;k++){const a=k*1.35,x=(r()-.5)*.26,z=(r()-.5)*.26,h=.10+r()*.11,w=.016,c=Math.cos(a),s=Math.sin(a),at=b.p.length/3;b.p.push(x-c*w,0,z-s*w,x+c*w,0,z+s*w,x+c*h*.35,h,z+s*h*.35);for(let i=0;i<3;i++){b.n.push(0,1,0);b.u.push(0,0);b.s.push(i===2?.9:0);b.t.push(1,1,1);}b.i.push(at,at+1,at+2);}
  this.mesh=new T.InstancedMesh(geometry(b),leafMaterial('blade'),n);this.mesh.frustumCulled=false;this.mesh.setColorAt(0,new T.Color());this.mesh.count=0;
 }
 look(x:number,z:number){
  if(Math.hypot(x-this.x,z-this.z)<2.2)return;this.x=x;this.z=z;const m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),c=new T.Color(),s=new T.Vector3(),p=new T.Vector3();let k=0;const g=.62,R=this.far;
  for(let i=Math.floor((x-R)/g);i<=(x+R)/g&&k<this.n;i++)for(let j=Math.floor((z-R)/g);j<=(z+R)/g&&k<this.n;j++){
   const r=dice(Math.imul(i,73856093)^Math.imul(j,19349663)),u=i*g+r()*g,v=j*g+r()*g,d=Math.hypot(u-x,v-z);if(d>R||r()<d/R*.55||!this.lawn(u,v))continue;
   const e=(1-Math.max(0,d-R*.7)/(R*.3))*(.7+r()*.8);m.compose(p.set(u,-.01,v),q.setFromAxisAngle(up,r()*6.3),s.set(1.1,e,1.1));this.mesh.setMatrixAt(k,m);const w=r();this.mesh.setColorAt(k++,w<.035?c.setHex([0xffffff,0xf5c93a,0xb98be0][Math.floor(w*85)]):c.setRGB(.15+r()*.14,.23+r()*.12,.06+r()*.04));
  }
  this.mesh.count=k;this.mesh.instanceMatrix.needsUpdate=true;this.mesh.instanceColor!.needsUpdate=true;
 }
}
