'use client';
import {useEffect,useState} from 'react';
import {Plug,X,Zap} from 'lucide-react';
import type {Adventure} from './adventure';
import {bulbs,strands} from './strings';
import s from './bulbs.module.css';

const wide=()=>typeof window!=='undefined'&&window.innerWidth>window.innerHeight;
/** Sixteen bulbs, one tester. The house behind it is the scoreboard. */
export default function Bulbs({game,probe,swap,done}:{game:Adventure;probe:(i:number)=>void;swap:()=>void;done:()=>void}){
 const [cols,setCols]=useState(wide()?8:4),h=game.wiring;
 useEffect(()=>{const fit=()=>setCols(wide()?8:4);window.addEventListener('resize',fit);return ()=>window.removeEventListener('resize',fit);},[]);
 if(!h)return null;
 const rows=bulbs/cols,W=100/cols,H=100/rows,at=(i:number)=>{const r=Math.floor(i/cols),c=i%cols;return {x:(r%2?cols-1-c:c)*W+W/2,y:r*H+H/2};},beep=new Map(h.tries.map(t=>[t.i,t.beep])),n=game.log.strings.length;
 // The wire runs along a row, around the end and back.
 const line=Array.from({length:bulbs},(_,i)=>{const p=at(i),q=i?at(i-1):null;if(!q)return 'M0 '+(p.y-H*.26)+' L'+p.x+' '+(p.y-H*.26);if(q.y===p.y)return 'Q'+(p.x+q.x)/2+' '+(p.y-H*.16)+' '+p.x+' '+(p.y-H*.26);const e=p.x>50?p.x+W*.62:p.x-W*.62;return 'C'+e+' '+(q.y-H*.2)+' '+e+' '+(p.y-H*.3)+' '+p.x+' '+(p.y-H*.26);}).join(' ');
 return <div className={s.sheet} data-fixed={h.fixed} role="group" aria-label="Fix a string of lights">
  <button className={s.x} aria-label="Put the tester away" onClick={done}><X size={21}/></button>
  {h.fixed?<section className={s.card} role="status"><small>{n} of {strands.length} strings · for {h.at.who}</small><h2 className="sc-display">Lights on <em>+${h.pay}</em></h2><p>{h.at.line}</p><p className={s.tip}><Zap size={17} fill="currentColor"/>{h.lesson}</p><button className={s.main} autoFocus onClick={done}>Nice</button></section>
  :<><p className={s.say} role="status" data-new={!h.tries.length}>{h.say}</p>
   <div className={s.board} style={{aspectRatio:cols===4?'4 / 3.5':'8 / 2.1'}}>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={line} vectorEffect="non-scaling-stroke"/></svg><i className={s.plug} style={{top:at(0).y-H*.26+'%'}}><Plug size={18}/></i>
    {Array.from({length:bulbs},(_,i)=>{const p=at(i),b=beep.get(i),known=b??(i<=h.lo?'hot':i>=h.hi?'cold':'');return <button key={i} className={s.bulb} data-beep={b??''} data-known={known} disabled={!!b||h.found} style={{left:p.x-W/2+'%',top:p.y-H/2+'%',width:W+'%',height:H+'%'}} onClick={()=>probe(i)} aria-label={'Bulb '+(i+1)+(b==='hot'?', has power':b==='cold'?', no power':b==='dead'?', the dead one':'')}>
      <svg viewBox="0 0 40 52" aria-hidden="true"><rect x="14" y="2" width="12" height="13" rx="3"/><path d="M20 13c9 0 14 7 14 15 0 9-8 13-14 22-6-9-14-13-14-22 0-8 5-15 14-15Z"/></svg><span>{i+1}</span></button>;})}
   </div>
   {h.found?<button className={s.main} autoFocus onClick={swap}>Swap bulb {h.dead+1}</button>:<p className={s.count}>{h.tries.length?h.tries.length+(h.tries.length===1?' test':' tests'):'16 bulbs. One is dead.'}</p>}</>}
 </div>;
}
