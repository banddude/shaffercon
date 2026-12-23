'use client';
import {useEffect,useRef,type PointerEvent} from 'react';
import type {Adventure} from './adventure';
import {flick,trickIndex} from './skate';
import s from './skating.module.css';

type Contact={id:number;x:number;y:number;px:number;py:number;t:number;pt:number;nose:boolean;spent:boolean;rest:boolean;held:boolean;moved:boolean;call:number;callAt:number};

/** One board, one thumb. Tap to pop, swipe to flip, hold to load and then to
 * manual. In the air a swipe calls the grind you are headed for or a grab. */
export function SkateSurface({game}:{game:Adventure}){
 const touch=useRef<Contact|null>(null),deck=useRef<HTMLDivElement>(null),ink=useRef<HTMLElement>(null);
 const st=game.skate;
 const show=(x=0,y=0,on=0)=>{const d=deck.current;if(!d)return;const k=Math.min(1,Math.hypot(x,y)/60);d.style.transform=on?`translate(${x*.16}px,${y*.16}px) rotate(${x*.28*k}deg) scale(1.05)`:'';d.dataset.press=on?touch.current?.nose?'nose':'tail':'';};
 function cancel(){
   if(!touch.current)return;touch.current=null;show();
   st.charging=false;if(st.queued)st.queued=0;st.release();
 }
 useEffect(()=>{
   const clear=()=>cancel();let id=0,alive=true;
   // Holding still is a move too, so watch the clock and not only the thumb.
   const loop=(now:number)=>{
     if(!alive)return;id=requestAnimationFrame(loop);const a=touch.current,l=ink.current;
     if(l){const p=a&&!st.airborne&&!a.held?Math.min(1,Math.max(0,(now-a.t-90)/300)):0;l.style.transform='scaleY('+p+')';}
     if(a?.call&&performance.now()-a.callAt>150){const d=a.call;a.call=0;if(st.airborne)catchAir(d);}
     if(!a||a.held||a.spent)return;const held=now-a.t;
     if(st.airborne){if(held>150&&!a.moved){a.held=true;st.queued=a.nose?-1:1;}}
     else if(held>470&&!a.moved&&!st.balancing&&game.speed>1.6){a.held=true;st.charging=false;st.queued=a.nose?-1:1;}
   };
   id=requestAnimationFrame(loop);
   window.addEventListener('blur',clear);window.addEventListener('resize',clear);document.addEventListener('visibilitychange',clear);
   return ()=>{alive=false;cancelAnimationFrame(id);window.removeEventListener('blur',clear);window.removeEventListener('resize',clear);document.removeEventListener('visibilitychange',clear);clear();};
   // eslint-disable-next-line react-hooks/exhaustive-deps
 },[st]);
 const power=(a:Contact)=>a.held?.7:Math.min(1,Math.max(0,(performance.now()-a.t-90)/300));
 function down(e:PointerEvent<HTMLDivElement>){
   if(e.button!==0||touch.current)return;
   try{e.currentTarget.setPointerCapture(e.pointerId);}catch{return;}
   game.route=[];const r=deck.current!.getBoundingClientRect(),now=performance.now();
   const nose=Math.abs(e.clientX-r.x-r.width/2)<r.width/2+34&&e.clientY>r.y-34&&e.clientY<r.y+r.height*.46;
   touch.current={id:e.pointerId,x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,t:now,pt:now,nose,spent:false,rest:true,held:false,moved:false,call:0,callAt:0};
   st.charging=st.grounded&&!st.balancing;show(0,0,1);
 }
 /** Line up a grind if there is an edge in reach, or reach for the board. */
 function catchAir(dir:number){if(!st.call(dir,game.player,game.data.angle,game.jump,game.speed))st.grab(dir);game.feedback('light');}
 function fire(a:Contact,dir:number){
   a.spent=true;a.rest=false;
   if(st.airborne){
     // Off a ramp, a flick is a flip and a hold is a grab. Wait a moment to see which.
     if(st.fresh){a.call=dir;a.callAt=performance.now();}else catchAir(dir);
     return;
   }
   const load=power(a);if(a.held){a.held=false;st.queued=0;}
   game.jumpNow(trickIndex(dir===4?0:dir,a.nose,st.switched),load);
 }
 function move(e:PointerEvent<HTMLDivElement>){
   const a=touch.current;if(!a||a.id!==e.pointerId)return;
   const now=performance.now(),speed=Math.hypot(e.clientX-a.px,e.clientY-a.py)/Math.max(1,now-a.pt);
   a.px=e.clientX;a.py=e.clientY;a.pt=now;show(e.clientX-a.x,e.clientY-a.y,1);
   // A thumb that slows down is ready to swipe again from where it is.
   if(speed<.12&&(a.spent||a.held)){a.x=e.clientX;a.y=e.clientY;a.rest=true;}
   const d=Math.hypot(e.clientX-a.x,e.clientY-a.y);if(d>12)a.moved=true;
   if(d>=30&&a.rest)fire(a,flick(e.clientX-a.x,e.clientY-a.y));
 }
 function up(e:PointerEvent<HTMLDivElement>){
   const a=touch.current;if(!a||a.id!==e.pointerId)return;
   const dir=a.spent||a.held?0:flick(e.clientX-a.x,e.clientY-a.y),load=power(a),manual=a.held&&!!st.manual;
   if(dir)fire(a,dir);
   touch.current=null;show();st.charging=false;st.release();if(st.queued)st.queued=0;
   if(a.call){if(st.airborne)game.jumpNow(trickIndex(a.call===4?0:a.call,a.nose,st.switched));return;}
   if(manual&&!a.spent)st.toggleManual(st.manual);
   else if(!a.spent&&!a.held)game.jumpNow(a.nose?trickIndex(0,true,st.switched):0,load);
 }
 function lost(e:PointerEvent<HTMLDivElement>){if(touch.current?.id===e.pointerId)cancel();}
 return <div className={s.surface} aria-label="Skating gestures" onPointerDown={down}
   onPointerMove={move} onPointerUp={up} onPointerCancel={lost} onLostPointerCapture={lost}
   onContextMenu={e=>e.preventDefault()}>
   <div ref={deck} className={s.deck} aria-hidden="true"><i/><i/><b ref={ink}/></div>
 </div>;
}
