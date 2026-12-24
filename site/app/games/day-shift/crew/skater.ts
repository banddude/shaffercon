// How a rider stands. Rolling, pushing and the pop follow recordings of a real skater. The grabs are
// posed by hand around the arms this rider really has, so every one of them ends with a hand on the board.
import {MathUtils} from 'three';
import {board} from '../board';
import {strokeDown,strokeOff,type RidePose} from '../skate';
import {Spring} from './gait';
import {keys} from './stroke';

const {clamp,lerp}=MathUtils,pi=Math.PI;
const smooth=(n:number)=>{const t=clamp(n,0,1);return t*t*(3-2*t);};
const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));

/** Everything is written for a rider whose left foot leads: +x is behind the heels, +z is where the lead
 * foot points, and heights start at the grip tape. Turns are how far open toward the lead, from sideways.
 *  0 hips x y z · 3 hips, chest · 5 lead shoulder up · 6 which way the back leans, x z · 8 head, nod
 * 10 lead elbow, wrist · 16 trail elbow, wrist (from the shoulder, in arm lengths)
 * 22 lead ankle x y z, open, toes down, tipped · 28 the same for the trail foot · 34 lead knee, trail knee */
export const N=40;
export type Pose=Float32Array;
type V=(number|undefined)[];
const make=(at:V,turn:V,up:V,lead:V,trail:V,front:V=[],back:V=[],knees:V=[]):Pose=>{
 const a=new Float32Array(N),f=[.055,.10,.205,.30,0,0],b=[.055,.10,-.20,.05,0,0],k=[-.80,0,.60,-1,0,.05];
 a.set(at as number[],0);a.set(turn as number[],3);a.set(up as number[],6);a.set([turn[3]!,turn[4]!],8);a.set(lead as number[],10);a.set(trail as number[],16);
 a.set(f.map((v,i)=>front[i]??v),22);a.set(b.map((v,i)=>back[i]??v),28);a.set(k.map((v,i)=>knees[i]??v),34);return a;
};
const cruise=make([.035,.79,.01],[.30,.42,0,1.15,.04],[-.13,0],[.27,-.55,.12,.12,-.87,.26],[.0,-.60,-.06,-.18,-.80,.18]);
const quick=make([.06,.72,.0],[.32,.46,0,1.22,.02],[-.30,.05],[.38,-.44,.24,.30,-.66,.50],[.10,-.52,-.26,-.10,-.74,-.14],[,,.225],[,,-.215]);
const load=make([.09,.52,-.09],[.31,.37,.02,1.10,.10],[-.44,.05],[.36,-.52,.0,.31,-.90,.08],[.25,-.47,-.32,.06,-.77,-.18],[,,.09,.02],[,,-.355,.25]);
const air=[
 make([.03,.80,.0],[.70,.85,.03,1.25,.10],[-.22,.07],[.35,-.42,.32,.08,-.55,.55],[-.48,-.23,-.28,-.70,-.18,.03],[,,.17,.25],[,,-.34,.22],[-.60,0,.80]),
 make([.03,.67,.03],[.80,.95,.08,1.30,.22],[-.28,.13],[.63,-.06,.01,.53,.08,.37],[-.27,-.19,-.51,-.65,-.15,-.62],[,,.27,.38],[,,-.27,.15],[-.58,0,.82]),
 make([.06,.51,.04],[.55,.68,.10,1.05,.32],[-.39,.12],[.60,.19,.11,.74,.50,.32],[.15,-.16,-.57,.04,-.17,-.94],[,,.26,.34],[,,-.255,.05],[-.70,0,.70]),
 make([.08,.65,.02],[.38,.46,.10,.95,.30],[-.42,.08],[.55,.24,.21,.70,.57,.36],[.37,-.14,-.46,.42,-.16,-.85],[,,.245,.28],[,,-.24]),
 make([.08,.79,.0],[.18,.26,.06,.95,.16],[-.36,0],[.45,.19,.40,.46,.49,.66],[.48,-.13,-.35,.59,-.20,-.72],[,,.24,.25],[,,-.23])];
