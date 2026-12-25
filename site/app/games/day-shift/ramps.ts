// Launch ramps. Roll up the low end and the lip throws you. Off-road, with
// clear air in front, and placed by hand from a scan of the open ground.
import type {Point} from './travel';

export type Ramp={id:string;name:string;x:number;z:number;angle:number;w:number;len:number;h:number};
const size={w:2.6,len:3,h:1.05},q=Math.PI/2;
export const ramps:Ramp[]=[
 {id:'shop',name:'Shop kicker',x:24,z:-11,angle:q,...size},
 {id:'frogtown',name:'Frogtown kicker',x:88,z:-40,angle:q,...size},
 {id:'echo',name:'Echo Park kicker',x:79,z:55,angle:q,...size},
 {id:'elysian',name:'Elysian kicker',x:128,z:23,angle:Math.PI,...size},
 {id:'griffith',name:'Griffith kicker',x:-60,z:-100,angle:0,...size},
 {id:'broadway',name:'Market kicker',x:86.5,z:128.5,angle:-q,...size},
];
const local=(r:Ramp,p:Point)=>{const s=Math.sin(r.angle),c=Math.cos(r.angle),dx=p.x-r.x,dz=p.z-r.z;return {u:dx*s+dz*c,v:dx*c-dz*s};};
/** Height of the curved face at a share of its length. Flat first, steep last. */
export const face=(r:Ramp,k:number)=>r.h*(1-Math.cos(Math.min(1,Math.max(0,k))*1.02))/(1-Math.cos(1.02));
export const steep=(r:Ramp,k:number)=>Math.atan(r.h/r.len*1.02*Math.sin(Math.min(1,Math.max(0,k))*1.02)/(1-Math.cos(1.02)));
export function rampAt(p:Point){
 for(const r of ramps){if(Math.abs(p.x-r.x)>4||Math.abs(p.z-r.z)>4)continue;
  const {u,v}=local(r,p),k=u/r.len+.5;if(k>=0&&k<=1&&Math.abs(v)<=r.w/2)return {ramp:r,k,height:face(r,k),slope:steep(r,k)};}
 return null;
}
/** Shoes and vans go around. */
export function rampSolid(x:number,z:number,r:number){
 for(const a of ramps){if(Math.abs(x-a.x)>6||Math.abs(z-a.z)>6)continue;const q=local(a,{x,z});if(Math.abs(q.u)<a.len/2+r&&Math.abs(q.v)<a.w/2+r)return true;}
 return false;
}
/** For a skater a ramp is a wall from every side but the low one. */
export function rampBlocks(x:number,z:number,from:Point){
 for(const a of ramps){if(Math.abs(x-a.x)>5||Math.abs(z-a.z)>5)continue;
  const q=local(a,{x,z}),half=a.len/2;if(Math.abs(q.u)>half||Math.abs(q.v)>a.w/2+.1)continue;
  const o=local(a,from);
  if(Math.abs(o.u)<=half&&Math.abs(o.v)<=a.w/2+.1)continue;
  if(o.u>-half)return true;}
 return false;
}
