'use client';

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowRight, BatteryCharging, Building2, Check, CircleHelp, Fan, Flashlight, Lightbulb, Minus, Plus, Radio, RotateCcw, Snowflake, Sun, TramFront, Undo2, Waves, X, Zap } from 'lucide-react';
import type { Sound } from './game';
import { gridTitles, inspectGrid, makeGrid, playTile, ports } from './gridLogic';
import { readBoard, type BoardSave } from './puzzleSave';
import s from './gridLab.module.css';

export type { BoardSave } from './puzzleSave';
type Props={
  location?:string;level:number;seed:number;practice:boolean;daily?:boolean;initial?:BoardSave;
  onBoard?:(save:BoardSave,solved:boolean)=>void;onFeedback?:(event:Sound)=>void;
  onSolve:(mistakes:number,moves:number)=>void;onExit:()=>void;
};
const appliances=[['Fans',Fan],['Beacon',Flashlight],['Radio',Radio],['Cooler',Snowflake],['Tram',TramFront],['Pump',Waves]] as const;
const names=['up','right','down','left'];
const vector=[[0,-1],[1,0],[0,1],[-1,0]];
const directions=(tile:number)=>ports.flatMap((p,i)=>tile&p?[i]:[]);
const number=(n:number)=>String(n).padStart(2,'0');

// Every tile occupies 50 units. Both the fixed cable and the traveling
// pulse use these same coordinates, including the rounded elbows.
function point(dir:number,x:number,y:number,r=25){
  const [dx,dy]=vector[dir];
  return (x+r*dx)+' '+(y+r*dy);
}
function wire(a:number,b:number,x=25,y=25){
  return 'M'+point(a,x,y)+'L'+point(a,x,y,13)+'Q'+x+' '+y+' '+point(b,x,y,13)+'L'+point(b,x,y);
}

const towers=[
 [0,22,21],[23,14,16],[41,27,24],[68,5,19],[90,18,26],[118,25,17],
 [137,11,17],[156,20,15],[173,25,22],[197,9,20],[219,23,17],[239,27,35],
 [276,2,18],[297,16,24],[324,23,17],[344,12,17]
];
// A tiny illustration of the district on the work order. The same repair
// state that drives the meter controls which windows are lit.
function Skyline({power,solar,solved}:{power:number;solar:boolean;solved:boolean}){
  const id=useId();
  return <svg className={s.skyline} viewBox="0 0 360 49" aria-hidden="true" preserveAspectRatio="none">
    <defs><linearGradient id={id} x2="0" y2="1">
      <stop stopColor="var(--arc-blue)" stopOpacity=".12"/>
      <stop offset="1" stopColor={solar?'var(--arc-gold)':'var(--arc-blue)'} stopOpacity=".76"/>
    </linearGradient></defs>
    <rect width="360" height="49" fill={'url(#'+id+')'}/>
    <circle cx="251" cy="20" r={solar?16:10} fill={solar?'var(--arc-gold)':'var(--arc-white)'}/>
    <path d="M0 22 38 5 51 11 63 9 128 34 210 24 236 20 258 10 268 16 302 7 330 20 360 14V49H0Z" fill="var(--arc-edge)" opacity=".76"/>
    <g fill="var(--arc-ink)">
      <path d="M73 6V3H81V6M203 10V5H211V10M279 4V1H291V4M138 14L146 4L154 14"/>
      {towers.map(([x,y,w],i)=><g key={x}>
        <rect x={x} y={y} width={w} height={49-y}/>
        <rect x={x} y={y} width={w} height="1" fill="var(--arc-blue)" opacity=".38"/>
        {Array.from({length:Math.floor(w/6)*Math.floor((43-y)/6)},(_,j)=>{
          const on=(i*73+j*41)%101<power*101;
          return <rect key={j} x={x+3+(j%Math.floor(w/6))*6} y={y+4+Math.floor(j/Math.floor(w/6))*6} width="3.3" height="3.2" rx=".35"
            fill={on?(j%4?'var(--arc-gold)':'var(--arc-mint)'):'var(--arc-edge)'} opacity={on?1:.37}/>;
        })}
      </g>)}
      {[17,111,227,315].map((x,i)=><g key={x} transform={'translate('+x+' '+(i%2?17:13)+')'}>
        <path d="M-1 0Q3 16 -3 36H2Q5 12 0 0M0 0Q-4 -12 -14 -4Q-8 -4 -3 0Q-15 -2 -12 8Q-5 1 -2 2Q-8 5 -6 12Q-2 5 1 3Q8 6 9 13Q10 4 4 1Q9 0 14 4Q14 -4 4 -2Q8 -9 12 -9Q2 -10 0 0"/>
      </g>)}
    </g>
    {solved&&[31,92,153,186,253,304,340].map((x,i)=>
      <path key={x} className={s.spark} style={{animationDelay:(i%3)*.14+'s'}} fill={i%2?'var(--arc-gold)':'var(--arc-mint)'}
        transform={'translate('+x+' '+(12+i%3*8)+')'} d="M0 -7 1.6 -1.6 7 0 1.6 1.6 0 7 -1.6 1.6 -7 0 -1.6 -1.6Z"/>)}
  </svg>;
}

