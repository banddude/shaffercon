import {clamp,distance,type Point} from './travel';
import {approach,sweepBoard,hopped,apart,type Rig} from './skateCollision';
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
/** Every way to ride an edge. The first four keep their places in old saves.
 * turn is in quarter turns toward the side you came from, on is where the
 * board touches the edge, measured from its middle toward the leading end. */
export type Grind={name:string;pitch:number;turn:number;on:number;slide:boolean;hard:number;points:number;how:string};
const truck=.393;
export const grinds:Grind[]=[
 {name:'50-50',pitch:0,turn:0,on:0,slide:false,hard:0,points:60,how:'Both trucks'},
 {name:'5-0',pitch:-.235,turn:0,on:-truck,slide:false,hard:.4,points:85,how:'Back truck, nose up'},
 {name:'Nosegrind',pitch:.235,turn:0,on:truck,slide:false,hard:.5,points:95,how:'Front truck, tail up'},
 {name:'Boardslide',pitch:0,turn:-1,on:0,slide:true,hard:.35,points:95,how:'Middle of the deck, nose over the rail'},
 {name:'Lipslide',pitch:0,turn:1,on:0,slide:true,hard:.5,points:125,how:'Middle of the deck, tail over the rail'},
 {name:'Smith grind',pitch:.2,turn:.2,on:-truck,slide:false,hard:.7,points:135,how:'Back truck, nose dips on your side'},
 {name:'Feeble grind',pitch:.13,turn:-.2,on:-truck,slide:false,hard:.65,points:130,how:'Back truck, nose hangs over the far side'},
 {name:'Crooked grind',pitch:.27,turn:-.27,on:truck,slide:false,hard:.75,points:145,how:'Front truck, tail kicked out on your side'},
 {name:'Overcrook',pitch:.27,turn:.27,on:truck,slide:false,hard:.8,points:155,how:'Front truck, tail over the far side'},
 {name:'Noseslide',pitch:-.09,turn:-1,on:.47,slide:true,hard:.5,points:120,how:'On the nose, sideways'},
 {name:'Tailslide',pitch:.09,turn:1,on:-.47,slide:true,hard:.6,points:140,how:'On the tail, sideways'},
 {name:'Bluntslide',pitch:-.98,turn:1,on:-.42,slide:true,hard:1,points:230,how:'Wheels on top, board up against the edge'},
];
export const grindNames=grinds.map(g=>g.name);
/** Manuals sit at 4 and 5 in older saves, so newer grinds start at 6. */
export const moveId=(kind:number)=>kind<4?kind:kind+2;
export const moveCount=grinds.length+2;
export const manuals=['Manual','Nose manual'];
/** Grabs by swipe direction, seen from behind a rider whose toes point right. */
export const grabs:{name:string;toe:number;nose:number;lead:boolean}[]=[
 {name:'',toe:0,nose:0,lead:false},{name:'Melon',toe:-1,nose:.12,lead:true},{name:'Indy',toe:1,nose:-.12,lead:false},{name:'Tailgrab',toe:0,nose:-1,lead:false},{name:'Nosegrab',toe:0,nose:1,lead:true},
 {name:'Stalefish',toe:-1,nose:-.4,lead:false},{name:'Crail',toe:1,nose:.72,lead:false},{name:'Method',toe:-1,nose:.5,lead:true},{name:'Mute',toe:1,nose:.4,lead:true}];
