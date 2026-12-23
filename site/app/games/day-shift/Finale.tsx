'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {ArrowRight,Zap} from 'lucide-react';
import {credits} from './company/scenes';
import type {Company} from './company/logic';
import type {Adventure} from './adventure';
import s from './city.module.css';

/** The story is over. The city gets a minute, and so does everyone you helped. */
export default function Finale({game,c,done}:{game:Adventure;c:Company;done:()=>void}){
 const cards:[string,string][]=[['Los Angeles, tonight','Look down there. That’s your work.'],...credits.map(([,who,text]):[string,string]=>[who,text]),
  ['You',`${c.count} jobs. ${c.day} days. ${c.helped.length?c.helped.length+' neighbors helped. ':''}${c.perfect?c.perfect+' perfect scores. ':''}One very proud boss.`]];
 const [n,setN]=useState(0),over=n>=cards.length;
 useEffect(()=>{
  if(game.flight){const lit=credits.slice(0,n).filter(q=>q[0]).length;Object.assign(game.flight,{lit,at:n===0?0:credits[n-1]?.[0]?lit-1:-1});}
  if(n>=cards.length)return;
  const id=setTimeout(()=>setN(n+1),n?4400:4800);return ()=>clearTimeout(id);
 },[n,game,cards.length]);
 return <section className={s.finale} role="dialog" aria-modal="true" aria-label="The end" onClick={()=>!over&&setN(n+1)}>
  {over?<div key="end"><div className={s.tag}><Zap fill="currentColor" size={17}/> Shaffer Construction</div><h2 className="sc-display">Day Shift <em>LA</em></h2><p>Made by real electricians in Los Angeles. Thanks for keeping the lights on.</p>
   <div className={s.row}><button autoFocus className={s.primary} onClick={done}>Keep playing <ArrowRight size={18}/></button><Link href="/" prefetch={false}>Meet the real crew</Link></div></div>
  :<div key={n} aria-live="polite"><h2 className="sc-display">{cards[n][0]}</h2><p>{cards[n][1]}</p></div>}
 </section>;
}
