// Weight. Boots stick to the ground, the hips ride over whichever boot is holding them up,
// and the top half always arrives a little late.
import {MathUtils} from 'three';

const {clamp,lerp,smoothstep}=MathUtils,{sin,cos,hypot,atan2,sqrt,exp,max,min,abs,PI:pi}=Math;
const wrap=(a:number)=>atan2(sin(a),cos(a));

/** A value on a spring. A loose one overshoots, which is what makes a stop look heavy. */
export class Spring{
 v=0;
 constructor(public x:number,private w:number,private z:number){}
 to(goal:number,dt:number){
  const n=max(1,Math.ceil(dt*this.w*2.5)),h=dt/n;
  for(let i=0;i<n;i++){this.v+=((goal-this.x)*this.w*this.w-2*this.z*this.w*this.v)*h;this.x+=this.v*h;}
  return this.x;
 }
 set(x:number){this.x=x;this.v=0;}
}

type Curve=readonly (readonly [number,number])[];
const read=(c:Curve,x:number)=>{
 for(let i=1;i<c.length;i++)if(x<c[i][0]){const [a,b]=c[i-1],[p,q]=c[i];return lerp(b,q,clamp((x-a)/(p-a),0,1));}
 return c[c.length-1][1];
};
/** How much of a stride a boot spends on the ground. Under a half there is air between steps, and that is a run. */
const duty:Curve=[[0,.66],[1.3,.60],[2.2,.47],[3,.39],[4.5,.31],[7,.25],[10,.21]];
/** How far the body travels over a planted boot. Short legs top out quickly, so running is mostly hang time. */
const travel:Curve=[[0,.24],[.6,.44],[1.4,.64],[2.2,.72],[3,.76],[7,.79]];

const LEG=.701,KNEE=.045,WIDE=.112,TOE=.103;
/** Where the ankle is when the boot has rolled. It turns about the ball going up and about the heel coming down. */
function ankle(roll:number,out:{y:number;z:number}){
 const c=cos(roll),s=sin(roll);
 if(roll>=0){out.y=.10*c+.115*s;out.z=.10*s-.115*c;}else{out.y=.10*c-.055*s;out.z=-.17+.10*s+.055*c;}
 return out;
}
const joint={y:0,z:0};

export type Landing={x:number;z:number;side:number;force:number;skid?:boolean};
export type Foot={side:number;x:number;z:number;yaw:number;y:number;roll:number;down:boolean;
 k:number;at:number;dur:number;high:number;fx:number;fz:number;fyaw:number;froll:number;load:number;lx:number;lz:number};
const boot=(side:number):Foot=>({side,x:0,z:0,yaw:0,y:0,roll:0,down:true,k:0,at:.5,dur:.2,high:.05,fx:0,fz:0,fyaw:0,froll:0,load:1,lx:side*WIDE,lz:TOE});

export class Gait{
 /** Called the moment a boot meets the ground. */
 land:((l:Landing)=>void)|null=null;
 readonly feet=[boot(-1),boot(1)] as const;
 move=0;run=0;lean=0;bank=0;twist=0;readonly arms=[0,0];
 readonly hip={x:0,y:.85,z:0,yaw:0,roll:0};
 private phase=0;private walking=false;private up=false;private skidAt=0;private clock=0;
 private px=NaN;private pz=0;private pyaw=0;private vx=0;private vz=0;private ax=0;private az=0;private spun=0;
 private rest={side:1,next:3};
 private s={x:new Spring(0,12,.72),y:new Spring(.85,30,.46),z:new Spring(0,12,.6),yaw:new Spring(0,24,.8),roll:new Spring(0,16,.6),
  lean:new Spring(0,10.5,.40),bank:new Spring(0,9.5,.48),twist:new Spring(0,15,.52),arms:[new Spring(0,15,.5),new Spring(0,15,.5)]};

