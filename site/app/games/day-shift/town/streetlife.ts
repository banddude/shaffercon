// Who is out on the street. Cars keep right, stop for red, follow each other and take the
// corner. People stay on the sidewalk and wait for the light. Nobody is worked out until
// somebody is close enough to see them.
import {roads} from '../cityMap';
import {skateSolids} from '../rails';
import type {Point,Spot} from '../travel';

/** One crossing. Two corners a few steps apart share a light and a turn. */
export type Crossing={/** Which quarter of the cycle it starts on. */clock:number;lit:boolean;/** Whose turn it is, where there is no light. */turn:Car|null};
export type Corner={x:number;z:number;out:Edge[];g:Crossing};
/** One direction of one block. */
export type Edge={a:Corner;b:Corner;len:number;dx:number;dz:number;half:number;ra:number;rb:number;axis:0|1;back:Edge;posts:{s:number;v:number;r:number}[]};
const {hypot,min,max,abs,atan2,sqrt,floor,random}=Math,wrap=(a:number)=>atan2(Math.sin(a),Math.cos(a));

function survey(){
 const corners:Corner[]=[],edges:Edge[]=[],corner=(x:number,z:number)=>{let c=corners.find(c=>hypot(c.x-x,c.z-z)<1.4);if(!c)corners.push(c={x,z,out:[],g:{clock:0,lit:false,turn:null}});return c;};
 const segs=roads.flatMap(r=>r.points.slice(1).map((q,i)=>({p:r.points[i],q,half:r.width/2,cuts:[0,1]})));
 // Streets cross where the map says they do, whether or not anybody wrote the corner down.
 for(let i=0;i<segs.length;i++)for(let j=i+1;j<segs.length;j++){
  const a=segs[i],b=segs[j],ax=a.q[0]-a.p[0],az=a.q[1]-a.p[1],bx=b.q[0]-b.p[0],bz=b.q[1]-b.p[1],d=ax*bz-az*bx;if(abs(d)<1e-6)continue;
  const ox=b.p[0]-a.p[0],oz=b.p[1]-a.p[1],t=(ox*bz-oz*bx)/d,u=(ox*az-oz*ax)/d,la=hypot(ax,az),lb=hypot(bx,bz),e=1.3;
  if(t*la<-e||t*la>la+e||u*lb<-e||u*lb>lb+e)continue;if(t*la>e&&t*la<la-e)a.cuts.push(t);if(u*lb>e&&u*lb<lb-e)b.cuts.push(u);
 }
 for(const s of segs){const cuts=s.cuts.sort((a,b)=>a-b),at=(t:number)=>corner(s.p[0]+(s.q[0]-s.p[0])*t,s.p[1]+(s.q[1]-s.p[1])*t);
  for(let i=1;i<cuts.length;i++){const a=at(cuts[i-1]),b=at(cuts[i]);if(a===b||a.out.some(e=>e.b===b))continue;
   const len=hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/len,dz=(b.z-a.z)/len,axis=abs(dx)>abs(dz)?1:0 as 0|1,go={a,b,len,dx,dz,half:s.half,ra:0,rb:0,axis,posts:[]} as unknown as Edge,back={a:b,b:a,len,dx:-dx,dz:-dz,half:s.half,ra:0,rb:0,axis,posts:[]} as unknown as Edge;
   go.back=back;back.back=go;a.out.push(go);b.out.push(back);edges.push(go,back);}
 }
 // How much room the crossing takes out of each block.
 for(const c of corners)for(const e of c.out){let r=1.4;for(const f of c.out)if(f!==e){const s=abs(e.dx*f.dz-e.dz*f.dx);if(s>.34)r=max(r,f.half/s+1.2);}e.ra=min(r,e.len*.42,9.5);e.back.rb=e.ra;}
 const solids=skateSolids(),busy=corners.filter(c=>c.out.length>2);let n=0;
 for(let pass=0;pass<4;pass++)for(const c of busy)for(const q of busy)if(c.g!==q.g&&hypot(c.x-q.x,c.z-q.z)<11.5)q.g=c.g;
 for(const c of busy)if(!c.g.lit&&solids.some(s=>s.kind==='signal'&&hypot(s.x-c.x,s.z-c.z)<11)){c.g.lit=true;c.g.clock=n++%4;}
 // What stands on the sidewalk along the way.
 for(const e of edges)for(const s of solids){const x=s.x-e.a.x,z=s.z-e.a.z,u=x*e.dx+z*e.dz,v=z*e.dx-x*e.dz;if(u>0&&u<e.len&&v>e.half&&v<e.half+2.4)e.posts.push({s:u,v:v-e.half,r:s.radius});}
 return {corners,edges};
}
let map:ReturnType<typeof survey>|null=null;
export const streetMap=()=>map??=survey();
/** Which light a signal pole belongs to. */
export function clockAt(x:number,z:number){let best=0,d=14;for(const c of streetMap().corners)if(c.g.lit){const q=hypot(c.x-x,c.z-z);if(q<d){d=q;best=c.g.clock;}}return best;}
/** 0 green, 1 amber, 2 red. The painted signals in look.ts keep the same time. */
export function light(c:Corner,axis:0|1,t:number){const k=(t+c.g.clock*4+axis*12)%24;return k<8?0:k<10?1:2;}

