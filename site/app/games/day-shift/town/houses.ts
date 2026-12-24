// Los Angeles, a building at a time: Spanish bungalows, craftsman porches, stucco apartments on
// skinny posts, storefronts with parapets, brick lofts and glass towers. `raise` is what you see
// from down the street. `finish` adds everything you notice from the sidewalk.
import {dice,M,Mason,S,W,type P} from './mason';
import {raised,type Site} from '../infill';
import {art,type Panel} from './art';

const stucco=[0xf1e4cd,0xefcba6,0xe5a98f,0xc3d6c0,0xf0d695,0xf4efe4,0xd58a62,0xb4cbd3,0xb7bf9e,0xdcb68f,0xe8c3bd,0xf3ead6];
const board=[0x8fa39a,0x6f8a94,0xd9c79f,0xa8563f,0x7f8f6a,0xe9e2d2,0x5d6d78,0xc99a5b],bricks=[0x9c4f3a,0x8a4636,0xa9674a,0xb98a68,0x7d4a3c];
const clay=0xc4623c,slate=[0x6a6660,0x7b6a58,0x5c6464,0x8a7a66],white=0xf2ece0,iron=0x23262b,concrete=0xb9b0a2,wood=0x8a5a3a;
type Sides={f?:number[];k?:number[];l?:number[];r?:number[]};
/** One flat wall, left to right as you face it. The pattern is [window design, columns, floors, skin]. */
export function wall(b:Mason,x0:number,z0:number,x1:number,z1:number,y0:number,y1:number,col:number,pat:readonly number[]=[0,1,1,0],seed=0,ao:[number,number,number,number]=[1,1,1,1]){
 const [design,cols,floors,skin]=pat,len=Math.hypot(x1-x0,z1-z0);
 b.quad([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0],col,M.wall,{u:[0,0,cols,0,cols,floors,0,floors],s:[Math.min(255,Math.round(len/cols*16)),Math.min(255,Math.round((y1-y0)/floors*16)),design*8+(skin??0),seed&255],ao});
}
function shell(b:Mason,x0:number,x1:number,z0:number,z1:number,y0:number,y1:number,col:number,s:Sides,seed:number,skip=''){
 const no=[0,1,1,0];
 if(!skip.includes('f'))wall(b,x0,z1,x1,z1,y0,y1,col,s.f??no,seed);if(!skip.includes('r'))wall(b,x1,z1,x1,z0,y0,y1,col,s.r??no,seed+31);
 if(!skip.includes('k'))wall(b,x1,z0,x0,z0,y0,y1,col,s.k??no,seed+67);if(!skip.includes('l'))wall(b,x0,z0,x0,z1,y0,y1,col,s.l??no,seed+97);
}
/** A pitched roof with real eaves. The ridge runs along x or z. */
function gable(b:Mason,x0:number,x1:number,z0:number,z1:number,y:number,rise:number,along:'x'|'z',over:number,col:number,kind:number,end:number,skin:number=S.stucco,seed=0){
 const t=.13,q=(a:P,c:P,d:P,e:P,k:number,kd:number,ao=1)=>b.quad(a,c,d,e,k,kd,{ao});
 if(along==='x'){
  const m=(z0+z1)/2,half=(z1-z0)/2,s=rise/half,yo=y-over*s,a=x0-over*.7,c=x1+over*.7,top=y+rise;
  q([a,yo+t,z1+over],[c,yo+t,z1+over],[c,top+t,m],[a,top+t,m],col,kind);q([c,yo+t,z0-over],[a,yo+t,z0-over],[a,top+t,m],[c,top+t,m],col,kind);
  q([a,yo,z1+over],[c,yo,z1+over],[c,yo+t,z1+over],[a,yo+t,z1+over],white,0);q([c,yo,z0-over],[a,yo,z0-over],[a,yo+t,z0-over],[c,yo+t,z0-over],white,0);
  q([c,yo,z1+over],[a,yo,z1+over],[a,top,m],[c,top,m],0x9a8f80,0,.45);q([a,yo,z0-over],[c,yo,z0-over],[c,top,m],[a,top,m],0x9a8f80,0,.45);
  for(const [x,n] of [[a,-1],[c,1]] as const){const f=(z:number,yy:number):P=>[x,yy,z];if(n>0){q(f(z1+over,yo),f(m,top),f(m,top+t),f(z1+over,yo+t),white,0);q(f(m,top),f(z0-over,yo),f(z0-over,yo+t),f(m,top+t),white,0);}else{q(f(m,top),f(z1+over,yo),f(z1+over,yo+t),f(m,top+t),white,0);q(f(z0-over,yo),f(m,top),f(m,top+t),f(z0-over,yo+t),white,0);}}
  const g=(x:number,n:number)=>{const s4:[number,number,number,number]=[Math.round((z1-z0)*16)&255,Math.round(rise*16),skin,seed&255];b.quad(n>0?[x,y,z1]:[x,y,z0],n>0?[x,y,z0]:[x,y,z1],[x,top,m],[x,top,m],end,M.wall,{u:[0,0,1,0,.5,1,.5,1],s:s4,n:[n,0,0]});};g(x0,-1);g(x1,1);
 }else{
  const m=(x0+x1)/2,half=(x1-x0)/2,s=rise/half,yo=y-over*s,a=z0-over*.7,c=z1+over*.7,top=y+rise;
  q([x1+over,yo+t,c],[x1+over,yo+t,a],[m,top+t,a],[m,top+t,c],col,kind);q([x0-over,yo+t,a],[x0-over,yo+t,c],[m,top+t,c],[m,top+t,a],col,kind);
  q([x1+over,yo,c],[x1+over,yo,a],[x1+over,yo+t,a],[x1+over,yo+t,c],white,0);q([x0-over,yo,a],[x0-over,yo,c],[x0-over,yo+t,c],[x0-over,yo+t,a],white,0);
  q([x1+over,yo,a],[x1+over,yo,c],[m,top,c],[m,top,a],0x9a8f80,0,.45);q([x0-over,yo,c],[x0-over,yo,a],[m,top,a],[m,top,c],0x9a8f80,0,.45);
  q([x0-over,yo,c],[m,top,c],[m,top+t*1.6,c],[x0-over,yo+t*1.6,c],white,0);q([m,top,c],[x1+over,yo,c],[x1+over,yo+t*1.6,c],[m,top+t*1.6,c],white,0);
  q([m,top,a],[x0-over,yo,a],[x0-over,yo+t*1.6,a],[m,top+t*1.6,a],white,0);q([x1+over,yo,a],[m,top,a],[m,top+t*1.6,a],[x1+over,yo+t*1.6,a],white,0);
  const g=(z:number,n:number)=>{const s4:[number,number,number,number]=[Math.round((x1-x0)*16)&255,Math.round(rise*16),skin,seed&255];b.quad(n>0?[x0,y,z]:[x1,y,z],n>0?[x1,y,z]:[x0,y,z],[m,top,z],[m,top,z],end,M.wall,{u:[0,0,1,0,.5,1,.5,1],s:s4,n:[0,0,n]});};g(z0,-1);g(z1,1);
 }
}
function hip(b:Mason,x0:number,x1:number,z0:number,z1:number,y:number,rise:number,over:number,col:number,kind:number){
 const w=x1-x0,d=z1-z0,t=.13,wide=w>d,h=(wide?d:w)/2,s=rise/h,yo=y-over*s,mx=(x0+x1)/2,mz=(z0+z1)/2,r=Math.max(.02,Math.abs(w-d)/2),A:P=wide?[mx-r,y+rise+t,mz]:[mx,y+rise+t,mz-r],B:P=wide?[mx+r,y+rise+t,mz]:[mx,y+rise+t,mz+r],a=x0-over,c=x1+over,e=z0-over,f=z1+over,Y=yo+t;
 if(wide){b.quad([a,Y,f],[c,Y,f],B,A,col,kind);b.quad([c,Y,e],[a,Y,e],A,B,col,kind);b.tri([c,Y,f],[c,Y,e],B,col,kind);b.tri([a,Y,e],[a,Y,f],A,col,kind);}
 else{b.tri([a,Y,f],[c,Y,f],B,col,kind);b.tri([c,Y,e],[a,Y,e],A,col,kind);b.quad([c,Y,f],[c,Y,e],A,B,col,kind);b.quad([a,Y,e],[a,Y,f],B,A,col,kind);}
 for(const [p,q] of [[[a,f],[c,f]],[[c,f],[c,e]],[[c,e],[a,e]],[[a,e],[a,f]]])b.quad([p[0],yo,p[1]],[q[0],yo,q[1]],[q[0],Y,q[1]],[p[0],Y,p[1]],white);
 b.quad([a,yo,e],[c,yo,e],[c,yo,f],[a,yo,f],0x9a8f80,0,{ao:.4});
}
/** A flat roof behind a low wall. */
function lid(b:Mason,x0:number,x1:number,z0:number,z1:number,y:number,rim:number,col:number,cap:number,roof=0xc9c0b2){
 const t=.2,top=y+rim;
 b.quad([x0+t,y,z1-t],[x1-t,y,z1-t],[x1-t,y,z0+t],[x0+t,y,z0+t],roof,M.flat,{ao:.86});
 for(const [p,q] of [[[x1,z1],[x0,z1]],[[x0,z1],[x0,z0]],[[x0,z0],[x1,z0]],[[x1,z0],[x1,z1]]]){const n=(v:number,c:number)=>v===(c?x1:x0)?0:0;void n;const ix=(v:number)=>v===x0?x0+t:x1-t,iz=(v:number)=>v===z0?z0+t:z1-t;b.quad([ix(p[0]),y,iz(p[1])],[ix(q[0]),y,iz(q[1])],[ix(q[0]),top,iz(q[1])],[ix(p[0]),top,iz(p[1])],col,0,{ao:.7});b.quad([q[0],top,q[1]],[p[0],top,p[1]],[ix(p[0]),top,iz(p[1])],[ix(q[0]),top,iz(q[1])],cap);}
}
const panel=(b:Mason,a:P,c:P,d:P,e:P,p:Panel,glow=1)=>b.quad(a,c,d,e,0xffffff,M.art,{u:[p[0],p[1],p[2],p[1],p[2],p[3],p[0],p[3]],ao:glow});
export const board3=panel;

