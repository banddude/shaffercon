'use client';
import {useState,type FormEvent} from 'react';
import s from './guide.module.css';

const consent='I am 18 or older and would like occasional emails from Shaffer Construction about new games, electrical guides and services.';
export default function Updates(){
 const [state,setState]=useState<'idle'|'sending'|'sent'|'failed'>('idle');
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();
  if(state==='sending'||state==='sent')return;
  const data=new FormData(e.currentTarget);
  if(data.get('consent')!=='yes'||data.get('website'))return;
  const read=(k:string)=>String(data.get(k)||'').trim();
  if(!read('firstName')||!read('lastName')||!read('email')){setState('failed');return;}
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
  setState('sending');
  try{
   const result=await fetch('https://shaffercon-contact-form.mikejshaffer.workers.dev',{
    method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal,
    body:JSON.stringify({firstName:read('firstName'),lastName:read('lastName'),email:read('email'),
     message:['Day Shift LA newsletter request only. Please confirm the address before adding it to the mailing list.',consent,new Date().toISOString()].join('\n'),
     attribution:{pagePath:'/games/day-shift/',pageTitle:'Day Shift LA · Adult email signup'}})
   });
   const response=await result.json();
   if(!result.ok||!response?.success||!response?.accepted)throw new Error();
   setState('sent');
  }catch{setState('failed');}finally{clearTimeout(timer);}
 }
 return <details className={s.updates}>
  <summary>Get Shaffer updates by email · 18+</summary>
  <p>This sends a signup request to our office. We keep it separate from game saves. To unsubscribe, email <a href="mailto:hello@shaffercon.com?subject=Unsubscribe">hello@shaffercon.com</a>.</p>
  {state==='sent'?<p role="status">Thanks! Your signup request was sent to Shaffer.</p>:<form onSubmit={submit} method="post">
   <input type="text" name="website" hidden tabIndex={-1} autoComplete="off"/>
   <label>First name<input required name="firstName" autoComplete="given-name" maxLength={128}/></label>
   <label>Last name<input required name="lastName" autoComplete="family-name" maxLength={128}/></label>
   <label>Email<input required name="email" type="email" autoComplete="email" maxLength={254}/></label>
   <label><input type="checkbox" name="consent" required value="yes"/>{consent}</label>
   <button type="submit" disabled={state==='sending'}>{state==='sending'?'Sending…':'Request email updates'}</button>
   {state==='failed'&&<p role="alert">We couldn’t confirm delivery. Check your details or email hello@shaffercon.com.</p>}
  </form>}
 </details>;
}
