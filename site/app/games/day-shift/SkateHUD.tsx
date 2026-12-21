'use client';

import {useRef,useState,type PointerEvent} from 'react';
import {ChevronRight,RotateCcw,Footprints,ArrowRight} from 'lucide-react';
import type {Adventure} from './adventure';
import {trickIndex,trickName,flick,grindNames,manuals,tricks} from './skate';
import {rails} from './rails';
import s from './skating.module.css';

type Props={game:Adventure};

function Pad({game,nose=false}:Props&{nose?:boolean}){
 const touch=useRef<{x:number;y:number;id:number}|null>(null);
 const [dir,setDir]=useState(-1);
 const st=game.skate,offset=trickIndex(0,nose);
 const cancel=()=>{touch.current=null;st.charging=false;setDir(-1);};
 function read(e:PointerEvent<HTMLButtonElement>){
   const a=touch.current;
   return a&&a.id===e.pointerId?flick(e.clientX-a.x,e.clientY-a.y):-1;
 }
 return <button className={s.pad} data-nose={nose} data-active={dir>=0}
   aria-label={nose?'Nose trick pad':'Trick pad'} title={nose?'Nose · Tap to nollie or flick':'Tail · Tap to ollie or flick'}
   onPointerDown={e=>{
    if(touch.current)return;
    e.currentTarget.setPointerCapture(e.pointerId);
    touch.current={x:e.clientX,y:e.clientY,id:e.pointerId};st.charging=!st.start;setDir(0);
   }}
   onPointerMove={e=>{const n=read(e);if(n>=0)setDir(n);}}
   onPointerUp={e=>{const n=read(e);if(n<0)return;cancel();game.jumpNow(trickIndex(n,nose));}}
   onPointerCancel={cancel} onLostPointerCapture={cancel}
   onClick={e=>{if(e.detail===0)game.jumpNow(offset);}}>
    <svg viewBox="0 0 50 22" width="44" height="21" aria-hidden="true">
     <path d="M3 4L10 10Q11 11 14 11H36Q39 11 40 10L47 4" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round"/>
     <circle cx="13" cy="17" r="3.6" fill="currentColor"/><circle cx="37" cy="17" r="3.6" fill="currentColor"/>
     <path d={nose?'M33 4H40L47 0V4L40 10H33Z':'M17 4H10L3 0V4L10 10H17Z'} fill="var(--arc-hot)"/>
    </svg>
    <span>{st.start?'Catch':nose?'Nose':'Tail'}</span>
    {dir>=0&&<strong>{st.start&&dir===0?'Catch':trickName(trickIndex(dir,nose),st.switched)}</strong>}
 </button>;
}
export function SkateControls({game}:Props){
 const st=game.skate,jam=game.jam;
 const finger=useRef<{y:number;id:number}|null>(null);
 const [tilt,setTilt]=useState(0);
 const active=st.manual||st.queued;
 return <>
  <div className={s.pads}><Pad game={game} nose/><Pad game={game}/></div>
  <button className={s.manual} aria-label="Manual" aria-pressed={!!active}
    title="Tap for a manual or flick up for a nose manual"
    onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);finger.current={id:e.pointerId,y:e.clientY};}}
    onPointerMove={e=>{if(finger.current?.id===e.pointerId)setTilt(finger.current.y-e.clientY);}}
    onPointerUp={e=>{if(finger.current?.id===e.pointerId)st.toggleManual(finger.current.y-e.clientY>14?-1:1);}}
    onLostPointerCapture={()=>{finger.current=null;setTilt(0);}}
    onClick={e=>{if(!e.detail)st.toggleManual(1);}}>
    {active?'Level out':tilt>14?'Nose manual':'Manual'}</button>
  {jam&&<div className={s.retry}>
    <button onClick={()=>game.resetLine()} aria-label="Line up again" title="Line up again (R)"><RotateCcw size={16}/>Line up</button>
    {jam.practice&&<button onClick={()=>game.resetLine((jam.mark+1)%rails.length)} aria-label="Next spot" title="Next spot (T)">Next spot<ChevronRight size={16}/></button>}
  </div>}
 </>;
}
export function SkateMeter({game}:Props){
 const st=game.skate,jam=game.jam;
 const active=st.lock||st.manual, target=st.nearby;
 const showRail=!!jam||!!st.spot;
 const note=st.lock?grindNames[st.lock.kind]:st.manual?manuals[st.manual===1?0:1]:st.start?st.name:st.show>0?st.label:'';
 const first=game.atMark;
 const clue=first?'Tap Tail to ollie onto the rail. Flick left for a kickflip.':target&&target.along<0&&!st.start&&game.speed>1?'Pop now':st.queued?'Roll to manual':'';
 return <div className={s.meters} data-jam={!!jam}>
   {showRail&&<div className={s.select} role="group" aria-label="Rail trick">
    {grindNames.map((name,i)=><button key={name} aria-pressed={st.chosen===i} disabled={!!st.lock} onClick={()=>st.setMode(i)}>{name}</button>)}
   </div>}
   {active?<div className={s.gauge}>
     <b>{note} · ×{Math.max(1,st.streak)}</b>
     <div><i style={{left:50+47*st.balance+'%'}}/></div>
     <small>{st.lock?'Lean left or right · Pop out':'Tap Level out or pop a trick'}</small>
     <section className={s.lean}>{[-1,1].map(side=><button key={side} aria-label={side===1?'Lean right':'Lean left'}
       onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);st.lean=side;}}
       onPointerUp={()=>{st.lean=0;}} onLostPointerCapture={()=>{st.lean=0;}}
       onClick={e=>{if(e.detail===0)st.balance+=side*.16;}}>{side===1?'→':'←'}</button>)}</section>
   </div>:note||st.chain>0?<div className={s.combo}>
     <b>{note||'Keep rolling'} {st.streak>1?'· ×'+st.streak:''}</b>
     {st.line>0&&<small>{st.line.toLocaleString()} in this line</small>}
     <i style={{width:100*st.chain/2.35+'%'}}/>
   </div>:clue?<div className={s.clue}>{clue}</div>:null}
 </div>;
}
// Diagonal Unicode arrows have missing glyphs on some phones.
const directions=['tap','left','right','down','up','down left','down right','up left','up right'];
const angles=[0,180,0,90,-90,135,45,-135,-45];
export function TrickBook({game}:Props){
 const [tab,setTab]=useState(0);
 const st=game.skate;
 const nose=tab===1;
 return <>
  <div className={s.tabs}>
   {['Tail','Nose','Rails'].map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>setTab(i)}>{name}</button>)}
  </div>
  {tab===2?<div className={s.read}>
    <p>Pick a rail move before you pop. Approach along the rail, then ollie or flip at the chevrons. Land straight over the bar to lock on.</p>
    {[...grindNames,...manuals].map((name,i)=><div key={name}><b>{st.railMoves.includes(i)?'✓ ':''}{name}</b>
       <span>{['Both trucks','Rear truck, nose up','Front truck, tail up','Middle of deck sideways','Rear wheels','Front wheels'][i]}</span>
       <kbd>{['1','2','3','4','F','⇧ F'][i]}</kbd></div>)}
    <p>On a rail, let the stick center, then nudge left or right. Use the balance arrows or Z and X for rails and manuals. Pop a trick to exit early. A red marker at the edge breaks your combo.</p>
    <p>Tap Manual or flick it up for a nose manual. You can queue one in the air. Level out or pop again before you tip.</p>
    <p>Use Line up (R) for another try. Tap the camera in 3D to switch between the rail view and the street view. Free skate lets you jump between all six spots with Next spot (T).</p>
  </div>:<>
    <p>{nose?'Flick left for heel, right for kick. Hold Shift on a keyboard. In switch stance, Nose gives you fakie tricks.':'Tap or flick Tail to pop off your back foot. Tap again at the top of the jump for a clean catch.'}</p>
    <div className={s.read}>
     {[0,4,8,2,6,3,5,1,7].map(i=>{
      const n=trickIndex(i,nose);
      return <div key={n}><b>{i===0?'Tap':<ArrowRight role="img" aria-label={'Flick '+directions[i]} size={19} strokeWidth={3} style={{transform:'rotate('+angles[i]+'deg)'}}/>}</b><span>{trickName(n,st.switched)}{st.landed.includes(n)?' ✓':''}</span><kbd>{nose?'⇧ ':''}{tricks[i].key}</kbd></div>;
     })}
    </div>
    <p>After an ollie, kickflip or heelflip, quickly flick Tail up or down to add a frontside or backside 180. On a keyboard, press I or K in the air.</p>
    <p>Steer with the stick or WASD. Mix moves before the combo bar runs out to score up to 5×. A 180 changes your stance.</p>
   </>}
   <div className={s.record}><Footprints size={16}/>{game.log.spots.length}/{rails.length} spots ridden · Best line {game.data.bestLine.toLocaleString()}</div>
 </>;
}