type Plan={r:()=>number;W:number;D:number;h:number;body:number;trim:number};
const start=(l:Site):Plan=>{const r=dice(l.seed*7+l.style+Math.round(l.x*3+l.z*5));return {r,W:l.w,D:l.d,h:l.h,body:stucco[Math.floor(r()*stucco.length)],trim:[white,0x6d4b36,0x2f5a63,0x7c3b2f,0xe8dcc2][Math.floor(r()*5)]};};

// ---------------------------------------------------------------- houses
type HousePlan=Plan&{type:number;y:number;front:number;door:number;roof:number;floors:number};
function housePlan(l:Site):HousePlan{const p=start(l),type=l.style%5,floors=l.h>5.6?2:1;return {...p,type,floors,y:floors*2.55+.25,front:p.D/2-(type===3?.9:1.45),door:(p.r()<.5?-1:1)*(p.W*.5-1.7)*p.r()*.7,roof:slate[Math.floor(p.r()*4)]};}
/** The front edge of a porch roof, for hanging things on. */
export function porch(l:Site){const {type,y,D:d,W:w}=housePlan(l);return {x:w/2-.12,y:y-[.16,.10,.20,.04,.24][type],z:d/2+[.40,.46,.10,.32,.46][type]};}
function house(l:Site,b:Mason){
 const p=housePlan(l),{W:w,D:d,y,front:f,type,door,r}=p,x=w/2,k=l.seed,skin=type===1||type===4?S.siding:S.stucco,col=skin===S.siding?board[Math.floor(r()*board.length)]:p.body,win=type===0||type===2?W.arch:type===3?W.slider:W.sash,cols=(n:number)=>Math.max(1,Math.round(n/2.3));
 b.box(0,0,(f+d/2)/2,w,.16,d/2-f,concrete,{ao:.9});
 // The front wall leaves room for the door.
 const dl=door-.85,dr=door+.85;shell(b,-x,x,-d/2,f,0,y,col,{k:[win,cols(w),p.floors,skin],l:[win,cols(f+d/2),p.floors,skin],r:[win,cols(f+d/2),p.floors,skin]},k,'f');
 if(dl+x>.4)wall(b,-x,f,dl,f,0,y,col,[win,cols(dl+x),p.floors,skin],k);if(x-dr>.4)wall(b,dr,f,x,f,0,y,col,[win,cols(x-dr),p.floors,skin],k+9);
 wall(b,dl,f,dr,f,0,2.7,col,[W.door,1,1,skin],k);if(y>2.75)wall(b,dl,f,dr,f,2.7,y,col,[p.floors>1?win:0,1,1,skin],k);
 if(type===0){hip(b,-x,x,-d/2,d/2,y,1.05+w*.05,.42,clay,M.tile);}
 else if(type===1){gable(b,-x,x,-d/2,d/2,y,w*.23,'z',.55,p.roof,M.shingle,col,skin,k);}
 else if(type===2){gable(b,-x,x,-d/2,d/2-.25,y,d*.2,'x',.38,clay,M.tile,col,skin,k);}
 else if(type===3){b.box(0,y,-.05,w+.9,.24,d+.7,0xe9e2d2,{topKind:M.flat,top:0xd6cfc0,skip:''});b.box(-x*.3,y+.24,-d*.16,w*.42,.75,d*.42,col,{topKind:M.flat});}
 else{gable(b,-x,x,-d/2,d/2,y,d*.21,'x',.5,p.roof,M.shingle,col,skin,k);}
 // The porch has a ceiling. From the welcome mat you would notice.
 if(type!==3)b.quad([-x,y,f],[x,y,f],[x,y,d/2],[-x,y,d/2],0xe4ddce,0,{ao:.55,n:[0,-1,0]});
 // Porch posts.
 const n=type===1?2:type===3?2:3;for(let i=0;i<n;i++){const px=-x+.32+(w-.64)*i/(n-1);if(Math.abs(px-door)<.75)continue;
  if(type===1){b.box(px,.16,d/2-.34,.5,1.02,.5,0x9b8f82,{kind:M.wall});b.drum(px,1.16,d/2-.34,.21,.14,y-1.2,4,white,{turn:Math.PI/4,cap:false});}
  else if(type===3)b.rod([px,0,d/2-.1],[px,y,d/2-.1],.045,iron);
  else{b.drum(px,.16,d/2-.35,.19,.15,y-.16-(type===2?.0:.05),9,type===0?p.body:white,{cap:false});b.box(px,.16,d/2-.35,.5,.2,.5,p.body);}}
 if(type!==3){const cx=(door>0?-1:1)*(x-.75),top=y+(type===1?w*.23:d*.2)+.9;b.box(cx,y-.4,-d*.12,.62,top-y+.4,.7,type===0||type===2?p.body:0x9c5a44,{kind:M.wall});b.box(cx,top,-d*.12,.8,.14,.88,type===0||type===2?clay:0x7a4636);}
}
function houseTrim(l:Site,b:Mason){
 const p=housePlan(l),{D:d,front:f,door,y,type,r}=p;
 // Steps, a mat, a light by the door, a number and a pot that somebody waters.
 b.box(door,0,d/2+.22,1.5,.09,.44,concrete);b.box(door,.16,f+.42,.86,.025,.5,0x6b4a33);
 b.box(door+1.02,1.72,f+.05,.13,.26,.12,iron);b.box(door+1.02,1.76,f+.12,.09,.17,.03,0xffd9a0,{kind:M.lamp});b.drum(door+.38,1.1,f+.03,.035,.035,.035,6,0xd9b45c,{kind:M.metal});
 const pot=(x:number,z:number,k:number)=>{b.drum(x,.16,z,.15*k,.22*k,.34*k,9,clay);b.blob(x,.16+.56*k,z,.3*k,.32*k,.3*k,r()<.5?0x5c8a4a:0x7a9a3c,{kind:M.leaf,n:8});if(r()<.5)for(let i=0;i<4;i++)b.blob(x+(r()-.5)*.4*k,.16+(.6+.25*r())*k,z+(r()-.5)*.4*k,.07,.07,.07,[0xf05a7a,0xffc83a,0xffffff,0xb06ad0][Math.floor(r()*4)],{n:5});};
 pot(door-1.15,f+.45,1);if(r()<.6)pot(door+1.3,f+.75,.8);
 if(r()<.5){const x=(door>0?-1:1)*(p.W/2-1.5);b.box(x,.5,f+.55,1.3,.07,.46,wood,{kind:M.wood});b.box(x,.57,f+.34,1.3,.46,.06,wood);for(const s of [-1,1])b.box(x+s*.55,.16,f+.55,.07,.34,.4,wood);}
 if(type===1){b.box(0,y+.1,d/2+.42,p.W*.5,.1,.1,white);for(let i=-3;i<=3;i++)b.box(i*.5,y+.2,d/2+.42,.05,Math.max(.1,p.W*.2-Math.abs(i)*.24),.05,white);}
 // Gutters, a meter and a panel. Of course there is a panel.
 const side=door>0?-1:1,x=side*(p.W/2+.06);b.box(x,1.0,-.6,.12,.62,.42,0x9aa1a5,{kind:M.metal});b.rod([x,1.62,-.6],[x,y+.55,-.6],.035,0x9aa1a5,{kind:M.metal});b.drum(x,1.72,-.95,.0,.0,.01,3,iron);b.box(x,1.1,-1.15,.13,.34,.26,0xb8bdc0,{kind:M.metal});b.rod([side*(p.W/2+.05),0,f-.1],[side*(p.W/2+.05),y,f-.1],.045,white);
}

