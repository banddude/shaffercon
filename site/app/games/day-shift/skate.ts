import {clamp,clear,distance,type Point} from './travel';
import {approach,sweepBoard,hopped,apart,crowded,type Rig} from './skateCollision';
import {board} from './board';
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
const {truck}=board,tip=.355;
export const grinds:Grind[]=[
 {name:'50-50',pitch:0,turn:0,on:0,slide:false,hard:0,points:60,how:'Both trucks'},
 {name:'5-0',pitch:-.27,turn:0,on:-truck,slide:false,hard:.4,points:85,how:'Back truck, nose up'},
 {name:'Nosegrind',pitch:.27,turn:0,on:truck,slide:false,hard:.5,points:95,how:'Front truck, tail up'},
 {name:'Boardslide',pitch:0,turn:-1,on:0,slide:true,hard:.35,points:95,how:'Middle of the deck, nose over the rail'},
 {name:'Lipslide',pitch:0,turn:1,on:0,slide:true,hard:.5,points:125,how:'Middle of the deck, tail over the rail'},
 {name:'Smith grind',pitch:.23,turn:.2,on:-truck,slide:false,hard:.7,points:135,how:'Back truck, nose dips on your side'},
 {name:'Feeble grind',pitch:.15,turn:-.2,on:-truck,slide:false,hard:.65,points:130,how:'Back truck, nose hangs over the far side'},
 {name:'Crooked grind',pitch:.29,turn:-.27,on:truck,slide:false,hard:.75,points:145,how:'Front truck, tail kicked out on your side'},
 {name:'Overcrook',pitch:.29,turn:.27,on:truck,slide:false,hard:.8,points:155,how:'Front truck, tail over the far side'},
 {name:'Noseslide',pitch:-.09,turn:-1,on:tip,slide:true,hard:.5,points:120,how:'On the nose, sideways'},
 {name:'Tailslide',pitch:.09,turn:1,on:-tip,slide:true,hard:.6,points:140,how:'On the tail, sideways'},
 {name:'Bluntslide',pitch:-.98,turn:1,on:-.32,slide:true,hard:1,points:230,how:'Wheels on top, board up against the edge'},
];
export const grindNames=grinds.map(g=>g.name);
/** Manuals sit at 4 and 5 in older saves, so newer grinds start at 6. */
export const moveId=(kind:number)=>kind<4?kind:kind+2;
export const moveCount=grinds.length+2;
export const manuals=['Manual','Nose manual'];
/** Grabs by swipe direction, seen from behind a rider whose toes point right.
 * Hold one long enough and it stretches out into something with its own name. */
export const grabs:{name:string;more:string;how:string;/** Nose down, heel edge up, nose toward the heels. First held, then stretched. */tilt:number[];far:number[]}[]=[
 {name:'',more:'',how:'',tilt:[0,0,0],far:[0,0,0]},
 {name:'Melon',more:'Judo',how:'Front hand, heel side. Then kick the front foot out.',tilt:[-.06,.24,.06],far:[-.16,.30,.10]},
 {name:'Indy',more:'Indy nosebone',how:'Back hand, toe side, between your feet. Then straighten the front leg.',tilt:[.02,-.22,-.05],far:[.42,-.26,.22]},
 {name:'Tailgrab',more:'Benihana',how:'Back hand on the tail. Then let the back foot hang.',tilt:[.36,0,0],far:[.62,.05,.05]},
 {name:'Nosegrab',more:'Airwalk',how:'Front hand on the nose. Then walk.',tilt:[-.36,0,0],far:[-.52,0,0]},
 {name:'Stalefish',more:'Boned stalefish',how:'Back hand behind your back leg, heel side.',tilt:[.08,.26,-.08],far:[.34,.38,-.38]},
 {name:'Crail',more:'Boned crail',how:'Back hand all the way across to the toe side of the nose.',tilt:[-.24,-.14,-.08],far:[-.50,-.18,-.24]},
 {name:'Method',more:'Tweaked method',how:'Front hand, heel side. Knees down, board up behind you.',tilt:[-.04,1.02,.12],far:[.04,1.32,.58]},
 {name:'Mute',more:'Japan air',how:'Front hand, toe side. Then pull it all behind you.',tilt:[.04,-.20,.04],far:[.10,.60,-.52]}];

