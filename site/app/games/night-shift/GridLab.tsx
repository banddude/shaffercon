'use client';

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowRight, BatteryCharging, Building2, Check, CircleHelp, Fan, Flashlight, Lightbulb, Minus, Plus, Radio, RotateCcw, Snowflake, Sun, TramFront, Waves, X, Zap } from 'lucide-react';
import { gridTitles, inspectGrid, makeGrid, playTile, ports } from './gridLogic';
import { readBoard, type BoardSave } from './puzzleSave';
import s from './gridLab.module.css';

export type { BoardSave } from './puzzleSave';

type Props={location?:string;level:number;seed:number;practice:boolean;daily?:boolean;initial?:BoardSave;onBoard?:(save:BoardSave,solved:boolean)=>void;onSolve:(mistakes:number,moves:number)=>void;onExit:()=>void};
const appliances=[['Fans',Fan],['Beacon',Flashlight],['Radio',Radio],['Cooler',Snowflake],['Tram',TramFront],['Pump',Waves]] as const;
const lessons=[
  'Power needs an unbroken path. A single gap can leave everything downstream dark.',
  'The loads on each grid add up. Moving demand can relieve an overload without changing total power.',
  'Power is the rate. Energy is the amount. Each hour at 1 kW stores 1 kWh in this ideal battery.',
  'The two checkpoints share a path. A gap upstream cuts power to every stop beyond it.',
  'Fixed demand uses capacity before any switches move. The remaining capacity is your headroom.',
];
const names=['up','right','down','left'];
const ends=['25 0','50 25','25 50','0 25'];
const directions=(tile:number)=>ports.flatMap((p,i)=>tile&p?[i]:[]);
const number=(n:number)=>String(n).padStart(2,'0');

export default function GridLab(props:Props) {
  return <Puzzle key={[props.level,props.seed,!!props.daily,props.practice].join('-')} {...props}/>;
}

