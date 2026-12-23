import {useRef,useEffect,useCallback,type PointerEvent as ReactPointer} from 'react';

// The stick floats to wherever the thumb lands and owns one pointer. A second finger is free to flick, catch or lean.
// Some mobile browsers interrupt a drag without returning capture to the node.
export function useStick(takeOver:()=>void,tap?:(x:number,y:number)=>void){
 const knob=useRef<HTMLSpanElement>(null),ring=useRef<HTMLElement>(null),base=useRef({x:0,y:0,dx:0,dy:0});
 const owner=useRef<{id:number;node:HTMLDivElement;x:number;y:number;t:number;moved:boolean}|null>(null);
 // A quick touch that never moved is a tap on the world, not a push of the stick.
 const poke=useRef(tap);poke.current=tap;
 const joy=useRef({x:0,z:0});
 const reset=useCallback(()=>{
   const old=owner.current;
   owner.current=null;
   joy.current={x:0,z:0};
   if(knob.current)knob.current.style.transform='';
   if(ring.current)ring.current.style.transform='';
   if(old?.node.hasPointerCapture(old.id))old.node.releasePointerCapture(old.id);
 },[]);
 useEffect(()=>{
   function end(e:PointerEvent){
     const held=owner.current;
     if(!held||held.id!==e.pointerId)return;
     if(e.type==='lostpointercapture'&&e.target!==held.node)return;
     const quick=e.type==='pointerup'&&!held.moved&&performance.now()-held.t<240;
     reset();if(quick)poke.current?.(held.x,held.y);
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
     owner.current={id:e.pointerId,node,x:e.clientX,y:e.clientY,t:performance.now(),moved:false};
     // Set the ring down under the thumb, but keep all of it on the screen.
     const c=ring.current?.getBoundingClientRect(),w=c?c.width/2:64,cx=c?c.x+w:e.clientX,cy=c?c.y+w:e.clientY;
     const x=Math.max(w+6,e.clientX),y=Math.min(window.innerHeight-w-6,e.clientY);
     base.current={x,y,dx:x-cx,dy:y-cy};if(ring.current)ring.current.style.transform='translate('+(x-cx)+'px,'+(y-cy)+'px)';
   }
   if(owner.current?.id!==e.pointerId)return;
   if(!e.buttons&&e.pointerType!=='touch'){reset();return;}
   const at=base.current,r=46,x=e.clientX-at.x,z=e.clientY-at.y;
   const len=Math.hypot(x,z);if(Math.hypot(e.clientX-owner.current.x,e.clientY-owner.current.y)>9)owner.current.moved=true;
   // A small dead zone keeps the board still when a thumb rests at center.
   const scale=Math.max(0,Math.min(1,(len/r-.16)/.84))/Math.max(.001,len);
   joy.current={x:x*scale,z:z*scale};
   if(knob.current)knob.current.style.transform='translate('+(at.dx+x*r*scale)+'px,'+(at.dy+z*r*scale)+'px)';
 }
 return {knob,ring,joy,stick,reset};
}
