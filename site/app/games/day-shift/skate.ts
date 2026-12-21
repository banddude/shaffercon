import {clamp,distance,type Point} from './travel';
import {approach,sweepBoard} from './skateCollision';
export {approach} from './skateCollision';

// The first seven indices belong to existing saves. Flip = kick (+) / heel (-).
// Shove & turn count half-revolutions, positive for a regular frontside turn.
const tail=[
 {name:'Ollie',hint:'Tap',key:'Space',points:65,flip:0,shove:0,turn:0},
 {name:'Kickflip',hint:'←',key:'J',points:125,flip:1,shove:0,turn:0},
 {name:'Heelflip',hint:'→',key:'L',points:135,flip:-1,shove:0,turn:0},
 {name:'BS pop shove-it',hint:'↓',key:'K',points:115,flip:0,shove:-1,turn:0},
 {name:'Frontside 180',hint:'↑',key:'I',points:145,flip:0,shove:1,turn:1},
 {name:'Tre flip',hint:'↙',key:'U',points:220,flip:1,shove:-2,turn:0},
 {name:'Varial heelflip',hint:'↘',key:'O',points:185,flip:-1,shove:1,turn:0},
 {name:'Varial kickflip',hint:'↖',key:'H',points:165,flip:1,shove:-1,turn:0},
 {name:'Hardflip',hint:'↗',key:'N',points:200,flip:1,shove:1,turn:0}
];
export const bank=tail.length;
// Mirror horizontal directions at the other end of the deck. Translate
// inputs, never renumber tricks already recorded in a player's log.
const noseMap=[0,2,1,3,4,6,5,8,7];
export function trickIndex(dir:number,nose=false,switched=false){
 return (nose?bank:0)+(nose!==switched?noseMap[dir]:dir);
}
export const tricks=[...tail,...tail.map((item,i)=>({
  ...item,shove:item.turn?item.shove:-item.shove,hint:tail[noseMap[i]].hint,key:'Shift + '+tail[noseMap[i]].key,points:item.points+40,
  name:['Nollie','Nollie kickflip','Nollie heelflip','Nollie BS pop shove-it','Nollie FS 180','Nollie 360 flip','Nollie varial heelflip','Nollie varial kickflip','Nollie hardflip'][i]
}))];
// Tail / nose identify the trailing / leading end in the direction of travel.
// A switch rider popping from the leading end is riding fakie.
export type Direction=-1|0|1;
export const perSetup=15,bookSize=perSetup*4;
export function resolveTrick(index:number,switched=false,direction:Direction=0){
 const nose=index>=bank,kind=index%bank;
 const prefix=switched?(nose?'Fakie ':'Switch '):nose?'Nollie ':'';
 const t=tricks[index];
 const body=kind===4?direction||1:kind<3?direction:0;
 const scoop=kind===3?direction||-1:0;
 // With +Z travel, positive yaw is regular FS. Fakie keeps the regular
 // rotation convention even though the skater is rolling backwards.
 const fs=switched&&!nose?-1:1;
 const turn=body*fs;
 const shove=turn||scoop*fs||t.shove*(switched?-1:1);
 let slot=kind,name=switched?prefix+tail[kind].name.toLowerCase():t.name;
 if(body){
   const part=kind===4?0:kind;
   slot=part===0?(body>0?4:9):part===1?(body>0?11:12):(body>0?13:14);
   if(switched&&nose)name=(body>0?'FS ':'')+'Half Cab'+['',' flip',' heel'][part];
   else name=(prefix?prefix+(body>0?'FS ':'BS '):body>0?'Frontside ':'Backside ')+['180','flip','heelflip'][part];
 }else if(scoop){
   slot=scoop>0?10:3;
   name=prefix+(scoop>0?'FS':'BS')+' pop shove-it';
 }
 const code=(Number(switched)*2+Number(nose))*perSetup+slot;
 // A directed tap and a vertical 180 flick are the same trick.
 const base=body&&kind===0?index+4:index;
 return {code,base,name,turn,shove,flip:t.flip,points:tricks[base].points+(body&&t.flip?105:0)};
}
export function trickName(index:number,switched=false,direction:Direction=0){
 return resolveTrick(index,switched,direction).name;
}
export const grindNames=['50-50','5-0','Nosegrind','Boardslide'];
export const manuals=['Manual','Nose manual'];
export const airtime=.82;
const smooth=(n:number)=>{const t=clamp(n,0,1);return t*t*(3-2*t);};
export function flick(dx:number,dy:number){
 if(Math.hypot(dx,dy)<14)return 0;
 const octant=Math.round(Math.atan2(dy,dx)*4/Math.PI);
 return [1,7,4,8,2,6,3,5,1][octant+4];
}
type Lock=NonNullable<ReturnType<typeof approach>>&{kind:number;pace:number;time:number;distance:number;centered:boolean;side:number};
// Frontside approaches put the rail in front of the toes. The rider
// slides facing backwards on FS boardslides, forwards on BS ones.
const slideAngle=(side:number,switched:boolean)=>(side===1?-1:1)*(switched?-1:1)*Math.PI/2;
const railPitch=(kind:number)=>kind===1?-.235:kind===2?.235:0;
// Centre of the deck is .16 above ground. Place the underside on a
// boardslide, or the lower surface of the low truck on a grind.
const baseHeight=(height:number,kind:number)=>Math.max(.012,height-(kind===3?.122:.038)+Math.sin(Math.abs(railPitch(kind)))*.393);
export type RideCheckpoint={rail:string;side?:number;travel:number;pace:number;time:number;balance:number;line:number;streak:number};
export class StreetSkate{
 trick=0;start:Point|null=null;
 streak=0;score=0;line=0;chain=0;best=0;
 last=-1;perfect=false;switched=false;
 landing=0;label='';show=0;
 mode=0;lock:Lock|null=null;manual=0;queued=0;balance=0;
 nearby:ReturnType<typeof approach>=null;
 railMoves:number[]=[];landed:number[]=[];spots:string[]=[];
 lean=0;charging=false;load=0;push=0;private kick=0;private kickDelay=0;
 private airFrom=0;private offAngle=0;private offPitch=0;
 private ignore='';private bail=0;private manualRun=0;private holdTime=0;
 private descent=0;private dropFrom=0;private exitSpin=0;private exitPitch=0;
 private railSide=0;private aim=0;private startStance=false;private lateAt=0;private pivot=0;
 private current=resolveTrick(0);
 armed:Direction=0;
 constructor(public collection:number[]=[],switched=false){this.switched=switched;}
 checkpoint():RideCheckpoint|null{
   const l=this.lock;
   return l?{rail:l.rail.id,side:l.side,travel:l.distance,pace:l.pace,time:l.time,balance:this.balance,line:this.line,streak:this.streak}:null;
 }
 restoreRide(c:RideCheckpoint|null,player:Point,angle:number){
   if(!c||![c.travel,c.pace,c.time,c.balance,c.line,c.streak].every(Number.isFinite))return;
   const rail=approach(player,angle,c.rail);
   if(!rail||rail.rail.id!==c.rail||rail.along<0||rail.gap>.06)return;
   this.lock={...rail,kind:this.mode,pace:clamp(c.pace,5.5,9),time:clamp(c.time,0,10),
     centered:true,side:c.side===1||c.side===-1?c.side:0,distance:clamp(c.travel,0,rail.along)};
   this.balance=clamp(c.balance,-1,1);this.line=clamp(c.line,0,this.score);
   this.streak=clamp(Math.floor(c.streak),1,5);this.chain=2.35;
 }
 get bailed(){return this.bail>0;}
 stride(){this.kick=.62;this.kickDelay=1.28;}
 // Test the same approach and deck height used by the landing solver.
 private target(p:Point,angle:number,remaining:number,speed:number){
   const r=approach(p,angle);
   if(!this.start||!r||r.rail.id===this.ignore||speed<=2.25||remaining>=.31)return null;
   if(r.along>=r.length-.32||r.along+remaining*speed<-.54)return null;
   return r;
 }
 move(from:Point,to:Point,angle:number,remaining:number,dt:number,speed:number,wallImpact=0,van?:Point&{angle:number}){
   if(this.lock)return null;
   const target=this.target(to,angle,remaining,speed);
   const contact=sweepBoard(from,to,angle,t=>this.start?this.pose(remaining+dt*(1-t)).height:0,
      target?.rail.id??'',this.ignore,van);
   if(!contact&&wallImpact<4.6)return null;
   if(!contact||wallImpact>=4.6||speed*contact.impact>3.25){
     this.clear();this.bail=.34;this.show=1.05;this.label=contact?'Clipped a '+contact.hit:'Hard stop';
     return 0;
   }
   return speed*(1-contact.impact*.78);
 }
 get caught(){return !!this.start&&this.perfect;}
 get balancing(){return !!this.lock||!!this.manual;}
 get spot(){return this.lock?.rail||this.nearby?.rail;}
 get railName(){
   const side=this.lock?.side;
   return (side===1?'FS ':side===-1?'BS ':'')+grindNames[this.chosen];
 }
 get railTime(){return this.lock?.time||0;}
 get manualDistance(){return this.manualRun;}
 get grounded(){return !this.start&&!this.lock&&!this.descent;}
 get chosen(){return this.lock?.kind??this.mode;}
 get stance(){return this.switched?'Switch':'Regular';}
 get name(){return this.current.name;}
 get canSwitch(){return this.grounded&&!this.manual&&!this.bail&&!this.charging;}
 changeStance(){
   if(!this.canSwitch)return false;
   this.switched=!this.switched;this.pivot=.28;this.push=this.kick=0;
   return true;
 }
 private canTurn(remaining:number){return !this.current.turn&&this.trick%bank<3&&remaining>.39;}
 preview(index:number,remaining:number){
   if(!this.start)return trickName(index,this.switched,this.armed);
   const k=index%bank;
   return (k===3||k===4)&&this.canTurn(remaining)?trickName(this.trick,this.startStance,k===4?1:-1):'Catch';
 }
 direct(direction:1|-1,remaining:number){
   if(!this.start){this.armed=this.armed===direction?0:direction;return;}
   if(this.canTurn(remaining)){
     this.current=resolveTrick(this.trick,this.startStance,direction);
     this.lateAt=1-remaining/airtime;
   }
 }
 setMode(i:number){if(!this.lock&&grindNames[i])this.mode=i;}
 toggleManual(side:number){
   if(this.manual){this.stopManual(false);return;}
   this.queued=this.queued===side?0:side;
 }
 clear(){
   this.armed=0;this.pivot=0;this.start=null;this.chain=0;this.streak=0;this.line=0;this.landing=0;this.show=0;
   this.lock=null;this.manual=this.queued=this.balance=this.manualRun=this.descent=0;
   this.lean=0;this.charging=false;this.load=this.kick=this.push=this.aim=0;this.ignore='';this.nearby=null;this.bail=this.kickDelay=0;this.perfect=false;
 }
 private add(code:number,base:number,name:string,moving=true){
   if(!this.chain||!moving){this.streak=0;this.line=0;}
   this.streak=moving&&this.last!==code?Math.min(5,this.streak+1):1;
   this.last=code;this.chain=moving?2.35:0;
   const bonus=Math.round(base*this.streak*(moving?1:.25));
   this.line+=bonus;this.score+=bonus;this.best=Math.max(this.best,this.line);
   this.label=name+' +'+bonus;this.show=1.22;
 }
 private bankRide(id:number,distance:number){
   if(distance<.8)return;
   const name=id<4?this.railName:manuals[id-4];
   this.add(100+id,Math.round((id<4?60:25)+Math.min(20,distance)*(id<4?16:8)),name);
   if(!this.railMoves.includes(id))this.railMoves.push(id);
 }
 private stopManual(failed:boolean){
   if(!failed)this.bankRide(this.manual===1?4:5,this.manualRun);
   this.manual=this.manualRun=this.queued=this.balance=this.lean=0;
 }
 private endRail(failed:boolean,popping=false){
   const l=this.lock!;
   if(!failed){
     this.bankRide(l.kind,l.distance);
     if(l.distance>=.8&&!this.spots.includes(l.rail.id))this.spots.push(l.rail.id);
   }
   this.ignore=l.rail.id;this.lock=null;this.balance=this.lean=0;
   if(!popping){
    this.descent=.32;this.dropFrom=baseHeight(l.rail.height,l.kind);
    this.exitSpin=l.kind===3?slideAngle(l.side,this.switched):0;this.exitPitch=railPitch(l.kind);
   }
 }
 private slip(){
   if(this.lock)this.endRail(true);else this.stopManual(true);
   this.bail=.38;this.chain=0;this.streak=0;this.line=0;
   this.label='Lost balance';this.show=1;
 }
 pick(index:number,p:Point,remaining:number){
  this.charging=false;
  if(!tricks[index]||this.bail>0)return false;
  if(this.start){
   // A vertical second flick adds a late body/board turn to straight pops.
   if(this.canTurn(remaining)&&(index%bank===4||index%bank===3)){
     this.direct(index%bank===4?1:-1,remaining);return false;
   }
   if(remaining>.18&&remaining<.55)this.perfect=true;
   return false;
  }
  const l=this.lock;
  this.airFrom=l?baseHeight(l.rail.height,l.kind):this.manual?.076:this.descent?this.dropFrom*(this.descent/.32):0;
  this.offAngle=l?.kind===3?slideAngle(l.side,this.switched):this.exitSpin*smooth(this.descent/.32);
  this.offPitch=l?railPitch(l.kind):this.manual*-.19;
  if(l)this.endRail(false,true);
  if(this.manual)this.stopManual(false);
  this.descent=this.pivot=this.lateAt=this.aim=0;
  this.current=resolveTrick(index,this.switched,this.armed);this.armed=0;
  this.start={...p};this.trick=index;this.startStance=this.switched;this.perfect=false;this.landing=0;
  return true;
 }
 private land(player:Point){
   if(!this.start)return;
   const run=distance(this.start,player);
   this.start=null;this.landing=.22;
   const {turn,code,points,base}=this.current;
   if(turn)this.switched=!this.switched;
   this.add(code,points+(this.perfect?75:0),(this.perfect?'Clean ':'')+this.name,run>1.6);
   if(!this.landed.includes(base))this.landed.push(base);
   if(!this.collection.includes(code))this.collection.push(code);
 }
 // Rail motion is a one-dimensional constraint. Holding the approach
 // direction through entry is neutral until the stick first centres.
 grind(dt:number,player:Point,x:number,z:number){
   const l=this.lock!;
   l.time+=dt;
   if(Math.abs(x)<.24||Math.abs(z)>.58)l.centered=true;
   const lean=this.lean||(l.centered?clamp(x,-1,1):0);
   const drift=(l.kind%2?1:-1)*(.35+l.kind*.075)+.37*Math.sin(5*l.time);
   this.balance=clamp(this.balance+dt*(drift+this.balance*.53+lean*1.95),-1,1);
   const delta=Math.min(l.length-l.along,l.pace*dt);
   l.along+=delta;l.distance+=delta;
   const origin=l.dir>0?l.rail.a:l.rail.b;
   player.x=origin.x+l.along*l.ux;player.z=origin.z+l.along*l.uz;
   if(Math.abs(this.balance)>=1)this.slip();
   else if(l.along>=l.length-.001)this.endRail(false);
 }
 step(dt:number,remaining:number,player:Point,angle:number,speed:number,moved:number){
   this.pivot=Math.max(0,this.pivot-dt);
   this.landing=Math.max(0,this.landing-dt);this.show=Math.max(0,this.show-dt);
   this.bail=Math.max(0,this.bail-dt);this.descent=Math.max(0,this.descent-dt);
   this.load=clamp(this.load+dt*(this.charging?4:-8),0,1);
   this.kickDelay=Math.max(0,this.kickDelay-dt);
   if(!this.lock&&!this.start&&!this.manual&&!this.descent&&speed>1&&!this.kickDelay){
     this.stride();
   }
   this.kick=Math.max(0,this.kick-dt);
   if(this.start||this.lock||this.manual||this.pivot||speed<.5)this.kick=0;
   this.push=Math.sin(this.kick*Math.PI/.62);
   this.nearby=approach(player,angle);
   if(this.ignore&&!this.descent&&!this.start&&this.nearby?.rail.id!==this.ignore)this.ignore='';
   if(!this.balancing&&!this.start)this.chain=Math.max(0,this.chain-dt);
   if(this.start){
     const rail=this.target(player,angle,remaining,speed);
     if(rail){
       const level=baseHeight(rail.rail.height,this.mode);
       if(!this.aim){
         // Measure at takeoff, before centering on the rail or landing a 180.
         const offset=rail.offset+(this.start.x-player.x)*rail.uz-(this.start.z-player.z)*rail.ux;
         this.railSide=Math.abs(offset)<.04?0:Math.sign(offset)*(this.startStance?-1:1);
       }
       // Ease onto the bar over the catch instead of snapping sideways at lock.
       const prior=this.aim;
       this.aim=smooth((.31-remaining)/.16);
       const shift=rail.offset*(this.aim-prior)/Math.max(.001,1-prior);
       player.x-=shift*rail.uz;player.z+=shift*rail.ux;
       if(rail.along>=(rail.rail.kind==='bar'||rail.rail.kind==='ledge'?-1.42:-.56)&&this.pose(remaining).height<=level+.025){
         this.land(player);
         this.lock={...rail,side:this.railSide,along:Math.max(0,rail.along),kind:this.mode,pace:clamp(speed*.84,5.5,9),time:0,centered:false,distance:0};
         this.balance=0;this.grind(0,player,1,0);
         return true;
       }
     }else this.aim=0;
     if(!remaining)this.land(player);
   }
   if(this.grounded&&!this.manual&&this.queued&&speed>1.5){
     this.manual=this.queued;this.queued=0;this.holdTime=this.manualRun=0;
   }
   if(this.manual){
     this.holdTime+=dt;
     this.manualRun+=moved;
     this.balance=clamp(this.balance+dt*(.17*this.manual+.2*Math.sin(this.holdTime*4)+this.balance*.6+this.lean*1.9),-1,1);
     if(Math.abs(this.balance)>=1)this.slip();
     else if(speed<.4)this.stopManual(false);
   }
   return false;
 }
 pose(remaining:number){
   const tr=this.current,air=this.start?clamp(1-remaining/airtime,0,1):0;
   const stance=this.switched?-1:1,nollie=this.trick>=bank;
   const hop=4*air*(1-air),spin=smooth((air-.08)/.71),rotation=this.lateAt?smooth((air-this.lateAt)/(.79-this.lateAt)):spin;
   const pitch=(nollie?1:-1)*Math.sin(Math.PI*clamp(air/.51,0,1))*.32;
   const bend=Math.sin(Math.PI*this.landing/.22);
   const slide=this.lock?.kind===3||!!this.start&&this.aim>0&&this.mode===3;
   const exit=smooth(this.descent/.32),kind=this.lock?.kind??this.mode;
   const contact=this.lock?1:this.start?this.aim:0;
   const landingSwitch=this.start&&tr.turn?!this.switched:this.switched;
   const across=slide?slideAngle(this.lock?.side??this.railSide,landingSwitch)*contact:0;
   const cross=across+this.offAngle*(this.start?1-smooth(air*4):0)+this.exitSpin*exit;
   const pivot=stance*Math.PI*smooth(this.pivot/.28);
   const turn=tr.turn*rotation*Math.PI+pivot;
   const yaw=Math.PI*Number(this.switched)+turn+cross;
   const lift=this.manual?.076:this.lock?baseHeight(this.lock.rail.height,kind):this.start?1.29*hop+this.airFrom*(1-air):this.dropFrom*(1-(1-this.descent/.32)**2);
   const tilt=this.manual*-.19+railPitch(kind)*contact+this.exitPitch*exit;
   return {height:lift,roll:-tr.flip*stance*spin*2*Math.PI+(this.lock||this.manual?this.balance*.095:0),
    spin:tr.shove*rotation*Math.PI+cross+pivot,
    pitch:pitch+tilt+this.offPitch*(this.start?1-smooth(air*5):0),
    yaw,tuck:hop,crouch:clamp(bend*.75+this.load*.68+(this.bail>0?.63:0),0,1),air,
    flip:this.start?tr.flip:0,nollie,locked:!!this.lock,sliding:!!slide,push:this.push};
 }
}
