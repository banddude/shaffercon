import {useState} from 'react';
import {ArrowLeft, ArrowRight, CalendarDays, Check, Copy, LockKeyhole, Trophy, Zap} from 'lucide-react';
import {jobs, type Shift} from './game';
import {gridTitles} from './gridLogic';
import s from './night.module.css';

export type Progress = {badges:number[]; day:number;moves:number;hints:number};
export const fresh=():Progress=>({badges:jobs.map(()=>0),day:0,moves:0,hints:0});
const storageKey='night-shift-stars-v2';
export function progress():Progress {
  try{
    const o=JSON.parse(localStorage.getItem(storageKey)||'{}');
    return {badges:jobs.map((_,i)=>[1,2,3].includes(o.badges?.[i])?o.badges[i]:0),
      day:Number.isSafeInteger(o.day)?o.day:0,
      moves:Number.isSafeInteger(o.moves)&&o.moves>0?o.moves:0,
      hints:Number.isSafeInteger(o.hints)&&o.hints>=0?o.hints:0};
  }catch{return fresh();}
}
export function saveProgress(p:Progress){
  try{localStorage.setItem(storageKey,JSON.stringify(p));}catch{}
}
export function today(){
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date());
  const val=(k:string)=>Number(parts.find(p=>p.type===k)?.value);
  const day=Math.floor(Date.UTC(val('year'),val('month')-1,val('day'))/86400000);
  return {level:day%jobs.length,seed:day,daily:true};
}
export function marks(n:number){return '★'.repeat(n)+'☆'.repeat(3-n);}

export function ShareRun({text,daily=false}:{text:string;daily?:boolean}){
  const [status,set]=useState('');
  const url='https://shaffercon.com/games/night-shift/'+(daily?'#daily':'');
  async function share(){
    if(typeof navigator.share==='function'){
      try{await navigator.share({title:'Night Shift LA',text,url});return;}
      catch(e){if(e instanceof Error&&e.name==='AbortError')return;}
    }
    try{await navigator.clipboard.writeText(text+' '+url);set('Copied!');}
    catch{set(url);}
  }
  return <><button type="button" className={s.outline} onClick={share}><Copy/>{status==='Copied!'?status:daily?'Share puzzle':'Share score'}</button>
    {status===url&&<input className={s.copy} aria-label="Share link" readOnly value={url} onFocus={e=>e.target.select()}/>}</>;
}

export function Dispatch({lab,best,stats,onSelect,back,notice}:{
  lab:boolean;best:number;stats:Progress;onSelect:(level:number,daily:boolean)=>void;back:()=>void;notice:string;
}){
  const daily=today(),solved=stats.day===daily.seed&&stats.moves>0;
  const result=stats.moves+' moves'+(stats.hints?' · '+stats.hints+(stats.hints===1?' hint':' hints'):' · no hints');
  const descriptions=['Connect the grid','Balance kW','Store kWh','Link two checkpoints','Beat the overload'];
  return <div className={s.dispatch}>
    <section>
      <div className={s.bar}>
        <button type="button" onClick={back}><ArrowLeft/> Back</button>
        <strong><Trophy size={18}/>{stats.badges.reduce((a,b)=>a+b,0)} / 15 stars</strong>
      </div>
      <h2 className="sc-heading">{lab?'Puzzle lab':'Choose a roof'}</h2>
      {notice&&<p className={s.notice} role="status"><Check size={16}/>{notice}</p>}
      {lab&&<button type="button" className={s.daily} onClick={()=>onSelect(daily.level,true)}>
        <CalendarDays/><span><b>Daily challenge</b><small>{gridTitles[daily.level]} · {solved?result:'Same puzzle for everyone'}</small></span>
        {solved?<Check/>:<ArrowRight/>}
      </button>}
      <div className={s.missions}>{jobs.map((job,i)=>
        <button type="button" key={job.place} disabled={!lab&&i>best} onClick={()=>onSelect(i,false)}>
          <span>0{i+1}</span>
          <span><b>{lab?gridTitles[i]:job.place}</b><small>{lab?descriptions[i]:gridTitles[i]}</small></span>
          {lab?<Zap/>:i>best?<LockKeyhole/>:<strong aria-label={stats.badges[i]+' stars'}>{marks(stats.badges[i])}</strong>}
        </button>
      )}</div>
      {lab?<div className={s.buttons}><ShareRun daily text={solved?'Night Shift LA · '+gridTitles[daily.level]+' · '+result+'. Can you beat it?':'Can you solve today’s Night Shift LA puzzle?'}/></div>:
        <p>Finish a rooftop to unlock the next one. Each new run starts at zero points.</p>}
    </section>
  </div>;
}

export function Radar({game,go}:{game:Shift;go:(x:number,z:number)=>void}){
  const player=game.player;
  return <svg className={s.radar} viewBox="-11 -8 22 16" aria-label="Roof map. Tap a target to move." role="img"
    onPointerDown={e=>{
      e.preventDefault();
      const b=e.currentTarget.getBoundingClientRect();
      go(22*(e.clientX-b.left)/b.width-11,16*(e.clientY-b.top)/b.height-8);
    }}>
    <rect x="-10" y="-7" width="20" height="14" rx=".55" stroke="var(--edge)" strokeWidth=".22" fill="none"/>
    {game.vents.map((v,i)=><rect key={i} x={v.x-1} y={v.z-.66} width="2" height="1.32" fill="var(--edge)"/>)}
    {game.fuses.map((f,i)=>!f.used&&<circle key={i} cx={f.x} cy={f.z} fill="var(--arc-blue)" r=".62"/>)}
    {game.boxes.map((b,i)=><rect key={i} x={b.x-.72} y={b.z-.72} width="1.44" height="1.44" rx=".18" fill={b.lit?'var(--arc-mint)':'var(--arc-gold)'} opacity={b.lit?.5:1}/>)}
    {game.drones.map((d,i)=>!d.stun&&<circle key={i} cx={d.x} cy={d.z} fill="var(--arc-hot)" r=".48"/>)}
    {game.strike&&<circle cx={game.strike.x} cy={game.strike.z} r={game.strike.radius} stroke="var(--arc-hot)" fill="none" strokeWidth=".24"/>}
    <circle cx={player.x} cy={player.z} fill="var(--paper)" stroke="var(--ink)" strokeWidth=".28" r=".84"/>
  </svg>;
}
