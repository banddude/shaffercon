import {useState} from 'react';
import {ArrowLeft, ArrowRight, CalendarDays, Check, Copy, LockKeyhole, Trophy, Zap} from 'lucide-react';
import {today, type Progress} from './saves';
import {jobs, type Shift, type RunSave} from './game';
import {gridTitles} from './gridLogic';
import s from './night.module.css';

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

export function Dispatch({lab,best,stats,run,onSelect,back,notice}:{
  lab:boolean;best:number;stats:Progress;run?:RunSave;onSelect:(level:number,daily:boolean)=>void;back:()=>void;notice:string;
}){
  const daily=today(),solved=stats.day===daily.seed&&stats.moves>0;
  const progress=({moves,hints}:{moves:number;hints:number})=>moves+(moves===1?' move':' moves')+(hints?' · '+hints+(hints===1?' hint':' hints'):' · no hints');
  const result=progress(stats);
  const dailySave=stats.daily?.seed===daily.seed?stats.daily.board:null;
  const descriptions=['Connect the grid','Balance kW','Store kWh','Link two checkpoints','Beat the overload'];
  function detail(i:number){
    if(!lab)return run?.level===i?'Continue · '+run.done+'/'+jobs[i].boxes.length+' repairs':gridTitles[i];
    const pending=stats.pending[i],best=stats.practice[i];
    if(pending)return 'Continue · '+progress(pending.board);
    return best?'Best · '+progress(best):descriptions[i];
  }
  return <div className={s.dispatch}>
    <section>
      <div className={s.bar}>
        <button type="button" onClick={back}><ArrowLeft/> Back</button>
        <strong><Trophy size={18}/>{stats.badges.reduce((a,b)=>a+b,0)} / 15 stars</strong>
      </div>
      <h2 className="sc-heading">{lab?'Puzzle lab':'Choose a roof'}</h2>
      {lab&&<p>{stats.practice.filter(Boolean).length} / {jobs.length} lab puzzles solved</p>}
      {notice&&<p className={s.notice} role="status"><Check size={16}/>{notice}</p>}
      {lab&&<button type="button" className={s.daily} onClick={()=>onSelect(daily.level,true)}>
        <CalendarDays/><span><b>Daily challenge</b><small>{gridTitles[daily.level]} · {dailySave?'Continue · '+progress(dailySave):solved?result:'Same puzzle for everyone'}</small></span>
        {solved?<Check/>:<ArrowRight/>}
      </button>}
      <div className={s.missions}>{jobs.map((job,i)=>
        <button type="button" key={job.place} disabled={!lab&&i>best} onClick={()=>onSelect(i,false)}>
          <span>0{i+1}</span>
          <span><b>{lab?gridTitles[i]:job.place}</b><small>{detail(i)}</small></span>
          {lab?stats.practice[i]?<Check aria-label="Solved"/>:<Zap/>:i>best?<LockKeyhole/>:<strong aria-label={stats.badges[i]+' stars'}>{marks(stats.badges[i])}</strong>}
        </button>
      )}</div>
      {lab?<div className={s.buttons}><ShareRun daily text={solved?'Night Shift LA · '+gridTitles[daily.level]+' · '+result+'. Can you beat it?':'Can you solve today’s Night Shift LA puzzle?'}/></div>:
        <p>{run?'Starting another roof replaces your saved shift and resets your points.':'Finish a rooftop to unlock the next one. Each new run starts at zero points.'}</p>}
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
