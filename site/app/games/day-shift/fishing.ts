// Magnet fishing. You throw a big magnet in the water and it brings back whatever Los Angeles
// threw in first. Steel sticks. Copper, brass and gold don't, which is the whole lesson.
import {clamp,distance,type Point} from './travel';

export type Water='echo'|'lake'|'river';
export type Catch={id:string;name:string;line:string;pay:number;/** 1 is a ring of keys, 3 is a safe. */heavy:1|2|3;only?:Water;rare?:boolean};
export const catches:Catch[]=[
 {id:'cart',name:'Shopping cart',line:'Nobody has ever lost one on purpose. And yet.',pay:18,heavy:3},
 {id:'keys',name:'31 keys',line:'The keys are brass. Brass doesn’t stick. The ring does.',pay:9,heavy:1},
 {id:'socket',name:'A 10 mm socket',line:'THE 10 millimeter socket. Everybody’s been looking for it.',pay:45,heavy:1,rare:true},
 {id:'toaster',name:'Toaster',line:'It’s still warm. How is it still warm?',pay:8,heavy:1},
 {id:'pan',name:'Cast iron pan',line:'Forty years underwater. Wipe it off. Good as new.',pay:12,heavy:2},
 {id:'hubcap',name:'Hubcap',line:'Somewhere, a Buick is embarrassed.',pay:7,heavy:1},
 {id:'scooter',name:'Rental scooter',line:'It says you owe it $4,100.',pay:22,heavy:2},
 {id:'bike',name:'Half a bike',line:'So, a unicycle. Depending on the half.',pay:14,heavy:2},
 {id:'sign',name:'Parking sign',line:'No parking. Except Tuesday. Except holidays. Except you.',pay:16,heavy:2},
 {id:'legs',name:'Flamingo legs',line:'Just the legs. Harold?',pay:11,heavy:1},
 {id:'larry',name:'Larry’s toolbox',line:'It’s full of pink tape. Only pink tape.',pay:35,heavy:2,rare:true},
 {id:'safe',name:'A safe',line:'It’s locked. It sloshes.',pay:60,heavy:3,rare:true},
 {id:'trophy',name:'Trophy',line:'Second place, hot dog eating, 1988. They took it hard.',pay:15,heavy:1},
 {id:'drum',name:'Steel drum',line:'Everything you play on it sounds like vacation.',pay:24,heavy:2},
 {id:'anvil',name:'Anvil',line:'Somewhere, a coyote is looking up.',pay:50,heavy:3,rare:true},
 {id:'pedal',name:'Swan boat pedal',line:'June’s going to want to talk about this.',pay:14,heavy:1,only:'echo'},
 {id:'grounds',name:'Coffee tin',line:'Reservoir Coffee, 1974. Still not enough foam.',pay:13,heavy:1,only:'lake'},
 {id:'manhole',name:'Manhole cover',line:'The city’s going to want that back.',pay:28,heavy:3,only:'river'},
 {id:'extinguisher',name:'Fire extinguisher',line:'In a lake. Overachiever.',pay:15,heavy:2},
 {id:'magnet',name:'Another magnet',line:'Tied to another rope. Don’t look up.',pay:30,heavy:1,rare:true},
];
/** Now and then the magnet comes up empty, and that teaches you something too. */
export const duds=[
 'Felt like copper pipe. Copper doesn’t stick to a magnet. That’s one way to know it’s copper.',
 'An aluminum can. Aluminum doesn’t stick. That’s why your ladder won’t either.',
 'A gold ring! It slid right off. Gold isn’t magnetic. This is why nobody gets rich doing this.',
 'Seaweed. In a lake. You didn’t think there’d be questions, but there are.',
];
export const slipped=['It let go. It was huge. They’re always huge.','Gone. It looked right at you and let go.','So close. The water laughed. You heard it.'];
export type Bank=Point&{id:string;name:string;short:string;water:Water;/** Which way the water is. */face:number;/** How far down the water is, and how far out you can reach it. */low:number;near:number;far:number};
/** Four good places to stand: next to a street, nothing in the way behind you. The tests walk to each one. */
const spots:Bank[]=[
 {id:'echo',name:'Echo Park Lake',short:'Echo Park',water:'echo',x:44.93,z:45.10,face:1.659,low:-.13,near:2.4,far:5.1},
 {id:'silver',name:'The reservoir',short:'Silver Lake',water:'lake',x:52.50,z:-34.44,face:-1.795,low:-.13,near:2.4,far:8},
 {id:'frogtown',name:'LA River, Frogtown',short:'Frogtown',water:'river',x:111.37,z:-73.96,face:-.563,low:-1.62,near:3.6,far:5.3},
 {id:'downtown',name:'LA River, downtown',short:'Downtown',water:'river',x:152.69,z:108.75,face:1.173,low:-1.62,near:3.6,far:5.3},
];
export const banks=()=>spots;
export const nearBank=(p:Point)=>banks().find(b=>distance(b,p)<2.3)??null;
export type Phase='aim'|'fly'|'sink'|'pull'|'got'|'none';
export class Fishing{
 phase:Phase='aim';/** Seconds in this part. */t=0;power=0;out=0;
 /** The gauge: where the needle is, where the good part is and how big that is. */
 pin=.15;zone=.45;size=.32;/** How far in it is, 0 to 1. */reel=0;catch:Catch|null=null;fresh=false;text='';
 private v=0;private drift=0;private turn=0;private wait=1;private late=0;
 constructor(readonly bank:Bank,private have:()=>readonly string[],private roll:()=>number=Math.random){}
 /** The power meter swings on its own. */
 get swing(){return .5-.5*Math.cos(this.t*2.5);}
 toss(){if(this.phase!=='aim')return false;this.power=this.swing;this.out=this.bank.near+(this.bank.far-this.bank.near)*this.power;this.go('fly');this.wait=.9+this.roll()*1.5;return true;}
 again(){this.go('aim');this.catch=null;this.reel=0;this.text='';}
 private go(p:Phase){this.phase=p;this.t=0;}
 private pick(){
  const list=catches.filter(c=>!c.only||c.only===this.bank.water),had=this.have(),w=list.map(c=>(c.rare?.24+.75*this.power**4:1)*(c.only?1.5:1)*(had.includes(c.id)?.28:1));let r=this.roll()*w.reduce((a,b)=>a+b,0);
  for(let i=0;i<list.length;i++)if((r-=w[i])<=0)return list[i];return list[0];
 }
 /** `hold` is a thumb on the screen. Says what just happened, if anything did. */
 step(dt:number,hold:boolean):''|'splash'|'clunk'|'got'|'lost'{
  this.t+=dt;
  if(this.phase==='fly'){if(this.t<.75)return '';this.go('sink');return 'splash';}
  if(this.phase==='sink'){
   if(this.t<this.wait)return '';
   // The first throw always finds something.
   if(this.have().length&&this.roll()<.09){this.text=duds[Math.floor(this.roll()*duds.length)%duds.length];this.go('none');return 'lost';}
   const c=this.catch=this.pick();this.size=[.37,.30,.245][c.heavy-1];this.pin=.12;this.zone=.4;this.v=0;this.reel=.22;this.late=0;this.go('pull');return 'clunk';
  }
  if(this.phase!=='pull'||!this.catch)return '';
  const h=this.catch.heavy;this.v+=(hold?2.7:-2.35)*dt;this.v*=Math.exp(-dt*1.7);this.pin+=this.v*dt;
  if(this.pin<0){this.pin=0;this.v=Math.max(0,-this.v*.25);}if(this.pin>1){this.pin=1;this.v=Math.min(0,-this.v*.25);}
  // Heavy things swing around more on the way up.
  this.turn-=dt;if(this.turn<=0){this.turn=.9+this.roll()*1.1;this.drift=clamp(this.size/2+this.roll()*(1-this.size),this.size/2,1-this.size/2);}
  this.zone+=clamp(this.drift-this.zone,-1,1)*Math.min(1,dt*(.75+.38*h));
  const on=Math.abs(this.pin-this.zone)<this.size/2;this.late=on?0:this.late+dt;this.reel=clamp(this.reel+dt*(on?[.36,.28,.225][h-1]:this.late>.35?-.15:0),0,1);
  if(this.reel>=1){this.fresh=!this.have().includes(this.catch.id);this.go('got');return 'got';}
  if(this.reel<=0){this.catch=null;this.text=slipped[Math.floor(this.roll()*slipped.length)%slipped.length];this.go('none');return 'lost';}
  return '';
 }
}
