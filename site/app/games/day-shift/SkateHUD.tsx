'use client';

import {useRef,useState,type PointerEvent} from 'react';
import {ChevronRight,RotateCcw,Footprints,ArrowRight,ArrowLeftRight} from 'lucide-react';
import type {Adventure} from './adventure';
import {trickIndex,resolveTrick,flick,grindNames,manuals,tricks,perSetup,bookSize,type Direction} from './skate';
import {rails,skateLines} from './rails';
import s from './skating.module.css';

type Props={game:Adventure};

function Pad({game,nose=false}:Props&{nose?:boolean}){
 const touch=useRef<{x:number;y:number;id:number}|null>(null);
 const [dir,setDir]=useState(-1);
 const st=game.skate,offset=trickIndex(0,nose);
 const setup=st.switched?(nose?'Fakie':'Switch'):(nose?'Nose':'Tail');
 const cancel=()=>{touch.current=null;st.charging=false;setDir(-1);};
 function read(e:PointerEvent<HTMLButtonElement>){
   const a=touch.current;
   return a&&a.id===e.pointerId?flick(e.clientX-a.x,e.clientY-a.y):-1;
 }
 return <button className={s.pad} data-nose={nose} data-active={dir>=0}
   aria-label={nose?'Nose trick pad':'Trick pad'} title={setup+' · Tap for '+st.preview(offset,game.jump)+' or flick'}
   onPointerDown={e=>{
    if(touch.current&&e.currentTarget.hasPointerCapture(touch.current.id))return;
    try{e.currentTarget.setPointerCapture(e.pointerId);}catch{return;}
    touch.current={x:e.clientX,y:e.clientY,id:e.pointerId};st.charging=!st.start;setDir(0);
   }}
   onPointerMove={e=>{const n=read(e);if(n>=0)setDir(n);}}
   onPointerUp={e=>{const n=read(e);if(n<0)return;cancel();game.jumpNow(trickIndex(n,nose,st.switched));}}
   onPointerCancel={e=>{if(touch.current?.id===e.pointerId)cancel();}} onLostPointerCapture={e=>{if(touch.current?.id===e.pointerId)cancel();}}
   onClick={e=>{if(e.detail===0)game.jumpNow(offset);}}>
    <svg viewBox="0 0 50 22" width="44" height="21" aria-hidden="true">
     <path d="M3 4L10 10Q11 11 14 11H36Q39 11 40 10L47 4" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round"/>
     <circle cx="13" cy="17" r="3.6" fill="currentColor"/><circle cx="37" cy="17" r="3.6" fill="currentColor"/>
     <path d={nose?'M33 4H40L47 0V4L40 10H33Z':'M17 4H10L3 0V4L10 10H17Z'} fill="var(--arc-hot)"/>
    </svg>
    <span>{st.start?'Catch':setup}</span>
    {dir>=0&&<strong>{st.preview(trickIndex(dir,nose,st.switched),game.jump)}</strong>}
 </button>;
}
export function SkateControls({game}:Props){
 const st=game.skate,jam=game.jam;
 const finger=useRef<{y:number;id:number}|null>(null);
 const [tilt,setTilt]=useState(0);
 const active=st.manual||st.queued;
 return <>
  <div className={s.stance} data-city={!jam} role="group" aria-label="Skating stance and rotation">
    <button aria-label="Change stance" title="Change stance on flat ground (C)" disabled={!st.canSwitch} onClick={()=>game.changeStance()}>
      <ArrowLeftRight size={15}/>{st.stance}
    </button>
    {([1,-1] as const).map(side=><button key={side} aria-pressed={st.armed===side}
      title={side===1?'Frontside (Q)':'Backside (E or period)'} onClick={()=>st.direct(side,game.jump)}>
      {side===1?'FS':'BS'}
    </button>)}
  </div>
  <div className={s.pads}><Pad game={game} nose/><Pad game={game}/></div>
  <button className={s.manual} aria-label="Manual" aria-pressed={!!active}
    title="Tap for a manual or flick up for a nose manual"
    onPointerDown={e=>{try{e.currentTarget.setPointerCapture(e.pointerId);}catch{return;}finger.current={id:e.pointerId,y:e.clientY};}}
    onPointerMove={e=>{if(finger.current?.id===e.pointerId)setTilt(finger.current.y-e.clientY);}}
    onPointerUp={e=>{if(finger.current?.id===e.pointerId)st.toggleManual(finger.current.y-e.clientY>14?-1:1);}}
    onLostPointerCapture={()=>{finger.current=null;setTilt(0);}}
    onClick={e=>{if(!e.detail)st.toggleManual(1);}}>
    {active?'Level out':tilt>14?'Nose manual':'Manual'}</button>
  {jam&&<div className={s.retry}>
    <button onClick={()=>game.resetLine()} aria-label="Line up again" title="Line up again (R)"><RotateCcw size={16}/>{st.armed?(st.armed===1?'FS line':'BS line'):'Line up'}</button>
    {jam.practice&&<button onClick={()=>game.resetLine((jam.mark+1)%rails.length)} aria-label="Next spot" title="Next spot (T)">Next spot<ChevronRight size={16}/></button>}
  </div>}
 </>;
}
export function SkateMeter({game}:Props){
 const st=game.skate,jam=game.jam;
 const active=st.lock||st.manual, target=st.nearby;
 const showRail=!!jam||!!st.spot;
 const note=st.lock?st.railName:st.manual?manuals[st.manual===1?0:1]:st.start?st.name:st.show>0?st.label:'';
 const first=game.atMark;
 const entry=game.railEntry;
 const clue=st.armed?(st.armed===1?'Frontside':'Backside')+' · Tap for a 180, flick sideways to flip or down to shove.':entry?entry+' '+grindNames[st.chosen]+' · Tap either pad to pop onto the rail.':first?(st.switched?'Tap Switch to ollie or Fakie to pop off the front.':'Swipe up on the left to ollie or on the right to nollie. Tap right to push.'):target&&!st.start&&game.speed>1?(target.along<-10?target.rail.name:target.rail.name+' · Pop now'):st.queued?'Roll to manual':'';
 return <div className={s.meters} data-jam={!!jam}>
   {showRail&&<div className={s.select} role="group" aria-label="Rail trick">
    {grindNames.map((name,i)=><button key={name} aria-pressed={st.chosen===i} disabled={!!st.lock} onClick={()=>st.setMode(i)}>{name}</button>)}
   </div>}
   {active?<div className={s.gauge}>
     <b>{note} · ×{Math.max(1,st.streak)}</b>
     <div><i style={{left:50+47*st.balance+'%'}}/></div>
     <small>{st.lock?(st.show>0?st.name:st.lock.rail.name):'Tap Level out or pop a trick'}</small>
     <section className={s.lean}>{[-1,1].map(side=><button key={side} aria-label={side===1?'Lean right':'Lean left'}
       onPointerDown={e=>{try{e.currentTarget.setPointerCapture(e.pointerId);}catch{return;}st.lean=side;}}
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
 const st=game.skate;
 const [tab,setTab]=useState(st.switched?2:0);
 const nose=tab===1||tab===3,switched=tab>=2;
 const count=st.collection.filter(code=>Math.floor(code/perSetup)===tab).length;
 const moves:[number,Direction][]=[
   [0,0],[4,0],[8,0],[2,0],[6,0],[3,0],[5,0],[1,0],[7,0],
   [0,-1],[3,1],[1,1],[1,-1],[2,1],[2,-1]
 ];
 return <>
  <div className={s.tabs}>
   {['Tail','Nose','Switch','Fakie','Rails'].map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>setTab(i)}>{name}</button>)}
  </div>
  {tab===4?<div className={s.read}>
    <p>Pick a move and jump onto a rail, curb, bench or planter. Approach parallel and land as the board comes down. At marked spots, pop at the chevrons. A rail on your toe side is FS. Heel side is BS. In skate sessions, choose FS or BS and tap Line up (R) to practice that approach. Pop off either pad. Straight approaches have no side label.</p>
    {[...grindNames,...manuals].map((name,i)=><div key={name}><b>{st.railMoves.includes(i)?'✓ ':''}{name}</b>
       <span>{['Both trucks','Rear truck, nose up','Front truck, tail up','Middle of deck sideways','Rear wheels','Front wheels'][i]}</span>
       <kbd>{['1','2','3','4','F','⇧ F'][i]}</kbd></div>)}
    <p>On a rail, press either side of the street to lean or nudge the stick. Swipe to pop out. Use the balance arrows or Z and X for rails and manuals. Pop a trick to exit early. A red marker at the edge breaks your combo.</p>
    <p>Tap Manual or flick it up for a nose manual. You can queue one in the air. Level out or pop again before you tip.</p>
    <p>Use Line up (R) for another try. Tap the camera in 3D to switch between the rail view and the street view. Free skate lets you jump between all six spots with Next spot (T).</p>
  </div>:<>
    <p><b>Two thumbs</b> · Swipe on the left half of the street for the rear foot or the right half for the front foot. Swipe up for a straight pop. Tap or hold the right side to push. Steer with the stick. In the air, tap high on the left for FS or right for BS, or tap low to catch.</p>
    <p><b>{count}/{perSetup} landed</b> · {switched?'Switch stance':'Regular stance'} · {nose?'Front pad (Shift)':'Rear pad'}. Tap the stance button on flat ground or press C. A 180 changes stance too.</p>
    <p>These arrows show the labeled pads. Choose FS (frontside, Q) or BS (backside, E) before a pop. Tap the direction again to cancel. Near a stop use the period key for BS.{tab===3?' A Half Cab is a fakie backside 180.':''}</p>
    <div className={s.read}>
     {moves.map(([i,side])=>{
      const move=resolveTrick(trickIndex(i,nose,switched),switched,side);
      const mod=side===1?'FS':side===-1?'BS':'';
      return <div key={move.code} data-earned={st.collection.includes(move.code)}>
       <b>{mod}{i===0?' Tap':<ArrowRight role="img" aria-label={(mod?mod+' + ':'')+'Flick '+directions[i]} size={19} strokeWidth={3} style={{transform:'rotate('+angles[i]+'deg)'}}/>}</b>
       <span>{move.name}{st.collection.includes(move.code)?' ✓':''}</span>
       <kbd>{side===1?'Q · ':side===-1?'E · ':''}{nose?'⇧ ':''}{tricks[i].key}</kbd></div>;
     })}
    </div>
    <p>For a late turn, pop straight or flick sideways, then quickly flick either pad up for FS or down for BS. Use I or K on a keyboard. Tap near the peak to catch the board.</p>
    <p>A shove-it spins just the board. A 180 turns you with it. Diagonal flicks always give the listed trick. Mix moves before the combo bar runs out to earn up to 5×.</p>
   </>}
   <div className={s.record}><Footprints size={16}/>{st.collection.length}/{bookSize} tricks · {game.log.spots.length}/{skateLines().length} edges ridden · Best line {game.data.bestLine.toLocaleString()}</div>
 </>;
}
