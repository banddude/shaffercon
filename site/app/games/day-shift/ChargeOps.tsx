'use client';

import {useEffect,useId,useRef,useState,type KeyboardEvent} from 'react';
import {ArrowRight,Check,Clock3,FastForward,Minus,Pause,Play,Plus,RotateCcw,X,Zap} from 'lucide-react';
import type {Sound} from '../night-shift/game';
import {bonus,capacity,chargeSolved,cleared,dispatch,districts,donor,headroom,load,missed,restoreCharge,
  saveCharge,type Bay,type Charge,type Dispatch} from './chargeLogic';
import s from './chargeOps.module.css';

type Props={
  seed:number; initial?:string; onChange:(text:string,solved:boolean)=>void;
  onExit:()=>void; onWin:()=>void; onFeedback?:(event:Sound)=>void;
};

function Sunset(){
  return <svg viewBox="0 0 240 80" aria-hidden="true" className={s.sky}>
    <circle cx="146" cy="43" r="38" fill="#ffb454"/>
    <path d="M102 34H189M104 42H188M104 51H188M104 61H188" stroke="#fa735e" strokeWidth="3"/>
    <path d="M0 80L58 47 65 48 93 31 111 40 116 39 148 54 186 37 192 39 225 24 240 35V80Z" fill="#854970"/>
    <path d="M0 80L42 63H58V51H77V68H85V36H88V31H92V21H94V31H99V36H102V70H111V52H123V63H141V48H156V64H171V57H181V66H207V51H230V66H240V80Z" fill="#353962"/>
    <path d="M90 42h7m-7 7h7m-7 7h7m-7 7h7m50-8h6m-6 6h6M64 58h7m44 0h5" stroke="#ffd471" strokeWidth="2"/>
    {[['translate(194 20)'],['translate(51 36) scale(-.75 .75)']].map(([t])=>
      <path key={t} transform={t} fill="#101c34" d="M-13 62Q-12 29 0 0Q-15 4-16 17Q-22 9-12 1L-30 6Q-19-10-3-2Q-12-12-18-13Q-8-17 2-5Q8-17 26-12Q15-11 8-3Q29-8 31 11Q25 4 10 2Q18 9 17 19Q7 4 3 2Q-6 26-6 62Z"/>)}
    <path d="M0 80Q88 69 240 75V80Z" fill="#101c34"/>
  </svg>;
}

function Vehicle({bay:b}:{bay:Bay}){
  const van=b.name==='Van',cab=b.name==='Cab',done=b.leftAt!==null;
  return <svg viewBox="0 0 148 64" aria-hidden="true" className={s.car}>
    <path d="M1 56H147" stroke="#5e7192" strokeWidth="2"/>
    <rect x="4" y="6" width="20" height="48" rx="4" fill="#c1d9e9"/>
    <rect x="7" y="9" width="14" height="22" rx="2" fill="#111c34"/>
    <path d="M15 10 9 21h5l-2 8 7-11h-5Z" fill={b.kw?'#54ffe1':'#ffbb35'}/>
    <path d="M8 45h12m-12 4h12" stroke="#475b7a" strokeWidth="2"/>
    {!done&&<path d="M15 36Q26 36 27 42T43 40" stroke={b.kw?'#54ffe1':'#7888a7'} fill="none" strokeWidth="4"
      className={b.kw?s.flow:undefined} style={{animationDuration:b.kw===60?'.4s':'.8s'}}/>}
    <g className={done?s.leave:s.arrive}>
      <ellipse cx="90" cy="56" rx="55" ry="4" fill="#080d22" opacity=".65"/>
      <g stroke="#101c34" strokeWidth="2" strokeLinejoin="round" fill={van?'#6cd5ff':cab?'#ffbc39':'#ff7684'}>
        <path d={van?'M37 48V11Q37 6 42 6H99Q106 6 110 14L119 27 133 31Q138 32 138 46L133 50H42Z':
          cab?'M36 48V32L50 27 64 14H99L115 28 135 32 140 45 133 50H41Z':
          'M35 47V30L49 32Q74 13 92 19L115 30Q136 32 142 45L136 50H40Z'}/>
        <path fill="#30476b" d={van?'M91 12H102L113 28H91Z':cab?'M58 28 68 18H81V28ZM86 18H97L108 28H86Z':'M62 30Q80 16 103 30Z'}/>
        {cab&&<path d="M75 14V8H90V14Z" fill="#ffeea4"/>}
        <path d="M38 44H137" opacity=".45" strokeWidth="4"/>
        <path d="M37 33H46V39H37Z" fill="#ff4960"/>
        <path d="M128 34H136L139 40H131Z" fill="#fff5ce"/>
        {van&&<path d="M68 11 53 27H64L60 39 77 21H66Z" fill="#fff5ce" stroke="none"/>}
        {cab&&<path d="M68 35H103" strokeDasharray="5 4" strokeWidth="5"/>}
        {[57,117].map(x=><g key={x}><circle cx={x} cy="47" r="10" fill="#0a1327"/>
          <circle cx={x} cy="47" r="5" fill="#d2ebf6"/></g>)}
      </g>
    </g>
  </svg>;
}

