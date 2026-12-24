'use client';
import {ArrowRight,Check} from 'lucide-react';
import type {Adventure} from './adventure';
import {deeds,share,type Deed} from './deeds';
import s from './city.module.css';

/** The next thing worth trying. */
export const nextDeed=(game:Adventure)=>deeds.find(d=>!game.log.list.includes(d.id));
export function DeedList({game,done}:{game:Adventure;done:()=>void}){
 const show=(d:Deed)=>{if(game.mark?.id===d.id){game.mark=null;game.stop();}else if(game.follow(d.id)){game.note('Follow the dots. Or tap Go and it’s automatic.');game.hold=5;}done();};
 const {list}=game.log,open=deeds.filter(d=>!list.includes(d.id)),closed=deeds.filter(d=>list.includes(d.id));
 const row=(d:Deed,ok:boolean)=><li key={d.id} data-done={ok}><i>{ok&&<Check size={15} strokeWidth={3.4}/>}</i><span><b>{d.title}</b><small>{ok?d.line:[share(d,game.far(d.id)),d.how].filter(Boolean).join(' · ')}</small></span>{!ok&&!!game.where(d.id)&&<button onClick={()=>show(d)} aria-label={(game.mark?.id===d.id?'Stop going to: ':'Show me where: ')+d.title}>{game.mark?.id===d.id?'Stop':'Show me'}</button>}<em>${d.pay}</em></li>;
 return <>
  <div className={s.tag}>{closed.length} of {deeds.length} · ${closed.reduce((n,d)=>n+d.pay,0)} earned</div>
  <h2 id="conversation" className="sc-display">The LA list</h2>
  <p>{open.length?'None of this is on the clock. All of it pays.':'That’s all of it. Los Angeles has nothing left to teach you.'}</p>
  <ul className={s.deeds}>{open.map(d=>row(d,false))}{closed.map(d=>row(d,true))}</ul>
  <div className={s.row}><button className={s.primary} onClick={done}>Back to LA <ArrowRight size={17}/></button></div>
 </>;
}
export function DeedDone({deed,left}:{deed:Deed;left:number}){
 return <div className={s.deed} role="status"><i><Check size={20} strokeWidth={3.4}/></i><span><small>{left?'LA list':'LA list, all done'}</small><b>{deed.title}</b><em>{deed.line}</em></span><strong>+${deed.pay}</strong></div>;
}