// ---------------------------------------------------------------- stucco apartments
function flatsPlan(l:Site){const p=start(l),floors=Math.max(2,Math.round(l.h/2.75)),up=raised(l);return {...p,floors,up,fh:p.h/floors,back:up?p.D/2-2.5:p.D/2,accent:[0x2f6f78,0xd8703c,0x7b3f56,0xe2b13c,0x3a4c63,0x9fb8a0][Math.floor(p.r()*6)]};}
function flats(l:Site,b:Mason){
 const p=flatsPlan(l),{W:w,D:d,h,fh,floors,up,back}=p,x=w/2,k=l.seed,c=(n:number)=>Math.max(2,Math.round(n/2.5)),win=l.style%3===0?W.sash:W.slider;
 if(up){
  shell(b,-x,x,-d/2,back,0,fh,p.body,{f:[W.garage,Math.max(1,Math.round(w/3.2)),1,0],k:[win,c(w),1,0],l:[win,c(back+d/2),1,0],r:[win,c(back+d/2),1,0]},k);
  b.quad([-x,fh,back],[x,fh,back],[x,fh,d/2],[-x,fh,d/2],0xd9cfc0,0,{ao:.4,n:[0,-1,0]});b.quad([-x,fh,d/2],[x,fh,d/2],[x,fh,back],[-x,fh,back],0xd9cfc0,0,{ao:.4,n:[0,-1,0]});
  shell(b,-x,x,-d/2,d/2,fh,h,p.body,{f:[win,Math.max(1,Math.round(w/4.4)),floors-1,0],k:[win,c(w),floors-1,0],l:[win,c(d),floors-1,0],r:[win,c(d),floors-1,0]},k+3);
  const n=Math.max(2,Math.round(w/3.2));for(let i=0;i<=n;i++)b.drum(-x+.2+(w-.4)*i/n,0,d/2-.22,.075,.075,fh,7,p.accent,{cap:false,kind:M.metal});
  b.box(0,-.01,(back+d/2)/2,w-.3,.02,d/2-back,0x8f8a84,{topKind:M.flat});
 }else{
  shell(b,-x,x,-d/2,d/2,0,h,p.body,{f:[win,c(w),floors,0],k:[win,c(w),floors,0],l:[win,c(d),floors,0],r:[win,c(d),floors,0]},k);
  wall(b,-.75,d/2+.03,.75,d/2+.03,0,2.5,p.body,[W.door,1,1,0],k);
 }
 lid(b,-x,x,-d/2,d/2,h-.34,.34,p.body,white);
}
function flatsTrim(l:Site,b:Mason){
 const p=flatsPlan(l),{W:w,D:d,h,fh,up,r}=p,x=w/2,z=d/2;
 // The name goes on in script, next to a star. It is the law.
 const y=up?fh+.42:h-1.15,s=art.names[l.seed%art.names.length],sw=Math.min(w*.62,3.6),sx=(r()<.5?-1:1)*(x-sw/2-.35);panel(b,[sx-sw/2,y,z+.06],[sx+sw/2,y,z+.06],[sx+sw/2,y+sw*.25,z+.06],[sx-sw/2,y+sw*.25,z+.06],s,.6);
 const cx=-Math.sign(sx)*(x-1.0),cy=up?fh+(h-fh)*.62:h-1.5;for(let i=0;i<8;i++){const a=i*Math.PI/8,q=i%2?.36:.62;b.rod([cx-Math.cos(a)*q,cy-Math.sin(a)*q,z+.1],[cx+Math.cos(a)*q,cy+Math.sin(a)*q,z+.1],.022,p.accent,{kind:M.metal,n:4});}b.blob(cx,cy,z+.12,.12,.12,.08,0xf6d27a,{kind:M.lamp,n:7});
 b.box(0,h-.02,0,w+.16,.1,d+.16,p.accent,{skip:'b'});
 // Window units that hum all summer, and pipes up the side.
 for(const q of [-1,1])for(let i=0;i<3;i++)if(r()<.62){const f=Math.floor(r()*p.floors),zz=-z+1.4+r()*(d-2.8);b.box(q*(x+.2),f*fh+.85,zz,.42,.42,.62,0xd8d4cb,{ao:.95});b.box(q*(x+.42),f*fh+.9,zz,.02,.32,.5,0x6f7072);}
 b.rod([x+.05,0,-z+.5],[x+.05,h+.4,-z+.5],.05,0xc9c4ba);for(let i=0;i<3;i++)b.drum((r()-.5)*w*.7,h-.34,(r()-.5)*d*.7,.09,.09,.6,6,0x9aa1a5,{kind:M.metal});
 b.box(x*.35,h-.3,-z*.3,1.3,.8,1.1,0xb9bdbe,{kind:M.metal});b.drum(x*.35,h+.5,-z*.3,.4,.4,.05,10,iron);
 if(!up){b.box(0,2.55,z+.55,2.1,.12,1.2,p.accent,{skip:''});for(const q of [-.9,.9])b.rod([q,0,z+1.05],[q,2.55,z+1.05],.04,iron);b.box(0,0,z+.4,1.8,.1,.8,concrete);
  for(let f=1;f<p.floors;f++){const by=f*fh+.28;for(const q of [-1,1]){const bx=q*w*.27;b.box(bx,by-.1,z+.42,1.9,.1,.9,concrete,{skip:''});b.box(bx,by+.82,z+.85,1.9,.05,.05,iron);for(let i=0;i<=9;i++)b.box(bx-.92+i*.204,by,z+.85,.025,.84,.025,iron);for(const e of [-1,1])b.box(bx+e*.93,by+.82,z+.44,.05,.05,.85,iron);if(r()<.5)b.blob(bx+(r()-.5)*1.3,by+.3,z+.5,.26,.34,.24,0x5c8a4a,{kind:M.leaf,n:7});}}}
}