const landed=make([.08,.70,-.02],[.18,.26,.04,1.0,.10],[-.40,0],[.43,-.02,.47,.34,.15,.80],[.33,-.23,-.45,.25,-.34,-.80],[,,.235,.25],[,,-.225]);
const wheelie=make([.05,.71,-.09],[.38,.50,-.03,1.25,.02],[-.20,-.10],[.34,-.22,.52,.22,.05,.90],[.12,-.26,-.55,.20,-.06,-.93],[,,.25,.35],[,,-.31]);
const nose=make([.05,.70,.10],[.42,.55,.03,1.25,.10],[-.24,.12],[.34,-.18,.54,.25,.10,.90],[.14,-.18,-.57,.22,.10,-.93],[,,.32,.30],[,,-.23]);
const rail=make([.075,.62,.0],[.30,.42,0,1.30,.12],[-.36,.02],[.42,-.06,.46,.45,.18,.78],[.28,-.10,-.54,.30,.12,-.87],[,,.23],[,,-.23]);
const across=make([.07,.63,.0],[.05,.16,0,.9,.12],[-.30,0],[.30,.0,.54,.28,.24,.86],[.25,-.02,-.55,.25,.20,-.88],[,,.25,.12],[,,-.25,-.05]);
const skid=make([.10,.64,-.01],[.20,.48,.02,1.2,.06],[-.26,.02],[.34,-.02,.50,.30,.18,.84],[.18,-.20,-.55,.28,-.10,-.90],[,,.24,.15],[,,-.24,.0]);
/** One foot on the ground, slowing down. */
const drag=make([-.01,.71,.0],[.95,1.0,-.05,1.35,.12],[-.10,.05],[.30,-.45,.35,.18,-.62,.62],[-.10,-.52,-.32,-.30,-.70,-.34],[.04,,.17,.62],[-.21,-.024,-.14,1.35],[-.70,0,.70,-.4,0,.9]);
/** Going nowhere: the back foot takes a break on the road. */
const idle=make([-.05,.775,.02],[1.0,1.12,-.03,1.40,.02],[-.05,.02],[.24,-.58,.10,.12,-.90,.22],[-.16,-.60,-.04,-.24,-.86,.16],[.04,,.17,.62],[-.235,-.024,-.09,1.25],[-.70,0,.70,-.45,0,.88]);
/** The grabs, short and stretched, in the order of skate.ts: hips, turns, back, and what the free arm is doing. */
const free=[0,0,0,0,0,0];
const held:[Pose,Pose][]=[
 [cruise,cruise],
 // Melon, and Judo with the front foot kicked out.
 [make([.17,.45,-.15],[.20,.34,-.30,1.25,-.05],[-.20,.68],free,[-.10,.40,-.42,-.16,.90,-.36],[,,.215],[,,-.215],[-.95,.10,.25,-1,.1,-.1]),
  make([.16,.47,-.20],[.24,.36,-.30,1.30,-.10],[-.16,.62],free,[.0,.42,-.42,.05,.95,-.30],[-.24,.14,.45,1.15,-.45],[,,-.20],[-.30,.45,.84,-1,.1,-.1])],
 // Indy, and the nosebone.
 [make([.20,.41,.02],[.15,.42,.36,1.15,.0],[-.72,-.10],[.28,.42,.28,.30,.93,.28],free,[,,.215],[,,-.215]),
  make([.17,.45,-.17],[.20,.50,.40,1.20,-.05],[-.64,-.20],[.32,.42,.24,.45,.90,.22],free,[,,.225],[,,-.205],[-.75,0,.66])],
 // Tailgrab, and the Benihana.
 [make([.11,.44,-.15],[.22,.18,.38,1.20,-.02],[-.42,-.56],[.22,.30,.48,.16,.72,.70],free,[,,.225],[,,-.17]),
  make([.09,.50,-.13],[.25,.15,.42,1.25,-.05],[-.36,-.60],[.24,.36,.44,.22,.82,.58],free,[,,.235],[.14,-.30,-.40,.10,.75],[-.8,0,.6,-.7,0,-.7])],
 // Nosegrab, and the airwalk.
 [make([.10,.44,.13],[.55,.98,-.34,1.40,.05],[-.42,.56],free,[-.02,.32,-.48,.04,.82,-.58],[,,.17],[,,-.225]),
  make([.03,.50,.10],[.75,1.10,-.34,1.45,.0],[-.32,.58],free,[.02,.36,-.46,.10,.88,-.50],[-.42,.06,.24,1.20,-.30],[.46,.04,-.10,1.05,.75],[-.75,.3,.5,-.1,-.6,.7])],
 // Stalefish, plain and boned.
 [make([.13,.42,.0],[-.05,-.50,.42,.70,.0],[-.46,-.42],[.05,.45,.40,-.02,.95,.38],free,[,,.215],[,,-.225],[-.8,0,.6,-.85,0,-.5]),
  make([.12,.45,-.15],[.0,-.55,.45,.75,-.05],[-.42,-.46],[.08,.46,.38,.10,.98,.30],free,[,,.225],[,,-.215],[-.8,0,.6,-.85,0,-.5])],
 // Crail, plain and boned.
 [make([.18,.42,.05],[.55,1.15,.26,1.35,.0],[-.62,.44],[.52,.28,-.02,.80,.62,.05],free,[,,.17],[,,-.22]),
  make([.15,.45,.17],[.60,1.20,.28,1.40,-.04],[-.56,.50],[.50,.34,-.05,.74,.78,-.05],free,[,,.165],[,,-.23])],
 // Method, plain and tweaked. Knees down, back arched, board up behind.
 [make([-.23,.27,-.02],[.35,.80,-.22,1.35,-.10],[.18,.12],free,[-.28,.42,-.38,-.40,.90,-.30],[,,.20,.1],[,,-.19],[-.75,-.7,.10,-.75,-.7,-.05]),
  make([-.29,.24,-.04],[.45,.95,-.24,1.45,-.16],[.30,.16],free,[-.20,.46,-.38,-.24,.98,-.24],[,,.20,.1],[,,-.19],[-.70,-.8,.15,-.70,-.8,0])],
 // Mute, and the Japan.
 [make([.21,.41,-.01],[.05,-.05,-.34,1.05,.0],[-.74,.14],free,[.12,.38,-.46,.14,.88,-.46],[,,.225],[,,-.205]),
  make([-.02,.42,-.10],[.12,-.05,-.36,1.0,-.10],[-.66,.42],free,[.05,.42,-.44,.0,.94,-.36],[,,.21,.1],[,,-.19],[-.95,-.25,.10,-.95,-.25,-.05])]];
