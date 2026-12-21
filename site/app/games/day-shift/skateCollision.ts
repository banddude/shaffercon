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

export function approach(player:Point,angle:number,only?:string){
 let best=null as null|{rail:Rail;dir:number;along:number;length:number;ux:number;uz:number;gap:number;offset:number};
 const area=near(player);
 if(!area)return null;
 const sx=Math.sin(angle),sz=Math.cos(angle);
 let rank=Infinity;
 for(const {rail,length,dx,dz} of area.edges){
  if(only&&rail.id!==only)continue;
  const alignment=dx*sx+dz*sz;
  const marked=rail.kind==='bar'||rail.kind==='ledge';
  if(Math.abs(alignment)<(marked?.78:.86))continue;
  const dir=alignment>0?1:-1,ux=dir*dx,uz=dir*dz,origin=dir>0?rail.a:rail.b;
  const x=player.x-origin.x,z=player.z-origin.z;
  const along=x*ux+z*uz,offset=x*uz-z*ux,gap=Math.abs(offset);
  if(along < -14||along>=length||gap>(marked?.87:.42+(rail.width??.16)*.5))continue;
  const score=gap+Math.max(0,-along)*.16+(1-Math.abs(alignment))*2;
  if(score<rank){best={rail,length,dir,ux,uz,along,gap,offset};rank=score;}
 }
 return best;
}

const names:Record<string,string>={palm:'palm',tree:'tree',hydrant:'hydrant',lamp:'lamp post',
 sign:'sign',signal:'signal',bar:'rail',ledge:'ledge',bench:'bench',bridge:'bridge rail',planter:'planter'};

// Sweep the board along the actual movement, including a low-frame-rate jump.
// The wheels and rider have different radii. Slide tangentially at a glancing
// contact and report the largest normal impact to the combo controller.
export function sweepBoard(from:Point,to:Point,angle:number,heightAt:(t:number)=>number,
  landing:string,departing:string,van?:Point&{angle:number}){
 const area=near(from);
 if(!area&&!van)return null;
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
   x+=ux*(radius-d);z+=uz*(radius-d);
   if(normal>impact){impact=normal;hit=names[kind]??kind;}
 }
 for(let n=1;n<=steps;n++){
   const ox=x,oz=z;
   x+=vx;z+=vz;
   const height=heightAt(n/steps);
   if(van&&Math.abs(x-van.x)<3.6&&Math.abs(z-van.z)<3.6){
     const sx=Math.sin(van.angle),sz=Math.cos(van.angle);
     const u=clamp((x-van.x)*sz-(z-van.z)*sx,-1.14,1.14);
     const v=clamp((x-van.x)*sx+(z-van.z)*sz,-2.12,2.12);
     resolve(van.x+u*sz+v*sx,van.z-u*sx+v*sz,.46,'van',0);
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
   if(!clear(x,z)){x=ox;z=oz;break;}
 }
 to.x=x;to.z=z;
 return hit?{hit,impact}:null;
}
