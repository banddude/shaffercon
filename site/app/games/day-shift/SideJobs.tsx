'use client';

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { ArrowRight, Check, ChevronRight, CircleHelp, Clapperboard, Flag, Footprints, Moon, Play, Star, Sun, Telescope, Undo2, Utensils, X, Zap } from 'lucide-react';
import { jobLayout, names, neighbors, nextStar, points, restore, totals, type JobKind, type JobState } from './jobLogic';
import s from './jobs.module.css';

export type { JobKind } from './jobLogic';
type Props={
  kind:JobKind; seed:number; initial?:string;
  onWin:()=>void; onExit:()=>void; onChange:(data:string)=>void;
};
const artwork={marquee:Clapperboard,tacos:Utensils,skate:Footprints,stars:Telescope};
const victories={
  marquee:'Showtime! Both light sequences are back in sync.',
  tacos:'Order up! Two fresh tacos, exactly as requested.',
  skate:'Clean line! Three tricks by the river.',
  stars:'All nine stars connected. The sky map is complete.'
};
const neon=[Moon,Star,Zap,Sun];
const symbols=['Moon','Star','Bolt','Sun'];
const toppings=['Beans','Greens','Salsa','Cheese','Onion','Lime'];
const tricks=['Ollie','Kickflip','Shove-it'];
const tint=['blue','mint','gold','hot'];
const css=(props:Record<string,string>)=>props as CSSProperties;

export default function SideJobs(props:Props){
  return <Round key={props.kind+':'+props.seed} {...props}/>;
}

