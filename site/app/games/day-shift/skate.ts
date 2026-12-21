import {clamp,distance,type Point} from './travel';
import {rails,type Rail} from './rails';

// The first seven indices belong to existing saves. Flip = kick (+) / heel (-).
// Shove & turn count half-revolutions, positive for a regular frontside turn.
const tail=[
 {name:'Ollie',hint:'Tap',key:'Space',points:65,flip:0,shove:0,turn:0},
 {name:'Kickflip',hint:'←',key:'J',points:125,flip:1,shove:0,turn:0},
 {name:'Heelflip',hint:'→',key:'L',points:135,flip:-1,shove:0,turn:0},
 {name:'Pop shove-it',hint:'↓',key:'K',points:115,flip:0,shove:-1,turn:0},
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
export function trickIndex(dir:number,nose=false){return nose?bank+noseMap[dir]:dir;}
export const tricks=[...tail,...tail.map((item,i)=>({
  ...item,shove:item.turn?item.shove:-item.shove,hint:tail[noseMap[i]].hint,key:'Shift + '+tail[noseMap[i]].key,points:item.points+40,
  name:['Nollie','Nollie kickflip','Nollie heelflip','Nollie shove-it','Nollie 180','Nollie 360 flip','Nollie varial heelflip','Nollie varial kickflip','Nollie hardflip'][i]
}))];
export function trickName(index:number,switched=false){
 const name=tricks[index].name;
 if(!switched)return name;
 return index>=bank?'Fakie '+(name.replace(/^Nollie ?/,'')||'ollie'):'Switch '+name.toLowerCase();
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
export function approach(player:Point,angle:number){
 let best=null as null|{rail:Rail;dir:number;along:number;length:number;ux:number;uz:number;gap:number};
 for(const rail of rails){
  const {a,b}=rail;
  const length=distance(a,b);
  const dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
  const alignment=dx*Math.sin(angle)+dz*Math.cos(angle);
  if(Math.abs(alignment)<.78)continue;
  const dir=alignment>0?1:-1,ux=dir*dx,uz=dir*dz,origin=dir>0?a:b;
  const x=player.x-origin.x,z=player.z-origin.z;
  const along=x*ux+z*uz,gap=Math.abs(x*uz-z*ux);
  if(along < -14||along>=length||gap>1.18)continue;
  if(!best||gap<best.gap)best={rail,length,dir,ux,uz,along,gap};
 }
 return best;
}
type Lock=NonNullable<ReturnType<typeof approach>>&{kind:number;pace:number;time:number;distance:number;centered:boolean};
const railPitch=(kind:number)=>kind===1?-.235:kind===2?.235:0;
// Centre of the deck is .16 above ground. Place the underside on a
// boardslide, or the lower surface of the low truck on a grind.
const baseHeight=(height:number,kind:number)=>height-(kind===3?.122:.038)+Math.sin(Math.abs(railPitch(kind)))*.393;
export type RideCheckpoint={rail:string;travel:number;pace:number;time:number;balance:number;line:number;streak:number};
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
 private aim=0;private startStance=false;private extraTurn=0;
 checkpoint():RideCheckpoint|null{
   const l=this.lock;
   return l?{rail:l.rail.id,travel:l.distance,pace:l.pace,time:l.time,balance:this.balance,line:this.line,streak:this.streak}:null;
 }
 restoreRide(c:RideCheckpoint|null,player:Point,angle:number){
   if(!c||![c.travel,c.pace,c.time,c.balance,c.line,c.streak].every(Number.isFinite))return;
   const rail=approach(player,angle);
   if(!rail||rail.rail.id!==c.rail||rail.along<0||rail.gap>.06)return;
   this.lock={...rail,kind:this.mode,pace:clamp(c.pace,5.5,9),time:clamp(c.time,0,10),
     centered:true,distance:clamp(c.travel,0,rail.along)};
   this.balance=clamp(c.balance,-1,1);this.line=clamp(c.line,0,this.score);
   this.streak=clamp(Math.floor(c.streak),1,5);this.chain=2.35;
 }
 get caught(){return !!this.start&&this.perfect;}
 get balancing(){return !!this.lock||!!this.manual;}
 get spot(){return this.lock?.rail||this.nearby?.rail;}
 get railTime(){return this.lock?.time||0;}
 get manualDistance(){return this.manualRun;}
 get grounded(){return !this.start&&!this.lock&&!this.descent;}
 get chosen(){return this.lock?.kind??this.mode;}
 get stance(){return this.switched?'Switch':'Regular';}
 get name(){
   const modifier=this.startStance?(this.trick>=bank?'Fakie ':'Switch '):'';
   if(this.extraTurn)return modifier+(this.extraTurn>0?'Frontside ':'Backside ')+(['180','flip','heelflip'][this.trick%bank]||'180');
   return trickName(this.trick,this.startStance);
 }
 setMode(i:number){if(!this.lock&&grindNames[i])this.mode=i;}
 toggleManual(side:number){
   if(this.manual){this.stopManual(false);return;}
   this.queued=this.queued===side?0:side;
 }
 clear(){
   this.start=null;this.chain=0;this.streak=0;this.line=0;this.landing=0;this.show=0;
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
   const name=[...grindNames,...manuals][id];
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
    this.exitSpin=l.kind===3?(this.switched?-1:1)*Math.PI/2:0;this.exitPitch=railPitch(l.kind);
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
   if(!this.extraTurn&&this.trick<3&&remaining>.39&&(index===4||index===3)){
     this.extraTurn=index===4?1:-1;return false;
   }
   if(remaining>.18&&remaining<.55)this.perfect=true;
   return false;
  }
  const l=this.lock;
  this.airFrom=l?baseHeight(l.rail.height,l.kind):this.manual?.076:this.descent?this.dropFrom*(this.descent/.32):0;
  this.offAngle=l?.kind===3?(this.switched?-1:1)*Math.PI/2:0;
  this.offPitch=l?railPitch(l.kind):this.manual*-.19;
  if(l)this.endRail(false,true);
  if(this.manual)this.stopManual(false);
  this.descent=0;this.extraTurn=0;this.aim=0;
  this.start={...p};this.trick=index;this.startStance=this.switched;this.perfect=false;this.landing=0;
  return true;
 }
 private land(player:Point){
   if(!this.start)return;
   const run=distance(this.start,player);
   this.start=null;this.landing=.22;
   if(tricks[this.trick].turn||this.extraTurn)this.switched=!this.switched;
   this.add(this.trick+30*this.extraTurn,tricks[this.trick].points+(this.perfect?75:0)+(this.extraTurn?105:0),
    (this.perfect?'Clean ':'')+this.name,run>1.6);
   if(!this.landed.includes(this.trick))this.landed.push(this.trick);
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
   this.landing=Math.max(0,this.landing-dt);this.show=Math.max(0,this.show-dt);
   this.bail=Math.max(0,this.bail-dt);this.descent=Math.max(0,this.descent-dt);
   this.load=clamp(this.load+dt*(this.charging?4:-8),0,1);
   this.kickDelay=Math.max(0,this.kickDelay-dt);
   if(!this.lock&&!this.start&&!this.manual&&!this.descent&&speed>1&&!this.kickDelay){
     this.kick=.62;this.kickDelay=1.28;
   }
   this.kick=Math.max(0,this.kick-dt);
   if(this.start||this.lock||this.manual||speed<.5)this.kick=0;
   this.push=Math.sin(this.kick*Math.PI/.62);
   this.nearby=approach(player,angle);
   if(this.ignore&&this.nearby?.rail.id!==this.ignore)this.ignore='';
   if(!this.balancing&&!this.start)this.chain=Math.max(0,this.chain-dt);
   if(this.start){
     const rail=this.nearby;
     if(rail&&rail.along<rail.length-.55&&rail.rail.id!==this.ignore&&speed>2.25&&remaining<.31&&remaining>0&&rail.along+remaining*speed>-.55){
       const level=baseHeight(rail.rail.height,this.mode);
       this.aim=smooth((.31-remaining)/.16);
       if(rail.along>=-1.42&&this.pose(remaining).height<=level+.025){
         this.land(player);
         this.lock={...rail,along:Math.max(0,rail.along),kind:this.mode,pace:clamp(speed*.84,5.5,9),time:0,centered:false,distance:0};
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
   const tr=tricks[this.trick],air=this.start?clamp(1-remaining/airtime,0,1):0;
   const stance=this.switched?-1:1,nollie=this.trick>=bank;
   const hop=4*air*(1-air),spin=smooth((air-.08)/.71),late=smooth((air-.46)/.44);
   const pitch=(nollie?1:-1)*Math.sin(Math.PI*clamp(air/.51,0,1))*.32;
   const bend=Math.sin(Math.PI*this.landing/.22);
   const slide=this.lock?.kind===3||this.aim>0&&this.mode===3;
   const exit=smooth(this.descent/.32),kind=this.lock?.kind??this.mode;
   const contact=this.lock?1:this.start?this.aim:0;
   const cross=stance*(this.start&&(tr.turn||this.extraTurn)?-1:1)*(slide?Math.PI*.5*contact:0)+this.offAngle*(this.start?1-smooth(air*4):0)+this.exitSpin*exit;
   const turn=(tr.turn*spin+this.extraTurn*late)*stance*Math.PI;
   const yaw=Math.PI*Number(this.switched)+turn+cross;
   const lift=this.manual?.076:this.lock?baseHeight(this.lock.rail.height,kind):this.start?1.29*hop+this.airFrom*(1-air):this.dropFrom*(1-(1-this.descent/.32)**2);
   const tilt=this.manual*-.19+railPitch(kind)*contact+this.exitPitch*exit;
   return {height:lift,roll:-tr.flip*stance*spin*2*Math.PI+(this.lock||this.manual?this.balance*.095:0),
    spin:(tr.shove*spin+this.extraTurn*late)*stance*Math.PI+cross,
    pitch:pitch+tilt+this.offPitch*(this.start?1-smooth(air*5):0),
    yaw,tuck:hop,crouch:clamp(bend*.75+this.load*.68+(this.bail>0?.63:0),0,1),air,
    flip:this.start?tr.flip:0,nollie,locked:!!this.lock,sliding:!!slide,push:this.push};
 }
}
