// Who built what, where. The first lots on the map keep their addresses, but shops and
// apartments grow out to meet their sidewalks, and empty frontage fills up with more
// buildings, each one turned to face its own street. Rails, ramps, benches and trees come first.
import {HALF_H,HALF_W,byId,lakes,lots,parks,places,river,roads,segment,type Lot} from './cityMap';
import {at,streetDistance,streetLines} from './streetLayout';
import {skateLines,skateSolids,rails} from './rails';
import {ramps} from './ramps';
import {build} from './travel';

export type Kind='house'|'flats'|'shop'|'loft'|'tower';
export type Site=Lot&{turn:number;kind:Kind;seed:number;busy:boolean};
export type Parked={x:number;z:number;turn:number;seed:number};
type Rect={x:number;z:number;w:number;d:number;turn:number};
let s=90125;const roll=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};

// A plan of the town in half unit squares. 0 is open land, 1 is taken for good, 2 is front yard,
// anything higher belongs to one lot and the walkway around it.
const G=2,W=HALF_W*2*G+1,H=HALF_H*2*G+1,taken=new Uint16Array(W*H);
const ix=(x:number)=>Math.round((x+HALF_W)*G),iz=(z:number)=>Math.round((z+HALF_H)*G);
function each(x0:number,x1:number,z0:number,z1:number,f:(k:number,x:number,z:number)=>void){for(let j=Math.max(0,iz(z0));j<=Math.min(H-1,iz(z1));j++)for(let i=Math.max(0,ix(x0));i<=Math.min(W-1,ix(x1));i++)f(j*W+i,i/G-HALF_W,j/G-HALF_H);}
const set=(k:number,v:number)=>{const q=taken[k];if(q===1)return;taken[k]=v===1?1:v===2?(q||2):q>2&&q!==v?1:v;};
function strip(a:readonly number[],b:readonly number[],r:number,v=1){
 const ax=a[0],az=a[1],dx=b[0]-ax,dz=b[1]-az,n=dx*dx+dz*dz||1,q=r*r,near=q*(1-1e-12),far=q*(1+1e-12);
 each(Math.min(ax,b[0])-r,Math.max(ax,b[0])+r,Math.min(az,b[1])-r,Math.max(az,b[1])+r,(k,x,z)=>{const t=Math.min(1,Math.max(0,((x-ax)*dx+(z-az)*dz)/n)),u=x-ax-t*dx,w=z-az-t*dz,d=u*u+w*w;if(d<near||d<=far&&Math.hypot(u,w)<r)set(k,v);});
}
function rect(q:Rect,e:number,f:(k:number)=>void){const c=Math.cos(q.turn),n=Math.sin(q.turn),a=q.w/2+e,b=q.d/2+e,rx=Math.abs(c)*a+Math.abs(n)*b,rz=Math.abs(n)*a+Math.abs(c)*b;each(q.x-rx,q.x+rx,q.z-rz,q.z+rz,(k,x,z)=>{const dx=x-q.x,dz=z-q.z;if(Math.abs(dx*c-dz*n)<=a&&Math.abs(dx*n+dz*c)<=b)f(k);});}
for(const road of roads)for(let i=1;i<road.points.length;i++){strip(road.points[i-1],road.points[i],road.width/2+2.7);strip(road.points[i-1],road.points[i],road.width/2+4.4,2);}
for(let i=1;i<river.length;i++)strip(river[i-1],river[i],6.4);
for(const [list,e] of [[parks,1],[lakes,3]] as const)for(const p of list)each(p.x-p.rx-e,p.x+p.rx+e,p.z-p.rz-e,p.z+p.rz+e,(k,x,z)=>{if(((x-p.x)/(p.rx+e))**2+((z-p.z)/(p.rz+e))**2<1)set(k,1);});
for(const p of places){const e=p.id==='stadium'?15:p.id==='shop'?12.5:9.6;each(p.x-e,p.x+e,p.z-e,p.z+e+4,k=>set(k,1));}
for(const p of ramps){const a=Math.sin(p.angle),b=Math.cos(p.angle);strip([p.x-a*9,p.z-b*9],[p.x+a*12,p.z+b*12],4.2);}
for(const l of rails){const n=Math.hypot(l.b.x-l.a.x,l.b.z-l.a.z),a=(l.b.x-l.a.x)/n*10,b=(l.b.z-l.a.z)/n*10;strip([l.a.x-a,l.a.z-b],[l.b.x+a,l.b.z+b],3.1);}
for(const l of skateLines())if(l.kind!=='curb')strip([l.a.x,l.a.z],[l.b.x,l.b.z],1.7);
for(const p of skateSolids())strip([p.x,p.z],[p.x,p.z],p.kind==='tree'?2.1:1.5);
each(-HALF_W,HALF_W,-HALF_H,HALF_H,(k,x,z)=>{if(Math.abs(x)>HALF_W-3||Math.abs(z)>HALF_H-4)taken[k]=1;});

