'use client';

import {useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent} from 'react';
import {ArrowRight, Check, CircleHelp, Minus, Plus, Ruler, X} from 'lucide-react';
import type {Sound} from '../night-shift/game';
import {
  bendShape, bendSolved, inspectBend, maxAngle, maxMark, moveBend, radius, restoreBend,
  type BendMove, type BendState,
} from './bendLogic';
import s from './bender.module.css';

type Props = {
  seed:number; initial?:string; onChange:(text:string, solved:boolean)=>void;
  onWin:()=>void; onExit:()=>void; onFeedback?:(event:Sound)=>void;
};
const ink='var(--arc-ink)', edge='var(--arc-edge)', paper='var(--arc-white)', mint='var(--arc-mint)',
  blue='var(--arc-blue)', gold='var(--arc-gold)', hot='var(--arc-hot)';
const inches = (n:number) => (Math.floor(n) || (n===0?'0':'')) + ['','¼','½','¾'][n*4%4] + '″';
const x=155, y=141, scale=6.5, hub=y-radius*scale;

function Tube({d}:{d:string}) {
  return <g fill="none">
    <path d={d} stroke={ink} strokeWidth="19" transform="translate(0 3)"/>
    <path d={d} stroke="#62849c" strokeWidth="15"/>
    <path d={d} stroke="#b8d6df" strokeWidth="10" transform="translate(-1 -1)"/>
    <path d={d} stroke="#f2fcfa" strokeWidth="3" transform="translate(-3 -3)"/>
  </g>;
}

function Tape({mark}:{mark:number}) {
  const tip=26+22*mark;
  return <>
    <rect x="16" y="101" width="328" height="48" rx="4" fill={ink} stroke={gold} strokeWidth="2"/>
    <rect x="17" y="102" width="326" height="45" rx="3" fill={gold}/>
    {Array.from({length:57},(_,i)=><path key={i} d={`M${26+i*5.5} 103v${i%4===0?20:i%2?7:12}`} stroke={ink} strokeWidth={i%4?1:2}/>)}
    {Array.from({length:8},(_,i)=><text key={i} x={26+i*44} y="141" fill={ink}>{2*i}</text>)}
    <Tube d="M26 87H344"/>
    <path d="M14 72H26V118H15" stroke={paper} strokeWidth="4" fill={edge}/>
    <path d={`M26 61H${tip}M26 55v12`} stroke={blue} strokeWidth="2"/>
    <path d={`M${tip} 79v17`} stroke={ink} strokeWidth="6"/>
    <path d={`M${tip} 79v17`} stroke={hot} strokeWidth="3"/>
    <g transform={`translate(${tip} 78) rotate(10)`} stroke={ink} strokeWidth="2">
      <path d="M-8 -58H8V-17L0 0 -8 -17Z" fill={gold}/>
      <path d="M-8 -58V-66H8V-58Z" fill={hot}/>
      <path d="M-9 -58H9V-50H-9Z" fill={paper}/>
      <path d="M-8 -17H8L0 0Z" fill="#ffe0af"/><path d="M-3 -6H3L0 0Z" fill={ink}/>
      <path d="M-3 -48V-20" stroke={paper}/>
    </g>
  </>;
}