/** Which hand holds on, and where: x, height and z on the board, and which way the fingers wrap. */
export const holds=[null,
 {lead:true,at:[1,0,.0]},{lead:false,at:[-1,0,-.02]},{lead:false,at:[0,0,-1]},{lead:true,at:[0,0,1]},
 {lead:false,at:[1,0,-.03]},{lead:false,at:[-1,0,.29]},{lead:true,at:[1,0,.03]},{lead:true,at:[-1,0,.045]}] as const;

const L=.815,blendAll=(out:Pose,to:Pose,k:number)=>{if(k>0)for(let i=0;i<N;i++)out[i]+=(to[i]-out[i])*k;};
/** A moment of the push, from the recording, on this board. */
function push(out:Pose,at:number){
 const f=clamp(at,0,.9999)*16,i=Math.floor(f),k=f-i,a=keys[i],b=keys[Math.min(15,i+1)],q=(n:number)=>(a[n]+(b[n]-a[n])*k)/1000;
 // The front ankle sits over the front bolts.
 const x=.030,y=.10,z=.165;
 out[0]=x+q(0)*L;out[1]=y+Math.min(.94,q(1))*L-.035;out[2]=z+q(2)*L;out[3]=q(3);out[4]=q(5);out[5]=q(4)*.5;out[6]=q(6)-.05;out[7]=q(7);out[8]=q(8);out[9]=.05;
 for(let n=0;n<12;n++)out[10+n]=q(15+n);
 out[22]=x;out[23]=y;out[24]=z;out[25]=q(14);out[26]=out[27]=0;
 out[28]=x+q(9)*L;out[29]=y+q(10)*L;out[30]=z+q(11)*L;out[31]=q(13);out[32]=q(12)-.50;out[33]=0;
 out[34]=-Math.cos(out[25]);out[35]=0;out[36]=Math.sin(out[25]);out[37]=-Math.cos(out[31]*.8);out[38]=0;out[39]=Math.sin(out[31]*.8);
}

