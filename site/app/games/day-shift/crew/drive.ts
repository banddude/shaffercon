// Driving. Four thousand pounds of van with a roll of copper in the back: it takes a second
// to get going, it leans on its tires in a corner, and the back steps out if you ask it to.
import type {Near} from './walk';

export type Ground={height:number;slope:number}|null;
export type Bump=(x:number,z:number,o:Near,over:number,ramps:boolean)=>Near;
const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a)),clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export class Drive{
 x=0;z=0;a=0;vx=0;vz=0;
 /** Height of the wheels, and how fast they are leaving the ground. */
 y=0;private vy=0;private floor=0;
 steer=0;/** Speed along the nose. Negative is backing up. */pace=0;/** How hard the back end is sliding. */slip=0;
 pitch=0;/** How fast it is turning. */get yaw(){return this.spin;}
 /** How hard it just ran into something, 0 to 1. */hit=0;/** Which end did it: 1 is the nose. By the time anybody asks, it has bounced. */way=1;/** Seconds in the air, handed over on landing. */landed=0;private air=0;
 private spin=0;private near:Near={d:9,nx:0,nz:1};
 place(x:number,z:number,a:number){this.x=x;this.z=z;this.a=a;this.vx=this.vz=this.y=this.vy=this.floor=this.spin=this.steer=this.pace=this.slip=this.pitch=this.air=0;}
 get flying(){return this.y>this.floor+.03;}
 step(dt:number,wx:number,wz:number,hand:boolean,top:number,bump:Bump,ramp:(x:number,z:number)=>Ground){
  this.hit=0;this.landed=0;const norm=Math.min(1,Math.hypot(wx,wz)),n=Math.max(1,Math.ceil(dt*60*(1+Math.abs(this.pace)/12))),h=dt/n;
  // Read the stick the way a driver means it: where to point the nose, and how hard to push.
  let gas=0,want=0;
  if(norm>.08){
   const d=wrap(Math.atan2(wx,wz)-this.a),c=Math.cos(d);
   if(c>-.35||this.pace>1.2&&c>-.6){gas=norm*clamp(c*1.1+.42,0,1);want=clamp(d/.75,-1,1);}
   else{gas=-norm;want=this.pace>.8?clamp(d/.75,-1,1)*.4:-clamp(wrap(d+Math.PI)/.75,-1,1);}
  }
  for(let i=0;i<n;i++)this.sub(h,gas,want,hand,top,bump,ramp);
 }
 private sub(dt:number,gas:number,want:number,hand:boolean,top:number,bump:Bump,ramp:(x:number,z:number)=>Ground){
  let s=Math.sin(this.a),c=Math.cos(this.a),f=this.vx*s+this.vz*c,l=-this.vx*c+this.vz*s;const v=Math.abs(f),share=Math.min(1,v/top),down=!this.flying;
  this.steer+=(want-this.steer)*(1-Math.exp(-dt*(want?7.5:10)));
  if(down){
   if(gas>0)f+=dt*(f<-.2?17:9.4*gas*Math.max(0,1-share*share));else if(gas<0)f+=f>.3?-dt*17:-dt*6.5*Math.max(0,1-v/5.2);
   f-=f*dt*(gas?.16:.62);if(!gas&&v<.35)f*=Math.exp(-dt*9);if(hand)f-=Math.sign(f)*Math.min(v,dt*4.4);
   const lock=.62-.40*Math.min(1,v/15),limit=(hand?22:12.5)/Math.max(2.4,v);let turn=clamp(f*Math.tan(this.steer*lock)/2.55,-limit,limit);if(hand&&v>3)turn*=1.75;
   this.spin+=(turn-this.spin)*(1-Math.exp(-dt*(hand?6:10)));
   // Tires hold until they don't.
   const loose=hand&&v>3||Math.abs(l)>3.1,grip=loose?1.35:9.5;l*=Math.exp(-dt*grip);this.slip+=(Math.min(1,Math.abs(l)/4.5)-this.slip)*(1-Math.exp(-dt*14));
  }else{this.slip*=Math.exp(-dt*6);this.spin*=Math.exp(-dt*.4);}
  this.vx=f*s-l*c;this.vz=f*c+l*s;this.a=wrap(this.a+this.spin*dt);this.x+=this.vx*dt;this.z+=this.vz*dt;this.pace=f;
  // Ramps lift it, and gravity has opinions.
  const g=ramp(this.x,this.z),was=this.floor;this.floor=g&&this.y>g.height-.55?g.height:0;
  if(down&&this.floor>0&&this.floor>=was-.02){this.vy=clamp((this.floor-was)/dt,0,8.5);this.y=this.floor;this.pitch+=((g?.slope??0)*Math.sign(f||1)-this.pitch)*(1-Math.exp(-dt*16));this.air=0;}
  else{
   if(down&&was>.05&&this.floor<was-.05)this.vy=Math.max(this.vy,1);
   this.vy-=dt*16;this.y+=this.vy*dt;
   if(this.y<=this.floor){if(this.vy<-2.2){this.hit=Math.max(this.hit,Math.min(1,-this.vy/11));this.landed=Math.max(this.landed,this.air);}this.y=this.floor;this.vy=0;this.air=0;}
   else this.air+=dt;
   const level=this.y>.04?clamp(Math.atan2(this.vy,Math.max(3,Math.abs(f)))*.7,-.42,.5):0;this.pitch+=(level-this.pitch)*(1-Math.exp(-dt*(this.y>.04?5:12)));
  }
  // Three round bumpers down the middle. Clip a corner and it turns you.
  s=Math.sin(this.a);c=Math.cos(this.a);const on=!!g||this.y>.2;
  for(const o of [1.28,0,-1.28]){
   const q=bump(this.x+s*o,this.z+c*o,this.near,this.y,on),r=.97;if(q.d>=r)continue;
   const push=r-q.d;this.x+=q.nx*push;this.z+=q.nz*push;const into=this.vx*q.nx+this.vz*q.nz;
   if(into<0){this.vx-=q.nx*into*1.22;this.vz-=q.nz*into*1.22;this.vx*=.985;this.vz*=.985;this.way=f<0?-1:1;this.hit=Math.max(this.hit,Math.min(1,-into/11));this.spin+=(c*q.nx-s*q.nz)*Math.sign(o)*Math.min(4,-into)*.16;}
  }
  this.pace=this.vx*Math.sin(this.a)+this.vz*Math.cos(this.a);
 }
}
