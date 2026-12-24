import {HALF_W,HALF_H,byId,lots,places,lakes,roads,river,distanceTo,segment,type Pair} from './cityMap';
import {rampSolid} from './ramps';
export type Point={x:number;z:number};
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
export const clamp=(x:number,min:number,max:number)=>Math.max(min,Math.min(max,x));
// The bumper is 2.2 units ahead of the pivot with a 1.0 unit half-width.
// Keep room for the whole sweep while turning, even if the camera is zoomed out.
export const vanRadius=2.43;
const W=2*HALF_W+1,H=2*HALF_H+1;
export const garageCurb={x:byId.shop.x+5.3,z:byId.shop.z+8};
const index=(x:number,z:number)=>(Math.round(z)+HALF_H)*W+Math.round(x)+HALF_W;
const point=(i:number)=>({x:i%W-HALF_W,z:Math.floor(i/W)-HALF_H});
// The front apron at the river is open pavement. Keep the solid wall at
// the foot of the two transitions, behind the low steel flat bar.
export type Wall={x:number;z:number;w:number;d:number;h?:number;turn?:number};
type Standing=Wall&{c:number;s:number};
const buckets=new Map<number,Standing[]>();
const bucket=(x:number,z:number)=>Math.floor(x/12)+Math.floor(z/12)*50;
/** Put up walls. Nobody walks or drives through them, and the camera stays on the right side of them. */
export function build(list:readonly Wall[]){
 for(const b of list){
  const wall:Standing={...b,c:Math.cos(b.turn??0),s:Math.sin(b.turn??0)};
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
   const key=bucket(b.x+x*12,b.z+z*12),l=buckets.get(key);
   if(l)l.push(wall);else buckets.set(key,[wall]);
  }
 }
}
build([...places.map(p=>p.id==='river'?{x:p.x,z:p.z-1.14,w:12,d:6.72}:{x:p.x,z:p.z,w:12,d:9}),...lots.map(({x,z,w,d,h})=>({x,z,w,d,h}))]);
const within=(b:Standing,x:number,z:number,r:number)=>{const dx=x-b.x,dz=z-b.z;return b.turn?Math.abs(dx*b.c-dz*b.s)<b.w/2+r&&Math.abs(dx*b.s+dz*b.c)<b.d/2+r:Math.abs(dx)<b.w/2+r&&Math.abs(dz)<b.d/2+r;};
function rasterize(line:Pair[],r:number,paint:(i:number,d:number)=>void){
 for(let n=1;n<line.length;n++){
  const a=line[n-1],b=line[n];
  const minZ=Math.max(-HALF_H,Math.floor(Math.min(a[1],b[1])-r)),maxZ=Math.min(HALF_H,Math.max(a[1],b[1])+r);
  const minX=Math.max(-HALF_W,Math.floor(Math.min(a[0],b[0])-r)),maxX=Math.min(HALF_W,Math.max(a[0],b[0])+r);
  for(let z=minZ;z<=maxZ;z++)for(let x=minX;x<=maxX;x++){
   const d=segment(x,z,a,b);
   if(d<=r)paint(index(x,z),d);
  }
 }
}
const surface=new Uint8Array(W*H),bridge=new Uint8Array(W*H),nearRiver=new Uint8Array(W*H);
for(const road of roads)rasterize(road.points,road.width/2,(i,d)=>{
 surface[i]=1;
 if(d<=road.width/2-2.1)bridge[i]=1;
});
// Include a margin for rounding to a grid cell. Only check the exact river
// distance in these cells, so loading a route needn't scan every river bend.
const bankWidth=3.55;
rasterize(river,bankWidth+vanRadius+1,i=>{nearRiver[i]=1;});
export function clear(x:number,z:number,r=.43,kickers=true){
 if(kickers&&rampSolid(x,z,r))return false;
 if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>HALF_W-1-r||Math.abs(z)>HALF_H-2-r)return false;
 // Only the middle of a bridge is wide enough to carry the van.
 const i=index(x,z);
 if(nearRiver[i]&&!(r>=vanRadius?bridge:surface)[i]&&distanceTo(x,z,river)<bankWidth+r)return false;
 if(lakes.some(a=>((x-a.x)/(a.rx+r))**2+((z-a.z)/(a.rz+r))**2<1))return false;
 const blocks=buckets.get(bucket(x,z));
 return !blocks||!blocks.some(b=>within(b,x,z,r));
}
/** Room around a pair of boots. footing.ts fills this in, so walking routes go around benches and trunks. */
export const boots:{room:((x:number,z:number)=>number)|null;/** Every map square closer than r to something, all at once. */tight:((r:number,at:(x:number,z:number)=>number,size:number)=>Uint8Array)|null}={room:null,tight:null};
/** Nothing within r: no trunk, pole, bench or bin. */
export const roomy=(x:number,z:number,r:number)=>!boots.room||boots.room(x,z)>=r;
/** What a van keeps between itself and a lamp post, a tree or somebody's parked car. */
const fender=1.16;
const step=(x:number,z:number,r:number)=>clear(x,z,r)&&roomy(x,z,r>1?fender:.36);
/** The tallest wall at a point. Used to keep the chase camera out of buildings. */
export function wallAt(x:number,z:number,r=.45){
 let h=0;
 for(const b of buckets.get(bucket(x,z))??[])if(within(b,x,z,r))h=Math.max(h,b.h?b.h+1:7);
 return h;
}
/** How far the camera can back away from the player before it meets a wall. */
export function sightline(p:Point,dx:number,dz:number,far:number,rise:number){
 // The eye sits at shoulder height and climbs by `rise` on the way out.
 for(let d=.5;d<=far;d+=.22)if(wallAt(p.x-dx*d,p.z-dz*d,.32)>1.28+rise*d/far)return Math.max(.55,d-.3);
 return far;
}
export function nearby(goal:Point,r=.43){
 if(clear(goal.x,goal.z,r))return {...goal};
 const x=clamp(goal.x,4-HALF_W,HALF_W-4),z=clamp(goal.z,5-HALF_H,HALF_H-5);
 if(clear(x,z,r))return {x,z};
 for(let k=.5;k<20;k+=.5)for(let i=0;i<32;i++){
  const a=x+k*Math.sin(i*Math.PI/16),b=z+k*Math.cos(i*Math.PI/16);
  if(clear(a,b,r))return {x:a,z:b};
 }
 return {...garageCurb};
}
// The routing grid and the manual collision solver must agree on clearance.
const meshes=new Map<number,Uint8Array>();let snug:Uint8Array|null=null,wide:Uint8Array|null=null;
function mesh(drive:boolean,r:number){
 const found=meshes.get(r);if(found)return found;
 const a=new Uint8Array(W*H),full=r>1?wide??=boots.tight?.(fender,index,W*H)??null:snug??=boots.tight?.(.36,index,W*H)??null;
 for(let i=0;i<a.length;i++){
  if(full?.[i])continue;const p=point(i);
  // A bridge ends at a cell edge, while the bank is continuous. Require a
  // full dry cell at each approach to avoid gaps between legal waypoints.
  if(nearRiver[i]&&!(drive?bridge:surface)[i]&&distanceTo(p.x,p.z,river)<bankWidth+r+Math.SQRT1_2)continue;
  if(clear(p.x,p.z,r))a[i]=surface[i]?1:drive?4:2;
 }
 // Isolated courtyards can be wide enough for a vehicle without an
 // exit. Keep the connected component that includes the garage.
 const linked=new Uint8Array(a.length);
 const queue=[index(garageCurb.x,garageCurb.z)];
 linked[queue[0]]=a[queue[0]];
 for(const i of queue)for(const j of [i-1,i+1,i-W,i+W]){
   if(a[j]&&!linked[j]){linked[j]=a[j];queue.push(j);}
 }
 meshes.set(r,linked);return linked;
}
export function visible(a:Point,b:Point,r:number,open=clear as (x:number,z:number,r:number)=>boolean){
 const length=distance(a,b);
 if(!Number.isFinite(length)||length>Math.hypot(W,H))return false;
 const steps=Math.ceil(length*5);
 // The simulation resolves movement along X then Z. Checking only the
 // diagonal misses pairs of corners that a vehicle cannot squeeze through.
 let z=a.z;
 for(let i=1;i<=steps;i++){
  const t=i/steps,x=a.x+(b.x-a.x)*t,nextZ=a.z+(b.z-a.z)*t;
  if(!open(x,z,r)||!open(x,nextZ,r))return false;
  z=nextZ;
 }
 return true;
}
function closest(p:Point,m:Uint8Array,r=0){
 const ox=Math.round(p.x),oz=Math.round(p.z);
 let best=-1,d=Infinity;
 for(let z=oz-8;z<=oz+8;z++)for(let x=ox-8;x<=ox+8;x++){
  if(Math.abs(x)>=HALF_W||Math.abs(z)>=HALF_H)continue;
  const i=index(x,z);if(!m[i])continue;
  const a=Math.hypot(x-p.x,z-p.z);
  if(a<d&&(!r||visible(p,{x,z},r)&&(r>1||a<1.6||visible(p,{x,z},r,step)))){best=i;d=a;}
 }
 return best;
}
export function canPark(p:Point,angle:number){
 return Number.isFinite(angle)&&clear(p.x,p.z,vanRadius)&&[-1.4,0,1.4].every(o=>roomy(p.x+Math.sin(angle)*o,p.z+Math.cos(angle)*o,1.02))&&closest(p,mesh(true,vanRadius),vanRadius)>=0;
}
/** Can somebody on foot actually get to this spot from the shop? */
export function reachable(p:Point){const i=clear(p.x,p.z)&&roomy(p.x,p.z,.5)?closest(p,mesh(false,.74),.43):-1;return i>=0&&distance(point(i),p)<1.5;}
function nearestStreet(p:Point,m:Uint8Array){
 let best=-1,cost=Infinity;
 for(let i=0;i<m.length;i++)if(m[i]){
  const q=point(i),d=(q.x-p.x)**2+(q.z-p.z)**2+(surface[i]?0:36);
  if(d<cost){best=i;cost=d;}
 }
 return point(best);
}
// Older saves may put the player in an isolated courtyard. Restore the exact
// coordinates whenever there's a way out, otherwise use the closest street.
export function recoverPosition(p:Point,drive:boolean){
 const r=drive?vanRadius:.43, m=mesh(drive,r);
 if(clear(p.x,p.z,r)&&closest(p,m,r)>=0)return {x:p.x,z:p.z};
 return nearestStreet(p,m);
}
// Where a van can't fit, call it to the curb, then actually walk there.
// Face its side door toward the approaching player.
export function curbPickup(p:Point){
 const q=nearestStreet(p,mesh(true,vanRadius));
 const bearing=Math.atan2(p.x-q.x,p.z-q.z);
 return {
  van:{...q,angle:bearing+Math.PI/2},
  approach:{x:q.x+2*Math.sin(bearing),z:q.z+2*Math.cos(bearing)}
 };
}
/** Something standing on the map that was not there when it was printed. */
export type Spot=Point&{r:number};
export function path(start:Point,end:Point,drive:boolean,busy:readonly Spot[]=[]):Point[]{
 if(![start,end].every(p=>Math.abs(p.x)<=HALF_W&&Math.abs(p.z)<=HALF_H))return [];
 const radius=drive?vanRadius:.43;
 // Honor short taps exactly, without turning toward an unrelated grid point first.
 // Wherever you already stand, or want to stand, stays open.
 const list=busy.filter(b=>distance(b,start)>b.r+radius+.1&&distance(b,end)>b.r+radius+.1),free=list.length?(x:number,z:number,r:number)=>step(x,z,r)&&!list.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+r):step;
 if(distance(start,end)<8&&free(end.x,end.z,radius)&&visible(start,end,radius,free))return [{x:end.x,z:end.z}];
 const shut=new Set<number>();for(const b of list)for(let z=Math.floor(b.z-b.r-1);z<=b.z+b.r+1;z++)for(let x=Math.floor(b.x-b.r-1);x<=b.x+b.r+1;x++)if(Math.hypot(b.x-x,b.z-z)<b.r+radius+.08&&Math.abs(x)<=HALF_W&&Math.abs(z)<=HALF_H)shut.add(index(x,z));
 for(const m of drive?[mesh(true,vanRadius)]:[mesh(false,.74),mesh(false,radius)]){const route=findPath(start,end,radius,m,shut,free);if(route.length)return route;}
 return list.length?path(start,end,drive):[];
}
function findPath(start:Point,end:Point,r:number,m:Uint8Array,shut:Set<number>,free:typeof step){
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
    if(free(end.x,end.z,r)&&visible(goal,end,r,free)&&distance(goal,end)>.001)
     route.push({x:end.x,z:end.z});
    return soften(start,route,r,free);
  }
  if(done[i])continue;
  done[i]=1;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const j=i+dy*W+dx;
   if(!m[j]||done[j]||!m[i+dx]||!m[i+dy*W]||shut.size&&(shut.has(j)||shut.has(i+dx)||shut.has(i+dy*W)))continue;
   const price=cost[i]+(dx&&dy?1.414:1)*(m[j]===1?1:m[j]===2?1.19:2.8);
   if(price>=cost[j])continue;
   cost[j]=price;prior[j]=i;
   put(j,price+distance(point(j),goal));
  }
 }
 return [];
}

// Remove staircase turns while retaining street preference and checking
// both sides of the path. Avoid shortcuts over parks on long guided drives.
function soften(start:Point,route:Point[],r:number,free:typeof step){
 const output:Point[]=[];
 let base=start;
 for(let i=0;i<route.length;i++){
  let take=i;
  for(let n=Math.min(i+6,route.length-1);n>i;n--){
   const to=route[n],length=distance(base,to);
   if(length>19)continue;
   if(r===vanRadius&&length>5){
    const count=Math.ceil(length);
    let onRoad=0;
    for(let k=1;k<=count;k++){
     if(surface[index(base.x+(to.x-base.x)*k/count,base.z+(to.z-base.z)*k/count)])onRoad++;
    }
    if(onRoad<count*.8)continue;
   }
   if(visible(base,to,r,free)){take=n;break;}
  }
  base=route[take];output.push(base);i=take;
 }
 return output;
}
