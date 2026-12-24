// The first script on the page. It makes the buttons work right away and starts pulling
// the game in while you are still reading the title.
import {first,hears,pack,rest,keep} from './files';

const home=document.getElementById('day-shift'),k=pack();
type Shell=typeof import('./shell');
let shell:Promise<Shell>|null=null,picked='';
const open=()=>shell??=first().then(()=>import('./shell')).catch(e=>{shell=null;throw e;});
function style(){if(!k||document.querySelector('link[data-day-shift]'))return;const l=document.createElement('link');l.rel='stylesheet';l.href=k.css.f;l.dataset.dayShift='';document.head.append(l);}
/** Sound has to be opened by a tap, and by the time the game is here the tap is long over. */
function tune(){
 try{if(localStorage.getItem('shaffer-day-shift-sound')==='off')return;const w=window as Window&{webkitAudioContext?:typeof AudioContext;__dayShiftAudio?:AudioContext},A=window.AudioContext||w.webkitAudioContext;if(!A)return;
  const c=w.__dayShiftAudio??=new A({latencyHint:'interactive'});void c.resume();const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,22050);s.connect(c.destination);s.start();}catch{}
}
function press(e:Event){
 const b=(e.target as HTMLElement|null)?.closest<HTMLElement>('[data-start]');if(!b||!home||picked)return;
 e.preventDefault();e.stopPropagation();picked=b.dataset.start!;tune();const frame=home.querySelector<HTMLElement>(':scope>div');
 if(frame&&k){frame.dataset.open='true';frame.innerHTML=k.loading;const bar=frame.querySelector<HTMLElement>('[data-bar]'),say=frame.querySelector<HTMLElement>('[data-say]');let slow=0;
  const show=(s:number)=>{if(bar)bar.style.transform='scaleX('+Math.max(.04,s)+')';};hears.add(show);
  const t=setInterval(()=>{slow++;if(say&&slow===6)say.textContent='Traffic is bad. Still coming.';if(say&&slow===16)say.textContent='Taking side streets. Almost there.';},1000);
  void go(()=>{clearInterval(t);hears.delete(show);});
 }else void go();
}
async function go(done?:()=>void){
 for(;;)try{const m=await open();done?.();home!.removeEventListener('click',press,true);m.mount(home!,picked);window.dispatchEvent(new Event('day-shift-ready'));break;}
 catch{const say=home?.querySelector<HTMLElement>('[data-say]');if(say)say.textContent='No signal. Trying again.';await new Promise(d=>setTimeout(d,2500));}
}
/** Somebody who has played before should not be asked to start over. */
function welcome(){
 try{const s=JSON.parse(localStorage.getItem('shaffer-day-shift-v1')||'null');if(!s?.company?.seen?.includes('me'))return;
  const b=home!.querySelector('[data-start=story]');if(b?.lastChild)b.lastChild.textContent='Continue';}catch{}
}
if(home){
 home.addEventListener('click',press,true);style();welcome();
 const lean=(navigator as {connection?:{saveData?:boolean}}).connection?.saveData;
 // Start as soon as the page has painted. With data saver on, wait for a tap.
 if(!lean)requestAnimationFrame(()=>setTimeout(()=>{open().then(m=>{if(!picked){home.removeEventListener('click',press,true);m.mount(home,'');}window.dispatchEvent(new Event('day-shift-ready'));}).then(rest).then(keep).catch(()=>{});},0));
 window.addEventListener('day-shift-playing',()=>{void rest().then(keep);},{once:true});
}
