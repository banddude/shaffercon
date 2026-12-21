'use client';

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowRight, Check, ChevronRight, CircleHelp, Clapperboard, Flag, Footprints, Moon, Play, Star, Sun, Telescope, Undo2, Utensils, X, Zap } from 'lucide-react';
import { jobLayout, award, landingZone, scoreCap, names, neighbors, nextStar, points, restore, totals, type JobKind, type JobState } from './jobLogic';
import s from './jobs.module.css';
import type { Sound } from '../night-shift/game';

export type { JobKind } from './jobLogic';
type Props={
  onFeedback?:(event:Sound)=>void;onPad?:(note:0|1|2|3)=>void;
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

function Round({kind,seed,initial,onExit,onWin,onChange,onFeedback,onPad}:Props){
  const layout=useMemo(()=>jobLayout(seed),[seed]);
  const [game,setGame]=useState(()=>restore(kind,seed,initial));
  const latest=useRef(game);
  const {step,help,trail,misses,tick,score}=game;
  const [message,say]=useState('');
  const [warning,setWarning]=useState(false);
  const [replay,setReplay]=useState(0);
  const [flash,setFlash]=useState(0);
  const timer=useRef(0);
  const playPad=useRef(onPad);
  const dialog=useRef<HTMLDivElement>(null);
  const accept=useRef<HTMLButtonElement>(null);
  const sent=useRef(false);
  const heading=useId();
  const Icon=artwork[kind];
  const total=totals[kind],done=step===total;
  const round=step<3?1:2,index=round===1?step:step-3;
  const pattern=kind==='tacos'?layout.tacos:layout.marquee;
  const order=useMemo(()=>round===1?pattern.slice(0,3):pattern.slice(3),[round,pattern]);
  useEffect(()=>{playPad.current=onPad;},[onPad]);
  useEffect(()=>{dialog.current?.focus({preventScroll:true});},[]);
  useEffect(()=>{if(done)accept.current?.focus();},[done]);
  // A timed preview can be replayed without changing the answers.
  useEffect(()=>{
    if(kind!=='marquee'||help||done){setFlash(-1);return;}
    let i=-1;
    function next(){
      i++;
      if(i>=order.length){setFlash(-1);say('');return;}
      setFlash(i);
      playPad.current?.(order[i] as 0|1|2|3);
      timer.current=window.setTimeout(next,round===1?720:595);
    }
    next();
    return ()=>window.clearTimeout(timer.current);
  },[kind,help,done,order,round,replay]);

  function edit(patch:Partial<JobState>,feedback=''){
    if(latest.current.step===total)return;
    const next={...latest.current,...patch};
    latest.current=next;
    setGame(next);
    say(feedback);
    try {onChange(JSON.stringify(next));setWarning(false);}
    catch {setWarning(true);}
  }
  function advance(perfect:boolean,patch:Partial<JobState>,feedback=''){
    const current=latest.current;
    if(current.step>=total)return;
    const earned=award(current,perfect);
    if(kind!=='marquee')onFeedback?.(perfect&&!current.misses?'perfect':'chip');
    edit({...patch,step:current.step+1,score:earned,misses:0},feedback);
  }
  function choose(item:number,centered=true){
    const current=latest.current;
    if(current.step>=total)return;
    window.clearTimeout(timer.current);
    setFlash(-1);
    const taco=kind==='tacos';
    if(!taco)onPad?.(item as 0|1|2|3);
    if(item!==pattern[current.step]){
      onFeedback?.('miss');
      const prompt=taco?'Check your ticket. Add '+toppings[pattern[current.step]]+' next.':'Try '+symbols[pattern[current.step]]+' next.';
      edit({misses:current.misses+1},prompt);
      return;
    }
    if(taco){
      advance(centered,{},current.step===2?'Served! Your second ticket is in.':centered?'Bullseye! Perfect garnish.':'Nice toss. Aim for the ring for a bonus.');
    }else{
      advance(!current.help,{},current.step===2?'In sync! Watch the finale.':'');
    }
  }
  function undo(){
    const current=latest.current;
    if(!current.step||current.step===total)return;
    const cost=scoreCap(kind,current.step)-scoreCap(kind,current.step-1);
    edit({step:current.step-1,score:Math.max(0,current.score-cost),trail:current.trail.slice(0,-1),help:false});
  }
  function trace(i:number,drag=false){
    const current=latest.current;
    if(current.step===total)return;
    const route=current.trail;
    if(i===route[route.length-1])return;
    if(drag&&route.length>1&&i===route[route.length-2]){undo();return;}
    if(!neighbors(layout,route).includes(i)){
      if(!drag){
        say(i===layout.finish?'Finish at the flag after every other star.':'Follow a line to a new star.');
        onFeedback?.('miss');
      }
      return;
    }
    advance(!current.help,{trail:[...route,i],help:false});
  }
  function keys(e:KeyboardEvent<HTMLDivElement>){
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();onExit();return;}
    if(!done && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && /^[1-9]$/.test(e.key)){
      const i=Number(e.key)-1;
      if(kind==='stars')trace(i);
      if((kind==='tacos' && i<6)||(kind==='marquee' && i<4))choose(i);
    }
    if(!done && kind==='skate' && e.code==='Space' && (e.target===dialog.current || (e.target as Element).hasAttribute('data-trick'))){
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
    intro='Watch the lights. Play the tune back in order.';
    signal=flash>=0&&!help?'Light '+(flash+1)+' · '+symbols[order[flash]]:'Your turn. Tap light '+(index+1)+' of '+order.length+'.';
    board=<div className={s.theater}>
      <div className={s.sign}>
        <b>★ SUNSET CINEMA ★</b>
        <div className={s.sequence} aria-label={'Act '+round}>
          {order.map((n,i)=>{
            const Shape=neon[n],reveal=help||i<=flash||i<index||done;
            return <span key={round+'-'+i} data-tone={reveal?tint[n]:undefined} data-on={i===flash&&!help} data-ok={i<index}
              role="img" aria-label={reveal?symbols[n]:'Hidden light '+(i+1)}>
              {reveal?<Shape aria-hidden/>:i+1}
            </span>;
          })}
        </div>
      </div>
      <div className={s.spectrum} aria-hidden="true">
        {Array.from({length:32},(_,i)=>{
          const hit=flash>=0&&!help?order[flash]:step>0?pattern[step-1]:0;
          return <i key={i} data-tone={tint[Math.floor(i/8)]}
            style={{height:((Math.floor(i/8)===hit?99:50)*(.32+.68*(.5+.5*Math.sin(i*7+hit))))+'%'}}/>;
        })}
      </div>
      <div className={s.pads}>
        {neon.map((Shape,i)=><button key={i} type="button" disabled={done} data-tone={tint[i]}
          className={s.pad} onClick={()=>choose(i)} data-on={!help&&flash>=0&&order[flash]===i}
          aria-label={(i+1)+' '+symbols[i]}>
          <Shape/><span>{i+1} {symbols[i]}</span>
        </button>)}
      </div>
    </div>;
    tools=<>
      <button type="button" onClick={()=>{if(help)edit({help:false});say('');setReplay(n=>n+1);}}><Play/> Replay</button>
      <button type="button" aria-pressed={help} onClick={()=>edit({help:!help})}><CircleHelp/> {help?'Hide':'Show'}</button>
    </>;
  }
  if(kind==='tacos'){
    intro='Follow the ticket. Tap to toss or drag into the ring for extra points.';
    signal=done?'':'Next up, '+toppings[pattern[step]]+'.';
    board=<Kitchen order={order} round={round} index={index} done={done} choose={choose}/>;
  }
  if(kind==='stars'){
    const available=neighbors(layout,trail);
    const hint=help?nextStar(layout,trail):undefined;
    const last=trail[trail.length-1];
    intro='Tap or drag from the glowing star. Visit every star once, then reach the flag.';
    signal=hint!==undefined?'Go to star '+(hint+1)+'.':help||!available.length?'Dead end. Undo the last line.':'From star '+(last+1)+' try '+available.map(i=>i+1).join(', ')+'.';
    board=<Sky layout={layout} trail={trail} hint={hint} done={done} trace={trace}/>;
    tools=<>
      <button type="button" disabled={!step} onClick={undo}><Undo2/> Undo</button>
      <button type="button" aria-pressed={help} onClick={()=>edit({help:!help})}><CircleHelp/> {help?'Hide':'Hint'}</button>
    </>;
  }
  if(kind==='skate'){
    intro=help?'Move the board into the striped zone. Then land your trick.':'Tap Land or press Space in the striped zone. Hit the gold stripe for a perfect landing.';
    const target=layout.skate[Math.min(step,2)];
    const zone=landingZone(target,step,misses);
    signal=help?'Marker '+tick+' · Target '+zone.low+'–'+zone.high:step?tricks[step-1]+' landed!':'Three tricks. Unlimited tries.';
    board=<Skate step={step} target={target} zone={zone} tick={tick} help={help} onHit={value=>{
      if(value>=zone.low&&value<=zone.high){
        const perfect=Math.abs(value-target)<=zone.perfect;
        advance(perfect,{tick:0},help?'':perfect?'Perfect '+tricks[step]+'!':tricks[step]+' landed!');
      }else{
        onFeedback?.('miss');
        edit({misses:misses+1},value<zone.low?'Left of the zone. Try again.':'Right of the zone. Try again.');
      }
    }} onStep={()=>edit({tick:(tick+10)%110})}/>;
    tools=<button type="button" aria-pressed={help} onClick={()=>edit({help:!help,tick:0})}>
      {help?'Timed mode':'Step mode'}
    </button>;
  }
  return <div className={s.jobs} role="dialog" aria-modal="true" aria-labelledby={heading} ref={dialog}
    tabIndex={-1} onKeyDown={keys} onKeyUp={e=>e.stopPropagation()} onPointerDown={e=>e.stopPropagation()}>
    <div className={s.panel} data-kind={kind}>
      <div className={s.header}>
        <div className={s.row}>
          <div className={s.tag}><Icon/> {kind==='marquee'?'Act '+round+' / 2':kind==='tacos'?'Order '+round+' / 2':kind==='skate'?step+' / 3 tricks':trail.length+' / 9 stars'}</div>
          <span className={s.score} key={score} aria-label={score+" points out of 100"}>{score} <small>/ 100</small></span>
          <button type="button" className={s.close} aria-label="Exit job" onClick={onExit}><X/></button>
        </div>
        <h2 className="sc-display" id={heading}>{names[kind]}</h2>
        <div className={s.track} aria-hidden>{Array.from({length:total},(_,i)=><i key={i} data-lit={i<step}/>)}</div>
        {!done && <p className={s.intro}>{intro}</p>}
      </div>
      <div className={s.board}>{board}</div>
      <div className={s.result}>
        <div aria-live="polite" aria-atomic="true">
          {done?<p className={s.win}><Check/> {victories[kind]}</p>:
            <p className={s.note} data-msg={!!message}>{message || signal}</p>}
        </div>
        {warning && <p role="alert" className={s.note}>Progress couldn’t be saved. Keep this tab open.</p>}
        {done?<button type="button" className={s.action} ref={accept} onClick={()=>{
          if(!sent.current){sent.current=true;onWin();}
        }}>Continue <ArrowRight/></button>:tools && <div className={s.tools}>{tools}</div>}
      </div>
    </div>
  </div>;
}

function Ingredient({item}:{item:number}){
  return <svg viewBox="0 0 40 36" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <Food item={item}/>
  </svg>;
}
function Food({item}:{item:number}){
  const a=hot,b=gold,c=mint,d=paper,e=ink;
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

type Drag={id:number;item:number;x:number;y:number;moving:boolean};
function Kitchen({order,round,index,done,choose}:{
 order:number[];round:number;index:number;done:boolean;choose:(item:number,centered:boolean)=>void;
}){
 const surface=useRef<HTMLDivElement>(null);
 const ring=useRef<HTMLDivElement>(null);
 const floating=useRef<HTMLDivElement>(null);
 const hold=useRef<Drag|null>(null);
 const moved=useRef(false);
 const [drag,setDrag]=useState(-1);
 function toss(item:number,x?:number,y?:number){
   const target=ring.current?.getBoundingClientRect(),box=surface.current?.getBoundingClientRect();
   if(!target||!box||done)return;
   if(x===undefined||y===undefined){choose(item,false);return;}
   if(x<box.left||x>box.right||y<box.top||y>box.bottom)return;
   const d=Math.hypot(x-target.left-target.width/2,y-target.top-target.height/2);
   choose(item,d<=target.width*.64);
 }
 function start(e:PointerEvent<HTMLButtonElement>,item:number){
   if(hold.current||e.button!==0)return;
   e.currentTarget.setPointerCapture(e.pointerId);
   moved.current=false;
   hold.current={id:e.pointerId,x:e.clientX,y:e.clientY,item,moving:false};
 }
 function move(e:PointerEvent<HTMLButtonElement>){
   const d=hold.current;
   if(!d||d.id!==e.pointerId)return;
   if(!d.moving&&Math.hypot(d.x-e.clientX,d.y-e.clientY)<7)return;
   if(!d.moving){setDrag(d.item);moved.current=d.moving=true;}
   if(floating.current)floating.current.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)';
 }
 function release(e:PointerEvent<HTMLButtonElement>){
   const d=hold.current;
   if(!d||d.id!==e.pointerId)return;
   hold.current=null;setDrag(-1);
   if(e.type==='pointerup'&&d.moving)toss(d.item,e.clientX,e.clientY);
 }
 return <>
   <div className={s.truck}>
     <div className={s.prep} ref={surface}>
       <Taco key={round} added={order.slice(0,index)}/>
       {!done&&<div className={s.target} style={{left:[36,61,48,66][index]+'%',top:[49,38,61,54][index]+'%'}} ref={ring} aria-hidden="true"><Star/></div>}
     </div>
     <div className={s.ticket}>
       {order.map((item,i)=><span key={item} data-ok={i<index} data-next={i===index}>
          {i<index?<Check/>:<Ingredient item={item}/>}{toppings[item]}
       </span>)}
     </div>
   </div>
   <div className={s.ingredients}>
     {toppings.map((label,i)=><button key={i} type="button" disabled={done} data-drag={i===drag}
       onPointerDown={e=>start(e,i)} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
       onClick={e=>{if(e.detail===0||!moved.current)toss(i);moved.current=false;}}
       aria-label={(i+1)+' '+label}><Ingredient item={i}/><span>{i+1} {label}</span></button>)}
   </div>
   <div className={s.carry} ref={floating} aria-hidden="true">{drag>=0&&<Ingredient item={drag}/>}</div>
 </>;
}

const paper='var(--arc-white)',gold='var(--arc-gold)',mint='var(--arc-mint)',hot='var(--arc-hot)',blue='var(--arc-blue)',edge='var(--arc-edge)',ink='var(--arc-ink)';
function Taco({added}:{added:number[]}){
  return <svg viewBox="0 0 320 132" className={s.taco} aria-label="Taco in progress" role="img">
    <g stroke={ink} strokeWidth="2" opacity=".25">
      {[16,38,60,82,104,126].map((y,i)=><path key={y} d={'M0 '+y+'H320M'+(30+(i*41)%260)+' '+(y-22)+'v22'}/>)}
    </g>
    <g transform="translate(29 91) rotate(-18)">
      <rect x="-25" y="-39" width="58" height="84" rx="6" fill={hot}/>
      {[0,1,2,3,4].map(n=><path key={n} stroke={paper} opacity=".45" strokeWidth="6" d={'M-25 '+(n*15-31)+'h58 M'+(n*12-20)+' -39v84'}/>)}
    </g>
    <ellipse cx="160" cy="74" rx="121" ry="58" fill={ink} opacity=".57"/>
    <ellipse cx="160" cy="67" rx="121" ry="58" fill={paper} stroke={ink} strokeWidth="3"/>
    <ellipse cx="160" cy="67" rx="112" ry="52" stroke={blue} strokeWidth="4" fill="none" strokeDasharray="7 5"/>
    <ellipse cx="160" cy="69" rx="104" ry="48" fill={ink} opacity=".32"/>
    <path d="M58 66Q59 45 88 36Q101 26 123 27Q148 15 184 24Q216 21 228 34Q264 42 262 68Q268 85 234 98Q213 110 193 108Q168 120 143 110Q109 116 92 99Q54 94 58 66" fill={gold} stroke="var(--shell)" strokeWidth="2"/>
    <ellipse cx="160" cy="66" rx="95" ry="39" fill={paper} opacity=".3"/>
    {Array.from({length:40},(_,i)=>{
      const t=i*2.4,r=Math.sqrt((i+1)/40);
      return <ellipse key={i} cx={160+94*r*Math.cos(t)} cy={66+39*r*Math.sin(t)} rx={2+i%5} ry={1+i%3} opacity=".44" fill="var(--shell)"/>;
    })}
    {added.map((item,i)=><g key={item} className={s.drop}>
      {Array.from({length:item===5?3:item===4?6:13},(_,n)=>{
        const r=Math.sqrt((n+1)/(item===5?3:item===4?6:13));
        const angle=n*2.4+item*1.3+i*.7;
        return <g key={n} transform={'translate('+(160+r*80*Math.cos(angle))+' '+(66+r*30*Math.sin(angle))+') rotate('+(n*83+i*71)%360+')'}>
          {item===0?<path d="M-10 -1Q-9 -9 -1 -7Q2 -3 5 -5Q14 -3 8 4Q-1 12 -10 -1" fill="var(--beans)" stroke={ink} strokeWidth="1.4"/>:
           item===1?<path d="M-14 -1Q-9 -15 -4 -7Q3 -12 7 -6Q16 -8 14 4Q0 14 -14 -1Z" fill="var(--leaves)" stroke={mint} strokeWidth="2"/>:
           item===2?<rect x="-7" y="-6" width="15" height="12" rx="3" fill={hot} stroke="var(--beans)" strokeWidth="1.25"/>:
           item===3?<path d="M-12 -6L11 6M-6 5L8 -8" stroke="var(--cheese)" strokeWidth="4" strokeLinecap="round"/>:
           item===4?<ellipse rx="13" ry="9" fill="none" stroke="var(--onion)" strokeWidth="4"/>:
           <path d="M-16 -4Q-11 21 12 9L16 -4ZM0 -3V11M0 -3L-10 7M0 -3L10 7" stroke="var(--leaves)" strokeWidth="2.5" fill={mint}/>}
        </g>;
      })}
    </g>)}
    <g transform="translate(289 31)">
      <circle r="25" fill={ink} opacity=".36" cy="3"/><circle r="23" fill={paper}/>
      <circle r="19" fill={hot} stroke="var(--beans)" strokeWidth="2"/>
      {[0,1,2].map(i=><path key={i} transform={'rotate('+i*120+')'} stroke={mint} strokeWidth="3" d="M-5 -5l7 -5M10 0l2 -3"/>)}
    </g>
    <g transform="translate(265 93) rotate(-16)" strokeWidth="2" strokeLinecap="round"><Food item={5}/></g>
  </svg>;
}
function Sky({layout,trail,hint,done,trace}:{
  layout:ReturnType<typeof jobLayout>;trail:number[];hint?:number;done:boolean;trace:(i:number,drag?:boolean)=>void;
}){
 const stroke=useRef<{id:number;over:number;dragged:boolean;x:number;y:number}|null>(null);
 const moving=useRef<SVGLineElement>(null),suppress=useRef(false);
 const last=trail[trail.length-1];
 function hit(e:PointerEvent<HTMLDivElement>){
  const b=e.currentTarget.getBoundingClientRect();
  const x=(e.clientX-b.left)*250/b.width,y=(e.clientY-b.top)*212/b.height;
  const near=points.findIndex(([a,b])=>Math.hypot(a-x,b-y)<=19);
  return {near,x,y};
 }
 function start(e:PointerEvent<HTMLDivElement>){
  if(done||stroke.current||e.button!==0)return;
  const {near,x,y}=hit(e);
  suppress.current=false;
  if(near!==last)return;
  // Capture on the origin star. A swept path still gets input when a
  // fingertip briefly leaves the map, and a release never adds a second tap.
  (e.target as Element).setPointerCapture(e.pointerId);
  stroke.current={id:e.pointerId,over:last,dragged:false,x,y};
 }
 function aim(e:PointerEvent<HTMLDivElement>){
  const d=stroke.current;
  if(done||!d||d.id!==e.pointerId)return;
  const {near,x,y}=hit(e);
  if(!d.dragged&&Math.hypot(d.x-x,d.y-y)<3)return;
  d.dragged=suppress.current=true;
  if(moving.current){
    moving.current.setAttribute('x2',String(x));moving.current.setAttribute('y2',String(y));
    moving.current.style.opacity=near<0?'.8':'0';
  }
  if(near!==d.over&&near>=0)trace(near,true);
  d.over=near;
 }
 function release(e:PointerEvent<HTMLDivElement>){
   if(stroke.current?.id!==e.pointerId)return;
   stroke.current=null;
   if(moving.current)moving.current.style.opacity='0';
 }
 return <div className={s.sky} onPointerDown={start} onPointerMove={aim} onPointerUp={release}
   onPointerCancel={release} onLostPointerCapture={release}>
    <svg viewBox="0 0 250 212" aria-hidden="true">
      {Array.from({length:84},(_,i)=><circle key={i} cx={(i*71)%249} cy={(i*i*13)%211} r={i%3===0?1:.45} fill={paper} opacity=".53"/>)}
      <g fill="none" stroke={blue} opacity=".19" strokeWidth=".7">
        <ellipse cx="124" cy="101" rx="146" ry="51" transform="rotate(-36 124 101)"/>
        <circle cx="125" cy="106" r="101" strokeDasharray="1 4" strokeWidth="5"/>
        <circle cx="125" cy="106" r="121"/>
      </g>
      <path d="M0 193L38 186L80 199L110 194L133 202L171 191L201 195L250 182V212H0Z" fill={ink}/>
      <g fill={edge} stroke={blue} strokeWidth=".6">
        <path d="M84 212V204H102V198H115V190H135V198H148V204H166V212M115 190a10 10 0 0 1 20 0M102 198a6 6 0 0 1 12 0M136 198a6 6 0 0 1 12 0"/>
        {[96,101,106,112,119,125,131,138,144,149,154].map(x=><path key={x} d={'M'+x+' 209v-3'} stroke={gold} strokeWidth="2.2"/>)}
      </g>
      {layout.edges.map(([a,b])=><line key={a+'-'+b} x1={points[a][0]} y1={points[a][1]}
        x2={points[b][0]} y2={points[b][1]} stroke={blue} strokeDasharray="3 3" opacity=".72"/>)}
      <polyline points={trail.map(i=>points[i].join(',')).join(' ')} fill="none" stroke={mint} strokeWidth="2.5" className={s.glow}/>
      {!done&&<line ref={moving} x1={points[last][0]} y1={points[last][1]} stroke={gold} strokeWidth="2.2" opacity={0}/>}
    </svg>
    {points.map(([x,y],i)=><button key={i} type="button" className={s.star}
      style={{left:x/250*100+'%',top:y/212*100+'%'}} onClick={e=>{if(e.detail===0||!suppress.current)trace(i);suppress.current=false;}}
      aria-label={'Star '+(i+1)+(last===i?', current':trail.includes(i)?', visited':i===layout.finish?', finish':'')}
      data-lit={trail.includes(i)} data-active={last===i} data-hint={hint===i} data-end={i===layout.finish} disabled={done}>
      {i===layout.finish?<Flag/>:<Star/>}<span>{i+1}</span>
    </button>)}
  </div>;
}
function Skate({step,target,zone,help,tick,onHit,onStep}:{
  step:number;target:number;zone:ReturnType<typeof landingZone>;help:boolean;tick:number;
  onHit:(v:number)=>void;onStep:()=>void;
}){
  const stage=useRef<HTMLDivElement>(null),rider=useRef<SVGGElement>(null),deck=useRef<SVGGElement>(null);
  const legs=useRef<SVGPathElement>(null),torso=useRef<SVGGElement>(null),shade=useRef<SVGEllipseElement>(null);
  const left=useRef<SVGGElement>(null),right=useRef<SVGGElement>(null),air=useRef<SVGGElement>(null);
  const cursor=useRef(0);
  const pressed=useRef<number|null>(null);
  const done=step===3;
  const trick=Math.min(step,2);
  useEffect(()=>{
    const surface=stage.current;
    if(!surface)return;
    let time=0,previous=0,id=0;
    function paint(value:number,dir=1){
      cursor.current=value;
      surface?.style.setProperty('--pos',value+'%');
      const x=30+2.8*value;
      // Ballistic jump centered on the obstacle. The rider compresses
      // before takeoff, lifts both feet and catches a level deck on landing.
      const range=Math.min(30,target,100-target);
      const progress=done?1:Math.min(1,Math.max(0,.5+dir*(value-target)/(2*range)));
      const height=4*progress*(1-progress);
      const lift=(31+trick*3)*height;
      const crouch=done?0:Math.exp(-Math.pow((Math.abs(value-target)-range)/6,2))*6;
      const bob=done?0:Math.cos(value*.31)*.85;
      const y=143-lift;
      const knee=-16-height*2+crouch*.48;
      const waist=-30+crouch+height*2+bob;
      const spin=Math.min(1,Math.max(0,(progress-.16)/.68));
      const roll=trick===1?Math.cos(2*Math.PI*spin):1;
      const turn=trick===2?Math.cos(Math.PI*spin):1;
      const tilt=-13*Math.sin(2*Math.PI*progress);
      const foot=-4-height*(trick===0?2:6);
      rider.current?.setAttribute('transform','translate('+x+' '+y+') scale('+dir+' 1)');
      deck.current?.setAttribute('transform','translate(0 '+(height*2)+') rotate('+tilt+') scale('+turn+' '+roll+')');
      legs.current?.setAttribute('d','M-5 '+waist+' L-13 '+knee+' L-14 '+foot+' h5 M3 '+waist+' L15 '+(knee-3)+' L11 '+foot+' h5');
      torso.current?.setAttribute('transform','translate(0 '+waist+') rotate('+(6+9*crouch/6-8*height)+')');
      left.current?.setAttribute('transform','rotate('+(height*28-7)+')');
      right.current?.setAttribute('transform','rotate('+(4-24*height)+')');
      shade.current?.setAttribute('cx',String(x));
      shade.current?.setAttribute('rx',String(27-height*11));
      shade.current?.setAttribute('opacity',String(.54-height*.28));
      air.current?.setAttribute('opacity',String(height));
    }
    paint(done?93:help?tick:0);
    if(help||done)return;
    function frame(now:number){
      if(previous)time+=Math.min(now-previous,60);
      previous=now;
      const phase=(time/(1750-step*165))%2;
      paint((1-Math.abs(phase-1))*100,phase<1?1:-1);
      id=requestAnimationFrame(frame);
    }
    id=requestAnimationFrame(frame);
    return ()=>cancelAnimationFrame(id);
  },[target,trick,done,help,step,tick]);
  return <>
    <div ref={stage} className={s.beach} style={css({'--target':target+'%','--low':zone.low+'%','--high':zone.high+'%','--perfect':zone.perfect+'%'})}>
      <svg viewBox="0 0 340 170" className={s.coast} aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
        <circle cx="243" cy="64" r="40" fill={paper}/>
        <g stroke={gold} strokeWidth="2"><path d="M198 69h96M198 76h96M198 83h96M198 90h96"/></g>
        <g stroke={paper} opacity=".63" strokeWidth="3"><path d="M21 45h46M34 39h48M160 54h37M289 28h17"/></g>
        <path fill={hot} d="M0 70L28 48L63 59L101 43L142 73L197 61L245 82L291 53L340 67V114H0Z"/>
        <g fill={edge} opacity=".88">{[34,18,26,46,54,61,42,30,51,33,26,45,15,23].map((v,i)=>
          <g key={i}><rect x={74+i*10} y={97-v} width="10" height={v}/>
          {i%2===0&&<path stroke={gold} strokeWidth="3" strokeDasharray="2 3" d={'M'+(79+i*10)+' 90v-'+(v-11)}/>}</g>)}</g>
        <path d="M0 94H340V122H0Z" fill={blue}/>
        <path d="M7 101H68M212 98H270M225 108H279M258 115H305M130 109H156M104 102H178" stroke={paper} strokeWidth="2" opacity=".78"/>
        <g fill="none" stroke={ink}>
          <path d="M0 91H340M0 86H340" strokeWidth="2"/>
          {[0,68,136,204,272].map(x=><path key={x} d={'M'+x+' 116v-3a34 20 0 0 1 68 0v3'} strokeWidth="5"/>)}
          <path d="M0 88H340" strokeDasharray="2 5" strokeWidth="5"/>
        </g>
        {[0,1].map(i=><g key={i} transform={i?'translate(340,27) scale(-.78,.78)':''} fill={ink}>
          <path d="M21 122Q21 72 50 34Q31 69 30 122ZM50 33Q26 6 13 32Q31 22 50 33Q26 27 19 56Q33 39 50 33Q39 47 49 61Q53 43 50 33Q74 35 80 52Q82 29 50 33Q76 24 85 31Q70 10 50 33Q61 4 40 7Z"/>
        </g>)}
        <path d="M0 113H340V170H0Z" fill={edge}/>
        <path d="M0 119H340M0 155H340M0 163H340" stroke={paper} strokeWidth="1" opacity=".3"/>
        <path d="M0 123H340" stroke={mint} strokeWidth="3" strokeDasharray="8 3"/>
        <g transform={'translate('+(30+2.8*target)+' 150)'} stroke={ink} strokeWidth="2">
          {trick===0?<path d="M-25 0L-9 -14H10L25 0Z" fill={hot}/>:trick===1?
            <><rect x="-26" y="-17" width="52" height="17" fill={gold}/><path d="M-26 -12H26M-17 -12l-5 11M-7 -12l-5 11M3 -12l-5 11M13 -12l-5 11M23 -12l-5 11"/></>:
            <><path d="M-21 0v-17H21V0" fill="none" strokeWidth="5"/><rect x="-30" y="-22" width="60" height="7" fill={mint} rx="3"/></>}
        </g>
        <ellipse ref={shade} cy="151" rx="26" ry="4" fill={ink}/>
        <g ref={rider}>
          <g ref={air} stroke={paper} strokeWidth="2">
            <path d="M-16 -26H-43M-23 -20H-55M-22 -14H-37"/>
          </g>
          <path ref={legs} fill="none" stroke={ink} strokeWidth="8"/>
          <g ref={torso}>
            <g ref={left}><path d="M-4 -17L-15 -10L-27 -18" stroke={ink} strokeWidth="6" fill="none"/><circle cx="-27" cy="-18" r="4" fill={gold}/></g>
            <path d="M-9 0L-7 -21H7L9 0Z" fill={hot} stroke={ink} strokeWidth="2.5"/>
            <path d="M-5 -6H6" stroke={paper} strokeWidth="4"/>
            <circle cy="-29" r="10" fill={gold} stroke={ink} strokeWidth="2"/>
            <path d="M-11 -29Q-10 -44 2 -42Q11 -40 11 -33L17 -32L16 -29Z" stroke={ink} strokeWidth="2" fill={gold}/>
            <path d="M-4 -41V-33" stroke={paper} strokeWidth="2"/>
            <path d="M-6 -26h4M4 -26h2" stroke={ink} strokeWidth="3"/>
            <g ref={right}><path d="M5 -17L15 -11L26 -16" stroke={ink} strokeWidth="6" fill="none"/><circle cx="26" cy="-16" r="4" fill={gold}/></g>
          </g>
          <g ref={deck} stroke={ink} strokeWidth="2">
            <path d="M-27 -6L-20 -2H20L27 -6L23 3H-23Z" fill={mint}/>
            <circle cx="-16" cy="5" r="3.5" fill={paper}/><circle cx="16" cy="5" r="3.5" fill={paper}/>
          </g>
        </g>
      </svg>
      {!done&&<div className={s.rail} aria-hidden><i/><em/><b/></div>}
    </div>
    {!done&&<div className={s.trick}>
      {help&&<button type="button" onClick={onStep}>Step <ChevronRight/></button>}
      <button type="button" className={s.action} data-trick
        onPointerDown={()=>{pressed.current=cursor.current;}} onPointerCancel={()=>{pressed.current=null;}}
        onClick={e=>{
          // Judge the frame the player pressed on, even if they hold the button.
          onHit(help?tick:e.detail&&pressed.current!==null?pressed.current:cursor.current);
          pressed.current=null;
        }}>Land {tricks[step]}</button>
    </div>}
  </>;
}
