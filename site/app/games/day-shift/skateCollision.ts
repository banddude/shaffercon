import {skateLines,skateSolids,type Rail} from './rails';
import {clamp,clear,type Point} from './travel';

type Edge={rail:Rail;dx:number;dz:number;length:number};
type Solid=ReturnType<typeof skateSolids>[number];
type Cell={edges:Edge[];posts:Solid[]};
const grid=new Map<number,Cell>();
const cell=(x:number,z:number)=>Math.floor(x/10)+Math.floor(z/10)*2048;
const near=(p:Point)=>grid.get(cell(p.x,p.z));
function insert(a:Point,b:Point,margin:number,edge?:Edge,post?:Solid){
 for(let x=Math.floor((Math.min(a.x,b.x)-margin)/10);x<=Math.floor((Math.max(a.x,b.x)+margin)/10);x++){
  for(let z=Math.floor((Math.min(a.z,b.z)-margin)/10);z<=Math.floor((Math.max(a.z,b.z)+margin)/10);z++){
   const key=x+2048*z;
   let bucket=grid.get(key);
   if(!bucket){bucket={edges:[],posts:[]};grid.set(key,bucket);}
   if(edge)bucket.edges.push(edge);
   if(post)bucket.posts.push(post);
  }
 }
}
for(const rail of skateLines()){
 const {a,b}=rail,len=Math.hypot(b.x-a.x,b.z-a.z);
 if(len>.01)insert(a,b,15,{rail,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,length:len});
}
for(const post of skateSolids())insert(post,post,post.radius+1,undefined,post);

/** reach widens the net for a rider in the air. Rolling riders use 1. */
export function approach(player:Point,angle:number,only?:string,reach=1){
 let best=null as null|{rail:Rail;dir:number;along:number;length:number;ux:number;uz:number;gap:number;offset:number};
 const area=near(player);
 if(!area)return null;
 const sx=Math.sin(angle),sz=Math.cos(angle);
 let rank=Infinity;
 for(const {rail,length,dx,dz} of area.edges){
  if(only&&rail.id!==only)continue;
  const alignment=dx*sx+dz*sz;
  const marked=rail.kind==='bar'||rail.kind==='ledge';
  const curb=rail.kind==='curb',wide=curb?1:reach;
  if(Math.abs(alignment)<(wide>1?.68:marked?.78:.86))continue;
  const dir=alignment>0?1:-1,ux=dir*dx,uz=dir*dz,origin=dir>0?rail.a:rail.b;
  const x=player.x-origin.x,z=player.z-origin.z;
  const along=x*ux+z*uz,offset=x*uz-z*ux,gap=Math.abs(offset);
  if(along < -14||along>=length||gap>(marked?.87:.42+(rail.width??.16)*.5)*wide)continue;
  // A curb should not steal a jump that is lined up with something better.
  const low=reach>1&&curb?1.2:0;
  const score=gap+Math.max(0,-along)*.16+(1-Math.abs(alignment))*2+low;
  if(score<rank){best={rail,length,dir,ux,uz,along,gap,offset};rank=score;}
 }
 return best;
}

const names:Record<string,string>={palm:'palm',tree:'tree',hydrant:'hydrant',lamp:'lamp post',
 sign:'sign',signal:'signal',bar:'rail',ledge:'ledge',bench:'bench',bridge:'bridge rail',planter:'planter'};