// ---------------------------------------------------------------- shops
function shopPlan(l:Site){const p=start(l),two=l.h>5.6,skin=l.style===4||l.style===1?S.brick:l.style===5?S.panel:S.stucco,body=skin===S.brick?bricks[Math.floor(p.r()*bricks.length)]:p.body,cols=Math.max(1,Math.round(p.W/3.1));return {...p,body,skin,two,cols,name:(l.seed*7+l.style*3)%art.shops.length,awn:p.r()<.62,rim:.45+p.r()*.5};}
function shop(l:Site,b:Mason){
 const p=shopPlan(l),{W:w,D:d,h,skin,two,cols}=p,x=w/2,z=d/2,k=l.seed,g=3.15,win=skin===S.brick?W.deco:W.sash;
 wall(b,-x,z,x,z,0,g,p.body,[W.store,cols,1,skin],k);wall(b,-x,z,x,z,g,h,p.body,[two?win:0,Math.max(2,Math.round(w/2)),1,skin],k+5);
 shell(b,-x,x,-z,z,0,h,p.body,{r:[two?win:0,Math.max(1,Math.round(d/3)),2,skin],l:[two?win:0,Math.max(1,Math.round(d/3)),2,skin],k:[W.sash,Math.max(1,Math.round(w/3)),two?2:1,skin]},k,'f');
 lid(b,-x,x,-z,z,h-.2,.2+p.rim,p.body,skin===S.brick?0xcabda8:white);
 // The wall in front rises a little higher than the roof, the way it does on every old boulevard.
 wall(b,-x,z,x,z,h,h+p.rim,p.body,[0,1,1,skin],k);wall(b,x,z,x,-z,h,h+p.rim,p.body,[0,1,1,skin],k);wall(b,-x,-z,-x,z,h,h+p.rim,p.body,[0,1,1,skin],k);wall(b,x,-z,-x,-z,h,h+p.rim,p.body,[0,1,1,skin],k);
 const y=two?g+.02:Math.min(h-.35,3.3),sw=Math.min(w*.74,5.4),sh=Math.min(sw*.2,two?.62:h+p.rim-y-.12);b.box(0,y-.05,z+.09,sw+.16,sh+.1,.14,0x2a2c30,{skip:'k'});panel(b,[-sw/2,y,z+.17],[sw/2,y,z+.17],[sw/2,y+sh,z+.17],[-sw/2,y+sh,z+.17],art.shops[p.name]);
 if(l.style===3||l.style===0){b.box(0,h+p.rim,z-.12,w*.42,.5,.26,p.body);b.box(0,h+p.rim+.5,z-.12,w*.45,.08,.34,white);}
}
function shopTrim(l:Site,b:Mason){
 const p=shopPlan(l),{W:w,D:d,h,r,cols}=p,x=w/2,z=d/2,c1=[0xc94034,0x2b7fbd,0x2f7f5b,0xe08a2c,0x3b3f46,0x9b3f63][l.seed%6],pitch=w/cols;
 if(p.awn)for(let i=0;i<cols;i++){const m=-x+pitch*(i+.5),n=8,a=pitch*.92;for(let j=0;j<n;j++){const u0=m-a/2+a*j/n,u1=u0+a/n,k=j%2?0xf7f1e4:c1;b.quad([u0,2.42,z+1.0],[u1,2.42,z+1.0],[u1,2.95,z+.04],[u0,2.95,z+.04],k);b.quad([u1,2.40,z+1.0],[u0,2.40,z+1.0],[u0,2.93,z+.04],[u1,2.93,z+.04],k,0,{ao:.45});b.quad([u0,2.2,z+1.0],[u1,2.2,z+1.0],[u1,2.42,z+1.0],[u0,2.42,z+1.0],k);}}
 else b.box(0,2.86,z+.38,w*.96,.12,.76,0x3a3d42,{skip:''});
 // A real door in the middle bay, a sandwich board, and somebody's plants.
 const m=-x+pitch*(Math.floor(cols/2)+.5);b.box(m-.55,0,z+.05,.08,2.25,.1,0x1d1f22);b.box(m+.55,0,z+.05,.08,2.25,.1,0x1d1f22);b.box(m,2.2,z+.05,1.18,.08,.1,0x1d1f22);b.rod([m+.38,.8,z+.13],[m+.38,1.4,z+.13],.022,0xd5d9dc,{kind:M.metal});b.box(m,0,z+.35,1.3,.02,.6,0x4a4038);
 if(r()<.6){const q=m+(r()<.5?-1:1)*1.5;b.quad([q-.28,.02,z+1.02],[q+.28,.02,z+1.02],[q+.28,.92,z+.86],[q-.28,.92,z+.86],0x26292d);b.quad([q+.28,.02,z+.62],[q-.28,.02,z+.62],[q-.28,.92,z+.80],[q+.28,.92,z+.80],0x26292d);b.quad([q-.22,.3,z+.978],[q+.22,.3,z+.978],[q+.22,.8,z+.892],[q-.22,.8,z+.892],0xf4ecd9);}
 for(const e of [-1,1])if(r()<.55){const q=e*(x-.42);b.box(q,0,z+.36,.52,.46,.52,0x6b5a4a);b.blob(q,.78,z+.36,.34,.42,.34,[0x4c7f45,0x88a840,0x2f6b4f][Math.floor(r()*3)],{kind:M.leaf,n:8});}
 // Lights over the sign, conduit, a vent and the air conditioner that Jo keeps getting called about.
 for(let i=-1;i<=1;i++){const q=i*w*.27,y=Math.min(h-.05,4.2);b.rod([q,y,z],[q,y+.12,z+.5],.02,iron);b.drum(q,y,z+.5,.12,.05,.12,8,iron);b.box(q,y-.02,z+.5,.12,.02,.12,0xffe2ae,{kind:M.lamp,skip:''});}
 b.box(x*.3,h-.18,-z*.25,1.5,.85,1.2,0xb4b9bb,{kind:M.metal});b.drum(x*.3,h+.67,-z*.25,.45,.45,.05,12,iron);b.box(x*.3,h-.18,-z*.25+.62,1.2,.5,.02,0x6f7375);b.drum(-x*.45,h-.2,z*.2,.13,.13,.7,8,0x9aa1a5,{kind:M.metal});b.box(-x*.45,h-.18,-z*.4,.7,.4,.7,0xa9a498);
 for(const e of [-1,1]){b.rod([e*(x+.05),.2,-z*.55],[e*(x+.05),h,-z*.55],.04,0xa3a8aa,{kind:M.metal});b.box(e*(x+.09),1.1,-z*.55,.16,.6,.42,0x8f979b,{kind:M.metal});}
}

