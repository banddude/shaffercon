'use client';
import {useEffect,useRef,useState,type PointerEvent} from 'react';
import type {Adventure} from './adventure';
import {flick,trickIndex} from './skate';
import s from './skating.module.css';

type Contact={id:number;x:number;y:number;right:boolean;high:boolean;air:boolean;balancing:boolean;timer:number;pushed:boolean};

// The open street doubles as two thumb zones. Track the starting half even
// if a long swipe crosses the center or finishes over a control.
export function SkateSurface({game}:{game:Adventure}){
 const touch=useRef<Contact|null>(null);
 const [label,preview]=useState('');
 const st=game.skate;
 function cancel(){
   const a=touch.current;if(!a)return;
   window.clearTimeout(a.timer);touch.current=null;
   if(a.balancing)st.lean=0;
   st.charging=false;preview('');
 }
 useEffect(()=>{
   const clear=()=>cancel();
   window.addEventListener('blur',clear);
   window.addEventListener('resize',clear);
   document.addEventListener('visibilitychange',clear);
   return ()=>{
     window.removeEventListener('blur',clear);
     window.removeEventListener('resize',clear);
     document.removeEventListener('visibilitychange',clear);
     clear();
   };
   // eslint-disable-next-line react-hooks/exhaustive-deps
 },[st]);
 function read(e:PointerEvent<HTMLDivElement>,a:Contact){
   const i=flick(e.clientX-a.x,e.clientY-a.y);
   // Up is the straight pop here. The compact labeled pads retain their
   // original up-for-FS-180 shortcut.
   return trickIndex(i===4&&!a.air?0:i,a.right,st.switched);
 }
 function down(e:PointerEvent<HTMLDivElement>){
   if(e.button!==0||touch.current)return;
   try{e.currentTarget.setPointerCapture(e.pointerId);}catch{return;}
   game.route=[];
   const r=e.currentTarget.getBoundingClientRect();
   const right=e.clientX-r.left>=r.width/2;
   const a:Contact={id:e.pointerId,x:e.clientX,y:e.clientY,right,high:e.clientY-r.top<r.height*.5,
     air:!!st.start,balancing:st.balancing,timer:0,pushed:false};
   touch.current=a;
   if(a.balancing){st.lean=right?1:-1;return;}
   if(a.air){preview(a.high?right?'Backside':'Frontside':'Catch');return;}
   if(!right){st.charging=true;return;}
   // Wait until a thumb has settled before pushing so a quick nose swipe
   // cannot also accelerate. Repeated pushes have a full stride between them.
   const push=()=>{
     if(touch.current!==a||st.start||st.balancing)return;
     a.pushed=true;game.pushBoard();preview('Push');
     a.timer=window.setTimeout(push,620);
   };
   a.timer=window.setTimeout(push,270);
 }
 function move(e:PointerEvent<HTMLDivElement>){
   const a=touch.current;if(!a||a.id!==e.pointerId)return;
   if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<14)return;
   window.clearTimeout(a.timer);
   if(a.balancing)st.lean=0;
   preview(st.preview(read(e,a),game.jump));
 }
 function up(e:PointerEvent<HTMLDivElement>){
   const a=touch.current;if(!a||a.id!==e.pointerId)return;
   const swipe=Math.hypot(e.clientX-a.x,e.clientY-a.y)>=14;
   cancel();
   if(a.air&&!st.start)return;
   if(swipe){game.jumpNow(read(e,a));return;}
   if(a.balancing)return;
   if(a.air){
     if(a.high)st.direct(a.right?-1:1,game.jump);
     else game.jumpNow();
   }else if(a.right){if(!a.pushed)game.pushBoard();}
   else game.jumpNow();
 }
 function lost(e:PointerEvent<HTMLDivElement>){if(touch.current?.id===e.pointerId)cancel();}
 return <div className={s.surface} aria-label="Skating gestures" onPointerDown={down}
   onPointerMove={move} onPointerUp={up} onPointerCancel={lost} onLostPointerCapture={lost}
   onContextMenu={e=>e.preventDefault()}>
   {label&&<span data-right={!!touch.current?.right}>{label}</span>}
 </div>;
}
