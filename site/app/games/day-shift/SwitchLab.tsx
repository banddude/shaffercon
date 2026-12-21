'use client';

import {useEffect,useId,useRef,useState,type KeyboardEvent} from 'react';
import {ArrowRight,CircleHelp,Star,X} from 'lucide-react';
import type {Sound} from '../night-shift/game';
import {inspectSwitch,lamps,moveSwitch,restoreSwitch,switchSolved,type SwitchMove,type SwitchState} from './switchLogic';
import s from './switchLab.module.css';

type Props={
  seed:number;initial?:string;onChange:(text:string,solved:boolean)=>void;
  onExit:()=>void;onWin:()=>void;onFeedback?:(event:Sound)=>void;
};
const [ink,paper,edge,blue,mint,gold,hot]=['ink','white','edge','blue','mint','gold','hot'].map(c=>'var(--arc-'+c+')');
type View=ReturnType<typeof inspectSwitch>;
const describe=(v:number)=>v===3?'bright':v?'dim':'dark';

function CityHall({rows,done}:View){
  const sky=useId(),glow=useId();
  return <svg viewBox="0 0 420 104" className={s.sky} aria-hidden="true">
    <defs>
      <linearGradient id={sky} x2="0" y2="1">
        <stop stopColor={ink}/><stop offset=".76" stopColor={blue} stopOpacity=".46"/><stop offset="1" stopColor={hot} stopOpacity=".7"/>
      </linearGradient>
      <radialGradient id={glow}><stop stopColor={gold}/><stop offset="1" stopColor={gold} stopOpacity="0"/></radialGradient>
    </defs>
    <path fill={'url(#'+sky+')'} d="M0 0H420V104H0z"/>
    {Array.from({length:37},(_,i)=><circle key={i} cx={i*97%420} cy={i*13%58} r={i%4?.8:1.4} fill={paper}/>)}
    <path fill={paper} d="M316 12a16 16 0 1 0 18 21 15 15 0 0 1-18-21"/>
    <path fill={edge} d="M0 54 47 72 96 49 118 56 151 43 225 69 307 59 360 44 420 62V104H0"/>
    {Array.from({length:21},(_,i)=><g key={i} transform={'translate('+i*20+' '+(49+i*17%38)+')'}>
      <path d="M0 60V6h4V0h11v6h6v54" fill={ink}/>
      <path d="M4 12h4m3 0h4M4 19h4m3 0h4M4 26h4m3 0h4" stroke={i%3?blue:gold} opacity=".5" strokeWidth="3"/>
    </g>)}
    {[0,1].map(i=>{
      const v=rows[i%rows.length].lampVolts;
      return <g key={i} transform={i?'translate(420) scale(-1 1)':undefined}>
        <path d="M30 104Q47 65 42 35Q50 72 39 104M43 39Q21 37 18 52Q19 35 38 33Q22 22 12 32Q19 17 40 28Q33 13 21 13Q41 7 45 28Q55 8 69 17Q53 20 50 30Q70 23 76 40Q62 30 49 36Q60 44 59 56Q54 43 43 39" fill={ink}/>
        {v>0&&<g opacity={(v/3)**2}>
          <path d="M148 98 63 0H122L153 98Z" fill={mint} opacity=".34" className={s.beam}/>
          <circle cx="172" cy="88" r="74" fill={'url(#'+glow+')'} opacity=".7"/>
        </g>}
        <path d="M123 103V87H138V76H166V66H184V45H189V30H186V25H192L210 9 211 104Z" fill={v===3?paper:edge} stroke={ink} strokeWidth="2"/>
        <path d="M173 78h33m-76 11h75m-18-42h20m-16-18h19" stroke={ink} strokeWidth="3"/>
        <path d="M197 33v9m6-9v9m-11 10v21m6-21v21m6-21v21" stroke={v===3?ink:blue} strokeWidth="3" opacity=".68"/>
        {[0,1,2,3,4,5,6].map(j=><rect key={j} x={140+10*j} y="93" width="6" height="10" rx="2" fill={v===3?gold:ink}/>)}
        {done&&<g transform="translate(103 32)" stroke={i?mint:gold} strokeWidth="2.6" strokeLinecap="round">
          <g className={s.pop}>{Array.from({length:12},(_,j)=><path key={j} transform={'rotate('+30*j+')'} d="M0-9v-9m0-5v-1"/>)}</g>
        </g>}
      </g>;
    })}
    <path d="M210 4V9M199 101V83H221V101" stroke={gold} strokeWidth="3" fill={ink}/>
  </svg>;
}

