import {byId,places} from './cityMap';
import {canPark,clamp,distance,nearby,path,clear,visible,type Point} from './travel';
import type {JobKind} from './jobLogic';
import type {BoardSave} from '../night-shift/puzzleSave';
import {readBoard} from '../night-shift/puzzleSave';
import {makeGrid} from '../night-shift/gridLogic';

type Mission={who:string;title:string;pitch:string;verb:string;type:'hunt'|'delivery'|'dog'|'buoys'|JobKind|number;pay:number};
export const tasks:Record<string,Mission>={
 shop:{who:'Jo',title:'First call',pitch:'The crew is ready, but half the garage is dark. Route power to the block and I’ll put you on the dispatch board.',verb:'Fix the outage',type:0,pay:45},
 griffith:{who:'Celeste',title:'Griffith Star Hunt',pitch:'Focus the telescope and trace tonight’s pattern. I promised the kids a constellation before dinner.',verb:'Look through the scope',type:'stars',pay:70},
 hollywood:{who:'Ray',title:'Neon Encore',pitch:'Opening night and my marquee just forgot its own light show. Watch it flash and play the sequence back.',verb:'Run the light show',type:'marquee',pay:80},
 lake:{who:'Iris',title:'Solar roast',pitch:'This coffee cart runs on sunshine. Help me store exactly enough energy to make the morning rush.',verb:'Charge the battery',type:2,pay:60},
 tacos:{who:'Nico',title:'Taco Rush',pitch:'Our lunch line goes halfway down the block. Think you can remember two orders?',verb:'Hop behind the counter',type:'tacos',pay:60},
 echo:{who:'June',title:'Swan boat slalom',pitch:'Take a swan for a spin. Steer through all six floating rings in order. I’ll clock your best lap.',verb:'Go paddling',type:'buoys',pay:75},
 river:{who:'Milo',title:'Sunset Session',pitch:'Three tricks, one line. Land it and you can keep my spare board. Ride it anywhere in the city.',verb:'Drop in',type:'skate',pay:85},
 stadium:{who:'Lou',title:'Seventh inning stretch',pitch:'The wind scattered three game tickets around the stadium. Track down all three before the fans get here.',verb:'Find the tickets',type:'hunt',pay:55},
 market:{who:'Rosa',title:'The pastry run',pitch:'These conchas are headed to Union Station. Deliver the box to the station entrance. Take the van or go on foot.',verb:'Take the delivery',type:'delivery',pay:65},
 station:{who:'Kai',title:'Find Pancake',pitch:'My dog Pancake chased a pigeon toward City Hall. Find her by the front steps, then bring her back here.',verb:'Look for Pancake',type:'dog',pay:80},
 downtown:{who:'Sam',title:'City of lights',pitch:'The neighborhoods are ready for opening night. Balance the last two grids to light the skyline and start the celebration.',verb:'Power the city',type:4,pay:150},
};
export const order=['shop','tacos','hollywood','griffith','lake','river','stadium','echo','market','station','downtown'];
export const key='shaffer-day-shift-v1';
export const spawn={x:0,z:15.6};
export const door=(id:string)=>({x:byId[id].x-1.65,z:byId[id].z+5.92});
export const vanStart={x:5.3,z:16.6,angle:-Math.PI/2};
export const shoreline=[{x:19,z:25},{x:23,z:29},{x:16,z:34},{x:21,z:41},{x:15,z:38},{x:16,z:28}];
const tickets=[{x:57,z:17},{x:78,z:22},{x:75,z:2}].map(p=>nearby(p,1));
const dogSpot=nearby({x:70,z:67},1);
const allOtherStops=(ids:string[])=>order.every(id=>id==='downtown'||ids.includes(id));
const inLake=(p:Point)=>Math.hypot((p.x-19)/6.6,(p.z-34)/12.6)<=1+1e-12;
const lakePoint=(p:Point)=>{
 const scale=Math.max(1,Math.hypot((p.x-19)/6.6,(p.z-34)/12.6));
 return {x:19+(p.x-19)/scale,z:34+(p.z-34)/scale};
};
const valid=(id:unknown):id is string=>typeof id==='string'&&order.includes(id);
const list=(ids:unknown)=>Array.from(new Set(Array.isArray(ids)?ids.filter(valid):[]));
const amount=(n:number)=>Number.isFinite(n)?clamp(n,0,1000000):0;
type Kit='turbo'|'sprint'|'deck';
export const gear:{id:Kit;name:string;cost:number;detail:string}[]=[
 {id:'turbo',name:'Van tune-up',cost:105,detail:'Higher cruising speed'},
 {id:'sprint',name:'Running shoes',cost:65,detail:'Move 30% faster on foot'},
 {id:'deck',name:'Cruiser board',cost:130,detail:'Skate anywhere or earn it for free at the river'}
];
export type Stash={seed:number;text?:string;board?:BoardSave};
function first(){
 return {version:1,position:{...spawn},angle:0,van:{...vanStart},ride:'foot' as 'foot'|'van'|'skate',elapsed:0,
  money:0,owned:[] as string[],completed:[] as string[],visited:[] as string[],track:'shop',
  started:[] as string[],found:false,tickets:[] as number[],lap:0,boat:-1,lapTime:0,
  moored:null as null|{boat:number;position:Point;angle:number},
  companion:false,night:false,bestLine:0,photos:[] as string[],mini:{} as Record<string,Stash>,current:'',days:0};
}
export type Profile=ReturnType<typeof first>;
export function decode(raw:string|null):Profile|null{
 try{
  if(!raw)return null;
  const s=JSON.parse(raw);
  if(s?.version!==1||!Number.isFinite(s.position?.x)||!Number.isFinite(s.position?.z))return null;
  const a=first();
  a.photos=list(s.photos);a.completed=list(s.completed);a.visited=list(s.visited);a.started=list(s.started);
  if(!allOtherStops(a.completed)){
   a.completed=a.completed.filter(id=>id!=='downtown');
   a.started=a.started.filter(id=>id!=='downtown');
  }
  a.track=valid(s.track)?s.track:order.find(id=>!a.completed.includes(id))||'';
  if(Array.isArray(s.owned))for(const id of s.owned){
   if(gear.some(k=>k.id===id)&&!a.owned.includes(id))a.owned.push(id);
  }
  if(s.ride==='van'||s.ride==='skate'&&a.owned.includes('deck'))a.ride=s.ride;
  a.position=nearby({x:s.position.x,z:s.position.z},a.ride==='van'?1.48:.43);
  a.angle=Number.isFinite(s.angle)?s.angle:0;
  if(Number.isFinite(s.van?.x)&&Number.isFinite(s.van?.z))a.van={...nearby({x:s.van.x,z:s.van.z},1.48),angle:Number.isFinite(s.van.angle)?s.van.angle:0};
  a.companion=s.companion===true&&a.completed.includes('station');
  a.night=s.night===true&&a.completed.includes('downtown');
  a.bestLine=Math.floor(amount(s.bestLine));
  a.days=Math.floor(amount(s.days));a.money=Math.floor(amount(s.money));a.elapsed=amount(s.elapsed);a.lap=amount(s.lap);a.lapTime=amount(s.lapTime);
  a.found=s.found===true&&a.started.includes('station');
  if(a.started.includes('stadium')&&Array.isArray(s.tickets))for(const ticket of s.tickets){
   if([0,1,2].includes(ticket)&&!a.tickets.includes(ticket)&&a.tickets.length<2)a.tickets.push(ticket);
  }
  if(a.ride==='van')a.van={...a.position,angle:a.angle};
  if(a.started.includes('echo')&&Number.isInteger(s.boat)&&s.boat>=0&&s.boat<shoreline.length){
   a.boat=s.boat;a.ride='foot';a.track='echo';
   if(inLake(s.position))a.position={x:s.position.x,z:s.position.z};
   else a.position={x:19,z:34};
  }else if(a.started.includes('echo')&&s.moored){
   const {boat,position,angle}=s.moored;
   if(Number.isInteger(boat)&&boat>=0&&boat<shoreline.length&&position&&
      Number.isFinite(position.x)&&Number.isFinite(position.z)&&inLake(position)&&Number.isFinite(angle)){
    a.moored={boat,position:{x:position.x,z:position.z},angle};
   }
  }
  for(const id of order){
   const save=s.mini?.[id],kind=tasks[id].type;
   if(!save||!Number.isSafeInteger(save.seed)||!a.started.includes(id))continue;
   const resume:Stash={seed:save.seed};
   if(typeof save.text==='string'&&save.text.length<20000)resume.text=save.text;
   if(typeof kind==='number'&&save.board)resume.board=readBoard(makeGrid(kind,save.seed),save.board)??undefined;
   a.mini[id]=resume;
  }
  if(valid(s.current)&&a.mini[s.current]&&a.boat<0)a.current=s.current;
  return a;
 }catch{return null;}
}

