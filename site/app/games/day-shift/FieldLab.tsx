'use client';

import {useEffect, useId, useRef, useState, type KeyboardEvent} from 'react';
import {ArrowRight, Check, CircleHelp, ExternalLink, Gauge, X} from 'lucide-react';
import type {Sound} from '../night-shift/game';
import {
  current, energy, fieldLayout, fieldSolved, hours, moveField, passed, resistances, restoreField,
  schedule, times, type FieldMove, type Layout,
} from './fieldLogic';
import s from './fieldLab.module.css';

type Props = {
  seed:number; initial?:string; onChange:(text:string, solved:boolean)=>void;
  onWin:()=>void; onExit:()=>void; onFeedback?:(event:Sound)=>void;
};
const stations = [
  {name:'Ohm’s law', source:'Oregon State', url:'https://lipa.physics.oregonstate.edu/sec_ohm.html',
    options:resistances.map(n => n+' Ω')},
  {name:'EV energy', source:'U.S. EIA', url:'https://www.eia.gov/energyexplained/electricity/measuring-electricity.php',
    options:hours.map(n => n+' h')},
  {name:'Peak demand', source:'U.S. DOE · PDF', url:'https://www.energy.gov/sites/prod/files/2020/11/f80/federal-workplace-charging-program-guide.pdf#page=14',
    options:times.slice(0,4)},
];
const ink='var(--arc-ink)', edge='var(--arc-edge)', paper='var(--arc-white)', mint='var(--arc-mint)',
  blue='var(--arc-blue)', gold='var(--arc-gold)', hot='var(--arc-hot)';

type Display = {layout:Layout; selected:number};

function Circuit({layout:{volts, amps}, selected}:Display) {
  const ohms=resistances[selected], reading=ohms ? current(volts, ohms) : 0;
  const loop='M39 64V39Q39 30 48 30H95l5 -9 9 18 9 -18 9 18 9 -18 5 9H173Q182 30 182 39V111Q182 120 173 120H48Q39 120 39 111V77';
  const angle=(amps:number)=>'rotate('+(amps*140-70)+' 270 90)';
  return <svg viewBox="0 0 360 150" aria-hidden="true">
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={loop} stroke={blue} strokeWidth="3"/>
      {ohms && <path d={loop} stroke={paper} strokeWidth="4" strokeDasharray="1 19" className={s.flow}
        style={{animationDuration:(.15/reading)+'s'}}/>}
      <path d="M20 64h38M29 77h20" stroke={paper} strokeWidth="5"/>
      <path d="M19 46v10m-5-5h10M14 89h10" stroke={gold} strokeWidth="2.5"/>
    </g>
    <text x="108" y="78" fontSize="22" fill={gold}>{volts} V DC</text>
    <text x="108" y="101" fontSize="18">{ohms ?? '?'} Ω</text>
    <circle cx="182" cy="73" r="16" fill={ink} stroke={blue} strokeWidth="3"/>
    <text x="182" y="80" fontSize="20">A</text>
    <path d="M210 68A64 64 0 0 1 330 68" stroke={blue} strokeWidth="4" fill="none"/>
    {Array.from({length:21},(_,i)=><path key={i} transform={angle(i/20)} d={i%5?'M270 31v5':'M270 31v10'} stroke={paper} strokeWidth="2"/>)}
    <path transform={angle(amps)} d="M264 12h12l-6 11z" fill={gold}/>
    <text x="213" y="87">0</text><text x="327" y="87">1</text>
    {ohms && <path transform={angle(reading)} d="M265 92 270 37 275 92Z" fill={mint}/>}
    <circle cx="270" cy="90" r="6" fill={paper}/>
    <text x="270" y="126" fill={mint} fontSize="26">{ohms ? reading : '—'} A</text>
  </svg>;
}

function Charging({layout:{kw, kwh}, selected}:Display) {
  const duration=hours[selected] || 0;
  return <svg viewBox="0 0 360 150" aria-hidden="true">
    <path d="M11 116H201" stroke={edge} strokeWidth="4"/>
    <rect x="16" y="22" width="41" height="91" rx="7" fill={paper}/>
    <rect x="21" y="28" width="31" height="41" rx="3" fill={ink}/>
    <path d="M40 33 26 51H36L32 64 47 45H37Z" fill={gold}/>
    <path d="M51 77V92Q51 108 70 97" fill="none" stroke={blue} strokeWidth="5"/>
    <g stroke={ink} strokeWidth="2.5" strokeLinejoin="round">
      <path d="M65 97V80L85 73 104 48Q109 43 119 43H145Q153 43 161 53L177 73 194 79Q201 83 201 99L191 104H76Z" fill={mint}/>
      <path d="M96 72 111 52H129V72ZM136 72V52H150L168 72Z" fill={edge}/>
      <path d="M65 82h12v8H65Z" fill={hot}/>
      <path d="M185 81h13l3 9H185Z" fill={gold}/>
      {[94,171].map(x=><g key={x}><circle cx={x} cy="102" r="14" fill={edge}/><circle cx={x} cy="102" r="7" fill={paper}/></g>)}
    </g>
    <text x="109" y="137" fill={gold} fontSize="17">{kw} kW · constant</text>
    <text x="278" y="33" fontSize="16">Grid energy</text>
    <text x="278" y="64" fontSize="24" fill={mint}>{duration ? energy(kw,duration) : '—'} kWh</text>
    {hours.map((h,i)=><rect key={h} x={221+i*29} y="79" width="26" height="27" rx="4" fill={duration>=h ? mint : edge}/>)}
    <path d={`M${219+58*kwh/kw} 74v37`} stroke={gold} strokeWidth="3"/>
    <text x="278" y="133">½ h per block</text>
  </svg>;
}

