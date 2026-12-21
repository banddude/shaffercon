'use client';

import {useEffect,useReducer,useRef,useState,type CSSProperties,type PointerEvent} from 'react';
import Link from 'next/link';
import {ArrowRight,Backpack,Camera,Check,ChevronLeft,Compass,Footprints,MapPinned,MessageCircle,MoveUp,Navigation2,Pause,Play,Truck,Volume2,VolumeX,X,Zap} from 'lucide-react';
import {ink,paint} from '../night-shift/view';
import {Shift} from '../night-shift/game';
import {NightAudio} from '../night-shift/audio';
import GridLab from '../night-shift/GridLab';
import {City,gear,tasks,order,type Stash,door} from './cityGame';
import {distance,type Point} from './travel';
import {places,byId,streetAt} from './cityMap';
import SideJobs,{type JobKind} from './SideJobs';
import {totals,restore} from './jobLogic';
import MapBook from './MapBook';
import {flat} from './flat';
import s from './city.module.css';

const palette={
 '--arc-ink':ink(paint.edge),'--arc-edge':ink(paint.steel),'--arc-white':ink(paint.white),
 '--arc-blue':ink(paint.blue),'--arc-gold':ink(paint.gold),'--arc-mint':ink(paint.mint),'--arc-hot':ink(paint.hot)
} as CSSProperties;
type Screen='title'|'play'|'map'|'talk'|'job'|'pause'|'kit'|'win'|'camera';
type World={draw:(t:number,dt:number,intro:boolean)=>void;pick:(x:number,y:number)=>Point|null;close:()=>void};
const zero=()=>({x:0,z:0});
const help='Drag to run or tap a street. Use the map to pick a job.';