function guidance(state:Charge){
  const pending=state.fleet.filter(b=>b.leftAt===null).sort((a,b)=>a.due-b.due);
  const late=missed(state);
  if(late) return late.name+' left '+(late.target-late.kwh)+' kWh short. Boost it sooner on the retry.';
  if(!pending.length) return chargeSolved(state)?'All 9 ready! 100 per EV + 10 per minute early.':'All three ready! Each minute early earns 10 extra points.';
  const stuck=pending.find(b=>headroom(state,b)<0);
  if(stuck) return stuck.name+' can’t make it at max power. Retry this wave with ↻.';
  const first=pending[0],spare=capacity(state)-load(state);
  const help=pending.find(b=>b.kw<b.limit && (b.target-b.kwh)*60>b.kw*(b.due-state.minute));
  if(state.minute===0 && first.kw<first.limit && !spare){
    if(state.wave===1) return 'Boost '+first.name+' first. Keep the 30 kW vehicle charging while you switch.';
    if(state.wave===2) return 'Boost '+first.name+' first. The depot takes 30 kW from minute 8 to 14.';
    return 'Tap + on '+first.name+' to move 30 kW from '+donor(state,state.fleet.indexOf(first)).name+'. Then start or step.';
  }
  const next=pending.find(b=>b.kw<b.limit);
  if(spare && next) return spare+' kW free! Tap + on '+next.name+' to use it.';
  if(help===first) return 'Boost '+first.name+' to meet its departure time. Tap + to move power.';
  if(state.wave===2 && state.minute<14) return state.minute<8?'Depot takes 30 kW in '+(8-state.minute)+' min. Watch for the handoff.':
    'Depot using 30 kW. Power returns in '+(14-state.minute)+' min.';
  if(state.wave===1 && pending.some(b=>b.limit===30)) return 'One port tops out at 30 kW. Keep it busy and move power as EVs leave.';
  return '60 kW for 10 min gives 10 kWh. Move freed power as EVs leave.';
}

export default function ChargeOps(props:Props){return <Depot key={props.seed} {...props}/>;}

