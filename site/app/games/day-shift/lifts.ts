// People keep thinking the company van is a taxi. It isn't. It pays like one.
import {distanceTo,places,roads} from './cityMap';
import {clamp,clear,curbPickup,distance,roomy,type Point} from './travel';

/** What they like: an easy ride, a wild one, or a fast one. */
export type Taste='calm'|'wild'|'fast';
export type Rider={id:string;name:string;taste:Taste;/** On the sidewalk. */hop:string;yay:string[];ouch:string[];dull:string;late:string;/** Great, fine and terrible. */bye:[string,string,string]};
export const riders:Rider[]=[
 {id:'nana',name:'Nana Dot',taste:'wild',hop:'Bingo in five minutes, dear. Step on it.',yay:['WHEEEEE!','Again! Do it again!','My hip feels AMAZING!'],ouch:['Ha! Bumper cars!','They should’ve moved.'],dull:'Are we parked, dear?',late:'I can hear them calling B-9.',
  bye:['Best ride of my life. And I’ve been on a camel.','Not bad. I’ve had wilder naps.','I’m taking the bus home. It has more pep.']},
 {id:'dev',name:'Dev',taste:'calm',hop:'It’s our anniversary cake. I dropped the first one.',yay:['Smooth. So smooth.','The cake is calm. I’m calm.','You’re good at this.'],ouch:['THE CAKE!','It’s leaning! I’m leaning with it!','That was the top layer.'],dull:'Take your time. Please.',late:'She thinks I’m already there.',
  bye:['Not one crumb out of place. You’re a hero.','We’ll call it rustic.','It’s pudding now. Happy anniversary.']},
 {id:'priya',name:'Priya',taste:'fast',hop:'I like to be nine minutes early. I’m down to four.',yay:['We’re making time!','This is going in the good column.','Yes! Green light!'],ouch:['That’s going in the report.','Was that on the schedule?'],dull:'I could walk faster. I’ve timed it.',late:'I’m on time. I’ve never been on time. I feel sick.',
  bye:['Seven minutes early! I can finally relax.','Close enough. I rounded up.','I’m marking you yellow.']},
 {id:'fitz',name:'Fitz',taste:'wild',hop:'I’m scouting a chase scene. Show me a chase.',yay:['And... PRINT!','YES! Did we get that?','That’s the trailer!'],ouch:['Keep rolling! Keep rolling!','The van’s doing its own stunts!'],dull:'Is this the chase? Is it starting?',late:'We’re losing the light!',
  bye:['You’re hired. You’re also banned from the lot.','Good energy. Needs a ramp.','We’ll fix it in the edit.']},
 {id:'walt',name:'Walt',taste:'calm',hop:'That’s a full cup of coffee. No lid. Watch.',yay:['Not a ripple.','Look at that. Steady.','You drive like I pour.'],ouch:['That was my good shirt.','HOT! Hot. It’s fine. HOT!','Well. Now it’s half a cup.'],dull:'Nice and slow. I like it.',late:'It’s getting cold.',
  bye:['Still full! I’d shake your hand, but I’d spill it.','Half a cup. I’m an optimist.','I’m wearing it. All of it.']},
 {id:'gigi',name:'Chef Gigi',taste:'fast',hop:'I’m live in six minutes! Say hi to the chat!',yay:['The chat loves you!','Four thousand people just said “go.”','We’re going to make it!'],ouch:['The chat felt that one.','Someone just clipped that.'],dull:'The chat’s leaving. They’re LEAVING.',late:'We’re live. This is the show now. Hi, chat.',
  bye:['On time! The chat wants you every week.','We missed the intro. Nobody likes the intro.','That was the whole show. Eleven people stayed.']},
 {id:'zed',name:'Zed',taste:'wild',hop:'My scooter’s charging. Got anything scarier?',yay:['NO WAY!','Okay! OKAY! Okay!','My helmet screamed!'],ouch:['Sick. Is that covered?','I felt that in my teeth.'],dull:'My scooter does this. In the driveway.',late:'I’m so late I’m early for tomorrow.',
  bye:['I’m selling my scooter.','Solid. Medium scary.','My grandma drives like this. She’s parked.']},
 {id:'harriet',name:'Harriet',taste:'calm',hop:'My cat’s in this box. He’s never met a pothole.',yay:['He’s purring. He never purrs.','He’s asleep. Nobody move.','You have a gift.'],ouch:['He’s swearing. In cat.','Mister Buttons did NOT like that.','He’ll remember your face.'],dull:'This is just his speed.',late:'The vet closes soon. He knows. He’s smiling.',
  bye:['Mister Buttons would like to keep you.','He’s only a little bit mad.','He’s in your glove box now. Good luck.']},
 {id:'lupe',name:'Doña Lupe',taste:'fast',hop:'Sixty tamales. Hot. Keep them that way.',yay:['Still steaming!','Ay, like a rocket!','You smell that? That’s winning.'],ouch:['Fifty-nine tamales.','Careful! That one was yours!'],dull:'They’re getting cold, corazón.',late:'Now they’re room temperature. ROOM temperature.',
  bye:['Still hot! Take one. Take six.','Warm is fine. Warm is fine.','I’m going to say they’re a salad.']},
 {id:'otis',name:'Otis',taste:'calm',hop:'Forty records in this box. All vinyl. Be cool.',yay:['Smooth as side two.','That’s what I’m talking about.','Mmm. No scratches.'],ouch:['That was the jazz.','You’re skipping, man.','I heard a crack. In B flat.'],dull:'Slow jam. I dig it.',late:'The band’s on already. I’m the band.',
  bye:['Not a scratch. You’ve got rhythm.','A few pops. Adds character.','I’ve got eighty records now. Halves.']},
];
export const tastes:Record<Taste,string>={calm:'Easy does it',wild:'Go wild',fast:'In a hurry'};
export type Offer=Point&{yaw:number;who:Rider;to:string;key:number};
export type Lift={who:Rider;from:Offer;to:Point&{id:string;name:string};left:number;par:number;far:number;/** Zero to five stars. */mood:number};
/** Everything they can feel from the passenger seat. */
export type Feel={x:number;z:number;driving:boolean;pace:number;slip:number;hit:number;landed:number;/** The van is driving itself. */led?:boolean};
export type Paid={who:Rider;stars:number;pay:number;line:string;/** Happy riders in a row. Word gets around, and so does the tip. */streak:number;x:number;z:number;key:number};

