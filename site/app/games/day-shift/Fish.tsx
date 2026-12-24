'use client';
import {useEffect,useRef,useState,type PointerEvent} from 'react';
import {Magnet,X} from 'lucide-react';
import type {Adventure} from './adventure';
import {catches} from './fishing';
import s from './fish.module.css';

/** The whole screen is the rope. Hold it to pull, let go to give it slack. */
export default function Fish({game,tug,done}:{game:Adventure;tug:(on:boolean)=>void;done:()=>void}){
 const root=useRef<HTMLDivElement>(null),[shelf,setShelf]=useState(false),f=game.fishing,phase=f?.phase??'aim',found=game.log.fish;
 // The needle moves every frame, so it goes around the framework.
 useEffect(()=>{
  let id=0;const tick=()=>{
   id=requestAnimationFrame(tick);const q=game.fishing,el=root.current;if(!q||!el)return;const v=el.style;
   v.setProperty('--pin',String(q.phase==='aim'?q.swing:q.pin));v.setProperty('--zone',String(q.zone));v.setProperty('--size',String(q.size));v.setProperty('--reel',String(q.phase==='pull'?q.reel:0));
   el.dataset.on=String(q.phase==='pull'&&Math.abs(q.pin-q.zone)<q.size/2);
  };tick();return ()=>cancelAnimationFrame(id);
 },[game]);
 if(!f)return null;
 const over=phase==='got'||phase==='none',down=(e:PointerEvent<HTMLElement>)=>{if(e.button)return;e.preventDefault();try{e.currentTarget.setPointerCapture(e.pointerId);}catch{}if(!over)tug(true);},up=()=>tug(false);
 const pad={onPointerDown:down,onPointerUp:up,onPointerCancel:up,onLostPointerCapture:up,onContextMenu:(e:{preventDefault:()=>void})=>e.preventDefault()};
 return <div ref={root} className={s.fish} data-phase={phase} role="group" aria-label="Magnet fishing">
  <div className={s.water} {...pad}/>
  <div className={s.head}>
   <button onClick={()=>setShelf(!shelf)} aria-expanded={shelf} aria-label={'Things found, '+found.length+' of '+catches.length}><Magnet size={22}/><span><small>{f.bank.name}</small><b>{found.length} of {catches.length} things</b></span></button>
   <button className={s.x} aria-label="Put the magnet away" onClick={done}><X size={22}/></button>
  </div>
  {!over&&<div className={s.gauge} aria-hidden="true"><i/><u/><b/></div>}
  {shelf?<div className={s.shelf} role="region" aria-label="Things you found"><ul>{catches.map(c=>{const ok=found.includes(c.id);return <li key={c.id} data-done={ok}>{ok?c.name:c.rare?'Rare':'???'}</li>;})}</ul><button onClick={()=>setShelf(false)}>Close</button></div>
  :over?<section className={s.card} role="status">
    {phase==='got'&&f.catch?<><small>{f.fresh?'New! That’s '+found.length+' of '+catches.length:'You have one of these'}</small><h2 className="sc-display">{f.catch.name} <em>+${f.catch.pay}</em></h2><p>{f.catch.line}</p></>:<><h2 className="sc-display">Nothing</h2><p>{f.text}</p></>}
    <div><button className={s.main} autoFocus onClick={()=>tug(true)}>Throw again</button><button onClick={done}>Done</button></div>
   </section>
  :<div className={s.bottom}><p>{phase==='aim'?found.length?'More power goes farther. The good stuff is far.':'Tap to throw. Time it for power.':phase==='pull'?'Hold to pull. Keep the line in the blue.':'Wait for it…'}</p>
    <button className={s.big} data-quiet={phase==='fly'||phase==='sink'} {...pad}><u/><span>{phase==='aim'?'Throw':phase==='pull'?'Hold':'…'}</span></button></div>}
 </div>;
}
