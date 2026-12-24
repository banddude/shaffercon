// Getting the game across a bad connection. Everything is fetched ahead of time, counted
// for the progress bar and tried again when the line drops.
export type Item={f:string;b:number};
export type Pack={boot:string;css:Item;now:Item[];story:Item[];later:Item[];loading:string};
declare global{interface Window{__dayShift?:Pack}}
export const pack=()=>typeof window==='undefined'?undefined:window.__dayShift;
const got=new Map<string,Promise<void>>(),part=new Map<string,number>();
export const hears=new Set<(share:number)=>void>();
let goal:Item[]=[];
const tell=()=>{const all=goal.reduce((s,x)=>s+x.b,0)||1,have=goal.reduce((s,x)=>s+Math.min(x.b,part.get(x.f)??0),0);for(const h of hears)h(have/all);};
const pause=(ms:number)=>new Promise<void>(d=>{const t=setTimeout(done,ms);function done(){clearTimeout(t);window.removeEventListener('online',done);d();}window.addEventListener('online',done);});
/** Pull one file into the browser's cache. */
export function grab(x:Item,urgent=true){
 let p=got.get(x.f);if(p)return p;
 p=(async()=>{for(let n=0;;n++)try{
  const r=await fetch(x.f,{priority:urgent?'high':'low'} as RequestInit);if(!r.ok)throw new Error(x.f+' '+r.status);
  if(!r.body){await r.arrayBuffer();part.set(x.f,x.b);tell();return;}
  // Sizes in the list are compressed, the bytes here are not. Close enough for a bar.
  const read=r.body.getReader(),k=/\.(js|css)/.test(x.f)?.31:1;let sum=0;for(;;){const {done,value}=await read.read();if(done)break;sum+=value.length*k;part.set(x.f,Math.min(x.b*.97,sum));tell();}
  part.set(x.f,x.b);tell();return;
 }catch(e){if(n>=9)throw e;await pause(Math.min(8000,500*1.8**n));}})();
 p.catch(()=>got.delete(x.f));got.set(x.f,p);return p;
}
/** The styles arrive through a normal stylesheet link, so they are only downloaded once. */
export function sheet(x:Item):Promise<void>{
 let p=got.get(x.f);if(p)return p;
 p=(async()=>{for(let n=0;;n++){
  const l=document.createElement('link');l.rel='stylesheet';l.href=x.f;l.dataset.dayShift='';
  const ok=await new Promise<boolean>(d=>{l.onload=()=>d(true);l.onerror=()=>d(false);document.head.append(l);});
  if(ok){part.set(x.f,x.b);tell();return;}l.remove();if(n>=9)throw new Error(x.f);await pause(Math.min(8000,500*1.8**n));
 }})();
 p.catch(()=>got.delete(x.f));got.set(x.f,p);return p;
}
/** Everything the city needs, and the first room too when the story starts indoors. */
export function first(story=false){const k=pack();if(!k)return Promise.resolve();goal=[k.css,...k.now,...story?k.story:[]];tell();return Promise.all(goal.map(x=>x===k.css?sheet(x):grab(x))).then(()=>{});}
/** The rest of the game, quietly, a couple of files at a time. */
export async function rest(){
 const k=pack();if(!k)return;const list=[...k.story,...k.later];
 await Promise.all([0,1,2].map(async()=>{for(let x=list.shift();x;x=list.shift())try{await grab(x,false);}catch{}}));
}
/** After the first visit the game lives on the device. */
export function keep(){
 if(!pack()||!('serviceWorker' in navigator)||location.protocol!=='https:'&&location.hostname!=='localhost'&&location.hostname!=='127.0.0.1')return;
 navigator.serviceWorker.register('/games/day-shift/sw.js',{scope:'/games/day-shift/'}).catch(()=>{});
}
