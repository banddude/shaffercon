import {useRef,useEffect,useCallback,type PointerEvent as ReactPointer} from 'react';

// The stick owns one pointer. A second finger is free to flick, catch or lean.
// Some mobile browsers interrupt a drag without returning capture to the node.
export function useStick(takeOver:()=>void){
 const knob=useRef<HTMLSpanElement>(null);
 const owner=useRef<{id:number;node:HTMLDivElement}|null>(null);
 const joy=useRef({x:0,z:0});
 const reset=useCallback(()=>{
   const old=owner.current;
   owner.current=null;
   joy.current={x:0,z:0};
   if(knob.current)knob.current.style.transform='';
   if(old?.node.hasPointerCapture(old.id))old.node.releasePointerCapture(old.id);
 },[]);
 useEffect(()=>{
   function end(e:PointerEvent){
     const held=owner.current;
     if(!held||held.id!==e.pointerId)return;
     if(e.type==='lostpointercapture'&&e.target!==held.node)return;
     reset();
   }
   function finish(e:TouchEvent){if(!e.touches.length)reset();}
   function move(e:PointerEvent){
     if(e.pointerId===owner.current?.id&&!e.buttons&&e.pointerType!=='touch')reset();
   }
   const listeners={pointerup:end,pointercancel:end,lostpointercapture:end,pointermove:move,
     touchend:finish,touchcancel:finish,blur:reset,pagehide:reset,resize:reset,orientationchange:reset};
   for(const [name,handler] of Object.entries(listeners))window.addEventListener(name,handler as EventListener,true);
   document.addEventListener('visibilitychange',reset);
   return ()=>{
     for(const [name,handler] of Object.entries(listeners))window.removeEventListener(name,handler as EventListener,true);
     document.removeEventListener('visibilitychange',reset);
     reset();
   };
 },[reset]);
 function stick(e:ReactPointer<HTMLDivElement>){
   const node=e.currentTarget;
   if(e.type==='pointerdown'){
     if(e.button!==0)return;
     const held=owner.current;
     if(held&&held.id!==e.pointerId&&held.node.hasPointerCapture(held.id))return;
     reset();takeOver();
     try{node.setPointerCapture(e.pointerId);}catch{return;}
     owner.current={id:e.pointerId,node};
   }
   if(owner.current?.id!==e.pointerId)return;
   if(!e.buttons&&e.pointerType!=='touch'){reset();return;}
   const box=node.getBoundingClientRect(),r=box.width*.33;
   const x=e.clientX-box.x-box.width/2,z=e.clientY-box.y-box.height/2;
   const len=Math.hypot(x,z);
   // A small dead zone keeps the board still when a thumb rests at center.
   const scale=Math.max(0,Math.min(1,(len/r-.13)/.87))/Math.max(.001,len);
   joy.current={x:x*scale,z:z*scale};
   if(knob.current)knob.current.style.transform='translate('+x*r*scale+'px,'+z*r*scale+'px)';
 }
 return {knob,joy,stick,reset};
}