const busyAt=(x:number,z:number,mine=0)=>{if(Math.abs(x)>HALF_W-3||Math.abs(z)>HALF_H-4)return true;const v=taken[iz(z)*W+ix(x)];return !!v&&v!==2&&v!==mine;};
/** Is the middle, or any corner or edge of this lot, already somebody's? */
const corners=[0,0,-1,-1,1,-1,1,1,-1,1,1,0,-1,0,0,1,0,-1],blocked=(r:Rect,mine:number)=>{const c=Math.cos(r.turn),q=Math.sin(r.turn),a=r.w/2-.3,b=r.d/2-.3;for(let i=0;i<18;i+=2){const u=corners[i]*a,v=corners[i+1]*b;if(busyAt(r.x+u*c+v*q,r.z-u*q+v*c,mine))return true;}return false;};
const main=/Hollywood|Sunset|Santa Monica|Wilshire|Vermont|Western|Beverly|Third|Melrose|Figueroa|Broadway|Main|Chavez|First|Alameda|Vine|Glendale/;
const downtown=(x:number,z:number)=>x>34&&x<128&&z>88,hall=byId.downtown;
/** The side of a lot that looks at the closest street. */
const settled:Site[]=lots.map((l,i)=>{
 const near=[0,Math.PI/2,Math.PI,-Math.PI/2].map(t=>{const a=Math.sin(t),b=Math.cos(t),k=(Math.abs(a)>.5?l.w:l.d)/2+1.2,x=l.x+a*k,z=l.z+b*k;let n=0,d=1e9;roads.forEach((r,q)=>{for(let j=1;j<r.points.length;j++){const e=segment(x,z,r.points[j-1],r.points[j])-r.width/2;if(e<d){d=e;n=q;}}});return {t,n,d};}).sort((p,q)=>p.d-q.d)[0];
 const busy=main.test(roads[near.n].name)&&near.d<7,kind:Kind=l.h>13?'tower':l.h>7.2?(downtown(l.x,l.z)?'loft':'flats'):busy?(l.style%3===1?'flats':'shop'):l.h>5.6?'flats':l.style===2?'shop':'house';
 return {...l,turn:near.t,kind,seed:(i*37+11)%250,busy};
});
settled.forEach((l,i)=>rect({...l,turn:0},l.kind==='house'?1.5:1.4,k=>set(k,i+3)));
settled.forEach((l,i)=>{
 const lot=lots[i],most=l.kind==='house'?[9.4,8.4]:l.kind==='tower'?[11,11]:[13.5,11.5],own=i+3,yard=l.kind==='house',m=l.kind==='house'?1.5:1.4;
 let x0=l.x-l.w/2,x1=l.x+l.w/2,z0=l.z-l.d/2,z1=l.z+l.d/2;const open=(a:number,b:number,c:number,d:number)=>{let ok=true;each(a,b,c,d,k=>{const v=taken[k];if(v&&v!==own&&!(v===2&&!yard))ok=false;});return ok;},across=Math.abs(Math.sin(l.turn))>.5,mw=across?most[1]:most[0],md=across?most[0]:most[1];
 for(let n=0;n<16;n++){
  if(x1-x0<mw&&open(x1,x1+.5,z0,z1))x1+=.5;if(x1-x0<mw&&open(x0-.5,x0,z0,z1))x0-=.5;
  if(z1-z0<md&&open(x0,x1,z1,z1+.5))z1+=.5;if(z1-z0<md&&open(x0,x1,z0-.5,z0))z0-=.5;
 }
 lot.x=l.x=(x0+x1)/2;lot.z=l.z=(z0+z1)/2;lot.w=l.w=x1-x0;lot.d=l.d=z1-z0;rect({...l,turn:0},m,k=>set(k,own));
 if(across)[l.w,l.d]=[l.d,l.w];if(l.kind==='house')l.h=Math.min(l.h,4.6);
});
build(lots);

