'use client';
import {useEffect,useRef,useState,type PointerEvent} from 'react';
import {Footprints} from 'lucide-react';
import type {Adventure} from './adventure';
import {Thumb} from './thumb';
import s from './skating.module.css';

/** The right side of the screen is the board. Hold it to crouch, let go to pop, flick it to flip.
 * In the air a flick is one more flip and a hold is a grab. */
export function SkateSurface({game}:{game:Adventure}){
 const [thumb]=useState(()=>new Thumb(game)),owner=useRef(-1),start=useRef({x:0,y:0});
 const deck=useRef<HTMLDivElement>(null),ink=useRef<HTMLElement>(null);
 const show=(x=0,y=0)=>{const d=deck.current;if(!d)return;const k=Math.min(1,Math.hypot(x,y)/60);d.style.transform=thumb.on?`translate(${x*.16}px,${y*.16}px) rotate(${x*.28*k}deg) scale(1.05)`:'';d.dataset.press=thumb.on?thumb.nose?'nose':'tail':'';};
 useEffect(()=>{
   const clear=()=>{thumb.cancel();owner.current=-1;game.pushing=false;show();};let id=0,alive=true;
   const loop=()=>{if(!alive)return;id=requestAnimationFrame(loop);const now=performance.now();thumb.tick(now);if(ink.current)ink.current.style.transform='scaleY('+(game.skate.charging?thumb.load(now):0)+')';};
   id=requestAnimationFrame(loop);
   window.addEventListener('blur',clear);window.addEventListener('resize',clear);document.addEventListener('visibilitychange',clear);
   return ()=>{alive=false;cancelAnimationFrame(id);window.removeEventListener('blur',clear);window.removeEventListener('resize',clear);document.removeEventListener('visibilitychange',clear);clear();};
   // eslint-disable-next-line react-hooks/exhaustive-deps
 },[game,thumb]);
 function down(e:PointerEvent<HTMLDivElement>){
   if(e.button!==0||owner.current>=0)return;
   try{e.currentTarget.setPointerCapture(e.pointerId);}catch{return;}
   const r=deck.current!.getBoundingClientRect(),nose=Math.abs(e.clientX-r.x-r.width/2)<r.width/2+34&&e.clientY>r.y-34&&e.clientY<r.y+r.height*.46;
   owner.current=e.pointerId;start.current={x:e.clientX,y:e.clientY};thumb.press(e.clientX,e.clientY,performance.now(),nose);show();
 }
 function move(e:PointerEvent<HTMLDivElement>){
   if(owner.current!==e.pointerId)return;
   thumb.move(e.clientX,e.clientY,performance.now());show(e.clientX-start.current.x,e.clientY-start.current.y);
 }
 function up(e:PointerEvent<HTMLDivElement>){
   if(owner.current!==e.pointerId)return;owner.current=-1;const now=performance.now();thumb.move(e.clientX,e.clientY,now);thumb.lift(now);show();
 }
 function lost(e:PointerEvent<HTMLDivElement>){if(owner.current===e.pointerId){owner.current=-1;thumb.cancel();show();}}
 const push=(on:boolean)=>(e:PointerEvent<HTMLButtonElement>)=>{e.preventDefault();if(on){try{e.currentTarget.setPointerCapture(e.pointerId);}catch{}game.pushBoard();}game.pushing=on;};
 return <><div className={s.surface} aria-label="Skating gestures" onPointerDown={down}
   onPointerMove={move} onPointerUp={up} onPointerCancel={lost} onLostPointerCapture={lost}
   onContextMenu={e=>e.preventDefault()}>
   <div ref={deck} className={s.deck} aria-hidden="true"><i/><i/><b ref={ink}/></div>
 </div>
 <button className={s.push} data-on={game.skate.pushing} data-off={game.skate.balancing} aria-label="Push" title="Push (W)" onPointerDown={push(true)} onPointerUp={push(false)} onPointerCancel={push(false)} onLostPointerCapture={push(false)} onContextMenu={e=>e.preventDefault()}
   onKeyDown={e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();e.stopPropagation();game.pushBoard();}}}><Footprints size={22}/>Push</button></>;
}
