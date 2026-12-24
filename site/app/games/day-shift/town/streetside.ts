// The parts of a street that are not buildings: paint on the asphalt, signals, lamps, signs,
// hydrants, the concrete river, yards, fences and whatever got left on the curb.
import {crosswalks} from '../rails';
import {at,channel,onWater,streetDistance,streetLines,type Lane,type StreetSolid} from '../streetLayout';
import {lakes,places} from '../cityMap';
import {garageCurb} from '../travel';
import {art} from './art';
import {dice,M,Mason,type P} from './mason';
import type {Site} from '../infill';
import {clockAt} from './streetlife';

/** The street sits a step below the sidewalk. */
export const DIP=.10;
const white=0xf1ece0,yellow=0xe9b33a,steel=0x5f676d,iron=0x2b2f34;
const flat=(b:Mason,a:P,c:P,d:P,e:P,col:number,kind:number=M.paint)=>b.quad(a,c,d,e,col,kind,{n:[0,1,0]});
/** A painted band along a street. */
function band(b:Mason,l:Lane,u:number,end:number,v:number,wide:number,y:number,col:number,kind:number=M.paint){flat(b,at(l,u,v+wide,y),at(l,end,v+wide,y),at(l,end,v,y),at(l,u,v,y),col,kind);}
export function markings(pick:(x:number,z:number)=>Mason){
 const y=-DIP+.012;
 for(const l of streetLines){
  const {len,half,road}=l,[mx,,mz]=at(l,len/2,0,0),b=pick(mx,mz).at(0,0);
  // Collect each run of open street into one long stripe.
  const run=(test:(x:number,z:number)=>boolean,v:number,draw:(a:number,e:number)=>void)=>{let from=-1;for(let u=0;u<=len+.79;u+=.8){const [x,,z]=at(l,Math.min(u,len),v,0),ok=u<len&&test(x,z);if(ok&&from<0)from=u;if(!ok&&from>=0){draw(from,Math.min(u,len));from=-1;}}};
  run((x,z)=>streetDistance(x,z,road)>2.4,0,(a,e)=>{for(const s of [-1,1])band(b,l,a,e,.105*s-.035,.07,y,yellow);});
  for(const s of [-1,1]){
   if(half>=4.2)run((x,z)=>streetDistance(x,z,road)>2.6,s*half*.5,(a,e)=>{for(let u=a;u<e-1.2;u+=4.2)band(b,l,u,Math.min(e,u+1.5),s*half*.5-.045,.09,y,white);});
   run((x,z)=>streetDistance(x,z,road)>1.2,s*(half-.5),(a,e)=>{if(e-a>3)band(b,l,a,e,s*(half-.52)-.035,.07,y,white);});
  }
  for(const v of crosswalks.get(l)??[]){for(let i=-half+.55;i<half-.4;i+=.78)band(b,l,v-.62,v+.62,i,.40,y+.002,white);for(const s of [-1,1])band(b,l,v-s*1.15-.13,v-s*1.15+.13,s>0?.2:-half+.5,half-.7,y,white);}
  for(const s of [-1,1])for(let u=2.8;u<len-1;u+=17.75){
   const [x,,z]=at(l,u,s*(half-1.6),0);if(streetDistance(x,z,road)<1.85||onWater(x,z,.7))continue;
   if((road+Math.floor(u)+s)%3){for(let i=0;i<7;i++)band(b,l,u-.45+i*.14,u-.38+i*.14,s*(half-.24)-.17,.34,y,0x16171a,M.metal);}
   else{b.drum(x,-DIP,z,.40,.40,.014,14,0x3c4046,{kind:M.metal,cap:0x4a4e54});b.drum(x,-DIP,z,.31,.31,.018,14,0x33373c,{kind:M.metal,cap:0x3e4348});}
  }
 }
}
/** Los Angeles built its river out of concrete. */
export function riverbed(b:Mason){
 b.at(0,0);const pts=channel.map(c=>[c.ax,c.az]),last=channel[channel.length-1];pts.push([last.ax+last.dx*last.len,last.az+last.dz*last.len]);
 const [a0,a1]=[pts[0],pts[1]],l0=Math.hypot(a1[0]-a0[0],a1[1]-a0[1]);pts.unshift([a0[0]-(a1[0]-a0[0])/l0*55,a0[1]-(a1[1]-a0[1])/l0*55]);pts.push([last.ax+last.dx*(last.len+55),last.az+last.dz*(last.len+55)]);
 const side=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],c=pts[Math.min(pts.length-1,i+1)],norm=(q:number[],r:number[])=>{const l=Math.hypot(r[0]-q[0],r[1]-q[1])||1;return [-(r[1]-q[1])/l,(r[0]-q[0])/l];},m=i?norm(a,p):norm(p,c),n=i<pts.length-1?norm(p,c):m,x=m[0]+n[0],z=m[1]+n[1],k=2/Math.max(.6,x*x+z*z);return [x*k,z*k];});
 const cut:[number,number][]=[[-3.62,0],[-2.05,-1.55],[-1.35,-1.62],[1.35,-1.62],[2.05,-1.55],[3.62,0]];
 for(let i=1;i<pts.length;i++){
  const steps=Math.max(1,Math.round(Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])/9)),mix=(k:number,v:number,y:number):P=>{const t=k/steps;return [pts[i-1][0]+(pts[i][0]-pts[i-1][0])*t+(side[i-1][0]*(1-t)+side[i][0]*t)*v,y,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*t+(side[i-1][1]*(1-t)+side[i][1]*t)*v];};
  for(let s=0;s<steps;s++)for(let j=1;j<cut.length;j++){const [v0,y0]=cut[j-1],[v1,y1]=cut[j];b.quad(mix(s,v1,y1),mix(s+1,v1,y1),mix(s+1,v0,y0),mix(s,v0,y0),j===3?0x1f6a74:0xb3aa9b,j===3?M.water:0,{ao:j===3?1:[y1<-1?.55:1,y1<-1?.55:1,y0<-1?.55:1,y0<-1?.55:1]});}
 }
}
export function ponds(b:Mason){
 for(const l of lakes){b.at(l.x,l.z);const n=40;for(let i=0;i<n;i++){const p=(k:number,q:number):P=>[Math.cos(k/n*Math.PI*2)*(l.rx+.3)*q,-.13,Math.sin(k/n*Math.PI*2)*(l.rz+.3)*q];b.quad(p(i+1,0),p(i+1,.72),p(i,.72),p(i,0),0x155f70,M.water,{n:[0,1,0]});b.quad(p(i+1,.72),p(i+1,1),p(i,1),p(i,.72),0x1f7480,M.water,{n:[0,1,0]});}}
 // Lotus beds hug the north-west bank of Echo Park Lake, outside the slalom line.
 const v=lakes[1];b.at(0,0);for(let i=0;i<34;i++){const a=3.40+i*.034,r=.84+.10*Math.cos(i*17),x=v.x+r*v.rx*Math.cos(a),z=v.z+r*v.rz*Math.sin(a);b.drum(x,-.125,z,.17,.17,.02,9,i%3?0x4c8a4c:0x6fa04a);if(i%4===1){b.blob(x,-.03,z,.10,.09,.10,0xf08aa8,{n:6});}}
}
/** Lamps, signals, street signs and hydrants, from the same list the skaters dodge. */
export function furniture(b:Mason,s:StreetSolid){
 const {x,z,kind}=s;
 if(kind==='lamp'){
  const side=Math.sign(s.v),[ex,,ez]=at(s.lane,s.u,s.v-side*1.15,0);b.at(0,0);b.drum(x,0,z,.15,.12,.55,8,0x7b7f78,{cap:false});b.drum(x,.5,z,.085,.055,3.75,7,0x868b84,{cap:false,kind:M.metal});
  b.rod([x,4.2,z],[(x+ex)/2,4.52,(z+ez)/2],.04,0x868b84,{kind:M.metal});b.rod([(x+ex)/2,4.52,(z+ez)/2],[ex,4.5,ez],.04,0x868b84,{kind:M.metal});b.blob(ex,4.47,ez,.24,.09,.24,0x9aa09a,{n:8,kind:M.metal});b.box(ex,4.375,ez,.24,.03,.24,0xffe2b0,{kind:M.lamp,skip:'t'});
 }else if(kind==='signal'){
  const clock=clockAt(x,z);
  b.at(x,z);b.drum(0,0,0,.16,.13,.4,8,0x7b7f78);b.drum(0,.38,0,.07,.06,3.2,7,0x7b7f78,{cap:false,kind:M.metal});b.box(0,2.52,0,.38,1.16,.38,iron);
  for(let q=0;q<4;q++){b.at(x,z,q*Math.PI/2);for(let i=0;i<3;i++){const y=2.72+i*.37,col=[0x3fdc7a,0xffc23a,0xff3b2e][i],lens={n:[0,0,1] as P,s:[200,i,q%2,clock] as [number,number,number,number]},k=.115,e=k*.414,f=.197;b.quad([-e,y-k,f],[e,y-k,f],[e,y+k,f],[-e,y+k,f],col,M.lamp,lens);b.quad([e,y-k,f],[k,y-e,f],[k,y+e,f],[e,y+k,f],col,M.lamp,lens);b.quad([-k,y-e,f],[-e,y-k,f],[-e,y+k,f],[-k,y+e,f],col,M.lamp,lens);b.box(0,y+.12,.26,.28,.025,.15,iron,{skip:''});}}
  b.at(x,z);b.box(0,1.15,.13,.16,.26,.08,0xd9b23a);
 }else if(kind==='sign'){
  const {lane:l,u,v}=s,p=art.streets[l.road];b.at(0,0);b.drum(x,0,z,.055,.05,3.35,6,0x8b9196,{kind:M.metal});
  for(const q of [-1,1]){const w=1.42,tip=(k:number,y:number)=>at(l,u+k*q,v+.075*q,y);b.quad(tip(-w,2.52),tip(w,2.52),tip(w,3.22),tip(-w,3.22),0xffffff,M.art,{u:[p[0],p[1],p[2],p[1],p[2],p[3],p[0],p[3]],ao:.5});}
 }else if(kind==='hydrant'){
  b.at(x,z);const c=0xe0b02e;b.drum(0,0,0,.19,.19,.07,9,c);b.drum(0,.07,0,.135,.125,.44,9,c,{cap:false});b.blob(0,.52,0,.15,.13,.15,c,{n:9});b.drum(0,.62,0,.05,.05,.07,6,0x8f9499,{kind:M.metal});b.rod([-.24,.36,0],[.24,.36,0],.065,0x8f9499,{kind:M.metal,n:7});b.rod([0,.33,0],[0,.33,.22],.08,0x8f9499,{kind:M.metal,n:7});
 }
}
/** Trunk and branches. The leaves are drawn with all the other leaves. */
export function trunk(b:Mason,x:number,z:number,h:number){
  b.at(x,z);b.drum(0,-.02,0,.24,.12,h*.52,7,0x7a5f48,{kind:M.wood,cap:false});for(let i=0;i<3;i++){const a=i*2.1+x;b.rod([0,h*.46,0],[Math.cos(a)*h*.17,h*.72,Math.sin(a)*h*.17],.07,0x7a5f48,{kind:M.wood});}
}
export function flowers(b:Mason,x:number,z:number,pink:boolean){
 const r=dice(Math.round(x*7+z*13));b.at(x,z,r()*3);for(let i=0;i<5;i++){const a=i*1.26,q=.25+r()*.35;b.blob(Math.cos(a)*q,.13,Math.sin(a)*q*.7,.30,.22+.1*r(),.28,[0x4f8040,0x6d9440,0x3f7048][i%3],{kind:M.leaf,n:7});}
 for(let i=0;i<12;i++){const a=r()*6.28,q=r()*.62;b.blob(Math.cos(a)*q,.28+r()*.12,Math.sin(a)*q*.7,.065,.055,.065,pink?[0xf0608a,0xffa8c0,0xffffff][i%3]:[0xffb52e,0xff7a2e,0xfff0b0][i%3],{n:5});}
}
/** Wooden poles with three wires on top. An electrician never stops looking at these. */
export type Pole={x:number;z:number;turn:number;next:number};
export function poleTop(b:Mason,p:Pole,list:readonly Pole[],wires:boolean){
 const h=7.6;b.at(p.x,p.z,p.turn);
 if(!wires){b.drum(0,0,0,.15,.10,h,7,0x6e5642,{kind:M.wood});b.box(0,h-.62,0,2.1,.12,.12,0x6e5642,{skip:''});b.box(0,h-1.35,0,1.5,.1,.1,0x6e5642,{skip:''});for(const q of [-.95,-.35,.95])b.drum(q,h-.5,0,.05,.035,.16,6,0x9fb7a8);if(p.next%3===0){b.drum(.34,h-2.35,0,.22,.22,.75,9,0x9aa1a5,{kind:M.metal});b.box(.17,h-2.1,0,.2,.08,.08,steel);}return;}
 const q=list[p.next];if(!q)return;b.at(0,0);const c=Math.cos(p.turn),s=Math.sin(p.turn),d=Math.cos(q.turn),e=Math.sin(q.turn);
 for(const [o,y,sag,r] of [[-.95,h-.36,.34,.014],[-.35,h-.36,.38,.014],[.95,h-.36,.32,.014],[-.6,h-1.25,.5,.03],[.5,h-1.75,.55,.022]]){let a:P=[p.x+c*o,y,p.z-s*o];const n=5;for(let i=1;i<=n;i++){const t=i/n,k:P=[p.x+c*o+(q.x+d*o-p.x-c*o)*t,y-sag*4*t*(1-t),p.z-s*o+(q.z-e*o-p.z+s*o)*t];b.rod(a,k,r,0x1b1c1f,{n:3});a=k;}}
}
/** What is around a house: a walk to the door, a hedge, a fence, bins, a mailbox and a hose. */
export function yard(b:Mason,l:Site,open:(x:number,z:number,r:number)=>boolean){
 const r=dice(l.seed*11+5),w=l.w/2,d=l.d/2,c=Math.cos(l.turn),s=Math.sin(l.turn),out=(u:number,v:number):[number,number]=>[l.x+u*c+v*s,l.z-u*s+v*c],free=(u:number,v:number,q:number)=>{const [x,z]=out(u,v);return open(x,z,q);};
 b.at(l.x,l.z,l.turn);
 if(l.kind==='house'){
  // How far the sidewalk is, straight out from the front door.
  let far=0;for(let v=d;v<d+7;v+=.3){const [x,z]=out(0,v);if(streetDistance(x,z)<1.95)break;far=v-d;}if(far>6.5)far=1.6;
  flat(b,[-.55,.012,d+far+.25],[.55,.012,d+far+.25],[.55,.012,d],[-.55,.012,d],0xc6bcab,0);
  const green=[0x3f6b35,0x55823c,0x6f8f4a,0x7d6a9a][l.seed%4],hedge=l.seed%5<2;
  for(let i=0;i<7;i++){const u=-w+.5+(2*w-1)*i/6;if(Math.abs(u)<.9||r()<.25)continue;const k=.30+r()*.22;b.blob(u,k*.6,d+.42+r()*.12,k,k*.95,k,r()<.2?0xb8487a:green,{kind:M.leaf,n:8});}
  if(far>1.3&&hedge)for(const e of [-1,1]){const x0=e*.95,x1=e*(w+.3);if(free((x0+x1)/2,d+far,.3))b.box((x0+x1)/2,0,d+far-.12,Math.abs(x1-x0),.62,.44,green,{kind:M.leaf});}
  else if(far>1.3&&l.seed%5<4)for(const e of [-1,1]){const n=Math.floor((w-.7)/.24),col=l.seed%2?0xf1ece0:0x7a5a42;for(let i=0;i<=n;i++){const u=e*(.85+i*.24);b.box(u,0,d+far-.1,.10,.66+(l.seed%2?.04*Math.sin(i*2):0),.03,col,{skip:'b'});}for(const y of [.2,.5])b.box(e*(.85+n*.12),y,d+far-.13,n*.24,.06,.03,col,{skip:''});}
  if(far>1.2){b.box(.95,0,d+far+.05,.07,.86,.07,0x6d4b36);b.box(.95,.86,d+far+.05,.18,.16,.36,[0x2b7fbd,0xc94034,0x3b3f46][l.seed%3],{kind:M.metal});}
 }
 const back=(q:number)=>free(q*(w+.55),-d*.4,.35);
 for(const q of [-1,1])if(back(q)&&r()<.6){const cols=[0x2f3b45,0x2f6b3f,0x2b5fa0];for(let i=0;i<(l.kind==='house'?2:3);i++){const z=-d*.4+i*.62;b.box(q*(w+.38),.06,z,.5,.82,.5,cols[i],{skip:'b'});b.box(q*(w+.38),.88,z,.54,.06,.56,cols[i]);}break;}
 if(l.kind==='shop'||l.kind==='loft'){for(const q of [-1,1])if(free(q*(w+1.0),-d+1.2,.6)&&r()<.5){b.box(q*(w+.72),.12,-d+1.2,1.15,1.05,1.9,[0x2f5a48,0x3a4c63,0x6b3f2f][l.seed%3]);b.box(q*(w+.72),1.17,-d+1.2,1.2,.07,1.95,0x23262b);break;}}
}
export function edges(b:Mason){
 // Doorsteps, runways and a painted bay in front of the landmarks.
 for(const p of places){b.at(p.x,p.z);
  if(p.id==='hollywood')for(let i=0;i<9;i++){const x=-5.6+i*1.4,star=(a:number,k:number):P=>[x+Math.sin(a*Math.PI/5)*k,.03,5.75-Math.cos(a*Math.PI/5)*k];b.quad([x-.62,.018,6.6],[x+.62,.018,6.6],[x+.62,.018,4.9],[x-.62,.018,4.9],0x2a2430,M.metal,{n:[0,1,0]});for(let j=0;j<10;j++){const k=j%2?.24:.5,q=j%2?.5:.24;b.tri([x,.03,5.75],star(j+1,q),star(j,k),0xf09aa0,0);}b.drum(x,.03,5.75,.11,.11,.012,8,0xe2b13c,{kind:M.metal});}
  if(p.id==='echo'||p.id==='lake')for(let i=0;i<30;i++){const x=-6.2+i*.43;b.box(x,-.02,5.75,.40,.05,2.4,i%3?0x9a7350:0x8b6646,{kind:M.wood});}
  if(p.id==='station'||p.id==='griffith'||p.id==='downtown')for(let i=0;i<9;i++){const x=-5.6+i*1.4,c=i%2?0xb8553a:0x2f7f86;b.quad([x,.02,6.35],[x+.42,.02,5.75],[x,.02,5.15],[x-.42,.02,5.75],c,0,{n:[0,1,0]});}
  if(p.id==='shop'){const q=garageCurb,x=q.x-p.x,z=q.z-p.z;for(const e of [-1,1]){flat(b,[x-3,.02,z+e*1.55+.05],[x+3,.02,z+e*1.55+.05],[x+3,.02,z+e*1.55-.05],[x-3,.02,z+e*1.55-.05],white);flat(b,[x+e*3-.05,.02,z+1.55],[x+e*3+.05,.02,z+1.55],[x+e*3+.05,.02,z-1.55],[x+e*3-.05,.02,z-1.55],white);}
   for(let i=0;i<6;i++)flat(b,[-1.2+i*.42,.02,6.9],[-.95+i*.42,.02,6.9],[-.70+i*.42,.02,6.45],[-.95+i*.42,.02,6.45],yellow);}
 }
}
