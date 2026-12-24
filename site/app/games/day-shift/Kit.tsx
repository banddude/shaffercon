'use client';

import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {ArrowRight,Backpack,Check,Lock,Megaphone,PaintBucket,Package,Truck,X} from 'lucide-react';
import type {Adventure} from './adventure';
import {gear,type Shot} from './cityGame';
import {deeds} from './deeds';
import {signAt,trimOf,trims,type Slot,type Trim} from './vanshop';
import s from './kit.module.css';

const slots:[Slot,string,typeof Lock][]=[['paint','Paint',PaintBucket],['roof','Roof',Package],['horn','Horn',Megaphone]];
type Props={game:Adventure;/** The camera pointed at the van. There isn't one on the flat map. */shot:Shot|null;change:()=>void;horn:(id:string)=>void;done:()=>void};
export default function Kit({game,shot,change,horn,done}:Props){
 const a=game.data,rig=game.log.rig,[tab,setTab]=useState<'gear'|'van'>(()=>gear.every(g=>a.owned.includes(g.id))?'van':'gear'),[slot,setSlot]=useState<Slot>('paint'),[pick,setPick]=useState<Trim|null>(null),box=useRef<HTMLElement>(null);
 // Whatever the panel leaves open is the van's stage.
 useLayoutEffect(()=>{const e=box.current,room=e?.parentElement;if(!e||!room||!shot)return;const fit=()=>{const r=e.getBoundingClientRect(),q=room.getBoundingClientRect(),W=q.width,H=q.height,side=r.left-q.left,top=r.top-q.top;shot.frame=side>W*.34?{x:side/2/W,y:.5,w:side/W,h:1}:{x:.5,y:top*.54/H,w:1,h:Math.max(.2,top*.92/H)};};fit();const o=new ResizeObserver(fit);o.observe(e);o.observe(room);return ()=>o.disconnect();},[shot,tab]);
 const locked=(t:Trim)=>t.prize==='list'&&game.log.list.length<deeds.length||t.prize==='lifts'&&game.log.lifts.n<signAt,mine=(t:Trim)=>!locked(t)&&(!t.cost||rig.own.includes(t.id)),on=(t:Trim)=>(pick?.slot===t.slot?pick.id:rig[t.slot])===t.id;
 /** Try it on first. Anything you own goes straight on the van. */
 function choose(t:Trim){
  if(t.slot==='horn')horn(t.id);if(mine(t)){game.fit(t.id);setPick(null);if(shot)shot.wear=undefined;}else{setPick(t);if(shot)shot.wear={paint:rig.paint,roof:rig.roof,[t.slot]:t.id} as Shot['wear'];}change();
 }
 function buy(){if(pick&&game.fit(pick.id)){if(shot)shot.wear=undefined;setPick(null);change();}}
 useEffect(()=>box.current?.focus({preventScroll:true}),[]);
 const show=pick??null,short=show?show.cost-a.money:0,worn=trimOf(rig[slot])!,row=trims.filter(t=>t.slot===slot);
 return <section ref={box} tabIndex={-1} className={s.kit} role="dialog" aria-modal="true" aria-labelledby="kitHeading" data-van={!!shot}>
  <header><div className={s.tabs} role="tablist"><button role="tab" aria-selected={tab==='gear'} onClick={()=>{setTab('gear');setPick(null);if(shot)shot.wear=undefined;}}><Backpack size={17}/>Gear</button><button role="tab" aria-selected={tab==='van'} onClick={()=>setTab('van')}><Truck size={18}/>Van</button></div><strong>${a.money.toLocaleString()}</strong><button className={s.close} aria-label="Close" onClick={done}><X size={20}/></button></header>
  {tab==='gear'?<>
   <h2 id="kitHeading" className="sc-display">Gear shop</h2>
   {gear.map(g=><button className={s.gear} key={g.id} disabled={a.owned.includes(g.id)||a.money<g.cost} onClick={()=>{game.buy(g.id);change();}}><span>{g.name}<small>{g.detail}</small></span>{a.owned.includes(g.id)?<Check/>:'$'+g.cost}</button>)}
  </>:<>
   <h2 id="kitHeading" className="sc-display">Van shop</h2>
   <div className={s.slots}>{slots.map(([id,name,Icon])=><button key={id} aria-pressed={slot===id} onClick={()=>{setSlot(id);setPick(null);if(shot)shot.wear=undefined;change();}}><Icon size={18}/>{name}</button>)}</div>
    <div className={slot==='paint'?s.paints:s.chips} data-scroll="">{row.map(t=>slot==='paint'?
     <button key={t.id} aria-label={t.name+(mine(t)?'':locked(t)?', locked':', $'+t.cost)} aria-pressed={on(t)} onClick={()=>choose(t)} style={{background:'#'+t.color!.toString(16).padStart(6,'0')}}>{rig.paint===t.id?<Check size={18} strokeWidth={3.4}/>:locked(t)?<Lock size={15}/>:null}</button>:
     <button key={t.id} aria-pressed={on(t)} onClick={()=>choose(t)}>{t.name}<small>{rig[t.slot]===t.id?'On the van':mine(t)?'Yours':locked(t)?'Locked':'$'+t.cost}</small></button>)}</div>
   <div className={s.deal} aria-live="polite">{show?<><span><b>{show.name}</b><small>{show.line}</small></span>{locked(show)?<em>{show.prize==='lifts'?game.log.lifts.n+' of '+signAt+' lifts':game.log.list.length+' of '+deeds.length+' done'}</em>:<button disabled={short>0} onClick={buy}>{short>0?'$'+short.toLocaleString()+' short':'Buy · $'+show.cost}</button>}</>:<span><b>{worn.name}</b><small>{worn.won??worn.line}</small></span>}</div>
  </>}
  {tab==='gear'&&<button className={s.back} onClick={done}>Back to LA <ArrowRight size={17}/></button>}
 </section>;
}