/** True once a rider has cleared the edge they just left. */
export function apart(p:Point,id:string){
 const e=near(p)?.edges.find(x=>x.rail.id===id);if(!e)return true;
 const x=p.x-e.rail.a.x,z=p.z-e.rail.a.z,u=clamp(x*e.dx+z*e.dz,0,e.length);
 return Math.hypot(x-u*e.dx,z-u*e.dz)>1.05;
}
/** Anything with an engine. The company van unless it says otherwise. */
export type Rig=Point&{angle:number;kind?:string;w?:number;d?:number;h?:number};
/** How high this part of it is. A hood is a lot lower than a roof, and that is the way over. */
const roof=(r:Rig,along:number)=>{const h=r.h??1.75,d=r.d??2.12;return r.kind==='car'||r.kind==='taxi'?along>d*.34?h*.70:along<-d*.66?h*.76:h:h;};
const fleet=(r?:Rig|readonly Rig[]):readonly Rig[]=>!r?[]:Array.isArray(r)?r:[r as Rig];
/** Everything this step of a jump passed over. Vans count, if you get that high. */
export function hopped(from:Point,to:Point,height:number,rigs?:Rig|readonly Rig[]){
 const out:string[]=[],area=near(to);
 for(const r of fleet(rigs)){
  const s=Math.sin(r.angle),c=Math.cos(r.angle),dx=to.x-r.x,dz=to.z-r.z,along=dx*s+dz*c;
  if(Math.abs(dx*c-dz*s)<(r.w??1.14)*.6&&Math.abs(along)<(r.d??2.12)*.94&&height>roof(r,along))out.push(r.kind??'van');
 }
 for(const p of area?.posts??[])if(p.kind==='hydrant'&&height>p.height&&Math.hypot(to.x-p.x,to.z-p.z)<.62)out.push('hydrant');
 for(const e of area?.edges??[]){
  const r=e.rail;if(!['bench','planter','bar','ledge'].includes(r.kind)||height<r.height)continue;
  const side=(p:Point)=>(p.x-r.a.x)*e.dz-(p.z-r.a.z)*e.dx,u=(to.x-r.a.x)*e.dx+(to.z-r.a.z)*e.dz;
  if(u>-.2&&u<e.length+.2&&side(from)*side(to)<=0&&side(from)!==side(to))out.push(r.kind==='bar'?'rail':r.kind);
 }
 return out;
}
// Sweep the board along the actual movement, including a low-frame-rate jump.
// The wheels and rider have different radii. Slide tangentially at a glancing
// contact and report the largest normal impact to the combo controller.
/** The shortest way out of anything solid you are standing in, or nothing. */
export function crowded(p:Point,except:string):Point|null{
 const area=near(p);if(!area)return null;let best:Point|null=null,deep=.02;
 const check=(px:number,pz:number,room:number)=>{const x=p.x-px,z=p.z-pz,d=Math.hypot(x,z),in_=room-d;if(in_>deep){deep=in_;best=d>1e-4?{x:x/d*in_,z:z/d*in_}:{x:in_,z:0};}};
 for(const q of area.posts)if(Math.abs(p.x-q.x)<1.1&&Math.abs(p.z-q.z)<1.1)check(q.x,q.z,q.radius+.30);
 for(const e of area.edges){
  const r=e.rail;if(r.kind==='curb'||r.id===except)continue;const x=p.x-r.a.x,z=p.z-r.a.z,u=x*e.dx+z*e.dz;if(u<-.6||u>e.length+.6)continue;
  const k=clamp(u,0,e.length);check(r.a.x+e.dx*k,r.a.z+e.dz*k,(r.width??.16)*.5+.27);
 }
 return best;
}
export function sweepBoard(from:Point,to:Point,angle:number,heightAt:(t:number)=>number,
  landing:string,departing:string,rigs?:Rig|readonly Rig[]){
 const area=near(from),around=fleet(rigs).filter(r=>Math.hypot(r.x-to.x,r.z-to.z)<9);
 if(!area&&!around.length)return null;
 const dx=to.x-from.x,dz=to.z-from.z,dist=Math.hypot(dx,dz);
 if(dist<1e-6)return null;
 const steps=Math.ceil(dist/.12),vx=dx/steps,vz=dz/steps;
 const ax=Math.sin(angle),az=Math.cos(angle);
 let x=from.x,z=from.z,impact=0,hit='';
 function resolve(px:number,pz:number,radius:number,kind:string,t:number){
   const nx=x+ax*t-px,nz=z+az*t-pz,d2=nx*nx+nz*nz;
   if(d2>=radius*radius)return;
   const d=Math.sqrt(d2),ux=d>1e-7?nx/d:-dx/dist,uz=d>1e-7?nz/d:-dz/dist;
   const normal=-(ux*dx+uz*dz)/dist;
   if(normal<-.001)return; // A restored or dismounted rider can always move out.
   // Coming down on top of a bench slides you off it. It does not beam you to the sidewalk.
   const out=Math.min(radius-d,.14);x+=ux*out;z+=uz*out;
   if(normal>impact){impact=normal;hit=names[kind]??kind;}
 }
 for(let n=1;n<=steps;n++){
   const ox=x,oz=z;
   x+=vx;z+=vz;
   const height=heightAt(n/steps);
   for(const r of around){
     const w=r.w??1.14,d=r.d??2.12;if(Math.abs(x-r.x)>d+1.5||Math.abs(z-r.z)>d+1.5)continue;
     const sx=Math.sin(r.angle),sz=Math.cos(r.angle);
     const u=clamp((x-r.x)*sz-(z-r.z)*sx,-w,w);
     const v=clamp((x-r.x)*sx+(z-r.z)*sz,-d,d);
     if(height>=roof(r,v))continue;
     resolve(r.x+u*sz+v*sx,r.z-u*sx+v*sz,.46,r.kind??'van',0);
   }
   for(const post of area?.posts??[]){
     if(height>=post.height||Math.abs(x-post.x)>1.1||Math.abs(z-post.z)>1.1)continue;
     resolve(post.x,post.z,post.radius+.34,post.kind,0);
     resolve(post.x,post.z,post.radius+.18,post.kind,.43);
   }
   for(const e of area?.edges??[]){
     const r=e.rail;
     if(r.kind==='curb'||height>=r.height-.04||landing===r.id||departing===r.id)continue;
     const along=(x-r.a.x)*e.dx+(z-r.a.z)*e.dz;
     if(along < -1.3||along>e.length+1.3)continue;
     const half=(r.width??.16)*.5;
     if(Math.abs((x-r.a.x)*e.dz-(z-r.a.z)*e.dx)>half+1)continue;
     for(const t of [0,.43,-.43]){
       const u=clamp(along+t*(ax*e.dx+az*e.dz),0,e.length);
       resolve(r.a.x+e.dx*u,r.a.z+e.dz*u,half+(t===0?.32:.17),r.kind,t);
     }
   }
   if(!clear(x,z,.40,false)){
     // Nothing of ours in the way, so the road already said this move is fine. Let it be.
     if(!hit)return null;
     // Wedged between a bench and a wall. That is a stop, not a treadmill.
     x=ox;z=oz;impact=Math.max(impact,.7);break;
   }
 }
 to.x=x;to.z=z;
 return hit?{hit,impact}:null;
}
