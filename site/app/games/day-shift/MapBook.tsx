'use client';

import { memo, useEffect, useId, useRef } from 'react';
import { ArrowUp, Check, ChevronRight, Crosshair, MapPinned, Truck, X, Zap } from 'lucide-react';
import { roads, places, lakes, parks, river } from './cityMap';
import s from './mapBook.module.css';

type Position = { x: number; z: number };
type Props = Position & {
  angle: number;
  van: Position;
  active: string;
  completed: string[];
  visited: string[];
  notes: Record<string,string>;
  extras?: (Position & { name: string })[];
  mini: boolean;
  onSelect: (id: string) => void;
  onExit: () => void;
};

const paths = roads.map(r => ({ ...r, line: r.points.map(p => p.join(',')).join(' ') }));
const channel = river.map(p => p.join(',')).join(' ');
const fill = (name: string) => 'var(--arc-' + name + ')';
const [ink, blue, mint, gold, paper, hot] = ['ink','blue','mint','gold','white','hot'].map(fill);
const left = (x: number) => ((x + 126) / 252 * 100) + '%';
const top = (z: number) => ((z + 105) / 210 * 100) + '%';

// Reuse geometry between frames. The HUD only needs to move the player,
// vehicle and bearing line when the camera moves.
const Streets = memo(function Streets({ mini }: { mini: boolean }) {
  const id = useId().replace(/:/g,'') + 'blocks';
  return <>
    <defs>
      <pattern id={id} patternUnits="userSpaceOnUse" width="12" height="12">
        <rect x=".6" y=".6" width="10.8" height="10.8" rx="1.6" fill={paper} fillOpacity=".055" />
        {!mini && <path d="M2 6h8M6 2v4" stroke={ink} strokeWidth=".7" opacity=".35" />}
      </pattern>
    </defs>
    <rect x="-126" y="-105" width="252" height="210" fill={ink}/>
    <rect x="-120" y="-100" width="240" height="200" fill={'url(#'+id+')'} />
    {parks.map((p,i) => <ellipse key={i} cx={p.x} cy={p.z} rx={p.rx} ry={p.rz}
      fill={mint} fillOpacity=".25" stroke={mint} strokeOpacity=".5" strokeWidth=".55"/>)}
    {lakes.map((p,i) => <ellipse key={i} cx={p.x} cy={p.z} rx={p.rx} ry={p.rz}
      fill={blue} fillOpacity=".7" stroke={blue} strokeWidth=".75"/>)}
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <polyline points={channel} stroke={blue} strokeWidth="7" opacity=".64"/>
      {!mini && <polyline points={channel} stroke={paper} strokeWidth=".6" opacity=".6" strokeDasharray="4 9"/>}
      {paths.map((r,i) => <polyline key={i} points={r.line} stroke={ink} strokeWidth={r.width+1.35}/>)}
      <g opacity=".33" stroke={paper}>
        {paths.map((r,i) => <polyline key={i} points={r.line} strokeWidth={r.width} />)}
      </g>
      {!mini && <g stroke={paper} opacity=".38" strokeDasharray="2.5 2.5" strokeWidth=".45">
        {paths.map((r,i) => <polyline key={i} points={r.line} />)}
      </g>}
    </g>
    {!mini && <g fill={paper} stroke={ink} strokeWidth="1.6" style={{paintOrder:'stroke'}}
      opacity=".9" fontSize="5.7" fontWeight="850" letterSpacing=".45" textAnchor="middle">
      <text x="-41" y="-88">GRIFFITH PARK</text>
      <text x="-91" y="-28">HOLLYWOOD</text>
      <text x="12" y="-40">SILVER LAKE</text>
      <text x="23" y="49">ECHO PARK</text>
      <text x="71" y="95">DOWNTOWN</text>
    </g>}
  </>;
});

