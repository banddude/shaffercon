import type {Sound} from '../night-shift/game';
import {StreetSkate,airtime,approach,bookSize,tricks,type RideCheckpoint} from './skate';
import {nearby,clamp,distance} from './travel';
import {dropIn,rails,skateLines} from './rails';
import {City,decode,key,activities,gigs,isActivity,type Profile,type Activity,type Stash} from './cityGame';
import {courses,medal,Rally,type RaceSave} from './rally';

type RaceRecord={best:number;stars:number;bolts:number};
type Jam={x:number;z:number;angle:number;left:number;points:number;landed:number[];practice:boolean;moves:number[];spots:string[];mode:number;mark:number;ride:RideCheckpoint|null;switched:boolean;cam:boolean;best:number;started:boolean};
type Log={
  activities:Partial<Record<Activity,Stash>>;activeGig:Activity|null;gigWins:Record<Activity,number>;
  lab:null|{seed:number;text?:string};onLab:boolean;lessons:number;
  jam:Jam|null;high:number;spots:string[];trickBook:number[];switched:boolean;
  fixes:number;call:null|{seed:number;text?:string};onCall:boolean;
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
    ride:s.ride||null,practice:s.practice===true,moves:[0,1,2,3,4,5].filter(i=>Array.isArray(s.moves)&&s.moves.includes(i)),spots:spots(s.spots),
    mode:Math.floor(amount(s.mode,3)),mark:Math.floor(amount(s.mark,rails.length-1)),switched:s.switched===true,cam:s.cam===true,best:Math.floor(amount(s.best,1e7)),started:s.started!==false,
    landed:tricks.map((_,i)=>i).filter(i=>Array.isArray(s.landed)&&s.landed.includes(i))}:null;
 // Older saves know the move, but not which stance earned it. Keep the
 // session score and move list, and only award exact variants when landed.
 const book=value?.trickBook;
 const trickBook=Array.isArray(book)?Array.from({length:bookSize},(_,i)=>i).filter(i=>book.includes(i)):[];
 return {trickBook,switched:value?.switched===true,activities:pending,activeGig,gigWins,spots:spots(value?.spots),lab,onLab:!!lab&&value?.onLab===true,lessons:Math.floor(amount(value?.lessons)),jam,high:amount(value?.high,1e7),fixes:Math.floor(amount(value?.fixes)),records,scores,call,onCall:!!call&&value?.onCall===true,
  rally:!!race&&Number.isInteger(race.id)&&courses[race.id]?new Rally(race.id,race).data:null};
}
export class Adventure extends City{
 override feedback:(event:Sound)=>void=()=>{};
 log=read();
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
   const payload={...this.home||this.data,dispatch:this.log};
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
   this.jam=resume||{...dropIn,left:60,points:0,landed:[],practice,spots:[],moves:[],mode:0,mark:0,ride:null,switched:false,cam:practice,best:0,started:false};
   const j=this.jam,st=this.skate;
   st.score=j.points;st.landed=j.landed;st.railMoves=j.moves;st.mode=j.mode;
   st.spots=j.spots;st.switched=j.switched;st.best=j.best;this.prizeCash=0;
   const {x,z,angle}=j;
   this.data={...this.home,position:nearby({x,z}),angle,ride:'skate',started:[],track:'',found:false,current:'',owned:['deck'],visited:[...this.home.visited]};
   st.restoreRide(j.ride,this.player,angle);
   if(st.lock)this.speed=st.lock.pace;
   this.win='';this.hold=0;this.save();
 }
 get viewAngle(){
   if(!this.jam?.cam)return 0;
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
 resetLine(mark=this.jam?.mark??0){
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
   Object.assign(j,p,{angle});this.save();
 }
 pushBoard(){
   if(this.data.ride!=='skate'||!this.skate.grounded||this.skate.balancing||this.skate.bailed)return;
   this.route=[];this.coasting=true;
   this.speed=Math.min(12,Math.max(8.4,this.speed+4.7));
   this.skate.stride();this.feedback('light');
 }
 changeStance(){
   if(this.data.ride==='skate'&&this.skate.changeStance()){
     this.feedback('light');this.save();
   }
 }
 override stop(){super.stop();this.skate?.clear();}
 override jumpNow(trick=0){
   if(this.data.ride!=='skate'){super.jumpNow();return;}
   // At a marked run-up the first pop carries the player onto the line.
   const rollIn=this.atMark,wasCaught=this.skate.caught;
   if(this.skate.pick(trick,this.player,this.jump)){
    if(rollIn)this.speed=12;
    this.jump=airtime;this.feedback('dash');
   }else if(!wasCaught&&this.skate.caught)this.feedback('light');
 }
 override tick(dt:number,x:number,z:number){
   if(this.data.ride!=='skate'){super.tick(dt,x,z);return;}
   dt=clamp(dt,0,.1);
   const st=this.skate,jam=this.jam,from={...this.player},l=st.lock;
   if(l){
     this.time+=dt;this.data.elapsed+=dt;this.hold=Math.max(0,this.hold-dt);
     this.speed=l.pace;this.steer=st.balance;this.route=[];
     st.grind(dt,this.player,x,z);
   }else{
     const speed=this.speed;
     super.tick(dt,x,z);
     if(this.data.ride==='skate'){
       const after=st.move(from,this.player,this.data.angle,this.jump,dt,Math.max(this.speed,speed),this.wallImpact,jam?undefined:this.data.van);
       if(after!==null){
         this.route=[];this.coasting=false;this.speed=Math.min(this.speed,after);
         if(st.bailed){this.jump=0;this.feedback('light');}
       }
     }
   }
   if(this.data.ride!=='skate')return;
   if(st.step(dt,this.jump,this.player,this.data.angle,this.speed,distance(from,this.player))&&st.lock){
     this.jump=0;this.route=[];this.speed=st.lock.pace;
     this.data.angle=Math.atan2(st.lock.ux,st.lock.uz);
   }
   const earned=st.score>(jam?.points??this.lastSkate);
   this.lastSkate=st.score;
   if(earned){
    this.feedback(st.perfect?'perfect':'chip');
    this.data.bestLine=Math.max(this.data.bestLine,st.best);
    if(this.home)this.home.bestLine=this.data.bestLine;
    this.log.spots=spots([...this.log.spots,...st.spots]);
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
 private lastSkate=0;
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
