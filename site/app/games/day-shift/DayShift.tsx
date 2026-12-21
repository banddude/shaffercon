'use client';

import {useEffect,useReducer,useRef,useState,type CSSProperties,type PointerEvent} from 'react';
import Link from 'next/link';
import {ArrowRight,Backpack,Camera,Check,Cloud,ChevronLeft,Compass,Footprints,MapPinned,MessageCircle,MoveUp,Radio,Navigation2,Pause,Play,Truck,Volume2,VolumeX,X,Zap} from 'lucide-react';
import {ink,paint} from '../night-shift/view';
import {CityAudio} from './cityAudio';
import {Adventure} from './adventure';
import {rails} from './rails';
import SaveDesk from './SaveDesk';
import {SkateControls,SkateMeter} from './SkateHUD';
import {tricks,trickIndex} from './skate';
import Bonus,{type Extra} from './Bonus';
import TroubleCall from './TroubleCall';
import FieldLab from './FieldLab';
import Lunch from './Lunch';
import ChargeOps from './ChargeOps';
import Bender from './Bender';
import SwitchLab from './SwitchLab';
import GridLab from '../night-shift/GridLab';
import {gear,gigs,tasks,order,type Activity,type Stash,door} from './cityGame';
import {distance,path,type Point} from './travel';
import {places,byId,streetAt} from './cityMap';
import SideJobs,{type JobKind} from './SideJobs';
import {totals,restore} from './jobLogic';
import MapBook from './MapBook';
import {flat} from './flat';
import s from './city.module.css';

const activities={tacos:Lunch,lake:ChargeOps,shop:Bender,downtown:SwitchLab};
const palette={
 '--arc-ink':ink(paint.edge),'--arc-edge':ink(paint.steel),'--arc-white':ink(paint.white),
 '--arc-blue':ink(paint.blue),'--arc-gold':ink(paint.gold),'--arc-mint':ink(paint.mint),'--arc-hot':ink(paint.hot)
} as CSSProperties;
type Screen=Extra|'old'|'title'|'play'|'map'|'talk'|'job'|'pause'|'kit'|'win'|'camera';
type World={draw:(t:number,dt:number,intro:boolean)=>void;pick:(x:number,y:number)=>Point|null;close:()=>void};
const zero=()=>({x:0,z:0});
const help='Drag to run or tap a street. Use the map to pick a job.';