function Puzzle({location,level,seed,practice,daily,initial,onBoard,onSolve,onExit}:Props){
  const board=useMemo(()=>makeGrid(level,seed),[level,seed]);
  const [progress,setProgress]=useState<BoardSave>(()=>readBoard(board,initial)??{
    values:board.initial,moves:0,hints:0,assist:false
  });
  const [saveFailed,setSaveFailed]=useState(false);
  const current=useRef(progress);
  const {values,moves,assist,hints:mistakes}=progress;
  const state=inspectGrid(board,values);
  const {solved,hintIndex,hintStep}=state;
  const title=useId();
  const frame=useRef<HTMLDivElement>(null),next=useRef<HTMLButtonElement>(null);
  const sent=useRef(false);
  useEffect(()=>{frame.current?.focus({preventScroll:true});},[]);
  useEffect(()=>{if(solved)next.current?.focus();},[solved]);
  function keys(e:KeyboardEvent<HTMLDivElement>){
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();onExit();}
    if(e.key!=='Tab')return;
    const buttons=e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');
    const first=buttons[0],last=buttons[buttons.length-1];
    if(e.shiftKey && (document.activeElement===first || document.activeElement===frame.current)){
      e.preventDefault();last.focus();
    }else if(!e.shiftKey && document.activeElement===last){
      e.preventDefault();first.focus();
    }
  }
  // Publish synchronously with the tap, even if the page is hidden or
  // closed before React can render. Never write a fresh board on mount.
  function update(save:BoardSave){
    current.current=save;
    setProgress(save);
    if(onBoard){
      const solvedNow=inspectGrid(board,save.values).solved;
      try {
        onBoard({...save,values:save.values.slice()},solvedNow);
        setSaveFailed(false);
      } catch {
        setSaveFailed(true);
      }
    }
  }
  function move(i:number,step=1){
    const last=current.current;
    if(inspectGrid(board,last.values).solved)return;
    const changed=playTile(board,last.values,i,step);
    if(changed[i]===last.values[i])return;
    update({values:changed,moves:last.moves+1,hints:last.hints,assist:false});
  }
  function hint(){
    const last=current.current;
    const view=inspectGrid(board,last.values);
    if(view.solved)return;
    if(last.assist){move(view.hintIndex,view.hintStep);return;}
    update({...last,assist:true,hints:last.hints+1});
  }
  function reset(){
    update({values:board.initial,moves:0,hints:current.current.hints,assist:false});
  }
  let instruction='',summary='',tip='';
  let visual;
  if(board.kind==='route' && state.kind==='route'){
    const {n,path,checkpoints}=board;
    instruction=checkpoints.length?'Turn tiles to power both stars and the block.':'Tap tiles to turn them. Link the bolt to the city.';
    const first=path[0],last=path[path.length-1];
    summary=state.arrived && !solved?'The city is lit. Connect both stars.':
      state.live.length+(state.live.length===1?' tile powered':' tiles powered')+(checkpoints.length?'  ·  '+state.lit+'/2 stars':'');
    tip='Rotate row '+(Math.floor(hintIndex/n)+1)+', column '+(hintIndex%n+1)+' clockwise.';
    visual=<div className={s.route} style={{gridTemplateColumns:'repeat('+n+',1fr)'}}>
      <span className={s.from} style={{top:((Math.floor(first/n)+.5)/n*100)+'%'}}><Zap fill="currentColor"/></span>
      <span className={s.to} data-live={state.arrived} style={{top:((Math.floor(last/n)+.5)/n*100)+'%'}}><Building2/></span>
      {values.map((value,i)=>{
        const live=state.live.includes(i),star=checkpoints.includes(i);
        const dirs=directions(value);
        const route='M '+ends[dirs[0]]+' L25 25 L'+ends[dirs[1]];
        const label='Row '+(1+Math.floor(i/n))+', column '+(i%n+1)+'. '+dirs.map(d=>names[d]).join(' to ')+
          (star?', star':'')+(i===first?', station':'')+(i===last?', city':'')+(live?', powered':'')+'. Turn clockwise';
        return <button key={i} type="button" disabled={solved} onClick={()=>move(i)} aria-label={label}
          className={s.tile} data-live={live} data-hint={assist&&i===hintIndex}>
          <svg viewBox="0 0 50 50" aria-hidden="true">
            <path d={route} stroke="currentColor" strokeWidth="11" strokeLinejoin="round" fill="none" opacity=".24"/>
            <path d={route} stroke="currentColor" strokeWidth="4.5" strokeLinejoin="round" fill="none"/>
            {star?<path d="M25 10 29.5 19 40 21 32.5 28.5 34 39 25 34 16 39 17.5 28.5 10 21 20.5 19Z" fill="var(--arc-gold)" stroke="var(--arc-ink)" strokeWidth="2"/>:
              <circle cx="25" cy="25" r="5" fill="var(--arc-edge)" stroke="currentColor" strokeWidth="2.8"/>}
          </svg>
        </button>;
      })}
    </div>;
  }
  if(board.kind==='balance' && state.kind==='balance'){
    instruction=level===4?'Tap a load to move it. The base demand stays put.':'Tap a load to swap grids. Keep both within capacity.';
    const over=state.loads.findIndex((v,i)=>v>board.capacity[i]);
    summary=over<0?'Both grids stable':'Grid '+(over?'B':'A')+' is '+(state.loads[over]-board.capacity[over])+' kW over capacity.';
    if(!solved)tip='Move '+appliances[board.items[hintIndex]][0]+' to grid '+(values[hintIndex]?'A.':'B.');
    visual=<div>
      <div className={s.gauges}>
        {state.loads.map((amount,i)=><div key={i} data-over={amount>board.capacity[i]} data-b={!!i}>
          <span>Grid {i?'B':'A'}{board.fixed[i]>0?' · '+board.fixed[i]+' kW base':''}</span>
          <strong>{amount} / {board.capacity[i]} kW</strong>
          <div className={s.bar}><i style={{width:Math.min(100,amount/board.capacity[i]*100)+'%'}}/></div>
        </div>)}
      </div>
      <div className={s.loads}>
        {board.items.map((id,i)=>{
          const [name,Icon]=appliances[id];
          return <button key={i} type="button" disabled={solved} onClick={()=>move(i)} data-b={!!values[i]}
            data-hint={assist&&i===hintIndex} aria-label={name+', '+board.watts[i]+' kW on grid '+(values[i]?'B. Move to A':'A. Move to B')}>
            <Icon/><span>{name}<b>{board.watts[i]} kW</b></span><em>{values[i]?'B':'A'}</em>
          </button>;
        })}
      </div>
    </div>;
  }
  if(board.kind==='solar' && state.kind==='solar'){
    instruction='Set hours of sunshine to fill the battery exactly. Power × hours = energy.';
    const diff=board.target-state.stored;
    summary=diff>0?diff+' kWh to go':diff<0?(-diff)+' kWh too much':'Full charge';
    tip=(hintStep>0?'Add':'Remove')+' one hour '+(hintStep>0?'on':'from')+' the '+board.power[hintIndex]+' kW roof.';
    visual=<div>
      <div className={s.battery} data-over={diff<0}>
        <div className={s.read}><BatteryCharging/> {state.stored} / {board.target} kWh</div>
        <div className={s.bar}><i style={{width:Math.min(100,state.stored/board.target*100)+'%'}}/></div>
      </div>
      {board.power.map((power,i)=><div className={s.solar} key={i}>
        <span><Sun/>{power} kW</span>
        <button type="button" disabled={solved||!values[i]} onClick={()=>move(i,-1)} data-hint={assist&&hintIndex===i&&hintStep<0} aria-label={'Remove hour from '+power+' kW roof'}><Minus/></button>
        <b>{values[i]} h</b>
        <button type="button" disabled={solved||values[i]===3} onClick={()=>move(i,1)} data-hint={assist&&hintIndex===i&&hintStep>0} aria-label={'Add hour to '+power+' kW roof'}><Plus/></button>
        <strong>{power*values[i]} kWh</strong>
      </div>)}
    </div>;
  }
  return <div ref={frame} className={s.lab} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={title}
    onKeyDown={keys} onKeyUp={e=>e.stopPropagation()} onPointerDown={e=>e.stopPropagation()}>
    <div className={s.card}>
      <div className={s.top}>
        <span><Zap size={16} fill="currentColor"/> Grid lab · {location || (daily?'Daily':practice?'Practice':'Roof')+' '+number(level+1)}</span>
        <button type="button" className={s.close} onClick={onExit} aria-label="Exit puzzle"><X/></button>
      </div>
      <h2 id={title} className="sc-display">{gridTitles[level]}</h2>
      <p className={s.intro}>{instruction}</p>
      {saveFailed && <p role="alert" className={s.intro}>Progress couldn’t be saved. Keep this tab open to finish.</p>}
      {visual}
      <div aria-live="polite" aria-atomic="true">
        {solved ? <div className={s.win}>
          <b><Check/> {level===4?'Transformer stabilized':'Power restored'} · {moves} {moves===1?'move':'moves'}</b>
          <p>{lessons[level]}</p>
        </div>:<p className={s.signal} data-assist={assist}>{assist?<Lightbulb/>:<Zap/>}{assist?tip:summary}</p>}
      </div>
      {solved ? <button type="button" ref={next} className={s.continue} onClick={()=>{
        if(!sent.current){sent.current=true;onSolve(mistakes,moves);}
      }}>Continue <ArrowRight/></button> :
      <div className={s.actions}>
        <button type="button" onClick={reset}><RotateCcw/> Reset</button>
        <button type="button" onClick={hint} data-on={assist}><CircleHelp/> {assist?'Do it':'Hint'}</button>
        <span>{number(moves)} {moves===1?'move':'moves'}</span>
      </div>}
    </div>
  </div>;
}