function Atlas({ x, z, angle, van, mini, active, completed, visited, extras }: Props) {
  const target = places.find(p => p.id === active);
  const driving = Math.hypot(x-van.x, z-van.z) < 2.5;
  return (
    <svg className={s.drawing} viewBox="-126 -105 252 210" width="100%" height="100%" aria-hidden="true" focusable="false">
      <Streets mini={mini}/>
      {target && <g fill="none" strokeLinecap="round">
        <path d={`M${x} ${z}L${target.x} ${target.z}`} stroke={ink} strokeWidth={mini ? 5 : 2.8}/>
        <path d={`M${x} ${z}L${target.x} ${target.z}`} stroke={gold} strokeWidth={mini ? 3 : 1.6} strokeDasharray="3 4"/>
      </g>}
      {places.map((p,i) => {
        const selected = active===p.id, done = completed.includes(p.id), seen = visited.includes(p.id);
        const color = selected ? gold : done ? mint : seen ? blue : paper;
        return <g key={p.id} transform={`translate(${p.x} ${p.z})`}>
          {selected && <circle fill="none" r={mini ? 10 : 9.5} stroke={gold} strokeWidth={mini ? 1.8 : 1}/>}
          <circle r={mini ? (selected ? 6 : 4.4) : 6.9} fill={color} stroke={ink} strokeWidth={mini ? 1.8 : 1.15}/>
          {!mini && <text fill={ink} textAnchor="middle" y="2.45" fontSize="6.8" fontWeight="900">{i+1}</text>}
          {!mini && done && <g transform="translate(5 -5)">
            <circle r="3.2" fill={mint} stroke={ink} strokeWidth=".65"/>
            <path d="m-1.5 0 1 1.1 2-2.2" stroke={ink} strokeWidth=".9" fill="none" strokeLinecap="round"/>
          </g>}
        </g>;
      })}
      {extras?.map((p,i) => <g transform={`translate(${p.x} ${p.z})`} key={i}>
        <path d="M0-6 6 0 0 6-6 0Z" fill={hot} stroke={ink} strokeWidth="1.5"/>
        {!mini && <text textAnchor="middle" y="1.9" fontSize="5.5" fontWeight="900" fill={ink}>{String.fromCharCode(65+i)}</text>}
      </g>)}
      {!driving && <g transform={`translate(${van.x} ${van.z}) scale(${mini?1.4:1})`}>
        <rect x="-7" y="-6" width="14" height="12" rx="3" fill={blue} stroke={ink} strokeWidth="1.2"/>
        <path d="M-5-3h6v5h-6ZM2-2H4L5 0v2H2Z" fill={ink}/>
        <g fill={ink}><circle cx="-3" cy="2.7" r="1.2"/><circle cx="3" cy="2.7" r="1.2"/></g>
      </g>}
      <g transform={`translate(${x} ${z}) rotate(${180-angle*180/Math.PI}) scale(${mini?1.42:1})`}>
        <path d="M0-9 6.2 6 0 3.6-6.2 6Z" fill={hot} stroke={ink} strokeWidth="3.1" strokeLinejoin="round"/>
        <path d="M0-9 6.2 6 0 3.6-6.2 6Z" fill={hot} stroke={paper} strokeWidth="1.1" strokeLinejoin="round"/>
      </g>
    </svg>
  );
}

export default function MapBook(props: Props) {
  const { active, completed, visited, notes, extras, mini, onExit, onSelect } = props;
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const heading = useId();
  useEffect(() => {
    if (mini) return;
    const before = document.activeElement;
    close.current?.focus({preventScroll:true});
    return () => { if (before instanceof HTMLElement && before.isConnected) before.focus({preventScroll:true}); };
  }, [mini]);
  if (mini) return <Atlas {...props} />;

  const doneCount = places.filter(p=>completed.includes(p.id)).length;
  const target = places.find(p=>p.id===active);
  return (
    <div className={s.book} role="dialog" aria-modal="true" aria-labelledby={heading} ref={panel}
      onKeyDown={event=>{
        if(event.key !== 'Tab') return;
        const buttons = panel.current?.querySelectorAll<HTMLButtonElement>('button');
        if(!buttons?.length) return;
        const first=buttons[0], last=buttons[buttons.length-1];
        if(event.shiftKey && document.activeElement===first){event.preventDefault();last.focus();}
        if(!event.shiftKey && document.activeElement===last){event.preventDefault();first.focus();}
      }}>
      <div className={s.bar}>
        <h2 id={heading}><MapPinned aria-hidden="true"/> LA dispatch</h2>
        <span>{doneCount} / {places.length} <span>done</span></span>
        <button className={s.close} ref={close} type="button" aria-label="Close map" onClick={onExit}><X aria-hidden="true"/></button>
      </div>
      <div className={s.body}>
        <div className={s.city}>
          <div className={s.map}>
            <Atlas {...props}/>
            <div className={s.north}><ArrowUp size={15} aria-hidden="true"/>N</div>
            {places.map((p,i)=><button type="button" key={p.id} className={s.pin}
              style={{left:left(p.x),top:top(p.z)}} onClick={()=>onSelect(p.id)}
              aria-label={`Track ${i+1}. ${p.name}, ${p.district}`} aria-pressed={active===p.id}
              title={p.name} />)}
          </div>
          <div className={s.key}>
            <span><ArrowUp size={16}/>You</span><span><Truck size={16}/>Van</span>
            <span><Crosshair size={16}/>Tracked</span><span><Check size={16}/>Done</span>
          </div>
        </div>
        <div className={s.list} role="region" aria-label="Destinations">
          <p className={s.target}><Crosshair size={18} aria-hidden="true"/>{target ? 'Tracking ' + target.name : 'Pick a stop to track'}</p>
          {extras?.map((stop,i)=><p key={i} className={s.extra}><b>{String.fromCharCode(65+i)}</b>{stop.name}</p>)}
          {places.map((p,i)=>{
            const current=p.id===active, complete=completed.includes(p.id), seen=visited.includes(p.id);
            return <button key={p.id} type="button" onClick={()=>onSelect(p.id)} className={s.job}
              data-state={complete?'done':seen?'seen':'new'} aria-pressed={current}>
              <b>{i+1}</b>
              <span>
                <small>{p.district}{complete?' · Done':seen?' · Visited':''}</small>
                <strong>{p.name}</strong>
                {notes[p.id] && !complete && <span>{notes[p.id]}</span>}
              </span>
              {current?<Zap fill="currentColor" aria-label="Tracked"/>:complete?<Check aria-hidden="true"/>:<ChevronRight aria-hidden="true"/>}
            </button>;
          })}
        </div>
      </div>
    </div>
  );
}