function Round({kind,seed,initial,onExit,onWin,onChange}:Props){
  const layout=useMemo(()=>jobLayout(seed),[seed]);
  const [game,setGame]=useState(()=>restore(kind,seed,initial));
  const {step,help,trail,misses,tick}=game;
  const [message,say]=useState('');
  const [warning,setWarning]=useState(false);
  const [replay,setReplay]=useState(0);
  const [flash,setFlash]=useState(-1);
  const timer=useRef(0);
  const dialog=useRef<HTMLDivElement>(null);
  const accept=useRef<HTMLButtonElement>(null);
  const sent=useRef(false);
  const heading=useId();
  const Icon=artwork[kind];
  const total=totals[kind],done=step===total;
  const round=step<3?1:2,index=round===1?step:step-3;
  const pattern=kind==='tacos'?layout.tacos:layout.marquee;
  const order=round===1?pattern.slice(0,3):pattern.slice(3);
  useEffect(()=>{dialog.current?.focus({preventScroll:true});},[]);
  useEffect(()=>{if(done)accept.current?.focus();},[done]);
  // The replay itself is ephemeral. Persist only the player's responses.
  useEffect(()=>{
    if(kind!=='marquee' || help || done)return;
    let i=0;
    setFlash(i);
    const id=window.setInterval(()=>{
      i++;
      if(i>=order.length){window.clearInterval(id);setFlash(-1);}
      else setFlash(i);
    },690);
    timer.current=id;
    return ()=>window.clearInterval(id);
  },[kind,help,done,order.length,replay]);

  function edit(patch:Partial<JobState>,feedback=''){
    if(done)return;
    const next={...game,...patch};
    setGame(next);
    say(feedback);
    try {onChange(JSON.stringify(next));setWarning(false);}
    catch {setWarning(true);}
  }

  function choose(item:number){
    if(done)return;
    window.clearInterval(timer.current);
    setFlash(-1);
    if(item!==pattern[step]){
      const prompt=kind==='tacos'?'Next up, '+toppings[pattern[step]]+'.':'Try '+symbols[pattern[step]]+' next.';
      edit({misses:misses+1},prompt);
      return;
    }
    edit({step:step+1,misses:0},step===2?(kind==='tacos'?'Served! One more order.':'Back in sync! Watch the finale.'):'');
  }

  function trace(i:number){
    if(done)return;
    if(!neighbors(layout,trail).includes(i)){
      say(i===layout.finish?'Finish at the flag after every other star.':'Follow a line to a new star.');
      return;
    }
    edit({step:step+1,trail:[...trail,i],help:false});
  }

  function keys(e:KeyboardEvent<HTMLDivElement>){
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();onExit();return;}
    if(!done && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && /^[1-9]$/.test(e.key)){
      const i=Number(e.key)-1;
      if(kind==='stars')trace(i);
      if((kind==='tacos' && i<6)||(kind==='marquee' && i<4))choose(i);
    }
    if(!done && kind==='skate' && e.code==='Space' && e.target===dialog.current){
      e.preventDefault();
      if(!e.repeat)dialog.current?.querySelector<HTMLButtonElement>('[data-trick]')?.click();
    }
    if(e.key!=='Tab')return;
    const available=e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');
    const a=available[0],b=available[available.length-1];
    if(e.shiftKey && (document.activeElement===a || document.activeElement===dialog.current)){
      e.preventDefault();b.focus();
    }else if(!e.shiftKey && document.activeElement===b){
      e.preventDefault();a.focus();
    }
  }

  let intro='',signal='',board,tools;
  if(kind==='marquee'){
    intro='Watch the sign, then tap the lights in order. Use Show to keep the pattern visible.';
    signal=flash>=0 && !help?'Light '+(flash+1)+' · '+symbols[order[flash]]:'Your turn. Tap light '+(index+1)+' of '+order.length+'.';
    board=<div className={s.theater}>
      <div className={s.sign}>
        <b>★ LA CINEMA ★</b>
        <div className={s.sequence} aria-label={'Act '+round}>
          {order.map((n,i)=>{
            const Shape=neon[n],reveal=help || i<=flash || i<index || done;
            return <span key={i} data-tone={tint[n]} data-on={i===flash && !help} data-ok={i<index}
              role="img" aria-label={reveal?symbols[n]:'Hidden light '+(i+1)}>
              {reveal?<Shape aria-hidden/>:i+1}
            </span>;
          })}
        </div>
      </div>
      <div className={s.pads}>
        {neon.map((Shape,i)=><button key={i} type="button" disabled={done} data-tone={tint[i]}
          className={s.pad} onClick={()=>choose(i)} data-on={!help && flash>=0 && order[flash]===i}
          aria-label={(i+1)+' '+symbols[i]}>
          <Shape/><span>{i+1}</span>
        </button>)}
      </div>
    </div>;
    tools=<>
      <button type="button" onClick={()=>{if(help)edit({help:false});say('');setReplay(n=>n+1);}}><Play/> Replay</button>
      <button type="button" aria-pressed={help} onClick={()=>edit({help:!help})}><CircleHelp/> {help?'Hide':'Show'}</button>
    </>;
  }
  if(kind==='tacos'){
    intro='Build each taco from left to right on the ticket.';
    signal='Next up, '+toppings[pattern[step]]+'.';
    board=<>
      <div className={s.truck}>
        <Taco key={round} added={order.slice(0,index)}/>
        <div className={s.ticket}>
          {order.map((item,i)=><span key={item} data-ok={i<index} data-next={i===index}>
            {i<index?<Check/>:<Ingredient item={item}/>}
            {toppings[item]}
          </span>)}
        </div>
      </div>
      <div className={s.ingredients}>
        {toppings.map((label,i)=><button key={i} type="button" disabled={done} onClick={()=>choose(i)}
          aria-label={(i+1)+' '+label}><Ingredient item={i}/><span>{i+1} {label}</span></button>)}
      </div>
    </>;
  }
  if(kind==='stars'){
    const available=neighbors(layout,trail);
    const hint=help?nextStar(layout,trail):undefined;
    const last=trail[trail.length-1];
    intro='Follow the lines. Visit each star once and finish at the flag.';
    signal=hint!==undefined?'Go to star '+(hint+1)+'.':help||!available.length?'Dead end. Undo the last line.':'From star '+(last+1)+' try '+available.map(i=>i+1).join(', ')+'.';
    board=<div className={s.sky}>
      <svg viewBox="0 0 250 212" aria-hidden="true">
        {Array.from({length:85},(_,i)=><circle key={i} cx={(i*71)%249} cy={(i*i*13)%211} r={i%3===0?1:.45} fill="var(--arc-white)" opacity=".53"/>)}
        {layout.edges.map(([a,b])=><line key={a+'-'+b} x1={points[a][0]} y1={points[a][1]}
          x2={points[b][0]} y2={points[b][1]} stroke="var(--arc-blue)" strokeDasharray="3 3" opacity=".72"/>)}
        <polyline points={trail.map(i=>points[i].join(',')).join(' ')} fill="none" stroke="var(--arc-mint)" strokeWidth="2.5"/>
      </svg>
      {points.map(([x,y],i)=><button key={i} type="button" className={s.star}
        style={{left:x/250*100+'%',top:y/212*100+'%'}} onClick={()=>trace(i)}
        aria-label={'Star '+(i+1)+(last===i?', current':trail.includes(i)?', visited':i===layout.finish?', finish':'')}
        data-lit={trail.includes(i)} data-active={last===i} data-hint={hint===i} data-end={i===layout.finish}
        disabled={done}>
        {i===layout.finish?<Flag/>:<Star/>}<span>{i+1}</span>
      </button>)}
    </div>;
    tools=<>
      <button type="button" disabled={!step} onClick={()=>edit({step:step-1,trail:trail.slice(0,-1),help:false})}><Undo2/> Undo</button>
      <button type="button" aria-pressed={help} onClick={()=>edit({help:!help})}><CircleHelp/> {help?'Hide':'Hint'}</button>
    </>;
  }
  if(kind==='skate'){
    intro=help?'Advance the marker into the striped zone. Then land your trick.':'Tap Land or press Space in the striped zone. Step mode removes the timer.';
    const target=layout.skate[Math.min(step,2)];
    const band=15-step*2+Math.min(12,misses*3);
    signal=help?'Marker '+tick+' · Target '+(target-band)+'–'+(target+band):step?tricks[step-1]+' landed!':'Three tricks. Unlimited tries.';
    board=<Skate step={step} target={target} band={band} tick={tick} help={help} onHit={value=>{
      if(Math.abs(value-target)<=band)edit({step:step+1,tick:0,misses:0});
      else edit({misses:misses+1},value<target?'Left of the zone. Try again.':'Right of the zone. Try again.');
    }} onStep={()=>edit({tick:(tick+10)%110})}/>;
    tools=<button type="button" aria-pressed={help} onClick={()=>edit({help:!help,tick:0})}>
      {help?'Timed mode':'Step mode'}
    </button>;
  }

  return <div className={s.jobs} role="dialog" aria-modal="true" aria-labelledby={heading} ref={dialog}
    tabIndex={-1} onKeyDown={keys} onKeyUp={e=>e.stopPropagation()} onPointerDown={e=>e.stopPropagation()}>
    <div className={s.panel} data-kind={kind}>
      <div className={s.row}>
        <div className={s.tag}><Icon/> {kind==='marquee'?'Act '+round+' / 2':kind==='tacos'?'Order '+round+' / 2':kind==='skate'?step+' / 3 tricks':trail.length+' / 9 stars'}</div>
        <button type="button" className={s.close} aria-label="Exit job" onClick={onExit}><X/></button>
      </div>
      <h2 className="sc-display" id={heading}>{names[kind]}</h2>
      <div className={s.track} aria-hidden>{Array.from({length:total},(_,i)=><i key={i} data-lit={i<step}/>)}</div>
      {!done && <p className={s.intro}>{intro}</p>}
      {board}
      <div aria-live="polite" aria-atomic="true">
        {done?<p className={s.win}><Check/> {victories[kind]}</p>:
          <p className={s.note} data-msg={!!message}>{message || signal}</p>}
      </div>
      {warning && <p role="alert" className={s.note}>Progress couldn’t be saved. Keep this tab open.</p>}
      {done?<button type="button" className={s.action} ref={accept} onClick={()=>{
        if(!sent.current){sent.current=true;onWin();}
      }}>Continue <ArrowRight/></button>:tools && <div className={s.tools}>{tools}</div>}
    </div>
  </div>;
}

