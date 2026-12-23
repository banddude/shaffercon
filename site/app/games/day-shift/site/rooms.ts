// The places you work. A room is a little stage set, open at the front, with
// named spots where something can be looked at, talked to or fixed.
import * as T from 'three';
import {Batch,lettering,tone,crease,model} from './clay';
import * as P from './props';
import type {Room} from '../company/jobs';

/** `lift` raises the close-up camera above the thing. `far` backs it away. */
export type At={stand:[number,number];look:[number,number,number];lift?:number;far?:number};
export type Set={w:number;d:number;h:number;wall:number;out?:boolean;group:T.Group;start:[number,number,number];client:[number,number,number];exit:[number,number];spots:Record<string,At>;solids:[number,number,number,number][];
 lamps:[number,number,number][];sky?:number;tick?:(t:number,dt:number)=>void;movers?:Record<string,T.Object3D>};
/** `look` is 0 at a story address. Repeat calls get another coat of paint. */
export type Dress={upgrades:string[];rank:number;fixed:boolean;look?:number;who?:string};
const alt=<X,>(d:Dress,list:readonly X[])=>list[(d.look??0)%list.length];
const half=Math.PI/2;
type Pattern='wood'|'tile'|'check'|'concrete'|'grass'|'plank'|'brick'|'siding'|'terrazzo';
const cache=new Map<string,T.CanvasTexture>();
const hex=(n:number)=>'#'+n.toString(16).padStart(6,'0');
function texture(kind:Pattern,a:number,z:number){
 const id=[kind,a,z].join();const old=cache.get(id);if(old)return old;
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;let s=7;const r=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
 g.fillStyle=hex(a);g.fillRect(0,0,256,256);const line=(x:number,y:number,w:number,h:number,o=.35,col=z)=>{g.globalAlpha=o;g.fillStyle=hex(col);g.fillRect(x,y,w,h);g.globalAlpha=1;};
 if(kind==='wood'||kind==='plank')for(let i=0;i<4;i++){g.globalAlpha=.10+.16*r();g.fillStyle=hex(z);g.fillRect(i*64,0,64,256);g.globalAlpha=1;for(let k=0;k<12;k++)line(i*64+r()*62,r()*256,1,40+r()*160,.12);line(i*64,0,2,256,.6);const y=r()*256;line(i*64,y,64,2,.6);}
 else if(kind==='tile')for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.globalAlpha=.10*r();g.fillStyle='#000';g.fillRect(i*64,j*64,64,64);g.globalAlpha=1;line(i*64,j*64,64,3,.7);line(i*64,j*64,3,64,.7);}
 else if(kind==='check')for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)line(i*64,j*64,64,64,1);
 if(kind==='brick')for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const x=i*64+(j%2?32:0);g.globalAlpha=.16*r();g.fillStyle='#000';g.fillRect(x,j*32,64,32);g.globalAlpha=1;line(x,j*32,64,3,.75);line(x,j*32,3,32,.75);}
 if(kind==='siding')for(let j=0;j<8;j++){line(0,j*32,256,3,.55);line(0,j*32+3,256,8,.10);}
 if(kind==='concrete'||kind==='terrazzo'||kind==='grass')for(let i=0;i<(kind==='grass'?1500:700);i++){g.globalAlpha=kind==='terrazzo'?.5:.16;g.fillStyle=kind==='terrazzo'?['#2b7fbd','#c9714a','#6f7a80','#ffffff'][i%4]:i%2?'#000':hex(z);if(kind==='grass')g.fillRect(r()*256,r()*256,2,5+r()*7);else{g.beginPath();g.arc(r()*256,r()*256,kind==='terrazzo'?1+r()*3:.6+r()*2,0,7);g.fill();}g.globalAlpha=1;}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;cache.set(id,t);return t;
}
function surface(w:number,h:number,kind:Pattern|null,a:number,z:number,scale:number){
 const geo=new T.PlaneGeometry(w,h);let map:T.Texture|null=null;
 if(kind){map=texture(kind,a,z).clone();map.repeat.set(w/scale,h/scale);map.needsUpdate=true;}
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:kind?0xffffff:a,map,roughness:.88}));m.receiveShadow=true;return m;
}
type Shell={w:number;d:number;h?:number;floor:[Pattern,number,number,number];wall:number;pattern?:[Pattern,number,number,number];trim?:number;wains?:number};
function shell(s:Shell){
 const g=new T.Group(),h=s.h??2.75,f=surface(s.w,s.d+5,s.floor[0],s.floor[1],s.floor[2],s.floor[3]);f.rotation.x=-half;f.position.z=2.5;g.add(f);
 const dim=crease(s.w+.3,4.6,1);dim.rotation.set(-half,0,Math.PI);dim.position.set(0,.02,s.d/2+2.75);g.add(dim);
 const mk=(w:number)=>s.pattern?surface(w,h,s.pattern[0],s.pattern[1],s.pattern[2],s.pattern[3]):surface(w,h,null,s.wall,0,1);
 const back=mk(s.w);back.position.set(0,h/2,-s.d/2);g.add(back);for(const k of [-1,1]){const m=mk(s.d+5);m.position.set(k*s.w/2,h/2,2.5);m.rotation.y=-k*half;g.add(m);}
 const b=new Batch(),t=s.trim??tone.white;b.box(t,0,.06,-s.d/2+.015,s.w,.12,.03,{r:.006});for(const k of [-1,1])b.box(t,k*(s.w/2-.015),.06,2.5,.03,.12,s.d+5,{r:.006});
 if(s.wains){b.box(s.wains,0,.55,-s.d/2+.012,s.w,.98,.02,{r:0});b.box(t,0,1.06,-s.d/2+.025,s.w,.05,.05,{r:.01});for(const k of [-1,1]){b.box(s.wains,k*(s.w/2-.012),.55,2.5,.02,.98,s.d+5,{r:0});b.box(t,k*(s.w/2-.025),1.06,2.5,.05,.05,s.d+5,{r:.01});}}
 // Cut edges of the walls, so the set reads as a model.
 b.box(0x3a3d42,0,h+.03,-s.d/2-.06,s.w+.24,.06,.12,{r:0});for(const k of [-1,1]){b.box(0x3a3d42,k*(s.w/2+.06),h+.03,2.5,.12,.06,s.d+5.12,{r:0});}
 const walls=b.build();g.add(walls);
 const c1=crease(s.w,.8);c1.rotation.x=-half;c1.position.set(0,.012,-s.d/2+.4);g.add(c1);const up=crease(s.w,.6,.24);up.rotation.x=Math.PI;up.position.set(0,.3,-s.d/2+.034);g.add(up);const top=crease(s.w,.7,.22);top.position.set(0,h-.35,-s.d/2+.034);g.add(top);
 for(const k of [-1,1]){const c=crease(s.d,.7);c.rotation.set(-half,0,k*half);c.rotation.order='YXZ';c.rotation.set(-half,k*-half,0);c.position.set(k*(s.w/2-.35),.013,0);g.add(c);}
 return g;
}
const put=(g:T.Group,b:Batch)=>{g.add(b.build());};
/** Hanging shop light. The glow follows the breaker. */
export const fixtures:{pendant:(b:Batch,x:number,y:number,z:number,c?:number)=>void}={
 pendant:(b,x,y,z,c=tone.coal)=>{b.rod(tone.black,x,y+.55,z,.008,.9);b.lathe(c,x,y,z,[[.21,0],[.16,.1],[.05,.18],[.001,.19]],{f:'gloss'});}};