export const airtime=.82;
/** Seconds it takes to turn the body half way around in the air. */
const half=.29;
export const slamTime=1.05;
const maxStreak=8;
const smooth=(n:number)=>{const t=clamp(n,0,1);return t*t*(3-2*t);};
export function flick(dx:number,dy:number){
 if(Math.hypot(dx,dy)<14)return 0;
 const octant=Math.round(Math.atan2(dy,dx)*4/Math.PI);
 return [1,7,4,8,2,6,3,5,1][octant+4];
}
type Lock=NonNullable<ReturnType<typeof approach>>&{kind:number;pace:number;time:number;distance:number;centered:boolean;side:number;hand:number;tip:number};
// Frontside approaches put the rail in front of the toes. The rider
// slides facing backwards on FS boardslides, forwards on BS ones.
const crossAngle=(kind:number,side:number,switched:boolean,hand:number)=>grinds[kind].turn*(kind===3?(side===1?1:-1)*(switched?-1:1):hand||1)*Math.PI/2;
const railPitch=(kind:number)=>grinds[kind].pitch;
// Centre of the deck is .16 above ground. Place the underside on a
// boardslide, or the lower surface of the low truck on a grind.
const baseHeight=(height:number,kind:number)=>Math.max(.012,height-(grinds[kind].slide?.122:.038)+Math.sin(grinds[kind].pitch)*grinds[kind].on+(kind===11?.08:0));
export type RideCheckpoint={rail:string;side?:number;hand?:number;travel:number;pace:number;time:number;balance:number;line:number;streak:number};
export type Fx={kind:'pop'|'land'|'rail'|'slam'|'bank'|'over'|'clean';power:number;text?:string};
export class StreetSkate{
 trick=0;start:Point|null=null;
 streak=0;score=0;line=0;chain=0;best=0;
 last=-1;perfect=false;switched=false;
 landing=0;label='';show=0;
 mode=0;lock:Lock|null=null;manual=0;queued=0;balance=0;
 nearby:ReturnType<typeof approach>=null;
 railMoves:number[]=[];landed:number[]=[];spots:string[]=[];
 lean=0;/** Stick to the right of the direction of travel, for manuals. */tilt=0;charging=false;load=0;push=0;private kick=0;private kickDelay=0;
 private airFrom=0;private offAngle=0;private offPitch=0;
 private ignore='';private bail=0;private manualRun=0;private holdTime=0;
 private descent=0;private dropFrom=0;private exitSpin=0;private exitPitch=0;
 private railSide=0;private aim=0;private startStance=false;private lateAt=0;private pivot=0;
 private current=resolveTrick(0);
 armed:Direction=0;
 /** Length of the current jump. A loaded pop and a ramp both hang longer. */
 span=airtime;
 /** Tricks in the line you are building right now. */
 names:string[]=[];beat=0;
 /** Short-lived events for the camera, the sound and the people watching. */
 fx:Fx[]=[];
 /** What the last landing was made of. The skate list reads this. */
 feat={turns:0,grab:'',over:[] as string[],kind:-1,spot:'',run:0,flip:false};
 grabbing=0;private grabFor=0;private grabK=0;private turns:number[]=[];private spinHold=0;private chose=false;private over:string[]=[];private wide=0;
 skid=0;skidSide=1;private slowed=1;private railHand=0;private exitShift=0;private offShift=0;private launch=false;
 constructor(public collection:number[]=[],switched=false){this.switched=switched;}
 checkpoint():RideCheckpoint|null{
   const l=this.lock;
   return l?{rail:l.rail.id,side:l.side,hand:l.hand,travel:l.distance,pace:l.pace,time:l.time,balance:this.balance,line:this.line,streak:this.streak}:null;
 }
 restoreRide(c:RideCheckpoint|null,player:Point,angle:number){
   if(!c||![c.travel,c.pace,c.time,c.balance,c.line,c.streak].every(Number.isFinite))return;
   const rail=approach(player,angle,c.rail);
   if(!rail||rail.rail.id!==c.rail||rail.along<0||rail.gap>.06)return;
   this.lock={...rail,kind:this.mode,pace:clamp(c.pace,5.5,9),time:clamp(c.time,0,10),
     centered:true,side:c.side===1||c.side===-1?c.side:0,hand:c.hand===-1?-1:1,tip:1,distance:clamp(c.travel,0,rail.along)};
   this.balance=clamp(c.balance,-1,1);this.line=clamp(c.line,0,this.score);
   this.streak=clamp(Math.floor(c.streak),1,maxStreak);this.chain=2.35;
 }
 get bailed(){return this.bail>0;}
 stride(){this.kick=.62;this.kickDelay=1.28;}
 /** The edge this jump is headed for. In the air it can be a good step to the side. */
 prey(p:Point,angle:number,remaining:number,speed:number){
   if(!this.start||speed<=2.25)return null;
   const r=approach(p,angle,undefined,1.75);
   if(!r||r.rail.id===this.ignore||r.along>=r.length-.32)return null;
   // Too far short of the edge, or a curb that only happens to be underfoot.
   const short=-(r.along+remaining*speed);
   return short>1.9||r.along+remaining*speed>r.length-.1&&r.along<-1.5?null:{...r,short};
 }
 // Test the same approach and deck height used by the landing solver.
 private target(p:Point,angle:number,remaining:number,speed:number){
   const r=remaining>=.31?null:this.prey(p,angle,remaining,speed);
   return r&&r.along+remaining*speed>=-.54?r:null;
 }
 move(from:Point,to:Point,angle:number,remaining:number,dt:number,speed:number,wallImpact=0,van?:Rig|readonly Rig[]){
   if(this.lock)return null;
   const target=this.prey(to,angle,remaining,speed);
   if(this.start)for(const id of hopped(from,to,this.pose(remaining).height,van))if(!this.over.includes(id))this.over.push(id);
   const contact=sweepBoard(from,to,angle,t=>this.start?this.pose(remaining+dt*(1-t)).height:0,
      target?.rail.id??'',this.ignore,van);
   if(!contact&&wallImpact<4.6)return null;
   if(!contact||wallImpact>=4.6||speed*contact.impact>3.25){
     this.clear();this.slam(contact?'Clipped a '+contact.hit:'Hard stop');
     return 0;
   }
   return speed*(1-contact.impact*.78);
 }
 private slam(text:string){this.bail=slamTime;this.show=1.5;this.label=text;this.beat++;this.cue({kind:'slam',power:1,text});}
 private cue(f:Fx){this.fx.push(f);if(this.fx.length>9)this.fx.shift();}
 get slump(){return this.bail>0?1-this.bail/slamTime:0;}
 /** Time slows for a breath at the top of a big moment. Pass real seconds. */
 tempo(dt:number){
   const air=this.start?1-this.left/this.span:0;
   const big=!!this.start&&air>.2&&air<.62&&(this.streak>=3||this.span>1.2||this.turns.length>1);
   this.slowed+=((big?.42:1)-this.slowed)*(1-Math.exp(-dt*(big?13:7)));
   return this.slowed;
 }
 private left=0;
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
 get aimed(){return this.chose;}
 /** Just left a ramp. The next swipe is still a trick, not a grab. */
 get fresh(){return this.launch&&this.left>this.span*.58;}
 get airborne(){return !!this.start;}
 get stance(){return this.switched?'Switch':'Regular';}
 get name(){return this.current.name;}
 /** The full name of what is happening in the air, spins and grabs included. */
 get title(){
   const spin=this.turns.length,side=this.current.turn*(this.startStance&&this.trick<bank?-1:1)>0?'Frontside ':'Backside ';
   let name=spin?side+(spin+1)*180+(this.trick%bank?' '+tail[this.trick%bank].name.toLowerCase():''):this.launch&&!this.trick?'Air':this.current.name;
   const g=grabs[this.grabbing]?.name;
   if(g)name=name==='Air'||name==='Ollie'?g:name+' '+g.toLowerCase();
   return name;
 }
 get canSwitch(){return this.grounded&&!this.manual&&!this.bail&&!this.charging;}
 changeStance(){
   if(!this.canSwitch)return false;
   this.switched=!this.switched;this.pivot=.28;this.push=this.kick=0;
   return true;
 }
 private canTurn(remaining:number){return !this.current.turn&&this.trick%bank<3&&remaining>.39&&!this.grabFor;}
 preview(index:number,remaining:number){
   if(!this.start)return trickName(index,this.switched,this.armed);
   const k=index%bank;
   return (k===3||k===4)&&this.canTurn(remaining)?trickName(this.trick,this.startStance,k===4?1:-1):'Catch';
 }
 direct(direction:1|-1,remaining:number){
   if(!this.start){this.armed=this.armed===direction?0:direction;return;}
   if(this.canTurn(remaining)){
     this.current=resolveTrick(this.trick,this.startStance,direction);
     this.lateAt=1-remaining/this.span;
   }
 }
 setMode(i:number){if(!this.lock&&grindNames[i]){this.mode=i;this.chose=true;}}
 /** Swipe in the air to call a grind. Down again from a tailslide is a blunt. */
 call(dir:number,p:Point,angle:number,remaining:number,speed:number){
   const r=this.prey(p,angle,remaining,speed);if(!r||!dir)return '';
   const hand=this.handOf(r),block=['ledge','planter','bench','curb'].includes(r.rail.kind),right=dir===2||dir===6||dir===8,toward=right===hand>0;
   const kind=dir===4?2:dir===3?this.mode===10?11:1:dir<3?toward?block?9:3:block?10:4:dir<7?toward?6:5:toward?7:8;
   this.setMode(kind);return grindNames[kind];
 }
 private handOf(r:{offset:number;ux:number;uz:number}){return !this.start?1:Math.sign(r.offset+(this.start.x-this.at.x)*r.uz-(this.start.z-this.at.z)*r.ux)||1;}
 private at:Point={x:0,z:0};
 /** Hold a grab until the thumb lets go or the ground gets close. */
 grab(dir:number){
   if(!this.start||!dir)return '';const flip=this.switched?[0,2,1,3,4,6,5,8,7][dir]:dir;
   this.grabbing=flip;return grabs[flip].name;
 }
 release(){this.grabbing=this.grabFor>.12?-this.grabbing:0;if(this.grabbing<0)this.kept=-this.grabbing;this.grabbing=0;}
 private kept=0;
 /** Turn from the stick. side is -1 to 1, right is positive, as seen from behind. */
 twist(dt:number,side:number,remaining:number){
   if(!this.start||Math.abs(side)<.55){this.spinHold=0;return;}
   this.spinHold+=dt;if(this.spinHold<.045)return;
   const way=(side>0?-1:1) as 1|-1,air=1-remaining/this.span;
   if(!this.current.turn){
     // Body turns follow the stick on screen, whatever stance that makes it.
     if(this.canTurn(remaining)){this.direct((this.startStance&&this.trick<bank?-way:way) as 1|-1,remaining);this.spinAt=air;}
   }else if(Math.sign(this.current.turn)===way&&air-this.spinAt>half/this.span&&remaining>half+.05){this.turns.push(air);this.spinAt=air;}
 }
 private spinAt=0;
 toggleManual(side:number){
   if(this.manual){this.stopManual(false);return;}
   this.queued=this.queued===side?0:side;
 }
 clear(){
   this.armed=0;this.pivot=0;this.start=null;this.chain=0;this.streak=0;this.line=0;this.landing=0;this.show=0;
   this.lock=null;this.manual=this.queued=this.balance=this.manualRun=this.descent=0;
   this.lean=0;this.charging=false;this.load=this.kick=this.push=this.aim=0;this.ignore='';this.nearby=null;this.bail=this.kickDelay=0;this.perfect=false;
   this.names=[];this.turns=[];this.over=[];this.grabbing=this.grabFor=this.grabK=this.kept=this.skid=this.wide=this.exitShift=this.offShift=0;this.launch=this.chose=false;this.mode=this.keep?this.mode:0;
 }
 keep=false;
 private add(code:number,base:number,name:string,moving=true){
   if(!this.chain||!moving){this.streak=0;this.line=0;this.names=[];}
   this.streak=moving&&this.last!==code?Math.min(maxStreak,this.streak+1):Math.max(1,this.streak-1);
   this.last=code;this.chain=moving?2.35:0;
   const bonus=Math.round(base*this.streak*(moving?1:.25));
   this.line+=bonus;this.score+=bonus;this.best=Math.max(this.best,this.line);
   this.label=name+' +'+bonus;this.show=1.22;this.beat++;this.names=[...this.names.slice(-7),name];
 }
 private bankRide(id:number,distance:number){
   if(distance<.8)return;
   const rail=id<4||id>5,name=rail?this.railName:manuals[id-4];
   this.feat={turns:0,grab:'',over:[],kind:id,spot:this.lock?.rail.id??'',run:distance,flip:false};
   this.add(100+id,Math.round((rail?grinds[id<4?id:id-2].points:25)+Math.min(20,distance)*(rail?16:8)),name);
   if(!this.railMoves.includes(id))this.railMoves.push(id);
 }
 private stopManual(failed:boolean){
   if(!failed)this.bankRide(this.manual===1?4:5,this.manualRun);
   this.manual=this.manualRun=this.queued=this.balance=this.lean=0;
 }
 private endRail(failed:boolean,popping=false){
   const l=this.lock!;
   if(!failed){
     this.bankRide(moveId(l.kind),l.distance);
     if(l.distance>=.8&&!this.spots.includes(l.rail.id))this.spots.push(l.rail.id);
   }
   this.ignore=l.rail.id;this.lock=null;this.balance=this.lean=0;
   if(!popping){
    this.descent=.32;this.dropFrom=baseHeight(l.rail.height,l.kind);
    this.exitSpin=this.cross(l);this.exitPitch=railPitch(l.kind);this.exitShift=this.shiftOf(l.kind,this.exitSpin);
   }
   if(!this.keep)this.mode=0;this.chose=false;
 }
 private cross(l:{kind:number;side:number;hand:number}){return crossAngle(l.kind,l.side,this.switched,l.hand);}
 /** How far the board sits to the right of the edge while it rides it. */
 private shiftOf(kind:number,cross:number){return Math.abs(grinds[kind].turn)<.01?0:grinds[kind].on*Math.sin(cross);}
 private slip(){
   const rail=!!this.lock;
   if(this.lock)this.endRail(true);else this.stopManual(true);
   this.chain=0;this.streak=0;this.line=0;this.names=[];
   // Tipping out of a manual only drops the wheels. Falling off a rail hurts.
   if(rail)this.slam('Lost balance');else{this.label='Lost balance';this.show=1;this.beat++;}
 }
 /** Leave the lip of a ramp. The first swipe in the air still picks the trick. */
 ramp(p:Point,height:number,power:number){
  if(!this.pick(0,p,0,power))return false;
  this.airFrom=height;this.launch=true;return true;
 }
 pick(index:number,p:Point,remaining:number,power=0){
  this.charging=false;
  if(!tricks[index]||this.bail>.45)return false;
  if(this.start&&this.launch&&index&&remaining>this.span*.5&&!this.current.turn){
   this.current=resolveTrick(index,this.startStance);this.trick=index;this.launch=false;this.shift=1-remaining/this.span;return false;
  }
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
  this.offAngle=l?this.cross(l):this.exitSpin*smooth(this.descent/.32);this.offShift=l?this.shiftOf(l.kind,this.offAngle):this.exitShift*smooth(this.descent/.32);
  this.offPitch=l?railPitch(l.kind):this.manual*-.19;
  if(l)this.endRail(false,true);
  if(this.manual)this.stopManual(false);
  this.descent=this.pivot=this.lateAt=this.aim=0;
  this.current=resolveTrick(index,this.switched,this.armed);this.armed=0;
  this.start={...p};this.trick=index;this.startStance=this.switched;this.perfect=false;this.landing=0;
  this.bail=0;this.span=airtime*(1+.36*clamp(power,0,2));this.left=this.span;this.turns=[];this.over=[];this.spinHold=this.spinAt=this.grabbing=this.grabFor=this.kept=this.shift=0;this.launch=false;this.skid=0;
  this.cue({kind:'pop',power:this.span/airtime});
  return true;
 }
 private shift=0;
 private land(player:Point){
   if(!this.start)return;
   const run=distance(this.start,player),spins=this.turns.length,grabbed=this.kept||(this.grabFor>.12?this.grabbing:0);
   this.grabbing=grabbed;const name=this.title,tall=this.span/airtime,cleared=[...this.over];
   this.start=null;this.landing=.22;this.wide=0;
   const {turn,code,points,base,flip}=this.current;
   // Whole turns land the way they left. Only odd half turns change stance.
   if(turn&&spins%2===0)this.switched=!this.switched;
   this.feat={turns:turn?spins+1:0,grab:grabbed?grabs[grabbed].name:'',over:cleared,kind:-1,spot:'',run,flip:!!flip};
   const extra=spins*160+Math.round(grabbed?60+190*this.grabFor:0)+cleared.length*45+(cleared.includes('van')?400:0)+(cleared.includes('bus')?900:0)+(cleared.some(c=>c==='car'||c==='taxi')?300:0)+Math.round((tall-1)*160);
   this.grabbing=this.grabFor=this.grabK=this.kept=0;this.turns=[];this.over=[];
   this.add(spins?code+1000*spins:grabbed?code+100*grabbed+200:code,points+(this.perfect?75:0)+extra,(this.perfect?'Clean ':'')+name,run>1.6);
   if(cleared.length){const what=cleared.includes('van')?'the van':'a '+cleared[cleared.length-1];this.names[this.names.length-1]+=' over '+what;this.cue({kind:'over',power:cleared.some(c=>['van','car','taxi','bus'].includes(c))?3:1,text:what});}
   if(this.perfect)this.cue({kind:'clean',power:1});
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
   // The first moment on the edge is steady. After that it wants to tip.
   const g=grinds[l.kind],warm=smooth(l.time/.9),drift=l.tip*warm*(.13+.24*g.hard+.05*Math.min(4,l.time))+.17*Math.sin(4*l.time);
   this.balance=clamp(this.balance+dt*(drift+this.balance*.34+lean*2.1),-1,1);
   const delta=Math.min(l.length-l.along,l.pace*dt);
   l.along+=delta;l.distance+=delta;
   const origin=l.dir>0?l.rail.a:l.rail.b;
   player.x=origin.x+l.along*l.ux;player.z=origin.z+l.along*l.uz;
   if(Math.abs(this.balance)>=1)this.slip();
   else if(l.along>=l.length-.001)this.endRail(false);
 }
 step(dt:number,remaining:number,player:Point,angle:number,speed:number,moved:number){
   this.pivot=Math.max(0,this.pivot-dt);this.at=player;this.left=remaining;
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
   if(this.ignore&&!this.descent&&!this.start&&this.nearby?.rail.id!==this.ignore&&apart(player,this.ignore))this.ignore='';
   if(!this.balancing&&!this.start&&this.chain){
     this.chain=Math.max(0,this.chain-dt);
     if(!this.chain){if(this.names.length>1)this.cue({kind:'bank',power:this.names.length,text:String(this.line)});this.names=[];}
   }
   if(this.start){
     const air=1-remaining/this.span,busy=this.current.flip&&air<.56;
     const hold=this.grabbing>0&&!busy&&remaining>.13?1:0;
     if(hold)this.grabFor+=dt;this.grabK+=(hold-this.grabK)*(1-Math.exp(-dt*(hold?15:20)));
   }else this.grabK=0;
   if(this.start){
     // Lean the whole jump toward the edge, so it lands where you meant to.
     const far=remaining>=.31?this.prey(player,angle,remaining,speed):null;
     if(far&&far.gap>.05){const k=far.offset*(1-Math.exp(-dt*(3.1+1.2/Math.max(.3,remaining))));player.x-=k*far.uz;player.z+=k*far.ux;}
     const rail=this.target(player,angle,remaining,speed);
     if(rail){
       const level=baseHeight(rail.rail.height,this.mode);
       if(!this.aim){
         // Measure at takeoff, before centering on the rail or landing a 180.
         const offset=rail.offset+(this.start.x-player.x)*rail.uz-(this.start.z-player.z)*rail.ux;
         this.railSide=Math.abs(offset)<.04?0:Math.sign(offset)*(this.startStance?-1:1);
         this.railHand=Math.sign(offset)||1;
       }
       // Ease onto the bar over the catch instead of snapping sideways at lock.
       const prior=this.aim;
       this.aim=smooth((.31-remaining)/.16);
       const shift=rail.offset*(this.aim-prior)/Math.max(.001,1-prior);
       player.x-=shift*rail.uz;player.z+=shift*rail.ux;
       if(rail.along>=(rail.rail.kind==='bar'||rail.rail.kind==='ledge'?-1.42:-.56)&&this.pose(remaining).height<=level+.025){
         this.land(player);
         this.lock={...rail,side:this.railSide,hand:this.railHand,tip:Math.random()<.5?-1:1,along:Math.max(0,rail.along),kind:this.mode,pace:clamp(speed*.84,5.5,9),time:0,centered:false,distance:0};
         this.cue({kind:'rail',power:1,text:this.railName});
         this.balance=0;this.grind(0,player,1,0);
         return true;
       }
     }else this.aim=0;
     if(!remaining){this.land(player);if(!this.keep)this.mode=0;this.chose=false;this.cue({kind:'land',power:this.span/airtime*(.7+.12*this.streak)});}
   }
   if(this.grounded&&!this.manual&&this.queued&&speed>1.5){
     this.manual=this.queued;this.queued=0;this.holdTime=this.manualRun=0;
   }
   if(this.manual){
     this.holdTime+=dt;
     this.manualRun+=moved;
     this.balance=clamp(this.balance+dt*(this.manual*(.10+.06*Math.min(5,this.holdTime))+.2*Math.sin(this.holdTime*4)+this.balance*.5+(this.lean||this.tilt)*1.9),-1,1);
     if(Math.abs(this.balance)>=1)this.slip();
     else if(speed<.4)this.stopManual(false);
   }
   return false;
 }
 pose(remaining:number){
   const tr=this.current,air=this.start?clamp(1-remaining/this.span,0,1):0,tall=(this.span/airtime)**2;
   const stance=this.switched?-1:1,nollie=this.trick>=bank;
   const hop=4*air*(1-air),t0=this.shift||.08,flips=Math.min(.71,.71*airtime/this.span*1.25),spin=smooth((air-t0)/(this.shift?Math.min(.5,.86-t0):flips)),rotation=this.lateAt?smooth((air-this.lateAt)/(this.turns.length||this.span>1?half/this.span*1.25:.79-this.lateAt)):spin;
   const pitch=(nollie?1:-1)*Math.sin(Math.PI*clamp(air/.51,0,1))*.32;
   const bend=Math.sin(Math.PI*this.landing/.22);
   const kind=this.lock?.kind??this.mode,slide=grinds[kind].slide&&(!!this.lock||!!this.start&&this.aim>0);
   const exit=smooth(this.descent/.32),more=this.turns.reduce((n,a)=>n+smooth((air-a)/(half/this.span*1.25)),0)*Math.sign(tr.turn);
   const contact=this.lock?1:this.start?this.aim:0;
   const landingSwitch=this.start&&tr.turn?!this.switched:this.switched;
   const full=contact?crossAngle(kind,this.lock?.side??this.railSide,landingSwitch,this.lock?.hand??this.railHand):0,across=full*contact;
   const skid=this.skid*this.skidSide*Math.PI*.46;
   const cross=across+this.offAngle*(this.start?1-smooth(air*4):0)+this.exitSpin*exit+skid;
   const pivot=stance*Math.PI*smooth(this.pivot/.28);
   const turn=(tr.turn*rotation+(this.start?more:0))*Math.PI+pivot;
   const yaw=Math.PI*Number(this.switched)+turn+cross;
   const lift=this.manual?.076:this.lock?baseHeight(this.lock.rail.height,kind):this.start?1.29*hop*tall+this.airFrom*(1-air):this.dropFrom*(1-(1-this.descent/.32)**2);
   const tilt=this.manual*-.19+railPitch(kind)*contact+this.exitPitch*exit;
   return {height:lift,roll:-tr.flip*stance*spin*2*Math.PI+(this.lock||this.manual?this.balance*.095:0),
    spin:(tr.shove*(tr.turn||!this.lateAt?rotation:spin)+(this.start?more:0))*Math.PI+cross+pivot,
    shift:contact?this.shiftOf(kind,full)*contact:this.start?this.offShift*(1-smooth(air*4)):this.exitShift*exit,
    grab:this.grabK,grip:grabs[this.grabbing||this.kept]??grabs[0],
    pitch:pitch+tilt+this.offPitch*(this.start?1-smooth(air*5):0),
    yaw,tuck:hop*Math.min(1.25,Math.sqrt(tall)),crouch:clamp(bend*.75*Math.min(1.3,Math.sqrt(tall))+this.load*.68+this.skid*.3,0,1),air,
    flip:this.start?tr.flip:0,nollie,locked:!!this.lock,sliding:!!slide,push:this.push};
 }
}