export type Car={x:number;z:number;yaw:number;v:number;half:number;shown:number;on:boolean;id:number;pitch:number;e:Edge;s:number;next:Edge|null;bend:null|{x0:number;z0:number;x1:number;z1:number;x2:number;z2:number;x3:number;z3:number;len:number;u:number;at:Corner};top:number;wait:number;push:number;sore:number;/** Shoved out of line by somebody driving a van. */px:number;pz:number;stuckOn:'you'|'car'|'light'|''};
export type Ped={x:number;z:number;yaw:number;v:number;on:boolean;shown:number;id:number;pace:number;e:Edge;s:number;off:number;side:number;leg:null|{x0:number;z0:number;x1:number;z1:number;len:number;u:number;next:Edge;cross:boolean};wait:number;blocked:number;/** Busy talking. */hold:boolean};
export type You={x:number;z:number;vx:number;vz:number;r:number;/** Behind the wheel. */van:boolean};

const turn=(e:Edge,f:Edge)=>atan2(e.dx*f.dz-e.dz*f.dx,e.dx*f.dx+e.dz*f.dz);
export class StreetLife{
 readonly cars:Car[];readonly people:Ped[];
 /** How hard it is raining. Everybody drives slower and walks faster. */
 rain=0;
 /** Somebody leaned on the horn. */
 readonly honks:Car[]=[];
 constructor(cars:number,people:number,private long:(id:number)=>number){
  const e=streetMap().edges[0];
  this.cars=Array.from({length:cars},(_,id)=>({x:0,z:0,yaw:0,v:0,half:long(id),shown:0,on:false,id,pitch:.86+(id*37%19)/40,e,s:0,next:null,bend:null,top:7,wait:0,push:0,sore:0,px:0,pz:0,stuckOn:''}));
  this.people=Array.from({length:people},(_,id)=>({x:0,z:0,yaw:0,v:0,on:false,shown:0,id,pace:1.15+(id*29%13)/26,e,s:0,off:1.68,side:0,leg:null,wait:0,blocked:0,hold:false}));
 }
 clear(){for(const c of this.cars)c.on=false;for(const p of this.people)p.on=false;}
 private lane(e:Edge,s:number):[number,number]{const o=e.half*.5;return [e.a.x+e.dx*s-e.dz*o,e.a.z+e.dz*s+e.dx*o];}
 private walk(e:Edge,s:number,off:number):[number,number]{const o=e.half+off;return [e.a.x+e.dx*s-e.dz*o,e.a.z+e.dz*s+e.dx*o];}
 /** A place out of sight, but not for long. */
 private somewhere(you:You,near:number,far:number,ok:(e:Edge,s:number)=>[number,number]|null){
  const {edges}=streetMap(),v=hypot(you.vx,you.vz);
  for(let i=0;i<14;i++){const e=edges[floor(random()*edges.length)],lo=e.ra,hi=e.len-e.rb;if(hi-lo<2)continue;const s=lo+random()*(hi-lo),q=ok(e,s);if(!q)continue;
   const dx=q[0]-you.x,dz=q[1]-you.z,d=hypot(dx,dz);if(d<near||d>far)continue;if(v>5&&(dx*you.vx+dz*you.vz)/d/v<.1&&i<9)continue;return {e,s,x:q[0],z:q[1]};}
  return null;
 }
 /** The van ran into somebody. Returns who, if anybody was there. */
 bump(x:number,z:number,k:number,dx:number,dz:number){
  let hit:Car|null=null,d=4.2;for(const c of this.cars)if(c.on){const q=hypot(c.x+c.px-x,c.z+c.pz-z);if(q<d){d=q;hit=c;}}
  if(!hit)return null;const l=hypot(dx,dz)||1,m=min(.75,k*1.3);hit.px=max(-1.1,min(1.1,hit.px+dx/l*m));hit.pz=max(-1.1,min(1.1,hit.pz+dz/l*m));hit.v=0;hit.sore=2.6;hit.wait=0;this.honks.push(hit);return hit;
 }
 private pick(e:Edge){
  const ways=e.b.out.filter(f=>f!==e.back);if(!ways.length)return null;let sum=0;const w=ways.map(f=>{const a=abs(turn(e,f));const k=a<.5?5:turn(e,f)>0?3:2;sum+=k;return k;});let q=random()*sum;for(let i=0;i<ways.length;i++)if((q-=w[i])<=0)return ways[i];return ways[0];
 }
 /** `blocks` is everybody else a car should not run over. `first` fills the street right away. */
 step(dt:number,t:number,you:You,blocks:readonly Spot[],first=false){
  if(dt>.1)dt=.1;
  for(const c of this.cars)this.drive(c,dt,t,you,blocks,first);
  for(const p of this.people)this.stroll(p,dt,t,you,blocks,first);
 }
 private drive(c:Car,dt:number,t:number,you:You,blocks:readonly Spot[],first:boolean){
  if(c.on&&hypot(c.x-you.x,c.z-you.z)>88)c.on=false;
  if(!c.on){
   if(!first&&random()>dt*3)return;
   const q=this.somewhere(you,first?9:46,first?74:78,(e,s)=>{const p=this.lane(e,s);return this.cars.some(o=>o.on&&hypot(o.x-p[0],o.z-p[1])<10)||blocks.some(b=>hypot(b.x-p[0],b.z-p[1])<6)?null:p;});if(!q)return;
   Object.assign(c,{on:true,shown:first?1:0,e:q.e,s:q.s,x:q.x,z:q.z,yaw:atan2(q.e.dx,q.e.dz),bend:null,next:this.pick(q.e),top:6.2+random()*3.4,v:5,wait:0,push:0,sore:0,px:0,pz:0,stuckOn:''});
  }
  c.shown=min(1,c.shown+dt*3);
  // A bump knocks it sideways. The driver takes a moment, then straightens out.
  if(c.px||c.pz){const k=c.sore>1.2?1:Math.exp(-dt*1.1);c.px*=k;c.pz*=k;if(abs(c.px)+abs(c.pz)<.02)c.px=c.pz=0;}
  const hx=Math.sin(c.yaw),hz=Math.cos(c.yaw);let room=99,why='' as Car['stuckOn'],want=c.sore>1.2&&(c.px||c.pz)?0:c.top*(1-.30*this.rain);
  // The light, and whoever is already in the middle.
  if(!c.bend){const r=c.e.len-c.e.rb-c.s,/** Room between the front bumper and the line. */line=r-c.half-.25,b=c.e.b,g=b.g,inner=c.e.a.g===g;
   if(inner){}else if(b.g.lit&&line>-1.3){const k=light(b,c.e.axis,t);if(k===2||k===1&&line>c.v*c.v/12){room=line;why='light';}}
   if(c.next&&abs(turn(c.e,c.next))>.5&&r<11)want=min(want,4.1+max(0,r)*.35);if(!c.next)want=min(want,5);
   if(inner){}else if(b.out.length>2&&!g.lit){
    // Four-way stop manners. One at a time, whoever got there first.
    const h=g.turn;if(h&&(!h.on||!(h.bend?h.bend.at.g===g:h.e.b.g===g)))g.turn=null;if(!g.turn&&line<3)g.turn=c;if(g.turn!==c&&line<10&&line>-1.3&&line<room){room=line;why='car';}
   }else if(g.lit&&c.next&&line<8&&line>-1.3&&turn(c.e,c.next)<-.5&&light(b,c.e.axis,t)===0&&this.cars.some(o=>o.on&&o!==c&&(o.bend?o.bend.at.g===g&&o.bend.u<.8:o.e.b.g===g&&o.e.len-o.e.rb-o.s<13&&o.v>1)&&abs(wrap(atan2(o.e.dx,o.e.dz)-atan2(c.e.dx,c.e.dz)))>2.4))if(line<room){room=line;why='car';}
  }else if(c.next&&abs(turn(c.e,c.next))>.5)want=min(want,4.4);
  for(const o of this.cars){if(o===c||!o.on)continue;const dx=o.x-c.x,dz=o.z-c.z,u=dx*hx+dz*hz;if(u<=0||u>17)continue;const v=abs(dx*hz-dz*hx),face=Math.cos(o.yaw-c.yaw);if(c.id>o.id&&dx*dx+dz*dz<3.4&&hypot(c.x-you.x,c.z-you.z)>26){c.on=false;return;}if(c.push>0&&face<.8||c.id<o.id&&(c.bend&&o.bend&&face<.8||dx*dx+dz*dz<5.5))continue;if(v>(face<-.4?1.15:1.75)||face<-.4&&!c.bend&&!o.bend)continue;const g=u-c.half-o.half*max(.45,abs(face))-1.1;if(g<room){room=g;why='car';}}
  const see=(x:number,z:number,r:number,mine:boolean)=>{const dx=x-c.x,dz=z-c.z,u=dx*hx+dz*hz;if(u<=.2||u>15)return;if(abs(dx*hz-dz*hx)>1.12+r)return;const g=u-c.half-r-1.3;if(g<room){room=g;why=mine?'you':'car';}};
  see(you.x,you.z,you.van?1.5:.4,true);for(const b of blocks)see(b.x,b.z,b.r,false);
  for(const p of this.people)if(p.on&&p.leg?.cross)see(p.x,p.z,.45,false);
  const go=room<98?min(want,sqrt(11*max(0,room))):want;c.v+=max(-9*dt,min(3.4*dt,go-c.v));if(c.v<.02&&go<.05)c.v=0;
  c.stuckOn=c.v<.3?why:'';c.wait=c.v<.3&&why&&why!=='light'?c.wait+dt:0;c.push=max(0,c.push-dt);c.sore=max(0,c.sore-dt);
  // Nobody waits forever. First the horn, then a little nerve.
  if(c.stuckOn==='you'&&c.wait>1.9&&c.sore<=0){c.sore=3.4+random()*4;this.honks.push(c);}
  if(c.stuckOn==='car'&&c.wait>5+c.id%5){if(hypot(c.x-you.x,c.z-you.z)>24){c.on=false;return;}c.push=1.5;c.wait=0;}
  let step=c.v*dt;
  if(!c.bend){c.s+=step;const end=c.e.len-c.e.rb;
   if(c.s>=end){if(!c.next){if(c.s>=c.e.len-1.2){c.on=false;return;}}
    else{step=c.s-end;const f=c.next,[x0,z0]=this.lane(c.e,end),[x3,z3]=this.lane(f,f.ra),h=hypot(x3-x0,z3-z0)*.42;const b={x0,z0,x1:x0+c.e.dx*h,z1:z0+c.e.dz*h,x2:x3-f.dx*h,z2:z3-f.dz*h,x3,z3,len:0,u:0,at:c.e.b};let px=x0,pz=z0;for(let i=1;i<=8;i++){const [x,z]=bez(b,i/8);b.len+=hypot(x-px,z-pz);px=x;pz=z;}b.len=max(.5,b.len);c.bend=b;c.s=0;c.bend.u=step/b.len;}
   }
  }else c.bend.u+=step/c.bend.len;
  if(c.bend&&c.bend.u>=1){const over=(c.bend.u-1)*c.bend.len;c.e=c.next!;c.s=c.e.ra+over;c.bend=null;c.next=this.pick(c.e);}
  if(c.bend){const [x,z]=bez(c.bend,c.bend.u),[x2,z2]=bez(c.bend,min(1,c.bend.u+.04));c.x=x;c.z=z;if(hypot(x2-x,z2-z)>1e-4)c.yaw=atan2(x2-x,z2-z);}
  else{[c.x,c.z]=this.lane(c.e,c.s);c.yaw=atan2(c.e.dx,c.e.dz);}
 }
 private stroll(p:Ped,dt:number,t:number,you:You,blocks:readonly Spot[],first:boolean){
  const far=hypot(p.x-you.x,p.z-you.z);if(p.on&&far>66)p.on=false;
  if(!p.on){
   if(!first&&random()>dt*4)return;
   const q=this.somewhere(you,first?7:34,first?54:60,(e,s)=>{const w=this.walk(e,s,1.68);return this.people.some(o=>o.on&&hypot(o.x-w[0],o.z-w[1])<3)||blocks.some(b=>hypot(b.x-w[0],b.z-w[1])<b.r+.8)?null:w;});if(!q)return;
   Object.assign(p,{on:true,shown:first?1:0,e:q.e,s:q.s,x:q.x,z:q.z,yaw:atan2(q.e.dx,q.e.dz),off:1.68,side:0,leg:null,wait:0,blocked:0,hold:false,v:p.pace});
  }
  p.shown=min(1,p.shown+dt*3);if(p.hold){p.v=0;return;}
  let want=p.pace*(1+.30*this.rain),aim=1.68;const L=p.leg,hx=Math.sin(p.yaw),hz=Math.cos(p.yaw);
  // You, a cart or a pole in the way: slow down and step around.
  const ahead=(x:number,z:number,r:number)=>{const dx=x-p.x,dz=z-p.z,u=dx*hx+dz*hz,v=dz*hx-dx*hz;return u>-.1&&u<1.9+r&&abs(v)<r+.36?{u,v}:null;};
  const me=ahead(you.x,you.z,you.van?1.4:.36);if(me&&me.u<(you.van?2.6:1.15)){want=0;p.blocked+=dt;}else p.blocked=max(0,p.blocked-dt*2);
  if(!L){
   if(me&&p.blocked>.5&&!you.van){aim=me.v>0?.55:1.95;want=p.pace*.6;}
   for(const b of blocks){const h=ahead(b.x,b.z,b.r);if(h)aim=h.v>0?max(.3,p.off+h.v-b.r-.4):min(2.2,p.off+h.v+b.r+.4);}
   for(const q of p.e.posts){const u=q.s-p.s;if(u>-.3&&u<1.7&&abs(q.v-aim)<q.r+.27)aim=q.v>1.45?q.v-q.r-.30:q.v+q.r+.30;}
   p.off+=max(-1.1*dt,min(1.1*dt,aim-p.off));p.v+=max(-7*dt,min(4*dt,want-p.v));p.s+=p.v*dt;
   const end=p.e.len-p.e.rb+.35;
   if(p.s>=end){
    p.s=end;const ways=p.e.b.out.filter(f=>f!==p.e.back).map(f=>({f,a:turn(p.e,f)})).sort((a,b)=>b.a-a.a);if(!ways.length){p.on=false;return;}
    const right=ways[0],ahead=ways.find(w=>abs(w.a)<.6),cross=right.a>.6&&!!ahead&&(p.id*7+floor(p.e.len*3))%5<2,f=cross?ahead!.f:right.f;
    const [x0,z0]=this.walk(p.e,end,p.off),[x1,z1]=this.walk(f,f.ra-.35,1.68);p.leg={x0,z0,x1,z1,len:max(.2,hypot(x1-x0,z1-z0)),u:0,next:f,cross:false};if(cross)p.wait=.01;
   }
   [p.x,p.z]=this.walk(p.e,p.s,p.off);p.yaw=wrap(p.yaw+wrap(atan2(p.e.dx,p.e.dz)-p.yaw)*(1-Math.exp(-dt*6)));
  }else{
   const f=L.next,dirx=(L.x1-L.x0)/L.len,dirz=(L.z1-L.z0)/L.len;
   if(p.wait>0){
    // Stand at the corner until it is safe.
    p.wait+=dt;p.v=0;const c=p.e.b,need=L.len/p.pace;let ok:boolean;if(c.g.lit){const k=(t+c.g.clock*4+f.axis*12)%24;ok=k<8&&k+need<10.6;}else ok=p.wait>1&&!this.cars.some(o=>o.on&&o.v>.6&&hypot(o.x-(L.x0+L.x1)/2,o.z-(L.z0+L.z1)/2)<12)||p.wait>9;
    p.yaw=wrap(p.yaw+wrap(atan2(dirx,dirz)-p.yaw)*(1-Math.exp(-dt*6)));if(ok){p.wait=0;L.cross=true;}return;
   }
   const pace=L.cross?p.pace*1.25:p.pace;p.v+=max(-7*dt,min(4*dt,(want?pace:0)-p.v));L.u+=p.v*dt/L.len;const u=min(1,L.u);p.x=L.x0+(L.x1-L.x0)*u;p.z=L.z0+(L.z1-L.z0)*u;
   p.yaw=wrap(p.yaw+wrap(atan2(dirx,dirz)-p.yaw)*(1-Math.exp(-dt*6)));if(L.u>=1){p.e=f;p.s=f.ra-.35;p.off=1.68;p.leg=null;}
  }
 }
}
const bez=(b:{x0:number;z0:number;x1:number;z1:number;x2:number;z2:number;x3:number;z3:number},u:number):[number,number]=>{const v=1-u,a=v*v*v,c=3*v*v*u,d=3*v*u*u,e=u*u*u;return [a*b.x0+c*b.x1+d*b.x2+e*b.x3,a*b.z0+c*b.z1+d*b.z2+e*b.z3];};
/** Did you just go through a red light? Tells you once per corner. */
export function ranRed(t:number,x:number,z:number,vx:number,vz:number,last:{c:Corner|null}){
 const axis=abs(vx)>abs(vz)?1:0 as 0|1;for(const c of streetMap().corners)if(c.g.lit&&hypot(c.x-x,c.z-z)<4.4){if(last.c?.g===c.g)return false;last.c=c;return light(c,axis,t)===2;}
 if(last.c&&hypot(last.c.x-x,last.c.z-z)>12)last.c=null;return false;
}
export type {Point};