function Jig({state}:{state:BendState}) {
  const {length,target,takeUp,fit,square,delta}=inspectBend(state);
  const {angle}=state, checked=state.phase==='fit', review=checked && square;
  const {arcX,arcY,endX,endY,stock}=bendShape(length,angle);
  const r=radius*scale, ex=x-endX*scale, ey=y-endY*scale, top=y-target*scale;
  const arc=angle ? `A${r} ${r} 0 0 1 ${x-arcX*scale} ${y-arcY*scale}` : '';
  const tube=`M${x+(36-stock)*scale} ${y}H${x}${arc}L${ex} ${ey}`;
  const color=fit?mint:checked?gold:blue;
  return <>
    <path d={`M346 ${y}H${x}a${r} ${r} 0 0 1 -${r} -${r}V${top}`}
      stroke={blue} strokeWidth="3" strokeDasharray="6 4" fill="none"/>
    <path d={`M89 ${top}H151`} stroke={mint} strokeWidth="3"/>
    {square && <g>
      <path d={`M93 ${top}V${y}m-6 0h37`} stroke={blue} strokeWidth="2" fill="none"/>
      <text x="48" y={(top+y)/2+6} fill={mint} fontSize="20">{inches(target)}</text>
    </g>}
    <Tube d={tube}/>
    {square && <path d={`M110 ${ey}H148`} stroke={checked?color:paper} strokeWidth="3"/>}
    {review ? <g className={s.stamp}>
      <rect x="189" y="25" width="151" height="85" rx="9" fill={ink} stroke={color} strokeWidth="2"/>
      <text x="265" y="50" fill={color}>{fit?'FITS':'TOO '+(delta>0?'LONG':'SHORT')}</text>
      <text x="265" y="80" fontSize="25" fill={paper}>{inches(length)}</text>
      <path d="M155 99h15v15" stroke={color} strokeWidth="3" fill="none"/>
      <path d="M200 96H329" stroke={color} strokeWidth="5" strokeDasharray="4 3"/>
    </g> : <>
      <g transform={`translate(${x} ${hub})`}>
        <path d="M0 -95A95 95 0 0 1 95 0" fill="none" stroke={blue} strokeWidth="2"/>
        {Array.from({length:22},(_,i)=><path key={i} transform={`rotate(${i*5})`} d={i%3?'M0 -95v6':'M0 -98v15'}
          stroke={i===18?mint:blue} strokeWidth={i===18?5:2}/>)}
        <path d="M-21 3Q-17 -22 4 -22L27 3 17 17H-14Z" fill={edge} stroke={blue} strokeWidth="2"/>
        <g transform={`rotate(${angle})`}>
          <path d="M0 0V-85" stroke={ink} strokeWidth="14"/>
          <path d="M0 0V-85" stroke={paper} strokeWidth="9"/>
          <path d="M-2 0V-85" stroke={blue} strokeWidth="3"/>
          <rect x="-10" y="-102" width="20" height="43" rx="6" fill={square?mint:gold} stroke={ink} strokeWidth="2"/>
          <path d="M-6 -93H6m-12 8H6m-12 8H6m-12 8H6" stroke={ink} strokeWidth="3" opacity=".55"/>
        </g>
        <circle r="10" fill={blue} stroke={ink} strokeWidth="3"/>
        <path d="M-4 0h8" stroke={ink} strokeWidth="3"/>
      </g>
      {!angle && <g transform={`translate(${x-bendShape(takeUp,0).stock*scale} ${y})`}>
        <path d="M0 -8V8" stroke={hot} strokeWidth="4"/><path d="M0 9l-8 11h16Z" fill={gold}/>
      </g>}
      <text x="304" y="115" fill={mint} fontSize="22">90°</text>
      <path d="M269 120H340" stroke={mint} strokeWidth="2" strokeDasharray="4 4"/>
    </>}
  </>;
}

export default function Bender(props:Props) {
  return <Bench key={props.seed} {...props}/>;
}