function Demand({layout, selected}:Display) {
  const {base, peak, charge}=layout, totals=schedule(layout, selected);
  const y=(value:number)=>124-118*value/(peak+charge);
  return <svg viewBox="0 0 360 150" role="img" aria-label={'Average kW per 15 minutes, PM. '+base.map((n,i)=>
    times[i]+' base '+n+(totals[i]>n?' plus '+charge+' gives '+totals[i]:'')).join('. ')}>
    <path d={`M6 ${y(peak)}h310`} stroke={gold} strokeWidth="2.5" strokeDasharray="6 4"/>
    {base.map((load,i)=>{
      const x=38+i*62, top=totals[i];
      return <g key={i}>
        <rect x={x-23} y={y(load)} width="46" height={124-y(load)} rx="3" fill={blue}/>
        <text x={x} y="118" fill={ink} fontSize="16">{load}</text>
        {top>load && <>
          <rect x={x-23} y={y(top)} width="46" height={y(load)-y(top)} rx="2" fill={top>peak?hot:mint}/>
          <text x={x} y={(y(load)+y(top))/2+5} fill={ink} fontSize="14">{top}</text>
        </>}
        <text x={x} y="143" fill={top>load?mint:paper}>{times[i]}</text>
      </g>;
    })}
    <text x="335" y={y(peak)+5} fill={gold}>{peak}</text>
  </svg>;
}

function lesson(layout:Layout, stage:number, selected:number) {
  const {volts, amps, kw, kwh, charge, peak}=layout;
  const ready=selected!==-1;
  if (stage===0) {
    const ohms=resistances[selected], reading=current(volts,ohms);
    return {
      ask:`At ${volts} V DC, which resistance gives ${amps} A?`,
      math:ready ? `${volts} V ÷ ${ohms} Ω = ${reading} A` : 'Volts ÷ ohms = amps',
      tip:'Ohms (Ω) measure resistance. Try a value and watch the current in amps (A).',
      hint:`Divide ${volts} volts by the target current of ${amps} amps to find the resistance in ohms.`,
      miss:reading>amps?'Current is too high. Try more resistance.':'Current is too low. Try less resistance.',
      why:'At the same voltage, doubling the resistance cuts the current in half.',
    };
  }
  if (stage===1) {
    const duration=hours[selected], reading=energy(kw,duration);
    return {
      ask:`How long must an EV draw ${kw} kW to use ${kwh} kWh from the grid?`,
      math:ready ? `${kw} kW × ${duration} h = ${reading} kWh` : 'Power × time = energy',
      tip:'Kilowatts (kW) measure power. Kilowatt-hours (kWh) measure energy used over time.',
      hint:`One half hour uses ${energy(kw,0.5)} kWh. Count how many half hours make ${kwh} kWh.`,
      miss:reading>kwh?'Too much energy. Shorten the session.':'Too little energy. Try a longer session.',
      why:`Twice the time at the same power would use twice the energy, ${2*kwh} kWh.`,
    };
  }
  const totals=schedule(layout,selected), high=Math.max(...totals);
  return {
    ask:`When can an EV draw ${charge} kW for 30 minutes without raising the ${peak} kW peak?`,
    math:ready ? `Peak ${high} kW · ${high>peak?'+'+(high-peak)+' kW':'unchanged'}` : '15-minute averages · kW · PM',
    tip:'Pick a start time. The EV adds power to two bars. Keep both at or below the dashed line.',
    hint:`Each bar must start at ${peak} − ${charge} = ${peak-charge} kW or less. Find two in a row.`,
    miss:`At ${times[totals.indexOf(high)]} PM the total hits ${high} kW. Try two quieter intervals.`,
    why:`The EV still uses ${charge} kW × 0.5 h = ${charge/2} kWh. Shifting the time avoids a new peak.`,
  };
}