// ---------------------------------------------------------------- weight and time. Meters, seconds, one gravity.
const G=9.81;
/** How fast you leave the ground: a tap, or a pop you loaded all the way. */
export const popSpeed=(power:number)=>4.02+1.32*clamp(power,0,1.2);
/** Seconds until the wheels are down again, from this high, going up this fast. */
export const flight=(from:number,up:number)=>(up+Math.sqrt(Math.max(0,up*up+2*G*from)))/G;
/** A tapped ollie. */
export const airtime=flight(0,popSpeed(0));
/** One push, and the part of it with a shoe on the ground. */
export const strokeTime=.88,strokeDown=.29,strokeOff=.53;
/** What one push adds. The faster you roll, the less a leg can do about it. */
export const kickOff=(speed:number)=>Math.max(0,3.15*(1-speed/9.7));
/** Rough ground, bearings and wind. */
export const drag=(speed:number)=>speed<.02?0:.15+.014*speed+.0030*speed*speed;
/** How fast a stick held all the way turns you in the air, and how fast it gets you there. */
const whirl=9.5,windUp=62;
/** How long the board takes to go around under you. */
const goAround=(flip:number,shove:number)=>flip?Math.abs(shove)>1?.50:.40:Math.abs(shove)>1?.42:.30;
export const slamTime=1.05;
const maxStreak=10;
/** Seconds between tricks before a line is over. Long enough for one push. */
export const lineTime=3.1;
const smooth=(n:number)=>{const t=clamp(n,0,1);return t*t*(3-2*t);};
export function flick(dx:number,dy:number){
 if(Math.hypot(dx,dy)<14)return 0;
 const octant=Math.round(Math.atan2(dy,dx)*4/Math.PI);
 return [1,7,4,8,2,6,3,5,1][octant+4];
}
type Lock=NonNullable<ReturnType<typeof approach>>&{kind:number;pace:number;time:number;distance:number;centered:boolean;side:number;hand:number;tip:number;slack?:number};
// Frontside approaches put the rail in front of the toes. The rider
// slides facing backwards on FS boardslides, forwards on BS ones.
const crossAngle=(kind:number,side:number,switched:boolean,hand:number)=>grinds[kind].turn*(kind===3?(side===1?1:-1)*(switched?-1:1):hand||1)*Math.PI/2;
const railPitch=(kind:number)=>grinds[kind].pitch;
// Put the underside of the deck on the edge for a slide, or the low truck for a grind.
const baseHeight=(height:number,kind:number)=>Math.max(.012,height-(grinds[kind].slide?board.under-.018:.030)+Math.sin(grinds[kind].pitch)*grinds[kind].on+(kind===11?.06:0));
/** How far the board tips in a manual, and how much that lifts the middle of it. */
const wheelie=.25,wheelieLift=Math.sin(wheelie)*truck;
export type RideCheckpoint={rail:string;side?:number;hand?:number;travel:number;pace:number;time:number;balance:number;line:number;streak:number};
export type Fx={kind:'pop'|'land'|'rail'|'slam'|'bank'|'over'|'clean'|'late'|'grab'|'bump';power:number;text?:string};
/** One trip of the board around itself. at and dur are seconds since the wheels left the ground. */
type Flip={dir:number;flip:number;shove:number;at:number;dur:number;late:boolean;run:number};
const turned=(m:Flip,t:number)=>{const k=clamp((t-m.at)/m.dur,0,1);return k-.055*Math.sin(2*Math.PI*k);};
/** What a flick is called when it comes after the first trick. */
const extra=['','kickflip','heelflip','shove-it','180','tre flip','varial heelflip','varial kickflip','hardflip'];
const many=['','','Double ','Triple ','Quadruple ','Quintuple '];
/** In the middle of a sentence. Japan stays a country. */
export const softly=(s:string)=>s.startsWith('Japan')?s:s.toLowerCase();
const big=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1);
type Held={dir:number;time:number;more:number};

export class StreetSkate{
 trick=0;start:Point|null=null;
 streak=0;score=0;line=0;chain=0;best=0;
 last=-1;perfect=false;switched=false;
 landing=0;label='';show=0;
 mode=0;lock:Lock|null=null;manual=0;queued=0;balance=0;
 nearby:ReturnType<typeof approach>=null;
 railMoves:number[]=[];landed:number[]=[];spots:string[]=[];
 lean=0;/** Weight away from the lifted wheels, for manuals: from the stick, and from a thumb on the board. */tilt=0;press=0;charging=false;load=0;
 /** How far through a push you are. 0 when both feet are on the board. */
 stroke=0;private again=false;private quick=1;
 private airFrom=0;private rise=0;private since=0;private offAngle=0;private offPitch=0;private climb=0;
 private ignore='';private bail=0;private manualRun=0;private holdTime=0;
 private descent=0;private fall=.3;private dropFrom=0;private exitSpin=0;private exitPitch=0;
 private railSide=0;private aim=0;private startStance=false;private pivot=0;
 private current=resolveTrick(0);
 armed:Direction=0;
 /** Length of the current jump. A loaded pop and a ramp both hang longer. */
 span=airtime;
 /** Tricks in the line you are building right now. */
 names:string[]=[];beat=0;
 /** Short-lived events for the camera, the sound and the people watching. */
 fx:Fx[]=[];
 /** What the last landing was made of. The skate list reads this. */
 feat={turns:0,grab:'',over:[] as string[],kind:-1,spot:'',run:0,flip:false,flips:0,late:0,more:false,moves:[] as number[],air:0};
 grabbing=0;private asked=0;private grabFor=0;private grabK=0;private more=0;/** How far the thumb has gone past the grab. */reach=0;private held:Held[]=[];
 private spins:Flip[]=[];private around=0;private whirling=0;private wind=0;private goal=0;private skew=0;
 private chose=false;private over:string[]=[];private slowed=1;
 /** Turning on the back wheels, nose off the ground. */turning=0;/** Rolling away from a good line. */private proud=0;
 skid=0;skidSide=1;/** A shoe on the ground, slowing down. */foot=0;private railHand=0;private exitShift=0;private offShift=0;private launch=false;
 /** How hard the last landing was, 0 to about 1. */
 thud=0;
 constructor(public collection:number[]=[],switched=false){this.switched=switched;}
 checkpoint():RideCheckpoint|null{
   const l=this.lock;
   return l?{rail:l.rail.id,side:l.side,hand:l.hand,travel:l.distance,pace:l.pace,time:l.time,balance:this.balance,line:this.line,streak:this.streak}:null;
 }
 restoreRide(c:RideCheckpoint|null,player:Point,angle:number){
   if(!c||![c.travel,c.pace,c.time,c.balance,c.line,c.streak].every(Number.isFinite))return;
   const rail=approach(player,angle,c.rail);
   if(!rail||rail.rail.id!==c.rail||rail.along<-1.5||rail.gap>.8)return;
   this.lock={...rail,kind:this.mode,pace:clamp(c.pace,1,13),time:clamp(c.time,0,10),
     centered:true,side:c.side===1||c.side===-1?c.side:0,hand:c.hand===-1?-1:1,tip:1,slack:rail.offset,distance:clamp(c.travel,0,Math.max(0,rail.along))};
   this.balance=clamp(c.balance,-1,1);this.line=clamp(c.line,0,this.score);
   this.streak=clamp(Math.floor(c.streak),1,maxStreak);this.chain=lineTime;
 }
 get bailed(){return this.bail>0;}
 /** Rolled into something hard, but not hard enough to fall. You feel it in the knees. */
 bump(speed:number){if(this.bail||this.lock)return;this.landing=.24;this.thud=clamp(speed/6,.2,.9);this.cue({kind:'bump',power:speed});}