const titles=['One dark string','A dim branch','Double trouble'];
function goal(stage:number,done:boolean){
  if(done)return [
    'One gap stopped current through all four series lamps. Now each shares 3 V.',
    'Parallel rows get 12 V each. Extra resistance cut current in just the dim row.',
    'Showtime! Both rows shine. Each splits its own 12 V four ways.',
  ][stage];
  return [
    'Tap ? to reveal volts. Tap the letter between 0 V and 12 V to close the gap.',
    'Extra resistance dims one row. Tap ? and find the letter with a 6 V jump.',
    'Fix both rows. Find a 12 V jump in the dark row and a 9 V jump in the dim one.',
  ][stage];
}
function clue(state:SwitchState,{rows,done,stars,perfect}:View){
  if(done)return (perfect?'★ On par! ':'Case closed! ')+stars+' / 3 stars earned.';
  const last=state.log.slice(-1);
  const index=lamps.indexOf(last);
  if(last&&index>=0){
    const row=rows[Math.floor(index/4)];
    if(row.repaired)return last+' is back on! The other row has its own path.';
    return last+' spans '+row.drops[index%4]+' V. '+(row.fault==='clear'?'This row is bright. Try the dim row.':'Look for a bigger jump.');
  }
  const which=/^[1-6]$/.test(last)?Number(last)-1:-1;
  const r=which>=0?Math.floor(which/3):rows.findIndex(row=>row.fault!=='clear');
  const row=rows[r],prefix=which>=0?'Probe '+last+' reads '+row.posts[which%3+1]+' V. ':'';
  if(row.fault==='clear')return prefix+'Each bright section takes 3 V. Try the dim row.';
  const jump=row.fault==='gap'?12:state.stage===1?6:9;
  if(!state.hint&&which<0)return [
    'Start in the middle. Earn a star in two probes with no hints or misses.',
    'The bright row shares 12 V equally. Look for the bigger step on the dim row.',
    'Tap ? to measure from the left rail. Fix either row first.',
  ][state.stage];
  const match=row.drops.indexOf(jump);
  if(match>=0)return prefix+(state.hint||state.stage===0?
    row.posts[match+1]+' − '+row.posts[match]+' = '+jump+' V. Tap '+lamps[r*4+match]+'.':
    'Which letter spans '+jump+' V? Tap it to fix the row.');
  let low=0;
  row.posts.forEach((v,i)=>{if(v!==null&&v<jump)low=i;});
  const high=row.posts.findIndex(v=>v!==null&&v>=jump);
  return prefix+(state.hint?'Try probe '+(r*3+Math.floor((low+high)/2))+' next.':
    'Search '+lamps[r*4+low]+'–'+lamps[r*4+high-1]+' for the '+jump+' V jump.');
}

