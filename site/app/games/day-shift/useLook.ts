import {useCallback,useRef,type PointerEvent,type WheelEvent} from 'react';

type Hold={x:number;y:number;ox:number;oy:number;t:number;moved:boolean};
/** A finger on the open world. A quick touch is a tap, a drag looks around and two fingers zoom. */
export function useLook(tap:(x:number,y:number)=>void,turn:(dx:number,dy:number)=>void,zoom:(k:number)=>void){
 const held=useRef(new Map<number,Hold>()),gap=useRef(0);
 const reset=useCallback(()=>{held.current.clear();gap.current=0;},[]);
 function look(e:PointerEvent<HTMLDivElement>){
  const m=held.current;
  if(e.type==='pointerdown'){
   if(e.pointerType==='mouse'&&e.button>2)return;
   if(e.isPrimary)m.clear();m.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,t:performance.now(),moved:e.button===2});gap.current=0;
   try{e.currentTarget.setPointerCapture(e.pointerId);}catch{}return;
  }
  const h=m.get(e.pointerId);if(!h)return;
  if(e.type==='pointermove'){
   if(e.pointerType==='mouse'&&!e.buttons){m.delete(e.pointerId);return;}
   const dx=e.clientX-h.x,dy=e.clientY-h.y;h.x=e.clientX;h.y=e.clientY;
   if(!h.moved&&Math.hypot(h.x-h.ox,h.y-h.oy)<(e.pointerType==='mouse'?5:11))return;h.moved=true;
   if(m.size>1){const [a,b]=[...m.values()],d=Math.hypot(a.x-b.x,a.y-b.y);a.moved=b.moved=true;if(gap.current>20&&d>20)zoom(gap.current/d);gap.current=d;return;}
   turn(dx,dy);return;
  }
  m.delete(e.pointerId);gap.current=0;
  if(e.type==='pointerup'&&!h.moved&&performance.now()-h.t<420)tap(e.clientX,e.clientY);
 }
 const wheel=(e:WheelEvent)=>zoom(Math.exp(Math.max(-120,Math.min(120,e.deltaY))*.0016));
 return {look,wheel,reset};
}
