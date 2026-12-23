'use client';
import {useEffect,useState} from 'react';
import {createPortal} from 'react-dom';
import {X} from 'lucide-react';
import * as L from './careerLogic';
import s from './career.module.css';

const storageKey='shaffer-day-shift-career-v1';
const titles:Record<L.Stage,string>={walk:'Site walk',estimate:'Estimate',permit:'Permit',safety:'Make it safe',install:'Install',inspect:'Inspection',invoice:'Get paid'};

export function CareerMode({close}:{close:()=>void}){
 const [c,setC]=useState<L.Career|null>(null);
 const [price,setPrice]=useState(0);
 const [deposit,setDeposit]=useState(true);
 useEffect(()=>{let raw:string|null=null;try{raw=localStorage.getItem(storageKey);}catch{}setC(L.load(raw));},[]);
 useEffect(()=>{if(c)try{localStorage.setItem(storageKey,JSON.stringify(c));}catch{}},[c]);
 const a=c?.active,job=a?L.jobOf(a.job):null;
 useEffect(()=>{if(job&&c)setPrice(Math.round(L.costOf(c,job)*1.35/10)*10);
  // Reset the slider only when a different job reaches the estimate.
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[a?.job]);
 if(!c)return null;
 const rank=L.rankOf(c.xp),next=L.ranks[rank+1];
 const question=a&&job?(a.stage==='safety'?L.safety:a.stage==='install'?job.build[a.step]:null):null;
 return createPortal(<div className={s.wrap} role="dialog" aria-modal="true" aria-label="Your electrical company">
  <header>
   <div><b>{L.ranks[rank].name}</b><small>Day {c.day} · ${c.cash.toLocaleString()} · ★ {c.stars.toFixed(1)}</small></div>
   <button onClick={close} aria-label="Close company"><X/></button>
  </header>
  <div className={s.bar}><i style={{width:(next?100*(c.xp-L.ranks[rank].xp)/(next.xp-L.ranks[rank].xp):100)+'%'}}/></div>
  <p className={s.note} role="status">{c.note}</p>
  {a&&job?<section>
   <ol>{L.stages.map(st=><li key={st} data-on={st===a.stage} data-done={L.stages.indexOf(st)<L.stages.indexOf(a.stage)}/>)}</ol>
   <h2>{titles[a.stage]} · {job.title}</h2>
   {a.stage==='walk'&&<><p>{job.story}</p>{job.spots.map((spot,i)=><button key={spot.name} className={s.card} disabled={a.found.includes(i)} onClick={()=>setC(L.inspectSpot(c,i))}>
     <span>{spot.name}{c.tools.includes('meter')&&spot.real&&<small>Meter says: check this</small>}{a.found.includes(i)&&<small>{spot.find}</small>}</span></button>)}</>}
   {a.stage==='estimate'&&<>
     <dl><dt>Materials</dt><dd>${L.materialsOf(c,job)}</dd><dt>Permit</dt><dd>${job.permit}</dd><dt>Labor, {L.hoursOf(c,job)} h</dt><dd>${Math.round(L.hoursOf(c,job)*L.rate*.55)}</dd><dt><b>Your cost</b></dt><dd><b>${L.costOf(c,job)}</b></dd></dl>
     <label>Your price: <b>${price}</b> ({Math.round(100*(price-L.costOf(c,job))/Math.max(1,price))}% margin)
      <input type="range" min={Math.round(L.costOf(c,job)*.9)} max={Math.round(job.budget*1.5)} step="10" value={price} onChange={e=>setPrice(+e.target.value)}/></label>
     <label className={s.check}><input type="checkbox" checked={deposit} onChange={e=>setDeposit(e.target.checked)}/> Ask ${L.depositCap(price)} down (California limit: $1,000 or 10%, whichever is less)</label>
     <button className={s.go} onClick={()=>setC(L.quote(c,price,deposit))}>Send estimate</button></>}
   {a.stage==='permit'&&<><p>Unpermitted work can fail a home sale and put your license at risk.</p><button className={s.go} onClick={()=>setC(L.pullPermit(c))}>Pull permit · ${job.permit}</button></>}
   {question&&<><p>{question.ask}</p>{question.choices.map((choice,i)=>({choice,i})).sort((x,y)=>x.choice.label.localeCompare(y.choice.label)).map(({choice,i})=>
     <button key={choice.label} className={s.card} onClick={()=>setC(L.answer(c,i))}>{choice.label}</button>)}</>}
   {a.stage==='inspect'&&<><p>The city inspector is at the door.</p><button className={s.go} onClick={()=>setC(L.inspection(c))}>Walk the inspector through</button></>}
   {a.stage==='invoice'&&<><p>Contract ${a.price} minus ${a.deposit} already paid.</p><button className={s.go} onClick={()=>setC(L.collect(c))}>Send invoice and collect</button></>}
  </section>:<section>
   <h2>Calls waiting</h2>
   {L.jobs.map(j=><button key={j.id} className={s.card} disabled={j.rank>rank} onClick={()=>setC(L.take(c,j.id))}>
     <span>{j.title}<small>{j.rank>rank?'Unlocks at '+L.ranks[j.rank].name:j.client+' · '+j.area+(c.done.includes(j.id)?' · done before':'')}</small></span></button>)}
   <h2>Truck upgrades</h2>
   {L.tools.map(t=><button key={t.id} className={s.card} disabled={c.tools.includes(t.id)||c.cash<t.cost} onClick={()=>setC(L.buyTool(c,t.id))}>
     <span>{t.name}<small>{t.detail}</small></span><b>{c.tools.includes(t.id)?'Owned':'$'+t.cost}</b></button>)}
   <p className={s.fine}>{c.count} jobs completed. This is a game. Real electrical work needs a licensed electrician, permits and local code.</p>
  </section>}
 </div>,document.body);
}
