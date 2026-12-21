import {lots,places,lakes,roads,river,distanceTo,segment} from './cityMap';
export type Point={x:number;z:number};
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
export const clamp=(x:number,min:number,max:number)=>Math.max(min,Math.min(max,x));
const W=241,H=201;
const index=(x:number,z:number)=>(Math.round(z)+100)*W+Math.round(x)+120;
const point=(i:number)=>({x:i%W-120,z:Math.floor(i/W)-100});
const shapes=[...places.map(p=>({...p,w:12,d:9})),...lots];
const buckets=new Map<number,typeof shapes[number][]>();
const bucket=(x:number,z:number)=>Math.floor(x/12)+Math.floor(z/12)*50;
for(const b of shapes)for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
 const key=bucket(b.x+x*12,b.z+z*12);
 if(!buckets.has(key))buckets.set(key,[]);
 buckets.get(key)!.push(b);
}
const surface=new Uint8Array(W*H);
for(const road of roads)for(let n=1;n<road.points.length;n++){
 const a=road.points[n-1],b=road.points[n],r=road.width/2;
 for(let z=Math.max(-100,Math.floor(Math.min(a[1],b[1])-r));z<=Math.min(100,Math.max(a[1],b[1])+r);z++)
  for(let x=Math.max(-120,Math.floor(Math.min(a[0],b[0])-r));x<=Math.min(120,Math.max(a[0],b[0])+r);x++)
   if(segment(x,z,a,b)<=r)surface[index(x,z)]=1;
}
export function clear(x:number,z:number,r=.43){
 if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>119-r||Math.abs(z)>98-r)return false;
 if(x>22&&distanceTo(x,z,river)<3.55+r&&!surface[index(x,z)])return false;
 if(lakes.some(a=>Math.hypot((x-a.x)/(a.rx+r),(z-a.z)/(a.rz+r))<1))return false;
 const blocks=buckets.get(bucket(x,z));
 return !blocks||!blocks.some(b=>Math.abs(b.x-x)<b.w/2+r&&Math.abs(b.z-z)<b.d/2+r);
}
export function nearby(goal:Point,r=.43){
 if(clear(goal.x,goal.z,r))return {...goal};
 const x=clamp(goal.x,-116,116),z=clamp(goal.z,-95,95);
 for(let k=.5;k<20;k+=.5)for(let i=0;i<32;i++){
  const a=x+k*Math.sin(i*Math.PI/16),b=z+k*Math.cos(i*Math.PI/16);
  if(clear(a,b,r))return {x:a,z:b};
 }
 return {x:0,z:16};
}
// Prefer roomy routes. If a parked van is in a tight alley, try again
// at its actual collision radius so the player can get back to a road.
const meshes=new Map<number,Uint8Array>();
function mesh(drive:boolean,r:number){
 const found=meshes.get(r);if(found)return found;
 const a=new Uint8Array(W*H);
 for(let i=0;i<a.length;i++){
  const p=point(i);
  if(clear(p.x,p.z,r))a[i]=surface[i]?1:drive?4:2;
 }
 // Isolated courtyards can be wide enough for a vehicle without an
 // exit. Keep the connected component that includes the garage.
 const linked=new Uint8Array(a.length);
 const queue=[index(0,17)];
 linked[queue[0]]=a[queue[0]];
 for(const i of queue)for(const j of [i-1,i+1,i-W,i+W]){
   if(a[j]&&!linked[j]){linked[j]=a[j];queue.push(j);}
 }
 meshes.set(r,linked);return linked;
}
export function visible(a:Point,b:Point,r:number){
 const length=distance(a,b);
 if(!Number.isFinite(length)||length>320)return false;
 const steps=Math.ceil(length*5);
 // The simulation resolves movement along X then Z. Checking only the
 // diagonal misses pairs of corners that a vehicle cannot squeeze through.
 let z=a.z;
 for(let i=1;i<=steps;i++){
  const t=i/steps,x=a.x+(b.x-a.x)*t,nextZ=a.z+(b.z-a.z)*t;
  if(!clear(x,z,r)||!clear(x,nextZ,r))return false;
  z=nextZ;
 }
 return true;
}
function closest(p:Point,m:Uint8Array,r=0){
 const ox=Math.round(p.x),oz=Math.round(p.z);
 let best=-1,d=Infinity;
 for(let z=oz-8;z<=oz+8;z++)for(let x=ox-8;x<=ox+8;x++){
  if(Math.abs(x)>119||Math.abs(z)>99)continue;
  const i=index(x,z);if(!m[i])continue;
  const a=Math.hypot(x-p.x,z-p.z);
  if(a<d&&(!r||visible(p,{x,z},r))){best=i;d=a;}
 }
 return best;
}
export function canPark(p:Point,angle:number){
 if(!clear(p.x,p.z,1.7))return false;
 for(const end of [-1.15,1.15]){
  if(!clear(p.x+Math.sin(angle)*end,p.z+Math.cos(angle)*end,1.12))return false;
 }
 return closest(p,mesh(true,1.81),1.48)>=0 || closest(p,mesh(true,1.48),1.48)>=0;
}
export function path(start:Point,end:Point,drive:boolean):Point[]{
 if(![start.x,start.z,end.x,end.z].every(n=>Number.isFinite(n)&&Math.abs(n)<=150))return [];
 const radius=drive?1.48:.43;
 const route=findPath(start,end,radius,mesh(drive,drive?1.81:.74));
 return route.length?route:findPath(start,end,radius,mesh(drive,radius));
}
function findPath(start:Point,end:Point,r:number,m:Uint8Array){
 const from=closest(start,m,r),to=closest(end,m);
 if(from<0||to<0)return [];
 const goal=point(to),cost=new Float32Array(m.length).fill(Infinity),prior=new Int32Array(m.length).fill(-1);
 const done=new Uint8Array(m.length);
 const heap:{i:number;score:number}[]=[];
 const put=(i:number,score:number)=>{
   let k=heap.length;
   while(k){const j=(k-1)>>1;if(heap[j].score<=score)break;heap[k]=heap[j];k=j;}
   heap[k]={i,score};
 };
 const pop=()=>{
   const first=heap[0],last=heap.pop()!;
   if(heap.length){
    let n=0;
    while(n*2+1<heap.length){
      let k=n*2+1;
      if(k+1<heap.length&&heap[k+1].score<heap[k].score)k++;
      if(heap[k].score>=last.score)break;
      heap[n]=heap[k];n=k;
    }
    heap[n]=last;
   }
   return first.i;
 };
 put(from,0);cost[from]=0;
 while(heap.length){
  const i=pop();
  if(i===to){
    const route:Point[]=[];
    // Keep corners but merge straight runs. This avoids stopping at each
    // one-unit grid point when the van is faster than the frame rate.
    let previous=0;
    for(let k=to;k>=0;k=prior[k]){
      const direction=k-prior[k];
      if(!route.length||k===from||direction!==previous)route.push(point(k));
      previous=direction;
    }
    route.reverse();
    if(clear(end.x,end.z,r)&&visible(goal,end,r)&&distance(goal,end)>.001)
     route.push({x:end.x,z:end.z});
    return route;
  }
  if(done[i])continue;
  done[i]=1;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const j=i+dy*W+dx;
   if(!m[j]||done[j]||!m[i+dx]||!m[i+dy*W])continue;
   const price=cost[i]+(dx&&dy?1.414:1)*(m[j]===1?1:m[j]===2?1.19:2.8);
   if(price>=cost[j])continue;
   cost[j]=price;prior[j]=i;
   put(j,price+distance(point(j),goal));
  }
 }
 return [];
}
