import {clamp,distance,type Point} from './travel';
import {roads,type Pair} from './cityMap';

// Routes are closed for the event. Distances and times are game units.
const link=(name:string,start:number,end:number):Pair[]=>{
 const line=roads.find(r=>r.name===name)!.points;
 const a=line.slice(Math.min(start,end),Math.max(start,end)+1);
 return start>end?a.reverse():a;
};
const routes:{name:string;district:string;line:Pair[];pace:number;spacing:number}[]=[
 {name:'Sunset Sprint',district:'Hollywood',pace:10.4,spacing:20,line:[
  ...link('Sunset Blvd',0,3),...link('Vermont Ave',3,3),...link('Santa Monica Blvd',2,1),...link('Vine St',2,1),...link('Hollywood Blvd',2,2)]},
 {name:'Last Train',district:'Downtown',pace:12.2,spacing:17,line:[
  ...link('Beverly Blvd',0,8),...link('First St',1,1),...link('Broadway',5,2),...link('Stadium Way',7,0)]},
 {name:'Hills at Dusk',district:'Griffith Park',pace:13.7,spacing:15,line:[
  ...link('Santa Monica Blvd',0,2),...link('Western Ave',2,0),...link('Observatory Rd',8,0),...link('Los Feliz Blvd',2,6),...link('Riverside Dr',2,7)]}
];
type Lane=-1|0|1;
type Marker={at:number;lane:Lane;block:Lane};
export type RaceSave={
 id:number;at:number;lane:Lane;side:number;clock:number;charge:number;burst:number;slow:number;hits:number;
 pickups:number;run:number;longest:number;next:number;
};
const mix=(a:Point,b:Point,t:number)=>({x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z)});
function course({name,district,pace,spacing,line}:typeof routes[number],id:number){
 const path=line.map(([x,z])=>({x,z}));
 // Leave an approach behind the starting grid at the western edge.
 const runIn=distance(path[0],path[1]);
 if(path[0].x < -163)path[0]=mix(path[0],path[1],Math.min(.6,17/runIn));
 const samples=[{...path[0],at:0}];
 const push=(p:Point)=>{
  const last=samples[samples.length-1],d=distance(last,p);
  if(d>.0001)samples.push({...p,at:last.at+d});
 };
 // Round each turn, then sample by distance for consistent steering and gates.
 for(let i=1;i<path.length-1;i++){
  const a=path[i-1],b=path[i],c=path[i+1],da=distance(a,b),dc=distance(b,c);
  const r=Math.min(7,da*.45,dc*.45),entry=mix(b,a,r/da),exit=mix(b,c,r/dc);
  push(entry);
  for(let step=1;step<=20;step++){
   const t=step/20;
   push(mix(mix(entry,b,t),mix(b,exit,t),t));
  }
 }
 push(path[path.length-1]);
 const length=samples[samples.length-1].at;
 function center(at:number){
  if(at<=0)return samples[0];
  if(at>=length)return samples[samples.length-1];
  let lo=0,hi=samples.length-1;
  while(lo+1<hi){const m=(lo+hi)>>1;if(samples[m].at>at)hi=m;else lo=m;}
  const a=samples[lo],b=samples[hi];
  return mix(a,b,(at-a.at)/(b.at-a.at));
 }
 function pose(at:number,lane=0){
  const p=center(at),a=center(at-.85),b=center(at+.85);
  const angle=Math.atan2(b.x-a.x,b.z-a.z),shift=lane*2.32;
  return {x:p.x-Math.cos(angle)*shift,z:p.z+Math.sin(angle)*shift,angle};
 }
 const marks:Marker[]=[];
 const pattern=[-1,0,1,0,-1,1,1,0,-1,-1,1,0,1,0,-1,1,0,1];
 for(let at=18;at<length-6;at+=spacing){
  const n=marks.length,lane=pattern[(n+id*3)%pattern.length] as Lane;
  const block=(((lane+2+(n+id)%2)%3)-1) as Lane;
  marks.push({at,lane,block});
 }
 return {id,name,district,length,pace,marks,pose};
}
export const courses=routes.map(course);
const laneNumber=(v:number)=>clamp(Math.round(v),-1,1) as Lane;
export const raceTime=(s:number)=>s.toFixed(2)+'s';
export const medal=(s:RaceSave)=>{
 const n=courses[s.id].marks.length;
 return s.pickups===n&&!s.hits?'Gold':s.pickups>=Math.ceil(n*.65)&&s.hits<=2?'Silver':'Bronze';
};
export class Rally{
 data:RaceSave;
 countdown=2.65;
 flash='';
 flashFor=0;
 constructor(id:number,saved?:Partial<RaceSave>){
  const course=courses[id];
  this.data={id,at:0,lane:0,side:0,clock:0,charge:0,burst:0,slow:0,hits:0,pickups:0,run:0,longest:0,next:0};
  if(saved){
   const d=this.data;
   const n=(key:keyof RaceSave,max:number,min=0)=>Number.isFinite(saved[key])?clamp(Number(saved[key]),min,max):0;
   d.at=n('at',course.length-.01);d.side=n('side',1,-1);d.lane=laneNumber(n('lane',1,-1));
   d.next=course.marks.filter(m=>m.at<=d.at).length;
   d.clock=n('clock',3600);d.pickups=Math.floor(n('pickups',d.next));d.hits=Math.floor(n('hits',d.next-d.pickups));
   d.charge=Math.floor(n('charge',3));d.slow=n('slow',1.1);d.burst=n('burst',1.85);
   d.longest=Math.floor(n('longest',d.pickups));d.run=Math.floor(n('run',d.longest));
  }
 }
 get course(){return courses[this.data.id];}
 get finished(){return this.data.at>=this.course.length;}
 get pose(){return this.course.pose(this.data.at,this.data.side);}
 get speed(){return this.countdown>0||this.finished?0:this.course.pace*(this.data.slow>0?.46:this.data.burst>0?1.54:1);}
 steer(direction:number){this.data.lane=laneNumber(this.data.lane+direction);}
 boost(){
  const d=this.data;
  if(this.finished||this.countdown>0||d.charge<3||d.burst>0)return false;
  d.burst=1.85;d.charge=0;d.slow=0;this.flash='Boost!';this.flashFor=.7;return true;
 }
 tick(dt:number){
  const d=this.data;
  this.flashFor=Math.max(0,this.flashFor-dt);
  if(this.finished)return;
  if(this.countdown>0){
   const n=Math.ceil(this.countdown);this.countdown=Math.max(0,this.countdown-dt);
   if(n!==Math.ceil(this.countdown))return this.countdown?'warning':'start';
   return;
  }
  d.clock+=dt;d.at=Math.min(this.course.length,d.at+dt*this.speed);
  d.side+=clamp(d.lane-d.side,-dt*5.75,dt*5.75);
  d.slow=Math.max(0,d.slow-dt);d.burst=Math.max(0,d.burst-dt);
  const gate=this.course.marks[d.next];
  if(!gate||d.at<gate.at)return;
  d.next++;
  if(Math.abs(d.side-gate.lane)<.56){
   d.pickups++;d.run++;d.longest=Math.max(d.longest,d.run);d.charge=Math.min(3,d.charge+1);
   this.flash=d.charge===3?'Boost ready':d.run>1?d.run+' in a row!':'+1 bolt';this.flashFor=.68;
   return d.charge===3?'perfect':'chip';
  }
  d.run=0;
  if(Math.abs(d.side-gate.block)<.58){
   d.slow=1.1;d.hits++;d.burst=0;this.flash='Cone!';this.flashFor=.58;return 'miss';
  }
 }
}
