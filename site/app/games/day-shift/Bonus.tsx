'use client';

import {useState} from 'react';
import {Ruler,BatteryCharging,Lightbulb,Utensils,Camera,ArrowLeft,ArrowRight,ChevronRight,Flag,Footprints,GraduationCap,Pause,Play,Radio,Truck,Wrench,X,Zap} from 'lucide-react';
import type {Adventure} from './adventure';
import {activities,gigs,lunchPerk,type Activity} from './cityGame';
import {courses,medal,raceTime} from './rally';
import {TrickBook} from './SkateHUD';
import {rails} from './rails';
import {bookSize,tricks} from './skate';
import s from './bonus.module.css';

export type Extra='dispatch'|'lab'|'call'|'rush'|'jam'|'finish'|'break'|'moves';
type Act='practice'|'jam'|'rush'|'lab'|'call'|'leave'|'break'|'resume'|'moves'|'dispatch'|'quit';
const symbols={shop:Ruler,lake:BatteryCharging,downtown:Lightbulb,tacos:Utensils};
type Props={game:Adventure;openDesk:()=>void;startGig:(id:Activity)=>void;screen:string;canRotate:boolean;act:(action:Act,id?:number)=>void};
export default function Bonus({game,openDesk,screen,act,startGig,canRotate}:Props){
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
   <div className={s.strip}><div className={s.stat}><span>{jam.practice?rails[jam.mark].name:'Street skate'} · {game.skate.collection.length}/{bookSize}</span>
    <strong>{jam.points.toLocaleString()} <em>pts · {jam.practice?game.skate.stance:Math.ceil(jam.left)+'s'}</em></strong>
    {!jam.practice&&<div className={s.track}><i style={{width:jam.left/60*100+'%'}}/></div>}
   </div>
    {canRotate&&<button onClick={()=>{jam.cam=!jam.cam;game.save();}} aria-label="Rail camera" title="Rail camera" aria-pressed={jam.cam}><Camera size={19}/></button>}
    <button onClick={()=>act('moves')}>Tricks</button>
    <button aria-label="Pause" onClick={()=>act('break')}><Pause fill="currentColor" size={20}/></button></div>
  </>;
 const paused=screen==='break',showMoves=screen==='moves',finished=screen==='finish';
 const record=log.records[course],chosen=courses[course],completed=!!jam||!!race;
 const gig=completed?null:game.lastGig;
 return <div className={s.backdrop}>
  <section role="dialog" aria-modal="true" aria-labelledby="bonusHeading" className={s.sheet} data-menu={screen==='dispatch'}>
   <header><span><Radio size={17}/> Shaffer · LA dispatch</span>
    <button aria-label="Close" autoFocus={showMoves} onClick={()=>act(paused||showMoves?'resume':'leave')}><X size={19}/></button>
   </header>
   {showMoves?<><h2 id="bonusHeading" className="sc-display">Trick book</h2>
    <TrickBook game={game}/>
    <button className={s.primary} onClick={()=>act('resume')}>Back to skating</button></>:
   paused?<><h2 id="bonusHeading" className="sc-display">Time out</h2>
    <p>{race?'Use the arrows or A and D to switch lanes. Gold bolts fill the battery. Hit Boost or Space when all three light up. Orange cones slow the van.':'Flick Tail or Nose to flip. Tap again at the top for a clean catch. Pick a rail move before you pop.'}</p>
    <button className={s.primary} autoFocus onClick={()=>act('resume')}><Play size={17}/>Resume</button>
    {jam&&<button onClick={()=>act('moves')}>Trick book</button>}
    <button onClick={openDesk}>Game saves</button>
    <button onClick={()=>act('quit')}>Save &amp; exit</button>
    <button onClick={()=>act('leave')}>End run and return to LA</button></>:
   finished?<><h2 id="bonusHeading" className="sc-display">{race?medal(race.data)+' finish':jam?'Time’s up!':gig?gigs[gig].title:'Job complete'}</h2>
    <div className={s.payout}>+${game.prizeCash}{completed&&game.newBest?' · New personal best':''}</div>
    {race&&<p>{race.course.name} · {raceTime(race.data.clock)} · {race.data.pickups}/{race.course.marks.length} bolts · {race.data.hits} cones hit. Get every bolt and avoid all cones for gold.</p>}
    {jam&&<p>{jam.points.toLocaleString()} points · {jam.landed.length}/{tricks.length} pops · {jam.moves.length}/6 rail and balance moves · Best line {jam.best.toLocaleString()} · Best run {log.high.toLocaleString()}</p>}
    {gig&&<>
      <p>{log.gigWins[gig]} completed · Next round +${game.gigPay(gig)}{gig==='tacos'?' · '+lunchPerk:''}</p>
      <button className={s.primary} autoFocus onClick={()=>startGig(gig)}>Play again <ChevronRight size={17}/></button>
    </>}
    {completed&&<button className={s.primary} autoFocus onClick={()=>act(race?'rush':'jam',race?.data.id)}>Run again <ChevronRight size={17}/></button>}
    <button className={!completed&&!gig?s.primary:undefined} onClick={()=>act('leave')}>Back to LA</button>
    <button onClick={()=>act('dispatch')}>More games</button></>:
   <>
    <h2 id="bonusHeading" className="sc-display">Side gigs</h2>
    <p>Earn cash between calls. Your spot in the city is saved.</p>
    <div className={s.picks}>
     {activities.map(id=>{
       const Icon=symbols[id];
       return <button key={id} data-gig={id} onClick={()=>startGig(id)}>
        <Icon/><span>{log.activities[id]?'Resume ':''}{gigs[id].title}<small>{gigs[id].detail} · +${game.gigPay(id)}</small></span><ChevronRight/>
       </button>;
     })}
     <button onClick={()=>act('practice')}><Footprints/><span>Free skate<small>Six starting spots · {log.spots.length} edges ridden</small></span><ChevronRight/></button>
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