function Bench({seed,initial,onChange,onWin,onExit,onFeedback}:Props) {
  const [state,setState]=useState(()=>restoreBend(seed,initial));
  const [warning,setWarning]=useState(false);
  const latest=useRef(state), sent=useRef(false), host=useRef<HTMLDivElement>(null);
  const action=useRef<HTMLButtonElement>(null), heading=useId(), prompt=useId();
  const {mark,angle,phase,hint}=state, stage=state.done.length;
  const {target,takeUp,fit,delta,length,square}=inspectBend(state);
  const measuring=phase==='mark', checked=phase==='fit', review=checked && square;
  const solved=bendSolved(state), step=measuring?.25:1, value=measuring?mark:angle, max=measuring?maxMark:maxAngle;
  const reading=measuring?inches(mark):angle+'°';
  const tip=fit ? `Square! ${inches(mark)} mark + ${inches(takeUp)} take-up = ${inches(length)}.` :
    review ? `${inches(Math.abs(delta))} too ${delta>0?'long':'short'}. Move the mark ${delta>0?'left':'right'} by ${inches(Math.abs(delta))} on a fresh piece.` :
    checked ? `${Math.abs(90-angle)}° ${angle<90?'short of':'past'} square. Adjust the handle and try again.` :
    !measuring ? square ? 'Square at 90°. Check your stub against the jig.' : 'Swing the gold handle to 90°. Use − or + for single degrees.' :
    hint || stage===0 ? `Drag the pencil to ${inches(target)} − ${inches(takeUp)} = ${inches(target-takeUp)}. This shoe adds ${inches(takeUp)} to your mark.` :
    'Drag the pencil to mark the conduit. Subtract this shoe’s take-up from the target height.';

  useEffect(()=>{
    if (review) action.current?.focus();
    else host.current?.focus({preventScroll:true});
  },[stage,measuring,review]);

  function edit(move:BendMove) {
    const prev=latest.current, next=moveBend(prev,move);
    if (next===prev) return;
    latest.current=next;
    setState(next);
    try { onChange(JSON.stringify(next),bendSolved(next)); setWarning(false); }
    catch { setWarning(true); }
    if (move.kind==='check') onFeedback?.(inspectBend(next).fit?'perfect':'miss');
    else if (move.kind!=='set' || next.angle===90) onFeedback?.('chip');
    else if (measuring ? Number.isInteger(next.mark) : next.angle%15===0) onFeedback?.('light');
  }

  function proceed() {
    if (solved) {
      if (!sent.current) { sent.current=true; onWin(); }
    } else edit({kind:fit?'next':review?'remark':measuring?'lock':'check'});
  }

  function drag(e:PointerEvent<SVGSVGElement>) {
    if (review || !e.isPrimary) return;
    const svg=e.currentTarget;
    if (e.type==='pointerdown' && e.button===0) svg.setPointerCapture(e.pointerId);
    const matrix=svg.getScreenCTM();
    if (!svg.hasPointerCapture(e.pointerId) || !matrix) return;
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    if (!measuring && (pt.x<x-22 || Math.hypot(pt.x-x,hub-pt.y)<18)) return;
    let n=measuring ? Math.round((pt.x-26)/5.5)/4 : Math.round(Math.atan2(pt.x-x,hub-pt.y)*180/Math.PI);
    if (!measuring && Math.abs(90-n)<=3) n=90;
    edit({kind:'set',value:Math.max(0,Math.min(max,n))});
  }

  function keys(e:KeyboardEvent<HTMLDivElement>) {
    e.stopPropagation();
    if (e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.key==='Escape') {e.preventDefault();onExit();return;}
    if (e.key==='Tab') {
      const items=e.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled)');
      const first=items[0], last=items[items.length-1];
      if (e.shiftKey && (e.target===first || e.target===host.current)) {e.preventDefault();last.focus();}
      else if (!e.shiftKey && e.target===last) {e.preventDefault();first.focus();}
    } else if (e.key==='Enter' && (e.target===host.current || e.target instanceof HTMLInputElement)) {
      e.preventDefault();
      if (!e.repeat) proceed();
    } else if (!review && e.target===host.current && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();
      edit({kind:'set',value:value+(['ArrowRight','ArrowUp'].includes(e.key)?step:-step)});
    }
  }

  return <div role="dialog" aria-modal="true" aria-labelledby={heading} aria-describedby={prompt}
    className={s.lab} data-bend-stage={stage} data-bend-phase={phase} tabIndex={-1} ref={host}
    onKeyDown={keys} onKeyUp={e=>e.stopPropagation()} onPointerDown={e=>e.stopPropagation()}>
    <div className={s.panel}>
      <div className={s.head}>
        <div className={s.row}>
          <span className={s.tag}><Ruler size={19}/> Bend Bench · {stage+1} / 3</span>
          <button type="button" onClick={onExit} aria-label="Exit bend bench"><X size={20}/></button>
        </div>
        <h2 id={heading} className="sc-display">{stage===0?'Practice':stage===1?'Half-inch test':'Final order'}</h2>
        <p id={prompt}>Make a <b>{inches(target)}</b> conduit stub at <b>90°</b>.</p>
        <svg className={s.board} viewBox="0 0 360 168" aria-hidden="true" data-review={review}
          onPointerDown={drag} onPointerMove={drag}>
          {measuring?<Tape mark={mark}/>:<Jig state={state}/>}
        </svg>
      </div>
      <div className={s.controls}>
        <div className={s.reading}>
          <span>Shoe take-up<b>{inches(takeUp)}</b></span>
          <span>Mark<b>{inches(mark)}</b></span>
          <span>Angle<b>{measuring?'—':angle+'°'}</b></span>
        </div>
        {review ? <div className={s.result} data-fit={fit}>{fit?<><Check/> Fit verified</>:`Jig reads ${inches(length)}`}</div> :
          <div className={s.row}>
            <button type="button" aria-label="Decrease" disabled={!value} onClick={()=>edit({kind:'set',value:value-step})}><Minus/></button>
            <input type="range" aria-label={measuring?'Mark in inches':'Bend angle'} min={0} max={max} value={value}
              step={step} aria-valuetext={reading} onChange={e=>edit({kind:'set',value:e.target.valueAsNumber})}/>
            <button type="button" aria-label="Increase" disabled={value===max} onClick={()=>edit({kind:'set',value:value+step})}><Plus/></button>
          </div>}
        <div className={s.tip} role="status" data-miss={checked&&!fit}>{tip}</div>
        <div className={s.row}>
          {measuring && stage>0 && <button type="button" aria-pressed={hint} onClick={()=>edit({kind:'hint'})}><CircleHelp size={17}/> Hint</button>}
          {!measuring && !review && <button type="button" onClick={()=>edit({kind:'remark'})}>Re-mark</button>}
          <button type="button" ref={action} className={s.primary} disabled={checked&&!square}
            onClick={proceed}>{solved?'Continue':fit?'Next order':review?'Fresh piece':measuring?'Lock mark':'Check fit'} <ArrowRight size={18}/></button>
        </div>
        {warning && <p role="alert">Couldn’t save. You can still play.</p>}
        <div className={s.note}>Simulated tools · Unpowered practice</div>
      </div>
    </div>
  </div>;
}
