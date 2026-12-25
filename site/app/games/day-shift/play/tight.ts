// The slow-line way in. The game's first code travels as one tightly packed file (see
// scripts/squeeze) and gets unpacked in the background while the rest of it is still arriving.
import type {Item} from './files';
export type Tight=Item&{/** Size and checksum of the text inside. */n:number;sum:number;/** File names and their lengths, in order. */parts:[string,number][];/** The unpacker. */tool:string;/** The piece that starts the game. */shell:string};
type Tool={memory:WebAssembly.Memory;input():number;output():number;start():void;more(have:number,all:number,size:number):number};

/** Runs in a worker, so nothing on the screen ever waits for it. If the line drops, it picks up where it stopped. */
function job(){
 const me=self as unknown as {onmessage:((e:MessageEvent)=>void)|null;postMessage(m:unknown,t?:Transferable[]):void};
 me.onmessage=async e=>{
  const {url,all,size,sum,tool}=e.data as {url:string;all:number;size:number;sum:number;tool:Uint8Array<ArrayBuffer>};
  try{
   const x=(await WebAssembly.instantiate(tool)).instance.exports as unknown as Tool;x.start();let have=0,n=0;
   for(let tries=0;;tries++)try{
    const r=await fetch(url,have?{headers:{Range:'bytes='+have+'-'}}:{priority:'high'} as RequestInit);if(r.status===404)tries=99;if(!r.ok||!r.body)throw 0;
    let skip=r.status===206?0:have;const read=r.body.getReader();
    for(;;){const {done,value}=await read.read();if(done)break;const v=value.subarray(Math.min(skip,value.length));skip-=value.length-v.length;if(!v.length)continue;
     if(have+v.length>all)throw 0;new Uint8Array(x.memory.buffer).set(v,x.input()+have);have+=v.length;tries=0;me.postMessage(have);n=x.more(have,all,size);}
    if(have===all)break;throw 0;
   }catch{if(tries>9)throw 0;await new Promise(d=>setTimeout(d,Math.min(8000,500*1.8**tries)));}
   const text=new Uint8Array(x.memory.buffer).slice(x.output(),x.output()+n);let h=0x811c9dc5;for(let i=0;i<n;i++)h=Math.imul(h^text[i],0x01000193);
   if(n!==size||h>>>0!==sum)throw 0;me.postMessage(text,[text.buffer]);
  }catch{me.postMessage(null);}
 };
}
const text=new Map<string,string>(),links=new Map<string,Promise<string>>();let base='';
/** Can this browser run the unpacker? It asks for the same four-numbers-at-once math. */
const able=(tool:Uint8Array<ArrayBuffer>)=>{try{return typeof Worker==='function'&&WebAssembly.validate(tool);}catch{return false;}};
export function unpack(k:Tight,tell:(bytes:number)=>void):Promise<void>{
 return new Promise((done,fail)=>{
  const tool=Uint8Array.from(atob(k.tool),c=>c.charCodeAt(0));if(!able(tool)){fail(new Error('No unpacker'));return;}
  const src=URL.createObjectURL(new Blob(['('+job+')()'],{type:'text/javascript'})),w=new Worker(src),end=()=>{w.terminate();URL.revokeObjectURL(src);};
  w.onerror=()=>{end();fail(new Error('Unpacker stopped'));};
  w.onmessage=e=>{
   if(typeof e.data==='number'){tell(e.data);return;}end();if(!e.data){fail(new Error('Bad package'));return;}
   const all=e.data as Uint8Array<ArrayBuffer>,read=new TextDecoder();let at=0;for(const [name,n] of k.parts){text.set(name,read.decode(all.subarray(at,at+n)));at+=n;}
   base=k.f.replace(/[^/]+$/,'');const css=k.parts.find(([n])=>n.endsWith('.css'));if(css){const s=document.createElement('style');s.dataset.dayShift='';s.textContent=text.get(css[0])!;document.head.append(s);}
   done();
  };
  w.postMessage({url:new URL(k.f,location.href).href,all:k.b,size:k.n,sum:k.sum,tool});
 });
}
/** Hand one of the game's files to the browser as a module, along with everything it leans on. */
function link(name:string):Promise<string>{
 let p=links.get(name);if(p)return p;
 p=(async()=>{
  let t=text.get(name);if(t===undefined){let r=await fetch(base+name);if(!r.ok)r=await fetch('/games/day-shift/app/'+name);if(!r.ok)throw new Error(name);t=await r.text();}
  const needs=[...new Set([...t.matchAll(/(?:from|import)"\.\/([\w-]+\.js)"/g)].map(m=>m[1]))],at=new Map(await Promise.all(needs.map(async n=>[n,await link(n)] as const)));
  t=t.replace(/(from|import)"\.\/([\w-]+\.js)"/g,(_,w,n)=>w+'"'+at.get(n)+'"').replace(/import\("\.\/([\w-]+\.js)"\)/g,'__dayShiftPart("$1")');
  return URL.createObjectURL(new Blob([t],{type:'text/javascript'}));
 })();
 p.catch(()=>links.delete(name));links.set(name,p);return p;
}
export const run=(name:string)=>link(name).then(u=>import(/* @vite-ignore */u));
(globalThis as {__dayShiftPart?:typeof run}).__dayShiftPart=run;
/** Leave the unpacked files where the offline copy looks first, so nothing is downloaded twice. */
export async function stash(){
 if(!text.size||typeof caches==='undefined')return;const c=await caches.open('day-shift-unpacked');
 for(const [n,t] of text)await c.put(base+n,new Response(t,{headers:{'content-type':n.endsWith('.css')?'text/css':'text/javascript'}}));
}