/** Turns what the board is doing into where a body would be. The result is in the frame of the board,
 * left limbs first, whichever foot happens to lead. */
export class Skater{
 /** The pose right now, and how firmly each ankle is stuck to the deck. */
 readonly now:Pose=new Float32Array(N);readonly stuck=[1,1];
 /** Lean of the whole rider about the way he travels, and front to back. */
 roll=0;tip=0;
 private readonly want:Pose=new Float32Array(N);private readonly held:Pose=new Float32Array(N);private readonly tmp:Pose=new Float32Array(N);private readonly mir:Pose=new Float32Array(N);
 private readonly knees=new Spring(0,9.5,.62);private readonly sway=new Spring(0,11,.7);private readonly back=new Spring(0,9,.75);
 private was=0;private turning=0;private aloft=false;private fell=0;private felt=0;private look=1;private fresh=true;
 private plant=NaN;private off=0;private offAt=0;private shoe=0;/** How far the pushing shoe has come. */private gone=0;
 private after=9;private parked=0;private waited=0;
 reset(){this.fresh=true;}
 /** Swap ends: the right foot leads, so everything front is back and every opening turns the other way. */
 private mirror(a:Pose,out:Pose){
  out[0]=a[0];out[1]=a[1];out[2]=-a[2];out[3]=-a[3];out[4]=-a[4];out[5]=-a[5];out[6]=a[6];out[7]=-a[7];out[8]=-a[8];out[9]=a[9];
  for(let g=0;g<2;g++)for(let i=0;i<6;i++)out[10+g*6+i]=a[10+(1-g)*6+i]*(i%3===2?-1:1);
  for(let g=0;g<2;g++)for(let i=0;i<6;i++)out[22+g*6+i]=a[22+(1-g)*6+i]*(i===2||i===3||i===5?-1:1);
  for(let g=0;g<2;g++)for(let i=0;i<3;i++)out[34+g*3+i]=a[34+(1-g)*3+i]*(i===2?-1:1);
 }
 step(p:RidePose,speed:number,steer:number,t:number,dt:number){
  const w=this.want,facing=Math.cos(p.yaw),flying=p.span>0,fast=clamp((speed-3)/6,0,1);
  // How fast the whole rider is going around.
  if(dt>0){const d=wrap(p.yaw-this.was)/dt;this.turning+=((Math.abs(d)>40?0:d)-this.turning)*(1-Math.exp(-dt*22));}this.was=p.yaw;
  if(this.aloft&&!flying){this.knees.v-=this.fell*.78;this.after=0;}
  if(!this.aloft&&flying)this.knees.set(0);
  // Rolled into something: the board stops and the rest of him has not heard yet.
  if(!flying&&!this.aloft&&p.landing>this.felt+.4){this.back.v+=1.2+4.6*p.thud;this.knees.v-=2.6*p.thud;this.after=.06;}this.felt=p.landing;
  this.aloft=flying;if(flying)this.fell=clamp(p.fall,0,6.4);this.after+=dt;
  // ---- on the wheels
  w.set(cruise);blendAll(w,quick,fast*.85+.15*Math.min(1,speed/3));blendAll(w,load,smooth(p.crouch));
  const breathe=Math.sin(t*2.3);w[1]+=.004*breathe+.0035*fast*Math.sin(t*31);
  let shoe=0;
  if(p.stroke>0&&!flying){
   const s=p.stroke,k=smooth(s/.07)*(1-smooth((s-.90)/.10));push(this.tmp,s);
   // The shoe stays where it lands while the board rolls on. Faster means it lands farther ahead.
   const from=this.tmp[30],sweep=Math.min(.80,speed*(strokeOff-strokeDown)*.86),ahead=clamp((sweep-.42)*.62,-.10,.22),set=-.13+ahead;
   if(s<strokeDown){this.plant=NaN;this.gone=0;this.tmp[30]=from+(set-(.165-.302*L))*smooth(s/strokeDown);this.off=NaN;}
   else if(s<strokeOff&&!(this.gone>this.plant+.58)){
    if(Number.isNaN(this.plant)){this.plant=set;this.gone=0;}else this.gone+=speed*dt;
    this.tmp[30]=this.plant-this.gone;this.off=this.tmp[30]-from;this.offAt=s;
    this.tmp[29]=.10-board.top+Math.max(0,this.gone-.50)*.42;this.tmp[32]=Math.max(0,this.gone-.42)*2.0-.10*(1-smooth(this.gone/.10));shoe=1;
   }else{if(Number.isNaN(this.off))this.off=0;this.tmp[30]=Math.max(-.62,from+this.off*(1-smooth((s-this.offAt)/.20)));}
   blendAll(w,this.tmp,k);shoe*=k;
  }else{this.plant=NaN;this.off=NaN;this.gone=0;}
  this.shoe+=((p.stroke>.05&&p.stroke<.94||p.brake>.1||this.parked>.35?1:0)-this.shoe)*(1-Math.exp(-dt*20));
  // Standing around, and turning on the back wheels.
  this.waited=flying||p.locked||p.manual||p.crouch>.02||p.stroke>0||p.brake>.05||p.turning>.05||speed>.12?0:this.waited+dt;this.parked+=((this.waited>.55?1:0)-this.parked)*(1-Math.exp(-dt*(this.waited?6:14)));
  if(this.parked>.002&&!flying)blendAll(w,idle,smooth(this.parked));if(p.turning>.01)blendAll(w,wheelie,.6*p.turning);
  blendAll(w,drag,p.brake);
  if(p.manual)blendAll(w,p.manual>0?wheelie:nose,1);
  if(p.locked||p.falling>0&&!flying){blendAll(w,p.sliding?across:rail,p.locked?1:smooth(p.falling*1.5));const g=clamp(p.pitch/.3,-1,1);w[2]+=.10*g;w[7]+=.10*g;if(Math.abs(g)>.3){w[1]-=.02;}}
  const sk=Math.abs(p.skid);if(sk>0)blendAll(w,skid,smooth(sk));
  // A fist for a good line, once it is safely over.
  if(p.proud>.01){const f=[-.10,.38,-.30,.02,.92,-.16,.30,-.50,.10,.24,-.62,.44],k=p.proud*(p.stroke?.6:1);for(let i=0;i<6;i++){w[16+i]+=(f[i]+(i===4?.05*Math.sin(t*15):0)-w[16+i])*k;w[10+i]+=(f[6+i]-w[10+i])*k*.6;}w[9]-=.10*k;w[4]+=.12*k;}
  if(!flying&&this.after<.5)blendAll(w,landed,1-smooth(this.after/.42));
  // ---- off the ground
  if(flying){
   const q=p.time,l=p.left;blendAll(w,air[0],1);
   blendAll(w,air[1],smooth((q-.02)/.13));blendAll(w,air[2],smooth((q-.12)/.24));
   blendAll(w,air[3],1-smooth((l-.09)/.20));blendAll(w,air[4],1-smooth(l/.13));
   if(p.launched&&q<.3)blendAll(w,landed,.5*(1-smooth(q/.3)));
   // More time up there means more knees.
   const top=smooth(q/.22)*smooth((l-.04)/.24);w[1]-=(.05*clamp(p.tall-.8,0,1.2)+.035*p.loose)*top;
   this.flick(w,p);
   // A fast spin pulls the arms in.
   const tight=clamp(Math.abs(this.turning)/11,0,1)*.42*top;for(let i=10;i<22;i++)w[i]*=1-tight*(i%3===1?.15:1);
  }
  // Lean on the toes or on the heels, and let the back argue with it.
  const side=clamp(steer,-1,1)*facing*clamp(speed/4,0,1)*(flying||p.locked?0:1);
  w[0]+=side*.035;w[6]-=side*.10;w[1]-=Math.abs(side)*.045;
  // ---- whichever foot leads
  const s=smooth(.5+.62*facing);this.mirror(w,this.mir);for(let i=0;i<N;i++)w[i]=lerp(this.mir[i],w[i],s);
  if(p.grab>.001&&holds[p.grip]){const [a,b]=held[p.grip],h=this.held;h.set(a);blendAll(h,b,smooth(p.more));if(p.lead<0){this.mirror(h,this.mir);h.set(this.mir);}
   const free=(holds[p.grip]!.lead?1:0)^(p.lead<0?1:0),k=smooth(p.grab);for(let i=0;i<N;i++)if(!(i>=10&&i<22&&(i<16)===(free===1)))w[i]+=(h[i]-w[i])*k;}
  // Watch where you are going, as far as a neck allows. In a spin the eyes get there first.
  const ahead=wrap(pi/2-p.yaw);if(Math.abs(Math.abs(ahead)-pi)>.35)this.look=Math.sign(ahead)||1;
  const want=clamp((Math.abs(ahead)>2.5?Math.abs(ahead)*this.look:ahead)*.74+clamp(this.turning*.07,-.6,.6),-1.75,1.75),mix=flying?p.grab>.5?.35:.55:.75;
  w[8]+=(want-w[8])*mix;w[4]+=clamp(this.turning*.05,-.55,.55)*(1-p.grab)+(w[8]-w[4])*(p.sliding||sk>.3?.18:0);
  // Balance shows in the hands first.
  const tippy=p.balance*(p.locked||p.manual?1:0);if(tippy){const m=p.manual?1:Math.abs(facing)>.6?0:1,d=p.manual?-p.manual*tippy:0;w[2]+=.09*d*m;w[7]+=.16*d;w[14]+=.40*tippy;w[11]+=.25*tippy;w[20]-=.40*tippy;w[17]-=.25*tippy;}
  // ---- and nothing about a body happens at once
  const n=this.now,ground=this.after<.6?9:7,rate=(i:number)=>i<3?flying?30:18:i<8?flying?22:11:i<10?13:i<22?flying?17:p.stroke||p.brake?15:ground:i<34?flying?34:26:20;
  if(this.fresh){n.set(w);this.fresh=false;}else for(let i=0;i<N;i++)n[i]+=(w[i]-n[i])*(1-Math.exp(-dt*rate(i)));
  // The pushing shoe is on the road, not on a spring.
  if(shoe>.01){const g=facing>=0?28:22;for(const i of [1,2,4])n[g+i]=lerp(n[g+i],w[g+i],shoe);}
  const dip=clamp(this.knees.to(0,dt),-.36,.05);this.dip=dip;
  this.stuck[0]+=((facing>=0||!this.shoeOn?1:0)-this.stuck[0])*(1-Math.exp(-dt*30));this.stuck[1]+=((facing<0||!this.shoeOn?1:0)-this.stuck[1])*(1-Math.exp(-dt*30));
  this.roll=this.sway.to(flying?0:-clamp(steer,-1,1)*clamp(speed/6,0,1)*.31+(p.locked?p.balance*.34:0),dt);
  this.tip=this.back.to(-.31*sk*clamp(speed/5,0,1)-(p.brake>.2?.05*p.brake:0),dt);
 }
 dip=0;
 private get shoeOn(){return this.shoe>.5;}
 /** What the feet do to the board: one drags up the deck and flicks, the other one scoops. */
 private flick(w:Pose,p:RidePose){
  const front=p.nollie?28:22,back=p.nollie?22:28,z=p.nollie?-1:1,q=p.time;
  // The tail foot stomps, then gets out of the way. The front foot slides up and levels the board.
  if(!p.launched){const slide=Math.sin(pi*clamp((q-.01)/.26,0,1));w[front+5]+=.45*slide*z;w[front+1]+=.03*slide;w[back+1]+=.055*Math.sin(pi*clamp((q-.03)/.24,0,1));}
  const m=p.doing;if(!m)return;
  const k=m.k,out=smooth(k/.22)*(1-smooth((k-.42)/.42)),up=p.loose;
  // Kickflips leave over the heel edge of the nose, heelflips off the toes.
  if(m.flip){w[front]+=(m.flip>0?.24:-.24)*out;w[front+2]+=.10*out*z;w[front+1]+=.10*up+.05*out;w[front+4]+=(m.flip>0?.55:-.35)*out;w[front+3]+=(m.flip>0?-.30:.45)*out*z;w[back+1]+=.12*up;}
  else{w[front+1]+=.08*up;w[back+1]+=.09*up;}
  if(m.shove){w[back]+=Math.sign(m.shove)*.17*out;w[back+3]+=.35*out*z;}
 }
}