function Ingredient({item}:{item:number}){
  return <svg viewBox="0 0 40 36" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <Food item={item}/>
  </svg>;
}
function Food({item}:{item:number}){
  const a='var(--arc-hot)',b='var(--arc-gold)',c='var(--arc-mint)',d='var(--arc-white)',e='var(--arc-ink)';
  switch(item){
    case 0:return <g stroke={a} fill={e}>
      <path d="M9 8C-2 19 10 30 15 20Q13 16 19 14C25 5 15 3 9 8Z"/>
      <path d="M23 20C11 20 17 35 29 30C40 26 36 10 28 14Q27 20 23 20Z"/>
    </g>;
    case 1:return <g stroke={c}>
      <path d="M8 23Q-2 15 9 12Q12 1 23 10Q34 6 33 18Q42 24 30 27L22 32L10 29Z" fill={c}/>
      <path d="M18 31L21 15M19 24L12 19M21 21L27 17" stroke={e}/>
    </g>;
    case 2:return <g stroke={a}>
      <path d="M4 18Q19 8 36 18L34 24Q28 34 10 29Z" fill={a}/>
      <path d="M6 20Q21 25 34 20" stroke={e}/>
      <path d="M9 13L7 10M16 10V6M27 12L30 7" stroke={b}/>
    </g>;
    case 3:return <g stroke={b}>
      <path d="M5 16L26 6L35 15V29H5Z" fill={b}/>
      <path d="M6 16H33M12 24H13M26 21H27M23 11H24" stroke={e}/>
    </g>;
    case 4:return <g stroke={d}>
      <ellipse cx="18" cy="20" rx="13" ry="10" transform="rotate(-22 18 20)"/>
      <ellipse cx="22" cy="17" rx="13" ry="10" transform="rotate(29 22 17)"/>
    </g>;
    default:return <g stroke={c}>
      <path d="M3 12A17 17 0 0 0 37 12Z" fill={c}/>
      <path d="M19 14V26M19 14L11 21M19 14L28 21" stroke={e}/>
    </g>;
  }
}