export default function SwitchLab(props:Props){
  return <Show key={props.seed} {...props}/>;
}
function Show({seed,initial,onChange,onWin,onExit,onFeedback}:Props){
  const [state,set]=useState(()=>restoreSwitch(seed,initial));
  const [notice,say]=useState(''),[warning,warn]=useState(false);
  const ref=useRef(state),host=useRef<HTMLDivElement>(null),advance=useRef<HTMLButtonElement>(null);
  const sent=useRef(false),title=useId(),instructions=useId();
  const view=inspectSwitch(state),{rows,probes,par,done,perfect}=view;
  const {stage}=state,solved=switchSolved(state);
  useEffect(()=>{
    if(done)advance.current?.focus();
    else host.current?.focus({preventScroll:true});
  },[stage,done]);
  function edit(move:SwitchMove){
    const previous=ref.current,next=moveSwitch(previous,move);
    if(previous===next){
      if(move.kind==='lamp'&&!done){
        const i=move.index,row=rows[Math.floor(i/4)];
        if(row&&!row.repaired&&row.drops[i%4]===null){
          say('Check both posts under '+lamps[i]+' first. Tap the ? marks.');
          onFeedback?.('chip');
        }
      }
      return;
    }
    if(move.kind==='lamp')host.current?.focus({preventScroll:true});
    ref.current=next;set(next);say('');
    try{onChange(JSON.stringify(next),switchSolved(next));warn(false);}catch{warn(true);}
    onFeedback?.(inspectSwitch(next).done?'perfect':move.kind==='lamp'?next.fixed!==previous.fixed?'light':'miss':'chip');
  }
  function proceed(){
    if(!solved)edit({kind:'next'});
    else if(!sent.current){sent.current=true;onWin();}
  }
  function keys(e:KeyboardEvent<HTMLDivElement>){
    e.stopPropagation();
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==='Escape'){e.preventDefault();onExit();return;}
    if(e.key==='Tab'){
      const items=e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');
      const first=items[0],last=items[items.length-1];
      if(e.shiftKey&&(e.target===first||e.target===host.current)){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&e.target===last){e.preventDefault();first.focus();}
      return;
    }
    if(done||e.repeat)return;
    if(/^[1-6]$/.test(e.key))edit({kind:'probe',index:Number(e.key)-1});
    else if(/^[A-H]$/i.test(e.key))edit({kind:'lamp',index:lamps.indexOf(e.key.toUpperCase())});
    else if(e.key==='?')edit({kind:'hint'});
    else return;
    e.preventDefault();
  }
  return <div role="dialog" aria-modal="true" aria-labelledby={title} aria-describedby={instructions} ref={host}
    tabIndex={-1} className={s.lab} data-switch-stage={stage} onKeyDown={keys} onKeyUp={e=>e.stopPropagation()} onPointerDown={e=>e.stopPropagation()}>
    <div className={s.panel}>
      <div className={s.top}>
        <div><span>City Hall · {stage+1} / 3</span><h2 id={title} className="sc-display">Blackout Detective</h2></div>
        <button type="button" aria-label="Exit Blackout Detective" onClick={onExit}><X size={20}/></button>
      </div>
      <div className={s.board}>
        <CityHall {...view}/>
        <div className={s.strip}><b>12 V DC · model</b><span>{rows.length===1?'Series':'Parallel rows'}</span></div>
        <div className={s.strings}>
          {rows.map(({posts,drops,lampVolts,repaired},r)=><div key={r} className={s.row} data-level={describe(lampVolts)}
            role="group" aria-label={(r?'Bottom':'Top')+' row, '+describe(lampVolts)}>
            <div className={s.bulbs}>
              {drops.map((drop,i)=>{
                const index=r*4+i,letter=lamps[index],wrong=!!(state.ruledOut&(1<<index));
                return <button key={i} type="button" data-switch-lamp={letter} data-known={drop!==null}
                  aria-label={'Section '+letter+', '+describe(lampVolts)+(drop!==null?', '+drop+' volt drop':'')+(wrong?', ruled out':'')}
                  aria-keyshortcuts={letter} disabled={done||repaired||wrong} onClick={()=>edit({kind:'lamp',index})}>
                  <span>{wrong?'×':letter}</span>
                </button>;
              })}
            </div>
            <div className={s.posts}>
              {posts.map((v,i)=>{
                const n=r*3+i;
                return i===0||i===4?<span key={i}>{v} V</span>:
                  <button key={i} type="button" data-switch-probe={n} aria-keyshortcuts={String(n)}
                    aria-label={'Probe '+n+' between '+lamps[r*4+i-1]+' and '+lamps[r*4+i]+(v===null?'':', '+v+' volts')}
                    disabled={done||repaired} aria-disabled={v!==null} data-active={state.log.endsWith(String(n))}
                    onClick={()=>v===null&&edit({kind:'probe',index:n-1})}>
                    {v===null?<><small>{n}</small>?</>:v+' V'}
                  </button>;
              })}
            </div>
          </div>)}
        </div>
      </div>
      <div className={s.info}>
        <strong>{done?'Lights on!':titles[stage]}</strong>
        <p id={instructions}>{goal(stage,done)}</p>
        <div role="status" className={s.clue}>{notice||clue(state,view)}</div>
        <div className={s.actions}>
          <span title="Earn a star at par without a hint or wrong fix"><Star size={17} fill={perfect?'currentColor':'none'}/> {probes} {probes===1?'probe':'probes'} · par {par}</span>
          {done?<button type="button" ref={advance} onClick={proceed} data-switch-next="">{solved?'Continue':'Next case'}<ArrowRight size={16}/></button>:
            <button type="button" aria-disabled={state.hint} onClick={()=>edit({kind:'hint'})}><CircleHelp size={16}/>{state.hint?'Hint on':'Hint'}</button>}
        </div>
        {warning&&<p role="alert">Couldn’t save. You can keep playing.</p>}
        <small className={s.keys}>Number keys to probe · Letter keys to fix</small>
      </div>
    </div>
  </div>;
}
