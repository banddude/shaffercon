// Dead strings of lights. Sixteen bulbs in a row, one of them quit, so all of them did.
// The trick is the one every electrician uses on everything: cut the problem in half.
import {byId} from './cityMap';
import {town} from './infill';
import {distance,type Point} from './travel';

export const bulbs=16;
export type Strand={id:string;/** Which house. */lot:number;who:string;line:string};
export const strands:Strand[]=[
 {id:'corner',lot:120,who:'Bev',line:'Bev’s crying. Bev cries at truck commercials, but still.'},
 {id:'hilltop',lot:60,who:'the Nguyens',line:'Every kid on the block just ran outside.'},
 {id:'duke',lot:45,who:'Duke',line:'Duke says he was about to fix it. Since March.'},
 {id:'frog',lot:242,who:'Gladys',line:'She made you a sandwich. You have to eat it here.'},
 {id:'stadium',lot:206,who:'Steve',line:'Steve said “huh.” From Steve, that’s a parade.'},
 {id:'griffith',lot:249,who:'the Ortegas',line:'There’s already a party under it. There’s cake.'},
 {id:'echo',lot:259,who:'Priya',line:'She took a picture. It’s mostly her thumb.'},
 {id:'west',lot:37,who:'Mr. Fitz',line:'He plugged nine more strings into it. You saw nothing.'},
 {id:'south',lot:84,who:'Coach Ron',line:'He blew the whistle. That’s how he says thank you.'},
 {id:'river',lot:194,who:'nobody',line:'Nobody lives here. It’s still nice.'},
];
/** Where you stand to work on one, looking at the porch. */
export const spotFor=(s:Strand):Point&{face:number}=>{const l=town[s.lot],d=l.d/2+2.6;return {x:l.x+Math.sin(l.turn)*d,z:l.z+Math.cos(l.turn)*d,face:l.turn+Math.PI};};
export const nearStrand=(p:Point,done:readonly string[],r=2.6)=>strands.find(s=>!done.includes(s.id)&&distance(spotFor(s),p)<r)??null;
/** Once a year the whole neighborhood gets into it. */
export const festive=(now=new Date())=>now.getMonth()===11||now.getMonth()===0&&now.getDate()<7;

/** Three days a year somebody leaves a present by the garage. This gives the year, so each one is opened once. */
export const christmas=(now=new Date())=>now.getMonth()===11&&now.getDate()>=24&&now.getDate()<=26?now.getFullYear():0;
export const presentAt:Point={x:byId.shop.x-4.9,z:byId.shop.z+7.15};

export type Beep='hot'|'cold'|'dead';
/** One string, one bad bulb and a tester that beeps where there is power. */
export class Hunt{
 readonly dead:number;tries:{i:number;beep:Beep}[]=[];/** Bulbs known to have power, and the first one known not to. */lo=-1;hi=bulbs;fixed=false;
 constructor(readonly at:Strand,first:boolean,roll:()=>number=Math.random){
  // The first one is never at an end, where a lucky guess teaches you nothing.
  this.dead=first?4+Math.floor(roll()*8):Math.floor(roll()*bulbs);
 }
 get found(){return this.tries.some(t=>t.beep==='dead');}
 probe(i:number):Beep|null{
  if(this.found||i<0||i>=bulbs||this.tries.some(t=>t.i===i))return null;
  const beep:Beep=i===this.dead?'dead':i<this.dead?'hot':'cold';this.tries.push({i,beep});if(beep==='hot')this.lo=Math.max(this.lo,i);if(beep==='cold')this.hi=Math.min(this.hi,i);return beep;
 }
 /** Four tests is what cutting it in half every time gets you. */
 get pay(){const n=this.tries.length;return n<=4?30:n<=6?22:14;}
 get lesson(){const n=this.tries.length;return n<=2?'In '+n+'. That’s luck. Take it.':n<=4?'In '+n+'. You kept cutting it in half. That’s the whole trade.':n<=6?'In '+n+'. Not bad. Start in the middle, and it’s never more than five.':'In '+n+'. Next time start in the middle. Then the middle of what’s left.';}
 get say(){
  const t=this.tries[this.tries.length-1];if(!t)return 'One dead bulb turns off the whole string. Touch a bulb with the tester. It beeps if power got that far.';
  if(t.beep==='dead')return 'Power goes in and doesn’t come out. That’s the one.';
  const left=this.hi-this.lo-1;return (t.beep==='hot'?'Beep. Power gets here, so it’s farther down.':'Nothing. Power died before this one.')+(left>1?' '+left+' bulbs left.':' So it’s the one in between.');
 }
}