export default function DayShift(){
 const [game]=useState(()=>new Adventure()),[audio]=useState(()=>new CityAudio());
 const [screen,setScreen]=useState<Screen>('title'),[saved,setSaved]=useState(false);
 const [ready,setReady]=useState(false),[sound,setSound]=useState(false);
 const [desk,setDesk]=useState(false);
 const [flatView,setFlat]=useState(false);
 const [,update]=useReducer((n:number)=>n+1,0);
 const phase=useRef<Screen>('title'),world=useRef<World|null>(null);
 const holder=useRef<HTMLDivElement>(null),frame=useRef<HTMLDivElement>(null),knob=useRef<HTMLSpanElement>(null);
 const pressed=useRef(new Set<string>()),joy=useRef(zero()),finger=useRef(-1);
 const [speaker,setSpeaker]=useState('shop');
 const [job,setJob]=useState<{id:string;stash:Stash;side?:boolean}|null>(null);
 const [receipt,setReceipt]=useState('');
 const open=screen!=='title';
 const [task,setTask]=useState<{seed:number;text?:string}|null>(null);
 const [preview,setPreview]=useState<Point[]>([]);
 const [result,setResult]=useState<number|null>(null);
 function unstick(e?:PointerEvent<HTMLDivElement>){
   if(e&&e.pointerId!==finger.current)return;
   joy.current=zero();finger.current=-1;
   if(knob.current)knob.current.style.transform='';
 }
 function release(){
   pressed.current.clear();unstick();game.skate.charging=false;game.skate.lean=0;
 }
 function show(mode:Screen){
   if(mode!=='camera')game.camera=null;
   if(mode==='map'){
     const g=game.goal;
     setPreview(game.route.length?[...game.route]:g&&!game.boating?path(game.player,g,game.driving):[]);
   }
   release();phase.current=mode;setScreen(mode);
   if(!['play','rush','jam','old'].includes(mode)){
    if(!game.race&&!game.jam)game.stop();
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
 function start(){
   if(game.newer()){window.location.reload();return;}
   if(!saved){game.note(help);game.save();setSaved(true);}
   if(game.log.rally){game.launch(game.log.rally.id,game.log.rally);show('rush');}
   else if(game.log.jam){game.session(game.log.jam);show('jam');}
   else if(game.log.activeGig)startGig(game.log.activeGig);
   else if(game.log.onCall)act('call');
   else if(game.log.onLab)act('lab');
   else startJob();
 }
 function act(action:'practice'|'jam'|'rush'|'lab'|'call'|'leave'|'break'|'resume'|'moves'|'dispatch'|'quit',id=0){
   if(action==='leave'||action==='dispatch'){
    if(game.race||game.jam)game.leave();
    show(action==='leave'?'play':'dispatch');
   }else if(action==='quit'){setReady(false);show('title');}
   else if(action==='resume')show(game.race?'rush':game.jam?'jam':'play');
   else if(action==='break'||action==='moves')show(action);
   else if(action==='jam'||action==='practice'){game.session(undefined,action==='practice');show('jam');}
   else if(action==='rush'){game.launch(id);show('rush');}
   else{
    setTask(action==='call'?game.beginCall():game.beginLab());show(action);
   }
 }
 function endTask(type:'call'|'lab'){
   const done=!game.log[type];
   game.log.onCall=game.log.onLab=false;game.save();setTask(null);
   show(done?'finish':'dispatch');
 }
 function exitJob(){
   if(job?.side){
     const done=game.lastGig===job.id;
     game.log.activeGig=null;setJob(null);
     show(done?'finish':'dispatch');return;
   }
   game.data.current='';game.save();setJob(null);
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
   if(game.nearest&&game.nearest===game.data.track&&!game.objectives.length)talk(game.nearest);
   else if(game.goal)game.guide();else show('map');
   update();
 }
 function after(next:Screen){
   game.win='';game.hold=0;show(next);
 }
 function capture(){
   const canvas=holder.current?.querySelector('canvas');
   if(!canvas||!world.current||!game.camera)return;
   try{
    // Copy the current frame synchronously, before WebGL releases its back buffer.
    world.current.draw(performance.now()/1000,0,false);
    const card=document.createElement('canvas');
    card.width=canvas.width;card.height=canvas.height;
    const ctx=card.getContext('2d')!;
    ctx.drawImage(canvas,0,0);
    const size=Math.min(card.width/19,card.height/13),pad=size*.62;
    ctx.fillStyle=ink(paint.edge);
    ctx.fillRect(0,card.height-size*2.48,card.width,size*2.5);
    ctx.fillStyle=ink(paint.gold);ctx.font='bold '+size*.54+'px sans-serif';
    ctx.fillText('DAY SHIFT LA   /   SHAFFER',pad,card.height-size*1.56);
    ctx.fillStyle=ink(paint.white);ctx.font='bold '+size+'px sans-serif';
    ctx.fillText(near?byId[near].name:district,pad,card.height-pad,card.width-pad*2);
    const link=document.createElement('a');
    link.download='day-shift-'+(near||'la')+'.png';link.href=card.toDataURL('image/png');link.click();
    const tip=game.stamp();
    setReceipt(tip?'New stamp! +$'+tip:'Postcard ready');update();
   }catch{setReceipt('Can’t export this image. Try a screenshot.');}
 }
 function soundToggle(){
   if(sound){audio.mute();setSound(false);}
   else if(audio.enable()){audio.update(game,screen);audio.play('light');setSound(true);}
 }
 useEffect(()=>{
   const hasSave=game.load();
   setSaved(hasSave);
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
   game.feedback=event=>audio.play(event);
   const notice=()=>{
    if(!game.newer())return;
    if(phase.current==='title')setSaved(game.load());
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
   let disposed=false,id=0,stamp=0,refresh=0,saveAt=0,old=0,slow=false;
   const before=document.body.style.overflow;
   document.body.style.overflow='hidden';
   const others=Array.from(document.querySelectorAll<HTMLElement>('body > header, body > footer, body > a, [data-shift-guide]'));
   const inert=others.map(el=>el.inert);others.forEach(el=>el.inert=true);
   function surface(){
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');div.replaceChildren(canvas);
    return canvas;
   }
   function useFlat(){
    if(disposed||slow)return;
    slow=true;setFlat(true);world.current?.close();world.current=flat(surface(),game);
    world.current.draw(0,.01,false);setReady(true);
   }
   async function setup(){
    if(typeof WebGL2RenderingContext==='undefined'){useFlat();return;}
    const timer=window.setTimeout(useFlat,14000);
    try{
     const canvas=surface();
     if(!canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})){useFlat();return;}
     const {renderCity}=await import('./scene');
     if(disposed||slow)return;
     world.current=renderCity(canvas,game);
     world.current.draw(0,.01,false);setReady(true);setFlat(false);
     canvas.addEventListener('webglcontextlost',useFlat,{once:true});
    }catch{useFlat();}
    finally{window.clearTimeout(timer);}
   }
   function draw(now:number){
    if(disposed)return;
    id=requestAnimationFrame(draw);
    const dt=Math.min(.1,(now-(stamp||now))/1000);stamp=now;
    if(!world.current||document.hidden)return;
    const mode=phase.current;
    if(game.stale&&mode!=='old'){show('old');return;}
    if(mode==='play'||mode==='jam'||mode==='rush'){
     const down=(a:string,b:string)=>Number(pressed.current.has(a)||pressed.current.has(b));
     if(mode==='rush')game.raceTick(dt);
     else {
       const x=joy.current.x+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
       const z=joy.current.z+down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
       const theta=slow||game.skate.lock?0:game.viewAngle;
       game.tick(dt,x*Math.cos(theta)-z*Math.sin(theta),x*Math.sin(theta)+z*Math.cos(theta));
     }
     if(now-saveAt>850){game.save();saveAt=now;}
     if(game.win)show('win');
     else if(game.race?.finished||game.jam?.left===0)show('finish');
     if(now-refresh>(mode==='play'?110:58)){update();refresh=now;}
    }
    audio.update(game,['old','break'].includes(mode)?'pause':mode==='jam'?'play':mode);
    if(['play','rush','jam','win','finish','camera'].includes(mode)||now-old>700){
     try{world.current.draw(now/1000,dt,false);}catch{useFlat();}
     old=now;
    }
   }
   function down(e:KeyboardEvent){
    if(frame.current?.querySelector("dialog[open]"))return;
    if(e.metaKey||e.altKey||e.ctrlKey||['job','old','call','lab'].includes(phase.current)||phase.current==='camera'&&e.code!=='Escape')return;
    const k=e.code,m=phase.current;
    if(k==='Space'&&!((m==='jam'||m==='play')&&game.data.ride==='skate')&&(e.target as HTMLElement)?.closest('button,a')?.matches(':focus-visible'))return;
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
     if(k==='KeyC'||k==='KeyQ'||k==='Comma'||k==='Period'||(k==='KeyE'&&(game.jam||!game.nearest))){
       e.preventDefault();if(e.repeat)return;
       if(k==='KeyC')game.changeStance();
       else game.skate.direct(k==='KeyQ'||k==='Comma'?1:-1,game.jump);
       return;
     }
     if(k==='KeyZ'||k==='KeyX'){game.skate.lean=k==='KeyZ'?-1:1;return;}
     if(['Digit1','Digit2','Digit3','Digit4','KeyF','KeyR','KeyT'].includes(k)){
       e.preventDefault();if(e.repeat)return;
       if(k==='KeyF')game.skate.toggleManual(e.shiftKey?-1:1);
       else if(k==='KeyR'&&game.jam)game.resetLine();
       else if(k==='KeyT'&&game.jam?.practice)game.resetLine((game.jam.mark+1)%rails.length);
       else if(k.startsWith('Digit'))game.skate.setMode(Number(k.slice(-1))-1);
       return;
     }
     const index=k==='Space'?0:tricks.findIndex(t=>'Key'+t.key===k);
     if(index>=0){e.preventDefault();if(!e.repeat)game.jumpNow(trickIndex(index,e.shiftKey,game.skate.switched));return;}
    }
    if(m==='play'&&k==='KeyG'&&!game.boating){e.preventDefault();if(!e.repeat)show('dispatch');return;}
    if(!['Escape','KeyP','KeyE','KeyV','KeyM','KeyB','KeyW','KeyA','KeyS','KeyD','Space','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(k))return;
    if(m!=='play'&&m!=='jam'&&k!=='Escape'&&k!=='KeyP'&&k!=='KeyM')return;
    e.preventDefault();if(e.repeat)return;
    if(k==='Escape'||k==='KeyP'){
     if(m==='win')after('play');else show(m==='play'?'pause':'play');
    }else if(k==='KeyM'&&(m==='play'||m==='map'))show(m==='map'?'play':'map');
    else if(m==='play'||m==='jam'){
     if(m==='jam'&&['KeyB','KeyV','KeyE','KeyM'].includes(k))return;
     if(k==='KeyV')game.toggleRide();
     else if(k==='KeyB')game.board();
     else if(k==='KeyE')talk(game.nearest);
     else if(k==='Space')game.jumpNow();
     else pressed.current.add(k);
    }
   }
   function up(e:KeyboardEvent){pressed.current.delete(e.code);if(e.code==='KeyZ'||e.code==='KeyX')game.skate.lean=0;}
   function persist(){release();game.save();}
   function hide(){if(document.hidden){persist();if(phase.current==='play')show('pause');else if(['jam','rush'].includes(phase.current))show('break');}}
   window.addEventListener('keydown',down);window.addEventListener('keyup',up);
   window.addEventListener('pagehide',persist);window.addEventListener('blur',persist);
   document.addEventListener('visibilitychange',hide);
   if(!frame.current?.contains(document.activeElement))frame.current?.focus({preventScroll:true});
   void setup();id=requestAnimationFrame(draw);
   return ()=>{
    disposed=true;cancelAnimationFrame(id);persist();world.current?.close();world.current=null;
    div.replaceChildren();document.body.style.overflow=before;others.forEach((el,i)=>el.inert=inert[i]);
    window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);
    window.removeEventListener('pagehide',persist);window.removeEventListener('blur',persist);
    document.removeEventListener('visibilitychange',hide);
   };
   // The simulation, input refs and audio instances stay live across dialogs.
   // eslint-disable-next-line react-hooks/exhaustive-deps
 },[open,game,audio]);
 function touch(e:PointerEvent<HTMLDivElement>){
   if(!world.current||!['play','jam'].includes(phase.current))return;
   const p=world.current.pick(e.clientX,e.clientY);
   if(!p)return;
   if(game.jam){if(!game.skate.lock)game.go(p);return;}
   const close=places.find(loc=>distance(door(loc.id),p)<1.55);
   if(close&&game.nearest===close.id)talk(close.id);
   else if(!game.driving&&!game.boating&&distance(p,game.data.van)<2.25&&game.canBoard)game.toggleRide();
   else game.go(close&&!game.boating?door(close.id):p);
 }
 function stick(e:PointerEvent<HTMLDivElement>){
   if(e.type==='pointerdown'){
    if(finger.current!==-1)return;
    finger.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);
   }
   if(finger.current!==e.pointerId)return;
   const box=e.currentTarget.getBoundingClientRect(),r=box.width*.33;
   const x=e.clientX-box.x-box.width/2,z=e.clientY-box.y-box.height/2;
   const scale=Math.max(r,Math.hypot(x,z));
   joy.current={x:x/scale,z:z/scale};
   if(knob.current)knob.current.style.transform='translate('+x*r/scale+'px,'+z*r/scale+'px)';
 }
 const a=game.data,near=game.nearest,person=game.mission(speaker),ride=a.ride,goal=game.goal;
 const current=byId[a.track],hasBoard=a.owned.includes('deck');
 const locked=speaker==='downtown'&&!game.hallReady;
 const jobs=Object.fromEntries(order.map(id=>[id,id==='downtown'&&!game.hallReady?'Finish the other ten stops':(a.started.includes(id)?'Resume · ':'')+game.mission(id).title]));
 const mapProps={route:screen==='map'?preview:game.route,...game.player,angle:a.angle,van:a.van,active:a.track,completed:a.completed,visited:a.visited,notes:jobs,extras:game.objectives,onSelect:track,onExit:()=>show('play')};
 const district=near?byId[near].district:streetAt(game.player.x,game.player.z)?.name||places.reduce((u,v)=>distance(u,game.player)<distance(v,game.player)?u:v).district;
 const nav=goal&&Math.atan2(goal.x-game.player.x,game.player.z-goal.z);
 const done=a.completed.length,playing=screen==='play'&&ready;
 const free=screen==='jam'&&ready;
 const resumable=a.current?'Resume '+game.mission(a.current).title:game.log.activeGig?'Resume '+gigs[game.log.activeGig].title:game.log.onCall?'Resume Trouble Call':game.log.onLab?'Resume Field Lab':game.log.rally?'Resume van rally':game.log.jam?(game.log.jam.practice?'Resume free skate':'Resume street skate'):'';
 const feedback=(event:Parameters<typeof audio.play>[0])=>audio.play(event);
 const meter=<div className={s.progress} aria-label={done+' of 11 stops complete'}>{order.map(id=><i key={id} data-done={a.completed.includes(id)}/>)}</div>;
 const close=<button type="button" className={s.close} aria-label="Back to city" onClick={()=>show('play')}><X/></button>;
 const kind=job&&tasks[job.id].type;
 const ActivityPanel=job?.stash.activity&&activities[job.stash.activity];
 const play=()=>show('play');
 const openDesk=()=>{release();if(phase.current!=='title')game.save();setDesk(true);};
 const mute=<button type="button" aria-label={sound?'Mute':'Turn sound on'} aria-pressed={sound} onClick={soundToggle}>{sound?<Volume2/>:<VolumeX/>}</button>;
 return <div ref={frame} className={s.frame} tabIndex={-1} style={palette} data-open={open} role={open?'dialog':'region'} aria-modal={open||undefined} aria-label="Day Shift LA game">
  {desk&&<SaveDesk game={game} close={()=>setDesk(false)}/>}
  {!open&&<div className={s.cover}>
   <button className={s.back+" "+s.saves} onClick={openDesk}><Cloud size={17}/> Game saves</button>
   <Link href="/games/" prefetch={false} className={s.back}><ChevronLeft size={17}/> Arcade</Link>
   <div className={s.headline}>
    <div className={s.tag}><Zap fill="currentColor" size={17}/> Shaffer Construction</div>
    <h1 className="sc-display">Day Shift <em>LA</em></h1>
    <p>{saved? (resumable||district)+' · '+done+'/11 jobs · $'+a.money:'Drive the van, find Pancake and get the lights on for opening night.'}</p>
    {saved&&meter}
    <div className={s.row}><button className={s.primary} onClick={start}><Play fill="currentColor" size={18}/>{saved?'Continue':'Play now'}</button>
     {!resumable&&!game.boating&&<button onClick={()=>{setSaved(true);show('dispatch');}}><Radio size={17}/>Side gigs</button>}
     <Link href="/games/night-shift/" prefetch={false}>Night Shift <ArrowRight size={17}/></Link></div>
    <small>{game.saving?'Autosaves in this browser':'Storage unavailable · Keep this page open'}</small>
   </div>
  </div>}
  {open&&<>
   <div ref={holder} className={s.world} onPointerDown={touch}/>
   {!ready&&['play','jam','rush'].includes(screen)&&<div role="status" className={s.loading}><Zap/> Opening Los Angeles…</div>}
   {playing&&<>
    <div className={s.hud}>
     <button className={s.mini} aria-label="City map" onClick={()=>show('map')}><MapBook {...mapProps} mini/><span>{district}</span></button>
     <div className={s.tools}>
      <button className={s.wallet} onClick={()=>show('kit')} aria-label={'Gear shop, $'+a.money+(a.lunchBoost?' · '+Math.ceil(a.lunchBoost)+' seconds of faster running':'')}><Backpack size={19}/><span>${a.money}{a.lunchBoost>0&&<small className={s.boost}>+20% · {Math.ceil(a.lunchBoost)}s</small>}</span></button>
      {!game.boating&&<button className={s.radio} aria-label="Side gigs" onClick={()=>show('dispatch')}><Radio size={18}/><span>Gigs</span></button>}
      {mute}
      <button aria-label="Pause"  onClick={()=>show('pause')}><Pause size={19} fill="currentColor"/></button>
     </div>
     <button className={s.goal} onClick={travel}>
      {goal&&<Navigation2 size={21} fill="currentColor" style={{transform:'rotate('+nav+'rad)'}}/>}
      <span><small>{game.boating?'Swan race · '+a.lapTime.toFixed(1)+'s':(done+'/11 · '+(game.mission(a.track)?.title||'Free roam'))}</small>{goal?.name||'Explore LA'}</span>
      <b>{game.route.length?'Stop':!goal?'Map':near&&near===a.track&&!game.objectives.length?'Talk':'Go'}</b>
     </button>
    </div>
    {(game.hold>0||!game.saving)&&<div className={s.toast} role="status">{game.hold>0?game.message:'Storage unavailable · Keep this tab open'}</div>}
   </>}
   {(playing||free)&&<>
    {ride==='skate'&&<><SkateMeter game={game}/><SkateControls game={game}/></>}
    <div className={s.stick} aria-label="Drag to move" onPointerDown={stick} onPointerMove={stick} onPointerUp={unstick} onPointerCancel={unstick} onLostPointerCapture={unstick}><span ref={knob}/></div>
    {!free&&<div className={s.actions} data-skate={ride==='skate'}>
     {!free&&near&&!game.boating&&<button className={s.talk} onClick={()=>talk(near)}><MessageCircle size={19}/>Talk to {tasks[near].who}</button>}
     <div>{game.boating?<button onClick={()=>{game.dock();update();}}>Dock</button>:<>
      {hasBoard&&!game.driving&&<button onClick={()=>game.board()}><Footprints/>{ride==='skate'?'Walk':'Skate'}</button>}
      {ride!=='skate'&&!game.driving&&<button onClick={()=>game.jumpNow()}><MoveUp/>Jump</button>}
      <button onClick={()=>{game.toggleRide();update();}}><Truck/>{game.driving?'Park':game.canBoard?'Drive':'Call van'}</button>
     </>}</div>
    </div>}
   </>}
   {screen==='old'&&<div className={s.shade}><section className={s.panel}>
    <h2 className="sc-display">Newer save found</h2><p>Your game was played in another tab. Reopen the latest save to keep that progress.</p>
    <div className={s.row}><button autoFocus className={s.primary} onClick={()=>window.location.reload()}>Load latest save</button></div></section></div>}
   {(free||screen==='rush'&&ready||['dispatch','break','moves','finish'].includes(screen))&&<Bonus game={game} screen={screen} act={act} openDesk={openDesk} startGig={startGig} canRotate={!flatView}/>}
   {screen==='lab'&&task&&<FieldLab seed={task.seed} initial={task.text} onFeedback={feedback} onChange={(text,solved)=>game.study(text,solved)} onExit={()=>endTask('lab')} onWin={()=>endTask('lab')}/>}
   {screen==='call'&&task&&<TroubleCall seed={task.seed} initial={task.text} onFeedback={feedback} onChange={(text,solved)=>game.fix(text,solved)} onExit={()=>endTask('call')} onWin={()=>endTask('call')}/>}
   {screen==='camera'&&game.camera&&<div className={s.camera}>
    <div className={s.row}><span>{near?byId[near].name:district}<small>{a.photos.length}/11 stamps · {near?(a.photos.includes(near)?'Stamped':'New stop!'):'Stand by a neighbor for a stamp'}</small></span>
     <button aria-label="Close camera" onClick={play}><X size={18}/></button></div>
    <div className={s.lens}>
     {receipt&&<span role="status">{receipt}</span>}
     {!flatView&&<>
      <label>Angle<input type="range" min="-180" max="180" defaultValue="0" onChange={e=>{if(game.camera)game.camera.yaw=+e.target.value*Math.PI/180;}}/></label>
      <label>Distance<input type="range" min="3" max="14" step=".1" defaultValue="6" onChange={e=>{if(game.camera)game.camera.range=+e.target.value;}}/></label>
     </>}
     <div className={s.row}><button autoFocus className={s.primary} onClick={capture}><Camera size={20}/>Save postcard</button><button onClick={play}>Done</button></div>
    </div>
   </div>}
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
   {['talk','pause','kit','win'].includes(screen)&&<div className={s.shade} data-panel={screen}>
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
      {close}<div className={s.tag}>{district} · {flatView?'2D':'3D'}</div>
      <h2 id="conversation" className="sc-display">On break</h2>
      <p>{done}/11 jobs · {a.visited.length} stops visited · ${a.money}</p>{meter}
      {hasBoard&&<p>Best skate line · {a.bestLine} pts. Use the Tail and Nose pads. Tap again in midair for a clean catch.</p>}
      <p>Move with the stick, tap or WASD. E to talk, V for the van, B to skate, Space to jump. Pick a stop on the map and tap Go to get there.</p>
      <div className={s.row}><button autoFocus className={s.primary} onClick={play}><Play size={17}/>Resume</button>
       <button onClick={()=>show('map')}><MapPinned size={18}/>Map</button>
       {!game.boating&&<button onClick={()=>show('dispatch')}><Radio size={18}/>Side gigs</button>}
       {ride==='skate'&&<button onClick={()=>act('moves')}>Trick book</button>}
       <button onClick={()=>show('kit')}><Backpack size={18}/>Gear</button>
       {mute}
       <button onClick={openDesk}><Cloud size={18}/>Game saves</button>
       <button onClick={()=>{setReceipt('');game.camera={yaw:0,range:6};show('camera');}}><Camera size={18}/>Postcards · {a.photos.length}/11</button>
       {a.completed.includes('station')&&<button aria-pressed={a.companion} onClick={()=>{a.companion=!a.companion;game.save();update();}}>{a.companion?'Leave Pancake home':'Bring Pancake'}</button>}
       {a.completed.includes('downtown')&&<button onClick={()=>{a.night=!a.night;game.save();play();}}>{a.night?'Play by day':'Play at night'}</button>}
       <button onClick={()=>{setReady(false);show('title');}}>{game.saving?'Save & exit':'Back to title'}</button>
      </div><small>{game.saving?'Progress saved in this browser.':'Storage unavailable. Closing this tab can lose progress.'}</small>
     </>}
     {screen==='kit'&&<>
      {close}<div className={s.tag}>Your cash · ${a.money}</div>
      <h2 id="conversation" className="sc-display">Gear shop</h2>
      {gear.map(g=><button className={s.gear} key={g.id} disabled={a.owned.includes(g.id)||a.money<g.cost} onClick={()=>{game.buy(g.id);update();}}>
       <span>{g.name}<small>{g.detail}</small></span>{a.owned.includes(g.id)?<Check/>:'$'+g.cost}
      </button>)}
      <div className={s.row}><button autoFocus className={s.primary} onClick={play}>Back to LA <ArrowRight size={17}/></button></div>
     </>}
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
