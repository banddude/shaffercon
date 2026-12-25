'use client';

import {useEffect,useReducer,useRef,useState,type CSSProperties,type PointerEvent} from 'react';
import Link from 'next/link';
import {Anchor,ArrowRight,ListChecks,Lightbulb,Magnet,Megaphone,Tornado,Backpack,BookOpen,LogOut,Moon,PawPrint,Gift,Sun,Camera,Check,Cloud,ChevronLeft,Compass,DoorOpen,Phone,Footprints,MapPinned,MessageCircle,MoveUp,Radio,Navigation2,Pause,Play,Truck,Volume2,VolumeX,X,Zap} from 'lucide-react';
import {ink,paint} from '../night-shift/view';
import {CityAudio} from './cityAudio';
import {Adventure} from './adventure';
import {rails} from './rails';
import {ramps} from './ramps';
import {Pad} from './pad';
import {DeedDone,DeedList,nextDeed} from './DeedList';
import {deeds,type Deed} from './deeds';
import type SaveDeskType from './SaveDesk';
import type PostcardType from './Postcard';
import type {Lift,Paid} from './lifts';
import {LiftChip,LiftDone} from './LiftBits';
import type KitType from './Kit';
import type FishType from './Fish';
import type BulbsType from './Bulbs';
import type {OpsView as OpsViewType} from './company/OpsView';
import {part} from './part';
import type {Knock} from './town/clutter';
import type {Fuss} from './town/wild';
import {footing} from './footing';
import {Loading} from './play/Loading';
import Logo from './Logo';
import {useStick} from './useStick';
import {useLook} from './useLook';
import {SkateSurface} from './SkateSurface';
import {Thumb} from './thumb';
import {SkateControls,SkateMeter,coach,type Banner} from './SkateHUD';
import {flick,tricks,trickIndex,type Fx} from './skate';
import {decks,skateList} from './skateList';
import {tape,texts} from './tape';
import {outfits} from './crew/looks';
import {jobs as calls} from './company/jobs';
import {pages} from './company/book';
import {upgrades} from './company/logic';
import {favors} from './company/favors';
import type {Extra} from './Bonus';
import {gigs,tasks,order,type Activity,type Stash,door} from './cityGame';
import {distance,path,type Point,clear} from './travel';
import {banks,catches} from './fishing';
import {strands} from './strings';
import {places,byId,streetAt} from './cityMap';
import type {JobKind} from './jobLogic';
import {totals,restore} from './jobLogic';
import MapBook from './MapBook';
import {loadKit,orderKit,wholeKit} from './crew/kit';
import type {Pack} from './play/files';
import {piece} from './load';
import {Ops} from './company/ops';
import {earn,ranks} from './company/logic';
import type {Stage} from './site/stage';
import type {Bench} from './bench/bench';
import type {Me} from './crew/looks';
import s from './city.module.css';
import {feel,touch as felt} from './feel';
import {loot} from './company/loot';
import type {Landing} from './crew/gait';
import type {Ground} from './crew/puffs';

// Everything that is not the city itself arrives after the city does.
const SaveDesk=part<Parameters<typeof SaveDeskType>[0]>(()=>import('./SaveDesk')),Postcard=part<Parameters<typeof PostcardType>[0]>(()=>import('./Postcard')),Kit=part<Parameters<typeof KitType>[0]>(()=>import('./Kit')),Fish=part<Parameters<typeof FishType>[0]>(()=>import('./Fish')),Bulbs=part<Parameters<typeof BulbsType>[0]>(()=>import('./Bulbs')),Bonus=part(()=>import('./Bonus')),TroubleCall=part(()=>import('./TroubleCall')),FieldLab=part(()=>import('./FieldLab')),Finale=part(()=>import('./Finale')),
 OpsView=part<Parameters<typeof OpsViewType>[0]>(()=>import('./company/OpsView').then(m=>({default:m.OpsView})),'story'),Lunch=part(()=>import('./Lunch')),ChargeOps=part(()=>import('./ChargeOps')),Bender=part(()=>import('./Bender')),SwitchLab=part(()=>import('./SwitchLab')),GridLab=part(()=>import('../night-shift/GridLab')),SideJobs=part(()=>import('./SideJobs'));
const activities={tacos:Lunch,lake:ChargeOps,shop:Bender,downtown:SwitchLab};
// Panels are black, white and brand blue. Gold, mint and coral stay inside the
// puzzle drawings, where they mean cheese, sunshine and hot sauce.
const palette={
 '--arc-ink':'var(--text)','--arc-edge':'color-mix(in srgb,var(--text) 86%,var(--background))','--arc-white':'var(--background)',
 '--arc-blue':'var(--primary)','--arc-sky':'color-mix(in srgb,var(--primary) 52%,var(--background))','--arc-gold':ink(paint.gold),'--arc-mint':ink(paint.mint),'--arc-hot':ink(paint.hot)
} as CSSProperties;
/** A skateboard, because no icon set has a good one. */
const Board=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M2 7.5c1.6 2.3 2.8 3 5 3h10c2.2 0 3.4-.7 5-3"/><circle cx="7.5" cy="15" r="1.9"/><circle cx="16.5" cy="15" r="1.9"/></svg>;
type Screen=Extra|'fish'|'bulbs'|'site'|'phone'|'street'|'finale'|'old'|'title'|'play'|'map'|'talk'|'job'|'pause'|'kit'|'win'|'camera'|'deeds';
type World={equip?:(m:typeof import('./town/tackle'))=>void;plunk?:()=>void;warm?:()=>Promise<void>;furnish?:(m:typeof import('./indoors'))=>void;falls?:(Landing&{on:Ground})[];paid?:Paid[];knocks?:Knock[];fuss?:Fuss[];honks?:{pitch:number;far:number}[];honk?:(t:number)=>number;draw:(t:number,dt:number,intro:boolean)=>void;still?:()=>HTMLCanvasElement|null;spotted?:()=>boolean;pick:(x:number,y:number)=>Point|null;close:()=>void;stage?:Stage;bench?:Bench;show?:(what:'site'|'bench',dt?:number)=>boolean;style?:(m:Me,rank:number)=>void;react?:(f:Fx,t:number)=>number;board?:(n:number)=>void};
/** 17.67 reads as 5:40 PM. Nobody wears a watch to the minute, so it moves in fives. */
const clock=(h:number)=>{const m=Math.floor(h*12)*5,q=Math.floor(m/60);return (q%12||12)+':'+String(m%60).padStart(2,'0')+(q<12?' AM':' PM');};
const help='Drag to run or tap a street. The blue pin is today’s job.';
const fine=()=>typeof window!=='undefined'&&!!window.matchMedia?.('(pointer:fine)').matches;

