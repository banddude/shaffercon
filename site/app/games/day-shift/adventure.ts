import type {Sound} from '../night-shift/game';
import {StreetSkate,airtime,tricks} from './skate';
import {nearby} from './travel';
import {City,decode,key,door,type Profile} from './cityGame';
import {courses,medal,Rally,type RaceSave} from './rally';

type RaceRecord={best:number;stars:number;bolts:number};
type Jam={x:number;z:number;angle:number;left:number;points:number;landed:number[]};
type Log={
  lab:null|{seed:number;text?:string};onLab:boolean;lessons:number;
  jam:Jam|null;high:number;
  fixes:number;call:null|{seed:number;text?:string};onCall:boolean;
  records:RaceRecord[];scores:Record<string,number>;rally:RaceSave|null;
};
const jobIds=['tacos','hollywood','griffith','river'];
const amount=(n:unknown,max=99999)=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(n,max)):0;
function read(raw?:string|null):Log{
 let value:Log|null=null;
 try{value=raw?JSON.parse(raw)?.dispatch:null;}catch{}
 const call=Number.isSafeInteger(value?.call?.seed)&&value?.call?{seed:value.call!.seed as number,text:typeof value.call!.text==='string'&&value.call!.text.length<20000?value.call!.text as string:undefined}:null;
 const lab=Number.isSafeInteger(value?.lab?.seed)&&value?.lab?{seed:value.lab.seed,text:typeof value.lab.text==='string'&&value.lab.text.length<20000?value.lab.text:undefined}:null;
 const records=courses.map((c,i)=>{
  const v=value?.records?.[i];
  return {best:amount(v?.best,3600),stars:Math.floor(amount(v?.stars,3)),bolts:Math.floor(amount(v?.bolts,c.marks.length))};
 });
 const scores=Object.fromEntries(jobIds.map(id=>[id,Math.floor(amount(value?.scores?.[id],100))]));
 const race=value?.rally;
 const s=value?.jam;
 const jam=s&&Number.isFinite(s.x)&&Number.isFinite(s.z)&&Number.isFinite(s.left)&&s.left>0?
   {x:s.x,z:s.z,left:amount(s.left,60),angle:Number.isFinite(s.angle)?s.angle:0,points:amount(s.points,1e7),
    landed:tricks.map((_,i)=>i).filter(i=>Array.isArray(s.landed)&&s.landed.includes(i))}:null;
 return {lab,onLab:!!lab&&value?.onLab===true,lessons:Math.floor(amount(value?.lessons)),jam,high:amount(value?.high,1e7),fixes:Math.floor(amount(value?.fixes)),records,scores,call,onCall:!!call&&value?.onCall===true,
  rally:!!race&&Number.isInteger(race.id)&&courses[race.id]?new Rally(race.id,race).data:null};
}
export class Adventure extends City{
 override feedback:(event:Sound)=>void=()=>{};
 log=read();
 race:Rally|null=null;
 skate=new StreetSkate();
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
   this.saving=raw===local;
   this.checkpoint=profile&&raw===local?JSON.stringify({...profile,elapsed:0,dispatch:this.log}):'';
   if(!profile)return false;
   this.data=profile;this.stop();this.win='';this.hold=0;this.changed=false;
   if(this.data.current||this.boating){this.log.rally=null;this.log.jam=null;this.log.onCall=false;this.log.onLab=false;}
   if(this.log.rally)this.log.onCall=false;
   return true;
 }
 // A background tab should never replace another tab's newer checkpoint
 // during pagehide. Compare against the last shared snapshot on every write.
 override save(){
   const shared=this.fetch();
   if(this.stored&&shared!==this.last&&shared!==null){this.stale=true;return;}
   if(this.stale)return;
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
 beginLab(){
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
 session(resume?:Jam){
   this.home??=this.data;this.stop();this.skate=new StreetSkate();
   const p=door('river');
   this.jam=resume||{x:p.x+1.8,z:p.z+1.45,angle:Math.PI/2,left:60,points:0,landed:[]};
   this.skate.score=this.jam.points;this.prizeCash=0;
   const {x,z,angle}=this.jam;
   this.data={...this.home,position:nearby({x,z}),angle,ride:'skate',started:[],track:'',found:false,current:'',owned:['deck'],visited:[...this.home.visited]};
   this.win='';this.hold=0;this.save();
 }
 override stop(){super.stop();this.skate?.clear();}
 override jumpNow(trick=0){
   if(this.data.ride!=='skate'){super.jumpNow();return;}
   if(this.skate.pick(trick,this.player,this.jump)){
    this.jump=airtime;this.feedback('dash');
   }else if(this.skate.perfect)this.feedback('light');
 }
 override tick(dt:number,x:number,z:number){
   super.tick(dt,x,z);
   if(this.data.ride!=='skate')return;
   const points=this.skate.step(dt,this.jump,this.player);
   if(points){
    this.feedback(this.skate.perfect?'perfect':'chip');
    this.data.bestLine=Math.max(this.data.bestLine,this.skate.line);
    if(this.home)this.home.bestLine=this.data.bestLine;
   }
   const jam=this.jam;
   if(jam&&this.home&&jam.left>0){
    jam.x=this.player.x;jam.z=this.player.z;jam.angle=this.data.angle;
    jam.left=Math.max(0,jam.left-dt);
    if(points&&!jam.landed.includes(this.skate.trick))jam.landed.push(this.skate.trick);
    jam.points=this.skate.score;
    if(!jam.left){
      this.newBest=jam.points>this.log.high;this.log.high=Math.max(this.log.high,jam.points);
      this.prizeCash=jam.landed.length*5+Math.min(65,Math.floor(jam.points/180));
      this.home.money+=this.prizeCash;this.data.money=this.home.money;
      this.feedback('clear');this.save();
    }
   }
   if(points)this.save();
 }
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
  this.home=null;this.race=null;this.jam=null;this.skate=new StreetSkate();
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
