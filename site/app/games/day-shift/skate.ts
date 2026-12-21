import {clamp,distance,type Point} from './travel';

export const tricks=[
 {name:'Ollie',hint:'Tap',key:'Space',points:65,flip:0,shove:0,turn:0},
 {name:'Kickflip',hint:'Left',key:'J',points:125,flip:1,shove:0,turn:0},
 {name:'Heelflip',hint:'Right',key:'L',points:135,flip:-1,shove:0,turn:0},
 {name:'Pop shove-it',hint:'Down',key:'K',points:115,flip:0,shove:1,turn:0},
 {name:'Frontside 180',hint:'Up',key:'I',points:145,flip:0,shove:1,turn:1},
 {name:'Tre flip',hint:'Down left',key:'U',points:220,flip:1,shove:2,turn:0},
 {name:'Varial heel',hint:'Down right',key:'O',points:185,flip:-1,shove:-1,turn:0},
] as const;
export function flick(dx:number,dy:number){
 if(Math.hypot(dx,dy)<14)return 0;
 if(dy>11&&Math.abs(dx)>11&&Math.abs(dx)/dy<2&&Math.abs(dx)/dy>.5)return dx<0?5:6;
 return Math.abs(dx)>Math.abs(dy)?dx<0?1:2:dy<0?4:3;
}
export const airtime=.82;
export class StreetSkate{
 trick=0;
 start:Point|null=null;
 streak=0;score=0;line=0;chain=0;
 last=-1;spring=0;perfect=false;switched=false;
 landing=0;label='';show=0;
 pick(index:number,p:Point,remaining:number){
  if(!tricks[index])return false;
  if(!this.start){
    this.start={...p};this.trick=index;this.perfect=false;this.spring=0;
    return true;
  }
  // Tap a second time near the apex for a clean catch.
  if(this.perfect)return false;
  this.perfect=remaining>.2&&remaining<.52;
  if(this.perfect)this.spring=remaining;
  return false;
 }
 clear(){this.start=null;this.chain=0;this.streak=0;this.line=0;this.landing=0;this.show=0;}
 step(dt:number,remaining:number,player:Point){
   this.landing=Math.max(0,this.landing-dt);
   this.show=Math.max(0,this.show-dt);
   if(!this.start){this.chain=Math.max(0,this.chain-dt);return 0;}
   if(remaining>0)return 0;
   const run=distance(this.start,player);
   this.start=null;this.landing=.22;
   if(tricks[this.trick].turn)this.switched=!this.switched;
   if(this.chain===0){this.streak=0;this.line=0;}
   const moving=run>1.75;
   this.streak=moving&&this.last!==this.trick?Math.min(5,this.streak+1):1;
   this.last=this.trick;
   this.chain=moving?2.35:0;
   const bonus=Math.round((tricks[this.trick].points+(this.perfect?75:0))*this.streak*(moving?1:.25));
   this.line+=bonus;this.score+=bonus;
   this.label=(this.perfect?'Clean ':'')+tricks[this.trick].name+' +'+bonus;
   this.show=1.22;
   return bonus;
 }
 pose(remaining:number){
   const hop=clamp(1-remaining/airtime,0,1);
   const norm=clamp((hop-.09)/.76,0,1),cycle=norm*norm*(3-2*norm);
   const tr=tricks[this.trick];
   const lift=4*hop*(1-hop),bend=Math.sin(Math.PI*this.landing/.22);
   return {height:1.29*lift,roll:tr.flip*cycle*Math.PI*2,spin:tr.shove*cycle*Math.PI,
    pitch:Math.sin(Math.PI*clamp(hop*2.1,0,1))*.34,
    yaw:Math.PI*(Number(this.switched)+(this.start?tr.turn*cycle:0)),tuck:lift,crouch:bend};
 }
}