function Depot({seed,initial,onChange,onExit,onWin,onFeedback}:Props){
  const [state,setState]=useState(()=>restoreCharge(seed,initial));
  const [running,setRunning]=useState(false),[warning,setWarning]=useState(false);
  const latest=useRef(state),saved=useRef(initial),stamp=useRef(-Infinity),sent=useRef(false);
  const host=useRef<HTMLDivElement>(null),action=useRef<HTMLButtonElement>(null);
  const heading=useId(),goal=useId();
  const lost=!!missed(state),success=cleared(state),solved=chargeSolved(state),over=lost||success;
  const feedback=guidance(state);

  function save(next:Charge,auto=false){
    if(auto && performance.now()-stamp.current<1000) return;
    const raw=saveCharge(next);
    if(raw===saved.current) return;
    try {
      onChange(raw,chargeSolved(next)); saved.current=raw; stamp.current=performance.now(); setWarning(false);
    } catch {setWarning(true);}
  }
  function move(kind:Dispatch){
    const old=latest.current,next=dispatch(old,kind);
    if(next===old) return;
    const end=cleared(next)||!!missed(next);
    latest.current=next;
    setState(next);
    if(end || ['step','next','retry'].includes(kind.kind)) setRunning(false);
    save(next,kind.kind==='tick'&&!end);
    if(end) onFeedback?.(cleared(next)?'perfect':'miss');
    else if(next.points>old.points) onFeedback?.('boost');
    else if(capacity(old)>capacity(next)) onFeedback?.('warning');
    else if(kind.kind!=='tick') onFeedback?.('chip');
  }
  function pause(){setRunning(false);save(latest.current);}
  function exit(){pause();onExit();}
  function main(){
    if(solved){
      if(!sent.current){sent.current=true;onWin();}
    }else if(over) move({kind:success?'next':'retry'});
    else if(running) pause();
    else {setRunning(true);onFeedback?.('start');}
  }

  const tick=useRef(()=>{}),stop=useRef(()=>{});
  useEffect(()=>{tick.current=()=>move({kind:'tick'});stop.current=pause;});
  useEffect(()=>{
    if(!running) return;
    const timer=window.setInterval(()=>tick.current(),state.fast?500:1000);
    function halt(){window.clearInterval(timer);stop.current();}
    window.addEventListener('blur',halt);
    document.addEventListener('visibilitychange',halt);
    return ()=>{
      window.clearInterval(timer);
      window.removeEventListener('blur',halt);
      document.removeEventListener('visibilitychange',halt);
    };
  },[running,state.fast]);
  useEffect(()=>{
    if(over) action.current?.focus();
    else host.current?.focus({preventScroll:true});
  },[state.wave,over]);
  useEffect(()=>{
    if(document.activeElement===document.body) host.current?.focus({preventScroll:true});
  },[state.points]);
  function keys(e:KeyboardEvent<HTMLDivElement>){
    e.stopPropagation();
    if(e.metaKey||e.altKey||e.ctrlKey) return;
    if(e.key==='Tab'){
      const items=e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');
      const last=items[items.length-1];
      if(e.shiftKey && (e.target===items[0]||e.target===host.current)){e.preventDefault();last.focus();}
      else if(!e.shiftKey && e.target===last){e.preventDefault();items[0].focus();}
      return;
    }
    const key=e.key.toLowerCase();
    if(key==='escape'){e.preventDefault();if(!e.repeat) exit();return;}
    if(key==='p'||((key==='enter'||key===' ') && e.target===host.current)){
      e.preventDefault();if(!e.repeat) main();return;
    }
    if(over || e.repeat) return;
    if(/^Digit[1-3]$/.test(e.code)){
      e.preventDefault();move({kind:e.shiftKey?'lower':'raise',index:Number(e.code.slice(5))-1});
    }else if(key==='s'){e.preventDefault();move({kind:'step'});}
  }
  return <div className={s.game} ref={host} role="dialog" aria-modal="true" aria-labelledby={heading} aria-describedby={goal}
    data-charge-wave={state.wave+1} data-running={running} tabIndex={-1} onKeyDown={keys}
    onKeyUp={e=>e.stopPropagation()} onPointerDown={e=>e.stopPropagation()}>
    <div className={s.panel}>
      <header className={s.banner}>
        <Sunset/>
        <div><span>LA · {districts[state.wave]} · {state.wave+1}/3</span>
          <h2 id={heading} className="sc-display">Charge Rush</h2></div>
        <button type="button" onClick={exit} aria-label="Exit Charge Rush"><X size={20}/></button>
      </header>
      <div className={s.meters}>
        <strong><Zap size={17} fill="currentColor"/>{load(state)} / {capacity(state)} kW</strong>
        <span><Clock3 size={16}/> {state.minute} min</span><b>{state.points} pts</b>
      </div>
      <p id={goal} className={s.goal}>Fill all 3 before they leave. Share power with − and +.</p>
      <div className={s.lanes} key={state.wave}>
        {state.fleet.map((b,i)=>{
          const done=b.leftAt!==null,remaining=b.due-state.minute;
          const risk=!done && b.due-state.minute<=Math.ceil((b.target-b.kwh)*60/b.limit)+2;
          return <div key={b.name} role="group" aria-label={'Bay '+(i+1)+' '+b.name} className={s.lane} data-done={done}
            data-risk={risk} data-on={!!b.kw}>
            <div className={s.vehicle}><Vehicle bay={b}/><b>{i+1} · {b.name}</b></div>
            <div className={s.detail}>
              <strong>{done?'Ready!':remaining?'Leaves in '+remaining+'m':'Departed'}</strong>
              <div className={s.track} role="progressbar" aria-label={b.name+' energy delivered'} aria-valuenow={b.kwh}
                aria-valuemax={b.target} aria-valuetext={b.kwh+' of '+b.target+' kWh'}>
                <div style={{width:b.kwh/b.target*100+'%'}}/>
              </div>
              <span>{b.kwh} / {b.target} kWh</span>
            </div>
            {done?<div className={s.award}><Check size={20}/> +{bonus(b)}</div>:
            <div className={s.power}><strong>{b.limit===30?b.kw+'/30 kW':b.kw+' kW'}</strong>
              <div>{(['lower','raise'] as const).map(mode=>{
                const add=mode==='raise',Icon=add?Plus:Minus;
                return <button type="button" key={mode} aria-label={(add?'Increase ':'Decrease ')+b.name+' power by 30 kW'}
                  aria-keyshortcuts={(add?'':'Shift+')+(i+1)} aria-disabled={over||(add?b.kw===b.limit:!b.kw)}
                  onClick={()=>move({kind:mode,index:i})}><Icon size={20} strokeWidth={3}/></button>;
              })}</div>
            </div>}
          </div>;
        })}
      </div>
      <div className={s.guide} role="status" data-success={success}>
        <b>{solved?'Shift clear!':success?'All clear!':lost?'Missed it!':running?'Live':'Paused'}</b> {feedback}
      </div>
      <div className={s.controls}>
        <button type="button" ref={action} className={s.primary} onClick={main} aria-keyshortcuts="P">
          {over?<>{solved?'Continue':success?'Next wave':'Retry wave'} <ArrowRight size={18}/></>:
            running?<><Pause size={16}/>Pause</>:<><Play size={16}/>{state.minute?'Resume':'Start'}</>}
        </button>
        {!over&&<>
          <button type="button" aria-keyshortcuts="S" onClick={()=>move({kind:'step'})}>Step +2m</button>
          <button type="button" aria-pressed={state.fast} aria-label="Double speed" onClick={()=>move({kind:'speed'})}>
            <FastForward size={15}/>2×</button>
          <button type="button" aria-label="Restart wave" onClick={()=>move({kind:'retry'})}><RotateCcw size={17}/></button>
        </>}
      </div>
      <div className={s.keys}>1–3 boost · Shift + 1–3 lower · P play / pause · S step</div>
      {warning&&<div role="alert">Couldn’t save. You can keep playing here.</div>}
    </div>
  </div>;
}