// ---------------------------------------------------------------- lofts and towers
function loftPlan(l:Site){const p=start(l),floors=Math.max(2,Math.round((l.h-3.4)/2.7));return {...p,floors,body:l.style%3===2?0xcbb79a:bricks[Math.floor(p.r()*bricks.length)],skin:l.style%3===2?S.panel:S.brick,g:3.5,name:(l.seed*5+3)%art.shops.length};}
function loft(l:Site,b:Mason){
 const p=loftPlan(l),{W:w,D:d,h,g,floors,skin}=p,x=w/2,z=d/2,k=l.seed,c=(n:number)=>Math.max(2,Math.round(n/2.3)),win=l.style%2?W.loft:W.deco;
 shell(b,-x,x,-z,z,0,g,skin===S.brick?0xb9a78c:p.body,{f:[W.store,Math.max(1,Math.round(w/3.2)),1,S.panel],r:[W.store,Math.max(1,Math.round(d/3.6)),1,S.panel]},k);
 b.box(0,g-.12,0,w+.24,.24,d+.24,0xcdbfa6,{skip:'b'});
 shell(b,-x,x,-z,z,g+.1,h,p.body,{f:[win,c(w),floors,skin],r:[win,c(d),floors,skin],k:[W.sash,c(w),floors,skin],l:[win,c(d),floors,skin]},k+3);
 b.box(0,h-.1,0,w+.5,.26,d+.5,0xcdbfa6,{skip:''});b.box(0,h+.16,0,w+.26,.16,d+.26,0xb8a98f,{skip:'b',topKind:M.flat,top:0xb7afa2});
 b.box(-x*.3,h+.3,-z*.2,w*.3,1.5,d*.34,p.body,{kind:M.wall,topKind:M.flat});
 if(l.style%2){const tx=x*.42,tz=z*.2;for(const a of [-1,1])for(const e of [-1,1])b.rod([tx+a*.6,h+.3,tz+e*.6],[tx+a*.5,h+1.9,tz+e*.5],.06,0x4a4038);b.drum(tx,h+1.9,tz,.95,.95,1.7,12,0x8a6a4a,{kind:M.wood,cap:false});b.drum(tx,h+3.6,tz,1.05,.05,.7,12,0x5a4a3c,{cap:false});}
 const sw=Math.min(w*.6,4.6);panel(b,[-sw/2,g-.86,z+.1],[sw/2,g-.86,z+.1],[sw/2,g-.86+sw*.17,z+.1],[-sw/2,g-.86+sw*.17,z+.1],art.shops[p.name]);
}
function loftTrim(l:Site,b:Mason){
 const p=loftPlan(l),{W:w,D:d,h,g,floors,r}=p,x=w/2,z=d/2,fh=(h-g-.1)/floors,ex=(r()<.5?-1:1)*w*.22;
 for(let i=0;i<w/.55;i++)b.box(-x+.28+i*.55,h-.34,z+.16,.2,.24,.22,0xcdbfa6);
 // The fire escape, down to a ladder nobody has tested.
 for(let f=1;f<=floors-1;f++){const y=g+.1+f*fh+.12;b.box(ex,y,z+.55,2.5,.05,1.0,iron,{skip:''});for(const q of [.45,.9])b.box(ex,y+q,z+1.03,2.5,.035,.035,iron);for(let i=0;i<=8;i++)b.box(ex-1.23+i*.3075,y,z+1.03,.025,.92,.025,iron);for(const e of [-1,1])b.box(ex+e*1.23,y+.9,z+.55,.035,.035,1.0,iron);
  if(f<floors-1||f===1){const s=f%2?1:-1,y2=f===1?g+.2:y-fh;if(f>1)for(const q of [.35,.75])b.rod([ex+s*1.0,y,z+q],[ex-s*.7,y2+.05,z+q],.03,iron,{n:4});if(f>1)for(let i=1;i<7;i++){const t=i/7;b.box(ex+s*(1.0-1.7*t),y+(y2+.05-y)*t,z+.55,.24,.03,.42,iron,{skip:''});}}}
 for(const q of [-1,1])b.rod([ex+q*.2,g+fh+.2,z+.95],[ex+q*.2,2.9,z+.95],.022,iron,{n:4});for(let i=0;i<9;i++)b.rod([ex-.2,3+i*.36,z+.95],[ex+.2,3+i*.36,z+.95],.016,iron,{n:4});
 b.box(0,2.72,z+.5,w*.5,.12,1.0,0x2a2c30,{skip:''});for(let i=0;i<4;i++)b.box(x+.18,g+.6+Math.floor(r()*floors)*fh,(r()-.5)*(d-2),.36,.4,.6,0xd8d4cb);
}
function tower(l:Site,b:Mason){
 const p=start(l),{W:w,D:d,h}=p,x=w/2,z=d/2,k=l.seed,tone=[0x3f5563,0x55606a,0x6b5a4c,0x39505c][l.style%4],g=4.2,c=(n:number)=>Math.max(3,Math.round(n/1.35)),fl=(n:number)=>Math.max(2,Math.round(n/1.55)),i=.55,ribbon=l.style%3===1,design=ribbon?W.ribbon:W.tower,skin=ribbon?0xcfc4b2:tone,mid=g+(h-g)*(.62+.2*p.r());
 shell(b,-x,x,-z,z,0,g,0xc9bfae,{f:[W.store,Math.max(2,Math.round(w/3)),1,S.panel],r:[W.store,Math.max(2,Math.round(d/3)),1,S.panel],l:[W.store,Math.max(2,Math.round(d/3)),1,S.panel]},k);b.box(0,g,0,w+.2,.3,d+.2,0xb8ae9d,{skip:'b',topKind:M.flat});
 const part=(e:number,y0:number,y1:number)=>shell(b,-x+e,x-e,-z+e,z-e,y0,y1,skin,{f:[design,c(w-2*e),fl(y1-y0),S.panel],r:[design,c(d-2*e),fl(y1-y0),S.panel],k:[design,c(w-2*e),fl(y1-y0),S.panel],l:[design,c(d-2*e),fl(y1-y0),S.panel]},k+Math.round(y0));
 part(i,g+.3,mid);b.box(0,mid,0,w-2*i,.2,d-2*i,0xb8ae9d,{skip:'b',topKind:M.flat});part(i+.9,mid+.2,h);
 b.box(0,h,0,w-2*i-1.5,.5,d-2*i-1.5,0xd8d0c0,{topKind:M.flat});b.box(0,h+.5,0,w*.42,1.3,d*.36,0x9aa1a5);b.box(0,h+.52,0,w-2*i-1.4,.10,d-2*i-1.4,0xffe0a0,{kind:M.glow});
 if(l.style%2){b.rod([w*.12,h+1.8,0],[w*.12,h+6.4,0],.07,0xd9dde0);b.blob(w*.12,h+6.5,0,.16,.16,.16,0xff4a3a,{kind:M.lamp,n:6});}
}
/** What sticks out over the sidewalk, as wide and as deep as it is. */
export function eave(l:Site){
 if(l.kind==='shop'){const p=shopPlan(l);return p.awn?{w:p.W*.98,d:1.05}:{w:p.W*.96,d:.8};}
 return l.kind==='loft'?{w:l.w*.5,d:1.05}:l.kind==='flats'&&!raised(l)?{w:2.1,d:1.2}:null;
}
export function raise(l:Site,b:Mason){b.at(l.x,l.z,l.turn);({house,flats,shop,loft,tower})[l.kind](l,b);}
export function finish(l:Site,b:Mason){b.at(l.x,l.z,l.turn);({house:houseTrim,flats:flatsTrim,shop:shopTrim,loft:loftTrim,tower:()=>{}})[l.kind](l,b);}
