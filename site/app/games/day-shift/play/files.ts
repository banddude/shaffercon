// Getting the game across a bad connection. Everything is fetched ahead of time, counted
// for the progress bar and tried again when the line drops.
import {run,stash,unpack,type Tight} from './tight';
export type Item={f:string;b:number};
export type Pack={/** Which version of the game this is. */v?:string;boot:string;css:Item;now:Item[];story:Item[];later:Item[];loading:string;/** The site's typefaces, held back so they don't race the game. */fonts?:string;/** The same first files in one tight package, for slow lines. */tight?:Tight;/** Styles for the rooms, or for the side gigs, before one of their screens opens. */wear?:(wave:'story'|'later')=>Promise<void>;/** Waits for the rooms' files to be here. */rooms?:()=>Promise<unknown>;/** A character file, once it has arrived. */take?:(f:string)=>Promise<Uint8Array>;/** Loads one more piece of the game. */piece?:typeof piece;/** Remembers which button was pressed. */began?:typeof began};
declare global{interface Window{__dayShift?:Pack}}
export const pack=()=>typeof window==='undefined'?undefined:window.__dayShift;
const got=new Map<string,Promise<void>>(),part=new Map<string,number>(),bins=new Map<string,Uint8Array>();
export const hears=new Set<(share:number)=>void>();
let goal:Item[]=[];
const tell=()=>{const all=goal.reduce((s,x)=>s+x.b,0)||1,have=goal.reduce((s,x)=>s+Math.min(x.b,part.get(x.f)??0),0);for(const h of hears)h(have/all);};
const pause=(ms:number)=>new Promise<void>(d=>{const t=setTimeout(done,ms);function done(){clearTimeout(t);window.removeEventListener('online',done);d();}window.addEventListener('online',done);});
/** Is this a slow line? Judged by how long the page itself took to get this far. */
function judge(){
 const c=(navigator as {connection?:{saveData?:boolean;effectiveType?:string;downlink?:number}}).connection;
 if(c&&(c.saveData||c.effectiveType&&c.effectiveType!=='4g'||(c.downlink??9)<1.5))return true;
 const n=performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming|undefined;if(!n?.responseStart||n.transferSize===0||new URL(n.name).pathname!==location.pathname)return false;
 const far=n.responseStart-n.requestStart,took=performance.now()-n.responseStart;return took>100&&(took>200||far>110);
}
// ------------------------------------------------ two addresses
// Every file lives at two addresses. At the first one the network keeps what it saw for a year, and that goes for "not found"
// too, if somebody asked a moment before the file was there. Then the whole game comes from the other one.
const YEAR='/_next/static/day-shift/',PLAIN='/games/day-shift/app/',SECOND='day-shift-second';let second=false,/** Where the running game came from. */from=false;try{second=!!sessionStorage.getItem(SECOND);}catch{}
export const other=(f:string)=>!f.startsWith(YEAR)?f:/^crew-\d-/.test(f.slice(YEAR.length))?f.slice(YEAR.length).replace(/^(crew-\d)-(\w+)\.bin$/,'/games/day-shift/$1.bin?v=$2'):PLAIN+f.slice(YEAR.length);
const at=(f:string)=>second?other(f):f;
const turn=(on=true)=>{second=on;try{if(on)sessionStorage.setItem(SECOND,'1');else sessionStorage.removeItem(SECOND);}catch{}};
// ------------------------------------------------ the game got an update while you were here
const AGAIN='day-shift-again';let start='',leaving=false;
const never=()=>new Promise<never>(()=>{});
/** Is this page still the one the game on the server belongs to? An update takes the old files away. */
export async function check():Promise<'new'|'same'|'lost'>{
 const k=pack();if(!k)return 'lost';
 try{const r=await fetch('/games/day-shift/app/manifest.json?at='+Date.now(),{cache:'no-store'});return r.ok?((await r.json()) as Pack).v===k.v?'same':'new':'lost';}catch{return 'lost';}
}
const note=()=>sessionStorage.setItem(AGAIN,JSON.stringify({at:Date.now(),start}));
/** Which button got pressed. A new page picks up from there. */
export function began(which:string){start=which;if(leaving)try{note();}catch{}}
/** Get the new page. Once a minute at most, so it can never chase its own tail. */
export function renew(){
 if(leaving)return true;
 try{const was=JSON.parse(sessionStorage.getItem(AGAIN)??'null') as {at:number}|null;if(was&&Date.now()-was.at<60000)return false;note();}catch{return false;}
 leaving=true;location.replace(location.pathname+'?r='+Date.now().toString(36)+location.hash);return true;
}
/** Fresh from the update. What were you about to do? */
export function resume(){
 if(!/[?&]r=/.test(location.search))return '';history.replaceState(history.state,'',location.pathname+location.hash);
 try{const was=JSON.parse(sessionStorage.getItem(AGAIN)??'null') as {at:number;start:string}|null;if(!was?.start||Date.now()-was.at>90000)return '';sessionStorage.setItem(AGAIN,JSON.stringify({at:was.at,start:''}));return was.start;}catch{return '';}
}
/** Load one more piece of the game. If its file is gone, the game got an update while this page was open, and the new page takes it from here. */
export async function piece<T>(load:()=>Promise<T>,patient=false):Promise<T>{
 for(let n=0;;n++)try{return await load();}catch(e){
  // Some browsers remember a failed download for as long as the page is open. Then a new page is the only way, too.
  const q=await check();if(q==='new'&&renew())return never();if(q==='same'&&(n>1||second!==from)){turn(!from);if(renew())return never();turn(from);}
  if(n>=(patient?99:2))throw e;await pause(Math.min(8000,700*1.6**n));
 }
}
let verdict:boolean|undefined;export const slowLine=()=>verdict??=judge();
/** Pull one file into the browser's cache. */
export function grab(x:Item,urgent=true){
 if(x.f.endsWith('.css'))return sheet(x);
 let p=got.get(x.f);if(p)return p;
 p=(async()=>{let gone=false;for(let n=0;;n++)try{
  const ask=()=>fetch(at(x.f),{priority:urgent?'high':'low'} as RequestInit);let r=await ask();
  if(r.status===404){if(urgent&&await check()==='new'&&renew())return never();if(!second&&other(x.f)!==x.f){turn();r=await ask();}}
  // Nobody needs it yet, and it is not there. Whoever does need it finds out why.
  gone=r.status===404&&!urgent;if(!r.ok)throw new Error(x.f+' '+r.status);
  const bin=x.f.includes('.bin');if(!r.body){const b=await r.arrayBuffer();if(bin)bins.set(x.f,new Uint8Array(b));part.set(x.f,x.b);tell();return;}
  // Sizes in the list are compressed, the bytes here are not. Close enough for a bar.
  const read=r.body.getReader(),k=/\.(js|css)/.test(x.f)?.31:1,keep:Uint8Array[]=[];let sum=0;for(;;){const {done,value}=await read.read();if(done)break;if(bin)keep.push(value);sum+=value.length*k;part.set(x.f,Math.min(x.b*.97,sum));tell();}
  if(bin){const b=new Uint8Array(sum);let at=0;for(const v of keep){b.set(v,at);at+=v.length;}bins.set(x.f,b);}
  part.set(x.f,x.b);tell();return;
 }catch(e){if(gone||n>=9)throw e;await pause(Math.min(8000,500*1.8**n));}})();
 p.catch(()=>got.delete(x.f));got.set(x.f,p);return p;
}
/** The styles arrive through a normal stylesheet link, so they are only downloaded once. */
export function sheet(x:Item):Promise<void>{
 let p=got.get(x.f);if(p)return p;
 p=(async()=>{for(let n=0;;n++){
  const l=document.createElement('link');l.rel='stylesheet';l.href=n%2?other(x.f):at(x.f);l.dataset.dayShift='';
  const ok=await new Promise<boolean>(d=>{l.onload=()=>d(true);l.onerror=()=>d(false);document.head.append(l);});
  if(ok){part.set(x.f,x.b);tell();return;}l.remove();if(n>=9)throw new Error(x.f);await pause(Math.min(8000,500*1.8**n));
 }})();
 p.catch(()=>got.delete(x.f));got.set(x.f,p);return p;
}
let tight:Promise<boolean>|null=null;
/** On a slow line the first files come as one tight package. If that goes wrong, they come the usual way. */
function boxed(k:Pack){return tight??=!k.tight||!slowLine()?Promise.resolve(false):unpack(k.tight,b=>{part.set(k.tight!.f,b);tell();}).then(()=>true,()=>false);}
/** Everything the city needs, and the first room too when the story starts indoors. */
export async function first(story=false){
 const k=pack();if(!k)return;const more=story?k.story:[],loose=[k.css,...k.now],big=k.now.filter(x=>x.f.includes('.bin')),small=!!k.tight&&slowLine();
 goal=small?[k.tight!,...big,...more]:[...loose,...more];tell();
 // The city can go up before the people arrive, so nobody waits here for the character files.
 for(const x of [...big,...more])grab(x).catch(()=>{});
 if(await boxed(k))return;if(small){goal=[...loose,...more];tell();}
 await Promise.all(loose.filter(x=>!big.includes(x)).map(x=>grab(x)));
}
export const rooms=()=>Promise.all((pack()?.story??[]).map(x=>grab(x)));
export const take=async(f:string)=>{const k=pack()!,x=[...k.now,...k.story].find(q=>q.f===f)??{f,b:0};await grab(x);return bins.get(f)!;};
/** Start the game, from wherever its files ended up. */
export const shell=async():Promise<typeof import('./shell')>=>{from=second;return await tight?run(pack()!.tight!.shell) as Promise<typeof import('./shell')>:second&&pack()?.tight?import(/* @vite-ignore */PLAIN+pack()!.tight!.shell):import('./shell');};
export const wear=(wave:'story'|'later')=>{const x=pack()?.[wave].find(q=>q.f.endsWith('.css'));return x?sheet(x):Promise.resolve();};
/** The rest of the game, quietly, a couple of files at a time. */
export async function rest(){
 const k=pack();if(!k)return;const list=[...k.story,...k.later];
 await Promise.all([0,1,2].map(async()=>{for(let x=list.shift();x;x=list.shift())try{await grab(x,false);}catch{}}));
}
/** After the first visit the game lives on the device. */
export function keep(){
 if(!pack()||!('serviceWorker' in navigator)||location.protocol!=='https:'&&location.hostname!=='localhost'&&location.hostname!=='127.0.0.1')return;
 void stash().catch(()=>{}).then(()=>navigator.serviceWorker.register('/games/day-shift/sw.js',{scope:'/games/day-shift/'})).catch(()=>{});
}
