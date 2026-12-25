import type {Sound} from '../night-shift/game';
import {StreetSkate,airtime,approach,drag,bookSize,grinds,moveCount,tricks,type RideCheckpoint} from './skate';
import {rampAt,rampBlocks,ramps,steep} from './ramps';
import type {Rig} from './skateCollision';
import {deedOf,deeds,type Deed} from './deeds';
import {peel,tape,tapePay,tapePrize} from './tape';
import {Lifts,type Paid} from './lifts';
import {banks,catches,Fishing,nearBank} from './fishing';
import {byId,places} from './cityMap';
import {christmas,presentAt,Hunt,nearStrand,spotFor,strands} from './strings';
import {reached,skateList} from './skateList';
import {clear,nearby,clamp,distance,path,visible,type Point,recoverPosition,vanRadius} from './travel';
import type {Folk} from './company/favors';
import {dropIn,rails,skateLines,skateSolids} from './rails';
import {City,decode,door,key,activities,gigs,isActivity,type Profile,type Activity,type Stash} from './cityGame';
import {courses,medal,Rally,type RaceSave} from './rally';
import {readRig,signAt,trimOf,type VanRig} from './vanshop';

type RaceRecord={best:number;stars:number;bolts:number};
type Jam={x:number;z:number;angle:number;left:number;points:number;landed:number[];practice:boolean;moves:number[];spots:string[];mode:number;mark:number;ride:RideCheckpoint|null;switched:boolean;cam:boolean;best:number;started:boolean};
type Log={
  activities:Partial<Record<Activity,Stash>>;activeGig:Activity|null;gigWins:Record<Activity,number>;
  lab:null|{seed:number;text?:string};onLab:boolean;lessons:number;
  jam:Jam|null;high:number;spots:string[];trickBook:number[];switched:boolean;
  fixes:number;call:null|{seed:number;text?:string};onCall:boolean;
  goals:string[];/** What came out of the water. */fish:string[];/** Strings of lights that work again. */strings:string[];/** The last year you opened Jo’s present. */gift:number;/** People driven around town, and every star they ever gave. */lifts:{n:number;stars:number};coach:number;/** Which set of lessons that count belongs to. */school:number;tape:number[];/** Ramps jumped in the van. */air:string[];/** The LA list: finished, and how far along the rest are. */list:string[];tally:Record<string,number>;/** What the company van looks and sounds like. */rig:VanRig;
  records:RaceRecord[];scores:Record<string,number>;rally:RaceSave|null;
};
const knownSpots=new Set(skateLines().map(r=>r.id));
const spots=(v:unknown):string[]=>Array.isArray(v)?[...new Set<string>(v.filter(id=>knownSpots.has(id)))]:[];
const jobIds=['tacos','hollywood','griffith','river'];
const amount=(n:unknown,max=99999)=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(n,max)):0;
function read(raw?:string|null):Log{
 let value:Log|null=null;
 try{value=raw?JSON.parse(raw)?.dispatch:null;}catch{}
 const call=Number.isSafeInteger(value?.call?.seed)&&value?.call?{seed:value.call!.seed as number,text:typeof value.call!.text==='string'&&value.call!.text.length<20000?value.call!.text as string:undefined}:null;
 const lab=Number.isSafeInteger(value?.lab?.seed)&&value?.lab?{seed:value.lab.seed,text:typeof value.lab.text==='string'&&value.lab.text.length<20000?value.lab.text:undefined}:null;
 const pending:Log['activities']={},gigWins={} as Log['gigWins'];
 for(const id of activities){
   const saved=value?.activities?.[id];
   if(saved&&Number.isSafeInteger(saved.seed)){
     pending[id]={activity:id,seed:saved.seed};
     if(typeof saved.text==='string'&&saved.text.length<20000)pending[id].text=saved.text;
   }
   gigWins[id]=Math.floor(amount(value?.gigWins?.[id]));
 }
 const activeGig=isActivity(value?.activeGig)&&pending[value.activeGig]?value.activeGig:null;
 const records=courses.map((c,i)=>{
  const v=value?.records?.[i];
  return {best:amount(v?.best,3600),stars:Math.floor(amount(v?.stars,3)),bolts:Math.floor(amount(v?.bolts,c.marks.length))};
 });
 const scores=Object.fromEntries(jobIds.map(id=>[id,Math.floor(amount(value?.scores?.[id],100))]));
 const race=value?.rally;
 const s=value?.jam;
 const jam=s&&Number.isFinite(s.x)&&Number.isFinite(s.z)&&Number.isFinite(s.left)&&s.left>0?
   {x:s.x,z:s.z,left:amount(s.left,60),angle:Number.isFinite(s.angle)?s.angle:0,points:amount(s.points,1e7),
    ride:s.ride||null,practice:s.practice===true,moves:Array.from({length:moveCount},(_,i)=>i).filter(i=>Array.isArray(s.moves)&&s.moves.includes(i)),spots:spots(s.spots),
    mode:Math.floor(amount(s.mode,grinds.length-1)),mark:Math.floor(amount(s.mark,rails.length-1)),switched:s.switched===true,cam:s.cam===true,best:Math.floor(amount(s.best,1e7)),started:s.started!==false,
    landed:tricks.map((_,i)=>i).filter(i=>Array.isArray(s.landed)&&s.landed.includes(i))}:null;
 // Older saves know the move, but not which stance earned it. Keep the
 // session score and move list, and only award exact variants when landed.
 const book=value?.trickBook;
 const trickBook=Array.isArray(book)?Array.from({length:bookSize},(_,i)=>i).filter(i=>book.includes(i)):[];
 const goals=Array.isArray(value?.goals)?skateList.map(g=>g.id).filter(id=>value!.goals.includes(id)):[];
 const stuck=Array.isArray(value?.tape)?tape.map((_,i)=>i).filter(i=>value!.tape.includes(i)):[];
 const air=Array.isArray(value?.air)?ramps.map(r=>r.id).filter(id=>value!.air.includes(id)):[];
 const list=Array.isArray(value?.list)?deeds.map(d=>d.id).filter(id=>value!.list.includes(id)):[],tally=Object.fromEntries(deeds.filter(d=>amount(value?.tally?.[d.id])>0).map(d=>[d.id,amount(value!.tally[d.id])]));
 return {gift:Math.floor(amount(value?.gift,9999)),strings:Array.isArray(value?.strings)?strands.map(s=>s.id).filter(id=>value!.strings.includes(id)):[],fish:Array.isArray(value?.fish)?catches.map(c=>c.id).filter(id=>value!.fish.includes(id)):[],rig:readRig(value?.rig),lifts:(n=>({n,stars:Math.min(n*5,Math.max(n,Math.floor(amount(value?.lifts?.stars))))}))(Math.floor(amount(value?.lifts?.n,99999))),tape:stuck,air,list,tally,goals,coach:value?.school===2?Math.floor(amount(value?.coach,99)):0,school:2,trickBook,switched:value?.switched===true,activities:pending,activeGig,gigWins,spots:spots(value?.spots),lab,onLab:!!lab&&value?.onLab===true,lessons:Math.floor(amount(value?.lessons)),jam,high:amount(value?.high,1e7),fixes:Math.floor(amount(value?.fixes)),records,scores,call,onCall:!!call&&value?.onCall===true,
  rally:!!race&&Number.isInteger(race.id)&&courses[race.id]?new Rally(race.id,race).data:null};
}
/** What to say when you get there, if the list hasn’t said it already. */
const here:Record<string,string>={strings:'This is the one. Tap Fix the lights.',fish:'This is the spot. Tap Magnet fish.',fishall:'This is the spot. Throw it far.',stops:'Here it is.',help:'Tap Help. They’ll be so happy.',swan:'There’s June. Go say hi.',dog:'There’s Kai. Ask about the dog.',photo:'Good spot. Pause, then Camera.'};
export class Adventure extends City{
 override feedback:(event:Sound)=>void=()=>{};
 log=read();
 /** The contracting career rides along in the same save, so files, codes and
  * second tabs carry it too. company/logic.ts owns the shape. */
 company:unknown=null;
 race:Rally|null=null;
 skate=new StreetSkate(this.log.trickBook,this.log.switched);
 jam:Jam|null=null;
 private home:Profile|null=null;
 private last:string|null=null;
 private checkpoint='';
 private stored=false;
 stale=false;
 prizeCash=0;
 newBest=false;
 private fetch(){
  try{return localStorage.getItem(key);}catch{return null;}
 }
 override load(){
   const local=this.fetch();
   let raw=local;
   try{
    const pending=sessionStorage.getItem(key);
    if(pending&&decode(pending)){
      let stamp:string|null=null;
      try{stamp=JSON.parse(pending)?.prior??null;}catch{}
      if(!local||stamp===local)raw=pending;
      else sessionStorage.removeItem(key);
    }
   }catch{}
   const profile=decode(raw);
   this.last=local;this.stale=false;this.stored=true;
   this.race=null;this.jam=null;this.home=null;this.log=read(raw);
   this.company=null;try{this.company=raw?JSON.parse(raw)?.company??null:null;}catch{}
   this.skate=new StreetSkate(this.log.trickBook,this.log.switched);this.lastSkate=0;
   this.saving=raw===local;
   this.checkpoint=profile&&raw===local?JSON.stringify({...profile,elapsed:0,dispatch:this.log}):'';
   if(!profile)return false;
   this.data=profile;this.stop();this.win='';this.hold=0;this.changed=false;
   if(this.data.current||this.boating){this.log.rally=null;this.log.jam=null;this.log.onCall=false;this.log.onLab=false;}
   if(this.log.rally)this.log.onCall=false;
   if(this.data.current||this.boating||this.log.rally||this.log.jam||this.log.onCall||this.log.onLab)this.log.activeGig=null;
   return true;
 }
 // A background tab should never replace another tab's newer checkpoint
 // during pagehide. Compare against the last shared snapshot on every write.
 override save(){
   const shared=this.fetch();
   if(this.stored&&shared!==this.last&&shared!==null){this.stale=true;return;}
   if(this.stale)return;
   if(this.jam){
    this.jam.ride=this.skate.checkpoint();this.jam.mode=this.skate.mode;this.jam.switched=this.skate.switched;
    this.jam.points=this.skate.score;this.jam.best=this.skate.best;
   }else if(!this.home)this.log.switched=this.skate.switched;
   this.log.jam=this.jam&&this.jam.left>0?this.jam:null;
   this.log.rally=this.race&&!this.race.finished?this.race.data:null;
   const payload={...this.home||this.data,dispatch:this.log,...(this.company?{company:this.company}:{})};
   // The clock alone must not claim the save from a second open window.
   const state=JSON.stringify({...payload,elapsed:0});
   if(shared&&this.saving&&state===this.checkpoint){this.changed=false;return;}
   const snapshot=JSON.stringify(payload);
   try{
    if(shared!==snapshot)localStorage.setItem(key,snapshot);
    this.checkpoint=state;this.last=snapshot;this.stored=true;this.saving=true;
    try{sessionStorage.removeItem(key);}catch{}
   }catch{
    this.saving=false;
    try{sessionStorage.setItem(key,JSON.stringify({...payload,prior:shared}));}catch{}
   }
   this.changed=false;
 }
 newer(){
  const shared=this.fetch();
  if(shared&&shared!==this.last&&decode(shared))this.stale=true;
  return this.stale;
 }
 lastGig:Activity|null=null;
 gigPay(id:Activity){return this.log.gigWins[id]?gigs[id].repeat:gigs[id].cash;}
 beginGig(id:Activity){
   const stash=this.log.activities[id]??={activity:id,seed:Math.floor(Math.random()*1e6)};
   this.lastGig=null;this.prizeCash=0;this.log.activeGig=id;
   this.save();this.feedback('start');
   return stash;
 }
 updateGig(stash:Stash,text:string,solved:boolean){
   const id=this.log.activeGig;
   // Only the session that owns the active slot may post a move or payout.
   if(!id||this.log.activities[id]!==stash)return;
   if(solved){
     this.prizeCash=this.gigPay(id);this.data.money+=this.prizeCash;
     if(id==='tacos')this.data.lunchBoost=90;
     this.log.gigWins[id]++;this.lastGig=id;
     delete this.log.activities[id];this.log.activeGig=null;
     this.feedback('clear');
   }else stash.text=text;
   this.save();
 }
 beginLab(){
   this.lastGig=null;
   this.log.lab??={seed:Math.floor(Math.random()*1e6)};
   this.log.onLab=true;this.save();this.feedback('start');return this.log.lab;
 }
 study(text:string,solved:boolean){
   if(!this.log.lab||!this.log.onLab)return;
   if(solved){
    this.log.lessons++;this.prizeCash=this.log.lessons===1?120:45;
    this.data.money+=this.prizeCash;this.log.lab=null;this.log.onLab=false;this.feedback('clear');
   }else this.log.lab.text=text;
   this.save();
 }
 beginCall(){
   this.lastGig=null;
   this.log.call??={seed:Math.floor(Math.random()*1e6)};
   this.log.onCall=true;this.save();this.feedback('start');
   return this.log.call;
 }
 fix(text:string,solved:boolean){
   if(!this.log.call||!this.log.onCall)return;
   if(solved){
    this.log.fixes++;this.prizeCash=this.log.fixes===1?95:35;
    this.data.money+=this.prizeCash;this.log.call=null;this.log.onCall=false;this.feedback('clear');
   }else this.log.call.text=text;
   this.save();
 }
 session(resume?:Jam,practice=false){
   this.home??=this.data;this.stop();this.skate=new StreetSkate(this.log.trickBook,this.log.switched);
   this.jam=resume||{...dropIn,left:60,points:0,landed:[],practice,spots:[],moves:[],mode:0,mark:0,ride:null,switched:false,cam:false,best:0,started:false};
   this.jam.cam=false;const j=this.jam,st=this.skate;
   st.score=j.points;st.landed=j.landed;st.railMoves=j.moves;st.mode=j.mode;
   st.spots=j.spots;st.switched=j.switched;st.best=j.best;this.prizeCash=0;
   const {x,z,angle}=j;
   this.data={...this.home,position:nearby({x,z}),angle,ride:'skate',started:[],track:'',found:false,current:'',owned:['deck'],visited:[...this.home.visited]};
   st.restoreRide(j.ride,this.player,angle);
   if(st.lock)this.speed=st.lock.pace;
   this.win='';this.hold=0;this.save();
 }
 get viewAngle(){
   if(!this.jam?.cam)return this.look;
   const {a,b}=rails[this.jam.mark];
   return Math.PI-Math.atan2(b.x-a.x,b.z-a.z);
 }
 private get runUp(){
   if(!this.jam||this.speed>.2||this.jump)return null;
   const r=approach(this.player,this.data.angle);
   return r&&r.rail===rails[this.jam.mark]&&r.dir===1&&Math.abs(r.along+9)<.3&&r.gap<.83?r:null;
 }
 get atMark(){return !!this.runUp;}
 get railEntry(){
   const r=this.runUp;
   if(!r||r.gap<.04)return '';
   return r.offset*(this.skate.switched?-1:1)>0?'FS':'BS';
 }
 /** Back to the start of a run at a rail. `rolling` gives you the first push for free. */
 resetLine(mark=this.jam?.mark??0,rolling=false){
   const j=this.jam,r=rails[mark];
   if(!j||!r||j.left<=0)return;
   const {a,b}=r,d=distance(a,b);
   // Line up on the selected side without also turning the next pop.
   // The wall beside the Frogtown run-up leaves just .35 m on one side.
   const sign=this.skate.armed*(this.skate.switched?-1:1);
   const offset=sign*(r.id==='frogtown'&&sign>0?.28:.65);
   this.stop();j.mark=mark;
   const angle=Math.atan2(b.x-a.x,b.z-a.z);
   const p=nearby({x:a.x+((b.z-a.z)*offset-(b.x-a.x)*9)/d,z:a.z-((b.x-a.x)*offset+(b.z-a.z)*9)/d});
   this.data.position=p;this.data.angle=angle;
   Object.assign(j,p,{angle});if(rolling)this.speed=4.8;this.save();
 }
 /** The push button is down. */pushing=false;
 /** One push. Tap again and he pushes again. */
 pushBoard(){
   if(this.data.ride!=='skate'||this.skate.bailed)return;
   this.route=[];if(this.skate.kick())this.feedback('light');
 }
 changeStance(){
   if(this.data.ride==='skate'&&this.skate.changeStance()){
     this.feedback('light');this.save();
   }
 }
 override stop(){super.stop();this.skate?.clear();}
 /** How far the ground under the board has been raised by a ramp. */
 lift=0;slope=0;private onRamp:ReturnType<typeof rampAt>=null;
 /** power is 0 for a tap and up to 1 for a loaded pop. In the air it is one more flick. */
 override jumpNow(trick=0,power=0){
   if(this.data.ride!=='skate'){super.jumpNow();return;}
   const st=this.skate;
   if(st.airborne){
     // A pop right as the ramp lets go goes on top of what the ramp gave you.
     const rest=st.lift(power,this.jump);if(rest){this.jump=rest;this.feedback('dash');}
     if((trick||!rest)&&st.late(trick,this.jump))this.feedback('light');
     // Too low for one more. He remembers, and pops the moment the wheels are down.
     else if(!rest&&this.jump<.24)this.next={trick,power,at:this.time+this.jump+.14};
     return;
   }
   const slope=this.lift>.02?Math.max(0,this.slope):0,up=this.speed*Math.sin(slope);
   if(st.pick(trick,this.player,0,power,this.lift,up,slope)){
    this.route=[];this.jump=st.span;this.speed*=Math.cos(slope);this.lift=this.slope=0;this.feedback('dash');
   }
 }
 private next:{trick:number;power:number;at:number}|null=null;
 // ---------------------------------------------------------------- rolling
 /** How far over you are leaning. Right is positive. */
 private carve=0;private halted=false;/** How long you have been standing there with the stick still pulled back. */private rested=0;
 /** On the flat map there is no behind you, so the stick points where to go. */
 compass=false;
 /** A direction picked from a standstill, and the view it was picked in. It holds until the stick asks for something else. */
 private pointed:{a:number;look:number}|null=null;
 /** What the stick means on a board. Standing still it points where to go. Rolling, it is your weight: to the side leans, forward pushes, back brakes. */
 heading(x:number,z:number):Point{
   if(this.compass)return {x,z};
   const n=Math.hypot(x,z),a=Math.atan2(x,-z),st=this.skate,turn=(q:number)=>Math.abs(Math.atan2(Math.sin(q),Math.cos(q)));
   if(n<.25){this.pointed=null;this.halted=false;}
   else if(this.pointed){
     // Somewhere else, or forward with the view already behind you: from here on it steers.
     if(turn(a-this.pointed.a)>.6||turn(a)<.7&&this.speed>1.6&&turn(Math.PI-this.data.angle-this.look)<.35)this.pointed=null;
   }
   if(!this.pointed&&n>=.35&&this.speed<1.1&&!this.halted&&!this.jump&&!st.balancing&&!st.bailed)this.pointed={a,look:this.look};
   const t=this.pointed?this.pointed.look:Math.PI-this.data.angle;return {x:x*Math.cos(t)-z*Math.sin(t),z:x*Math.sin(t)+z*Math.cos(t)};
 }
 /** Four wheels, a leg and gravity. Nothing here keeps you moving but what you put in, and very little takes it away. */
 protected override glide(dt:number,x:number,z:number){
   const st=this.skate,a=this.data,p=this.player,air=this.jump>0;let v=this.speed,h=a.angle,slope=0;
   const side=z*Math.sin(h)-x*Math.cos(h),fwd=x*Math.sin(h)+z*Math.cos(h),held=Math.hypot(x,z);
   const point=this.compass||!!this.pointed;if(held<.2)this.halted=false;
   // Pull back to stop. Keep pulling, and he gets it: turn around.
   this.rested=this.halted&&v<.05&&held>.5?this.rested+dt:0;if(this.rested>.45)this.halted=false;
   if(st.bailed){v*=Math.exp(-dt*4.5);if(v<.12)v=0;st.skid=st.foot=0;}
   else if(!air){
     const r=rampAt(p);slope=r?r.slope*Math.cos(h-r.ramp.angle):0;
     const still=v<1.2&&Math.abs(slope)<.05&&!st.manual,free=!st.manual&&!st.charging;let want=0,go=false,spun=0;
     // Pull back to stop: a shoe on the ground when you are slow, all four wheels sideways when you are not.
     const brake=fwd<-.5&&(v>.9||this.halted&&v>0)&&!point&&!st.manual&&!st.charging,slide=brake&&(v>4.6||st.skid>.2&&v>1.8);
     if(slide){if(st.skid<.05)st.skidSide=side>0?-1:1;st.skid=Math.min(1,st.skid+dt*8);v-=9.2*st.skid*dt;}else st.skid=Math.max(0,st.skid-dt*6);
     st.foot+=((brake&&!slide?1:0)-st.foot)*(1-Math.exp(-dt*12));if(brake){this.halted=true;if(!slide)v-=5.4*dt;v=Math.max(0,v);}
     if((point||still)&&held>.35&&!brake){
       // From a standstill the stick says where to go. Still holding the brake is not going anywhere.
       if(!(this.halted&&fwd<-.3)){
         // Pointed at a wall on a slant, he goes along it instead of staring at it.
         let ux=x/held,uz=z/held;const free2=(q:number,w:number)=>clear(p.x+q*.5,p.z+w*.5,.40,false);
         if(!free2(ux,uz)){const i=Math.abs(ux)>.3&&free2(Math.sign(ux),0)?Math.abs(ux):0,j=Math.abs(uz)>.3&&free2(0,Math.sign(uz))?Math.abs(uz):0;if(i||j){ux=i>=j?Math.sign(ux):0;uz=i>=j?0:Math.sign(uz);}}
         const aim=Math.atan2(uz*Math.sin(h)-ux*Math.cos(h),ux*Math.sin(h)+uz*Math.cos(h)),quick=Math.min(5.6,3.4+9/Math.max(1,v*v))*dt;
         h-=clamp(aim,-quick,quick);spun=v<1.6?clamp(Math.abs(aim)*2.2,0,1):0;want=clamp(aim*1.5,-1,1)*.55;go=free&&held>.5&&Math.abs(aim)<.75;}
     }else{
       // Rolling, it is your weight. The faster you go the wider you turn, because you can only lean so far.
       want=held>.1&&!brake?clamp(side*1.12,-1,1):0;go=free&&fwd>.62&&Math.abs(side)<.8;
       const rate=Math.min(2.8,13/Math.max(1,v),v/1.1)*(st.manual?.6:1);
       h-=(this.carve+(brake?clamp(side,-1,1)*.5:0))*rate*dt;v-=Math.abs(this.carve)*rate*v*.028*dt;
     }
     st.turning+=(spun-st.turning)*(1-Math.exp(-dt*(spun>st.turning?20:12)));
     this.carve+=(want-this.carve)*(1-Math.exp(-dt*(Math.abs(want)>Math.abs(this.carve)?8:12)));
     // Holding the stick forward keeps him pushing up to a good cruise. After that he just rolls.
     // Nobody pushes against a wall.
     if((go&&v<7.4||this.pushing&&v<8.8)&&(v>1.5||clear(p.x+Math.sin(h)*.55,p.z+Math.cos(h)*.55,.38,false)))st.kick();
     v+=st.thrust(dt,v)-Math.min(v,drag(v)*dt)-9.81*Math.sin(slope)*dt;
     // Not enough speed for the ramp: back down you go, facing the same way.
     if(v<0){if(slope>.03){h+=Math.PI;v=-v;st.fakie();this.carve=-this.carve;}else v=0;}
   }
   if(air)this.carve*=Math.exp(-dt*5);
   v=Math.min(v,13.5);a.angle=Math.atan2(Math.sin(h),Math.cos(h));this.steer=-this.carve;
   const go=v*Math.cos(slope)*dt,fx=p.x,fz=p.z,sx=Math.sin(h),sz=Math.cos(h),high=air?st.heightAt(this.jump):0;
   const open=(u:number,w:number)=>clear(u,w,.40,false)&&(high>1.1||!rampBlocks(u,w,p));
   for(let left=go;left>1e-5;){const step=Math.min(.2,left);left-=step;if(open(p.x+sx*step,p.z))p.x+=sx*step;if(open(p.x,p.z+sz*step))p.z+=sz*step;}
   if(go>1e-5){
     const gx=p.x-fx,gz=p.z-fz,got=Math.hypot(gx,gz),share=Math.min(1,got/go);
     if(share<.985){
       // Along a wall you lose what was going into it and keep the rest.
       this.wallImpact=v*Math.sqrt(Math.max(0,1-share*share));if(share<.12&&v>1.9&&v<5.4)st.bump(v);v*=share<.12?0:share;
       if(!air&&!point&&share>.12&&v>.8){const d=Math.atan2(gx,gz)-a.angle;a.angle+=clamp(Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*14)),-4.5*dt,4.5*dt);}
     }
   }
   this.speed=v;
 }
 /** People on the sidewalk who need a hand today. */
 folk:Folk[]=[];
 /** Traffic close enough to run into, or to jump over. The scene keeps this fresh. */
 rigs:Rig[]=[];
 protected override get about(){return [...super.about,...(this.driving||this.boating?[]:this.folk.flatMap(f=>[{x:f.x,z:f.z,r:.30},{x:f.cart.x,z:f.cart.z,r:.98}]))];}
 /** Nobody walks through a coffee cart. */
 private yieldTo(){
   if(this.driving||this.boating||this.race||this.jam||this.camera)return;const p=this.data.position;
   for(const f of this.folk)for(const [q,r] of [[f,.6],[f.cart,1.02]] as const){
    const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);if(d>=r)continue;
    const x=q.x+(d>.01?dx/d:Math.sin(f.yaw))*r,z=q.z+(d>.01?dz/d:Math.cos(f.yaw))*r;if(clear(x,z,.4)){p.x=x;p.z=z;}
   }
 }
 /** Taking a work van off a skate ramp pays once per ramp. Nobody knows who is paying. */
 protected override leaped(id:string,seconds:number){
   this.deed('ramp');const r=ramps.find(q=>q.id===id)!,air=seconds.toFixed(1)+' seconds of air';
   if(this.log.air.includes(id)){this.note(seconds>.9?air+'. The copper is fine.':air);return;}
   this.log.air.push(id);const n=this.log.air.length,all=n===ramps.length,pay=all?250:40;this.data.money+=pay;if(this.home)this.home.money=this.data.money;this.save();this.feedback('perfect');
   this.note(all?'All '+n+' ramps, in a van. +$'+pay+'. The insurance company is crying.':r.name+', in a van! '+n+' of '+ramps.length+' · +$'+pay);this.hold=4.2;
 }
 /** Finished since the screen last looked. */
 earned:Deed[]=[];/** Neighbors helped so far. The company keeps that count. */helped=0;
 override deed(id:string,by=1,most=false){
   const t=this.log.tally;if(!deedOf(id)||this.race||this.jam||this.log.list.includes(id))return;
   t[id]=most?Math.max(t[id]??0,by):(t[id]??0)+by;this.settle(id);
 }
 /** Paint it, put something on the roof or change the horn. Buys it first if it has to. Says no with false. */
 fit(id:string){
  const t=trimOf(id),r=this.log.rig;if(!t||t.prize==='list'&&this.log.list.length<deeds.length||t.prize==='lifts'&&this.log.lifts.n<signAt)return false;
  if(t.cost&&!r.own.includes(id)){if(this.data.money<t.cost)return false;this.data.money-=t.cost;if(this.home)this.home.money=this.data.money;r.own.push(id);}
  r[t.slot]=id;if(t.slot==='paint'&&id!=='white')this.deed('paint');this.save();return true;
 }
 /** How far along something on the list is. Half of it is written down somewhere else already. */
 far(id:string){const a=this.data,l=this.log;return id==='stops'?a.visited.length:id==='tape'?l.tape.length:id==='rails'?l.spots.length:id==='ramps'?l.air.length:id==='help'?this.helped:id==='strings'?l.strings.length:id==='swan'?+a.completed.includes('echo'):id==='dog'?+a.found:l.tally[id]??0;}
 private settle(id:string){
   const d=deedOf(id);if(!d||this.log.list.includes(id)||this.far(id)<d.need)return;
   this.log.list.push(id);delete this.log.tally[id];this.data.money+=d.pay;if(this.home)this.home.money=this.data.money;this.earned.push(d);this.save();
 }
 private countAt=0;
 private recount(){if(this.time<this.countAt||this.race||this.jam)return;this.countAt=this.time+.7;for(const id of ['strings','stops','tape','rails','ramps','help','swan','dog'])this.settle(id);}
 /** A magnet, a rope and a lot of water. */
 fishing:Fishing|null=null;/** A thumb is on the rope. */tugging=false;
 get bank(){return this.data.ride!=='foot'||this.boating||this.race||this.jam?null:nearBank(this.player);}
 startFishing(){const b=this.bank;if(!b)return false;this.stop();this.data.position={x:b.x,z:b.z};this.data.angle=b.face;this.stop();this.fishing=new Fishing(b,()=>this.log.fish);return true;}
 /** Into the bucket it goes. Selling scrap to Larry is legal. */
 land(){const c=this.fishing?.catch;if(!c)return;if(!this.log.fish.includes(c.id))this.log.fish.push(c.id);this.data.money+=c.pay;if(this.home)this.home.money=this.data.money;this.deed('fish');if(this.log.fish.length===catches.length)this.deed('fishall');this.save();}
 /** Yes, you can pet the dog. */
 /** Is there a present out there with your name on it, and are you standing next to it? */
 get present(){const y=christmas();return y>0&&this.log.gift!==y;}
 get gift(){return this.present&&this.data.ride==='foot'&&!this.race&&!this.jam&&!this.boating&&distance(this.player,presentAt)<2.1;}
 unwrap(){if(!this.gift)return false;this.stop();this.log.gift=christmas();this.data.money+=250;if(this.home)this.home.money=this.data.money;this.note('From Jo: $250 and a note. “Buy yourself some socks.”');this.hold=6;this.save();this.feedback('clear');return true;}
 petting=0;/** How long you have been standing around. */idle=0;
 get petable(){return this.following&&this.data.ride==='foot'&&!this.race&&!this.jam&&!this.jump&&!this.route.length;}
 pet(){if(!this.petable||this.petting)return false;this.stop();this.petting=2.6;this.deed('pet');return true;}
 /** One string of lights, one dead bulb. */
 wiring:Hunt|null=null;
 get strand(){return this.data.ride!=='foot'||this.boating||this.race||this.jam?null:nearStrand(this.player,this.log.strings);}
 startHunt(){const s=this.strand;if(!s)return false;const p=spotFor(s);this.stop();this.data.position={x:p.x,z:p.z};this.data.angle=Math.atan2(Math.sin(p.face),Math.cos(p.face));this.stop();this.wiring=new Hunt(s,!this.log.strings.length);return true;}
 /** New bulb in, everything on. */
 lightUp(){const h=this.wiring;if(!h||h.fixed||!h.found)return false;h.fixed=true;if(!this.log.strings.includes(h.at.id))this.log.strings.push(h.at.id);this.data.money+=h.pay;if(this.home)this.home.money=this.data.money;this.deed('strings');this.save();return true;}
 /** People who think the van is a taxi, and the ones who just got out. */
 lifts=new Lifts();dropped:Paid[]=[];
 /** The line on the road to the drop-off. */
 trail:Point[]=[];private trailAt=0;private strayed=0;
 private lead(dt:number){
   const r=this.lifts.ride,p=this.player,van=this.driving,to=r&&van?r.to:this.boating||this.race||this.jam?null:this.mark,wide=van?1.2:.45;if(!to){this.trail=[];this.trailAt=this.strayed=0;return;}
   if((this.trailAt-=dt)>0)return;this.trailAt=.3;
   while(this.trail.length>1&&(distance(p,this.trail[0])<(van?6:2.2)||visible(p,this.trail[1],wide)))this.trail.shift();
   this.strayed=this.trail.length&&visible(p,this.trail[0],van?.9:.36)?0:this.strayed+.3;
   if(this.trail.length&&this.strayed<.8)return;
   // Halfway up a lawn there is no route. Point back to the street first.
   const open=clear(p.x,p.z,van?vanRadius:.43),from=open?p:recoverPosition(p,van),way=path(from,to,van);this.trail=open||!way.length?way:[from,...way];this.strayed=0;if(!way.length)this.trailAt=1.6;
   // Asked for directions: turn the view so the first dots are in it.
   if(this.asked&&way.length){this.asked=false;const q=this.trail.find(t=>distance(p,t)>3)??this.trail[this.trail.length-1];if(!van)this.facing=Math.PI-Math.atan2(q.x-p.x,q.z-p.z);}
 }
 private cab(dt:number){
   this.lead(dt);this.near();this.swing(dt);
   const l=this.lifts;if(this.race||this.jam||this.boating){l.bail();return;}
   if(l.ride&&!this.driving&&distance(this.player,this.data.van)>42){this.note(l.ride.who.name+' got tired of waiting and walked');this.hold=4;l.bail();}
   const w=this.wheel,led=this.route.length>0;l.step(dt,{x:this.player.x,z:this.player.z,driving:this.driving,pace:led?this.speed:w.pace,slip:led?0:w.slip,hit:led?0:w.hit,landed:led?0:w.landed,led},this.folk.map(f=>f.favor.look));
   const p=l.paid;if(!p)return;l.paid=null;this.route=[];this.dropped.push(p);this.log.lifts.n++;this.log.lifts.stars+=p.stars;this.data.money+=p.pay;if(this.home)this.home.money=this.data.money;this.deed('lift');if(p.stars>4&&p.who.id==='nana')this.deed('nana');this.save();
 }
 override get goal(){const r=this.lifts?.ride;return r&&this.driving&&!this.race?{x:r.to.x,z:r.to.z,name:r.to.name}:this.mark&&!this.race&&!this.jam&&!this.boating?this.mark:super.goal;}
 /** The part of the LA list you asked for directions to. It lets go when you get there, or when something else comes up. */
 mark:(Point&{name:string;id:string})|null=null;private markCall='';
 /** The closest place to do something on the list, when there is such a place. */
 where(id:string):(Point&{name:string})|null{
   const a=this.data,p=this.player,near=(l:(Point&{name:string})[])=>l.length?l.reduce((m,q)=>distance(m,p)<=distance(q,p)?m:q):null,at=(id:string)=>({...door(id),name:byId[id].name});
   // In front of the low end, pointed the right way.
   const foot=(r:typeof ramps[number])=>({x:r.x-Math.sin(r.angle)*7.5,z:r.z-Math.cos(r.angle)*7.5,name:r.name});
   switch(id){
    case 'ramp':return near(ramps.map(foot));
    case 'ramps':return near(ramps.filter(r=>!this.log.air.includes(r.id)).map(foot));
    case 'stops':return near(places.filter(q=>!a.visited.includes(q.id)).map(q=>at(q.id)));
    case 'photo':return near(places.filter(q=>!a.photos.includes(q.id)).map(q=>at(q.id)));
    case 'strings':return near(strands.filter(s=>!this.log.strings.includes(s.id)).map(s=>({...spotFor(s),name:'A dead string of lights'})));
    case 'swan':return at('echo');case 'dog':return at('station');case 'pet':return this.following?null:at('station');
    case 'help':return near(this.folk.filter(f=>!f.done).map(f=>({x:f.x+Math.sin(f.yaw)*1.3,z:f.z+Math.cos(f.yaw)*1.3,name:f.favor.name})));
    case 'hydrant':return near(skateSolids().filter(q=>q.kind==='hydrant').map(q=>({x:q.x,z:q.z,name:'A fire hydrant'})));
    case 'fish':case 'fishall':return near(banks().map(b=>({x:b.x,z:b.z,name:b.name})));
   }
   return null;
 }
 follow(id:string){const w=this.where(id);if(!w||this.boating)return false;this.stop();this.mark={...w,id};this.markCall=this.call?.name??'';this.trail=[];this.trailAt=0;this.asked=true;return true;}
 private asked=false;private facing:number|null=null;
 override orbit(dx:number,dy:number){this.facing=null;super.orbit(dx,dy);}
 private swing(dt:number){
   if(this.facing===null)return;const d=Math.atan2(Math.sin(this.facing-this.look),Math.cos(this.facing-this.look));this.look+=d*(1-Math.exp(-dt*4.2));this.swung=0;if(Math.abs(d)<.05||this.speed>1.5||this.driving)this.facing=null;
 }
 private near(){
   const m=this.mark;if(!m)return;if(this.log.list.includes(m.id)||(this.call?.name??'')!==this.markCall){this.mark=null;return;}
   // A van can't pull up to a duck pond. Close enough counts.
   if(distance(this.player,m)>(this.driving?m.id==='ramp'||m.id==='ramps'?4:9:this.data.ride==='skate'?3.4:2.1))return;
   this.mark=null;this.route=[];this.note(here[m.id]??deedOf(m.id)!.how);this.hold=4.2;
 }
 override select(id:string){this.mark=null;super.select(id);}
 override accept(id:string){this.mark=null;super.accept(id);}
 /** Pink tape peeled since the screen last looked. */
 peeled=0;
 private hunt(){
   if(this.driving||this.boating||this.race)return;const i=peel(this.log.tape,this.player);if(i<0)return;
   this.log.tape.push(i);this.peeled++;this.data.money+=tapePay+(this.log.tape.length===tape.length?tapePrize:0);if(this.home)this.home.money=this.data.money;this.save();
 }
 override tick(dt:number,x:number,z:number){
   this.hunt();this.recount();this.cab(clamp(dt,0,.1));this.idle=this.speed<.05&&!x&&!z?this.idle+dt:0;if(this.petting)this.petting=x||z||!this.petable?0:Math.max(0,this.petting-dt);
   if(this.data.ride!=='skate'){super.tick(dt,x,z);this.yieldTo();return;}
   dt=clamp(dt,0,.1);
   const st=this.skate,jam=this.jam,from={...this.player},l=st.lock,h=this.data.angle;
   // The stick, as seen from behind the rider.
   const side=z*Math.sin(h)-x*Math.cos(h),fwd=x*Math.sin(h)+z*Math.cos(h);st.tilt=0;
   if(l){
     this.time+=dt;this.data.elapsed+=dt;this.hold=Math.max(0,this.hold-dt);
     this.speed=l.pace;this.steer=st.balance;this.route=[];
     st.grind(dt,this.player,x,z);
   }else{
     const speed=this.speed,next=this.next;
     if(next&&(!this.jump||this.time>next.at)){this.next=null;if(!this.jump&&this.time<=next.at&&!st.bailed)this.jumpNow(next.trick,next.power);}
     if(this.jump){
       const prey=st.prey(this.player,h,this.jump,speed);st.twist(prey?0:side);
       if(prey){
         // Turn to run along the edge, and hang a touch longer if it is just out of reach.
         const d=Math.atan2(prey.ux,prey.uz)-h;this.data.angle+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*6));
         if(prey.short>.35)this.jump=Math.min(st.span,this.jump+dt*.46);
       }
     }else if(st.manual)st.tilt=clamp(-fwd*st.manual,-1,1);
     const before=this.onRamp;
     super.tick(dt,x,z);
     if(this.data.ride==='skate'&&this.route.length&&!this.jump&&this.speed>2&&!st.pushing&&(this.pace+=dt)>1.5){this.pace=0;st.kick();}
     if(st.pushing&&this.route.length)st.thrust(dt,9);
     if(this.data.ride==='skate'&&!this.jump&&!st.bailed){
       const r=this.onRamp=rampAt(this.player);
       if(r){
         this.lift=r.height;this.slope=r.slope*Math.cos(this.data.angle-r.ramp.angle);
         if(st.manual)st.toggleManual(st.manual);
       }else if(before&&before.k>.55&&Math.cos(this.data.angle-before.ramp.angle)>.5&&this.speed>1.2){
         // The lip points you up, and from there it is all gravity.
         const lip=steep(before.ramp,1);
         if(st.ramp(this.player,before.ramp.h,this.speed*Math.sin(lip),lip)){this.jump=st.span;this.speed*=Math.cos(lip);this.route=[];this.feedback('dash');}
         this.lift=this.slope=0;
       }else this.lift=this.slope=0;
     }else{
       // Coming down on a ramp counts as coming down.
       if(this.jump&&this.data.ride==='skate'){const r=rampAt(this.player);if(r&&st.heightAt(this.jump)<r.height&&st.heightAt(this.jump)<st.heightAt(Math.min(st.span,this.jump+.03)))this.jump=0;}
       this.onRamp=null;if(this.jump||this.data.ride!=='skate')this.lift=this.slope=0;
     }
     if(this.data.ride==='skate'){
       const after=st.move(from,this.player,this.data.angle,this.jump,dt,Math.max(this.speed,speed),this.wallImpact,jam?undefined:[this.data.van,...this.rigs]);
       if(after!==null){
         this.route=[];this.speed=Math.min(this.speed,after);
         if(st.bailed){this.jump=0;this.feedback('light');}
       }
     }
   }
   if(this.data.ride!=='skate')return;
   if(!this.jump&&!st.lock)this.yieldTo();
   if(st.step(dt,this.jump,this.player,this.data.angle,this.speed,distance(from,this.player))&&st.lock){
     this.jump=0;this.route=[];this.speed=st.lock.pace;
     this.data.angle=Math.atan2(st.lock.ux,st.lock.uz);
   }
   const earned=st.score>(jam?.points??this.lastSkate);
   this.lastSkate=st.score;
   if(earned){
    this.feedback(st.perfect?'perfect':'chip');if(st.feat.over.some(o=>o==='car'||o==='taxi'||o==='bus'))this.deed('hop');
    this.data.bestLine=Math.max(this.data.bestLine,st.best);
    if(this.home)this.home.bestLine=this.data.bestLine;
    this.log.spots=spots([...this.log.spots,...st.spots]);
    for(const g of reached(this.log.goals,st,this.log.spots.length)){
      this.log.goals.push(g.id);this.data.money+=g.pay;if(this.home)this.home.money=this.data.money;this.won.push(g);
    }
   }
   if(jam&&this.home&&jam.left>0){
    jam.x=this.player.x;jam.z=this.player.z;jam.angle=this.data.angle;
    jam.mode=st.mode;jam.switched=st.switched;jam.best=st.best;
    jam.started=jam.started||this.speed>.05||!!this.jump||!!st.score;
    if(jam.started&&!jam.practice)jam.left=Math.max(0,jam.left-dt);
    jam.points=st.score;
    if(!jam.left){
      this.newBest=jam.points>this.log.high;this.log.high=Math.max(this.log.high,jam.points);
      this.prizeCash=jam.landed.length*5+jam.moves.length*8+Math.min(65,Math.floor(jam.points/180));
      this.home.money+=this.prizeCash;this.data.money=this.home.money;
      this.feedback('clear');this.save();
    }
   }
   if(earned)this.save();
 }
 private lastSkate=0;private pace=0;
 /** Skate list items finished since the screen last looked. */
 won:typeof skateList=[];
 launch(id:number,resume?:RaceSave){
  if(!courses[id]||this.boating||this.data.current)return;
  this.stop();this.win='';this.hold=0;this.prizeCash=0;
  this.home??=this.data;
  this.race=new Rally(id,resume);
  const {x,z,angle}=this.race.pose;
  this.data={...this.home,position:{x,z},angle,ride:'van',van:{x,z,angle},night:id===2,started:[],track:'',found:false,current:''};
  this.save();
 }
 leave(){
  if(this.home)this.data=this.home;
  this.home=null;this.race=null;this.jam=null;this.skate=new StreetSkate(this.log.trickBook,this.log.switched);this.lastSkate=0;
  this.stop();this.hold=0;this.save();
 }
 raceTick(dt:number){
   const race=this.race;
   if(!race||race.finished||!this.home)return;
   const event=race.tick(dt);
   const {x,z,angle}=race.pose;
   this.speed=race.speed;this.steer=race.data.lane-race.data.side;
   this.data.position={x,z};this.data.angle=angle;this.data.van={x,z,angle};
   if(event)this.feedback(event);
   if(race.finished){
    const s=race.data,best=this.log.records[s.id],stars=medal(s)==='Gold'?3:medal(s)==='Silver'?2:1;
    this.newBest=!best.best||s.clock<best.best;
    const first=!best.best;
    best.best=this.newBest?s.clock:best.best;best.stars=Math.max(stars,best.stars);
    best.bolts=Math.max(s.pickups,best.bolts);
    this.prizeCash=(first?35:5)+stars*10+s.pickups;
    this.home.money+=this.prizeCash;this.data.money=this.home.money;
    this.feedback(stars===3?'won':'clear');this.save();
   }
 }
}
