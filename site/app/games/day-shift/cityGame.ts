import {byId,lakes,places} from './cityMap';
import {rampAt,rampBlocks,ramps} from './ramps';
import {garageCurb,canPark,recoverPosition,curbPickup,vanRadius,clamp,distance,nearby,path,clear,visible,type Point,type Spot} from './travel';
import {block,footing,measure,type Shape} from './footing';
import {Drive} from './crew/drive';
import {Walker,type Solid} from './crew/walk';
import type {Act,Mood} from './crew/body';
import {cloudAt,rainAt,wetAt} from './town/weather';
import type {JobKind} from './jobLogic';
import type {BoardSave} from '../night-shift/puzzleSave';
import {readBoard} from '../night-shift/puzzleSave';
import {makeGrid} from '../night-shift/gridLogic';

/** A framed shot. With `at` it is a conversation, without it a postcard: how high the lens is, what you are doing with your arms, what time the sun thinks it is, and which part of the screen is the picture. */
export type Shot={yaw:number;range:number;at?:Point;tilt?:number;hour?:number;rain?:boolean;/** Pointed at the van instead of at you, and what it is trying on. */van?:boolean;wear?:{paint:string;roof:string};pose?:[Act,Mood];frame?:{x:number;y:number;w:number;h:number}};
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
// Existing untagged mini saves still use the original missions above. Only a
// fresh acceptance writes an activity tag, including replays of those stops.
export const activities=['shop','lake','downtown','tacos'] as const;
export type Activity=typeof activities[number];
export const isActivity=(id:unknown):id is Activity=>activities.some(key=>key===id);
export const gigs={
 shop:{title:'Bend Bench',pitch:'Three conduit stubs for the crew before we roll out. Mark each piece, bend it and see if it fits the jig.',verb:'Try the bender',detail:'Mark and bend conduit',cash:75,repeat:30},
 lake:{title:'Charge Rush',pitch:'I’ve got three charging depots on the radio. Can you share the available power and get every EV out on time?',verb:'Dispatch the chargers',detail:'Share power across three EV bays',cash:110,repeat:45},
 downtown:{title:'Blackout Detective',pitch:'Our City Hall light show went dark. Follow the voltage clues on the model and find the faults before opening night.',verb:'Trace the blackout',detail:'Find the fault and light City Hall',cash:95,repeat:35},
 tacos:{title:'Taco Break',pitch:'The grill and blender share one little power cart. Get lunch ready, then grab a bite for a 90-second running boost.',verb:'Make lunch',detail:'Power the cart and eat for a speed boost',cash:50,repeat:20},
};
export const lunchPerk='Run 20% faster for 90 seconds on foot';
export const order=['shop','tacos','hollywood','griffith','lake','river','stadium','echo','market','station','downtown'];
export const key='shaffer-day-shift-v1';
const offset=(p:Point,x:number,z:number)=>({x:p.x+x,z:p.z+z});
export const spawn=offset(byId.shop,0,6.6);
export const door=(id:string)=>offset(byId[id],-1.65,5.92);
export const vanStart={...garageCurb,angle:-Math.PI/2};
const tickets=[[-9,9],[12,14],[9,-6]].map(([x,z])=>nearby(offset(byId.stadium,x,z),vanRadius));
const dogSpot=nearby(offset(byId.downtown,-7,6),vanRadius);
const allOtherStops=(ids:string[])=>order.every(id=>id==='downtown'||ids.includes(id));

// Keep the slalom, steering limits and saved boat position in the same ellipse.
const pond=lakes[1],rx=pond.rx-.4,rz=pond.rz-.4;
const lakeCenter={x:pond.x,z:pond.z};
const onPond=(x:number,z:number)=>offset(pond,x*rx,z*rz);
export const shoreline=[[0,-.79],[.58,-.36],[-.58,.36],[0,.79],[.58,.36],[-.58,-.36]]
 .map(([x,z])=>onPond(x,z));
