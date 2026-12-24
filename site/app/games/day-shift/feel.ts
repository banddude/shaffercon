// A small tap in the hand when something clicks, lands or goes wrong.
let pad:HTMLLabelElement|null=null;
export function feel(k:1|2|3){
 if(typeof document==='undefined')return;
 try{
  if(typeof navigator.vibrate==='function'){navigator.vibrate(k===1?7:k===2?17:[24,34,32]);return;}
  // An iPhone only taps back for a switch, so there is one out of sight.
  if(!pad){
   pad=document.createElement('label');pad.setAttribute('aria-hidden','true');pad.style.cssText='position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
   const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');i.tabIndex=-1;pad.append(i);document.body.append(pad);
  }
  pad.click();if(k>1)setTimeout(()=>pad?.click(),60);
 }catch{}
}
/** How each sound feels. Anything missing is only a sound. */
export const touch:Record<string,1|2|3|undefined>={click:1,tick:1,ratchet:1,pop:1,zip:1,good:1,coin:1,snap:2,clunk:2,hammer:2,thud:2,great:2,squeak:1,bad:2,buzz:3,boom:3};
