// Weight. The steps are real: recorded people, from a stroll to a sprint, boiled down to a few
// waves per joint in steps.ts. A boot that carries weight stays exactly where it landed, and the
// body rides over it.
import {MathUtils} from 'three';
import {at,steps} from './steps';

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

/** Thigh and shin, hip joint to the floor, and the hip joint below the top of the hips. */
const LEG=.715,LEN=.815,HIP=.045,WIDE=.112,TOE=.103,STAND=.853;
const pace0=sqrt(9.81*LEN),time0=sqrt(LEN/9.81);
/** Where the ankle is when the boot has rolled. It turns about the ball going up and about the heel coming down. */
function ankle(roll:number,out:{y:number;z:number}){
 const c=cos(roll),s=sin(roll);
 if(roll>=0){out.y=.10*c+.115*s;out.z=.10*s-.115*c;}else{out.y=.10*c-.064*s;out.z=-.179+.10*s+.064*c;}
 return out;
}
const joint={y:0,z:0};

export type Landing={x:number;z:number;side:number;force:number;skid?:boolean};
export type Foot={side:number;x:number;z:number;yaw:number;y:number;roll:number;bend:number;down:boolean;
 k:number;at:number;dur:number;high:number;fx:number;fz:number;fyaw:number;froll:number;ex:number;ey:number;ez:number;load:number;lx:number;lz:number};
const boot=(side:number):Foot=>({side,x:0,z:0,yaw:0,y:0,roll:0,bend:0,down:true,k:0,at:.5,dur:.2,high:.05,fx:0,fz:0,fyaw:0,froll:0,ex:0,ey:0,ez:0,load:1,lx:side*WIDE,lz:TOE});
export type Hang={ex:number;ey:number;ez:number;wx:number;wy:number;wz:number};

/** The waves of one moment: cosines and sines of the phase and its multiples. */
class Beat{
 readonly c=new Float32Array(9);readonly s=new Float32Array(9);
 set(p:number){const a=cos(2*pi*p),b=sin(2*pi*p);this.c[0]=1;this.s[0]=0;for(let i=1;i<9;i++){this.c[i]=this.c[i-1]*a-this.s[i-1]*b;this.s[i]=this.s[i-1]*a+this.c[i-1]*b;}return this;}
}

export class Gait{
 /** Called the moment a boot meets the ground. */
 land:((l:Landing)=>void)|null=null;
 readonly feet=[boot(-1),boot(1)] as const;
 move=0;run=0;lean=0;bank=0;
 readonly hip={x:0,y:STAND,z:0,yaw:0,roll:0};
 /** The rib cage, measured against the way the body faces. */
 readonly chest={yaw:0,roll:0,side:0};
 /** Elbow and wrist from the shoulder, in arm lengths. */
 readonly hang:[Hang,Hang]=[{ex:0,ey:-.5,ez:0,wx:0,wy:-1,wz:0},{ex:0,ey:-.5,ez:0,wx:0,wy:-1,wz:0}];
 private phase=0;private walking=false;private up=false;private skidAt=0;private clock=0;
 private px=NaN;private pz=0;private pyaw=0;private vx=0;private vz=0;private ax=0;private az=0;private spun=0;
 private rest={side:1,next:3};private readonly beats=[new Beat(),new Beat()];
 private readonly k=new Float32Array(steps[0].k.length);private c=4;private a=0;private b=.6;private h=.97;private tall=1;private bow=0;
 private s={x:new Spring(0,9,.8),dip:new Spring(0,24,.42),z:new Spring(0,12,.6),roll:new Spring(0,9,.8),
  lean:new Spring(0,10.5,.46),bank:new Spring(0,9.5,.55),arms:[new Spring(0,12,.45),new Spring(0,12,.45)]};

