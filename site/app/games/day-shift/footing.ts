// What a pair of boots can bump into out in the city: walls, trunks, poles, benches,
// parked vans, water and the edge of the map. Everything answers with a distance and a
// way out, so you slide around things instead of stopping at them.
import {HALF_W,HALF_H,lakes,lots,places,river,roads,segment} from './cityMap';
import {skateLines,skateSolids} from './rails';
import {ramps} from './ramps';
import type {Near} from './crew/walk';
import {boots} from './travel';
import {parked,poles,sites,stoops} from './infill';
import {banks} from './fishing';

export type Shape={k:0;x:number;z:number;w:number;d:number;c:number;s:number;h:number;/** A launch ramp. Wheels go up it. */ramp?:true}|{k:1;x:number;z:number;r:number;h:number}|{k:2;x:number;z:number;u:number;v:number;l:number;r:number;h:number};
export const block=(x:number,z:number,w:number,d:number,turn=0,h=9):Shape=>({k:0,x,z,w:w/2,d:d/2,c:Math.cos(turn),s:Math.sin(turn),h});
export const post=(x:number,z:number,r:number,h=9):Shape=>({k:1,x,z,r,h});
const beam=(ax:number,az:number,bx:number,bz:number,r:number,h:number):Shape=>{const l=Math.hypot(bx-ax,bz-az)||1;return {k:2,x:ax,z:az,u:(bx-ax)/l,v:(bz-az)/l,l,r,h};};
const CELL=8,grid=new Map<number,Shape[]>(),key=(i:number,j:number)=>(i+64)+(j+64)*256;
const all:Shape[]=[];
function add(a:Shape){
 all.push(a);
 const e=1.8,q=a.k===0?Math.hypot(a.w,a.d):a.k===1?a.r:0,x0=a.k===2?Math.min(a.x,a.x+a.u*a.l)-a.r:a.x-q,x1=a.k===2?Math.max(a.x,a.x+a.u*a.l)+a.r:a.x+q,z0=a.k===2?Math.min(a.z,a.z+a.v*a.l)-a.r:a.z-q,z1=a.k===2?Math.max(a.z,a.z+a.v*a.l)+a.r:a.z+q;
 for(let i=Math.floor((x0-e)/CELL);i<=Math.floor((x1+e)/CELL);i++)for(let j=Math.floor((z0-e)/CELL);j<=Math.floor((z1+e)/CELL);j++){const n=key(i,j),l=grid.get(n);if(l)l.push(a);else grid.set(n,[a]);}
}
let ready=false;
/** The street furniture is laid out on first use, so the title screen never waits for it. */
function survey(){
 ready=true;
 for(const l of lots)add(block(l.x,l.z,l.w,l.d));
 for(const l of sites)add(block(l.x,l.z,l.w,l.d,l.turn));
 for(const l of poles)add(post(l.x,l.z,.17));
 for(const l of stoops)add(post(l.x,l.z,.09));
 // The magnet signs stand to the side of where you throw.
 for(const b of banks())add(post(b.x-1.5*Math.cos(b.face)-.1*Math.sin(b.face),b.z+1.5*Math.sin(b.face)-.1*Math.cos(b.face),.05));
 for(const l of parked)add(block(l.x,l.z,1.9,4.1,l.turn,1.5));
 for(const p of places)add(p.id==='river'?block(p.x,p.z-1.14,12,6.72):block(p.x,p.z,12,9));
 for(const q of skateSolids())add(post(q.x,q.z,q.radius+.02,q.height));
 for(const r of skateLines())if(r.kind!=='curb')add(beam(r.a.x,r.a.z,r.b.x,r.b.z,(r.width??.16)/2+.02,r.height));
 for(const r of ramps){const a=block(r.x,r.z,r.w,r.len,r.angle,r.h);if(a.k===0)a.ramp=true;add(a);}
}
/** Signed distance to one shape, with the way out. */
export function measure(a:Shape,x:number,z:number,o:Near){
 if(a.k===1){const dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz);o.d=d-a.r;if(d>1e-4){o.nx=dx/d;o.nz=dz/d;}else{o.nx=1;o.nz=0;}return o;}
 if(a.k===2){const px=x-a.x,pz=z-a.z,t=Math.max(0,Math.min(a.l,px*a.u+pz*a.v)),dx=px-a.u*t,dz=pz-a.v*t,d=Math.hypot(dx,dz);o.d=d-a.r;if(d>1e-4){o.nx=dx/d;o.nz=dz/d;}else{o.nx=-a.v;o.nz=a.u;}return o;}
 const dx=x-a.x,dz=z-a.z,u=dx*a.c-dz*a.s,v=dx*a.s+dz*a.c,p=Math.abs(u)-a.w,q=Math.abs(v)-a.d;let m:number,n:number;
 if(p>0||q>0){m=Math.max(p,0);n=Math.max(q,0);o.d=Math.hypot(m,n);m/=o.d;n/=o.d;}else{o.d=Math.max(p,q);m=p>q?1:0;n=p>q?0:1;}
 m*=Math.sign(u)||1;n*=Math.sign(v)||1;o.nx=m*a.c+n*a.s;o.nz=-m*a.s+n*a.c;return o;
}
const half=roads.map(r=>r.width/2),tmp:Near={d:9,nx:0,nz:1},BANK=3.55;
const onDeck=(x:number,z:number)=>roads.some((r,i)=>r.points.some((b,n)=>n>0&&segment(x,z,r.points[n-1],b)<half[i]+.15));
/** `over` is how high the boots are, so a jump clears a bench. */
export function footing(x:number,z:number,o:Near,over=0,extra:readonly Shape[]=[],climb=false){
 if(!ready)survey();o.d=9;
 const take=()=>{if(tmp.d<o.d){o.d=tmp.d;o.nx=tmp.nx;o.nz=tmp.nz;}};
 for(const a of grid.get(key(Math.floor(x/CELL),Math.floor(z/CELL)))??[])if(a.h>over&&!(climb&&a.k===0&&a.ramp)){measure(a,x,z,tmp);take();}
 for(const a of extra)if(a.h>over){measure(a,x,z,tmp);take();}
 for(const l of lakes){const u=(x-l.x)/l.rx,v=(z-l.z)/l.rz,k=Math.hypot(u,v);if(k>1.6)continue;const nx=u/l.rx,nz=v/l.rz,m=Math.hypot(nx,nz)||1;tmp.d=(k-1)*k/m;tmp.nx=nx/m;tmp.nz=nz/m;take();}
 for(let i=1;i<river.length;i++){
  const [ax,az]=river[i-1],[bx,bz]=river[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))),qx=x-ax-dx*t,qz=z-az-dz*t,d=Math.hypot(qx,qz);
  if(d>BANK+1.2||onDeck(x,z))continue;tmp.d=d-BANK;tmp.nx=d>1e-4?qx/d:1;tmp.nz=d>1e-4?qz/d:0;take();
 }
 const ex=HALF_W-1-Math.abs(x),ez=HALF_H-2-Math.abs(z);if(ex<o.d){o.d=ex;o.nx=-Math.sign(x);o.nz=0;}if(ez<o.d){o.d=ez;o.nx=0;o.nz=-Math.sign(z);}
 return o;
}
/** Awnings and little roofs over doors. Boots walk right under them. A camera has to stop short. The scene fills this in. */
export const awnings:Shape[]=[];
export function ducking(x:number,z:number,dx:number,dz:number,far:number,from:number,to:number){
 let best=far;
 for(const a of awnings)if(Math.hypot(a.x-x,a.z-z)<far+9)for(let d=.4;d<best;d+=.2){const y=from+(to-from)*d/far;if(y<1.85||y>3.3)continue;measure(a,x+dx*d,z+dz*d,tmp);if(tmp.d<.28){best=Math.max(.7,d-.35);break;}}
 return best;
}
/** How far a lens can back away before a wall, a ramp or a parked van taller than the view gets in front of it. */
export function backup(x:number,z:number,dx:number,dz:number,far:number,from:number,to:number){
 if(!ready)survey();far=ducking(x,z,dx,dz,far,from,to);
 for(let d=.5;d<=far;d+=.17){const px=x+dx*d,pz=z+dz*d,y=from+(to-from)*d/far-.12;
  for(const a of grid.get(key(Math.floor(px/CELL),Math.floor(pz/CELL)))??[])if(a.k===0&&a.h>y){measure(a,px,pz,tmp);if(tmp.d<.3)return Math.max(.7,d-.3);}}
 return far;
}
/** A lamp post or a trunk standing between you and the lens. Answers with the turn, in radians, that gets it out of the way. */
export function peek(x:number,z:number,dx:number,dz:number,far:number){
 if(!ready)survey();let turn=0;
 for(let d=.9;d<far-.3;d+=CELL*.4){const seen=grid.get(key(Math.floor((x+dx*d)/CELL),Math.floor((z+dz*d)/CELL)));if(!seen)continue;
  for(const a of seen){if(a.k!==1||a.h<1.5)continue;const px=a.x-x,pz=a.z-z,along=px*dx+pz*dz;if(along<.7||along>far-.15)continue;
   const off=px*dz-pz*dx,room=a.r+.34;if(Math.abs(off)>=room)continue;const need=(room-Math.abs(off))/along*(off<0?-1:1);if(Math.abs(need)>Math.abs(turn))turn=need;}}
 return turn;
}
/** A trunk or a pole that comes between the lens and you should not be in the picture at all. Answers with
 * how far from the lens the picture can start to leave it out, or 0 to leave everything in. x and z are the lens,
 * dx and dz the way it looks, `far` how far away you are, `most` the deepest it may start, `wide` how much it sees
 * to the side, and `low` turns a distance along the ground into a depth. Nothing solid gets cut open for it. */