export default function DayShift(){
 const [game]=useState(()=>new City()),[audio]=useState(()=>new NightAudio()),[music]=useState(()=>new Shift());
 const [screen,setScreen]=useState<Screen>('title'),[saved,setSaved]=useState(false);
 const [ready,setReady]=useState(false),[sound,setSound]=useState(false);
 const [flatView,setFlat]=useState(false);
 const [,update]=useReducer((n:number)=>n+1,0);
 const phase=useRef<Screen>('title'),world=useRef<World|null>(null);
 const holder=useRef<HTMLDivElement>(null),frame=useRef<HTMLDivElement>(null),knob=useRef<HTMLSpanElement>(null);
 const pressed=useRef(new Set<string>()),joy=useRef(zero()),finger=useRef(-1);
 const [speaker,setSpeaker]=useState('shop');
 const [job,setJob]=useState<{id:string;stash:Stash}|null>(null);
 const [receipt,setReceipt]=useState('');
 const open=screen!=='title';
 function release(){
   pressed.current.clear();joy.current=zero();finger.current=-1;
   if(knob.current)knob.current.style.transform='';
 }
 function show(mode:Screen){
   if(mode!=='camera')game.camera=null;
   release();phase.current=mode;setScreen(mode);
   if(mode!=='play'){game.stop();game.save();}
   if(mode==='play')frame.current?.focus({preventScroll:true});
   music.phase=mode==='play'?'run':mode==='pause'||mode==='title'?'paused':'lab';audio.update(music);
   update();
 }
 function startJob(){
   const id=game.data.current;
   if(id){setJob({id,stash:game.data.mini[id]});show('job');}
   else show('play');
 }
 function start(){
   if(!saved){game.note(help);game.save();setSaved(true);}
   startJob();
 }
 function exitJob(){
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
   else{game.select(id);game.note(tasks[id].title+' · '+byId[id].district);}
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
   else if(audio.enable()){audio.update(music);audio.play('light');setSound(true);}
 }
 useEffect(()=>{
   setSaved(game.load());
   game.feedback=event=>audio.play(event);
   return ()=>{game.feedback=()=>{};audio.dispose();};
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
    if(mode==='play'){
     const down=(a:string,b:string)=>Number(pressed.current.has(a)||pressed.current.has(b));
     game.tick(dt,joy.current.x+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),joy.current.z+down('KeyS','ArrowDown')-down('KeyW','ArrowUp'));
     if(now-saveAt>850){game.save();saveAt=now;}
     music.level=game.boating?3:game.driving?2:game.data.ride==='skate'?1:0;
     music.combo=game.speed>7?2:0;
     audio.update(music);
     if(game.win)show('win');
     if(now-refresh>112){update();refresh=now;}
    }
    if(mode==='play'||mode==='win'||mode==='camera'||now-old>700){
     try{world.current.draw(now/1000,dt,false);}catch{useFlat();}
     old=now;
    }
   }
   function down(e:KeyboardEvent){
    if(e.metaKey||e.altKey||e.ctrlKey||phase.current==='job'||phase.current==='camera'&&e.code!=='Escape')return;
    const k=e.code,m=phase.current;
    if(k==='Space'&&(e.target as HTMLElement)?.closest('button,a')?.matches(':focus-visible'))return;
    if(!['Escape','KeyP','KeyE','KeyV','KeyM','KeyB','KeyW','KeyA','KeyS','KeyD','Space','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(k))return;
    if(m!=='play'&&k!=='Escape'&&k!=='KeyP'&&k!=='KeyM')return;
    e.preventDefault();if(e.repeat)return;
    if(k==='Escape'||k==='KeyP'){
     if(m==='win')after('play');else show(m==='play'?'pause':'play');
    }else if(k==='KeyM'&&(m==='play'||m==='map'))show(m==='map'?'play':'map');
    else if(m==='play'){
     if(k==='KeyV')game.toggleRide();
     else if(k==='KeyB')game.board();
     else if(k==='KeyE')talk(game.nearest);
     else if(k==='Space')game.jumpNow();
     else pressed.current.add(k);
    }
   }
   function up(e:KeyboardEvent){pressed.current.delete(e.code);}
   function persist(){release();game.save();}
   function hide(){if(document.hidden){persist();if(phase.current==='play')show('pause');}}
   window.addEventListener('keydown',down);window.addEventListener('keyup',up);
   window.addEventListener('pagehide',persist);window.addEventListener('blur',persist);
   document.addEventListener('visibilitychange',hide);
   frame.current?.focus({preventScroll:true});void setup();id=requestAnimationFrame(draw);
   return ()=>{
    disposed=true;cancelAnimationFrame(id);persist();world.current?.close();world.current=null;
    div.replaceChildren();document.body.style.overflow=before;others.forEach((el,i)=>el.inert=inert[i]);
    window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);
    window.removeEventListener('pagehide',persist);window.removeEventListener('blur',persist);
    document.removeEventListener('visibilitychange',hide);
   };
   // The simulation, input refs and audio instances stay live across dialogs.
   // eslint-disable-next-line react-hooks/exhaustive-deps
 },[open,game,music,audio]);
 function touch(e:PointerEvent<HTMLDivElement>){
   if(!world.current||phase.current!=='play')return;
   const p=world.current.pick(e.clientX,e.clientY);
   if(!p)return;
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
 const a=game.data,near=game.nearest,person=tasks[speaker],ride=a.ride,goal=game.goal;
 const current=byId[a.track],hasBoard=a.owned.includes('deck');
 const locked=speaker==='downtown'&&!game.hallReady;
 const jobs=Object.fromEntries(order.map(id=>[id,id==='downtown'&&!game.hallReady?'Finish the other ten stops':(a.started.includes(id)?'Resume · ':'')+tasks[id].title]));
 const mapProps={...game.player,angle:a.angle,van:a.van,active:a.track,completed:a.completed,visited:a.visited,notes:jobs,extras:game.objectives,onSelect:track,onExit:()=>show('play')};
 const district=near?byId[near].district:streetAt(game.player.x,game.player.z)?.name||places.reduce((u,v)=>distance(u,game.player)<distance(v,game.player)?u:v).district;
 const nav=goal&&Math.atan2(goal.x-game.player.x,game.player.z-goal.z);
 const done=a.completed.length,playing=screen==='play'&&ready;
 const meter=<div className={s.progress} aria-label={done+' of 11 stops complete'}>{order.map(id=><i key={id} data-done={a.completed.includes(id)}/>)}</div>;
 const close=<button type="button" className={s.close} aria-label="Back to city" onClick={()=>show('play')}><X/></button>;
 const kind=job&&tasks[job.id].type;
 const play=()=>show('play');
 const mute=<button type="button" aria-label={sound?'Mute':'Turn sound on'} aria-pressed={sound} onClick={soundToggle}>{sound?<Volume2/>:<VolumeX/>}</button>;
 return <div ref={frame} className={s.frame} tabIndex={-1} style={palette} data-open={open} role={open?'dialog':'region'} aria-modal={open||undefined} aria-label="Day Shift LA game">
  {!open&&<div className={s.cover}>
   <Link href="/games/" prefetch={false} className={s.back}><ChevronLeft size={17}/> Arcade</Link>
   <div className={s.headline}>
    <div className={s.tag}><Zap fill="currentColor" size={17}/> Shaffer Construction</div>
    <h1 className="sc-display">Day Shift <em>LA</em></h1>
    <p>{saved? (a.current?'Resume '+tasks[a.current].title:district)+' · '+done+'/11 jobs · $'+a.money:'Drive the van, find Pancake and get the lights on for opening night.'}</p>
    {saved&&meter}
    <div className={s.row}><button className={s.primary} onClick={start}><Play fill="currentColor" size={18}/>{saved?'Continue':'Play now'}</button>
     <Link href="/games/night-shift/" prefetch={false}>Night Shift <ArrowRight size={17}/></Link></div>
    <small>{game.saving?'Autosaves in this browser':'Storage unavailable · Keep this page open'}</small>
   </div>
  </div>}
  {open&&<>
   <div ref={holder} className={s.world} onPointerDown={touch}/>
   {!ready&&screen==='play'&&<div role="status" className={s.loading}><Zap/> Opening Los Angeles…</div>}
   {playing&&<>
    <div className={s.hud}>
     <button className={s.mini} aria-label="City map" onClick={()=>show('map')}><MapBook {...mapProps} mini/><span>{district}</span></button>
     <div className={s.tools}>
      <button className={s.wallet} onClick={()=>show('kit')} aria-label={'Gear shop, $'+a.money}><Backpack size={19}/>${a.money}</button>
      {mute}
      <button aria-label="Pause" onClick={()=>show('pause')}><Pause size={19} fill="currentColor"/></button>
     </div>
     <button className={s.goal} onClick={travel}>
      {goal&&<Navigation2 size={21} fill="currentColor" style={{transform:'rotate('+nav+'rad)'}}/>}
      <span><small>{game.boating?'Swan race · '+a.lapTime.toFixed(1)+'s':(done+'/11 · '+(tasks[a.track]?.title||'Free roam'))}</small>{goal?.name||'Explore LA'}</span>
      <b>{game.route.length?'Stop':!goal?'Map':near&&near===a.track&&!game.objectives.length?'Talk':'Go'}</b>
     </button>
    </div>
    {(game.hold>0||!game.saving)&&<div className={s.toast} role="status">{game.hold>0?game.message:'Storage unavailable · Keep this tab open'}</div>}
    <div className={s.stick} aria-label="Drag to move" onPointerDown={stick} onPointerMove={stick} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={e=>{if(e.pointerId===finger.current)release();}}><span ref={knob}/></div>
    <div className={s.actions}>
     {near&&!game.boating&&<button className={s.talk} onClick={()=>talk(near)}><MessageCircle size={19}/>Talk to {tasks[near].who}</button>}
     <div>{game.boating?<button onClick={()=>{game.dock();update();}}>Dock</button>:<>
      {hasBoard&&!game.driving&&<button onClick={()=>game.board()}><Footprints/>{ride==='skate'?'Walk':'Skate'}</button>}
      {!game.driving&&<button onClick={()=>game.jumpNow()}><MoveUp/>{ride==='skate'&&game.jump>0?'Spin':'Jump'}</button>}
      <button onClick={()=>{game.toggleRide();update();}}><Truck/>{game.driving?'Park':game.canBoard?'Drive':'Call van'}</button>
     </>}</div>
    </div>
   </>}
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
   {screen==='job'&&job&&(typeof kind==='number'?
    <GridLab level={kind} practice={false} location={byId[job.id].district} seed={job.stash.seed} initial={job.stash.board}
     onBoard={(board,solved)=>{job.stash.board=board;if(solved)reward(job.id);else game.save();}}
     onSolve={()=>{reward(job.id);exitJob();}} onExit={exitJob}/>:
    <SideJobs kind={kind as JobKind} seed={job.stash.seed} initial={job.stash.text}
     onChange={text=>{job.stash.text=text;const type=kind as JobKind;if(restore(type,job.stash.seed,text).step===totals[type])reward(job.id);else game.save();}}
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
      {hasBoard&&<p>Best skate line · {a.bestLine} pts. Jump while rolling and tap again in midair to spin. Chain landings before two seconds pass.</p>}
      <p>Move with the stick, tap or WASD. E to talk, V for the van, B to skate, Space to jump. Pick a stop on the map and tap Go to get there.</p>
      <div className={s.row}><button autoFocus className={s.primary} onClick={play}><Play size={17}/>Resume</button>
       <button onClick={()=>show('map')}><MapPinned size={18}/>Map</button>
       <button onClick={()=>show('kit')}><Backpack size={18}/>Gear</button>
       {mute}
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