let made:Offer[]|null=null;
/** Every bit of curb with room to stand, a street in front and no corner in the way. */
export function curbs(){
 if(made)return made;made=[];let key=0;
 for(const r of roads)for(let i=1;i<r.points.length;i++){
  const [ax,az]=r.points[i-1],[bx,bz]=r.points[i],l=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/l,uz=(bz-az)/l;
  for(let d=9;d<l-9;d+=13)for(const s of [1,-1]){
   const h=r.width/2+.85,x=ax+ux*d+uz*s*h,z=az+uz*d-ux*s*h;
   if(!clear(x,z,.5)||!roomy(x,z,.62)||!clear(x-uz*s*2.6,z+ux*s*2.6,1.2)||places.some(p=>distance(p,{x,z})<13)||roads.some(q=>q!==r&&distanceTo(x,z,q.points)<q.width/2+1.6))continue;
   made.push({x,z,yaw:Math.atan2(-uz*s,ux*s),who:riders[0],to:'',key:key++});
  }
 }
 return made;
}
const drops=new Map<string,Lift['to']>();
/** Where the van pulls up for each landmark. */
export function drop(id:string){
 let d=drops.get(id);if(!d){const p=places.find(q=>q.id===id)!,{x,z}=curbPickup({x:p.x-1.65,z:p.z+5.92}).van;drops.set(id,d={x,z,id,name:p.name});}return d;
}
export const near=6.6,stopped=2.8;
export class Lifts{
 /** Off until there is a van worth waving at. */
 on=false;
 offers:Offer[]=[];ride:Lift|null=null;paid:Paid|null=null;
 /** The next thing somebody says over the roof of the van. */
 said='';
 streak=0;private look=0;private hush=0;private slow=0;private good=0;private keys=0;private last='';private told=false;
 constructor(private roll:()=>number=Math.random){}
 private pick<T>(list:readonly T[]){return list[Math.floor(this.roll()*list.length)%list.length];}
 private say(line:string,wait=3.4){this.said=line;this.hush=wait;}
 /** Somebody new, `min` to `max` away from `p`, who isn't already busy. */
 private wave(p:Point,min:number,max:number,busy:readonly string[]){
  const spots=curbs().filter(c=>{const d=distance(c,p);return d>min&&d<max&&!this.offers.some(o=>distance(o,c)<34);}),free=riders.filter(r=>r.id!==this.last&&!busy.includes(r.id)&&!this.offers.some(o=>o.who===r)&&this.ride?.who!==r);
  if(!spots.length||!free.length)return null;const c=this.pick(spots),who=this.pick(free),far=places.filter(q=>{const d=distance(drop(q.id),c);return d>58&&d<175;});if(!far.length)return null;
  return {...c,who,to:this.pick(far).id,key:++this.keys};
 }
 /** Somebody is always just down the road. */
 private crowd(p:Point,busy:readonly string[]){
  this.offers=this.offers.filter(o=>!busy.includes(o.who.id));
  if(this.offers.length<3){const o=this.wave(p,this.offers.length?46:26,this.offers.length?150:78,busy);if(o)this.offers.push(o);return;}
  if(this.offers.some(o=>distance(o,p)<96))return;
  const i=this.offers.reduce((m,o,k)=>distance(o,p)>distance(this.offers[m],p)?k:m,0),o=this.wave(p,44,92,busy);if(o)this.offers[i]=o;
 }
 /** They get out right here, and they are not happy about it. */
 bail(){if(!this.ride)return;this.last=this.ride.who.id;this.ride=null;this.said='';}
 step(dt:number,v:Feel,busy:readonly string[]=[]){
  this.hush=Math.max(0,this.hush-dt);if(!this.on)return;
  const r=this.ride;
  if(!r){
   this.look-=dt;if(this.look<=0){this.look=1.1;this.crowd(v,busy);}
   if(!v.driving||Math.abs(v.pace)>stopped)return;
   const i=this.offers.findIndex(o=>distance(o,v)<near);if(i<0)return;
   const [from]=this.offers.splice(i,1),to=drop(from.to),far=distance(from,to),par=Math.round((from.who.taste==='fast'?.92:from.who.taste==='calm'?1.3:1.12)*(far*1.32/9.4+9));
   this.ride={who:from.who,from,to,far,par,left:par,mood:3.4};this.slow=this.good=0;this.told=false;this.say(from.who.hop,4.4);return;
  }
  const {taste}=r.who,was=r.left,add=(k:number)=>{r.mood=clamp(r.mood+k,0,5);};r.left-=dt;
  if(was>0&&r.left<=0)this.say(r.who.late,4);
  if(r.left<0)add(-dt*.075);
  if(!v.driving)return;
  // Sitting back and letting the van do it is worth three stars, tops.
  if(v.led){r.mood=Math.min(r.mood,2.9);if(!this.told&&this.hush<1){this.told=true;this.say('Wait. Who’s driving?',4);}}
  if(v.hit>.14){add(taste==='wild'?.05:-(taste==='calm'?.35+1.3*v.hit:.1+.5*v.hit));if(this.hush<2.2)this.say(this.pick(r.who.ouch),2.6);this.good=0;}
  if(v.landed>.24){add(taste==='wild'?.55+.9*Math.min(1,v.landed):taste==='calm'?-.55:.1);if(taste==='calm'&&this.hush<2.2)this.say(this.pick(r.who.ouch),2.6);else if(taste==='wild')this.say(this.pick(r.who.yay),2.8);this.good=0;}
  if(v.slip>.55&&Math.abs(v.pace)>4){add(dt*(taste==='wild'?.75:taste==='calm'?-.55:0));if(taste==='wild'&&!this.hush)this.say(this.pick(r.who.yay),4.5);if(taste==='calm'&&!this.hush)this.say(this.pick(r.who.ouch),4.5);}
  const quick=Math.abs(v.pace)>(taste==='calm'?3.4:8.4);
  if(quick){this.good+=dt;this.slow=0;add(dt*(taste==='wild'?.035:.075));}else{this.slow+=dt;if(taste!=='calm'&&this.slow>3)add(-dt*.05);}
  if(this.good>(taste==='wild'?16:8.5)&&!this.hush){this.good=0;this.say(this.pick(r.who.yay),5);}
  if(this.slow>9&&!this.hush){this.slow=0;this.say(r.who.dull,5);}
  if(Math.abs(v.pace)<stopped&&distance(v,r.to)<8.2){
   const stars=clamp(Math.round(r.left>0?r.mood+(taste==='fast'?.9*r.left/r.par:.25):Math.min(r.left<-20?2:4,r.mood)),1,5),fare=8+Math.round(r.far*.14);this.streak=stars>3?this.streak+1:0;const pay=Math.round((fare+fare*[0,0,.2,.45,.85,1.4][stars])*(1+.1*Math.min(5,Math.max(0,this.streak-1))));
   this.paid={who:r.who,stars,pay,streak:this.streak,line:r.who.bye[stars>4?0:stars>2?1:2],x:v.x,z:v.z,key:r.from.key};this.last=r.who.id;this.ride=null;this.look=2.5;this.said='';
  }
 }
}