export const sites:Site[]=[];let id=lots.length+3;
for(const pass of [0,1])for(const lane of streetLines){
 const busy=main.test(roads[lane.road].name);
 for(const side of [-1,1]){
  const turn=Math.atan2(side*lane.dz,-side*lane.dx);let row=0,back=0,mine=id++;
  for(let u=1;u<lane.len-3;){
   const [px,,pz]=at(lane,u,side*(lane.half+6),0),city=downtown(px,pz),pick=roll();
   const kind:Kind=city?(pick<.36&&!pass?'tower':pick<.78?'loft':'shop'):busy?(pick<.62?'shop':pick<.82?'flats':'house'):(pick<.66?'house':pick<.9?'flats':'shop');
   const k=pass?.72:1,w=(kind==='house'?6.4+roll()*2.4:kind==='flats'?7+roll()*2.6:kind==='shop'?5.8+roll()*3.4:8+roll()*2.6)*k,d=(kind==='house'?6+roll()*1.8:7+roll()*2.2)*k,base=kind==='house'?2.8:1.05,joined=kind==='shop'&&row>0&&row<3;
   let hit:Rect|null=null;
   if(u+w<lane.len+2)for(const b of joined?[back]:[0,1,2,3.2]){
    const [x,,z]=at(lane,u+w/2,side*(lane.half+1.85+base+b+d/2),0),q={x,z,w,d,turn};if(blocked(q,joined?mine:0))continue;let ok=true;rect(q,-.2,c=>{const v=taken[c];if(v&&v!==2&&!(joined&&v===mine))ok=false;});if(ok){hit=q;back=b;break;}
   }
   if(hit){
    if(!joined)mine=id++;const {x,z}=hit,near=Math.max(0,1-Math.hypot(x-hall.x,z-hall.z)/70);rect(hit,1.45,c=>set(c,mine));
    const h=kind==='tower'?14+roll()*12+near*12:kind==='loft'?7.4+roll()*4.6:kind==='flats'?6.1+roll()*2.7:kind==='shop'?3.7+(roll()<.35?2.9:0)+roll()*.5:roll()<.24?6.2:4.1;
    sites.push({x,z,w,d,h,style:Math.floor(roll()*6),turn,kind,seed:Math.floor(roll()*250),busy});row=kind==='shop'?row+1:0;u+=w+(kind==='shop'&&row<3?.14:2.9);
   }else{row=0;u+=pass?.7:1.2;}
  }
 }
}
build(sites);
export const town:readonly Site[]=[...settled,...sites];
/** Two skinny posts hold up the little roof over an apartment door. The other kind of building stands on its own legs. */
export const raised=(l:Site)=>l.style%2===0&&l.d>6;
export const stoops=town.flatMap(l=>{if(l.kind!=='flats'||raised(l))return [];const s=Math.sin(l.turn),c=Math.cos(l.turn),z=l.d/2+1.05;return [-.9,.9].map(q=>({x:l.x+q*c+z*s,z:l.z-q*s+z*c}));});
// Somebody is home. A car in the drive, where there is still room to walk around it.
export const parked:Parked[]=[];const cars=new Uint8Array(W*H);
for(const l of town)rect(l,1.25,k=>{cars[k]++;});
for(const l of town){
 if(l.kind!=='house'&&l.kind!=='flats'||roll()<.35)continue;
 for(const side of roll()<.5?[-1,1]:[1,-1]){
  const c=Math.cos(l.turn),q=Math.sin(l.turn),u=side*(l.w/2+1.5),v=l.d/2-1,r:Rect={x:l.x+u*c+v*q,z:l.z-u*q+v*c,w:1.9,d:4.1,turn:l.turn};
  if(Math.abs(r.x)>HALF_W-5||Math.abs(r.z)>HALF_H-5)continue;
  // Only its own house may be close by, and nothing the city already put there.
  let ok=true;rect(r,.1,k=>{if(cars[k]>1||taken[k]===1)ok=false;});rect({...r,x:r.x+side*c*1.1,z:r.z-side*q*1.1},.1,k=>{if(cars[k]&&!ok)ok=false;});if(!ok)continue;
  rect(r,1.3,k=>{cars[k]+=2;});parked.push({x:r.x,z:r.z,turn:l.turn+(roll()<.3?Math.PI:0),seed:Math.floor(roll()*999)});break;
 }
}
build(parked.map(p=>({x:p.x,z:p.z,w:1.9,d:4.1,h:.4,turn:p.turn})));

/** Power poles, down one side of the quieter streets. Boots go around them. */
export const poles:{x:number;z:number;turn:number;next:number}[]=[];
{
 const solids=skateSolids(),near=(x:number,z:number,r:number)=>solids.some(p=>Math.abs(p.x-x)<r&&Math.abs(p.z-z)<r)||poles.some(p=>Math.hypot(p.x-x,p.z-z)<9);
 // Nobody plants one where people roll up to a rail, or where the lens rides behind them.
 const runway=(x:number,z:number)=>rails.some(({a,b})=>{const l=Math.hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/l,v=(b.z-a.z)/l,along=(x-a.x)*u+(z-a.z)*v;return along>-14&&along<l+9&&Math.abs((z-a.z)*u-(x-a.x)*v)<1.7;});
 for(const lane of streetLines){
  if(main.test(roads[lane.road].name)||downtown(lane.ax,lane.az))continue;const side=lane.road%2?1:-1;let last=-1;
  for(let u=7.7;u<lane.len-2;u+=2.2){
   const v=side*(lane.half+1.72),[x,,z]=at(lane,u,v,0),k=iz(z)*W+ix(x);
   if(Math.abs(x)>HALF_W-3||Math.abs(z)>HALF_H-4||cars[k]||near(x,z,1.1)||runway(x,z)||streetDistance(x,z)<1.4)continue;
   if(last>=0&&Math.hypot(poles[last].x-x,poles[last].z-z)<15)continue;
   if(last>=0)poles[last].next=poles.length;last=poles.length;poles.push({x,z,turn:Math.atan2(lane.dx,lane.dz),next:-1});
  }
 }
}