export default function FieldLab(props:Props) {
  return <Lab key={props.seed} {...props}/>;
}
function Lab({seed,initial,onChange,onWin,onExit,onFeedback}:Props) {
  const [state,setState]=useState(()=>restoreField(seed,initial));
  const [warning,setWarning]=useState(false);
  const latest=useRef(state), sent=useRef(false), host=useRef<HTMLDivElement>(null);
  const action=useRef<HTMLButtonElement>(null), heading=useId(), prompt=useId();
  const stage=state.answers.length, {selected,checked,hint}=state;
  const station=stations[stage], Graphic=[Circuit,Charging,Demand][stage];
  const layout=fieldLayout(seed), content=lesson(layout,stage,selected);
  const correct=passed(state), solved=fieldSolved(state);

  useEffect(()=>{
    if (correct) action.current?.focus();
    else {
      host.current?.focus({preventScroll:true});
      if (host.current) host.current.scrollTop=0;
    }
  },[stage,correct]);

  function edit(move:FieldMove) {
    const next=moveField(latest.current,move);
    if (next===latest.current) return;
    latest.current=next;
    setState(next);
    try { onChange(JSON.stringify(next),fieldSolved(next)); setWarning(false); }
    catch { setWarning(true); }
    onFeedback?.(passed(next)?'perfect':move.kind==='check'?'miss':move.kind==='choose'?'chip':'light');
  }
  function proceed() {
    if (solved) {
      if (!sent.current) { sent.current=true; onWin(); }
    } else edit({kind:correct?'next':'check'});
  }
  function keys(e:KeyboardEvent<HTMLDivElement>) {
    e.stopPropagation();
    if (e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.key==='Escape') {e.preventDefault();onExit();return;}
    if (e.key==='Tab') {
      const items=e.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled),a[href]');
      const first=items[0], last=items[items.length-1];
      if (e.shiftKey && (e.target===first || e.target===host.current)) {e.preventDefault();last.focus();}
      else if (!e.shiftKey && e.target===last) {e.preventDefault();first.focus();}
      return;
    }
    if (/^[1-4]$/.test(e.key) || e.key.toLowerCase()==='h') {
      e.preventDefault();
      if (e.repeat || correct) return;
      host.current?.focus({preventScroll:true});
      if (e.key.toLowerCase()==='h') edit({kind:'hint'});
      else edit({kind:'choose',index:Number(e.key)-1});
    } else if (e.key==='Enter' && (e.target===host.current || e.target===action.current ||
      (e.target as HTMLElement).dataset.fieldChoice===String(selected))) {
      e.preventDefault();
      if (!e.repeat) proceed();
    }
  }
  return <div role="dialog" aria-modal="true" aria-labelledby={heading} aria-describedby={prompt}
    className={s.lab} data-field-stage={stage} tabIndex={-1} ref={host}
    onKeyDown={keys} onKeyUp={e=>e.stopPropagation()} onPointerDown={e=>e.stopPropagation()}>
    <div className={s.panel}>
      <div className={s.row}>
        <span className={s.tag}><Gauge size={19}/> Field Lab · {stage+1} / 3</span>
        <button type="button" onClick={onExit} aria-label="Exit field lab"><X size={20}/></button>
      </div>
      <div className={s.progress} aria-hidden="true">{stations.map((v,i)=>
        <span key={v.name} data-status={i<stage || i===stage && correct?'pass':i===stage?'here':'later'}/>)}</div>
      <h2 id={heading} className="sc-display">{station.name}</h2>
      <p id={prompt}>{content.ask}</p>
      <div className={s.instrument}>
        <Graphic layout={layout} selected={selected}/>
        <div className={s.formula} aria-live="polite">{content.math}</div>
      </div>
      <div className={s.options} role="group" aria-labelledby={prompt}>
        {station.options.map((option,i)=><button type="button" key={option} data-field-choice={i}
          disabled={correct} aria-pressed={selected===i} aria-keyshortcuts={String(i+1)}
          onClick={()=>edit({kind:'choose',index:i})}>{option}</button>)}
      </div>
      <div role="status" className={s.explain} data-result={correct?'pass':hint?'hint':checked?'miss':'idle'}>
        {correct?<><Check size={20}/> {content.why}</>:hint?content.hint:checked?content.miss:content.tip}
      </div>
      <div className={s.row}>
        {!correct && <button type="button" aria-keyshortcuts="H" aria-pressed={hint} onClick={()=>edit({kind:'hint'})}>
          <CircleHelp size={17}/> {hint?'Hide hint':'Hint'}</button>}
        <button type="button" ref={action} className={s.primary} data-field-action="" disabled={selected===-1}
          onClick={proceed}>{solved?'Finish lab':correct?'Next':'Check'} <ArrowRight size={18}/></button>
      </div>
      {warning && <p role="alert">Couldn’t save. You can still play this session.</p>}
      <div className={s.footer}>
        <span>Simulation<span className={s.shortcuts}> · 1–4 to try · Enter to check</span></span>
        <a href={station.url} target="_blank" rel="noopener noreferrer">{station.source} <ExternalLink size={13}/></a>
      </div>
    </div>
  </div>;
}