const rooms:Record<Room,(d:Dress)=>Set>={
 garage(d){
  const wall=alt(d,[0xe9e3d7,0xd3dde2,0xe8d2ba,0xcdd9c6]),w=8.4,dp=7,g=shell({w,d:dp,h:3,floor:['concrete',0xb7b1a8,0x8c867c,2.2],wall,trim:tone.steel}),b=new Batch(),has=(u:string)=>!d.look&&d.upgrades.includes(u);
  P.workbench(b,-1.0,-3.45,2.5);P.pegboard(b,-1.0,1.72,-3.49,2.2,1.0);
  P.panelBox(b,2.0,1.45,-3.49,true,1.25);P.shelf(b,3.35,-3.42,0,4,1.3);
  if(!d.look)P.lockerBox(b,-3.45,-3.44);else P.washer(b,-3.4,-3.44);P.fridge(b,-4.12,-1.75,.86,tone.white,half);b.at(-3.86,.9,-1.75,half,()=>{P.radio(b,0,0,0);});
  P.desk(b,3.72,-.7,-half);if(!d.look){P.sofa(b,-3.7,1.0,1.9,tone.blue,half);P.rug(b,-2.5,1.0,1.7,2.2,tone.deep);}else{P.ladder(b,-3.75,.4,half);P.box3(b,-3.6,0,1.7,.6,.5,.5,.2);P.box3(b,-3.55,.5,1.72,.45,.34,.4,-.15,0xd8a86a);P.box3(b,-2.95,0,2.2,.42,.36,.4,.5);}
  if(!d.fixed){P.strips(b,-1.0,.945,-3.2);P.tapeBlob(b,.42,1.12,-3.38);b.pipe(tone.orange,[[.4,1.1,-3.42],[.9,.6,-3.3],[1.1,.02,-3.0],[1.7,.02,-3.1],[1.96,.4,-3.44],[1.98,.8,-3.44]],.014);}
  else{P.plate(b,-.2,1.12,-3.49,'gfci');P.plate(b,-1.7,1.12,-3.49);b.slab(tone.white,-1.35,.945,-3.05,.42,.03,.3,{r:.01});b.rod(tone.blue,-.6,1.03,-3.1,.045,.16,{f:'gloss'});}
  if(has('coffee'))P.espresso(b,.05,.94,-3.12);if(has('ramp'))P.quarterPipe(b,3.3,2.35,-half);if(has('desk'))P.desk(b,3.72,1.1,-half);
  if(has('laser')){b.slab(tone.red,-1.75,.945,-2.95,.14,.12,.14,{f:'gloss'});b.box(0xff3b30,-1.0,1.36,-3.485,2.4,.008,.002,{r:0,f:'glow'});}
  if(has('driver'))b.at(-.95,.945,-2.98,.4,()=>{b.rod(tone.blue,0,.05,0,.035,.2,{rz:half,f:'gloss'});b.rod(tone.silver,.16,.05,0,.01,.14,{rz:half,f:'metal'});});
  if(has('meter'))b.at(-.28,.945,-2.98,-.2,()=>{b.slab(tone.blue,0,0,0,.12,.05,.2,{r:.015});b.box(0xb9c9b8,0,.052,-.04,.08,.004,.06,{r:0});});
  P.windowPane(b,-4.19,1.75,-.1,1.4,.8,half);P.picture(b,4.19,1.75,-2.1,.7,.5,tone.blue,-half);
  P.trash(b,1.2,-3.1);P.box3(b,2.75,0,-2.2,.55,.42,.48,.3);P.box3(b,2.85,.42,-2.22,.42,.3,.36,-.2,0xd8a86a);
  b.at(1.05,0,3.2,0,()=>{for(const s of [-1,1])b.slab(tone.yellow,s*1.6,0,0,.1,.5,.1);});
  put(g,b);
  if(!d.look){const sign=lettering('SHAFFER',2.1,.46,{fg:has('neon')?'#7fd0ff':'#2b7fbd',font:'"Barlow Condensed","Arial Narrow",Arial',size:.95});sign.position.set(-1.0,2.52,-3.47);g.add(sign);
  const plan=lettering('CALLS',.9,.24,{fg:'#fff',bg:'#1b1d21',radius:.2});plan.position.set(4.17,1.72,-.35);plan.rotation.y=-half;g.add(plan);
  const cert=['Apprentice','Journey','Foreman','C-10','Legend'].slice(0,d.rank+1);cert.forEach((t,i)=>{const c=lettering(t,.42,.28,{fg:'#1b1d21',bg:'#f7f5ef',border:'#b98552',size:.42});c.position.set(4.17,2.25,-2.55+i*.48);c.rotation.y=-half;g.add(c);});}
  return {w,d:dp,h:3,wall,group:g,start:[1.0,2.7,Math.PI],client:[.55,-1.0,.15],exit:[1.0,3.15],lamps:[[-1,2.5,-1.4],[1.9,2.5,.2]],
   spots:{bench:{stand:[-.3,-2.35],look:[-.2,1.15,-3.4]},strips:{stand:[-1.3,-2.35],look:[-1.0,.98,-3.15],lift:.85,far:1.05},tape:{stand:[.55,-2.4],look:[.42,1.15,-3.3]},panel:{stand:[2.0,-2.7],look:[2.0,1.5,-3.4]},fridge:{stand:[-3.05,-1.75],look:[-3.85,.7,-1.75]},radio:{stand:[-3.05,-1.2],look:[-3.85,1.1,-1.75]},
    ...(d.look?{}:{locker:{stand:[-3.3,-2.6],look:[-3.45,1.3,-3.2]},board:{stand:[2.7,-.7],look:[3.7,1.1,-.7]},couch:{stand:[-2.7,1.0],look:[-3.5,.7,1.0]},shelf:{stand:[3.3,-2.6],look:[3.35,1.2,-3.2]},ramp:{stand:[2.0,2.3],look:[3.2,.9,2.3]}} as Record<string,At>)},
   solids:[[-1.0,-3.1,2.6,.8],[3.35,-3.2,1.5,.6],[-3.45,-3.2,1.4,.6],[-3.85,-1.75,.75,.8],[3.8,-.7,.8,1.5],[-3.75,1.0,.95,2.0],[1.2,-3.1,.5,.5],[2.78,-2.2,.6,.55],...(has('ramp')?[[3.4,2.35,1.5,2] as [number,number,number,number]]:[]),...(has('desk')?[[3.8,1.1,.8,1.5] as [number,number,number,number]]:[])]};
 },
 bath(d){
  const wall=alt(d,[0xf4c9c0,0xc6dde6,0xdbe4c6,0xf2dfb2]),tile=alt(d,[0x2f7f86,0x3d5574,0xb0563c,0x6b4a7d]),w=6,dp=5.4,g=shell({w,d:dp,h:2.7,floor:['check',0xf1efe8,tile,1.2],wall,wains:0xf7f4ec}),b=new Batch();
  P.vanity(b,.2,-2.68,1.9,alt(d,[tone.teal,tone.deep,tone.terracotta,tone.plum]));b.box(tone.white,.2,1.72,-2.67,1.5,.9,.04,{r:.03});b.box(0xcfe4ea,.2,1.72,-2.645,1.38,.78,.01,{r:.02,f:'gloss'});P.plate(b,1.42,1.2,-2.69,d.fixed?'gfci':'old');
  b.box(tone.brass,.2,2.32,-2.64,.9,.07,.08,{f:'metal'});for(const x of [-.3,0,.3])b.ball(0xfff2cf,.2+x,2.24,-2.55,.08,{f:'glow'});if(!d.fixed)P.tapeBlob(b,.62,2.36,-2.6,.05);
  P.tub(b,-2.56,-.5,half);P.toilet(b,2.35,-2.62);P.plant(b,-2.35,-2.2,1.1);P.rug(b,.2,-1.3,1.5,.9,tone.pink);P.panelBox(b,0,0,0,true,.01);b.at(2.99,1.45,.4,-half,()=>P.panelBox(b,0,0,0,true));
  b.at(-2.05,.52,-.3,.6,()=>{b.ball(tone.yellow,0,.05,0,.075,{sx:.9,sz:1.25,f:'gloss'});b.ball(tone.yellow,0,.13,.05,.05,{f:'gloss'});b.box(tone.orange,0,.125,.105,.04,.018,.04);for(const s of [-1,1])b.ball(tone.black,s*.022,.145,.09,.008);});
  P.windowPane(b,-2.99,1.75,-1.7,1,.9,half);P.picture(b,2.99,1.6,-1.2,.5,.6,tone.teal,-half);for(let i=0;i<3;i++)b.box([tone.teal,tone.white,tone.pink][i],-1.55,.98+i*.09,-2.6,.4,.08,.22,{r:.03});b.box(tone.oak,-1.55,.92,-2.6,.5,.04,.26);put(g,b);
  return {w,d:dp,h:2.7,wall,group:g,start:[.6,2.0,Math.PI],client:[-.7,.1,.3],exit:[.6,2.4],lamps:[[.2,2.2,-1.9]],
   spots:{vanity:{stand:[1.35,-1.85],look:[1.4,1.2,-2.6]},light:{stand:[.2,-1.8],look:[.52,2.3,-2.6],lift:-.35},panel:{stand:[2.2,.4],look:[2.95,1.45,.4]},duck:{stand:[-1.6,-.3],look:[-2.05,.62,-.3]},plant:{stand:[-1.75,-1.7],look:[-2.35,.6,-2.2]}},
   solids:[[.2,-2.4,2,.7],[-2.56,-.5,.85,1.7],[2.35,-2.35,.55,.8],[-2.35,-2.2,.5,.5]]};
 },
 hall(d){
  const wall=alt(d,[0xc9d6c1,0xead4bf,0xc4d1e2,0xe4cbd4]),w=6.4,dp=6,g=shell({w,d:dp,h:3.2,floor:['wood',0xb77f4e,0x5c3a20,1.6],wall,wains:0xeee6d4,trim:0xfaf6ec}),b=new Batch();
  b.at(-1.9,0,-2.98,0,()=>{for(let i=0;i<9;i++){b.slab(tone.walnut,i*.26-.1,i*.2,.55,.29,.04,1.05,{r:.008});b.slab(tone.white,i*.26-.1,0,.55,.26,i*.2+.001,1.02,{r:0});if(i%2===0)b.slab(tone.white,i*.26-.1,i*.2,1.04,.05,.86,.05,{r:.01});}b.box(tone.walnut,.95,1.62,1.04,2.6,.07,.08,{rz:.655,r:.02});});
  P.rug(b,-.2,1.0,1.5,2.6,alt(d,[tone.terracotta,tone.teal,tone.plum,tone.deep]));P.door(b,2.2,-2.96,0,tone.teal,0);P.plate(b,-2.75,1.2,-2.99,'switch');P.plate(b,.86,2.86,-2.97,'switch');if(!d.fixed)P.tapeBlob(b,-2.75,1.36,-2.95,.05);
  P.harold(b,-3.19,1.75,-.6,half);P.picture(b,-3.19,1.7,.5,.4,.5,tone.pink,half);P.picture(b,3.19,1.75,.2,.7,.5,tone.terracotta,-half);P.plant(b,2.75,-2.3,1.2,tone.blue);
  b.at(-2.95,0,1.6,half,()=>{b.slab(tone.walnut,0,.7,.16,.9,.05,.32);for(const s of [-1,1])b.slab(tone.walnut,s*.38,0,.16,.05,.7,.26);b.rod(tone.white,0,.86,.16,.09,.22);for(let i=0;i<5;i++)b.ball([tone.red,tone.pink,tone.yellow][i%3],Math.sin(i*2)*.07,1.04+.03*(i%2),.16+Math.cos(i*2)*.06,.05);});
  b.at(3.19,1.5,1.7,-half,()=>P.panelBox(b,0,0,0,true));fixtures.pendant(b,0,2.45,-.6,tone.brass);b.ball(0xfff0c4,0,2.45,-.6,.09,{f:'glow'});put(g,b);
  const cat=model(k=>P.cat(k,0,0,0));cat.position.set(1.4,0,.6);cat.rotation.y=-.6;g.add(cat);
  return {w,d:dp,h:3.2,wall,group:g,start:[.9,2.4,Math.PI],client:[-.6,-.3,.3],exit:[.9,2.75],lamps:[[0,2.3,-.5]],movers:{cat},tick:t=>{cat.position.x=1.5+Math.sin(t*.28)*.7;cat.rotation.y=Math.cos(t*.28)>0?1.3:-1.3;cat.position.y=Math.abs(Math.sin(t*5))*.012;},
   spots:{down:{stand:[-2.6,-1.5],look:[-2.75,1.2,-2.9]},up:{stand:[.9,-1.5],look:[.86,2.86,-2.9]},panel:{stand:[2.4,1.7],look:[3.15,1.5,1.7]},cat:{stand:[1.4,1.4],look:[1.5,.3,.6]},photo:{stand:[-2.4,-.6],look:[-3.15,1.75,-.6]}},
   solids:[[-.85,-2.45,2.6,1.2],[-2.85,1.6,.4,1],[2.75,-2.3,.5,.5]]};
 },
 laundry(d){
  const wall=alt(d,[0xbcd6e0,0xf1e1ba,0xd3e2cb,0xe8d0d9]),w=6,dp=5.4,g=shell({w,d:dp,h:2.7,floor:['tile',0xdfe3e2,0x9aa3a6,1.4],wall}),b=new Batch();
  P.washer(b,-1.3,-2.68);P.washer(b,-.45,-2.68,true);P.counter(b,1.5,-2.68,1.7,tone.white,tone.oak);b.box(tone.oak,-.85,1.62,-2.55,1.8,.04,.28);b.rod(tone.blue,-1.4,1.76,-2.55,.08,.24,{f:'gloss'});b.rod(tone.orange,-1.15,1.74,-2.55,.075,.2,{f:'gloss'});for(let i=0;i<3;i++)b.box([tone.white,tone.pink,tone.sky][i],-.4,1.68+i*.08,-2.55,.42,.075,.24,{r:.03});
  b.rod(tone.silver,.1,.75,-2.5,.07,1.1,{f:'metal'});if(!d.fixed)for(let i=0;i<7;i++)b.ball(0xb9b4bd,.1+Math.sin(i*2)*.14,.08+.05*(i%2),-2.42+Math.cos(i*2)*.1,.07);
  if(d.fixed){b.rod(tone.coal,-.02,1.15,-2.68,.1,.05,{rx:half});}P.plate(b,-1.78,1.2,-2.69,'outlet');P.panelBox(b,2.55,1.5,-2.69,true);P.windowPane(b,1.35,1.75,-2.69,1.1,.9);if(!d.fixed){const n=lettering('PLUG\nGOES\nHERE?\n- '+(d.who??'Dev'),.34,.4,{fg:'#1b1d21',bg:'#ffe27a',size:.78,weight:700,radius:.03});n.position.set(.42,1.28,-2.685);n.rotation.z=.07;g.add(n);}
  b.at(1.2,.92,-2.35,.2,()=>{b.lathe(0xd9b98a,0,0,0,[[.001,0],[.17,0],[.22,.2],[.2,.2]]);b.ball(tone.white,.03,.2,0,.14,{sy:.6});b.ball(tone.blue,-.08,.22,.06,.09,{sy:.6});});
  b.at(.7,0,-.6,.5,()=>{b.box(tone.red,0,.02,0,.12,.035,.26,{r:.015});b.box(tone.red,.05,.02,.12,.16,.035,.1,{r:.015});});
  P.picture(b,-2.99,1.6,-.6,.6,.5,tone.orange,half);P.plant(b,2.55,1.2,1.0,tone.yellow);P.rug(b,-.6,-1.3,1.8,.9,alt(d,[tone.blue,tone.terracotta,tone.yellow,tone.teal]));put(g,b);
  return {w,d:dp,h:2.7,wall,group:g,start:[.6,2.0,Math.PI],client:[-1.0,.3,.35],exit:[.6,2.4],lamps:[[0,2.4,-1]],
   spots:{wall:{stand:[.35,-1.75],look:[.36,1.25,-2.65]},vent:{stand:[.35,-1.7],look:[.12,.3,-2.5]},panel:{stand:[2.5,-1.7],look:[2.55,1.5,-2.6]},sock:{stand:[.75,.0],look:[.7,.1,-.6]}},
   solids:[[-.87,-2.35,1.75,.75],[1.5,-2.35,1.8,.75],[2.55,1.2,.5,.5]]};
 },
 kitchen(d){
  const wall=alt(d,[0xf3e4c2,0xd4e3e6,0xf2d6cb,0xdde4ce]),cab=alt(d,[tone.sage,tone.deep,tone.terracotta,tone.teal]),w=7.4,dp=5.8,g=shell({w,d:dp,h:2.8,floor:['terrazzo',0xece7dd,0xc9c1b0,2],wall}),b=new Batch();
  P.counter(b,-.7,-2.88,3.6,cab,tone.white);P.stove(b,1.5,-2.88);P.fridge(b,2.65,-2.88,1.85,alt(d,[tone.teal,tone.white,tone.yellow,tone.red]));P.counter(b,-3.38,-1.6,1.9,cab,tone.white,half);
  for(let i=0;i<13;i++)for(let j=0;j<4;j++)b.box((i+j)%2?0xf6f8f8:0xe6eef0,-2.4+i*.28,1.0+j*.15,-2.885,.265,.135,.015,{r:.004,f:'gloss'});
  b.box(tone.silver,-.3,.905,-2.55,.6,.03,.36,{f:'metal'});b.pipe(tone.chrome,[[-.3,.92,-2.78],[-.3,1.24,-2.78],[-.3,1.28,-2.66],[-.3,1.16,-2.56]],.016,{f:'metal'});
  P.plate(b,-1.7,1.17,-2.875);P.plate(b,.45,1.17,-2.875,d.fixed?'gfci':'old');if(!d.fixed)P.tapeBlob(b,.45,1.32,-2.84,.045);if(d.fixed){P.plate(b,-1.05,1.17,-2.875);P.plate(b,-2.25,1.17,-2.875);}
  b.slab(tone.red,-1.75,.92,-2.6,.3,.22,.22,{r:.05,f:'gloss'});b.rod(tone.chrome,-1.25,1.03,-2.6,.09,.22,{top:.07,f:'metal'});b.at(-2.2,.92,-2.6,0,()=>{b.slab(tone.pink,0,0,0,.18,.08,.3,{r:.03,f:'gloss'});b.slab(tone.pink,0,.08,-.1,.12,.24,.12,{r:.03,f:'gloss'});b.box(tone.pink,0,.34,.02,.14,.12,.34,{r:.05,f:'gloss'});b.lathe(tone.chrome,0,.08,.08,[[.001,0],[.08,.01],[.12,.12]],{f:'metal'});});
  b.at(.0,0,.0,0,()=>{b.slab(tone.oak,0,.86,.2,2.1,.07,.95,{r:.02});b.slab(tone.white,0,0,.2,1.8,.86,.7,{r:.02});});b.lathe(tone.white,.35,.93,.25,[[.001,0],[.14,0],[.16,.14],[.15,.14]],{f:'gloss'});b.ball(0xe0b060,.35,1.02,.25,.148,{sy:.3});b.ball(0xa8702e,.36,1.052,.25,.085,{sy:.22});b.rod(tone.wood,.33,1.12,.25,.004,.14);{const f=lettering('RIP',.1,.06,{fg:'#1b1d21',bg:'#ffffff'});f.position.set(.385,1.165,.25);g.add(f);const k=f.clone();k.rotation.y=half;k.position.set(.33,1.165,.2);g.add(k);}
  b.at(-2.3,0,1.4,1.0,()=>{b.rod(tone.black,0,.75,0,.015,1.5);for(let i=0;i<3;i++)b.rod(tone.black,Math.sin(i*2.1)*.15,.12,Math.cos(i*2.1)*.15,.012,.34,{rx:Math.cos(i*2.1)*.9,rz:-Math.sin(i*2.1)*.9});b.ring(0xfff6e4,0,1.62,0,.2,.025,{f:'glow'});b.box(tone.black,0,1.62,0,.08,.15,.012);});
  P.panelBox(b,3.69,1.5,.6,true,.01);b.at(3.69,1.5,.6,-half,()=>P.panelBox(b,0,0,0,true));P.windowPane(b,-3.69,1.75,.6,1.2,1,half);for(const x of [-.5,.5])fixtures.pendant(b,x,2.1,.2,tone.red);for(const x of [-.5,.5])b.ball(0xfff0c4,x,2.08,.2,.07,{f:'glow'});P.picture(b,3.69,1.7,-.9,.6,.8,tone.red,-half);put(g,b);
  return {w,d:dp,h:2.8,wall,group:g,start:[.1,2.2,Math.PI],client:[-1.5,.45,.7],exit:[.1,2.6],lamps:[[-.5,2.0,.2],[.5,2.0,-1.2]],
   spots:{counter:{stand:[-1.5,-1.85],look:[-1.7,1.15,-2.8]},sink:{stand:[.4,-1.85],look:[.45,1.17,-2.8]},panel:{stand:[2.9,.6],look:[3.65,1.5,.6]},souffle:{stand:[1.1,.9],look:[.35,1.05,.25],lift:.8,far:.72},ring:{stand:[-1.5,1.9],look:[-2.3,1.55,1.4],far:1.15}},
   solids:[[-.7,-2.5,3.7,.8],[1.5,-2.5,.8,.8],[2.65,-2.5,.8,.8],[-3.2,-1.6,.8,2],[0,.2,2.1,1],[-2.3,1.4,.35,.35]]};
 },
 taqueria(d){
  const wall=alt(d,[0x2f8f8b,0xc65f45,0x3f6590,0x708a45]),w=7.6,dp=6.2,g=shell({w,d:dp,h:3,floor:['check',0xf3e9d2,0xc9553d,1.3],wall,wains:0xf4c95d}),b=new Batch();
  b.at(-.4,0,-2.2,0,()=>{b.slab(0xd8433b,0,0,0,4.4,.95,.6,{r:.03});for(let i=0;i<11;i++)b.box(i%2?tone.yellow:tone.teal,-2+i*.4,.5,.31,.36,.36,.02,{r:.02,f:'gloss'});b.slab(tone.oak,0,.95,.05,4.6,.06,.8,{r:.02});});
  P.fridge(b,2.75,-3.08,1.7,0xd8433b);P.fridge(b,3.35,-3.08,1.7,tone.white);if(!d.fixed){b.box(tone.white,2.2,.4,-3.06,.3,.05,.06);P.tapeBlob(b,2.2,.52,-3.04,.06);}else P.plate(b,2.2,.5,-3.09);
  b.at(-1.4,0,-3.05,0,()=>{b.slab(tone.chrome,0,0,.3,1.8,.9,.6,{f:'metal'});b.box(tone.coal,0,.92,.3,1.6,.04,.5);for(let i=0;i<5;i++)b.ball([0x7a4a2c,0x8f5a34][i%2],-.6+i*.28,.96,.3,.07,{sy:.4});b.slab(tone.chrome,0,1.75,.25,1.9,.35,.5,{f:'metal',r:.04});});
  for(const x of [-1.7,0,1.7])P.stool(b,x-.4,-1.35,tone.yellow);P.table(b,-2.4,1.1,tone.white);P.table(b,2.2,1.3,tone.white);for(const [x,z] of [[-3.0,1.1],[-1.8,1.1],[1.6,1.3],[2.8,1.3]])P.stool(b,x,z,tone.red);
  for(const [x,c] of [[-1.1,0xd8433b],[-.8,0x3f9a4f],[-.5,0xf0a030]] as const){b.rod(c,x,1.1,-2.1,.05,.18,{f:'gloss'});b.rod(tone.white,x,1.21,-2.1,.02,.05);}b.lathe(0x4a4a4a,.7,1.01,-2.1,[[.001,0],[.1,0],[.13,.07],[.12,.07]]);b.rod(0xc0281c,.7,1.07,-2.1,.11,.01);
  for(let i=0;i<13;i++){b.box([tone.pink,tone.yellow,tone.teal,tone.orange,tone.white][i%5],-3.3+i*.55,2.62-.12*Math.sin(i/12*Math.PI*3)**2,-1.2,.34,.26,.006,{r:0});}b.pipe(tone.white,[[-3.7,2.76,-1.2],[-1.8,2.66,-1.2],[0,2.76,-1.2],[1.8,2.66,-1.2],[3.7,2.76,-1.2]],.008);
  if(d.fixed)b.box(tone.white,0,2.86,-.2,2.2,.08,.36,{r:.03});else{b.box(0xd9d4c6,0,2.93,-.2,2.3,.07,.42,{r:.015,rz:.018});for(const x of [-.12,.12])b.rod(0xfff6cf,0,2.84,-.2+x,.03,2.1,{rz:half,f:'glow'});for(const x of [-1.08,1.08])b.box(0xbfb9a8,x,2.85,-.2,.05,.1,.36,{r:.01});P.tapeBlob(b,.72,2.84,-.08,.045);}
  b.at(3.79,1.5,-.5,-half,()=>P.panelBox(b,0,0,0,true));P.plant(b,-3.4,-1.0,1.3,tone.blue);put(g,b);
  const menu=lettering('TACOS 3  ·  BURRITO 9\nAGUA FRESCA 4\nWe reserve the right\nto call your mother',2.6,1.1,{fg:'#fff',bg:'#1b1d21',radius:.05,size:.66,weight:700});menu.position.set(1.0,1.95,-3.08);g.add(menu);
  return {w,d:dp,h:3,wall,group:g,start:[1,2.4,Math.PI],client:[-.6,-.6,.2],exit:[1,2.8],lamps:[[0,2.7,-.2]],
   spots:{light:{stand:[.3,.2],look:[0,2.8,-.2]},tube:{stand:[-.5,.6],look:[.1,2.86,-.2],lift:-1.2,far:1.15},strip:{stand:[2.2,-1.5],look:[2.2,.5,-3]},panel:{stand:[3.0,-.5],look:[3.75,1.5,-.5]},salsa:{stand:[.75,-1.35],look:[.7,1.08,-2.1],lift:.7,far:.7},sign:{stand:[1.1,-1.3],look:[1.0,1.95,-3.05],far:2.1,lift:.05}},
   solids:[[-.4,-2.2,4.7,.9],[3.05,-2.75,1.4,.75],[-2.4,1.1,1.6,.7],[2.2,1.3,1.6,.7],[-3.4,-1.0,.6,.6],[-2.1,-1.35,.4,.4],[-.4,-1.35,.4,.4]]};
 },
 driveway(d){
  const paint=alt(d,[0xf0e2c4,0xc4d6df,0xe9c9b8,0xcfdcc0]),w=9,dp=8,g=new T.Group(),b=new Batch(),f=surface(16,14,'grass',0x86b85f,0xb4d884,2.4);f.rotation.x=-half;f.position.set(0,-.01,0);g.add(f);const c=surface(4.4,9,'concrete',0xc3bdb2,0x98928a,2.4);c.rotation.x=-half;c.position.set(1.6,.005,.6);g.add(c);
  const wall=surface(16,3.2,'siding',paint,0x9d8e6c,2.2);wall.position.set(0,1.6,-3.6);g.add(wall);b.box(tone.terracotta,0,3.35,-3.35,16,.16,.9,{rx:.3,r:.02});b.box(tone.white,0,3.18,-3.1,16,.12,.06,{r:0});b.box(0xb9ad98,0,.14,-3.57,16,.28,.08,{r:0});
  P.car(b,1.75,1.0,Math.PI,alt(d,[tone.white,tone.red,tone.blue,tone.coal]));P.panelBox(b,-1.7,1.5,-3.58,true,1.15);P.windowPane(b,-3.5,1.75,-3.58,1.4,1.1);P.door(b,3.55,-3.55,0,alt(d,[tone.blue,tone.red,tone.yellow,tone.teal]));P.plant(b,2.6,-3.0,1.2);
  if(d.fixed)b.at(.3,1.4,-3.58,0,()=>{b.box(tone.white,0,0,.08,.3,.46,.14,{r:.06,f:'gloss'});b.box(tone.black,0,.06,.155,.2,.16,.01,{r:.03});b.box(0x5fe08a,0,.17,.157,.1,.012,.006,{r:0,f:'glow'});b.pipe(tone.black,[[0,-.22,.1],[.1,-.7,.3],[.7,-1.3,.9],[1.0,-1.1,1.6],[.95,-.75,1.9]],.022);});else{P.box3(b,.4,0,-2.7,.5,.62,.4,.15);b.box(0xd3c4a2,.3,1.4,-3.57,.3,.46,.01,{r:0});}
  P.gnome(b,-3.0,-1.9);P.tree(b,-4.2,.3,1.1);P.tree(b,5.6,-1.8,1.2);b.ring(0x3f9a4f,-.7,.08,-3.0,.24,.045,{rx:half});b.ring(0x3f9a4f,-.7,.16,-3.0,.22,.045,{rx:half});b.pipe(0x3f9a4f,[[-.5,.05,-2.9],[-.2,.03,-2.2],[-1.0,.03,-1.8],[-1.6,.03,-2.4]],.03);
  for(let i=0;i<9;i++){const x=-4.4+i*.42;b.ball([tone.pink,tone.yellow,tone.white][i%3],x,.24,-3.1+.1*(i%2),.07);b.rod(tone.leaf,x,.1,-3.1+.1*(i%2),.012,.24);}P.fence(b,-6.2,-1.0,5,half);put(g,b);
  return {w,d:dp,h:3.2,wall:paint,out:true,sky:0xa9d6ef,group:g,start:[-1.2,2.9,Math.PI],client:[-1.4,-.4,.4],exit:[-1.2,3.4],lamps:[],
   spots:{panel:{stand:[-1.7,-2.6],look:[-1.7,1.5,-3.5]},wall:{stand:[.3,-2.5],look:[.3,1.4,-3.5]},gnome:{stand:[-2.5,-1.3],look:[-3.0,.35,-1.9]},hose:{stand:[-.8,-2.0],look:[-.7,.2,-3.0]}},
   solids:[[1.75,1.0,1.9,4.1],[-3.0,-1.9,.35,.35],[-4.2,.3,.6,.6],[2.6,-3.0,.5,.5],...(d.fixed?[]:[[.4,-2.75,.5,.4] as [number,number,number,number]])]};
 },
 switchroom(d){
  const w=8,dp=6.4,g=shell({w,d:dp,h:3.2,floor:['concrete',0x9da0a3,0x74787c,2.4],wall:0xcfd2d1,trim:tone.coal}),b=new Batch();
  for(let i=0;i<4;i++)b.at(-1.65+i*1.1,0,-3.18,0,()=>{b.slab(0x9aa3ad,0,.06,.4,1.08,2.2,.8,{r:.015});b.slab(tone.coal,0,0,.4,1.08,.07,.76,{r:0});b.box(0x8b949e,0,1.7,.805,.94,.9,.012,{r:.01});b.box(0x8b949e,0,.65,.805,.94,1.0,.012,{r:.01});b.box(tone.black,-.36,1.2,.82,.03,.16,.03,{r:.008});if(i===0){b.box(tone.black,0,1.85,.82,.5,.3,.02,{r:.01});b.box(0x9ec7a4,0,1.88,.832,.36,.16,.004,{r:0,f:'glow'});}else for(let k=0;k<3;k++){b.box(tone.black,0,2.0-k*.24,.82,.26,.15,.03,{r:.01});b.box(k===1?tone.red:tone.white,.0,2.0-k*.24,.84,.06,.1,.02,{r:.005});}});
  b.box(tone.yellow,0,.008,-1.85,5.0,.012,.09,{r:0});for(const s of [-1,1])b.box(tone.yellow,s*2.5,.008,-2.4,.09,.012,1.2,{r:0});
  b.pipe(tone.steel,[[-3.2,3.1,-3.0],[-3.2,2.7,-3.0],[-1.7,2.6,-2.9],[-1.65,2.3,-2.8]],.07,{f:'metal'});for(let i=0;i<4;i++)b.rod(tone.steel,-1.65+i*1.1,2.75,-2.8,.06,.95,{f:'metal'});
  b.at(d.fixed?3.2:.6,0,d.fixed?1.6:-1.6,.3,()=>{b.slab(tone.yellow,0,.08,0,.42,.36,.56,{r:.05,f:'gloss'});for(const s of [-1,1])for(const k of [-1,1])b.ball(tone.black,s*.15,.05,k*.2,.045);b.rod(tone.wood,.1,.85,-.1,.018,1.4,{rz:-.2});b.ball(0xd8d2c4,.22,.28,-.08,.14,{sy:.5});});
  b.at(-3.0,0,.7,1.1,()=>{b.box(tone.blue,0,.45,.0,.42,.03,.4);b.box(tone.blue,0,.74,-.2,.42,.26,.03);for(const s of [-1,1]){b.box(tone.steel,s*.2,.4,0,.025,.85,.025,{rx:.3,f:'metal'});b.box(tone.steel,s*.2,.25,0,.025,.6,.025,{rx:-.5,f:'metal'});}});P.table(b,-3.2,1.7,tone.cream,.34);b.rod(tone.white,-3.2,.82,1.7,.045,.1);
  P.panelBox(b,0,0,0,true,.01);b.at(3.99,1.5,-.9,-half,()=>P.panelBox(b,0,0,0,true,1.2));put(g,b);
  const w1=lettering('DANGER\nHIGH VOLTAGE',.8,.42,{fg:'#fff',bg:'#d8433b',radius:.08,size:.72});w1.position.set(1.65,.75,-2.36);g.add(w1);const s=lettering('12  ???\n14  NOT 12\n16  Ask Walt\n18  Walt?',.5,.66,{fg:'#1b1d21',bg:'#fffdf4',size:.7,weight:700});s.position.set(3.97,1.55,.0);s.rotation.y=-half;g.add(s);
  return {w,d:dp,h:3.2,wall:0xcfd2d1,group:g,start:[1.2,2.5,Math.PI],client:[-1.4,.0,.3],exit:[1.2,2.9],lamps:[[-1,2.8,-.6],[1.6,2.8,-.6]],
   spots:{board:{stand:[-.6,-1.55],look:[-.4,1.4,-2.4],far:2.0,lift:.1},label:{stand:[3.2,.0],look:[3.95,1.55,.0]},mop:{stand:[1.2,-1.0],look:[.6,.4,-1.6]},chair:{stand:[-2.4,.7],look:[-3.0,.6,.7]}},
   solids:[[0,-2.8,4.5,.85],[-3.0,.7,.5,.5],[-3.2,1.7,.7,.7],...(d.fixed?[[3.2,1.6,.5,.6] as [number,number,number,number]]:[[.6,-1.6,.45,.55] as [number,number,number,number]])]};
 },
 yard(d){
  const paint=alt(d,[0xbcd0c8,0xefdcc0,0xc8cfe0,0xe5c6b8]),w=9,dp=8,g=new T.Group(),b=new Batch(),f=surface(16,14,'grass',0x8dbb62,0xbfdc8c,2.4);f.rotation.x=-half;f.position.y=-.01;g.add(f);const wall=surface(16,3.2,'siding',paint,0x6f8a80,2.0);wall.position.set(0,1.6,-3.6);g.add(wall);
  b.box(0x7a4a3c,0,3.35,-3.35,16,.16,.9,{rx:.3,r:.02});b.box(tone.white,0,3.18,-3.1,16,.12,.06,{r:0});b.box(0xa39b8c,0,.14,-3.57,16,.28,.08,{r:0});
  b.at(.6,0,-3.58,0,()=>{const big=d.fixed;b.box(big?0xb7c0c8:0x7f776c,0,1.45,.08,big?.5:.36,big?1.0:.6,.16,{r:.015,f:big?'gloss':'matte'});if(!big){b.box(0x5f574c,.02,1.38,.165,.3,.4,.01,{r:0});for(let i=0;i<5;i++)b.box(0xa0522d,-.12+i*.06,1.12-.02*i,.167,.03,.05,.004,{r:0});}b.rod(tone.steel,0,2.95,.06,.035,2.2,{f:'metal'});b.ball(tone.steel,0,4.05,.09,.075,{sy:.9,f:'metal'});b.rod(tone.steel,0,4.02,.16,.05,.12,{rx:half+.5,f:'metal'});for(const s of [-1,1])b.rod(tone.white,s*.06,3.78,.12,.028,.07,{f:'gloss'});b.rod(0x9ec3cf,-.55,1.62,.1,.13,.12,{rx:half,f:'gloss'});b.box(tone.steel,-.55,1.55,.05,.34,.5,.1,{r:.02});b.pipe(tone.black,[[0,3.98,.22],[-.08,3.72,.26],[-.06,3.8,.4],[1.2,3.9,2.4],[3.6,4.9,6]],.016);b.pipe(tone.black,[[.04,3.98,.22],[.08,3.7,.26],[.06,3.8,.42],[1.4,4.0,2.4],[3.9,5.0,6]],.016);b.pipe(tone.black,[[.02,3.98,.22],[.02,3.66,.3],[.1,3.86,.45],[1.6,4.1,2.4],[4.2,5.1,6]],.016);b.pipe(0xc8743c,[[.2,.9,.05],[.3,.4,.06],[1.0,.1,.1],[1.5,.12,.2]],.01,{f:'metal'});});
  b.rod(0xb06a34,2.15,.1,-3.3,.025,.3,{f:'metal'});if(!d.fixed)b.ball(0x5fae8a,2.15,.2,-3.3,.05);else b.box(tone.brass,2.15,.2,-3.3,.08,.05,.06,{f:'metal'});
  P.flamingo(b,-2.6,-1.2);P.flamingo(b,-2.0,-1.8);P.windowPane(b,-3.1,1.75,-3.58,1.5,1.1);P.tree(b,4.4,-1.2,1.3);P.tree(b,-5.0,.8,1.1);P.fence(b,6.2,0,7,half,0xc9a274);P.fence(b,-6.4,0,7,half,0xc9a274);
  b.at(3.2,0,1.2,-.4,()=>{b.slab(tone.wood,0,.68,0,1.5,.05,.7);for(const s of [-1,1]){b.slab(tone.wood,0,.38,s*.6,1.5,.045,.28);b.box(tone.wood,s*.6,.34,0,.07,.7,1.2,{r:.01});}});P.box3(b,1.7,0,-2.3,.6,.9,.5,.1);P.plant(b,-1.2,-3.1,1.1,tone.blue);put(g,b);
  return {w,d:dp,h:3.2,wall:paint,out:true,sky:0xa4d3f0,group:g,start:[-.4,2.9,Math.PI],client:[-1.2,-.5,.35],exit:[-.4,3.4],lamps:[],
   spots:{panel:{stand:[.6,-2.5],look:[.6,1.45,-3.5]},old:{stand:[.2,-2.4],look:[.5,1.42,-3.5],far:1.1},rod:{stand:[2.2,-2.4],look:[2.15,.2,-3.3]},drop:{stand:[1.5,-1.2],look:[.85,3.62,-3.2],lift:-1.7,far:1.9},flamingo:{stand:[-2.1,-.6],look:[-2.6,.7,-1.2]}},
   solids:[[3.2,1.2,1.7,1.5],[1.7,-2.3,.6,.5],[4.4,-1.2,.6,.6],[-2.6,-1.2,.3,.3],[-2.0,-1.8,.3,.3],[-1.2,-3.1,.5,.5]]};
 },
 larrys(d){
  const w=7.6,dp=6.2,g=shell({w,d:dp,h:2.8,floor:['plank',0xa5764a,0x4f3520,1.8],wall:0xf7c7d6,wains:0xe58fb0}),b=new Batch();
  P.sofa(b,.3,-3.0,2.1,0xb8437a);P.tv(b,-3.3,.3,half,0xf5a8c8);P.floorLamp(b,1.85,-2.7,d.fixed?tone.cream:tone.pink);P.plate(b,2.35,.5,-3.09,d.fixed?'gfci':'old');P.rug(b,.2,-.6,2.6,1.9,0x7a4d86,tone.pink);P.table(b,.3,-1.2,tone.walnut,.4);
  if(!d.fixed){for(let i=0;i<5;i++)P.tapeBlob(b,-2.9+i*1.25,1.9+.12*Math.sin(i*2),-3.05,.05);b.pipe(tone.orange,[[-3.5,2.2,-3.05],[-2.0,1.9,-3.05],[-.6,2.0,-3.05],[.9,1.85,-3.05],[2.2,1.95,-3.05],[2.4,.6,-3.05]],.014);P.strips(b,1.5,.0,-2.2);b.ball(tone.pink,-1.9,.32,-2.3,.32,{f:'gloss'});for(let i=0;i<6;i++)b.ring(0xe06d9f,-1.9,.32,-2.3,.305,.026,{rx:i*.52,ry:i*.9,f:'gloss'});}
  P.picture(b,-1.2,1.75,-3.09,.9,.6,tone.yellow);P.picture(b,.4,1.8,-3.09,.6,.76,0xf0b088);P.plant(b,3.3,-2.6,.9,tone.pink);
  b.at(3.4,0,.2,-half,()=>{b.slab(tone.walnut,0,0,.2,1.3,.9,.4,{r:.02});b.rod(tone.brass,0,.98,.2,.1,.16,{top:.05,f:'metal'});b.lathe(tone.brass,0,1.05,.2,[[.03,0],[.05,.1],[.13,.2],[.14,.32]],{f:'metal'});b.ring(tone.pink,0,1.14,.2,.06,.02,{rx:half});});
  b.at(3.79,1.6,1.6,-half,()=>{P.panelBox(b,0,0,0,true);if(!d.fixed){b.rod(tone.brass,.07,-.03,.115,.032,.014,{rx:half,f:'metal'});P.tapeBlob(b,-.1,.13,.12,.045);}});P.windowPane(b,-3.79,1.75,1.7,1.2,1,half);fixtures.pendant(b,.2,2.2,-.6,0xb8437a);b.ball(0xfff0c4,.2,2.18,-.6,.07,{f:'glow'});put(g,b);
  const t=lettering('HALF PRICE\nFULL POWER',1.0,.42,{fg:'#fff',bg:'#b8437a',radius:.1});t.position.set(2.75,1.85,-3.08);g.add(t);
  return {w,d:dp,h:2.8,wall:0xf7c7d6,group:g,start:[1.0,2.4,Math.PI],client:[-.6,.2,.3],exit:[1.0,2.8],lamps:[[.2,2.1,-.6],[1.85,1.6,-2.4]],
   spots:{lamp:{stand:[2.1,-1.9],look:[1.92,1.15,-2.8],far:1.55},fuse:{stand:[3.0,1.3],look:[3.75,1.6,1.6]},ball:{stand:[-1.7,-1.5],look:[-1.9,.4,-2.3]},trophy:{stand:[2.7,.2],look:[3.4,1.2,.2]},panel:{stand:[3.0,1.7],look:[3.75,1.6,1.6]}},
   solids:[[.3,-2.6,2.2,1],[-3.45,.3,.5,1.6],[1.85,-2.7,.4,.4],[.3,-1.2,.85,.85],[3.3,-2.6,.5,.5],[3.5,.2,.5,1.4],...(d.fixed?[]:[[-1.9,-2.3,.7,.7] as [number,number,number,number]])]};
 }
};
export const setRoom=(room:Room,d:Dress)=>rooms[room](d);