 /** Set both boots under the body, for a cut or a first frame. */
 private place(x:number,z:number,yaw:number,size:number){
  const sx=cos(yaw),sz=-sin(yaw),fx=sin(yaw),fz=cos(yaw);
  for(const f of this.feet)Object.assign(f,{x:x+(sx*WIDE*f.side+fx*TOE)*size,z:z+(sz*WIDE*f.side+fz*TOE)*size,yaw:yaw+f.side*.1,y:0,roll:0,down:true,k:0,at:.5});
  this.vx=this.vz=this.ax=this.az=this.spun=0;this.pyaw=yaw;this.walking=false;
 }
 private raise(f:Foot){f.down=false;f.k=0;f.fx=f.x;f.fz=f.z;f.fyaw=f.yaw;f.froll=f.roll;}
 private plant(f:Foot,x:number,z:number,yaw:number,force:number){
  f.x=x;f.z=z;f.yaw=yaw;f.y=0;f.down=true;f.at=0;
  this.s.y.v-=force*.55;this.land?.({x,z,side:f.side,force});
 }
 /** speed is what the controls asked for. The rest is measured, so a wall really stops you. */
 update(dt:number,x:number,z:number,yaw:number,size:number,speed:number,air:boolean,heavy:number){
  if(!(dt>0))return;dt=min(dt,.1);this.clock+=dt;const {feet,s}=this;
  const dx=x-this.px,dz=z-this.pz;if(!(hypot(dx,dz)<max(.3,15*dt)))this.place(x,z,yaw,size);
  else{
   const cap=(speed*1.25+.35)*dt,d=hypot(dx,dz),g=d>cap?cap/d:1,k=1-exp(-dt*22),q=1-exp(-dt*13),ux=this.vx,uz=this.vz;
   this.vx+=(dx*g/dt-this.vx)*k;this.vz+=(dz*g/dt-this.vz)*k;
   this.ax+=((this.vx-ux)/dt-this.ax)*q;this.az+=((this.vz-uz)/dt-this.az)*q;
   this.spun+=(clamp(wrap(yaw-this.pyaw)/dt,-9,9)-this.spun)*k;
  }
  this.px=x;this.pz=z;this.pyaw=yaw;
  const fx=sin(yaw),fz=cos(yaw),sx=cos(yaw),sz=-sin(yaw),pace=hypot(this.vx,this.vz),v=pace/size;
  const push=(this.ax*fx+this.az*fz)/size,shove=(this.ax*sx+this.az*sz)/size;
  const m=this.move=smoothstep(v,.10,.95),r=this.run=smoothstep(v,2.5,5.4),stay=read(duty,v),stride=read(travel,v)*(1-.14*heavy);
  const ux=pace>.01?this.vx/pace:fx,uz=pace>.01?this.vz/pace:fz;
  const off=lerp(.60,.96,r)*m,strike=lerp(-.36,-.06,r)*m;

  if(air){this.up=true;this.walking=false;}
  else if(this.up){
   // Both boots at once, and the knees take it.
   this.up=false;const vx=this.vx,vz=this.vz;this.place(x,z,yaw,size);this.vx=vx;this.vz=vz;s.y.v-=1.9;
   for(const f of feet)this.land?.({x:f.x,z:f.z,side:f.side,force:.75});
  }
  if(!air){
   if(!this.walking&&v>.26){
    // The boot that is farther behind goes first.
    const back=feet.map(f=>(f.x-x)*ux+(f.z-z)*uz+(f.down?0:-9)),i=back[0]<=back[1]?0:1;this.walking=true;this.phase=(stay+(feet[i].down?0:(1-stay)*feet[i].k)+1-i*.5)%1;
   }else if(this.walking&&v<.14){this.walking=false;for(const f of feet)if(!f.down){f.dur=.21;f.high=.05;}}
  }
  let phaseLeft=1;
  if(this.walking&&!air){
   const cycle=clamp(stride/(max(v,.05)*stay),.33,1.02);let hurry=1;
   // A boot left too far behind has to come along early.
   for(const f of feet)if(f.down){const late=-((f.x-x)*ux+(f.z-z)*uz)/size-stride*.5-.05;if(late>0)hurry=max(hurry,1+late*8);}
   this.phase=(this.phase+dt/cycle*hurry)%1;
   feet.forEach((f,i)=>{
    const p=(this.phase+i*.5)%1,left=p<stay?0:(1-p)*cycle,ty=yaw+this.spun*left*.75+f.side*.10*(1-r);
    const wide=lerp(WIDE,.064,m)*f.side*size,far=(stride*.5+lerp(.055,.005,r))*size,tx=x+this.vx*left+ux*far+cos(ty)*wide,tz=z+this.vz*left+uz*far-sin(ty)*wide;
    if(p<stay){if(!f.down)this.plant(f,tx,tz,ty,lerp(.30,.95,r)*lerp(.5,1,m)*(1+.35*heavy));f.at=p/stay;}
    else{
     if(f.down)this.raise(f);const k=f.k=(p-stay)/(1-stay),e=k*k*(3-2*k);phaseLeft=min(phaseLeft,1-p);
     f.x=lerp(f.fx,tx,e);f.z=lerp(f.fz,tz,e);f.yaw=f.fyaw+wrap(ty-f.fyaw)*e;
     const tuck=sin(pi*min(1,k/.74));f.y=lerp(.055,.15,r)*clamp(v/1.2,.4,1)*sin(pi*Math.pow(k,.82))+r*.17*tuck*tuck;
     f.roll=lerp(f.froll,strike,smoothstep(k,.22,.94))+r*.62*tuck;
    }
    if(f.down)f.roll=f.at<.17?strike*(1-f.at/.17):off*Math.pow(max(0,(f.at-.54)/.46),1.5);
   });
  }else if(!air){
   // Standing. Boots that ended up in a silly place shuffle back under, one at a time.
   const wants=feet.map(f=>{
    const tx=x+(sx*WIDE*f.side+fx*TOE)*size,tz=z+(sz*WIDE*f.side+fz*TOE)*size,ty=yaw+f.side*.1,d=hypot(f.x-tx,f.z-tz)/size,a=abs(wrap(ty-f.yaw));
    return {tx,tz,ty,d,a,bad:d+a*.24};
   });
   feet.forEach((f,i)=>{
    const w=wants[i],o=1-i;
    if(f.down){
     f.at=.5;f.roll*=exp(-dt*16);
     if(feet[o].down&&(w.d>.07||w.a>.40)&&w.bad>=wants[o].bad){this.raise(f);f.dur=.18+.14*min(1,w.d/.45);f.high=.03+.10*min(1,w.d/.45);}
    }else{
     f.k=min(1,f.k+dt/f.dur);const k=f.k,e=k*k*(3-2*k);f.x=lerp(f.fx,w.tx,e);f.z=lerp(f.fz,w.tz,e);f.yaw=f.fyaw+wrap(w.ty-f.fyaw)*e;f.y=max(f.y*(1-k),f.high*sin(pi*k));f.roll=lerp(f.froll,0,smoothstep(k,.1,.9))+.28*sin(pi*k);
     if(k>=1){f.roll=0;this.plant(f,w.tx,w.tz,w.ty,.22);}
    }
   });
  }
  // A hard stop from a run leaves a mark.
  if(this.walking&&v>2.8&&push<-15&&this.clock>this.skidAt){this.skidAt=this.clock+.7;const f=feet.find(q=>q.down)??feet[0];this.land?.({x:f.x,z:f.z,side:f.side,force:1,skid:true});}

  // ---- the body, riding on those boots
  let weight=0,lean=0,limit=9,held=-1;
  feet.forEach((f,i)=>{
   f.lx=((f.x-x)*sx+(f.z-z)*sz)/size;f.lz=((f.x-x)*fx+(f.z-z)*fz)/size;
   f.load=!f.down?0:this.walking?smoothstep(f.at,0,.24)*(1-smoothstep(f.at,.78,1))+.03:1;weight+=f.load;lean+=f.load*f.lx;
   if(f.down){ankle(f.roll,joint);const d=hypot(f.lz+joint.z,f.lx-f.side*.098);limit=min(limit,joint.y+sqrt(max(.05,LEG*LEG-d*d))+KNEE);if(this.walking)held=i;}
  });
  if(!this.walking&&this.clock>this.rest.next){this.rest.side*=-1;this.rest.next=this.clock+3.2+Math.random()*4.5;}
  limit=max(limit,.63);
  const both=weight||1,hang=1-smoothstep(stay,.34,.50),idle=1-m;
  let bounce=0;
  if(this.walking&&hang>0){
   // Load up on the ground, then hang between steps.
   const gap=.5-stay;
   if(held>=0)bounce=-lerp(.040,.066,r)*sin(pi*feet[held].at)*hang;
   else if(gap>0){const q=clamp(1-phaseLeft/gap,0,1);bounce=lerp(.026,.058,r)*4*q*(1-q)*hang;}
  }
  const stand=.853-.022*m-.026*r-.018*heavy-clamp(-push*.0032,0,.062)*m,goal=min(stand+bounce,limit),h=this.hip;
  h.y=min(s.y.to(goal,dt),limit+.010);
  h.x=s.x.to(m*(lean/both)*lerp(.62,.26,r)+idle*this.rest.side*.030,dt);
  h.z=s.z.to(clamp(push*.0042,-.055,.05),dt);
  const apart=clamp((feet[1].lz-feet[0].lz)/.8,-1,1);
  h.yaw=s.yaw.to(-apart*lerp(.16,.27,r)*m,dt);
  h.roll=s.roll.to((feet[1].load-feet[0].load)/both*.060*m+idle*this.rest.side*.038,dt);
  this.twist=s.twist.to(apart*lerp(.34,.62,r)*m,dt);
  this.lean=s.lean.to(.035*m+.125*r+clamp(push*.030,-.32,.36)-.085*heavy,dt);
  this.bank=s.bank.to(clamp(-shove*.028,-.24,.24),dt);
  // Each arm answers the opposite leg.
  for(const i of [0,1] as const)this.arms[i]=s.arms[i].to(clamp((feet[1-i].lz-.06)/.42,-1.1,1.1)*lerp(.46,1.0,r)*m+clamp(-push*.026,-.34,.55),dt);
 }
 /** The ankle a boot needs, measured from the body, and which way the toes point. */
 reach(i:number,yaw:number){
  const f=this.feet[i];ankle(f.roll,joint);const a=wrap(f.yaw-yaw);
  return {x:f.lx+sin(a)*joint.z,y:f.y+joint.y,z:f.lz+cos(a)*joint.z,yaw:a,roll:f.roll};
 }
}