 /** Set both boots under the body, for a cut or a first frame. */
 private place(x:number,z:number,yaw:number,size:number){
  const sx=cos(yaw),sz=-sin(yaw),fx=sin(yaw),fz=cos(yaw);
  for(const f of this.feet)Object.assign(f,{x:x+(sx*WIDE*f.side+fx*TOE)*size,z:z+(sz*WIDE*f.side+fz*TOE)*size,yaw:yaw+f.side*.1,y:0,roll:0,bend:0,down:true,k:0,at:.5});
  this.vx=this.vz=this.ax=this.az=this.spun=0;this.pyaw=yaw;this.walking=false;
 }
 /** You are somewhere else now. The boots come along at once instead of reaching back for the old spot. */
 cut(){this.px=NaN;}
 private raise(f:Foot){f.down=false;f.k=0;f.fx=f.x;f.fz=f.z;f.fyaw=f.yaw;f.froll=f.roll;}
 private plant(f:Foot,force:number){f.y=0;f.down=true;f.at=0;this.land?.({x:f.x,z:f.z,side:f.side,force});}
 /** Mix the two recorded speeds on either side of this one. */
 private tune(u:number){
  let i=0;while(i<steps.length-2&&u>steps[i+1].u)i++;const p=steps[i],q=steps[i+1],t=clamp((u-p.u)/(q.u-p.u),0,1.25),k=this.k;
  for(let j=0;j<k.length;j++)k[j]=(p.k[j]+(q.k[j]-p.k[j])*t)*.001;
  this.a=lerp(p.a,q.a,t);this.b=lerp(p.b,q.b,t);this.h=lerp(p.h,q.h,t);this.bow=lerp(p.lean,q.lean,t);
  this.c=u<p.u?p.c+(p.u-u)*2.2:max(1.35,lerp(p.c,q.c,t));
  // The ground goes by at one exact speed, so the legs have to match it.
  this.tall=u*this.c/lerp(p.u*p.c,q.u*q.c,t);
 }
 private wave(w:readonly number[],b:Beat){
  const k=this.k;let i=w[0],r=w[1]?k[i++]:0;
  for(let j=2;j<w.length;j++){const h=w[j];r+=k[i++]*b.c[h];r+=k[i++]*b.s[h];}
  return r;
 }
 /** speed is what the controls asked for. The rest is measured, so a wall really stops you. */
 update(dt:number,x:number,z:number,yaw:number,size:number,speed:number,air:boolean,heavy:number){
  if(!(dt>0))return;dt=min(dt,.1);this.clock+=dt;const {feet,s,beats}=this;
  const dx=x-this.px,dz=z-this.pz;if(!(hypot(dx,dz)<max(.3,15*dt)))this.place(x,z,yaw,size);
  else{
   const cap=(speed*1.25+.35)*dt,d=hypot(dx,dz),g=d>cap?cap/d:1,k=1-exp(-dt*22),q=1-exp(-dt*11),ux=this.vx,uz=this.vz;
   this.vx+=(dx*g/dt-this.vx)*k;this.vz+=(dz*g/dt-this.vz)*k;
   this.ax+=((this.vx-ux)/dt-this.ax)*q;this.az+=((this.vz-uz)/dt-this.az)*q;
   this.spun+=(clamp(wrap(yaw-this.pyaw)/dt,-9,9)-this.spun)*k;
  }
  this.px=x;this.pz=z;this.pyaw=yaw;
  const fx=sin(yaw),fz=cos(yaw),sx=cos(yaw),sz=-sin(yaw),pace=hypot(this.vx,this.vz),v=pace/size,u=v/pace0;
  const push=(this.ax*fx+this.az*fz)/size,shove=(this.ax*sx+this.az*sz)/size;
  this.tune(u);
  const m=this.move=smoothstep(v,.08,.70),r=this.run=smoothstep(u,.70,.96),{a,b,tall}=this;
  const ux=pace>.2?this.vx/pace:fx,uz=pace>.2?this.vz/pace:fz;

  if(air){this.up=true;this.walking=false;}
  else if(this.up){
   // Both boots at once, and the knees take it.
   this.up=false;const vx=this.vx,vz=this.vz;this.place(x,z,yaw,size);this.vx=vx;this.vz=vz;s.dip.v-=2.1;
   for(const f of feet)this.land?.({x:f.x,z:f.z,side:f.side,force:.75});
  }
  if(!air){
   if(!this.walking&&v>.24){
    // The boot that is farther behind goes first.
    const back=feet.map(f=>(f.x-x)*ux+(f.z-z)*uz+(f.down?0:-9)),i=back[0]<=back[1]?0:1;this.walking=true;this.phase=(b+(i?0:.5))%1;
   }else if(this.walking&&v<.14){this.walking=false;for(const f of feet)if(!f.down){f.dur=.24;f.high=.05;this.raise(f);}}
  }
  if(this.walking&&!air){
   let hurry=1;
   // A boot left too far behind has to come along early.
   for(const f of feet)if(f.down){const late=-((f.x-x)*ux+(f.z-z)*uz)/size-.52*max(.7,tall)-.12*r;if(late>0)hurry=max(hurry,1+late*7);}
   this.phase=(this.phase+dt/(this.c*time0)*hurry)%1;
  }
  beats[1].set(this.phase);beats[0].set(this.phase+.5);
  /** How high the hip joints want to ride. */
  const top=(this.h+this.wave(at.py,beats[1])*tall)*LEN;
  if(this.walking&&!air){
   feet.forEach((f,i)=>{
    const p=(this.phase+(i?0:.5))%1,down=p>=a&&p<b,w=beats[i],roll=this.wave(at.roll,w);
    // Flat means flat: a planted boot only tips once the heel or the toe is really leaving.
    const tip=down?roll*clamp((abs(roll)-.05)/.12,0,1):roll,ty=yaw+f.side*lerp(.11,.03,r)+this.spun*.05;
    if(down){
     if(!f.down)this.plant(f,lerp(.26,.95,r)*lerp(.5,1,m)*(1+.35*heavy));
     f.at=(p-a)/(b-a);
     // A long step lifts the heel until the leg can reach, the way a calf does.
     let lift=tip;const back=((f.x-x)*ux+(f.z-z)*uz)/size;
     if(back<0&&tip>=0){let lo=tip,hi=1.15;const fits=(q:number)=>{ankle(q,joint);return hypot(back+joint.z,top-joint.y)<=.985*LEG;};if(!fits(lo)){for(let n=0;n<7;n++){const q=(lo+hi)/2;if(fits(q))hi=q;else lo=q;}lift=hi;}}
     f.roll+=(lift-f.roll)*(1-exp(-dt*60));f.bend=max(0,f.roll);return;
    }
    // In the air the ankle follows the recording, starting from wherever this step really left the ground.
    ankle(tip,joint);const wide=lerp(f.side*this.wave(at.ax,w)*LEN,f.side*WIDE,(1-m)*.6)*size,along=this.wave(at.az,w)*tall*LEN*size;
    const gx=x+ux*along+sx*wide,gz=z+uz*along+sz*wide,gy=max(0,this.wave(at.clr,w)*LEN*lerp(.55,1,m))+joint.y;
    if(f.down){this.raise(f);ankle(f.roll,joint);f.ex=f.x+sin(f.yaw)*joint.z*size-gx;f.ez=f.z+cos(f.yaw)*joint.z*size-gz;f.ey=joint.y-gy;f.froll=f.roll;f.at=tip;f.fyaw=wrap(f.yaw-ty);}
    const k=f.k=((p<b?p+1:p)-b)/(1-b+a),e=1-smoothstep(k,0,.85),q=1-smoothstep(k,0,.45);
    let qx=gx+f.ex*e,qz=gz+f.ez*e,qy=gy+f.ey*q;f.yaw=ty+f.fyaw*e;f.roll=clamp(tip+(f.froll-f.at)*q,min(tip,f.froll),max(tip,f.froll));
    // These legs are a little shorter than the recorded ones. Behind, the heel comes up sooner. In front, the boot lands closer.
    const far=((qx-x)*ux+(qz-z)*uz)/size;let got=far;
    if(far>0)got=min(far,sqrt(max(.01,(.985*LEG)**2-(top-qy)**2)));else if(-far>.44)got=-.44-.17*(1-exp((.44+far)/.17));
    qx+=ux*(got-far)*size;qz+=uz*(got-far)*size;
    if(got<0){const R=LEG*lerp(.985,.955,smoothstep(k,0,.2));qy=max(qy,top-sqrt(R*R-got*got));}
    ankle(f.roll,joint);f.x=qx-sin(f.yaw)*joint.z*size;f.z=qz-cos(f.yaw)*joint.z*size;f.y=max(0,qy-joint.y);
    f.bend=max(0,f.roll)*(1-smoothstep(k,0,.30));
   });
  }else if(!air){
   // Standing. Boots that ended up in a silly place shuffle back under, one at a time.
   const wants=feet.map(f=>{
    // Nobody stands with their toes in a line. One boot may stay a little ahead of the other.
    const lead=TOE+clamp(((f.down?f.x:f.fx)-x)*fx/size+((f.down?f.z:f.fz)-z)*fz/size-TOE,-.07,.10);
    const tx=x+(sx*WIDE*f.side+fx*lead)*size,tz=z+(sz*WIDE*f.side+fz*lead)*size,ty=yaw+f.side*.1,d=hypot(f.x-tx,f.z-tz)/size,q=abs(wrap(ty-f.yaw));
    return {tx,tz,ty,d,q,bad:d+q*.24};
   });
   feet.forEach((f,i)=>{
    const w=wants[i],o=1-i;
    if(f.down){
     f.at=.5;f.roll*=exp(-dt*14);f.bend=max(0,f.roll);
     if(feet[o].down&&(w.d>.07||w.q>.40)&&w.bad>=wants[o].bad){this.raise(f);f.dur=.22+.16*min(1,w.d/.45);f.high=.025+.08*min(1,w.d/.45);}
    }else{
     f.k=min(1,f.k+dt/f.dur);const k=f.k,e=k*k*(3-2*k);f.x=lerp(f.fx,w.tx,e);f.z=lerp(f.fz,w.tz,e);f.yaw=f.fyaw+wrap(w.ty-f.fyaw)*e;f.y=max(f.y*(1-k),f.high*sin(pi*k));f.roll=lerp(f.froll,0,smoothstep(k,.1,.9))+.30*sin(pi*k);f.bend*=exp(-dt*14);
     if(k>=1){f.x=w.tx;f.z=w.tz;f.yaw=w.ty;f.roll=0;this.plant(f,.22);}
    }
   });
  }
  // A hard stop from a run leaves a mark.
  if(this.walking&&v>2.8&&push<-11&&this.clock>this.skidAt){this.skidAt=this.clock+.7;const f=feet.find(q=>q.down)??feet[0];this.land?.({x:f.x,z:f.z,side:f.side,force:1,skid:true});}

  // ---- the body, riding on those boots
  let limit=9;
  for(const f of feet){
   f.lx=((f.x-x)*sx+(f.z-z)*sz)/size;f.lz=((f.x-x)*fx+(f.z-z)*fz)/size;f.load=f.down?1:0;
   if(f.down&&!air){ankle(f.roll,joint);const d=hypot(f.lz+joint.z-this.hip.z,f.lx-f.side*.098-this.hip.x);limit=min(limit,joint.y+sqrt(max(.05,LEG*LEG-d*d))+HIP);}
  }
  if(!this.walking&&this.clock>this.rest.next){this.rest.side*=-1;this.rest.next=this.clock+3.2+Math.random()*4.5;}
  const idle=1-m,B=beats[1],go=this.walking?m:0,h=this.hip,brake=clamp(-push*.0034,0,.075)*m;
  h.y=max(.60,min(lerp(STAND,HIP+top,go)-.018*heavy-brake+s.dip.to(0,dt),limit+.004));
  h.x=this.wave(at.px,B)*LEN*go+s.x.to(idle*this.rest.side*.034,dt);
  h.z=this.wave(at.pz,B)*LEN*go+s.z.to(clamp(push*.0036,-.055,.05),dt);
  h.yaw=this.wave(at.pyaw,B)*go;h.roll=this.wave(at.proll,B)*go+s.roll.to(idle*this.rest.side*.045,dt);
  const t=this.chest;t.yaw=this.wave(at.tyaw,B)*go;t.roll=this.wave(at.troll,B)*go;t.side=this.wave(at.tside,B)*go;
  this.lean=s.lean.to(this.bow*go+clamp(push*.022,-.26,.30)-.085*heavy,dt)+this.wave(at.lean,B)*go;
  this.bank=s.bank.to(clamp(-shove*.030,-.26,.26),dt);
  // The recorded arms, thrown a little by every start and stop.
  for(const i of [0,1] as const){
   const w=beats[i],g=this.hang[i],o=feet[i].side,late=s.arms[i].to(clamp(-push*.016,-.22,.34),dt)*go;
   g.ex=this.wave(at.ex,w)*o;g.ey=this.wave(at.ey,w);g.ez=this.wave(at.ez,w)+late*.5;g.wx=this.wave(at.wx,w)*o;g.wy=this.wave(at.wy,w);g.wz=this.wave(at.wz,w)+late;
  }
 }
 /** The ankle a boot needs, measured from the body, and which way the toes point. */
 reach(i:number,yaw:number){
  const f=this.feet[i];ankle(f.roll,joint);const a=wrap(f.yaw-yaw);
  return {x:f.lx+sin(a)*joint.z,y:f.y+joint.y,z:f.lz+cos(a)*joint.z,yaw:a,roll:f.roll,bend:f.bend};
 }
}
