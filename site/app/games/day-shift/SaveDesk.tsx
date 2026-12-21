'use client';

import {useEffect,useRef,useState} from 'react';
import {Cloud,Copy,Download,Upload,X} from 'lucide-react';
import {decode,gigs,isActivity,key} from './cityGame';
import type {Adventure} from './adventure';
import s from './saveDesk.module.css';

const endpoint='https://shaffer-arcade.banddude.chatgpt.site/api/save';
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const slot=key+'-cloud',backup=key+'-undo';
type Link={code:string;revision:number;modified:number};
type Candidate={link:Link|null;raw:string;summary:string};
const display=(v:string)=>v.match(/.{1,4}/g)?.join('-')||'';
const valid=(v:string)=>/^[A-HJ-NP-Z2-9]{26}$/.test(v);
const create=()=>Array.from(crypto.getRandomValues(new Uint8Array(26)),n=>alphabet[n%32]).join('');
const normalize=(v:string)=>v.replace(/[\s-]/g,'').toUpperCase();
const read=(name:string)=>{try{return localStorage.getItem(name);}catch{return null;}};
function savedLink():Link|null{
 try{
  const link=JSON.parse(read(slot)||'null');
  return link&&valid(link.code)&&Number.isSafeInteger(link.revision)&&link.revision>0?link:null;
 }catch{return null;}
}
function describe(raw:string){
 const data=decode(raw);
 if(!data)throw new Error('This isn’t a Day Shift save.');
 const log=JSON.parse(raw)?.dispatch;
 const id=log?.activeGig||data.current;
 const task=log?.activeGig?log.activities?.[id]:data.mini[data.current];
 let playing=log?.jam?(log.jam.practice?'Free skate':'Street skate'):log?.rally?'Van rally':log?.onCall?'Trouble Call':log?.onLab?'Field Lab':'';
 if(isActivity(id)&&task?.activity===id){
  playing=gigs[id].title;
  try{
   const step=JSON.parse(task.text);
   if(id==='tacos'&&Array.isArray(step.eaten)&&step.eaten.length===3&&step.eaten.every(Number.isInteger))playing+=' · '+step.eaten.reduce((a:number,b:number)=>a+b,0)+'/7';
   const round=id==='shop'?step.done?.length:id==='lake'?step.wave:id==='downtown'?step.stage:null;
   if([0,1,2].includes(round))playing+=' · Round '+(round+1)+'/3';
  }catch{}
 }
 return (playing?playing+' · ':'')+data.completed.length+'/11 jobs · $'+data.money+' · '+data.photos.length+' stamps';
}
async function request(action:'get'|'put'|'remove',code:string,revision=0,raw?:string){
 const timeout=new AbortController(),timer=setTimeout(()=>timeout.abort(),18000);
 try{
  const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',cache:'no-store',redirect:'error',
   referrerPolicy:'no-referrer',signal:timeout.signal,body:JSON.stringify({action,code,revision,snapshot:raw?JSON.parse(raw):undefined})});
  if(res.status===409)throw new Error('The online copy changed. Check it before continuing. Your local game is safe.');
  if(res.status===404)throw new Error('No save found. Check your code or try a backup file.');
  if(!res.ok)throw new Error('Couldn’t reach the save desk. Try again or use a file.');
  const result=await res.json();
  if(!Number.isSafeInteger(result.revision)||!Number.isFinite(result.modified))throw new Error('Unexpected response. Please try again.');
  return result;
 }finally{clearTimeout(timer);}
}
export default function SaveDesk({game,close}:{game:Adventure;close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),file=useRef<HTMLInputElement>(null);
 const [link,setLink]=useState(savedLink);
 const [input,setInput]=useState(''),[busy,setBusy]=useState(false),[note,setNote]=useState('');
 const [preview,setPreview]=useState<Candidate|null>(null),[deleting,setDeleting]=useState(false);
 const [reveal,setReveal]=useState(false);
 const raw=read(key),undo=read(backup);
 const local=!!decode(raw)&&game.saving&&!game.stale;
 useEffect(()=>{
  const el=dialog.current!;
  el.showModal();
  const before=document.body.style.overflow;document.body.style.overflow='hidden';
  return ()=>{el.close();document.body.style.overflow=before;};
 },[]);
 function remember(next:Link|null){
   if(next)localStorage.setItem(slot,JSON.stringify(next));else localStorage.removeItem(slot);
   setLink(next);setReveal(!!next);
 }
 async function run(work:()=>Promise<void>){
   if(busy)return;
   setNote('');setBusy(true);
   try{await work();}
   catch(err){setNote(err instanceof Error&&err.name==='Error'?err.message:'Couldn’t finish. Check your connection and browser storage, then try again.');}
   finally{setBusy(false);}
 }
 function store(){
  void run(async()=>{
   if(!raw||!local||game.newer())throw new Error('Reopen your latest local game first.');
   const code=link?.code||create();
   const {revision,modified}=await request('put',code,link?.revision,raw);
   setLink({code,revision,modified});setReveal(true);
   remember({code,revision,modified});
   setNote('Saved online. Keep the code private. Update again before switching devices.');
  });
 }
 function lookup(code:string){
  void run(async()=>{
   if(!valid(code))throw new Error('Enter all 26 letters and numbers in your code.');
   const {snapshot,revision,modified}=await request('get',code);
   const text=JSON.stringify(snapshot);
   setPreview({raw:text,link:{code,revision,modified},summary:describe(text)});
  });
 }
 function restore(){
  void run(async()=>{
   if(!preview)return;
   if(game.newer())throw new Error('Another tab has progressed. Reopen your latest game first.');
   if(raw&&decode(raw))localStorage.setItem(backup,raw);
   sessionStorage.removeItem(key);
   remember(preview.link);
   localStorage.setItem(key,preview.raw);
   // pagehide should never write the old running world over an import.
   game.stale=true;
   window.location.reload();
  });
 }
 function download(){
  if(!raw||!local)return;
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
  a.download='Day-Shift-LA-'+new Date().toISOString().slice(0,10)+'.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 }
 return <dialog className={s.desk} ref={dialog} aria-labelledby="save-title" onCancel={e=>{e.preventDefault();if(!busy)close();}}>
   <div className={s.heading}><span><Cloud size={18}/> Day Shift LA</span><button type="button" disabled={busy} aria-label="Close saves" onClick={close}><X size={20}/></button></div>
   <h2 id="save-title">Game saves</h2>
   <p>{local&&raw?'On this device · '+describe(raw):'Start a shift here or bring one over from another device.'}</p>
   <fieldset disabled={busy}>
   {preview?<div className={s.block}>
    <strong>{preview.link?'Online save · '+new Date(preview.link.modified).toLocaleString():'Saved game'}</strong>
    <p>{preview.summary}</p>
    <p>{local?'Replace the game on this device? Your previous progress will be available under Undo last load.':'Load this game on this device?'}</p>
    {link&&link.code!==preview.link?.code&&<p>Keep your current code before switching. This will disconnect it here.</p>}
    <div className={s.buttons}><button className={s.gold} onClick={restore}>Load this game</button><button onClick={()=>{setPreview(null);setNote('');}}>Cancel</button></div>
   </div>:deleting&&link?<div className={s.block}>
    <strong>Delete the online save?</strong><p>The code will stop working everywhere. Your local game stays here.</p>
    <div className={s.buttons}><button onClick={()=>setDeleting(false)}>Cancel</button><button onClick={()=>void run(async()=>{
       await request('remove',link.code,link.revision);remember(null);setInput('');setDeleting(false);setNote('Online copy deleted.');
    })}>Delete for good</button></div>
   </div>:<>
   {(local||link)&&<div className={s.block}>
    {link?<><strong>Online · {new Date(link.modified).toLocaleString()}</strong>
     {reveal&&<code className={s.code}>{display(link.code)}</code>}
     <div className={s.buttons}>
      <button onClick={()=>setReveal(!reveal)}>{reveal?'Hide code':'Show code'}</button>
      <button onClick={()=>void run(async()=>{setReveal(true);try{await navigator.clipboard.writeText(display(link.code));setNote('Private code copied.');}catch{setNote('Select the code above to copy it.');}})}><Copy size={16}/> Copy code</button>
     </div></>:<strong>Take your shift with you</strong>}
    <p>Autosaves stay on this device. Save online before switching. Anyone with the code can load, change or delete the online copy. Lost codes can’t be recovered.</p>
    <div className={s.buttons}>{local&&<button className={s.gold} onClick={store}><Upload size={16}/>{link?'Update online':'Save online'}</button>}
     {link&&<button onClick={()=>lookup(link.code)}>Check online save</button>}</div>
    {link&&<details><summary>Manage code</summary><p>Keep a copy first. Forgetting a code removes it from this browser only.</p>
    <div className={s.buttons}><button onClick={()=>void run(async()=>{remember(null);setNote('Code forgotten here.');})}>Forget code</button><button onClick={()=>{setNote('');setDeleting(true);}}>Delete online save</button></div></details>}
   </div>}
   <form className={s.block} onSubmit={e=>{e.preventDefault();lookup(normalize(input));}}>
    <label htmlFor="private-code">Load with a private code</label>
    <input id="private-code" value={input} maxLength={54} autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} placeholder="Paste or enter code" onChange={e=>setInput(e.target.value)}/>
    <button type="submit">Find save</button>
   </form>
   <div className={s.buttons}>
    {local&&<button onClick={download}><Download size={15}/> Save file</button>}
    <button onClick={()=>file.current?.click()}>Open file</button>
    <input type="file" accept=".json,application/json" hidden ref={file} onChange={e=>{
     const f=e.target.files?.[0];e.target.value='';if(!f)return;
     void run(async()=>{
       if(f.size>65536)throw new Error('Choose a Day Shift save file.');
       const text=await f.text();
       setPreview({raw:text,link:null,summary:describe(text)});
     });
    }}/>
    {undo&&decode(undo)&&<button onClick={()=>setPreview({raw:undo,link:null,summary:describe(undo)})}>Undo last load</button>}
   </div>
   </>}
   </fieldset>
   <div role="status" className={s.status}>{busy?'Working…':note}</div>
   <p className={s.small}>Online saves store game progress and a timestamp under your private code. No email required. On a shared device, forget your code when you’re done.</p>
 </dialog>;
}