export default function DayShift({auto}:{auto?:string}){
 const [game]=useState(()=>new Adventure()),[audio]=useState(()=>new CityAudio());
 const [screen,setScreen]=useState<Screen>('title'),[saved,setSaved]=useState(false);
 const [ready,setReady]=useState(false),[sound,setSound]=useState(false);
 const [desk,setDesk]=useState(false);
 const [knock,setKnock]=useState(false),[flatView,setFlat]=useState(false),[trouble,setTrouble]=useState(''),rebuild=useRef(()=>{});
 const [ops]=useState(()=>new Ops(game)),opening=useRef(false),plain=useRef(false),roam=useRef(false);
 /** Free roamers who never met Jo have no pin to follow and nobody to call. */
 const hired=()=>ops.c.seen.includes('me'),pinned=()=>plain.current||roam.current&&!hired()?null:ops.call;
 const [,update]=useReducer((n:number)=>n+1,0);
 const phase=useRef<Screen>('title'),world=useRef<World|null>(null);
 if(process.env.NODE_ENV!=='production'&&typeof window!=='undefined')(window as unknown as {__ds:unknown}).__ds={clear,footing,game,audio,world,ops,show:(m:Screen)=>show(m),startJob:()=>startJob(),act:(...a:Parameters<typeof act>)=>act(...a)};
 const holder=useRef<HTMLDivElement>(null),frame=useRef<HTMLDivElement>(null);
 const pressed=useRef(new Set<string>()),[pad]=useState(()=>new Pad()),[rightStick]=useState(()=>new Thumb(game,true)),[spaceBar]=useState(()=>new Thumb(game));
 const {knob,ring,joy,stick,reset:unstick}=useStick(()=>{game.route=[];game.coasting=false;},(x,y)=>poke(x,y));
 const {look,wheel,reset:unlook}=useLook((x,y)=>poke(x,y),(dx,dy)=>{
  if(phase.current==='site'){if(ops.mode==='site')world.current?.stage?.orbit(dx*.0052,dy*.0042);}
  else if(phase.current==='camera'&&game.camera){const c=game.camera;c.yaw-=dx*.0085;c.tilt=Math.max(-.24,Math.min(1.2,(c.tilt??.1)+dy*.0062));}
  else if(['play','jam'].includes(phase.current)&&game.data.ride!=='skate')game.orbit(dx*.0058,dy*.0044);
 },k=>{if(phase.current==='site')world.current?.stage?.dolly(k);else if(phase.current==='camera'&&game.camera){const c=game.camera,far=game.driving?22:15;c.range=Math.max(game.driving?5.5:1.6,Math.min(far,c.range*k));}else game.dolly(k);});
 const [speaker,setSpeaker]=useState('shop');
 const [job,setJob]=useState<{id:string;stash:Stash;side?:boolean}|null>(null);
 const open=screen!=='title';
 const [task,setTask]=useState<{seed:number;text?:string}|null>(null);
 const [banner,setBanner]=useState<Banner|null>(null),bannerId=useRef(0);
 const [feat,setFeat]=useState<{id:number;title:string;sub:string;pay:number}|null>(null);
 const featAt=useRef(0),stunt=(title:string,sub:string,pay:number)=>{game.data.money+=pay;ops.sync();featAt.current=performance.now()+2350;setFeat({id:++bannerId.current,title,sub,pay});audio.tool('great');};
 const flash=(title:string,sub?:string)=>setBanner({id:++bannerId.current,title,sub});
 const [won,setWon]=useState<{id:number;d?:Deed;lift?:Paid}|null>(null),wonAt=useRef(0),riding=useRef<Lift|null>(null);
 const [preview,setPreview]=useState<Point[]>([]);
 const [result,setResult]=useState<number|null>(null);
 const slide=useRef(false),blimp=useRef(false);
 /** Two notes. If anybody else is driving, they answer. */
 function honk(){
   if(!game.driving||phase.current!=='play')return;audio.tune(game.log.rig.horn);feel(1);
   const cars=Math.min(2,world.current?.honk?.(performance.now()/1000)??0);for(let i=0;i<cars;i++)audio.horn(1.16-i*.34,.46+i*.31,.09);
 }
 /** In, out, or over here please. It honks when it shows up. */
 function van(){
   const on=game.driving,{x,z}=game.data.van;game.toggleRide();
   if(!on&&!game.driving&&Math.hypot(game.data.van.x-x,game.data.van.z-z)>2.4&&!game.route.length){audio.tune(game.log.rig.horn);feel(2);}
 }
 function release(){
   pressed.current.clear();slide.current=game.hand=game.tugging=false;unstick();unlook();rightStick.cancel();spaceBar.cancel();game.skate.charging=game.pushing=false;game.skate.lean=0;game.coasting=false;
 }
 function show(mode:Screen){
   if(mode!=='camera'&&mode!=='street')game.camera=mode==='kit'&&!plain.current&&!game.boating&&!game.race&&!game.jam?{yaw:NaN,range:9,van:true,frame:window.innerWidth>window.innerHeight?{x:.27,y:.5,w:.54,h:1}:{x:.5,y:.21,w:1,h:.42}}:null;
   if(mode!=='finale')game.flight=null;if(mode!=='fish')game.fishing=null;if(mode!=='bulbs')game.wiring=null;
   if(mode==='phone'){ops.sync();ops.panel='phone';}
   if(mode==='map'){
     const g=game.goal;
     setPreview(game.route.length?[...game.route]:g&&!game.boating?path(game.player,g,game.driving):[]);
   }
   release();phase.current=mode;setScreen(mode);
   if(!['play','rush','jam','old'].includes(mode)){
    // A break, or a picture, holds everything exactly where it was. Even in the air.
    if(!game.race&&!game.jam&&mode!=='pause'&&mode!=='camera')game.stop();
    game.save();
   }
   if(['play','jam','rush'].includes(mode))frame.current?.focus({preventScroll:true});
   audio.update(game,mode==='break'||mode==='old'?'pause':mode);
   update();
 }
 function startGig(id:Activity){
   setJob({id,stash:game.beginGig(id),side:true});show('job');
 }
 function startJob(){
   setResult(null);
   const id=game.data.current;
   if(id){setJob({id,stash:game.data.mini[id]});show('job');}
   else show('play');
 }
 /** Back onto the street in front of the last address. */
 function outside(){
   // A favor ends where it started, with a thank-you.
   if(ops.favor){ops.thank();show('street');return;}
   const p=ops.from;game.stop();game.data.position={x:p.x,z:p.z};game.data.ride='foot';game.data.angle=0;game.call=pinned();game.tracking='call';world.current?.style?.(ops.c.me,ops.c.rank);
   if(!curtain())show('play');
 }
 /** Back to the title. Leave the house first, or nobody will know which room you are in when you come back. */
 function quit(){
   const f=ops.favor,inside=ops.mode!=='city'&&!f;ops.finale=false;
   if(inside||f||ops.talk||ops.panel){if(f&&!f.done)f.mood='ask';ops.favor=null;ops.leave();if(inside)outside();game.save();}
   setReady(false);show('title');
 }
 /** The ending, the first time or on request. */
 function curtain(){
   if(!ops.finale)return false;
   ops.finale=false;game.flight={t:0,lit:0,at:0};show('finale');return true;
 }
 /** One magnet, one rope, one city’s worth of things that fell in. */
 async function cast(){
   if(!game.bank||!world.current?.equip)return;
   const slow=window.setTimeout(()=>{game.note('Untangling the rope');update();},350);
   try{const [m]=await Promise.all([piece(()=>import('./town/tackle')),piece(()=>import('./Fish'))]);world.current?.equip?.(m);}catch{game.note('No signal. Try the magnet again.');return;}finally{window.clearTimeout(slow);}
   if(phase.current==='play'&&game.startFishing()){game.hold=0;audio.tool('zip');show('fish');}
 }
 /** Pulling on the rope, or whatever the big button means right now. */
 function tug(on:boolean){
   const f=game.fishing;game.tugging=on;if(!on||!f)return;
   if(f.phase==='aim'){if(f.toss()){audio.tool('whoosh',.86);feel(1);update();}}
   else if((f.phase==='got'||f.phase==='none')&&f.t>.5){game.tugging=false;f.again();audio.tool('zip');update();}
 }
 /** Sixteen bulbs, one of them dead. */
 async function lights(){
   if(!game.strand||!world.current)return;try{await piece(()=>import('./Bulbs'));}catch{game.note('No signal. Try that again.');return;}
   if(phase.current==='play'&&game.startHunt()){game.hold=0;audio.tool('click');show('bulbs');}
 }
 function probe(i:number){
   const b=game.wiring?.probe(i);if(!b)return;feel(b==='dead'?3:1);if(b==='hot'){audio.tool('beep',1);window.setTimeout(()=>audio.tool('beep',1.12),110);}else if(b==='cold')audio.tool('clunk',1.3);else{audio.tool('buzz',1.4);audio.tool('beep',.6);}update();
 }
 function swap(){if(!game.lightUp())return;ops.sync();audio.tool('ratchet');audio.tool('snap');for(let i=0;i<8;i++)window.setTimeout(()=>audio.tool('tick',.8+i*.09),90+i*85);window.setTimeout(()=>{audio.tool('cheer');audio.tool('coin');},760);feel(3);update();}
 function unwrap(){if(!game.unwrap())return;audio.tool('squeak',.8);window.setTimeout(()=>audio.tool('coin'),200);feel(2);update();}
 function pet(){if(!game.pet())return;audio.tool('squeak',1.32);window.setTimeout(()=>audio.tool('squeak',1.05),260);feel(1);update();}
 /** Stop and help somebody on the sidewalk. */
 function lend(){const f=helpable();if(!f)return;if(!world.current?.bench){game.note('Coming. Finding my tools');void furnish().then(ok=>{if(ok&&phase.current==='play')lend();}).catch(()=>{});return;}ops.help(f);show('street');}
 const helpable=()=>game.driving||game.boating||game.jam||plain.current?undefined:game.folk.find(f=>!f.done&&distance(f,game.player)<2.7);
 /** The rooms load after the city. Usually they are here long before you reach a door. */
 async function furnish(){
   const w=world.current;if(!w?.furnish)return false;if(w.stage)return true;
   await (window as Window&{__dayShift?:Pack}).__dayShift?.rooms?.();const [m]=await Promise.all([piece(()=>import('./indoors')),wholeKit()]);if(world.current!==w)return false;
   if(!w.stage){w.furnish(m);ops.ready(w.stage!,w.bench!,m.makers);}return true;
 }
 async function goIn(){
   if(!world.current?.furnish)return;
   if(!world.current.stage){game.note('Finding the keys');update();try{if(!await furnish())return;}catch{game.note('No signal. Try the door again.');return;}if(phase.current!=='play'&&phase.current!=='pause')return;}
   game.stop();if(!hired())ops.start();else ops.enter();show('site');
 }
 function begin(){
   // Runs once the city has loaded: story first, then whatever was in progress.
   if(!world.current?.stage)return false;
   world.current.style?.(ops.c.me,ops.c.rank);
   if(ops.start()){show('site');return true;}
   return false;
 }
 /** `free` drops you straight into the city: no story, no first job, board under your arm. */
 function start(free=false){
   (window as Window&{__dayShift?:Pack}).__dayShift?.began?.(free?'roam':'story');
   if(game.newer()){window.location.reload();return;}
   if(audioOn())soundToggle(true);roam.current=free;
   // Whatever you picked up while the city was loading is yours.
   try{const n=Math.min(80,Math.floor(Number(sessionStorage.getItem('day-shift-bolts')))||0);sessionStorage.removeItem('day-shift-bolts');if(n>0){game.data.money+=n;ops.sync();window.setTimeout(()=>{game.note('$'+n+' from the ride in');game.hold=4;},2600);}}catch{}
   if(free){
    if(game.boating)game.dock();const a=game.data;if(!a.owned.includes('deck'))a.owned.push('deck');if(a.ride==='skate')a.ride='foot';if(!hired()&&!a.started.length)a.track='';
    game.call=pinned();game.note(fine()?'Drag to look. Shift to run. V for the van, B for the board.':'Left thumb walks. Drag the right side to look around.');game.hold=6;game.save();setSaved(true);opening.current=false;show('play');return;
   }
   if(!saved){game.note(help);game.save();setSaved(true);}game.call=pinned();
   if(game.log.rally){game.launch(game.log.rally.id,game.log.rally);show('rush');}
   else if(game.log.jam){game.session(game.log.jam);show('jam');}
   else if(game.log.activeGig)startGig(game.log.activeGig);
   else if(game.log.onCall)act('call');
   else if(game.log.onLab)act('lab');
   else if(game.data.current)startJob();
   else{opening.current=true;show('play');}
 }
 function act(action:'practice'|'jam'|'rush'|'lab'|'call'|'leave'|'break'|'resume'|'moves'|'dispatch'|'quit',id=0){
   if(action==='leave'||action==='dispatch'){
    if(game.race||game.jam)game.leave();
    show(action==='leave'?'play':'dispatch');
   }else if(action==='quit')quit();
   else if(action==='resume')show(game.race?'rush':game.jam?'jam':'play');
   else if(action==='break'||action==='moves')show(action);
   else if(action==='jam'||action==='practice'){game.session(undefined,action==='practice');show('jam');}
   else if(action==='rush'){game.launch(id);show('rush');}
   else{
    setTask(action==='call'?game.beginCall():game.beginLab());show(action);
   }
 }
 /** Side work counts toward the license, up to a point. */
 function credit(){ops.sync();ops.study();if(ops.toast){game.note(ops.toast);ops.toast='';}}
 function endTask(type:'call'|'lab'){
   const done=!game.log[type];if(done)credit();
   game.log.onCall=game.log.onLab=false;game.save();setTask(null);
   show(done?'finish':'dispatch');
 }
 function exitJob(){
   if(job?.side){
     const done=game.lastGig===job.id;if(done)credit();
     game.log.activeGig=null;setJob(null);
     show(done?'finish':'dispatch');return;
   }
   game.data.current='';game.save();setJob(null);if(game.win)credit();
   show(game.win?'win':'play');
 }
 function reward(id:string){
   if(game.data.current===id)game.complete(id);
 }
 function talk(id:string){
   if(!id||game.boating)return;
   setSpeaker(id);show('talk');
 }
 function track(id:string){
   if(game.boating)game.note('Finish the lap or dock first');
   else{game.select(id);game.note(game.mission(id).title+' · '+byId[id].district);}
   show('play');
 }
 function travel(){
   if(game.route.length){game.stop();return;}
   if(game.mark)game.guide();
   else if(game.tracking==='place'&&game.nearest&&game.nearest===game.data.track&&!game.objectives.length)talk(game.nearest);
   else if(game.tracking==='call'&&game.call&&distance(ops.call,game.player)<3.4&&!game.driving&&!flatView)goIn();
   else if(game.goal)game.guide();else show('deeds');
   update();
 }
 function after(next:Screen){
   game.win='';game.hold=0;show(next);
 }
 /** The picture inside the white corners. The flat map has no lens, so it hands over the whole screen. */
 function still(){
   blimp.current=!!world.current?.spotted?.();
   const canvas=holder.current?.querySelector('canvas'),w=world.current;if(!canvas||!w||!game.camera)return null;
   const print=w.still?.();if(print)return print;
   // Copy the current frame before the browser lets go of it.
   w.draw(performance.now()/1000,0,false);const copy=document.createElement('canvas');copy.width=canvas.width;copy.height=canvas.height;copy.getContext('2d')!.drawImage(canvas,0,0);return copy;
 }
 function pose(){
   const ride=game.data.ride;game.camera={yaw:flatView?0:-game.look,range:game.driving?(window.innerHeight>window.innerWidth?13:10):game.boating?7.5:ride==='skate'?5.2:4.4,tilt:.1};show('camera');
 }
 function snapped(){
   audio.tool('snap');audio.tool('click',.7);feel(2);const tip=game.stamp();game.deed('photo');if(blimp.current)game.deed('blimp');game.save();if(tip)audio.tool('coin');update();return tip?'New stamp! +$'+tip:'';
 }
 const audioOn=()=>{try{return localStorage.getItem('shaffer-day-shift-sound')!=='off';}catch{return true;}};
 function soundToggle(force?:boolean){
   const on=force===true||!sound;
   try{localStorage.setItem('shaffer-day-shift-sound',on?'on':'off');}catch{}
   if(!on){audio.mute();setSound(false);}
   else if(audio.enable()){audio.update(game,screen);if(!force)audio.play('light');setSound(true);}
 }
 useEffect(()=>{
   const hasSave=game.load();
   ops.load();setSaved(hasSave);
   ops.change=()=>{game.call=pinned();update();};game.call=pinned();
   ops.hooks.skate=()=>{ops.leave();outside();act('practice');};
   ops.sfx=(n,r)=>{audio.tool(n,r);const k=felt[n];if(k&&ops.mode!=='city')feel(k);};ops.babble=who=>audio.babble(who);
   // The practice link respects any interrupted job or timed session.
   const shortcut=()=>{
   if(phase.current!=='title'||frame.current?.querySelector('dialog[open]'))return;
    const gig=window.location.hash.slice(1);
    if(!['tacos','lake','downtown','shop','skate'].includes(gig))return;
    const available=!game.data.current&&!game.boating&&!game.log.rally&&!game.log.onLab&&!game.log.onCall&&!game.log.activeGig;
    if(available&&gig==='skate'){
     setSaved(true);game.session(game.log.jam||undefined,true);show('jam');
    }else if(available&&!game.log.jam){
     setSaved(true);startGig(gig as Activity);
    }else frame.current?.scrollIntoView({block:'center'});
    history.replaceState(history.state,'',location.pathname+location.search);
   };
   shortcut();window.addEventListener('hashchange',shortcut);
   if(auto&&phase.current==='title'){if(auto==='gigs'){setSaved(true);show('dispatch');}else start(auto==='roam');}
   game.feedback=event=>audio.play(event);
   const notice=()=>{
    if(!game.newer())return;
    if(phase.current==='title'){setSaved(game.load());ops.load();}
    else show('old');
   };
   window.addEventListener('storage',notice);window.addEventListener('pageshow',notice);
   return ()=>{window.removeEventListener('hashchange',shortcut);window.removeEventListener('storage',notice);window.removeEventListener('pageshow',notice);game.feedback=()=>{};audio.dispose();};
   // Stable game and audio instances hold the live state, including the active mode.
   // eslint-disable-next-line react-hooks/exhaustive-deps
 },[game,audio]);
 useEffect(()=>{
   if(!open||!holder.current)return;
   const div=holder.current;
   const spill={n:0,at:0},troubles:number[]=[];let shut=0,streets=false,runs=0,snags=0,chip:WebGL2RenderingContext|null=null,tried=0,curtainUp=false,taxi=false,bait=false,passed=-9,drift=0,calm=0,bumped=0,disposed=false,id=0,stamp=0,refresh=0,saveAt=0,old=0,slow=false;
   const before=document.body.style.overflow;
   document.body.style.overflow='hidden';
   const others=Array.from(document.querySelectorAll<HTMLElement>('body > header, body > footer, body > a, [data-shift-guide]'));
   const inert=others.map(el=>el.inert);others.forEach(el=>el.inert=true);
   function surface(){
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');div.replaceChildren(canvas);
    return canvas;
   }
   const walking=()=>game.data.ride==='foot'&&!game.boating;
   const said=(e:unknown)=>String((e as Error)?.message??e).slice(0,80),rest=(ms:number)=>new Promise<void>(done=>{window.setTimeout(done,ms);});
   /** A phone whose graphics gave up before starts out a little lighter, for a day or two. Two quiet minutes earn a step back. */
   const lighter='shaffer-day-shift-lighter';let diet=0;try{localStorage.removeItem('shaffer-day-shift-light');}catch{}try{const q=JSON.parse(localStorage.getItem(lighter)??'null');if(q&&Date.now()-q.at<1.7e8)diet=Math.min(2,Math.max(0,q.n|0));}catch{}
   /** Let go of the graphics right away instead of whenever the browser gets around to it. */
   function drop(){try{world.current?.close();}catch{}world.current=null;try{chip?.getExtension('WEBGL_lose_context')?.loseContext();}catch{}chip=null;}
   /** The last resort. Without 3D there are no rooms to walk into, only the city and its games. */
   function useFlat(why:string){
    if(disposed||slow)return;
    slow=true;runs++;tried=performance.now();plain.current=true;game.call=null;drop();
    const lay=()=>void piece(()=>import('./flat'),true).then(({flat})=>{if(disposed||!slow)return;setFlat(true);setTrouble(why);world.current=flat(surface(),game);curtainUp=streets=true;world.current.draw(0,.01,false);setReady(true);window.dispatchEvent(new Event('day-shift-playing'));}).catch(()=>{if(!disposed&&slow)window.setTimeout(lay,1500);});lay();
   }
   /** Something took the 3D away. Phones do that when they are hot, short on memory, or off answering a text. Build it all
    * again and carry on, a little lighter if it keeps happening. */
   function again(why:string){
    if(disposed||slow)return;console.warn('Day Shift builds the city again: '+why);
    const now=performance.now();troubles.push(now);while(now-troubles[0]>150000)troubles.shift();runs++;snags=0;
    if(troubles.length>5){useFlat(why);return;}
    if(troubles.length>1&&diet<2){diet++;try{localStorage.setItem(lighter,JSON.stringify({n:diet,at:Date.now()}));}catch{}}
    const room=ops.mode!=='city';drop();curtainUp=streets=false;setReady(false);
    if(room){ops.favor=null;ops.finale=false;ops.leave();opening.current=true;show('play');}else if(game.camera||phase.current==='fish'||phase.current==='bulbs')show('play');
    const go=()=>{if(disposed||slow)return;if(document.hidden)document.addEventListener('visibilitychange',go,{once:true});else void setup();};
    window.setTimeout(go,[300,700,1500,2600,4000][troubles.length-1]);
   }
   /** The way back from the flat map. */
   rebuild.current=()=>{if(disposed||!slow)return;slow=false;tried=performance.now();plain.current=false;troubles.length=0;game.call=pinned();drop();curtainUp=streets=false;setFlat(false);setTrouble('');setReady(false);void setup();};
   /** A room that is still being set up keeps its door shut. If that takes longer than a blink, say so. */
   function door(open:boolean,now:number){if(open){if(shut){shut=0;setKnock(false);}}else if(!shut)shut=now;else if(now-shut>140)setKnock(true);}
   /** One bad frame is not the end of the world. A whole row of them is. */
   function snag(e:unknown){if(!snags++)console.error('Day Shift dropped a frame',e);if(snags>24)again('frame: '+said(e));}
   async function setup(){
    if(typeof WebGL2RenderingContext==='undefined'){useFlat('no WebGL 2 here');return;}
    const run=++runs,gone=()=>disposed||slow||run!==runs;
    try{
     const canvas=surface();
     // Listening from the first moment on. A phone can change its mind while the streets are still going up.
     canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!gone())again('the phone took the graphics back');},{once:true});
     const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'}) as WebGL2RenderingContext|null;
     if(!gl||gl.isContextLost()){again('no graphics right now');return;}
     chip=gl;
     // The streets go up while the people are still on their way.
     const people=loadKit();people.catch(()=>{});const {renderCity}=await piece(()=>import('./scene'),true);
     // Let the loading screen paint before the city takes over the main thread.
     await new Promise<void>(done=>requestAnimationFrame(()=>window.setTimeout(done,40)));
     // The story starts in a room, so that player waits for the room. Everyone else gets the city now.
     const inside=opening.current&&(!hired()||!!ops.c.active&&ops.c.active.beat!=='meet');
     if(gone())return;const built=await renderCity(canvas,game,people,diet,inside);if(gone()){try{built.close();}catch{}return;}
     world.current=built;
     // A hot phone needs a while to mix all that paint. Let it. If it takes forever, the door opens anyway.
     const mix=()=>Promise.race([Promise.resolve(built.warm?.()),rest(50000)]).then(()=>{if(!gone())streets=true;});
     let indoors=false;
     if(inside){
      for(let n=0;;n++)try{await furnish();break;}catch(e){if(gone()||n>30)throw e;await rest(1200);}
      if(gone())return;indoors=begin();opening.current=false;
      for(let n=0;indoors&&n<280&&built.show?.(ops.mode==='bench'?'bench':'site',0)===false;n++){await rest(25);if(gone())return;}
     }
     if(!indoors){await mix();if(gone())return;}
     // Somebody may still be skating on the loading screen. Wait for them at the door.
     const gate=(window as Window&{__dayShiftGate?:Promise<void>}).__dayShiftGate;if(gate){window.dispatchEvent(new Event('day-shift-built'));await gate;if(gone())return;}
     curtainUp=true;
     if(!indoors){try{built.draw(0,.01,false);}catch(e){snag(e);}if(opening.current)begin();opening.current=false;}
     // The rooms download right away. Building them takes a moment you would feel on a board, so that waits until you stand still or get close to somebody who needs you.
     if(!inside){let tries=0;const calm=()=>{const w=world.current;if(gone()||w!==built||w.stage)return;
       if(!tries++)void Promise.all([(window as Window&{__dayShift?:Pack}).__dayShift?.rooms?.(),import('./indoors'),orderKit()]).catch(()=>{});
       const p=game.player,soon=game.idle>.45||distance(ops.call,p)<24||game.folk.some(f=>!f.done&&distance(f,p)<15);
       if(tries>1&&soon&&!game.skate.airborne)void furnish().catch(()=>{});else window.setTimeout(calm,450);};window.setTimeout(calm,700);}
     window.dispatchEvent(new Event('day-shift-playing'));
     world.current.style?.(ops.c.me,ops.c.rank);world.current.board?.(game.log.goals.length);setReady(true);setFlat(false);
     if(diet)window.setTimeout(()=>{if(gone())return;try{if(diet>1)localStorage.setItem(lighter,JSON.stringify({n:diet-1,at:Date.now()}));else localStorage.removeItem(lighter);}catch{}},120000);
     // The streets get ready while you pick out a hat.
     if(indoors)void mix().catch(()=>{});
    }catch(e){if(gone())return;console.error('Day Shift could not start in 3D',e);again('start: '+said(e));}
   }
   function draw(now:number){
    if(disposed)return;
    id=requestAnimationFrame(draw);
    const dt=Math.min(.1,(now-(stamp||now))/1000);stamp=now;
    // Nothing moves until you can see it.
    if(!world.current||!curtainUp||document.hidden)return;
    // Out the door before the streets are done? Hold on a second.
    if(ops.mode==='city'){door(streets,now);if(!streets)return;}
    const mode=phase.current;
    pad.read(frame.current,!['play','jam','rush','site','fish'].includes(mode)||mode==='site'&&!!ops.panel,game.driving&&mode==='play',game.data.ride==='skate'&&(mode==='play'||mode==='jam'));
    if(game.stale&&mode!=='old'){show('old');return;}
    if(mode==='site'&&world.current.show){
     const down=(a:string,b:string)=>Number(pressed.current.has(a)||pressed.current.has(b));
     ops.stick={x:joy.current.x+pad.x+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),z:joy.current.z+pad.z+down('KeyS','ArrowDown')-down('KeyW','ArrowUp')};if(pad.rx||pad.ry)world.current.stage?.orbit(pad.rx*dt*1.7,pad.ry*dt*1.1);ops.run=!!down('ShiftLeft','ShiftRight');
     if(ops.tick(dt,now/1000)||now-refresh>140){update();refresh=now;}
     audio.scene(ops.mode==='bench'?'work':ops.where==='hq'?'shop':'site',game.rain);
     if(ops.stage)for(const l of ops.stage.falls.splice(0))audio.boot(ops.stage.ground,l.force,l.skid);
     if(ops.mode==='city'){outside();return;}
     if(phase.current==='site'){try{door(world.current.show(ops.mode==='bench'?'bench':'site',dt),now);snags=0;}catch(e){snag(e);}}
     return;
    }
    if(mode==='phone'||mode==='street'){
     if(ops.mode!=='city')show('site');else if(curtain())return;else if(!ops.panel&&!ops.talk){game.call=pinned();show('play');if(ops.toast){game.note(ops.toast);ops.toast='';}}
     else if(ops.tick(dt,now/1000)||now-refresh>240){update();refresh=now;}
    }
 if(mode==='fish'&&game.fishing){
     const f=game.fishing,was=f.phase,part=Math.floor(f.reel*22),e=f.step(dt,game.tugging);
     if(e==='splash'){world.current.plunk?.();audio.tool('splash');feel(1);}
     else if(e==='clunk'){audio.tool('clunk');feel(3);}
     else if(e==='got'){game.land();ops.sync();audio.tool('splash');audio.tool(f.catch?.rare?'cheer':'great');audio.tool('coin');feel(3);game.tugging=false;}
     else if(e==='lost'){audio.tool('bad');feel(1);game.tugging=false;}
     else if(f.phase==='pull'&&Math.floor(f.reel*22)>part)audio.tool('ratchet',.8+f.reel*.6);
     if(f.phase!==was)update();
    }
    if(mode==='play'||mode==='jam'||mode==='rush'){
     const down=(a:string,b:string)=>Number(pressed.current.has(a)||pressed.current.has(b));
     if(mode==='rush')game.raceTick(dt);
     else {
       if((pad.rx||pad.ry)&&game.data.ride!=='skate')game.orbit(pad.rx*dt*2.7,pad.ry*dt*1.5);
       const x=joy.current.x+pad.x+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
       const z=joy.current.z+pad.z+down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
       const theta=slow?0:game.viewAngle;game.run=!!down('ShiftLeft','ShiftRight');game.hand=game.driving&&(slide.current||!!down('Space','Space'));
       const skating=game.data.ride==='skate',pace=skating?game.skate.tempo(dt):1;game.compass=slow;
       if(skating)feelBoard(now);
       const way=!skating?{x:x*Math.cos(theta)-z*Math.sin(theta),z:x*Math.sin(theta)+z*Math.cos(theta)}:game.skate.lock?{x,z}:game.heading(x,z);
       game.tick(dt*pace,way.x,way.z);
       if(game.data.ride==='skate')reactions(now/1000);
       if(game.driving&&!game.route.length){const w=game.wheel;if(w.landed>.12){audio.crash(Math.min(1,w.landed*.9),true);feel(3);}if(w.hit>.12&&now-bumped>140){bumped=now;audio.crash(w.hit);feel(w.hit>.4?3:2);}
        // Hang time and long slides get announced. Nobody asked, but still.
        if(w.landed>.62)stunt(w.landed.toFixed(1)+' seconds of air',w.landed>1.05?'The ladder left without you':w.landed>.8?'Everything in the back is now in the front':'Shocks are tax deductible',Math.round(w.landed*14));
        if(w.hit>.3)drift=0;else if(w.slip>.5&&Math.abs(w.pace)>4.5){drift+=dt;calm=0;}else if(drift&&(calm+=dt)>.35){if(drift>1.5)stunt(drift.toFixed(1)+' second slide',drift>3.2?'The tires are now a memory':drift>2.2?'Parallel parking, but louder':'That’s one way to turn',Math.min(20,Math.round(drift*5)));drift=0;}
       }else drift=0;
       if(featAt.current&&now>featAt.current){featAt.current=0;setFeat(null);}
       game.lifts.on=!slow&&(!hired()||ops.c.day>1||ops.c.worked);
       if(!taxi&&game.driving&&!game.log.lifts.n&&!game.lifts.ride&&game.hold<=0&&game.lifts.offers.some(o=>distance(o,game.player)<52)){taxi=true;game.note('Somebody thinks you’re a taxi. Pull up next to them.');game.hold=5;}
       if(!bait&&!slow&&walking()&&!game.log.fish.length&&game.hold<=0&&banks().some(b=>distance(b,game.player)<15)){bait=true;game.note('See the sign with the magnet? People throw things in that water.');game.hold=5;}
       if(game.lifts.ride!==riding.current){riding.current=game.lifts.ride;if(riding.current){game.hold=0;audio.tool('thud');audio.tool('good');feel(2);}}
       if(world.current.paid?.length&&now>wonAt.current-3000){const lift=world.current.paid.shift()!;wonAt.current=now+4200;setWon({id:++bannerId.current,lift});audio.tool('coin');audio.tool(lift.stars>4?'cheer':lift.stars>2?'good':'bad');feel(2);ops.sync();}
       else if(game.earned.length&&now>wonAt.current){const d=game.earned.shift()!;wonAt.current=now+3600;setWon({id:++bannerId.current,d});audio.tool('great');audio.tool('coin');feel(2);ops.sync();}
       else if(wonAt.current&&now>wonAt.current){wonAt.current=0;setWon(null);}
       if(game.peeled){
        game.peeled=0;const n=game.log.tape.length;audio.tool('zip');audio.tool('coin');ops.sync();
        game.note(texts[n]??'Pink tape. That’s '+n+' of '+tape.length+'.');if(texts[n])game.hold=5;
        if(n===tape.length){ops.set(earn(ops.c,'pink'));audio.tool('cheer');}
       }
     }
     if(now-saveAt>850){game.save();saveAt=now;}
     if(game.win)show('win');
     else if(game.race?.finished||game.jam?.left===0)show('finish');
     if(now-refresh>(mode==='play'?110:58)){update();refresh=now;game.helped=ops.c.helped.length;}
    }
    audio.update(game,['old','break'].includes(mode)?'pause':mode==='jam'||mode==='finale'||mode==='fish'||mode==='bulbs'?'play':mode);
    const live=['play','fish','bulbs','rush','jam','win','finish','camera','street','finale'].includes(mode)||mode==='kit'&&!!game.camera;
    if(live&&ops.mode==='city'||now-old>700){
     // On a break, the room you are in stays on the screen.
     const w=world.current,outdoors=ops.mode==='city'||!w.show;
     try{if(outdoors)w.draw(now/1000,live?dt:0,false);else w.show!(ops.mode==='bench'?'bench':'site');snags=0;}catch(e){snag(e);old=now;return;}
     // Only the picture can bring the city down. A sound that will not play is just a quiet moment.
     if(outdoors){for(const l of w.falls?.splice(0)??[])audio.boot(l.on,l.force,l.skid,game.wet);for(const h of w.honks?.splice(0)??[]){audio.horn(h.pitch,0,.13/(1+h.far/7));audio.horn(h.pitch,.26,.13/(1+h.far/7));}for(const f of w.fuss?.splice(0)??[])audio.fuss(f.kind,f.force);for(const k of w.knocks?.splice(0)??[]){audio.knock(k.kind,k.force);if(k.far)game.deed('kick');if(k.first){spill.n++;spill.at=now;game.deed('mess');if(k.kind==='flamingo')game.deed('flamingo');}}
      if(spill.n&&now-spill.at>1500){if(spill.n>=4){const tip=spill.n*2;game.data.money+=tip;ops.sync();game.note(spill.n+' things down. A tourist got it on video. +$'+tip);ops.sfx('coin');}spill.n=0;}}
     old=now;
    }
   }
   /** The right stick is a thumb on the board, and so is the space bar. */
   function feelBoard(now:number){
    rightStick.push(pad.rx*62,pad.ry*62,now);
    rightStick.tick(now);spaceBar.tick(now);
   }
   /** Sound, camera shake, neighbors and the big words, all from one list. */
   function reactions(t:number){
    for(const f of game.skate.fx.splice(0)){
     const fans=world.current?.react?.(f,t)??0;
     // One person is an audience. Two is a crowd. This is Los Angeles, so they tip.
     if(fans&&t-passed>9){passed=t;const tip=Math.min(60,fans*f.power*2);game.data.money+=tip;ops.sync();game.note(fans>1?fans+' people saw that. They threw money. +$'+tip:'Somebody saw that. They threw money. +$'+tip);audio.tool('coin');}
     feel(f.kind==='slam'?3:['rail','pop','late','grab'].includes(f.kind)?1:2);
     if(f.kind==='slam'){audio.tool('thud');audio.tool('clunk',.8);}
     else if(f.kind==='bump')audio.tool('clunk',.7+.05*f.power);
     else if(f.kind==='over'&&f.power>2){audio.tool('great');if(f.text==='the van')flash('VAN GAP','You jumped the company van');else flash('TRAFFIC HOP','You jumped over '+f.text+'. It was moving.');}
     else if(f.kind==='bank'&&f.power>=3){
      const words=['','','','Nice line','Solid','Filthy','Unreal','Illegal','Legendary'];
      flash(words[Math.min(8,f.power)],Number(f.text).toLocaleString()+' points');if(f.power>=5)audio.tool('cheer');else audio.tool('great');
     }
    }
    for(const g of game.won.splice(0)){
     flash('$'+g.pay,g.text);audio.tool('coin');const deck=decks.find(d=>d.at===game.log.goals.length);
     if(deck){world.current?.board?.(game.log.goals.length);game.note('New board: '+deck.name);}
    }
    if(coach(game)){audio.tool('good');game.save();}
   }
   function down(e:KeyboardEvent){
    if(frame.current?.querySelector("dialog[open]"))return;
    if(e.metaKey||e.altKey||e.ctrlKey||['job','old','call','lab'].includes(phase.current)||phase.current==='camera'&&e.code!=='Escape')return;
    const k=e.code,m=phase.current;
    if(m==='phone'){if(k==='Escape'){e.preventDefault();ops.panel=null;}return;}
    if(m==='fish'){const el=e.target as HTMLElement;if(k==='Escape'||k==='KeyP'){e.preventDefault();show('play');}else if(k==='Space'||k==='KeyE'||k==='Enter'){if(el?.closest?.('button')?.matches(':focus-visible')&&!/fish-(big|main)/.test(el.className))return;e.preventDefault();if(!e.repeat)tug(true);}return;}
    if(m==='bulbs'){if(k==='Escape'||k==='KeyP'){e.preventDefault();show('play');}return;}
    if(m==='finale'){if(k==='Escape'){e.preventDefault();show('play');}return;}
    if(m==='street'){if(k==='Space'||k==='KeyE'||k==='Enter'){e.preventDefault();if(!e.repeat)ops.next();}return;}
    if(m==='site'){
     if(k==='Escape'||k==='KeyP'){e.preventDefault();show('pause');return;}
     if(ops.panel)return;
     if(k==='Space'||k==='KeyE'||k==='Enter'){if((e.target as HTMLElement)?.closest?.('button')?.matches(':focus-visible'))return;e.preventDefault();if(e.repeat)return;if(ops.talk||ops.card)ops.next();else ops.actions[0]?.run();return;}
     if(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','ShiftLeft','ShiftRight'].includes(k)){e.preventDefault();pressed.current.add(k);}
     return;
    }
    if(k==='Space'&&!((m==='jam'||m==='play')&&game.data.ride==='skate')&&(e.target as HTMLElement)?.closest?.('button,a')?.matches(':focus-visible'))return;
    const back=k==='KeyP'||k==='Escape';
    if(m==='rush'){
     if(!['ArrowLeft','ArrowRight','KeyA','KeyD','Space'].includes(k)&&!back)return;
     e.preventDefault();if(e.repeat)return;
     if(back)act('break');
     else if(k==='Space'){if(game.race?.boost())game.feedback('boost');}
     else game.race?.steer(k==='ArrowLeft'||k==='KeyA'?-1:1);
     return;
    }
    if(['break','finish','dispatch','moves'].includes(m)){
     if(back){e.preventDefault();act(m==='moves'||m==='break'?'resume':'leave');}
     return;
    }
    if(m==='jam'&&back){e.preventDefault();act('break');return;}
    if((m==='play'||m==='jam')&&game.data.ride==='skate'){
     if(k==='KeyY'){e.preventDefault();if(!e.repeat)game.pushBoard();return;}
     if(k==='KeyC'||k==='KeyQ'||k==='Comma'||k==='Period'||(k==='KeyE'&&(game.jam||game.speed>.8||game.skate.airborne||game.skate.balancing||!game.nearest&&!helpable()&&distance(ops.call,game.player)>=3.4))){
       e.preventDefault();if(e.repeat)return;
       if(k==='KeyC')game.changeStance();
       else game.skate.direct(k==='KeyQ'||k==='Comma'?1:-1,game.jump);
       return;
     }
     if(k==='KeyZ'||k==='KeyX'){game.skate.lean=k==='KeyZ'?-1:1;return;}
     if(k==='KeyG'){
       // The arrows say which hand goes where. Hold it to stretch it out.
       e.preventDefault();if(e.repeat)return;const p=pressed.current,x=Number(p.has('KeyD')||p.has('ArrowRight'))-Number(p.has('KeyA')||p.has('ArrowLeft')),y=Number(p.has('KeyS')||p.has('ArrowDown'))-Number(p.has('KeyW')||p.has('ArrowUp')),dir=flick(x*40,y*40)||2;
       if(!(x||y)||!game.skate.near(game.player,game.data.angle,game.jump,game.speed)||!game.skate.call(dir,game.player,game.data.angle,game.jump,game.speed))game.skate.grab(dir);return;
     }
     if(['Digit1','Digit2','Digit3','Digit4','KeyF','KeyR','KeyT'].includes(k)){
       e.preventDefault();if(e.repeat)return;
       if(k==='KeyF')game.skate.toggleManual(e.shiftKey?-1:1);
       else if(k==='KeyR'&&game.jam)game.resetLine(undefined,true);
       else if(k==='KeyT'&&game.jam?.practice)game.resetLine((game.jam.mark+1)%rails.length,true);
       else if(k.startsWith('Digit'))game.skate.setMode(Number(k.slice(-1))-1);
       return;
     }
     // Hold space to crouch, let go to pop. The letters flip, now or late.
     if(k==='Space'){e.preventDefault();if(!e.repeat)spaceBar.press(0,0,performance.now(),e.shiftKey);return;}
     const index=tricks.findIndex(t=>'Key'+t.key===k);
     if(index>=0){e.preventDefault();if(!e.repeat){const now=performance.now(),load=spaceBar.on?spaceBar.load(now):.25;spaceBar.cancel();game.jumpNow(trickIndex(index,e.shiftKey,game.skate.switched),load);}return;}
    }
    if(m==='play'&&k==='KeyG'&&!game.boating){e.preventDefault();if(!e.repeat)show('dispatch');return;}
    if(!['Escape','KeyP','KeyE','KeyV','KeyM','KeyB','KeyH','KeyF','KeyW','KeyA','KeyS','KeyD','Space','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','ShiftLeft','ShiftRight'].includes(k))return;
    if(m!=='play'&&m!=='jam'&&k!=='Escape'&&k!=='KeyP'&&k!=='KeyM')return;
    e.preventDefault();if(e.repeat)return;
    if(k==='Escape'||k==='KeyP'){
     if(m==='win')after('play');else show(m==='play'?'pause':ops.mode!=='city'?'site':'play');
    }else if(k==='KeyM'&&(m==='play'||m==='map'))show(m==='map'?'play':'map');
    else if(m==='play'||m==='jam'){
     if(m==='jam'&&['KeyB','KeyV','KeyE','KeyM'].includes(k))return;
     if(k==='KeyV')van();
     else if(k==='KeyB')game.board();
     else if(k==='KeyE'){if(helpable())lend();else if(game.gift)unwrap();else if(game.bank&&world.current?.equip&&distance(ops.call,game.player)>=3.4)void cast();else if(game.strand&&!slow&&distance(ops.call,game.player)>=3.4)void lights();else if(world.current?.furnish&&!game.driving&&!game.boating&&distance(ops.call,game.player)<3.4)goIn();else if(game.nearest)talk(game.nearest);else pet();}
     else if(k==='KeyH')honk();
     else if(k==='KeyF'){if(m==='play')pose();}
     else if(k==='Space'&&!game.driving)game.jumpNow();
     else pressed.current.add(k);
    }
   }
   function up(e:KeyboardEvent){pressed.current.delete(e.code);if(['Space','KeyE','Enter'].includes(e.code))game.tugging=false;if(e.code==='Space')spaceBar.lift(performance.now());if(e.code==='KeyG')game.skate.release();if(e.code==='KeyZ'||e.code==='KeyX')game.skate.lean=0;}
   function persist(){release();game.save();}
   function hide(){if(!document.hidden&&slow&&performance.now()-tried>45000){rebuild.current();return;}if(document.hidden){persist();if(['play','site'].includes(phase.current))show('pause');else if(['jam','rush'].includes(phase.current))show('break');}}
   window.addEventListener('keydown',down);window.addEventListener('keyup',up);
   window.addEventListener('pagehide',persist);window.addEventListener('blur',persist);
   document.addEventListener('visibilitychange',hide);
   if(!frame.current?.contains(document.activeElement))frame.current?.focus({preventScroll:true});
   void setup();id=requestAnimationFrame(draw);
   return ()=>{
    disposed=true;cancelAnimationFrame(id);persist();drop();rebuild.current=()=>{};
    div.replaceChildren();document.body.style.overflow=before;others.forEach((el,i)=>el.inert=inert[i]);
    window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);
    window.removeEventListener('pagehide',persist);window.removeEventListener('blur',persist);
    document.removeEventListener('visibilitychange',hide);
   };
   // The simulation, input refs and audio instances stay live across dialogs.
   // eslint-disable-next-line react-hooks/exhaustive-deps
 },[open,game,audio]);
 /** Bench work: the pointer is your hand. Letting go always counts, even when the step moved on under the finger. */
 function hand(e:PointerEvent<HTMLDivElement>,kind:'press'|'drag'|'release'){
   const b=world.current?.bench,run=b?.run,busy=phase.current!=='site'||ops.mode!=='bench'||!!ops.talk,held=grab.current;
   if(kind==='press'){
     // A primary touch means no other finger is down, so an old one was lost.
     if(!run||busy||held&&!e.isPrimary)return;
     grab.current={id:e.pointerId,run};try{e.currentTarget.setPointerCapture(e.pointerId);}catch{}
   }else if(held?.id!==e.pointerId)return;
   if(kind==='release')grab.current=null;
   if(!b||!run||grab.current&&grab.current.run!==run||kind==='release'&&held?.run!==run||busy&&kind==='drag')return;
   const r=e.currentTarget.getBoundingClientRect();b[kind](b.at((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2));
 }
 const grab=useRef<{id:number;run:object}|null>(null);
 const working=()=>phase.current==='site'&&ops.mode==='bench';
 function touch(e:PointerEvent<HTMLDivElement>,kind:'press'|'drag'|'release'){if(working()||grab.current)hand(e,kind);else look(e);}
 /** A tap on the world: walk there, talk to them, get in the van. */
 function poke(x:number,y:number){
   if(phase.current==='site'){const r=holder.current?.getBoundingClientRect();if(r)ops.tap((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);return;}
   if(game.data.ride==='skate'||!world.current||!['play','jam'].includes(phase.current))return;
   const p=world.current.pick(x,y);
   if(!p)return;
   const close=places.find(loc=>distance(door(loc.id),p)<1.55);
   if(close&&game.nearest===close.id)talk(close.id);
   else if(!game.driving&&!game.boating&&distance(p,game.data.van)<2.25&&game.canBoard)game.toggleRide();
   else game.go(close&&!game.boating?door(close.id):p);
 }
 const a=game.data,near=game.nearest,person=game.mission(speaker),ride=a.ride,goal=game.goal;
 const current=byId[a.track],hasBoard=a.owned.includes('deck');
 const locked=speaker==='downtown'&&!game.hallReady;
 const jobs=Object.fromEntries(order.map(id=>[id,id==='downtown'&&!game.hallReady?'Finish the other ten stops':(a.started.includes(id)?'Resume · ':'')+game.mission(id).title]));
 const mapProps={route:screen==='map'?preview:game.route,...game.player,angle:a.angle,van:a.van,active:a.track,completed:a.completed,visited:a.visited,notes:jobs,water:flatView?[]:banks(),extras:[...(game.mark?[game.mark]:[]),...game.objectives,...(ops.call.job?[ops.call]:[])],folk:flatView?[]:[...game.folk.filter(f=>!f.done).map(f=>({x:f.x,z:f.z,name:f.favor.name})),...(game.driving&&!game.lifts.ride?game.lifts.offers.map(o=>({x:o.x,z:o.z,name:o.who.name,wants:'needs a ride'})):[])],onSelect:track,onExit:()=>show('play')};
 const district=near?byId[near].district:streetAt(game.player.x,game.player.z)?.name||places.reduce((u,v)=>distance(u,game.player)<distance(v,game.player)?u:v).district;
 const atDoor=distance(ops.call,game.player)<3.4,friend=helpable();
 // Nobody stops to chat in the middle of a line.
 const rolling=ride==='skate'&&(game.speed>2.2||game.skate.airborne||game.skate.balancing);
 const nav=goal&&Math.atan2(goal.x-game.player.x,game.player.z-goal.z);
 const done=a.completed.length,playing=screen==='play'&&ready;
 const free=screen==='jam'&&ready;
 const resumable=a.current?'Resume '+game.mission(a.current).title:game.log.activeGig?'Resume '+gigs[game.log.activeGig].title:game.log.onCall?'Resume Trouble Call':game.log.onLab?'Resume Field Lab':game.log.rally?'Resume van rally':game.log.jam?(game.log.jam.practice?'Resume free skate':'Resume street skate'):'';
 const feedback=(event:Parameters<typeof audio.play>[0])=>audio.play(event);
 const meter=<div className={s.progress} aria-label={done+' of 11 stops complete'}>{order.map(id=><i key={id} data-done={a.completed.includes(id)}/>)}</div>;
 // Everything there is to finish, for the phone.
 const progress:[string,number,number][]=[['Five star jobs',Object.values(ops.c.best).filter(n=>n===5).length,calls.length],['Code book pages',ops.c.known.length,pages.length],['Found in walls',ops.c.loot.length,loot.length],['Milo’s skate list',game.log.goals.length,skateList.length],['Neighbors helped',ops.c.helped.length,favors.length],['City stops',done,order.length],['Pink tape peeled',game.log.tape.length,tape.length],['Ramps jumped in the van',game.log.air.length,ramps.length],['The LA list',game.log.list.length,deeds.length],['Strings of lights',game.log.strings.length,strands.length],['Things fished out',game.log.fish.length,catches.length],['Postcard stamps',a.photos.length,places.length],['Shop upgrades',ops.c.upgrades.length,upgrades.length],['Outfits',ops.c.outfits.length,outfits.length]];
 const close=<button type="button" className={s.close} aria-label="Close" onClick={()=>show(ops.mode==='city'?'play':'site')}><X/></button>;
 const kind=job&&tasks[job.id].type;
 const ActivityPanel=job?.stash.activity&&activities[job.stash.activity];
 const play=()=>show('play'),back=()=>show(ops.mode==='city'?'play':'site');
 const openDesk=()=>{release();if(phase.current!=='title')game.save();setDesk(true);};
 return <div ref={frame} className={s.frame} tabIndex={-1} style={palette} data-open={open} role={open?'dialog':'region'} aria-modal={open||undefined} aria-label="Day Shift LA game">
  {desk&&<SaveDesk game={game} close={()=>setDesk(false)}/>}
  {!open&&<div className={s.cover}>
   <button className={s.back+" "+s.saves} onClick={openDesk}><Cloud size={17}/> Game saves</button>
   <Link href="/games/" prefetch={false} className={s.back}><ChevronLeft size={17}/> Arcade</Link>
   <div className={s.headline}>
    <span className={s.logo}><Logo/></span>
    <h1 className="sc-display">Day Shift <em>LA</em></h1>
    <p>{saved&&ops.c.seen.includes('me')?(resumable||'Day '+ops.c.day+' · '+ranks[ops.c.rank].name)+' · $'+a.money.toLocaleString():'Fix homes, drive the van, skate to work and earn your own electrical license.'}</p>
    <div className={s.row}><button className={s.primary} data-start="story" onClick={()=>start()}><Play fill="currentColor" size={18}/>{saved&&hired()?'Continue':'Play now'}</button>
     <button data-roam="" data-start="roam" onClick={()=>start(true)}><Compass size={19}/>Free roam</button>
     {!resumable&&!game.boating&&<button data-start="gigs" onClick={()=>{setSaved(true);show('dispatch');}}><Radio size={17}/>Side gigs</button>}
     <Link href="/games/night-shift/" prefetch={false}>Night Shift <ArrowRight size={17}/></Link></div>
    <small>{game.saving?'Autosaves in this browser':'Storage unavailable · Keep this page open'}</small>
   </div>
  </div>}
  {open&&<>
   <div ref={holder} className={s.world} onPointerDown={e=>touch(e,'press')} onPointerMove={e=>touch(e,'drag')} onPointerUp={e=>touch(e,'release')} onPointerCancel={e=>touch(e,'release')} onLostPointerCapture={e=>touch(e,'release')} onWheel={wheel} onContextMenu={e=>e.preventDefault()}/>
   {screen==='site'&&ready&&<OpsView ops={ops} progress={progress} pause={()=>show('pause')}/>}
   {screen==='site'&&ready&&ops.mode==='site'&&!ops.talk&&!ops.card&&!ops.panel&&<div className={s.stick} aria-label="Drag to move" onPointerDown={stick} onPointerMove={stick} onContextMenu={e=>e.preventDefault()}><i ref={ring}/><span ref={knob}/></div>}
   {(!ready&&['play','jam','rush','site'].includes(screen)||knock&&ready)&&<Loading share={.98} say={knock&&ready&&screen==='site'?ops.mode==='bench'?'Getting your tools out':'Unlocking the door':undefined}/>}
   {(playing||free)&&ride==='skate'&&<SkateSurface game={game}/>}
   {playing&&<>
    <div className={s.hud}>
     <button className={s.goal} data-skate={ride==='skate'} onClick={travel}>
      {goal&&<Navigation2 fill="currentColor" style={{transform:'rotate('+nav+'rad)'}}/>}
      <span><small data-num={game.boating||!!goal&&(!ops.c.worked||!!ops.c.active||game.tracking!=='call'||!!game.mark||!!game.lifts.ride&&game.driving)}>{game.boating?'Swan race · '+a.lapTime.toFixed(1)+'s':!goal&&!hired()?<><i>{district} · </i>{clock(game.hour)}</>:<><i>Day {ops.c.day} · </i>{ops.c.worked&&!ops.c.active&&game.tracking==='call'&&!game.mark&&!(game.lifts.ride&&game.driving)?'Done for today':goal?Math.round(distance(goal,game.player))+' m':ranks[ops.c.rank].name}</>}</small><em>{goal?.name||nextDeed(game)?.title||'Explore LA'}</em></span>
      <b>{game.route.length?'Stop':!goal?'List':game.mark?'Go':near&&near===a.track&&game.tracking==='place'&&!game.objectives.length?'Talk':'Go'}</b>
     </button>
     <div className={s.tools}>
      <button aria-label="Pause" onClick={()=>show('pause')}><Pause size={20} fill="currentColor"/></button>
     </div>
    </div>
    {ride!=='skate'&&<button className={s.wallet} data-under={game.hold>0?Math.min(2,Math.max(0,Math.ceil(game.message.length/23)-2)):0} onClick={()=>show('kit')} aria-label={'Gear and van shop, $'+a.money+(a.lunchBoost?' · '+Math.ceil(a.lunchBoost)+' seconds of faster running':'')}><span>${a.money.toLocaleString()}{a.lunchBoost>0&&<small>+20% · {Math.ceil(a.lunchBoost)}s</small>}</span></button>}
    {ride!=='skate'&&!flatView&&!game.boating&&hired()&&<button className={s.phone} aria-label="Phone" data-new={!ops.c.active&&!ops.c.worked} onClick={()=>show('phone')}><Phone/></button>}
    {won?.d&&<DeedDone key={won.id} deed={won.d} left={deeds.length-game.log.list.length}/>}
    {won?.lift&&<LiftDone key={won.id} paid={won.lift} rating={game.log.lifts.stars/Math.max(1,game.log.lifts.n)}/>}
    {game.lifts.ride&&<LiftChip ride={game.lifts.ride}/>}
    {feat&&!won&&ride==='van'&&<div key={feat.id} className={s.feat} role="status"><b className="sc-display">{feat.title}</b><span>{feat.sub} <em>+${feat.pay}</em></span></div>}
    {ride!=='skate'&&<button className={s.mini} aria-label="City map" onClick={()=>show('map')}><MapBook {...mapProps} mini/><span>{district}</span></button>}
    {(game.hold>0||!game.saving)&&(ride!=='skate'||!game.skate.airborne&&!game.skate.chain)&&<div key={game.message} className={s.toast} data-low={!!game.lifts.ride} role="status">{game.hold>0?game.message:'Storage unavailable · Keep this tab open'}</div>}
   </>}
   {(playing||free)&&<>
    {ride==='skate'&&!flatView&&<SkateMeter game={game} banner={banner}/>}
    {flatView&&<button className={s.redo} onClick={()=>rebuild.current()}><b>This is the backup map</b><span>The 3D city stopped. Tap here to bring it back.</span>{trouble&&<small>{trouble}</small>}</button>}
    <div className={s.stick} aria-label="Drag to move" onPointerDown={stick} onPointerMove={stick} onContextMenu={e=>e.preventDefault()}><i ref={ring}/><span ref={knob}/></div>
    {ride==='skate'&&<SkateControls game={game} off={free?undefined:()=>{game.board();update();}} list={()=>act('moves')}/>}
    {!free&&!rolling&&<div className={s.actions} data-skate={ride==='skate'}>
     {!game.boating&&!game.driving&&!flatView&&atDoor&&<button className={s.talk} onClick={goIn}><DoorOpen/>{ops.call.job?'Knock':'Go inside'}</button>}
     {!friend&&!atDoor&&!flatView&&!!game.bank&&<button className={s.talk} onClick={()=>void cast()}><Magnet/>Magnet fish</button>}
     {!friend&&!atDoor&&!flatView&&!game.bank&&!!game.strand&&<button className={s.talk} onClick={()=>void lights()}><Lightbulb/>Fix the lights</button>}
     {!friend&&!flatView&&game.gift&&<button className={s.talk} onClick={unwrap}><Gift/>Open the present</button>}
     {!friend&&!atDoor&&!game.gift&&!game.bank&&!game.strand&&!flatView&&game.petable&&(game.idle>.9||game.petting>0)&&<button className={s.talk} data-soft="" disabled={game.petting>0} onClick={pet}><PawPrint/>Pet Pancake</button>}
     {friend&&!atDoor&&<button className={s.talk} onClick={lend}><MessageCircle/>Help {friend.favor.name}</button>}
     {near&&!game.boating&&!atDoor&&!friend&&<button className={s.talk} onClick={()=>talk(near)}><MessageCircle/>Talk to {tasks[near].who}</button>}
     {ride!=='skate'&&<div>{game.boating?<button onClick={()=>{game.dock();update();}}><Anchor/><span>Dock</span></button>:<>
      {hasBoard&&!game.driving&&<button onClick={()=>{game.board();update();}}><Board/><span>Skate</span></button>}
      {!game.driving&&<button onClick={()=>game.jumpNow()}><MoveUp/><span>Jump</span></button>}
      {game.driving&&<button aria-label="Hold to slide" onPointerDown={e=>{slide.current=true;try{e.currentTarget.setPointerCapture(e.pointerId);}catch{}}} onPointerUp={()=>{slide.current=false;}} onPointerCancel={()=>{slide.current=false;}} onLostPointerCapture={()=>{slide.current=false;}} onContextMenu={e=>e.preventDefault()}><Tornado/><span>Slide</span></button>}
      {game.driving&&<button onClick={honk}><Megaphone/><span>Honk</span></button>}
      <button onClick={()=>{van();update();}}><Truck/><span>{game.driving?'Park':game.canBoard?'Drive':'Van'}</span></button>
     </>}</div>}
    </div>}
   </>}
   {['phone','street'].includes(screen)&&ready&&<OpsView ops={ops} progress={progress} pause={()=>show('pause')}/>}
   {screen==='finale'&&ready&&<Finale game={game} c={ops.c} done={play}/>}
   {screen==='old'&&<div className={s.shade}><section className={s.panel}>
    <h2 className="sc-display">Newer save found</h2><p>Your game was played in another tab. Reopen the latest save to keep that progress.</p>
    <div className={s.row}><button autoFocus className={s.primary} onClick={()=>window.location.reload()}>Load latest save</button></div></section></div>}
   {(free||screen==='rush'&&ready||['dispatch','break','moves','finish'].includes(screen))&&<Bonus game={game} screen={screen} act={act} openDesk={openDesk} startGig={startGig}/>}
   {screen==='lab'&&task&&<FieldLab seed={task.seed} initial={task.text} onFeedback={feedback} onChange={(text,solved)=>game.study(text,solved)} onExit={()=>endTask('lab')} onWin={()=>endTask('lab')}/>}
   {screen==='call'&&task&&<TroubleCall seed={task.seed} initial={task.text} onFeedback={feedback} onChange={(text,solved)=>game.fix(text,solved)} onExit={()=>endTask('call')} onWin={()=>endTask('call')}/>}
   {screen==='camera'&&game.camera&&<Postcard shot={game.camera} place={near?byId[near].name:district} stamps={a.photos.length+' of 11 stamps'} hint={near?a.photos.includes(near)?'Got this one':'New stop!':'Stand by a landmark'} time={clock} hour={game.hour} raining={game.rain>.4} plain={flatView} posing={ride==='foot'&&!game.boating} still={still} onSnap={snapped} done={play}/>}
   {screen==='fish'&&<Fish game={game} tug={tug} done={play}/>}
   {screen==='bulbs'&&<Bulbs game={game} probe={probe} swap={swap} done={play}/>}
   {screen==='kit'&&<div className={s.shade} data-panel="kit"><Kit game={game} shot={game.camera?.van?game.camera:null} change={()=>{ops.sync();update();}} horn={id=>audio.tune(id)} done={play}/></div>}
   {screen==='map'&&<MapBook {...mapProps} mini={false}/>}
   {screen==='job'&&job&&(ActivityPanel?
    <ActivityPanel seed={job.stash.seed} initial={job.stash.text} onFeedback={feedback} onExit={exitJob} onWin={exitJob}
      onChange={(text,solved)=>{
        if(job.side)game.updateGig(job.stash,text,solved);
        else if(game.data.mini[job.id]===job.stash){
          if(solved)reward(job.id);
          else{job.stash.text=text;game.save();}
        }
      }}/>:
    typeof kind==='number'?
    <GridLab onFeedback={feedback} level={kind} practice={false} location={byId[job.id].district} seed={job.stash.seed} initial={job.stash.board}
     onBoard={(board,solved)=>{job.stash.board=board;if(solved)reward(job.id);else game.save();}}
     onSolve={()=>{reward(job.id);exitJob();}} onExit={exitJob}/>:
    <SideJobs onFeedback={feedback} onPad={note=>audio.playPad(note)} kind={kind as JobKind} seed={job.stash.seed} initial={job.stash.text}
     onChange={text=>{job.stash.text=text;const type=kind as JobKind;const state=restore(type,job.stash.seed,text);
      if(state.step===totals[type]){
       setResult(state.score);game.log.scores[job.id]=Math.max(game.log.scores[job.id]||0,state.score);reward(job.id);
      }else game.save();}}
     onWin={()=>{reward(job.id);exitJob();}} onExit={exitJob}/>)}
   {['talk','pause','win','deeds'].includes(screen)&&<div className={s.shade} data-panel={screen}>
    <section className={s.panel} role="dialog" aria-modal="true" aria-labelledby="conversation">
     {screen==='talk'&&<>
      {close}<div className={s.tag}><MessageCircle size={16}/>{person.who} · {byId[speaker].district}</div>
      <h2 id="conversation" className="sc-display">{person.title}</h2>
      <p>{locked?'Opening night is almost here. Help the crew at the other ten stops, then come back for the big switch-on. '+done+' of 10 ready.':person.pitch}</p>
      <div className={s.row}><button autoFocus className={s.primary} onClick={()=>{
       if(locked){show('map');return;}
       game.accept(speaker);startJob();
      }}>{locked?'City map':a.started.includes(speaker)?'Resume':person.verb}{!locked&&' · $'+(a.completed.includes(speaker)?15:person.pay)} <ArrowRight size={18}/></button>
      <button onClick={play}>Later</button></div>
     </>}
     {screen==='pause'&&<>
      {close}<div className={s.tag}>Day {ops.c.day} · {ranks[ops.c.rank].name} · ${a.money.toLocaleString()}</div>
      <h2 id="conversation" className="sc-display">On break</h2>
      <div className={s.menu}>
       <button data-main="" autoFocus onClick={back}><Play fill="currentColor"/>Resume</button>
       {flatView&&<button onClick={()=>{back();rebuild.current();}}><Zap/>Bring back the 3D city</button>}
       {ops.mode==='city'&&<><button onClick={()=>show('map')}><MapPinned/>Map</button>
       {!game.boating&&!flatView&&(hired()?<button onClick={()=>show('phone')}><Phone/>Phone</button>:<button onClick={goIn}><DoorOpen/>Start the story</button>)}
       {!game.boating&&<button onClick={()=>show('dispatch')}><Radio/>Side gigs</button>}
       {(ride==='skate'||hasBoard)&&<button onClick={()=>act('moves')}><BookOpen/>Skate list</button>}
       <button onClick={()=>show('deeds')}><ListChecks/>LA list {game.log.list.length}/{deeds.length}</button>
       <button onClick={()=>show('kit')}><Backpack/>Gear and van</button>
       <button onClick={pose}><Camera/>Camera</button></>}
       <button aria-pressed={sound} onClick={()=>soundToggle()}>{sound?<Volume2/>:<VolumeX/>}{sound?'Sound on':'Sound off'}</button>
       {a.completed.includes('station')&&<button aria-pressed={a.companion} onClick={()=>{a.companion=!a.companion;game.save();update();}}><PawPrint/>{a.companion?'Leave Pancake home':'Bring Pancake'}</button>}
       {a.completed.includes('downtown')&&<button onClick={()=>{a.night=!a.night;game.save();back();}}>{a.night?<Sun/>:<Moon/>}{a.night?'Play by day':'Play at night'}</button>}
       <button onClick={openDesk}><Cloud/>Game saves</button>
       <button onClick={quit}><LogOut/>{game.saving?'Save and exit':'Back to title'}</button>
      </div>
      <p>{ops.mode==='city'?'Drag anywhere on the left to move. Tap a street to walk there. The blue pin is today’s job.':'Tap something to walk over and use it. On the workbench, your finger is your hand.'}</p>
      <small>{done} of 11 city stops · {a.visited.length} places visited · {game.saving?'Saved in this browser.':'Storage unavailable. Closing this tab can lose progress.'}</small>
     </>}
     {screen==='deeds'&&<>{close}<DeedList game={game} done={play}/></>}
     {screen==='win'&&<>
      <div className={s.tag}><Zap size={18} fill="currentColor"/>{done}/11 jobs · ${a.money}</div>
      <h2 id="conversation" className="sc-display">{done===11?'LA lights up!':'Job complete'}</h2>
      {result!==null&&game.win in game.log.scores&&<p>Style {result}/100 · Best {game.log.scores[game.win]}/100</p>}
      <p>{game.message}{game.win==='echo'?' · Best lap '+a.lap.toFixed(1)+'s':''}</p>{meter}
      <p>{game.win==='station'?'Pancake can join you on walks and skate runs now. Choose whether to bring her in Pause.':done===11?'Opening night is a hit. Explore the lights or switch back to daytime from Pause.':current?'Next up at '+current.name+' in '+current.district+'. Or pick your own stop.':'Pick your next stop.'}</p>
      <div className={s.row}>
       <button autoFocus className={s.primary} onClick={()=>after('play')}>Keep playing <ArrowRight size={18}/></button>
       <button onClick={()=>after('map')}><Compass size={18}/>Map</button>
       {done===11?<Link href="/games/night-shift/" prefetch={false}>Night Shift</Link>:<button onClick={()=>after('kit')}>Gear</button>}
      </div>
     </>}
    </section>
   </div>}
  </>}
 </div>;
}