function Taco({added}:{added:number[]}){
  return <svg viewBox="0 0 300 98" className={s.taco} aria-label="Taco in progress" role="img">
    <ellipse cx="150" cy="88" rx="106" ry="8" fill="var(--arc-ink)"/>
    <path d="M74 74C85 -10 218 -5 231 74Z" fill="var(--arc-gold)"/>
    <path d="M80 72C95 12 202 7 224 74Z" fill="var(--arc-ink)"/>
    {added.map((item,i)=><g key={item} transform={'translate('+[107,151,77,182][i]+' '+[18,16,36,33][i]+')'}>
      <g className={s.drop} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><Food item={item}/></g>
    </g>)}
    <path d="M74 78Q143 23 221 77L228 89H71Z" fill="var(--arc-gold)"/>
    <path d="M95 77H98M119 67H122M155 70H158M190 77H194M134 81H138" stroke="var(--arc-ink)" opacity=".52" strokeLinecap="round" strokeWidth="3"/>
    <path d="M49 44L39 37M55 31L53 22M248 47L260 40M244 32L247 20" stroke="var(--arc-white)" strokeLinecap="round" strokeWidth="4"/>
  </svg>;
}

function Skate({step,target,band,help,tick,onHit,onStep}:{
  step:number;target:number;band:number;help:boolean;tick:number;
  onHit:(v:number)=>void;onStep:()=>void;
}){
  const stage=useRef<HTMLDivElement>(null);
  const cursor=useRef(0);
  const done=step===3;
  useEffect(()=>{
    const surface=stage.current;
    if(!surface)return;
    let time=0,previous=0,id=0;
    function paint(value:number){
      cursor.current=value;
      surface?.style.setProperty('--pos',value+'%');
    }
    paint(done?target:help?tick:0);
    if(help || done)return;
    function frame(now:number){
      if(previous)time+=Math.min(now-previous,60);
      previous=now;
      const phase=(time/(1650-step*180))%2;
      paint((1-Math.abs(phase-1))*100);
      id=requestAnimationFrame(frame);
    }
    id=requestAnimationFrame(frame);
    return ()=>cancelAnimationFrame(id);
  },[step,target,done,help,tick]);
  return <>
    <div ref={stage} className={s.beach} style={css({'--target':target+'%','--band':band+'%'})}>
      <svg viewBox="0 0 340 137" className={s.coast} aria-hidden="true">
        <circle cx="246" cy="60" r="43" fill="var(--arc-gold)"/>
        <path fill="var(--arc-hot)" opacity=".69" d="M0 61L28 48L83 55L121 35L166 68L197 61L245 72L291 47L341 41V89H0Z"/>
        <path d="M0 74H340V117H0Z" fill="var(--arc-blue)"/>
        <path d="M7 91H68M212 78H270M225 84H279M258 95H305M130 89H156M104 102H178" stroke="var(--arc-white)" strokeWidth="2" opacity=".78"/>
        {[0,1].map(i=><g key={i} transform={i?'translate(340,27) scale(-.75,.75)':''} fill="var(--arc-ink)">
          <path d="M21 115Q21 72 50 34Q31 69 30 115ZM50 33Q26 6 13 32Q31 22 50 33Q26 27 19 56Q33 39 50 33Q39 47 49 61Q53 43 50 33Q74 35 80 52Q82 29 50 33Q76 24 85 31Q70 10 50 33Q61 4 40 7Z"/>
        </g>)}
        <path d="M0 111H340V137H0Z" fill="var(--arc-ink)"/>
        <path d="M0 111H340M0 127H340" stroke="var(--arc-white)" strokeWidth="2" opacity=".5"/>
      </svg>
      <div className={s.rider}>
        <svg viewBox="0 0 64 78" aria-hidden="true" key={step} data-land={step} stroke="var(--arc-ink)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M21 38L39 41L49 51L45 65H36L39 53L32 51L18 64H10L18 47Z" fill="var(--arc-edge)"/>
          <path d="M32 27L17 34L6 28M35 24L49 35L58 28" strokeWidth="6" fill="none"/>
          <path d="M18 41L29 20L41 22L37 45Z" fill="var(--arc-hot)"/>
          <circle cx="37" cy="16" r="9" fill="var(--arc-gold)"/>
          <path d="M25 15Q28 -3 44 8L45 11L53 12Z" fill="var(--arc-mint)"/>
          <g className={s.deck}>
            <path d="M4 64L10 68H52L60 63" fill="none" stroke="var(--arc-gold)" strokeWidth="4"/>
            <circle cx="14" cy="73" r="3" fill="var(--arc-white)"/><circle cx="49" cy="73" r="3" fill="var(--arc-white)"/>
          </g>
        </svg>
      </div>
      <div className={s.rail}><i/><b/></div>
    </div>
    {!done && <div className={s.trick}>
      {help && <button type="button" onClick={onStep}>Step <ChevronRight/></button>}
      <button type="button" className={s.action} data-trick onClick={()=>onHit(help?tick:cursor.current)}>Land {tricks[step]}</button>
    </div>}
  </>;
}