export function cutaway(x:number,z:number,dx:number,dz:number,far:number,most:number,wide:number,low:(along:number)=>number,kept:boolean,cars:()=>readonly Shape[]=()=>[]){
 if(!ready)survey();let deep=0;const more=kept?.16:0;
 for(let d=0;d<Math.min(far,most+1);d+=CELL*.4)for(const a of grid.get(key(Math.floor((x+dx*d)/CELL),Math.floor((z+dz*d)/CELL)))??[]){
  if(a.k!==1||a.h<1.5)continue;const px=a.x-x,pz=a.z-z,along=px*dx+pz*dz,off=Math.abs(px*dz-pz*dx);if(along<-a.r-.1||along>far-.6)continue;
  if(off>a.r+.40+more&&(along>1.15+more||off>Math.max(0,along)*wide+a.r+.1))continue;
  const need=low(along+a.r+.05);if(need<=most&&need>deep)deep=need;
 }
 if(!deep)return 0;const extra=cars();
 for(let i=-3;i<=3;i++)for(const q of [.3,.55,.8,1]){
  const w=deep*q,u=x+dx*w+dz*i/3*wide*w,v=z+dz*w-dx*i/3*wide*w;
  for(const a of grid.get(key(Math.floor(u/CELL),Math.floor(v/CELL)))??[])if(a.k!==1&&a.h>(a.k===0?.3:.55)){measure(a,u,v,tmp);if(tmp.d<.12)return 0;}
  for(const a of extra){measure(a,u,v,tmp);if(tmp.d<.12)return 0;}
  for(const a of awnings)if(Math.abs(a.x-u)+Math.abs(a.z-v)<9){measure(a,u,v,tmp);if(tmp.d<.12)return 0;}
 }
 return deep;
}
const probe:Near={d:9,nx:0,nz:1};
boots.room=(x,z)=>footing(x,z,probe).d;
// The same answer for the whole map at once, asked of each thing instead of each square.
boots.tight=(r,at,size)=>{
 if(!ready)survey();const out=new Uint8Array(size);
 const look=(x0:number,x1:number,z0:number,z1:number,close:(x:number,z:number)=>boolean)=>{
  for(let z=Math.max(-HALF_H,Math.ceil(z0-r));z<=Math.min(HALF_H,z1+r);z++)for(let x=Math.max(-HALF_W,Math.ceil(x0-r));x<=Math.min(HALF_W,x1+r);x++){const i=at(x,z);if(!out[i]&&close(x,z))out[i]=1;}
 };
 for(const a of all){
  const q=a.k===0?Math.hypot(a.w,a.d):a.k===1?a.r:0,bx=a.k===2?a.x+a.u*a.l:a.x,bz=a.k===2?a.z+a.v*a.l:a.z,e=a.k===2?a.r:q;
  look(Math.min(a.x,bx)-e,Math.max(a.x,bx)+e,Math.min(a.z,bz)-e,Math.max(a.z,bz)+e,(x,z)=>measure(a,x,z,tmp).d<r);
 }
 for(const l of lakes)look(l.x-l.rx*1.6,l.x+l.rx*1.6,l.z-l.rz*1.6,l.z+l.rz*1.6,(x,z)=>{const u=(x-l.x)/l.rx,v=(z-l.z)/l.rz,k=Math.hypot(u,v);return k<=1.6&&(k-1)*k/(Math.hypot(u/l.rx,v/l.rz)||1)<r;});
 for(let i=1;i<river.length;i++){const a=river[i-1],b=river[i];look(Math.min(a[0],b[0])-BANK,Math.max(a[0],b[0])+BANK,Math.min(a[1],b[1])-BANK,Math.max(a[1],b[1])+BANK,(x,z)=>segment(x,z,a,b)-BANK<r&&!onDeck(x,z));}
 look(-HALF_W,HALF_W,-HALF_H,HALF_H,(x,z)=>HALF_W-1-Math.abs(x)<r||HALF_H-2-Math.abs(z)<r);
 return out;
};
