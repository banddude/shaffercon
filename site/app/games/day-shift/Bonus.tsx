'use client';

import {useRef,useState,type PointerEvent} from 'react';
import {ArrowLeft,ArrowRight,ChevronRight,Flag,Footprints,GraduationCap,Pause,Play,Radio,Truck,Wrench,X,Zap} from 'lucide-react';
import type {Adventure} from './adventure';
import {courses,medal,raceTime} from './rally';
import {flick,tricks} from './skate';
import s from './bonus.module.css';

export type Extra='dispatch'|'lab'|'call'|'rush'|'jam'|'finish'|'break'|'moves';
type Act='jam'|'rush'|'lab'|'call'|'leave'|'break'|'resume'|'moves'|'dispatch'|'quit';
type Props={game:Adventure;screen:string;act:(action:Act,id?:number)=>void};
export function TrickPad({game}:{game:Adventure}){
 const touch=useRef<{x:number;y:number;id:number}|null>(null);
 const [preview,setPreview]=useState('');
 const up=(e:PointerEvent<HTMLButtonElement>)=>{
   const a=touch.current;
   if(!a||e.pointerId!==a.id)return;
   const index=flick(e.clientX-a.x,e.clientY-a.y);
   game.jumpNow(index);touch.current=null;setPreview('');
 };
 return <button className={s.flick} aria-label="Trick pad" onPointerDown={e=>{
   if(touch.current)return;
   e.currentTarget.setPointerCapture(e.pointerId);
   touch.current={x:e.clientX,y:e.clientY,id:e.pointerId};
 }} onPointerUp={up} onLostPointerCapture={e=>{if(touch.current?.id===e.pointerId){touch.current=null;setPreview('');}}}
 onPointerMove={e=>{
   const a=touch.current;if(a?.id===e.pointerId)setPreview(tricks[flick(e.clientX-a.x,e.clientY-a.y)].name);
 }} onClick={e=>{if(e.detail===0)game.jumpNow();}}>
  <svg viewBox="0 0 32 24" width="32" height="24" aria-hidden="true"><path d="M2 7L6 12Q7 13 10 13H23L30 7" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/><circle cx="10" cy="18" r="3" fill="currentColor"/><circle cx="22" cy="18" r="3" fill="currentColor"/></svg>
  <span>{preview|| (game.jump>0?'Catch':'Trick')}</span>
 </button>;
}
export function Combo({game}:{game:Adventure}){
 const st=game.skate;
 return <div className={s.combo} data-on={st.show>0||st.chain>0}>
  <b>{st.show>0?st.label:'Keep rolling'}</b> · ×{Math.max(1,st.streak)}
  <small>{st.line} points</small><i style={{width:(st.chain/2.35*100)+'%'}}/>
 </div>;
}
export default function Bonus({game,screen,act}:Props){
 const {race,jam,log}=game;
 const [course,setCourse]=useState(0);
 const lab=!!log.lab,call=!!log.call;
 const running=screen==='rush'&&race;
 const move=(d:number)=>race?.steer(d);
 const boost=()=>{if(race?.boost())game.feedback('boost');};
 if(running){
  const {data:d,course:c,countdown,flash,flashFor}=running;
  const next=c.marks[d.next];
  return <div className={s.race}>
   <div className={s.strip}>
    <div className={s.stat}><span><Flag size={14}/>{c.name}</span><strong>{raceTime(d.clock)} <em>· {d.pickups}/{c.marks.length} bolts</em></strong>
     <div className={s.track}><i style={{width:d.at/c.length*100+'%'}}/></div>
    </div>
    <button aria-label="Pause" onClick={()=>act('break')}><Pause fill="currentColor" size={21}/></button>
   </div>
   <div className={s.lanes} aria-label="Next gate">
    {[-1,0,1].map(l=><span key={l} data-lane={l===d.lane}>{next?.lane===l?<Zap fill="currentColor" size={22}/>:next?.block===l?<i/>:null}</span>)}
   </div>
   {countdown>0?<div className={s.count}><strong>{Math.ceil(countdown)}</strong>Switch lanes to grab bolts.<br/>Avoid the cones.</div>:
    flashFor>0?<div className={s.flash}>{flash}</div>:null}
   <div className={s.steer}><button aria-label="Left lane" onClick={()=>move(-1)}><ArrowLeft/></button>
    <button className={s.boost} aria-label="Boost" disabled={d.charge<3||d.burst>0||!!countdown} onClick={boost}>
     <span>{[0,1,2].map(i=><Zap key={i} size={18} fill={d.charge>i?'currentColor':'none'}/>)}</span>Boost
    </button>
    <button aria-label="Right lane" onClick={()=>move(1)}><ArrowRight/></button>
   </div>
  </div>;
 }
 if(screen==='jam'&&jam)return <>
   <div className={s.strip}><div className={s.stat}><span>Street skate · {jam.landed.length}/7 tricks</span>
    <strong>{jam.points.toLocaleString()} <em>pts · {Math.ceil(jam.left)}s</em></strong>
    <div className={s.track}><i style={{width:jam.left/60*100+'%'}}/></div>
   </div>
    <button onClick={()=>act('moves')}>Tricks</button>
    <button aria-label="Pause" onClick={()=>act('break')}><Pause fill="currentColor" size={20}/></button></div>
   {jam.left>54&&jam.points===0&&<div className={s.tip}>Roll with the stick. Flick Trick in any direction, then tap again at the top of your jump.</div>}
  </>;
 const paused=screen==='break',showMoves=screen==='moves',finished=screen==='finish';
 const record=log.records[course],chosen=courses[course],completed=!!jam||!!race;
 return <div className={s.backdrop}>
  <section role="dialog" aria-modal="true" aria-labelledby="bonusHeading" className={s.sheet}>
   <header><span><Radio size={17}/> Shaffer · LA dispatch</span>
    <button aria-label="Close" onClick={()=>act(paused||showMoves?'resume':'leave')}><X size={19}/></button>
   </header>
   {showMoves?<><h2 id="bonusHeading" className="sc-display">Trick book</h2>
    <p>Roll with the joystick or WASD. Flick the Trick button, then tap it at the top of your jump for a clean catch. Mix tricks before the bar runs out to build a ×5 line.</p>
    <div className={s.moves}>{tricks.map((u,i)=><div key={u.key}><span>{u.name} {jam?.landed.includes(i)?'✓':''}</span><b>{u.hint}</b><kbd>{u.key}</kbd></div>)}</div>
    <button className={s.primary} autoFocus onClick={()=>act('resume')}>Back to skating</button></>:
   paused?<><h2 id="bonusHeading" className="sc-display">Time out</h2>
    <p>{race?'Use the arrows or A and D to switch lanes. Gold bolts fill the battery. Hit Boost or Space when all three light up. Orange cones slow the van.':'Flick the Trick pad to flip. Tap again in the air for a clean catch.'}</p>
    <button className={s.primary} autoFocus onClick={()=>act('resume')}><Play size={17}/>Resume</button>
    {jam&&<button onClick={()=>act('moves')}>Trick book</button>}
    <button onClick={()=>act('quit')}>Save &amp; exit</button>
    <button onClick={()=>act('leave')}>End run and return to LA</button></>:
   finished?<><h2 id="bonusHeading" className="sc-display">{race?medal(race.data)+' finish':jam?'Time’s up!':'Job complete'}</h2>
    <div className={s.payout}>+${game.prizeCash}{completed&&game.newBest?' · New personal best':''}</div>
    {race&&<p>{race.course.name} · {raceTime(race.data.clock)} · {race.data.pickups}/{race.course.marks.length} bolts · {race.data.hits} cones hit. Get every bolt and avoid all cones for gold.</p>}
    {jam&&<p>{jam.points.toLocaleString()} points · {jam.landed.length}/7 tricks · Best run {log.high.toLocaleString()}</p>}
    {completed&&<button className={s.primary} autoFocus onClick={()=>act(race?'rush':'jam',race?.data.id)}>Run again <ChevronRight size={17}/></button>}
    <button className={!completed?s.primary:undefined} onClick={()=>act('leave')}>Back to LA</button>
    <button onClick={()=>act('dispatch')}>More games</button></>:
   <>
    <h2 id="bonusHeading" className="sc-display">Side gigs</h2>
    <p>Earn cash between calls. Your spot in the city is saved.</p>
    <div className={s.picks}>
     <button onClick={()=>act('jam')}><Footprints/><span>Street skate<small>Loaner board · 60 seconds{log.high?' · Best '+log.high:''}</small></span><ChevronRight/></button>
     <button onClick={()=>act('lab')}><GraduationCap/><span>{lab?'Resume Field Lab':'Field Lab'}<small>Ohm’s law, EV energy &amp; peak load · +${log.lessons?45:120}</small></span><ChevronRight/></button>
     <button onClick={()=>act('call')}><Wrench/><span>{call?'Resume Trouble Call':'Trouble Call'}<small>Trace faults and fix Pip the robot · +${log.fixes?35:95}</small></span><ChevronRight/></button>
    </div>
    <h3><Truck size={20}/> Van rally</h3>
    <div className={s.select}>{courses.map((item,i)=><button key={item.id} aria-pressed={i===course} onClick={()=>setCourse(i)}>{i+1} · {item.district}</button>)}</div>
    <p>{record.best?raceTime(record.best)+' · '+['','Bronze','Silver','Gold'][record.stars]+' · '+record.bolts+' bolts':'Closed course · Grab bolts, dodge cones, boost.'}</p>
    <button className={s.primary} onClick={()=>act('rush',course)}><Flag size={18}/>Race {chosen.name}</button>
   </>}
  </section>
 </div>;
}
