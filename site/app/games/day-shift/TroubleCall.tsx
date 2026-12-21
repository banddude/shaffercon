'use client';

import {useEffect,useId,useRef,useState,type KeyboardEvent} from 'react';
import {ArrowRight,Check,CircleHelp,Wrench,X} from 'lucide-react';
import type {Sound} from '../night-shift/game';
import {contactPattern,inspect,letters,move,readTrouble,systems,type TroubleMove} from './troubleLogic';
import s from './trouble.module.css';

type Props={
  seed:number;initial?:string;onChange:(text:string,solved:boolean)=>void;
  onWin:()=>void;onExit:()=>void;onFeedback?:(event:Sound)=>void;
};
const colors=['ink','white','edge','blue','mint','gold','hot'].map(v=>'var(--arc-'+v+')');
const [ink,paper,edge,blue,mint,gold,hot]=colors;
const status=(n:number)=>n===3?'full':n===1?'weak':'silent';

function Pip({stage,happy}:{stage:number;happy:boolean}){
  const body=useId(),glass=useId();
  return <svg className={s.pip} data-happy={happy} viewBox="0 0 142 128" aria-hidden="true">
    <defs>
      <linearGradient id={body} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor={paper}/><stop offset=".08" stopColor={gold}/><stop offset=".9" stopColor={gold}/><stop offset="1" stopColor={hot}/>
      </linearGradient>
      <linearGradient id={glass} x2=".7" y2="1">
        <stop stopColor={edge}/><stop offset="1" stopColor={ink}/>
      </linearGradient>
    </defs>
    <ellipse cx="72" cy="119" rx="55" ry="7" fill={ink} opacity=".64"/>
    <g stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      {[0,1].map(j=><g key={j} transform={j?'translate(142) scale(-1 1)':undefined}>
        <rect x="32" y="91" width="22" height="28" rx="8" fill={edge}/>
        <path d="M36 100h12m-12 6h12m-12 6h12" stroke={ink}/>
        <path d="M48 81 29 89 19 78" fill="none" stroke={ink} strokeWidth="13"/>
        <path d="M48 81 29 89 19 78" fill="none" stroke={blue} strokeWidth="6"/>
        <path d="M9 65q-8 13 8 17 17-2 8-19l-6 9h-5Z" fill={paper}/>
      </g>)}
      <rect x="41" y="68" width="60" height="40" rx="12" fill={blue}/>
      <rect x="48" y="79" width="46" height="22" rx="6" fill={edge}/>
      {[0,1,2].map(i=><rect key={i} x={54+12*i} y="84" width="9" height="11" rx="2" strokeWidth="1.4" fill={stage>i||happy&&stage===i?mint:stage===i?gold:ink}/>)}
      <g className={s.head}>
        <path d="M77 27 88 10" stroke={ink} strokeWidth="6"/><path d="M77 27 88 10" stroke={paper} strokeWidth="2"/>
        <circle cx="89" cy="10" r="7" fill={happy?mint:hot} className={s.lamp}/>
        <rect x="17" y="37" width="108" height="27" rx="9" fill={blue}/>
        <rect x="25" y="19" width="92" height="58" rx="17" fill={'url(#'+body+')'}/>
        <path d="M35 28q5-4 10-4h45" stroke={paper} strokeWidth="2.8"/>
        <rect x="34" y="30" width="74" height="39" rx="12" fill={'url(#'+glass+')'}/>
        <path d="M41 42q0-6 8-6h12" stroke={paper} strokeWidth="2" opacity=".35"/>
        <g className={s.eyes} stroke={happy?mint:blue} strokeWidth="5" fill="none">
          <path d={happy?'M48 49q5-11 10 0M84 49q5-11 10 0':'M52 45v6M90 45v6'}/>
        </g>
        <path d={happy?'M63 55q8 10 16 0':'M65 59q6-6 12 0'} stroke={happy?mint:blue} strokeWidth="3" fill="none"/>
      </g>
    </g>
    {happy&&<path d="m14 9 3 8 8 3-8 3-3 8-3-8-8-3 8-3zm112-5 3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={mint}/>}
  </svg>;
}

function Contacts({code}:{code:number}){
  return <span className={s.contacts} aria-hidden="true">{contactPattern(code).map((filled,i)=><i key={i} data-pin={filled}/>)}</span>;
}
const contactText=(code:number)=>contactPattern(code).flatMap((filled,i)=>filled?[i+1]:[]).join(', ');
function Meter({label,n}:{label:string;n:number|null}){
  const line=n===null?'M1 10H60':'M1 16'+[0,1,2].map(i=>i<n?'h4V4h9v12h6':'h19').join('');
  return <div className={s.meter} data-power={n===null?'unread':status(n)}>
    <span>{label}</span><svg viewBox="0 0 60 20" aria-hidden="true"><path d={line} fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinejoin="round"/></svg>
    <b>{n??'?'}</b>
  </div>;
}

export default function TroubleCall(props:Props){
  return <Bench key={props.seed} {...props}/>;
}
function Bench({seed,initial,onChange,onExit,onWin,onFeedback}:Props){
  const [game,set]=useState(()=>readTrouble(seed,initial));
  const [warning,setWarning]=useState(false);
  const current=useRef(game),host=useRef<HTMLDivElement>(null),next=useRef<HTMLButtonElement>(null);
  const sent=useRef(false),id=useId();
  const {stage,selected,wrong,fixed,hint}=game;
  const {done,solved,replace,readings,target,outputs,parts,choices,answer}=inspect(game);
  const picked=readings[selected],split=stage===1;
  const from=done?3:picked?.input??null,to=done?3:picked?.output??null;
  const beacon=split?(outputs[0]===3?'bottom':'top'):'';
  useEffect(()=>{host.current?.focus({preventScroll:true});},[]);
  useEffect(()=>{
    if(done)next.current?.focus();
    else if(replace)host.current?.querySelector<HTMLButtonElement>('[data-spare]')?.focus({preventScroll:true});
    else if(selected===-1)host.current?.focus({preventScroll:true});
  },[done,replace,stage,selected]);
  function edit(action:TroubleMove){
    const previous=current.current,state=move(previous,action);
    if(previous===state)return;
    current.current=state;set(state);
    const result=inspect(state);
    try{onChange(JSON.stringify(state),result.solved);setWarning(false);}catch{setWarning(true);}
    if(action.kind!=='hint')onFeedback?.(result.done?'perfect':state.wrong!==-1?'miss':
      action.kind==='fit'?'chip':result.replace?'light':'fuse');
  }
  function proceed(){
    if(solved){if(!sent.current){sent.current=true;onWin();}}
    else edit({kind:'next'});
  }
  function key(e:KeyboardEvent<HTMLDivElement>){
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();onExit();return;}
    if(!done&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
      const letter=letters.indexOf(e.key.toUpperCase());
      if(letter>=0&&e.key.length===1){e.preventDefault();edit({kind:'test',index:letter});}
      else if(replace&&/^[123]$/.test(e.key)){e.preventDefault();edit({kind:'fit',index:Number(e.key)-1});}
      else if(e.key==='h'||e.key==='H'){e.preventDefault();edit({kind:'hint'});}
    }
    if(e.key!=='Tab')return;
    const buttons=e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');
    const a=buttons[0],b=buttons[buttons.length-1];
    if(e.shiftKey&&(document.activeElement===a||document.activeElement===host.current)){e.preventDefault();b?.focus();}
    if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a?.focus();}
  }
  const prompt=done?[
    'Ding! Pip can ring the bell. A good signal goes all the way through.',
    'Both lights work! Each branch can fail on its own.',
    'Pip is rolling! A second fault was hiding behind the first.'
  ][stage]:hint?replace?'Fit spare '+(answer+1)+'. Its three contacts match.':'Try '+letters[target]+'. Check whether all three pulses make it through.':
    replace?(wrong===-1?'Fault found! Match the three gold pins.':'The pins don’t line up. Try a different spare.'):
    picked?(picked.input!==3?'The signal was already bad going in. Follow the arrows backward.':
    'All three pulses made it through. Follow the arrows forward.'):
    split?'The '+beacon+' beacon is dark. Test chips on its branch.':
    stage===2?(fixed?'One fixed, one left. Test again to find the second fault.':'Two faults! Find where the pulse count first drops.'):
    'Tap any chip to test it. Find where three pulses go in and none come out.';
  return <div className={s.room} tabIndex={-1} ref={host} role="dialog" aria-modal="true" aria-labelledby={id} onKeyDown={key}>
    <section className={s.panel}>
      <div className={s.bar}>
        <span><Wrench size={16}/>Trouble Call</span>
        <span className={s.count}>{stage+1} / 3</span>
        <button type="button" className={s.close} aria-label="Exit Trouble Call" onClick={onExit}><X size={20}/></button>
      </div>
      <h2 className="sc-display" id={id}>{solved?'Pip is back!':systems[stage]}</h2>
      <div className={s.instrument}>
        <Pip stage={stage} happy={done}/>
        <div className={s.display}>
          <span>{done?'System OK':picked?'Chip '+letters[selected]+' · pulse test':'Pulse test · target 3'}</span>
          <Meter label="IN" n={from}/><Meter label="OUT" n={to}/>
        </div>
      </div>
      <div className={s.board} data-split={split}>
        <svg viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden="true" className={s.paths}>
          <path d={split?'M0 40H300M0 120H300':'M0 40H250V120H0'} className={s.rail}/>
          <path d="M0 40H300" className={s.flow}/>
          <path d={split?'M0 120H300':'M250 40V120H0'} className={s.flow}/>
        </svg>
        {readings.map(({known,repaired,input,output},i)=>{
          const reverse=i>=3&&!split;
          const mode=done||repaired?'ok':!known?'off':input!==3?'wait':output!==3?'fault':'ok';
          return <div key={i} className={s.socket}>
            <button type="button" disabled={done} data-mode={mode} data-hint={hint&&target===i&&!replace}
             aria-label={'Test chip '+letters[i]+(done||repaired?', restored':known?', input '+input+', output '+output:'')}
             aria-pressed={selected===i} onClick={()=>edit({kind:'test',index:i})}>
              <span className={s.name}>{letters[i]}<i/></span>
              <Contacts code={parts[i]}/>
              <span className={s.reading}>{done||repaired?'3 → 3':known?input+' → '+output:'TEST'}</span>
            </button>
            {(i%3!==2||i===2&&!split)&&<span aria-hidden="true" className={i===2?s.down:s.direction}>{i===2?'▼':reverse?'◀':'▶'}</span>}
          </div>;
        })}
      </div>
      <div className={s.advice} data-good={done} role="status">
        {done&&<Check size={20}/>}<span>{warning?'Unable to save this turn. Keep playing here.':prompt}</span>
      </div>
      {replace&&<div className={s.tray} role="group" aria-label={'Match pins '+contactText(parts[selected])+' on chip '+letters[selected]}>
        {choices.map((code,i)=><button type="button" key={i} data-spare={i+1} data-hint={hint&&i===answer}
          aria-label={'Fit spare '+(i+1)+', pins '+contactText(code)} data-wrong={wrong===i}
          onClick={()=>edit({kind:'fit',index:i})}><b>{i+1}</b><Contacts code={code}/></button>)}
      </div>}
      <div className={s.footer}>
        <span>{game.probes} tests · {game.misses} misses{solved?' · '+game.hints+' hints':''}</span>
        {done?<button type="button" ref={next} onClick={proceed}>{solved?'Continue':'Next system'}<ArrowRight size={18}/></button>:
          <button type="button" onClick={()=>edit({kind:'hint'})} aria-pressed={hint}><CircleHelp size={18}/>Hint</button>}
      </div>
    </section>
  </div>;
}