export class City {
 data=first();
 speed=0;steer=0;
 camera:null|{yaw:number;range:number}=null;
 route:Point[]=[];
 time=0;
 message='';hold=0;
 changed=true;
 saving=true;
 win='';
 jump=0;
 feedback:(event:'start'|'dash'|'chip'|'light'|'clear'|'won'|'miss')=>void=()=>{};
 get hallReady(){return allOtherStops(this.data.completed);}
 get player(){return this.data.position;}
 stamp(){
  const id=this.nearest;
  if(!id||this.data.photos.includes(id))return 0;
  this.data.photos.push(id);
  const tip=this.data.photos.length===places.length?50:5;
  this.data.money+=tip;this.save();this.feedback('light');
  return tip;
 }
 get following(){
  const a=this.data;
  return (a.found||a.companion&&!a.started.includes('station'))&&!this.boating&&!this.driving;
 }
 get canBoard(){return distance(this.player,this.data.van)<4.7&&visible(this.player,this.data.van,.43);}
 get driving(){return this.data.ride==='van';}
 get boating(){return this.data.boat>=0;}
 get nearest(){return places.find(p=>distance(door(p.id),this.player)<3.85)?.id||'';}
 get goal(){
   const a=this.data;
   const bonus=this.objectives;
   if(bonus.length)return bonus.reduce((p,q)=>distance(p,a.position)<distance(q,a.position)?p:q);
   return valid(a.track)?{...door(a.track),name:byId[a.track].name}:null;
 }
 get objectives():(Point&{name:string})[]{
   const a=this.data,id=a.track;
   if(this.boating)return [{...shoreline[a.boat],name:'Ring '+(a.boat+1)+' / 6'}];
   if(a.started.includes(id)){
    if(id==='stadium')return tickets.flatMap((p,i)=>a.tickets.includes(i)?[]:[{...p,name:'Tickets '+a.tickets.length+'/3'}]);
    if(id==='market')return [{...door('station'),name:'Deliver pastries'}];
    if(id==='station')return a.found?[{...door('station'),name:'Bring Pancake back'}]:[{...dogSpot,name:'Find Pancake'}];
   }
   return [];
 }
 get dog(){return this.data.started.includes('station')&&!this.data.found?dogSpot:null;}
 note(text:string){this.message=text;this.hold=2.55;}
 save(){
  const snapshot=JSON.stringify(this.data);
  try{
   localStorage.setItem(key,snapshot);
   this.saving=true;
   try{sessionStorage.removeItem(key);}catch{}
  }catch{
   this.saving=false;
   try{sessionStorage.setItem(key,snapshot);}catch{}
  }
  this.changed=false;
 }
 load(){
  let profile:Profile|null=null;
  // A failed quota write may leave an older save readable in local storage.
  try{profile=decode(sessionStorage.getItem(key));}catch{}
  this.saving=!profile;
  if(!profile)try{profile=decode(localStorage.getItem(key));}catch{this.saving=false;}
  if(profile){
   this.data=profile;this.stop();this.win='';this.hold=0;this.changed=false;
  }
  return !!profile;
 }
 select(id:string){
   if(!valid(id)||this.boating)return;
   this.stop();this.data.track=id;this.save();
 }
 go(p:Point){
   if(!Number.isFinite(p.x)||!Number.isFinite(p.z))return;
   this.route=this.boating?[lakePoint(p)]:path(this.player,p,this.driving);
   if(!this.route.length){this.stop();this.note('Try a spot on the street');}
 }
 guide(){const goal=this.goal;if(goal)this.go(goal);}
 buy(id:Kit){
  const a=this.data,kit=gear.find(k=>k.id===id)!;
  if(a.money>=kit.cost&&!a.owned.includes(id)){
   a.money-=kit.cost;a.owned.push(id);this.save();this.feedback('chip');
  }
 }
 // Search outward from the player, never dropping the van on a roof,
 // across a wall or just beyond boarding range.
 private spaceBeside(driving:boolean){
  const p=this.player;
  const rings=driving?[2.12,1.85,2.63]:[3.55,4.18,3.05,4.55];
  for(const d of rings)for(let i=0;i<32;i++){
   const angle=this.data.angle+Math.PI/2+Math.PI*Math.floor((i+1)/2)*(i%2?1:-1)/16;
   if(driving && d<2.6 && Math.abs(Math.cos(angle-this.data.angle))>.55)continue;
   const x=p.x+Math.sin(angle)*d,z=p.z+Math.cos(angle)*d;
   if(driving?!clear(x,z):!canPark({x,z},angle+Math.PI/2))continue;
   if(visible(p,{x,z},.43))return {x,z};
  }
  return null;
 }
 toggleRide(){
  if(this.boating)return;
  const a=this.data;
  if(this.driving){
    const exit=this.spaceBeside(true);
    if(!exit){this.note('Move to an open spot to get out');return;}
    a.ride='foot';a.position=exit;this.note('On foot');
  }else if(this.canBoard){
    a.ride='van';a.position={x:a.van.x,z:a.van.z};a.angle=a.van.angle;this.note('Steer the van or tap your destination');
  }else{
    const point=this.spaceBeside(false);
    if(!point){this.stop();this.note('Step toward the street to call your van');return;}
    a.van={...point,angle:Math.atan2(point.x-a.position.x,point.z-a.position.z)+Math.PI/2};
    this.note('Van delivered. Tap Drive.');
  }
  this.stop();this.save();this.feedback('dash');
 }
 board(){
  if(this.boating||!this.data.owned.includes('deck'))return;
  if(this.driving){this.toggleRide();if(this.driving)return;}
  this.data.ride=this.data.ride==='skate'?'foot':'skate';this.stop();this.save();
  if(this.data.ride==='skate')this.note('Roll and jump. Tap again in the air to spin!');
 }
 // Skate tricks are played in the open world. A second tap near the
 // apex adds a spin. A line counts only the ground actually covered.
 spin=false;
 line=0;
 private landed=-10;
 private takeoff:Point|null=null;
 stop(){this.takeoff=null;this.spin=false;this.line=0;this.speed=0;this.steer=0;this.route=[];this.jump=0;}
 jumpNow(){
  if(this.driving||this.boating)return;
  if(this.jump){
   if(this.takeoff&&!this.spin&&this.jump>=.18&&this.jump<=.46){
    this.spin=true;this.feedback('light');
   }
   return;
  }
  this.jump=.62;this.feedback('dash');this.spin=false;
  this.takeoff=this.data.ride==='skate'?{...this.player}:null;
 }
 get prize(){return this.win?(this.data.completed.length===11?'All eleven stops complete!':tasks[this.win].title):'';}
 complete(id:string){
  if(!valid(id)||(id==='downtown'&&!this.hallReady))return;
  const a=this.data;
  const repeat=a.completed.includes(id);
  if(!repeat)a.completed.push(id);
  if(!a.visited.includes(id))a.visited.push(id);
  if(id==='river'&&!a.owned.includes('deck'))a.owned.push('deck');
  if(id==='station'){a.found=false;if(!repeat)a.companion=true;}
  if(id==='downtown')a.night=true;
  if(id==='stadium')a.tickets=[];
  const reward=repeat?15:tasks[id].pay;
  a.money+=reward;
  a.started=a.started.filter(k=>k!==id);
  delete a.mini[id];a.current='';
  if(id===a.track)a.track=order.find(k=>!a.completed.includes(k))||'';
  this.win=id;
  this.note('+$'+reward+' · '+(id==='river'&&!repeat?'Skateboard unlocked':tasks[id].title));
  this.stop();this.save();this.feedback(a.completed.length===11?'won':'clear');
 }
 accept(id:string){
  if(!valid(id)||this.boating)return;
  if(id==='downtown'&&!this.hallReady){
   this.note('Finish the other ten jobs to unlock City Hall');return;
  }
  const a=this.data;
  this.stop();a.track=id;
  const type=tasks[id].type;
  if(!a.started.includes(id))a.started.push(id);
  if(type==='buoys'){
   a.current='';a.ride='foot';
   if(a.moored){
    a.boat=a.moored.boat;a.position=a.moored.position;a.angle=a.moored.angle;a.moored=null;
   }else{
    a.boat=0;a.lapTime=0;a.position={x:19,z:34};
   }
  }else if(type==='hunt'||type==='delivery'||type==='dog'){
   this.note(this.goal?.name||tasks[id].title);
  }else{
   a.mini[id]??={seed:Math.floor(Math.random()*1e6)};
   a.current=id;
  }
  this.save();this.feedback('start');
 }
 dock(){
   if(!this.boating)return;
   const a=this.data;
   a.moored=a.boat<shoreline.length?{boat:a.boat,position:{...a.position},angle:a.angle}:null;
   a.boat=-1;a.position=door('echo');this.stop();
   if(a.moored)this.save(); // Finishing the lap saves the reward and docking together.
 }
 tick(dt:number,x:number,z:number){
   const a=this.data;
   dt=clamp(dt,0,.1);this.time+=dt;a.elapsed+=dt;this.hold=Math.max(0,this.hold-dt);
   this.jump=Math.max(0,this.jump-dt);
   if(Math.hypot(x,z)>.08)this.route=[];
   const van=this.driving;
   if(this.route.length){
    while(this.route.length&&distance(this.player,this.route[0])<.11)this.route.shift();
    if(this.route.length){const p=this.route[0];x=p.x-this.player.x;z=p.z-this.player.z;}
    else {this.stop();x=z=0;}
   }
   const norm=Math.hypot(x,z);
   const max=van?(a.owned.includes('turbo')?23:16.7):this.boating?6.8:a.ride==='skate'?10.6:a.owned.includes('sprint')?8.9:6.8;
   const move=norm>.07?Math.min(1,norm*(this.route.length?2:1))*max:0;
   this.speed+=(move-this.speed)*(1-Math.exp(-dt*(this.route.length?18:van?7:15)));
   if(!move&&this.speed<.05)this.speed=0;
   let dx=Math.sin(a.angle),dz=Math.cos(a.angle);
   if(norm>.07){
     const turn=Math.atan2(x,z)-a.angle;
     this.steer=Math.atan2(Math.sin(turn),Math.cos(turn));
     a.angle+=this.steer*(1-Math.exp(-dt*(van?10:18)));
     dx=x/norm;dz=z/norm;
   }else this.steer*=.82;
   // Avoid passing corners at low frame rates.
   let left=Math.min(this.route.length?norm:Infinity,this.speed*dt);
   const p=this.player;
   while(left>1e-5){
     const step=Math.min(.2,left),nx=p.x+dx*step,nz=p.z+dz*step;left-=step;
     if(this.boating){
      const scale=Math.max(1,Math.hypot((nx-19)/6.6,(nz-34)/12.6));
      p.x=19+(nx-19)/scale;p.z=34+(nz-34)/scale;
     }else{
      const radius=van?1.48:.43;
      if(clear(nx,p.z,radius))p.x=nx;
      if(clear(p.x,nz,radius))p.z=nz;
     }
   }
   if(!this.jump&&this.takeoff){
     if(a.ride==='skate'&&distance(this.takeoff,p)>2){
       this.line=(this.time-this.landed<2.3?this.line:0)+(this.spin?250:100);
       this.landed=this.time;
       const record=this.line>a.bestLine;
       if(record){a.bestLine=this.line;this.changed=true;}
       this.note((this.spin?'360 flip':'Kickflip')+' · '+this.line+' pts'+(record?' · Best line!':''));
       this.feedback(this.spin?'clear':'chip');
     }
     this.takeoff=null;this.spin=false;
   }
   if(van)a.van={...p,angle:a.angle};
   for(const point of places)if(!a.visited.includes(point.id)&&distance(door(point.id),p)<6){
     a.visited.push(point.id);this.changed=true;
   }
   if(this.boating){
     a.lapTime+=dt;
     if(distance(shoreline[a.boat],p)<1.75){
      a.boat++;if(this.route.length)this.stop();this.changed=true;this.feedback('chip');
      if(a.boat===shoreline.length){
       a.lap=Math.min(a.lap||Infinity,a.lapTime);this.dock();this.complete('echo');
      }
     }
   }else{
    if(a.started.includes('stadium'))tickets.forEach((ticket,i)=>{
     if(distance(p,ticket)<1.75&&!a.tickets.includes(i)){
      a.tickets.push(i);this.feedback('chip');this.changed=true;
      if(a.tickets.length===3)this.complete('stadium');
      else this.note('Found '+a.tickets.length+' of 3 tickets');
     }
    });
    if(this.dog&&distance(p,this.dog)<2.55){
     a.found=true;this.feedback('light');this.note('Pancake is following you!');this.changed=true;
    }
    if(distance(p,door('station'))<3.6){
     if(a.started.includes('market'))this.complete('market');
     else if(a.found)this.complete('station');
    }
   }
   if(this.changed)this.save();
 }
}
