// The first script on the page. It makes the buttons work right away and starts pulling
// the game in while you are still reading the title.
import {began,check,first,hears,pack,piece,renew,rest,resume,keep,rooms,shell as start,slowLine,take,wear} from './files';
import {commute} from './commute';

const home=document.getElementById('day-shift'),k=pack();
type Shell=typeof import('./shell');
let shell:Promise<Shell>|null=null,picked='';
const open=()=>shell??=first(picked==='story').then(()=>{window.dispatchEvent(new Event('day-shift-here'));return start();}).catch(e=>{shell=null;throw e;});
/** Sound has to be opened by a tap, and by the time the game is here the tap is long over. */
function tune(){
 try{if(localStorage.getItem('shaffer-day-shift-sound')==='off')return;const w=window as Window&{webkitAudioContext?:typeof AudioContext;__dayShiftAudio?:AudioContext},A=window.AudioContext||w.webkitAudioContext;if(!A)return;
  const c=w.__dayShiftAudio??=new A({latencyHint:'interactive'});void c.resume();const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,22050);s.connect(c.destination);s.start();}catch{}
}
function press(e:Event){
 const b=(e.target as HTMLElement|null)?.closest<HTMLElement>('[data-start]');if(!b||!home||picked)return;
 e.preventDefault();e.stopPropagation();picked=b.dataset.start!;began(picked);tune();shell=null;const frame=home.querySelector<HTMLElement>(':scope>div');
 if(frame&&k){frame.dataset.open='true';frame.innerHTML=k.loading;const bar=frame.querySelector<HTMLElement>('[data-bar]'),say=frame.querySelector<HTMLElement>('[data-say]');let slow=0;
  const show=(s:number)=>{if(bar)bar.style.transform='scaleX('+Math.max(.04,s)+')';};hears.add(show);
  // A slow line gets a street to skate down instead of a bar to stare at.
  let ride:ReturnType<typeof commute>|null=null;const box=frame.querySelector<HTMLElement>('[role=status]')!;
  const hop=()=>{if(ride)return;ride=commute(box,()=>false);box.dataset.ride='';if(say)say.textContent='LA is on its way';};if(slowLine())hop();
  const t=setInterval(()=>{slow++;if(slow===1)hop();if(say&&slow===9)say.textContent='Traffic is bad. Still coming.';if(say&&slow===20)say.textContent='Taking side streets. Almost there.';},900);
  // The city gets built behind this screen. When it is standing, the door opens.
  let open=()=>{};const w=window as Window&{__dayShiftGate?:Promise<void>};const city=picked!=='gigs';if(city){w.__dayShiftGate=new Promise<void>(d=>{open=d;});frame.style.zIndex='9102';}
  window.addEventListener('day-shift-playing',()=>{w.__dayShiftGate=undefined;frame.remove();},{once:true});
  const enter=()=>{clearInterval(t);const n=ride?.bolts;ride?.stop();if(n)try{sessionStorage.setItem('day-shift-bolts',String(n));}catch{}open();};
  window.addEventListener('day-shift-built',()=>{
   hears.delete(show);show(1);clearInterval(t);if(!ride?.played){enter();return;}
   // Mid-trick? Finish it. The door stays open.
   if(say)say.textContent='LA is ready';const b=document.createElement('button');b.type='button';b.textContent='Drop in';b.addEventListener('click',enter,{once:true});box.append(b);
  },{once:true});
  void go(city).then(()=>{if(!city){clearInterval(t);ride?.stop();}});
 }else void go();
}
async function go(behind=false){
 for(;;)try{const m=await open();home!.removeEventListener('click',press,true);m.mount(home!,picked,behind);break;}
 catch{const say=home?.querySelector<HTMLElement>('[data-say]');if(say)say.textContent='No signal. Trying again.';await new Promise(d=>setTimeout(d,2500));}
}
/** Somebody who has played before should not be asked to start over. */
function welcome(){
 try{const s=JSON.parse(localStorage.getItem('shaffer-day-shift-v1')||'null');if(!s?.company?.seen?.includes('me'))return;
  const b=home!.querySelector('[data-start=story]');if(b?.lastChild)b.lastChild.textContent='Continue';}catch{}
}
if(home){
 if(k)Object.assign(k,{wear,rooms,take,piece,began});home.addEventListener('click',press,true);welcome();
 const lean=(navigator as {connection?:{saveData?:boolean}}).connection?.saveData;
 // The cover picture and the typefaces are nice to have. On a slow line the game goes first.
 const dress=()=>{home.dataset.art='';if(k?.fonts&&!document.querySelector('style[data-fonts]')){const s=document.createElement('style');s.dataset.fonts='';s.textContent=k.fonts;document.head.append(s);}};
 if(lean||!slowLine())dress();else window.addEventListener('day-shift-here',dress,{once:true});
 // Every second counts on a slow line, so the game starts coming in with the page. With data saver on, wait for a tap.
 if(!lean)open().then(m=>{if(!picked){home.removeEventListener('click',press,true);m.mount(home,'');}}).then(rest).then(()=>{window.dispatchEvent(new Event('day-shift-ready'));keep();}).catch(()=>{});
 window.addEventListener('day-shift-playing',()=>{void rest().then(()=>{window.dispatchEvent(new Event('day-shift-ready'));keep();});},{once:true});
 // On a slow line the copy on this device goes up first, and it can be an old one. If the new game arrives before you press anything, you get that one.
 const idle=()=>!picked&&!!home.querySelector('[data-start]')&&window.scrollY<innerHeight*.6,fresh=()=>{if(idle())void check().then(q=>{if(q==='new'&&idle())renew();});};
 const mind=navigator.serviceWorker;if(mind?.controller)mind.addEventListener('controllerchange',fresh,{once:true});
 // The same when you come back to a page that has been sitting there for a while.
 let left=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)left=Date.now();else if(left&&Date.now()-left>600000)fresh();});
 // How often does this phone draw when there is nothing to do? Saving battery, it is half as often, and then the game should not blame its own pictures.
 let last=0;const gaps:number[]=[],beat=(t:number)=>{if(last)gaps.push(t-last);last=t;if(gaps.length<25)requestAnimationFrame(beat);else (window as Window&{__dayShiftPace?:number}).__dayShiftPace=gaps.sort((a,b)=>a-b)[12];};requestAnimationFrame(beat);
 const back=resume();if(back)home.querySelector<HTMLElement>('[data-start='+back+']')?.click();
}