 // ---------------------------------------------------------------- pushing
 /** Kick off the ground. Ask again before the foot is back and another one follows. */
 kick(){
   if(!this.grounded||this.balancing||this.bailed||this.charging)return false;
   if(this.stroke){if(this.stroke>.34)this.again=true;return false;}
   this.stroke=.001;this.quick=1.08;return true;
 }
 /** Speed the shoe adds in this moment. */
 thrust(dt:number,speed:number){
   if(!this.stroke)return 0;
   const a=this.stroke,b=a+dt/strokeTime*this.quick,on=Math.max(0,Math.min(b,strokeOff)-Math.max(a,strokeDown));
   this.stroke=b;
   // A second push starts before the first one has quite come home.
   if(this.again&&b>=.80){this.stroke=.10;this.again=false;this.quick=.88;}else if(b>=1)this.stroke=0;
   return on/(strokeOff-strokeDown)*kickOff(speed);
 }
 get pushing(){return this.stroke>0;}

 // ---------------------------------------------------------------- in the air
 private tau(remaining:number){return this.span-remaining;}
 /** Up, over and down, the way anything heavy goes. */
 heightAt(remaining:number){
   if(!this.start)return 0;const t=this.tau(remaining)-this.since;
   return Math.max(0,this.airFrom+this.rise*t-G/2*t*t);
 }
 /** The edge this jump is headed for. In the air it can be a good step to the side. */
 prey(p:Point,angle:number,remaining:number,speed:number){
   if(!this.start||speed<=1.6)return null;
   const r=approach(p,angle,undefined,1.75);
   if(!r||r.rail.id===this.ignore||r.along>=r.length-.32)return null;
   // Too far short of the edge, or a curb that only happens to be underfoot.
   const short=-(r.along+remaining*speed);
   return short>1.9||r.along+remaining*speed>r.length-.1&&r.along<-1.5?null:{...r,short};
 }
 // Test the same approach and deck height used by the landing solver.
 private target(p:Point,angle:number,remaining:number,speed:number){
   const r=remaining>=.31&&this.heightAt(remaining)>.95?null:this.prey(p,angle,remaining,speed);
   return r&&r.along+remaining*speed>=-.54?r:null;
 }
 move(from:Point,to:Point,angle:number,remaining:number,dt:number,speed:number,wallImpact=0,van?:Rig|readonly Rig[]){
   if(this.lock)return null;
   const target=this.prey(to,angle,remaining,speed);
   if(this.start)for(const id of hopped(from,to,this.heightAt(remaining),van))if(!this.over.includes(id))this.over.push(id);
   const contact=sweepBoard(from,to,angle,t=>this.start?this.heightAt(remaining+dt*(1-t)):0,
      target?.rail.id??'',this.ignore,van);
   if(!contact&&wallImpact<5.4)return null;
   if(!contact||wallImpact>=5.4||speed*contact.impact>4.1){
     this.clear();this.slam(contact?'Clipped a '+contact.hit:'Hard stop');
     return 0;
   }
   return speed*(1-contact.impact*.78);
 }
 private slam(text:string){this.bail=slamTime;this.show=1.5;this.label=text;this.beat++;this.cue({kind:'slam',power:1,text});}
 private cue(f:Fx){this.fx.push(f);if(this.fx.length>9)this.fx.shift();}
 get slump(){return this.bail>0?1-this.bail/slamTime:0;}
 /** Time holds its breath at the very top of a big one, and only there. Falling is always full speed. Pass real seconds. */
 tempo(dt:number){
   const top=this.start?Math.abs(this.tau(this.left)-this.since-Math.max(0,this.rise/G)):9;
   const large=top<.17&&(this.span>1.14||this.more>.6&&this.span>.95||this.spins.length>1||this.halves>1);
   this.slowed+=((large?.52:1)-this.slowed)*(1-Math.exp(-dt*(large?14:10)));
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
 get airborne(){return !!this.start;}
 /** True while the board is still going around under you. */
 get busy(){const t=this.tau(this.left);return this.spins.some(m=>t<m.at+m.dur*.96);}
 get stance(){return this.switched?'Switch':'Regular';}
 get name(){return this.start?this.basic(this.halves).name:this.current.name;}
 /** Half turns you have made, or are about to finish. Left is positive. */
 private get halves(){return !this.start?0:Math.abs(this.wind?Math.round((this.around+this.whirling*.10)/Math.PI):this.goal);}
 private get way(){return Math.sign(this.wind||this.goal||this.around)||1;}
 /** The trick under the grabs and the late flicks: which flip, and how far around you took it. */
 private basic(halves:number){
   const kind=this.trick%bank,side=(this.startStance&&this.trick<bank?-1:1)*this.way as Direction;
   if(!halves)return {...this.current,name:this.launch&&!this.trick?'Air':this.current.name,spins:0};
   const c=kind<3||kind===4?resolveTrick(this.trick,this.startStance,side):this.current,word=side>0?'Frontside ':'Backside ';
   const name=halves>1?word+halves*180+(kind&&kind!==4?' '+tail[kind].name.toLowerCase():''):kind<3||kind===4?c.name:word+'180 '+tail[kind].name.toLowerCase();
   return {...c,name,spins:halves-1};
 }
 private grabName(g:Held){return g.more>.72?grabs[g.dir].more:grabs[g.dir].name;}
 /** The full name of what is happening in the air: spins, grabs and late flicks included. */
 get title(){
   const list=this.grabbing&&this.grabFor>.02?[...this.held,{dir:this.grabbing,time:this.grabFor,more:this.more}]:this.held;
   let name=this.flipName(this.basic(this.halves).name);
   for(const g of list){const n=this.grabName(g);name=name==='Air'||name==='Ollie'?n:name+' '+softly(n);}
   const late=this.lates();return name+(late.length?', '+late.join(', '):'');
 }
 /** Two of the same in a row is a double. */
 private flipName(name:string){
   const run=this.spins.reduce((n,m,i)=>i===m.run-1?m.run:n,1);
   return run>1&&this.spins[0]&&!this.spins[0].late?many[Math.min(5,run)]+name.charAt(0).toLowerCase()+name.slice(1):name;
 }
 private lates(){
   const out:string[]=[];
   this.spins.forEach((m,i)=>{if(!m.late||m.run>1&&i===m.run-1&&!this.spins[0].late)return;const next=this.spins[i+1];if(next&&next.run===m.run+1)return;out.push('late '+(m.run>1?many[Math.min(5,m.run)].toLowerCase():'')+extra[m.dir]);});
   return out;
 }
 get canSwitch(){return this.grounded&&!this.manual&&!this.bail&&!this.charging;}
 changeStance(){
   if(!this.canSwitch)return false;
   this.switched=!this.switched;this.pivot=.28;this.stroke=0;
   return true;
 }
 /** Rolled back down the way you came. Nothing turns but the direction. */
 fakie(){this.switched=!this.switched;this.stroke=0;}
 preview(index:number){return trickName(index,this.switched,this.armed);}
 /** Half a turn, asked for with a key. Before the pop it waits for it. */
 direct(direction:1|-1,remaining:number){
   if(!this.start){this.armed=this.armed===direction?0:direction;return;}
   if(remaining>.24)this.goal+=direction*(this.startStance&&this.trick<bank?-1:1);
 }
 setMode(i:number){if(!this.lock&&grindNames[i]){this.mode=i;this.chose=true;}}
 /** Is this jump about to come down on something? A curb running along beside you does not count until the very end. */
 near(p:Point,angle:number,remaining:number,speed:number){
   const r=this.prey(p,angle,remaining,speed);return !!r&&(r.rail.kind==='curb'?remaining<.36:r.short<.45&&remaining<.75);
 }
 /** Point at an edge in the air to call the grind. Down again from a tailslide is a blunt. */
 call(dir:number,p:Point,angle:number,remaining:number,speed:number){
   const r=this.prey(p,angle,remaining,speed);if(!r||!dir)return '';
   const hand=this.handOf(r),block=['ledge','planter','bench','curb'].includes(r.rail.kind),right=dir===2||dir===6||dir===8,toward=right===hand>0;
   const kind=dir===4?2:dir===3?this.mode===10?11:1:dir<3?toward?block?9:3:block?10:4:dir<7?toward?6:5:toward?7:8;
   this.setMode(kind);return grindNames[kind];
 }
 private handOf(r:{offset:number;ux:number;uz:number}){return !this.start?1:Math.sign(r.offset+(this.start.x-this.at.x)*r.uz-(this.start.z-this.at.z)*r.ux)||1;}
 private at:Point={x:0,z:0};
 /** Reach for the board. If it is still flipping, the hand waits for it. */
 grab(dir:number){
   if(!this.start||!dir)return '';const g=this.switched?[0,2,1,3,4,6,5,8,7][dir]:dir;
   if(g!==this.grabbing){this.letGo();this.asked=g;}
   return grabs[g].name;
 }
 release(){this.asked=0;this.reach=0;this.letGo();}
 private letGo(){if(this.grabbing&&this.grabFor>.09)this.held.push({dir:this.grabbing,time:this.grabFor,more:this.more});if(this.grabbing)this.kept=this.grabbing;this.grabbing=0;this.grabFor=0;}
 private kept=0;
 /** Turn from the stick. side is -1 to 1, right is positive, as seen from behind. */
 twist(side:number){this.wind=this.start&&Math.abs(side)>.5?-Math.sign(side):0;}
 /** Shoulders lead, hips follow, and whatever you started gets finished before you land. */
 private spin(dt:number,left:number){
   if(this.wind&&left>.21){
     this.whirling+=clamp(this.wind*whirl-this.whirling,-windUp*dt,windUp*dt);this.around+=this.whirling*dt;
     this.goal=Math.round((this.around+this.whirling*.10)/Math.PI);return;
   }
   const time=clamp(left-.03,.05,.34),w=4.9/time,n=Math.max(1,Math.ceil(dt*w*3)),h=dt/n;
   for(let i=0;i<n;i++){this.whirling+=(w*w*(this.goal*Math.PI-this.around)-2*w*this.whirling)*h;this.around+=this.whirling*h;}
 }
 toggleManual(side:number){
   if(this.manual){this.stopManual(false);return;}
   this.queued=this.queued===side?0:side;
 }
 clear(){
   this.armed=0;this.pivot=0;this.start=null;this.chain=0;this.streak=0;this.line=0;this.landing=0;this.show=0;
   this.lock=null;this.manual=this.queued=this.balance=this.manualRun=this.descent=0;
   this.lean=this.tilt=this.press=0;this.charging=false;this.load=this.stroke=this.aim=0;this.again=false;this.ignore='';this.nearby=null;this.bail=0;this.perfect=false;
   this.names=[];this.over=[];this.spins=[];this.held=[];this.around=this.whirling=this.wind=this.goal=this.skew=0;
   this.grabbing=this.asked=this.grabFor=this.grabK=this.more=this.reach=this.kept=this.skid=this.foot=this.turning=this.exitShift=this.offShift=0;this.launch=this.chose=false;this.mode=this.keep?this.mode:0;
 }
 keep=false;
 private add(code:number,base:number,name:string,moving=true){
   if(!this.chain||!moving){this.streak=0;this.line=0;this.names=[];this.seen.clear();}
   // Something new raises the multiplier. The same thing again keeps the line alive and pays less every time.
   const again=this.seen.get(code)??0;this.seen.set(code,again+1);
   this.streak=moving&&!again?Math.min(maxStreak,this.streak+1):Math.max(1,this.streak);
   this.last=code;this.chain=moving?lineTime:0;
   const bonus=Math.round(base*this.streak/(1+again)*(moving?1:.25));
   this.line+=bonus;this.score+=bonus;this.best=Math.max(this.best,this.line);
   this.label=name+' +'+bonus;this.show=1.22;this.beat++;this.names=[...this.names.slice(-9),name];
 }
 private readonly seen=new Map<number,number>();
 private noFeat={turns:0,grab:'',over:[] as string[],flip:false,flips:0,late:0,more:false,moves:[] as number[],air:0};
 private bankRide(id:number,distance:number){
   if(distance<.8)return;
   const rail=id<4||id>5,name=rail?this.railName:manuals[id-4];
   this.feat={...this.noFeat,kind:id,spot:this.lock?.rail.id??'',run:distance};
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
    this.dropFrom=baseHeight(l.rail.height,l.kind);this.descent=this.fall=clamp(Math.sqrt(2*this.dropFrom/G),.12,.6);
    this.exitSpin=this.cross(l);this.exitPitch=railPitch(l.kind);this.exitShift=this.shiftOf(l.kind,this.exitSpin);
    // Out of speed halfway along: step down beside it, not into it.
    if(!failed&&l.along>.3&&l.along<l.length-.1){
     const off=this.away(l);this.tumble={x:off.x*off.room,z:off.z*off.room,left:.30};
    }
   }
   if(!this.keep)this.mode=0;this.chose=false;
 }
 private cross(l:{kind:number;side:number;hand:number}){return crossAngle(l.kind,l.side,this.switched,l.hand);}
 /** How far the board sits to the right of the edge while it rides it. */
 private shiftOf(kind:number,cross:number){return Math.abs(grinds[kind].turn)<.01?0:grinds[kind].on*Math.sin(cross);}
 /** Which way he came off a rail, so nobody gets up in the middle of one. */
 private tumble={x:0,z:0,left:0};
 /** Sideways speed in the air, after a pop out of a grind. */
 private drift={x:0,z:0};private sway=0;
 /** Which side of the edge to leave on: where the stick points, or else back where you came from. */
 private away(l:NonNullable<StreetSkate['lock']>){
   const room=(l.rail.width??.16)*.5+.46,o=l.dir>0?l.rail.a:l.rail.b,x=o.x+l.along*l.ux,z=o.z+l.along*l.uz,ok=(s:number)=>clear(x+l.uz*s*room,z-l.ux*s*room,.40,false),want=Math.abs(this.sway)>.35?-Math.sign(this.sway):l.hand,s=ok(want)||!ok(-want)?want:-want;
   return {x:l.uz*s,z:-l.ux*s,room};
 }
 private slip(){
   const l=this.lock,rail=!!l,s=this.balance<0?-1:1;if(l)this.tumble={x:-l.uz*s*.66,z:l.ux*s*.66,left:.30};
   if(this.lock)this.endRail(true);else this.stopManual(true);
   this.chain=0;this.streak=0;this.line=0;this.names=[];
   // Tipping out of a manual only drops the wheels. Falling off a rail hurts.
   if(rail)this.slam('Lost balance');else{this.label='Lost balance';this.show=1;this.beat++;}
 }
 private takeOff(p:Point,from:number,up:number){
   this.start={...p};this.airFrom=from;this.rise=up;this.since=0;this.span=flight(from,up);this.left=this.span;
   this.startStance=this.switched;this.perfect=false;this.landing=0;this.bail=0;this.stroke=0;this.again=false;
   this.over=[];this.held=[];this.spins=[];this.around=this.whirling=this.wind=this.goal=this.skew=0;
   this.grabbing=this.asked=this.grabFor=this.kept=this.more=this.reach=0;this.skid=this.foot=this.turning=0;this.launch=false;this.drift={x:0,z:0};
 }
 /** Leave the lip of a ramp, going up as fast as it sent you. The first flick in the air still picks the trick. */
 ramp(p:Point,height:number,up:number,slope=0){
  this.charging=false;if(this.bail>.45)return false;
  if(this.manual)this.stopManual(false);
  this.descent=this.pivot=this.aim=this.offAngle=this.offPitch=this.offShift=0;
  this.trick=0;this.current=resolveTrick(0,this.switched);this.armed=0;this.takeOff(p,height,up);this.climb=slope;
  this.launch=true;this.cue({kind:'pop',power:this.span/airtime});return true;
 }
 pick(index:number,p:Point,remaining:number,power=0,lift=0,up=0,slope=0){
  this.charging=false;
  if(!tricks[index]||this.bail>.45)return false;
  if(this.start){this.late(index,remaining);return false;}
  const l=this.lock,falling=this.descent?1-this.descent/this.fall:0;
  const from=l?baseHeight(l.rail.height,l.kind):this.manual?wheelieLift:this.descent?this.dropFrom*(1-falling*falling):lift;
  this.offAngle=l?this.cross(l):this.exitSpin*smooth(this.descent/this.fall);this.offShift=l?this.shiftOf(l.kind,this.offAngle):this.exitShift*smooth(this.descent/this.fall);
  this.offPitch=l?railPitch(l.kind):this.manual*-wheelie;
  const off=l&&l.length-l.along>.5?this.away(l):null;if(l)this.endRail(false,true);
  if(this.manual)this.stopManual(false);
  this.descent=this.pivot=this.aim=0;
  this.current=resolveTrick(index,this.switched,this.armed);this.armed=0;this.trick=index;
  this.takeOff(p,from,up+popSpeed(power)*(l?.82:1));this.climb=slope;this.launch=lift>.25;
  // Off the middle of a rail you go to one side of it, or you come down on top of it.
  if(off){const k=Math.min(1.7,off.room/(this.span*.82));this.drift={x:off.x*k,z:off.z*k};}
  const {flip,shove,turn}=this.current;
  if(turn)this.goal=turn;
  if(flip||shove&&!turn)this.spins=[{dir:index%bank,flip,shove:turn?0:shove,at:.07,dur:goAround(flip,turn?0:shove),late:false,run:1}];
  this.cue({kind:'pop',power:this.span/airtime});
  return true;
 }
 /** A second pop, right as the ramp lets go. Most of a ramp jump is timing. */
 lift(power:number,remaining:number){
  if(!this.start||!this.launch||this.tau(remaining)>.17||this.trick)return 0;
  const t=this.tau(remaining),v=this.rise-G*(t-this.since),h=this.heightAt(remaining);
  this.airFrom=h;this.rise=v+popSpeed(power)*.72;this.since=t;const rest=flight(h,this.rise);this.span=t+rest;this.left=rest;return rest;
 }
 /** One more flick while you are already up there. Says what it was, or nothing if there is no room left for it. */
 late(index:number,remaining:number):string{
  if(!this.start)return '';
  const dir=index%bank,t=this.tau(remaining),before=this.spins[this.spins.length-1];
  if(!dir){
   // A tap feels for the board with your feet.
   if(remaining>.1&&remaining<.55&&(!before||turned(before,t)>.7)&&!this.perfect){this.perfect=true;return 'Catch';}
   return '';
  }
  const {flip,shove}=resolveTrick(dir,this.startStance),fresh=this.launch&&!this.trick&&!before;
  if(dir===4){if(remaining<.27)return '';this.goal+=this.startStance&&this.trick<bank?-1:1;if(fresh&&!this.held.length&&!this.grabbing){this.trick=index;this.current=resolveTrick(index,this.startStance);}return 'Late 180';}
  const from=Math.max(t,before?before.at+before.dur*.94:0),need=goAround(flip,shove),room=remaining-(from-t)-.05;
  if(room<need*.60||this.spins.length>4)return '';
  this.release();
  if(fresh&&!this.held.length){this.trick=index;this.current=resolveTrick(index,this.startStance);}
  const run=before&&before.dir===dir&&from-before.at-before.dur<.05?before.run+1:1;
  this.spins.push({dir,flip,shove,at:from,dur:Math.min(need,room),late:!(fresh&&!this.held.length),run});
  this.cue({kind:'late',power:1});return big(run>1?many[Math.min(5,run)].toLowerCase()+extra[dir]:extra[dir]);
 }
 private land(player:Point){
   if(!this.start)return;
   this.release();
   const run=distance(this.start,player),halves=Math.abs(Math.round(this.around/Math.PI)),c=this.basic(halves),cleared=[...this.over],hang=this.span;
   const vy=this.rise-G*(this.span-this.since),grabbed=this.held,flips=this.spins,first=grabbed[0],lates=this.lates();
   let name=this.flipName(c.name);if(first){const n=this.grabName(first);name=name==='Air'||name==='Ollie'?n:name+' '+softly(n);}
   this.start=null;this.landing=.24;this.thud=clamp(-vy/8,0,1.3);this.skew=this.around-Math.round(this.around/Math.PI)*Math.PI;
   // Whole turns land the way they left. Only odd half turns change stance.
   if(halves%2)this.switched=!this.switched;
   this.feat={turns:halves,grab:first?grabs[first.dir].name:'',over:cleared,kind:-1,spot:'',run,flip:flips.some(m=>!!m.flip),flips:flips.filter(m=>!!m.flip).length,late:lates.length,more:grabbed.some(g=>g.more>.72),moves:[...new Set([...flips.map(m=>m.dir),...(this.trick%bank?[]:[0])])],air:hang};
   const worth=(g:Held)=>Math.round(60+200*Math.min(1.6,g.time)+90*g.more);
   const doubles=flips.reduce((n,m,i)=>i===m.run-1&&m.run>1?n+1:n,0);
   const more=c.spins*160+(first?worth(first):0)+doubles*190+cleared.length*45+(cleared.includes('van')?400:0)+(cleared.includes('bus')?900:0)+(cleared.some(q=>q==='car'||q==='taxi')?300:0)+Math.round(Math.max(0,hang-airtime)*320);
   const code=c.spins?c.code+1000*c.spins:first?c.code+100*first.dir+200:c.code,moving=run>1.2;
   this.current=c;
   this.add(code,c.points+(this.perfect?75:0)+more,(this.perfect?'Clean ':'')+name,moving);
   if(cleared.length){const what=cleared.includes('van')?'the van':'a '+cleared[cleared.length-1];this.names[this.names.length-1]+=' over '+what;this.cue({kind:'over',power:cleared.some(q=>['van','car','taxi','bus'].includes(q))?3:1,text:what});}
   // Everything after the first trick counts as its own trick, so one good jump is already a line.
   if(moving){
    for(const g of grabbed.slice(1))this.add(7000+g.dir*10+(g.more>.72?1:0),worth(g),this.grabName(g));
    flips.forEach((m,i)=>{if(!m.late||m.run>1&&i===m.run-1&&!flips[0].late)return;const next=flips[i+1];if(next&&next.run===m.run+1)return;
     this.add(5000+m.dir*10+m.run,Math.round(tail[m.dir].points*1.3*m.run+70+90*clamp(1-(hang-m.at)/.7,0,1)),big('late '+(m.run>1?many[Math.min(5,m.run)].toLowerCase():'')+extra[m.dir]));});
   }
   if(this.perfect)this.cue({kind:'clean',power:1});
   this.spins=[];this.held=[];this.over=[];this.around=this.whirling=this.wind=this.goal=0;this.grabK=this.kept=0;this.launch=false;
   if(!this.landed.includes(c.base))this.landed.push(c.base);
   if(!this.collection.includes(c.code))this.collection.push(c.code);
 }
 // Rail motion is a one-dimensional constraint. Holding the approach
 // direction through entry is neutral until the stick first centres.
 grind(dt:number,player:Point,x:number,z:number){
   const l=this.lock!;
   l.time+=dt;this.sway=x;
   if(Math.abs(x)<.24||Math.abs(z)>.58)l.centered=true;
   const lean=this.lean||(l.centered?clamp(x,-1,1):0);
   // The first moment on the edge is steady. After that it wants to tip.
   const g=grinds[l.kind],warm=smooth(l.time/.9),drift=l.tip*warm*(.13+.24*g.hard+.05*Math.min(4,l.time))+.17*Math.sin(4*l.time);
   this.balance=clamp(this.balance+dt*(drift+this.balance*.34+lean*2.1),-1,1);
   // Metal lets you go. Concrete and wood hang on.
   const metal=l.rail.kind==='bar'||l.rail.kind==='bridge';l.pace=Math.max(0,l.pace-dt*(g.slide?metal?1.5:2.1:metal?.8:1.35));
   // Landed a little short: you slide onto it, you do not skip ahead.
   const delta=Math.min(l.length-l.along,l.pace*dt*(l.along<0?1.5:1));
   l.along+=delta;if(l.along>0)l.distance+=Math.min(delta,l.along);
   const origin=l.dir>0?l.rail.a:l.rail.b;
   // Whatever is left to the side closes up over the first few frames.
   l.slack=Math.abs(l.slack??0)<.004?0:(l.slack??0)*Math.exp(-dt*11);
   player.x=origin.x+l.along*l.ux+l.slack*l.uz;player.z=origin.z+l.along*l.uz-l.slack*l.ux;
   if(Math.abs(this.balance)>=1)this.slip();
   else if(l.along>=l.length-.001||l.pace<.5)this.endRail(false);
 }
 step(dt:number,remaining:number,player:Point,angle:number,speed:number,moved:number){
   this.pivot=Math.max(0,this.pivot-dt);this.at=player;this.left=remaining;this.proud=this.start||this.lock||this.manual||this.bail||this.charging?0:Math.max(0,this.proud-dt);
   {const f=this.tumble;if(f.left>0&&(this.bail||this.descent)){const k=Math.min(dt,f.left)/.30,x=player.x+f.x*k,z=player.z+f.z*k;f.left-=dt;if(clear(x,z,.40,false)){player.x=x;player.z=z;}}else f.left=0;}
   // Standing in the flower bed is not a place to be. Ease out of it.
   if(this.grounded&&!this.balancing&&!this.bail){const q=crowded(player,this.ignore);if(q){const k=Math.min(1,1.9*dt/Math.hypot(q.x,q.z)),x=player.x+q.x*k,z=player.z+q.z*k;if(clear(x,z,.40,false)){player.x=x;player.z=z;}}}
   this.landing=Math.max(0,this.landing-dt);this.show=Math.max(0,this.show-dt);
   this.bail=Math.max(0,this.bail-dt);this.descent=Math.max(0,this.descent-dt);this.skew*=Math.exp(-dt*11);
   this.load=clamp(this.load+dt*(this.charging?4.5:-9),0,1);
   if(this.start||this.lock||this.manual||this.bail||this.charging||this.skid>.1){this.stroke=0;this.again=false;}
   this.nearby=approach(player,angle);
   if(this.ignore&&!this.descent&&!this.start&&this.nearby?.rail.id!==this.ignore&&apart(player,this.ignore))this.ignore='';
   if(!this.balancing&&!this.start&&this.chain){
     this.chain=Math.max(0,this.chain-dt);
     if(!this.chain){if(this.names.length>1)this.cue({kind:'bank',power:this.names.length,text:String(this.line)});if(this.names.length>2)this.proud=1.25;this.names=[];}
   }
   if(this.start){
     if(this.drift.x||this.drift.z){const x=player.x+this.drift.x*dt,z=player.z+this.drift.z*dt;if(clear(x,z,.40,false)){player.x=x;player.z=z;}}
     this.spin(dt,remaining);
     // The hand finds the board once it stops going around, and lets go in time to land on it.
     if(this.asked&&!this.grabbing&&!this.busy&&remaining>.24&&this.tau(remaining)>.10){this.grabbing=this.asked;this.asked=0;this.grabFor=0;this.more=0;this.cue({kind:'grab',power:1});}
     if(this.grabbing){
      this.grabFor+=dt;const pull=clamp(Math.max(this.reach,(this.grabFor-.22)*2.2),0,1);this.more+=(pull-this.more)*(1-Math.exp(-dt*9));
      if(remaining<.19)this.letGo();
     }else this.more*=Math.exp(-dt*12);
     this.grabK+=((this.grabbing?1:0)-this.grabK)*(1-Math.exp(-dt*(this.grabbing?12:15)));
   }else this.grabK=0;
   if(this.start){
     // Lean the whole jump toward the edge, so it lands where you meant to.
     const far=remaining>=.31?this.prey(player,angle,remaining,speed):null;
     if(far&&far.gap>.05){const k=clamp(far.offset*(1-Math.exp(-dt*(3.1+1.2/Math.max(.3,remaining)))),-2.6*dt,2.6*dt);player.x-=k*far.uz;player.z+=k*far.ux;}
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
       const prior=this.aim,down=this.rise-G*(this.tau(remaining)-this.since)<0;
       this.aim=Math.max(prior,smooth((.31-remaining)/.16),down?smooth((level+.34-this.heightAt(remaining))/.26):0);
       const shift=clamp(rail.offset*(this.aim-prior)/Math.max(.001,1-prior),-4.5*dt,4.5*dt);
       player.x-=shift*rail.uz;player.z+=shift*rail.ux;
       if(down&&rail.along>=(rail.rail.kind==='bar'||rail.rail.kind==='ledge'?-1.42:-.56)&&this.heightAt(remaining)<=level+.03){
         this.around=Math.round(this.around/Math.PI)*Math.PI;this.land(player);
         const straight=Math.abs(Math.sin(angle)*rail.ux+Math.cos(angle)*rail.uz);
         this.lock={...rail,side:this.railSide,hand:this.railHand,tip:Math.random()<.5?-1:1,along:rail.along,slack:rail.offset-shift,kind:this.mode,pace:clamp(speed*Math.max(.7,straight)*.97,1.6,13),time:0,centered:false,distance:0};
         this.cue({kind:'rail',power:1,text:this.railName});
         this.balance=0;this.grind(0,player,1,0);
         return true;
       }
     }else this.aim=0;
     if(!remaining){this.land(player);if(!this.keep)this.mode=0;this.chose=false;this.cue({kind:'land',power:this.thud*(.75+.08*this.streak)});}
   }
   if(this.grounded&&!this.manual&&this.queued&&speed>1){
     this.manual=this.queued;this.queued=0;this.holdTime=this.manualRun=0;this.balance=0;
   }
   if(this.manual){
     this.holdTime+=dt;
     this.manualRun+=moved;
     // The lifted end wants to come down, and the more you fight it the more it wants to go over.
     this.balance=clamp(this.balance+dt*(this.manual*(.10+.06*Math.min(5,this.holdTime))+.2*Math.sin(this.holdTime*4)+this.balance*.5+(this.lean||clamp(this.tilt+this.press,-1,1))*1.9),-1,1);
     if(Math.abs(this.balance)>=1)this.slip();
     else if(speed<.6)this.stopManual(false);
   }
   return false;
 }
 /** Everything the drawing needs to know about this moment. */
 pose(remaining:number){
   const on=!!this.start,t=on?this.tau(remaining):0,air=on?clamp(t/this.span,0,1):0,left=on?remaining:0;
   const stance=this.switched?-1:1,nollie=this.trick>=bank,lead=on?this.startStance?-1:1:stance;
   let flips=0,shoves=0,loose=0,doing:null|{flip:number;shove:number;k:number}=null;
   if(on)for(const m of this.spins){const k=turned(m,t);flips+=m.flip*k;shoves+=m.shove*k;loose=Math.max(loose,smooth((t-m.at)/.07)*smooth((m.at+m.dur+.03-t)/.09));if(t>=m.at-.02&&t<m.at+m.dur)doing={flip:m.flip,shove:m.shove,k};}
   // The tail hits the ground, the front foot slides up and levels it out.
   const snap=on?Math.sin(Math.PI*clamp((t+.03)/.33,0,1)):0,pop=(nollie?1:-1)*snap*.46*(this.launch?.25:1);
   const kind=this.lock?.kind??this.mode,slide=grinds[kind].slide&&(!!this.lock||on&&this.aim>0);
   const drop=this.descent?this.descent/this.fall:0,exit=smooth(drop);
   const contact=this.lock?1:on?this.aim:0;
   const landingSwitch=on&&this.goal%2?!this.switched:this.switched;
   const full=contact?crossAngle(kind,this.lock?.side??this.railSide,landingSwitch,this.lock?.hand??this.railHand):0;
   const skid=this.skid*this.skidSide*Math.PI*.46,soft=on?smooth(t/.20):0;
   const cross=full*contact+this.offAngle*(on?1-soft:0)+this.exitSpin*exit+skid;
   const body=this.around+this.skew+stance*Math.PI*smooth(this.pivot/.28);
   const lift=.20*Math.max(this.turning,Math.sin(Math.PI*clamp(this.pivot/.28,0,1)));
   const height=lift>.001&&!on&&!this.lock&&!this.manual?Math.sin(lift)*truck:this.manual?wheelieLift+.03*this.balance*this.manual:this.lock?baseHeight(this.lock.rail.height,kind):on?this.heightAt(remaining):this.dropFrom*(1-(1-drop)**2);
   const tall=on?this.airFrom+Math.max(0,this.rise)**2/2/G:0,climb=on?this.climb*smooth(left/this.span*1.15):0;
   // A hand on the board tips it, and more so when you stretch it out.
   const g=grabs[this.grabbing||this.kept],m=smooth(this.more),tip=(i:number)=>(g.tilt[i]+(g.far[i]-g.tilt[i])*m)*this.grabK,yaw=lead*tip(2);
   // Half a shove-it puts the nose where the tail was, so what tips up is the other end.
   const ends=Math.cos(Math.PI*shoves);
   return {height,roll:-flips*lead*2*Math.PI+lead*tip(1)*ends+(this.lock||this.manual?this.balance*.095:0),
    spin:body+shoves*Math.PI+cross+yaw,yaw:Math.PI*Number(this.switched)+body+cross,/** From the nose of the deck to the rider's left foot. */seat:Math.PI*Number(this.switched)-shoves*Math.PI,
    pitch:(pop+tip(0)-(on||this.lock||this.manual?0:lift)+this.manual*-(wheelie+.10*this.balance)+railPitch(kind)*contact+this.exitPitch*exit+this.offPitch*(on?1-soft:0))*ends-climb,
    shift:contact?this.shiftOf(kind,full)*contact:on?this.offShift*(1-soft):this.exitShift*exit,
    /** The hand on the board: which grab, how firmly, and how far it is stretched. */
    grab:this.grabK,grip:this.grabbing||this.kept,more:this.more,
    /** Seconds since takeoff and until landing, how high it goes, and how hard you are coming down. */
    span:on?this.span:0,time:t,left,air,tall,climb,fall:on?Math.max(0,G*(t-this.since)-this.rise):0,launched:this.launch,
    loose,doing,flips,shoves,lead,crouch:this.load,landing:this.landing/.24,thud:this.thud,stroke:this.stroke,brake:this.foot,skid:this.skid*this.skidSide,turning:lift/.20,proud:smooth(this.proud/.35)*smooth((1.25-this.proud)/.18),
    manual:this.manual,balance:this.balance,locked:!!this.lock,sliding:!!slide,kind,nollie,falling:drop};
 }
}
export type RidePose=ReturnType<StreetSkate['pose']>;