const lakeRadius=(p:Point)=>Math.hypot((p.x-pond.x)/rx,(p.z-pond.z)/rz);
const inLake=(p:Point)=>lakeRadius(p)<=1+1e-12;
function lakePoint(p:Point){
 const scale=Math.max(1,lakeRadius(p));
 return offset(pond,(p.x-pond.x)/scale,(p.z-pond.z)/scale);
}

// The original street layout had different distances and directions between
// stops. Match each traveler and parked vehicle independently by its old door.
const legacyCenters:Record<string,[number,number]>={
 shop:[0,9],griffith:[-41,-76],hollywood:[-92,-14],lake:[14,-25],tacos:[-41,-14],
 echo:[33,26],river:[63,-46],stadium:[66,8],downtown:[77,61],market:[53,78],station:[102,48]
};
function migrateLocation(p:Point,drive:boolean){
 let nearest='shop',best=Infinity;
 for(const [id,[x,z]] of Object.entries(legacyCenters)){
  const d=distance(p,{x:x-1.65,z:z+5.92});
  if(d<best){nearest=id;best=d;}
 }
 const target=drive?offset(door(nearest),2.3,2.3):door(nearest);
 return recoverPosition(target,drive);
}
const migrateBoat=(p:Point)=>onPond((p.x-19)/6.6,(p.z-34)/12.6);
const valid=(id:unknown):id is string=>typeof id==='string'&&order.includes(id);
const list=(ids:unknown)=>Array.from(new Set(Array.isArray(ids)?ids.filter(valid):[]));
const amount=(n:number)=>Number.isFinite(n)?clamp(n,0,1000000):0;
type Kit='turbo'|'sprint'|'deck';
export const gear:{id:Kit;name:string;cost:number;detail:string}[]=[
 {id:'turbo',name:'Van tune-up',cost:105,detail:'Higher cruising speed'},
 {id:'sprint',name:'Running shoes',cost:65,detail:'Move 30% faster on foot'},
 {id:'deck',name:'Cruiser board',cost:130,detail:'Skate anywhere or earn it for free at the river'}
];
export type Stash={seed:number;activity?:Activity;text?:string;board?:BoardSave};
function first(){
 return {version:1,mapVersion:2,position:{...spawn},angle:0,van:{...vanStart},ride:'foot' as 'foot'|'van'|'skate',elapsed:0,
  money:0,lunchBoost:0,owned:[] as string[],completed:[] as string[],visited:[] as string[],track:'shop',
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
  const legacy=s.mapVersion==null||s.mapVersion===1;
  const locate=legacy?migrateLocation:recoverPosition;
  a.angle=Number.isFinite(s.angle)?s.angle:0;
  a.companion=s.companion===true&&a.completed.includes('station');
  a.night=s.night===true&&a.completed.includes('downtown');
  a.bestLine=Math.floor(amount(s.bestLine));
  a.lunchBoost=Math.min(90,amount(s.lunchBoost));
  a.days=Math.floor(amount(s.days));a.money=Math.floor(amount(s.money));a.elapsed=amount(s.elapsed);a.lap=amount(s.lap);a.lapTime=amount(s.lapTime);
  a.found=s.found===true&&a.started.includes('station');
  if(a.started.includes('stadium')&&Array.isArray(s.tickets))for(const ticket of s.tickets){
   if([0,1,2].includes(ticket)&&!a.tickets.includes(ticket)&&a.tickets.length<2)a.tickets.push(ticket);
  }
  if(a.started.includes('echo')&&Number.isInteger(s.boat)&&s.boat>=0&&s.boat<shoreline.length){
   a.boat=s.boat;a.ride='foot';a.track='echo';
   const p=legacy?migrateBoat(s.position):s.position;
   a.position=inLake(p)?{x:p.x,z:p.z}:{...lakeCenter};
  }else a.position=locate(s.position,a.ride==='van');
  if(a.ride==='van')a.van={...a.position,angle:a.angle};
  else if(Number.isFinite(s.van?.x)&&Number.isFinite(s.van?.z)){
   a.van={...locate(s.van,true),angle:Number.isFinite(s.van.angle)?s.van.angle:0};
  }
  if(a.boat<0&&a.started.includes('echo')&&s.moored){
   const {boat,position,angle}=s.moored;
   if(Number.isInteger(boat)&&boat>=0&&boat<shoreline.length&&position&&
      Number.isFinite(position.x)&&Number.isFinite(position.z)&&Number.isFinite(angle)){
    const p=legacy?migrateBoat(position):position;
    if(inLake(p))a.moored={boat,position:{x:p.x,z:p.z},angle};
   }
  }
  for(const id of order){
   const save=s.mini?.[id],kind=tasks[id].type;
   if(!save||!Number.isSafeInteger(save.seed)||!a.started.includes(id))continue;
   const resume:Stash={seed:save.seed};
   if(isActivity(id)&&save.activity===id)resume.activity=id;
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
 speed=0;steer=0;coasting=false;wallImpact=0;
 /** Your legs, whenever you are on them. */
 readonly legs=new Walker(.32);
 /** Holding shift, for people in a hurry. */
 run=false;
 /** Anything solid that moves: carts, cars, somebody's dog. */
 bumps:Shape[]=[];
 /** The view rises over the city. `lit` counts the addresses that are glowing, `at` is the one to look at. */
 flight:null|{t:number;lit:number;at:number}=null;
 camera:null|Shot=null;
 private soggy=false;
 private get played(){return this.data.elapsed/45;}
 /** Rain, clouds and wet streets, all from the hours on the clock. A camera can order its own weather. */
 get rain(){return this.camera?.rain===undefined?rainAt(this.played):+this.camera.rain;}
 get cloud(){return this.camera?.rain===undefined?cloudAt(this.played):+this.camera.rain;}
 get wet(){return this.camera?.rain===undefined?wetAt(this.played):+this.camera.rain;}
 /** Yaw of the follow camera. The controls are read relative to it. */
 look=0;
 /** How far the view is tipped and pulled back, and how long since a finger moved it. */
 tilt=0;zoom=1;swung=9;
 orbit(dx:number,dy:number){this.look+=dx;this.tilt=clamp(this.tilt+dy,-.42,.62);this.swung=0;}
 dolly(k:number){this.zoom=clamp(this.zoom*k,.45,1.7);}
 /** Today's company address. It leads unless a stop was picked on the map. */
 call:(Point&{name:string})|null=null;tracking:'call'|'place'='call';
 /** Golden hour after a day's work. */
 /** The hour on the clock. Eighteen real minutes make a day, and only while you are outside. */
 hour=15;
 /** The closest car going by, for the ears. */
 readonly passing={far:99,v:0};
 get evening(){return this.hour>=17.4||this.hour<5;}
 set evening(on:boolean){if(on){if(this.hour<17.4&&this.hour>=5)this.hour=17.4;}else this.hour=8.5;}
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
   if(this.call&&this.tracking==='call'&&!this.boating)return this.call;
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
   this.stop();this.data.track=id;this.tracking='place';this.save();
 }
 /** What is parked or standing around today. Walking routes go around it. */
 protected get about():Spot[]{
  const v=this.data.van,s=Math.sin(v.angle),c=Math.cos(v.angle);return this.driving||this.boating?[]:[-1.35,0,1.35].map(o=>({x:v.x+s*o,z:v.z+c*o,r:1.12}));
 }
 go(p:Point){
   if(!Number.isFinite(p.x)||!Number.isFinite(p.z))return;
   // Tucked in close to a wall, the van backs out to the street first.
   const tight=this.driving&&!clear(this.player.x,this.player.z,vanRadius)?recoverPosition(this.player,true):null;
   this.route=this.boating?[lakePoint(p)]:tight?[tight,...path(tight,p,true)]:path(this.player,p,this.driving,this.about);
   if(!this.route.length){
    const safe=recoverPosition(this.player,this.driving);
    if(!this.boating&&distance(safe,this.player)>.001){
     this.data.position=safe;
     if(this.driving)this.data.van={...safe,angle:this.data.angle};
     this.route=path(this.player,p,this.driving,this.about);
     this.note('Back on the closest street');
    }
    if(!this.route.length){this.stop();this.note('Try a spot on the street');}
   }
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
  const rings=driving?[2.12,1.85,2.78,3.15]:[4.18,3.55,4.62,3.05],from=driving?this.data.angle+Math.PI/2:Math.PI-this.look+.42;
  for(const d of rings)for(let i=0;i<32;i++){
   // Getting out, try the side doors first. Calling for the van, try somewhere you can see it land.
   const angle=from+Math.PI*Math.floor((i+1)/2)*(i%2?1:-1)/16;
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
    if(!point){
     this.stop();
     const pickup=curbPickup(this.player);
     a.van=pickup.van;
     this.go(pickup.approach);
     this.note('Heading to the van. Tap Drive at the curb.');
     this.save();this.feedback('dash');return;
    }
    a.van={...point,angle:Math.atan2(point.x-a.position.x,point.z-a.position.z)+Math.PI/2};
    this.note('Van delivered. Tap Drive.');
  }
  this.stop();this.save();this.feedback('dash');
 }
 board(){
  if(this.boating||!this.data.owned.includes('deck'))return;
  if(this.driving){this.toggleRide();if(this.driving)return;}
  // Nobody steps on or off in the air. On the ground you keep the speed you came with.
  if(this.jump>0)return;const v=this.speed,on=this.data.ride!=='skate',a=this.data.angle;
  this.data.ride=on?'skate':'foot';this.stop();
  if(on){this.hold=0;this.speed=Math.min(v,5.4);}else if(v>1.2){const l=this.legs,k=Math.min(v,6.2);l.place(this.player.x,this.player.z,a);l.vx=Math.sin(a)*k;l.vz=Math.cos(a)*k;this.speed=k;}
  this.save();
 }
 spin=false;
 stop(){this.legs.stop();this.wheel.place(this.player.x,this.player.z,this.data.angle);this.hand=false;this.coasting=false;this.spin=false;this.speed=0;this.steer=0;this.route=[];this.jump=0;}
 /** How high the boots are right now. */
 get hop(){return this.jump>0?1.27*this.leap*Math.sin(Math.PI*this.jump/.62):0;}
 private leap=1;
 /** Standing on a broken hydrant. Up you go. */
 spring(){this.leap=2.5;this.jump=.62;this.feedback('dash');}
 jumpNow(){
  if(this.driving||this.boating||this.jump)return;
  this.leap=1;this.jump=.62;this.feedback('dash');
 }
 mission(id:string):Mission{
  const stash=this.data.mini[id];
  return isActivity(id)&&(!stash||stash.activity===id)?{...tasks[id],...gigs[id]}:tasks[id];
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
  const title=this.mission(id).title,lunch=a.mini[id]?.activity==='tacos';
  if(lunch)a.lunchBoost=90;
  a.money+=reward;
  a.started=a.started.filter(k=>k!==id);
  delete a.mini[id];a.current='';
  if(id===a.track)a.track=order.find(k=>!a.completed.includes(k))||'';
  this.win=id;this.tracking='call';
  this.note('+$'+reward+' · '+(id==='river'&&!repeat?'Skateboard unlocked':title)+(lunch?' · '+lunchPerk:''));
  this.stop();this.save();this.feedback(a.completed.length===11?'won':'clear');
 }
 accept(id:string){
  if(!valid(id)||this.boating)return;
  if(id==='downtown'&&!this.hallReady){
   this.note('Finish the other ten jobs to unlock City Hall');return;
  }
  const a=this.data;
  this.stop();a.track=id;this.tracking='place';
  const type=tasks[id].type;
  if(!a.started.includes(id))a.started.push(id);
  if(type==='buoys'){
   a.current='';a.ride='foot';
   if(a.moored){
    a.boat=a.moored.boat;a.position=a.moored.position;a.angle=a.moored.angle;a.moored=null;
   }else{
    a.boat=0;a.lapTime=0;a.position={...lakeCenter};
   }
  }else if(type==='hunt'||type==='delivery'||type==='dog'){
   this.note(this.goal?.name||tasks[id].title);
  }else{
   a.mini[id]??={seed:Math.floor(Math.random()*1e6),...(isActivity(id)?{activity:id}:{})};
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
 readonly wheel=new Drive();/** Hand brake. */hand=false;
 private seen:Shape[]=[];
 private readonly bump=(x:number,z:number,o:{d:number;nx:number;nz:number},over:number,climb:boolean)=>footing(x,z,o,over,this.seen,climb||this.lined);
 private lined=false;private off='';
 /** Four wheels left the ground at a ramp and came back down. */
 protected leaped(ramp:string,seconds:number){void ramp;void seconds;}
 /** Something on the LA list happened. `most` keeps the best try instead of adding them up. */
 deed(id:string,by=1,most=false){void id;void by;void most;}
 private slid=0;private clean=0;
 /** You have the wheel. */
 private drive(dt:number,x:number,z:number){
  const a=this.data,p=this.player,w=this.wheel;if(Math.hypot(w.x-p.x,w.z-p.z)>.05||Math.abs(Math.atan2(Math.sin(w.a-a.angle),Math.cos(w.a-a.angle)))>.05)w.place(p.x,p.z,a.angle);
  // Coming at a ramp from the low end, it is a road. From any other side it is a wall.
  this.lined=ramps.some(r=>{
   const dx=p.x-r.x,dz=p.z-r.z;if(dx*dx+dz*dz>50)return false;const s=Math.sin(r.angle),c=Math.cos(r.angle),u=dx*s+dz*c,v=dx*c-dz*s;
   if(Math.sin(a.angle)*s+Math.cos(a.angle)*c<=.80||Math.abs(v)>=1.7||u>=r.len/2+.3)return false;
   // Close enough to the middle counts, and the tires find the rest of the way.
   if(u<-r.len/2&&w.pace>0&&Math.abs(v)>.4){const k=Math.sign(v)*Math.min(Math.abs(v)-.4,dt*w.pace*.24);w.x-=k*c;w.z+=k*s;}
   return true;
  });
  this.seen.length=0;for(const q of this.bumps)if(q!==this.parked)this.seen.push(q);
  w.step(dt,x,z,this.hand,a.owned.includes('turbo')?23:16.7,this.bump,(u,v)=>{const r=rampAt({x:u,z:v});return r&&Math.sin(w.a)*Math.sin(r.ramp.angle)+Math.cos(w.a)*Math.cos(r.ramp.angle)>.5?{height:r.height,slope:r.slope}:null;});
  p.x=w.x;p.z=w.z;a.angle=w.a;this.speed=Math.abs(w.pace);this.steer=w.steer;
  this.slid=w.slip>.4&&!w.flying&&this.speed>3?this.slid+dt:0;if(this.slid>=2)this.deed('slide',2,true);
  this.clean=w.hit>.14?0:this.clean+this.speed*dt;if(this.clean>=100)this.deed('clean',this.clean,true);
  const r=w.flying?null:rampAt(p);if(r)this.off=r.ramp.id;else if(w.landed){if(this.off&&w.landed>.45)this.leaped(this.off,w.landed);this.off='';}else if(w.y<=0)this.off='';
 }
 /** Four little wheels and no motor. The adventure knows how. */
 protected glide(dt:number,x:number,z:number){this.roll(dt,x,z,Math.hypot(x,z),false);}
 /** Wheels, blades and swans. */
 protected roll(dt:number,x:number,z:number,norm:number,guided:boolean){
   const a=this.data,van=this.driving;
   const max=van?(a.owned.includes('turbo')?23:16.7):this.boating?6.8:10.6;
   let move=norm>.0001?(guided?1:Math.min(1,norm))*max:0;
   const skating=a.ride==='skate'&&!guided;
   let dx=Math.sin(a.angle),dz=Math.cos(a.angle);
   if(move){
     let bearing=Math.atan2(x,z);
     if(van&&guided&&this.route.length>1&&norm<3.5){
      // Begin steering before a turn, including at low frame rates.
      const here=this.route[0],next=this.route[1];
      const turn=Math.atan2(next.x-here.x,next.z-here.z)-bearing;
      const corner=Math.atan2(Math.sin(turn),Math.cos(turn));
      bearing+=corner*.38*(1-norm/3.5);
      move*=1-Math.min(.46,Math.abs(corner)*.24)*(1-norm/3.5);
     }
     const turn=bearing-a.angle;
     this.steer=Math.atan2(Math.sin(turn),Math.cos(turn));
     a.angle+=skating&&this.speed>1.5
      ?clamp(this.steer,-dt*(this.jump?.6:Math.max(4.6,9-.42*this.speed)),dt*(this.jump?.6:Math.max(4.6,9-.42*this.speed)))
      :this.steer*(1-Math.exp(-dt*(van?13:18)));
     a.angle=Math.atan2(Math.sin(a.angle),Math.cos(a.angle));
     if(van&&!guided){
      // Turn into a joystick command instead of sliding sideways at full speed.
      const alignment=Math.max(0,Math.cos(a.angle-bearing));
      move*=alignment;
      this.speed=Math.min(this.speed,max*alignment);
      dx=Math.sin(a.angle);dz=Math.cos(a.angle);
     }else if(skating){
      dx=Math.sin(a.angle);dz=Math.cos(a.angle);
      if(!this.jump)move*=1-.53*Math.min(1,Math.abs(this.steer)/Math.PI);
     }else{
      dx=x/norm;dz=z/norm;
     }
   }else this.steer*=Math.exp(-dt*12);
   // Explicit pushes coast. Stick-only riding keeps a short stopping
   // distance when released, even if the last input was on a touch screen.
   if(move||!skating||this.speed<1.2)this.coasting=false;
   // Wheels coast after you let go. Airborne steering only carves slightly.
   const response=guided?18:van?(move<this.speed?11:6.5):skating?(this.jump&&this.speed>1?.09:move?(move<this.speed?5:this.speed<3.5?8:2.7):this.coasting?.54:3.8):15;
   this.speed+=(move-this.speed)*(1-Math.exp(-dt*response));
   if(!move&&this.speed<.05)this.speed=0;
   // Avoid passing corners at low frame rates.
   let left=Math.min(this.route.length?norm:Infinity,this.speed*dt);
   const p=this.player;
   while(left>1e-5){
     const step=Math.min(.2,left),nx=p.x+dx*step,nz=p.z+dz*step;left-=step;
     if(this.boating){
      const point=lakePoint({x:nx,z:nz});
      p.x=point.x;p.z=point.z;
     }else{
      const radius=van?vanRadius:.43;
      const board=a.ride==='skate'&&!guided,open=(x:number,z:number)=>board?clear(x,z,radius,false)&&!rampBlocks(x,z,p):clear(x,z,radius)||van&&!clear(p.x,p.z,radius);
      if(open(nx,p.z))p.x=nx;else if(skating)this.wallImpact=Math.max(this.wallImpact,Math.abs(dx)*this.speed);
      if(open(p.x,nz))p.z=nz;else if(skating)this.wallImpact=Math.max(this.wallImpact,Math.abs(dz)*this.speed);
     }
   }
 }
 private readonly solid:Solid=(x,z,o)=>footing(x,z,o,this.hop,this.bumps);
 private readonly parked=block(0,0,2.06,4.6,0,2.4);
 /** On foot. Push the stick a little to stroll and all the way to run. */
 private around={x:0,z:0,side:-1};
 /** Where a line from the feet first meets something, or Infinity. */
 private meets(b:Shape,x:number,z:number,ux:number,uz:number,far:number,room:number){
  const dx=b.x-x,dz=b.z-z;
  if(b.k===1){const r=b.r+room,along=dx*ux+dz*uz,off=dx*uz-dz*ux;return along<0||Math.abs(off)>=r?Infinity:Math.max(0,along-Math.sqrt(r*r-off*off));}
  if(b.k===2)return Infinity;
  const lx=dz*b.s-dx*b.c,lz=-dx*b.s-dz*b.c,vx=ux*b.c-uz*b.s,vz=ux*b.s+uz*b.c;let t0=0,t1=far;
  for(const [o,v,h] of [[lx,vx,b.w+room],[lz,vz,b.d+room]] as const){if(Math.abs(v)<1e-5){if(Math.abs(o)>h)return Infinity;continue;}const a=(-h-o)/v,e=(h-o)/v;t0=Math.max(t0,Math.min(a,e));t1=Math.min(t1,Math.max(a,e));}
  return t0<t1?t0:Infinity;
 }
 /** Routes are drawn on the map. Coffee carts, parked vans and people with questions are not on the map. Walk around them. */
 private skirt(x:number,z:number,norm:number):Point{
  const p=this.player,ux=x/norm,uz=z/norm;let hit:Shape|null=null,first=Math.min(norm,6);
  for(const b of this.bumps){const t=this.meets(b,p.x,p.z,ux,uz,first,.38);if(t<first){first=t;hit=b;}}
  if(!hit)return {x,z};
  const b=hit,goal=this.route[0],last=this.route.length===1;measure(b,goal.x,goal.z,this.close);
  if(this.close.d<.42){
   // The mark itself is taken. Close enough, or on to the next one.
   if(!last){this.route.shift();const q=this.route[0];return {x:q.x-p.x,z:q.z-p.z};}
   measure(b,p.x,p.z,this.close);if(this.close.d<.6){this.stop();return {x:0,z:0};}
  }
  const ways:Point[]=[];
  if(b.k===1)for(const s of [1,-1])ways.push({x:b.x+uz*s*(b.r+.60),z:b.z-ux*s*(b.r+.60)});
  else if(b.k===0)for(const [i,j] of [[1,1],[1,-1],[-1,-1],[-1,1]]){const u=i*(b.w+.55),v=j*(b.d+.55);ways.push({x:b.x+u*b.c+v*b.s,z:b.z-u*b.s+v*b.c});}
  const again=Math.hypot(this.around.x-b.x,this.around.z-b.z)<1.5;let best=0,least=Infinity;
  const wall=(a:Point,c:Point)=>{const d=distance(a,c)||.01;return this.meets(b,a.x,a.z,(c.x-a.x)/d,(c.z-a.z)/d,d,.25)<d-.05?30:0;};
  ways.forEach((w,i)=>{const d=distance(p,w);if(d<.3)return;
   // From that corner, straight on or around one more.
   let rest=distance(w,goal)+wall(w,goal);if(rest>=30)for(const q of ways)if(q!==w)rest=Math.min(rest,distance(w,q)+wall(w,q)+distance(q,goal)+wall(q,goal));
   let cost=d+wall(p,w)+rest;if(footing(w.x,w.z,this.close).d<.33)cost+=20;
   for(const o of this.bumps)if(o!==b){measure(o,w.x,w.z,this.close);if(this.close.d<.34)cost+=20;}
   if(again&&this.around.side===i)cost-=2;if(cost<least){least=cost;best=i;}});
  this.around.x=b.x;this.around.z=b.z;this.around.side=best;const w=ways[best];return w?{x:w.x-p.x,z:w.z-p.z}:{x,z};
 }
 private readonly close={d:9,nx:0,nz:1};
 /** How far a jog has opened up, 0 to 1. */
 private wind=0;
 private hike(dt:number,x:number,z:number,norm:number,guided:boolean){
   const a=this.data,p=this.player,l=this.legs;
   if(Math.hypot(l.x-p.x,l.z-p.z)>.02)l.place(p.x,p.z,a.angle);else if(Math.abs(Math.atan2(Math.sin(l.yaw-a.angle),Math.cos(l.yaw-a.angle)))>.02)l.yaw=a.angle;
   // A light push is a walk. Past that you jog, and a jog that keeps going opens up into a run.
   const quick=(a.owned.includes('sprint')?1.28:1)*(a.lunchBoost>0?1.2:1),push=guided?1:Math.min(1,norm);
   this.wind=clamp(this.wind+(push>.86&&l.speed>3.6&&!l.skid?dt/1.7:-dt*2.5),0,1);
   let pace=norm<1e-4?0:push<.55?1+push*1.75:(.56+.44*(push-.55)/.45)*(5.3+1.7*this.wind)*quick;if(this.run&&pace)pace=Math.max(pace,7.6*quick);
   if(guided&&this.route.length===1&&norm<1.6)pace=Math.min(pace*(.35+.65*norm/1.6),Math.max(.7,norm/Math.max(dt,.001)*.9));
   if(guided&&norm>.01){const w=this.skirt(x,z,norm);x=w.x;z=w.z;if(!this.route.length)pace=0;}
   // Lined up with a trunk or a pole: step around it.
   if(guided&&l.stuck>.08&&norm>.01){const s=Math.floor(this.time/.9)%2?1:-1,q=1.15*s,cx=x*Math.cos(q)+z*Math.sin(q),cz=z*Math.cos(q)-x*Math.sin(q);x=cx;z=cz;}
   const v=a.van;Object.assign(this.parked,{x:v.x,z:v.z,c:Math.cos(v.angle),s:Math.sin(v.angle)});if(!this.bumps.includes(this.parked))this.bumps.push(this.parked);
   l.step(dt,x,z,pace,this.solid,[],this.jump>0?.22:1);
   // Running at a bench or a low rail, you hop it.
   if(!this.jump&&l.speed<l.r&&pace>4)void 0;
   p.x=l.x;p.z=l.z;a.angle=l.yaw;this.speed=l.speed;this.steer=0;
   if(guided&&l.stuck>1.4){this.stop();this.note('Try a spot on the street');}
 }
 tick(dt:number,x:number,z:number){
   const a=this.data;
   dt=clamp(dt,0,.1);this.time+=dt;this.hour=(this.hour+dt/45)%24;if(this.hour<.25)this.deed('midnight');a.elapsed+=dt;this.hold=Math.max(0,this.hold-dt);
   {const r=this.rain;if(r>.35&&!this.soggy){this.soggy=true;this.note('Rain. In Los Angeles. Everybody stay calm.');this.hold=4;}else if(r<.05)this.soggy=false;if(r>.5&&!this.driving)this.deed('rain');}
   this.jump=Math.max(0,this.jump-dt/(this.data.ride==='foot'?Math.sqrt(this.leap):1));
   if(Math.hypot(x,z)>.1)this.route=[];
   else x=z=0;
   const van=this.driving;
   if(this.route.length){
    // Boots round off the corners and settle on the last mark. Wheels follow the line exactly.
    const walking=a.ride==='foot'&&!this.boating;
    while(this.route.length){
     const q=this.route[0],d=distance(this.player,q),last=this.route.length===1;
     if(d>=(walking?last?Math.max(.14,this.speed*dt):Math.max(.34,this.speed*dt*1.25):.001))break;
     if(walking&&last){a.position={x:q.x,z:q.z};this.legs.place(q.x,q.z,a.angle);}
     this.route.shift();
    }
    if(this.route.length){const p=this.route[0];x=p.x-this.player.x;z=p.z-this.player.z;}
    else {this.stop();x=z=0;}
   }
   const norm=Math.hypot(x,z);
   const onFoot=a.ride==='foot'&&!this.boating;
   const guided=this.route.length>0,p=this.player,fromX=p.x,fromZ=p.z;
   this.wallImpact=0;
   if(onFoot)this.hike(dt,x,z,norm,guided);else if(van&&!guided)this.drive(dt,x,z);else if(a.ride==='skate'&&!guided&&!this.boating)this.glide(dt,x,z);else this.roll(dt,x,z,norm,guided);
   if(onFoot&&a.lunchBoost>0&&Math.hypot(p.x-fromX,p.z-fromZ)>.001)a.lunchBoost=Math.max(0,a.lunchBoost-dt);
   if(!onFoot&&!guided&&(a.ride!=='skate'||this.boating)&&dt>0&&Math.hypot(p.x-fromX,p.z-fromZ)<.00001)this.speed=0;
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