export default function GridLab(props:Props) {
  return <Puzzle key={[props.level,props.seed,!!props.daily,props.practice].join('-')} {...props}/>;
}

function Puzzle({location,level,seed,practice,daily,initial,onBoard,onSolve,onExit,onFeedback}:Props){
  const board=useMemo(()=>makeGrid(level,seed),[level,seed]);
  const [progress,setProgress]=useState<BoardSave>(()=>readBoard(board,initial)??{
    values:board.initial,moves:0,hints:0,assist:false
  });
  const [saveFailed,setSaveFailed]=useState(false);
  const current=useRef(progress);
  const history=useRef<BoardSave[]>([]);
  const changedTile=useRef(-1);
  const {values,moves,assist,hints:mistakes}=progress;
  const state=inspectGrid(board,values);
  const {solved,hintIndex,hintStep}=state;
  const title=useId(),instructions=useId();
  const frame=useRef<HTMLDivElement>(null),next=useRef<HTMLButtonElement>(null);
  const sent=useRef(false);
  useEffect(()=>{frame.current?.focus({preventScroll:true});},[]);
  useEffect(()=>{if(solved)next.current?.focus();},[solved]);
  function keys(e:KeyboardEvent<HTMLDivElement>){
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();onExit();return;}
    if(!solved&&e.key.toLowerCase()==='z'&&(e.metaKey||e.ctrlKey)&&!e.shiftKey){e.preventDefault();undo();return;}
    if(!solved&&e.key.startsWith('Arrow')){
      const grid=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button[data-control]'));
      const at=grid.indexOf(document.activeElement as HTMLButtonElement);
      if(at===-1&&document.activeElement!==frame.current)return;
      e.preventDefault();
      const columns=board.kind==='route'?board.n:2;
      const horizontal=e.key==='ArrowLeft'||e.key==='ArrowRight';
      const delta=(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)*(horizontal?1:columns);
      let i=at<0?0:at+delta;
      while(i>=0&&i<grid.length){
        if(at>=0&&horizontal&&Math.floor(at/columns)!==Math.floor(i/columns))break;
        if(!grid[i].disabled){grid[i].focus();break;}
        if(board.kind==='solar'&&!horizontal){grid[i^1].focus();break;}
        i+=at<0?1:delta;
      }
      return;
    }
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
  function update(save:BoardSave,feedback:Sound){
    current.current=save;
    setProgress(save);
    const solvedNow=inspectGrid(board,save.values).solved;
    if(onBoard){
      try {
        onBoard({...save,values:save.values.slice()},solvedNow);
        setSaveFailed(false);
      } catch {
        setSaveFailed(true);
      }
    }
    if(!solvedNow)onFeedback?.(feedback);
  }
  function remember(last:BoardSave){
    if(history.current.length>=64)history.current.shift();
    history.current.push(last);
  }
  function move(i:number,step=1){
    const last=current.current;
    const before=inspectGrid(board,last.values);
    if(before.solved)return;
    const changed=playTile(board,last.values,i,step);
    if(changed[i]===last.values[i])return;
    const after=inspectGrid(board,changed);
    let sound:Sound='chip';
    if(before.kind==='route'&&after.kind==='route'&&before.live.length<after.live.length)sound='light';
    if(board.kind==='solar'&&after.kind==='solar') {
      if(after.stored>board.target)sound='miss';
      else if(step>0)sound='light';
      if((changed[i]===3||changed[i]===0)&&frame.current){
        const buttons=frame.current.querySelectorAll<HTMLButtonElement>('button[data-control]');
        const btn=2*i+(step===1?1:0);
        if(buttons[btn]===document.activeElement)buttons[btn^1]?.focus({preventScroll:true});
      }
    }
    if(board.kind==='balance'&&before.kind==='balance'&&after.kind==='balance'){
      if(Math.abs(after.loads[0]-board.capacity[0])<Math.abs(before.loads[0]-board.capacity[0]))sound='light';
    }
    remember(last);changedTile.current=i;
    update({values:changed,moves:last.moves+1,hints:last.hints,assist:false},sound);
  }
  function hint(){
    const last=current.current;
    const view=inspectGrid(board,last.values);
    if(view.solved)return;
    if(last.assist){move(view.hintIndex,view.hintStep);return;}
    changedTile.current=-1;
    update({...last,assist:true,hints:last.hints+1},'chip');
  }
  function reset(){
    const last=current.current;
    if(inspectGrid(board,last.values).solved)return;
    if(last.moves)remember(last);
    changedTile.current=-1;
    update({values:board.initial,moves:0,hints:last.hints,assist:false},'dash');
  }
  function undo(){
    if(inspectGrid(board,current.current.values).solved)return;
    const previous=history.current.pop();
    if(!previous)return;
    changedTile.current=-1;
    // Undoing a move must never erase a hint that already counted.
    update({...previous,hints:current.current.hints,assist:false},'dash');
  }
  let instruction='',summary='',tip='',lesson='',power=0;
  let visual;
  if(board.kind==='route' && state.kind==='route'){
    const {n,path,checkpoints}=board;
    instruction=checkpoints.length?'Rotate tiles to light both stars and the city.':'Tap tiles to turn them. Link the bolt to the city.';
    const first=path[0],last=path[path.length-1];
    const end=state.flow[state.flow.length-1];
    summary=state.arrived&&!solved?'The city is lit. Connect both stars.':!end?'Start at the bolt. Turn its tile to face left.':
      state.live.length+(state.live.length===1?' tile powered':' tiles powered')+(checkpoints.length?'  ·  '+state.lit+'/2 stars':' · Follow the spark');
    tip='Rotate row '+(Math.floor(hintIndex/n)+1)+', column '+(hintIndex%n+1)+' clockwise.';
    power=solved?1:state.live.length/(n*n);
    lesson=checkpoints.length?'Both stars share a route. A break before the first cuts power to both.':
      'One continuous path powered '+state.live.length+' tiles. Any gap would cut power to the tiles beyond it.';
    const currentPath=state.flow.map(({cell,entry,out},index)=>{
      const segment=wire(ports.indexOf(entry),ports.indexOf(out),cell%n*50+25,Math.floor(cell/n)*50+25);
      return index?'L'+segment.slice(1):segment;
    }).join(' ');
    const pulse=end?point(ports.indexOf(end.out),end.cell%n*50+25,Math.floor(end.cell/n)*50+25,23):'2 '+(Math.floor(first/n)*50+25);
    const [cx,cy]=pulse.split(' ');
    visual=<div className={s.route} style={{gridTemplateColumns:'repeat('+n+',1fr)'}}>
      <span className={s.from} style={{top:((Math.floor(first/n)+.5)/n*100)+'%'}}><Zap fill="currentColor"/></span>
      <span className={s.to} data-live={state.arrived} style={{top:((Math.floor(last/n)+.5)/n*100)+'%'}}><Building2/></span>
      {values.map((value,i)=>{
        const live=state.live.includes(i),star=checkpoints.includes(i);
        const dirs=directions(value);
        const route=wire(dirs[0],dirs[1]);
        const label='Row '+(1+Math.floor(i/n))+', column '+(i%n+1)+'. '+dirs.map(d=>names[d]).join(' to ')+
          (star?', star':'')+(i===first?', station':'')+(i===last?', city':'')+(live?', powered':'')+'. Turn clockwise';
        return <button key={i} type="button" data-control="" disabled={solved} onClick={()=>move(i)} aria-label={label}
          className={s.tile} data-live={live} data-hint={assist&&i===hintIndex}>
          <svg key={changedTile.current===i?moves:-1} data-turn={changedTile.current===i} viewBox="0 0 50 50" aria-hidden="true">
            <path d={route} stroke="var(--arc-ink)" strokeWidth="13" fill="none"/>
            <path d={route} stroke="currentColor" strokeWidth="8" fill="none" opacity=".52"/>
            <path d={route} stroke="currentColor" strokeWidth="3" fill="none"/>
            {dirs.map(d=><rect key={d} x="18" y="1.5" width="14" height="3.3" rx="1.2" transform={'rotate('+d*90+' 25 25)'} fill="currentColor"/>)}
          </svg>
          {star&&<svg className={s.star} viewBox="0 0 50 50" aria-hidden="true">
            <path d="M25 10 29.5 19 40 21 32.5 28.5 34 39 25 34 16 39 17.5 28.5 10 21 20.5 19Z" fill="currentColor" stroke="var(--arc-ink)" strokeWidth="2"/>
          </svg>}
        </button>;
      })}
      <svg className={s.trace} aria-hidden="true" viewBox={'0 0 '+n*50+' '+n*50}>
        {currentPath&&<path d={currentPath} stroke="var(--arc-white)" strokeWidth="2.8" strokeLinecap="round" fill="none"/>}
        {!state.arrived&&<g>
          <circle className={s.halo} cx={cx} cy={cy} r="8" fill="var(--arc-gold)"/>
          <circle cx={cx} cy={cy} r="4.4" fill="var(--arc-white)" stroke="var(--arc-gold)" strokeWidth="2"/>
        </g>}
      </svg>
    </div>;
  }
  if(board.kind==='balance' && state.kind==='balance'){
    instruction=level===4?'Swap loads between grids. The base stays put.':'Tap a load to swap grids. Keep both within capacity.';
    const over=state.loads.findIndex((v,i)=>v>board.capacity[i]);
    summary=over<0?'Both grids stable':'Grid '+(over?'B':'A')+' is '+(state.loads[over]-board.capacity[over])+' kW over capacity.';
    if(!solved)tip='Move '+appliances[board.items[hintIndex]][0]+' to grid '+(values[hintIndex]?'A.':'B.');
    const total=state.loads[0]+state.loads[1];
    power=solved?1:1-Math.abs(state.loads[0]-board.capacity[0])*2/total;
    lesson=level===4?'Grid A had '+(board.capacity[0]-board.fixed[0])+' kW free for new loads. The other '+board.fixed[0]+' kW went to its base.':
      'The same '+total+' kW fits when split across the grids. Each load still draws its original power.';
    visual=<div>
      <div className={s.gauges}>
        {state.loads.map((amount,i)=><div key={i} data-over={amount>board.capacity[i]} data-b={!!i}>
          <span>Grid {i?'B':'A'}{board.fixed[i]>0?' · '+board.fixed[i]+' kW base':''}</span>
          <strong>{amount} / {board.capacity[i]} kW</strong>
          <div className={s.bar}>
            <i style={{width:Math.min(100,amount/board.capacity[i]*100)+'%'}}/>
            {!!board.fixed[i]&&<b style={{width:board.fixed[i]/board.capacity[i]*100+'%'}}/>}
          </div>
        </div>)}
      </div>
      <div className={s.loads}>
        {board.items.map((id,i)=>{
          const [name,Icon]=appliances[id];
          return <button key={i} data-control="" type="button" disabled={solved} onClick={()=>move(i)} data-b={!!values[i]}
            data-hint={assist&&i===hintIndex} aria-label={name+', '+board.watts[i]+' kW on grid '+(values[i]?'B. Move to A':'A. Move to B')}>
            <Icon/><span>{name}<b>{board.watts[i]} kW</b></span><em key={values[i]}>{values[i]?'B':'A'}</em>
          </button>;
        })}
      </div>
    </div>;
  }
  if(board.kind==='solar' && state.kind==='solar'){
    instruction='Set sun hours to hit the target. Power × hours = energy.';
    const diff=board.target-state.stored;
    summary=diff>0?diff+' kWh to go':diff<0?(-diff)+' kWh too much':'Full charge';
    power=solved?1:Math.max(0,1-Math.abs(diff)/board.target);
    if(!solved)tip=(hintStep>0?'Add':'Remove')+' one hour '+(hintStep>0?'on':'from')+' the '+board.power[hintIndex]+' kW roof.';
    const used=values.findIndex(v=>v>0);
    lesson='The '+board.power[used]+' kW roof produced '+(board.power[used]*values[used])+' kWh over '+values[used]+' '+(values[used]===1?'hour':'hours')+'. Your roofs supplied '+board.target+' kWh together.';
    visual=<div>
      <div className={s.battery} data-over={diff<0}>
        <div className={s.read}><BatteryCharging/> {state.stored} / {board.target} kWh</div>
        <div className={s.bar}><i style={{width:Math.min(100,state.stored/board.target*100)+'%'}}/></div>
      </div>
      {board.power.map((power,i)=><div className={s.solar} key={i} data-lit={values[i]>0}>
        <span><Sun/>{power} kW</span>
        <button data-control="" type="button" disabled={solved||!values[i]} onClick={()=>move(i,-1)} data-hint={assist&&hintIndex===i&&hintStep<0} aria-label={'Remove hour from '+power+' kW roof'}><Minus/></button>
        <b>{values[i]} h</b>
        <button data-control="" type="button" disabled={solved||values[i]===3} onClick={()=>move(i,1)} data-hint={assist&&hintIndex===i&&hintStep>0} aria-label={'Add hour to '+power+' kW roof'}><Plus/></button>
        <strong key={values[i]}>{power*values[i]} kWh</strong>
      </div>)}
    </div>;
  }
  return <div ref={frame} className={s.lab} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={title} aria-describedby={instructions}
    onKeyDown={keys} onKeyUp={e=>e.stopPropagation()} onPointerDown={e=>e.stopPropagation()}>
    <div className={s.card} data-solved={solved}>
      <div className={s.heading}>
        <div className={s.top}>
          <span><Zap size={16} fill="currentColor"/> Grid lab · {location || (daily?'Daily':practice?'Practice':'Roof')+' '+number(level+1)}</span>
          <button type="button" className={s.close} onClick={onExit} aria-label="Exit puzzle"><X/></button>
        </div>
        <h2 id={title} className="sc-display">{gridTitles[level]}</h2>
        <Skyline power={power} solar={board.kind==='solar'} solved={solved}/>
        <p id={instructions} className={s.intro}>{instruction}</p>
        {saveFailed&&<p role="alert" className={s.intro}>Progress couldn’t be saved. Keep this tab open to finish.</p>}
      </div>
      <div className={s.work}>{visual}</div>
      <div className={s.foot}>
        <div aria-live="polite" aria-atomic="true">
          {solved?<div className={s.win}>
            <b><Check/> {level===4?'Transformer stabilized':'Power restored'} · {moves} {moves===1?'move':'moves'}</b>
            <p>{lesson}</p>
          </div>:<p className={s.signal} data-assist={assist}>{assist?<Lightbulb/>:<Zap/>}{assist?tip:summary}</p>}
        </div>
        {solved?<button type="button" ref={next} className={s.continue} onClick={()=>{
          if(!sent.current){sent.current=true;onSolve(mistakes,moves);}
        }}>Continue <ArrowRight/></button>:
        <div className={s.actions}>
          <button type="button" onClick={reset}><RotateCcw/> Reset</button>
          <button type="button" onClick={undo} aria-label="Undo move" title="Undo move" disabled={!history.current.length}><Undo2/></button>
          <button type="button" onClick={hint} data-on={assist}><CircleHelp/> {assist?'Do it':'Hint'}</button>
          <span>{number(moves)} {moves===1?'move':'moves'}</span>
        </div>}
      </div>
    </div>
  </div>;
}
