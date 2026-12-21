'use client';

import {useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent} from 'react';
import {ArrowRight, CupSoda, Check, Flame, X, Zap} from 'lucide-react';
import type {Sound} from '../night-shift/game';
import {cartPower, lunchSolved, moveLunch, portions, restoreLunch, type Food, type LunchMove} from './lunchLogic';
import s from './lunch.module.css';

type Props={
  seed:number; initial?:string; onChange:(text:string,solved:boolean)=>void;
  onExit:()=>void; onWin:()=>void; onFeedback?:(event:Sound)=>void;
};
const ink='#111c34', cream='#fff5ce', mint='#54ffe1', gold='#ffbb35', red='#ff5371';
const foods=[0,1,2] as const;
const names=['Taco','Churro','Agua fresca'];
const cheers=[['Crunch!','Mmm!','¡Rico!'],['Crisp!','Sweet!'],['Slurp!','Ahhh!']];

function Cart() {
  const sky=useId();
  return <>
    <defs>
      <linearGradient id={sky} x2="0" y2="1">
        <stop stopColor="#59d6f6"/><stop offset=".64" stopColor="#fff0bd"/><stop offset="1" stopColor="#ffad7e"/>
      </linearGradient>
    </defs>
    <path fill={`url(#${sky})`} d="M0 0h360v320H0z"/>
    <circle cx="302" cy="76" r="35" fill="#fff8b0"/>
    <path d="M-5 70h98q-7-12-21-8q-5-22-30-10q-6 3-7 9Q4 55-5 70M260 89q7-12 16-5q6-11 15-7q23-17 39 4q18-3 21 8" fill="#fffbe1"/>
    <path d="m0 169 60-54 22 14 22-11 96 53 57-38 16 4 42-31 45 22v103H0" fill="#c08da0"/>
    <path d="m0 185 39-44 50 25 52-16 68 57 116-69 35 20v83H0" fill="#856b93"/>
    <path d="M246 207v-39h17v-22h7v-18h4v-7h4v-10h2v10h5v7h3v59h8v-35h19v18h7v-35h14v49h32v46H231z" fill="#5b587e"/>
    <path d="M276 136v40m25-19v26m29-36v38" stroke="#fcb990" strokeWidth="5" strokeDasharray="3 7"/>
    {[ [26,91,1], [66,149,.66], [348,103,.87] ].map(([x,y,k])=>
      <g key={x} transform={`translate(${x} ${y}) scale(${k})`} fill="#245067">
        <path d="M-4 0Q-1 60-18 145h19Q5 79 0 0"/>
        {[-82,-40,0,44,85].map(a=><path key={a} transform={`rotate(${a})`} d="M-2 0Q-32-28 6-42L1-34l4 1-9 11 4-1-3 10 5 11Z"/>)}
      </g>)}
    <path d="M0 187Q14 170 37 193Q47 167 67 185Q78 176 94 197L270 207Q284 178 309 189Q331 173 360 195V253H0" fill="#287e80"/>
    {Array.from({length:10},(_,i)=><path key={i} d={`M${i*36} -3h36v18a18 14 0 0 1-36 0Z`} fill={i%2?cream:red} stroke={ink} strokeWidth="2.5"/>)}
    <path d="M0 9h360" stroke="#813054" opacity=".14" strokeWidth="5"/>
  </>;
}

type Expression={open:boolean; chewing:boolean; sipping:boolean; done:boolean; gaze:number};
function Electrician({open,chewing,sipping,done,gaze}:Expression) {
  const happy=chewing||done;
  return <g stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    <path d="M81 245q7-63 75-63h48q63 0 75 63" fill="#3374ab"/>
    <path d="M112 243l9-51 29-12 30 44 30-44 29 12 9 51" fill="#ff6927"/>
    <path d="m135 195-6 45m96-45 6 45" stroke={cream} strokeWidth="11"/>
    <path d="M156 186q24 43 48 0" fill={ink}/>
    <path d="M91 238q-2-24 22-24q17 0 21 24m135 0q2-24-22-24q-17 0-21 24" fill="#e9a06d"/>
    <g className={chewing?s.chew:open?s.lean:done?s.dance:s.breathe}>
      <path d="M105 125C69 108 78 165 108 153M255 125C291 108 282 165 252 153" fill="#dd825b"/>
      <path d="M103 99Q103 67 180 66T257 99V145Q257 195 180 195T103 145Z" fill="#f8b57e"/>
      <path d="M107 101H253v25q-7-21-73-17q-50-3-73 10M107 139q9 43 73 45t73-45q0 52-73 52t-73-52" fill="#e69062" stroke="none"/>
      <path d="M101 134q16-3 17-31h124q1 28 17 31l3-49H98Z" fill="#57302b"/>
      <g className={chewing?s.puff:''} fill="#f48061" stroke="none">
        <ellipse cx="129" cy="153" rx="14" ry="7"/><ellipse cx="231" cy="153" rx="14" ry="7"/>
      </g>
      <g transform={open?'translate(0 -4)':undefined} stroke="#60322a" strokeWidth="6" fill="none">
        <path d="M129 116q8-6 18-3M231 116q-8-6-18-3"/>
      </g>
      {happy?<path d="M131 136q11-15 22 0m54 0q11-15 22 0" strokeWidth="6" fill="none"/>:
        <g className={s.blink}>
          {[142,218].map(x=><g key={x} transform={`translate(${gaze} ${open?0:2})`}>
            <ellipse cx={x} cy="132" rx="9" ry={open?14:12} fill={ink} stroke="none"/>
            <circle cx={x-3} cy="128" r="3.6" fill="white" stroke="none"/>
          </g>)}
        </g>}
      <path d="M174 143q5 5 12 0" fill="none" stroke="#ad573b" strokeWidth="3"/>
      {chewing?<path className={s.munch} d="M169 161q5 7 11 0q5 7 11 0" fill="none"/>:
        open&&sipping?<circle cx="180" cy="161" r="6" fill="#982849"/>:
        open||done?<g className={s.open}>
          <path d="M155 159q0-7 25-7t25 7q0 23-25 23t-25-23Z" fill="#4a1d36"/>
          <path d="M163 156q17-4 34 0q-1 6-17 6t-17-6" fill="white" stroke="none"/>
          <path d="M164 173q16-12 32 0q-16 13-32 0" fill={red} stroke="none"/>
        </g>:<path d="M163 158q16 18 35-2" fill="none" strokeWidth="5"/>}
      <g className={s.hat}>
        <path d="M87 91Q93 31 180 31T273 91Z" fill="#ffde35"/>
        <path d="M113 73q7-17 29-24M153 46l4-1" stroke="#fffca2" strokeWidth="7" fill="none"/>
        <path d="M165 68V35q0-8 7-8h16q7 0 7 8v33" fill={gold}/>
        <path d="M228 42q25 25 14 45h28q-4-31-42-45" fill="#ffac16" stroke="none"/>
        <path d="M85 85q95-9 190 0c11 1 11 17 0 17q-95-7-190 0c-11 0-11-16 0-17Z" fill={gold}/>
        <path d="m93 91 47-3" fill="none" stroke="#fff6ac"/>
        <circle cx="180" cy="68" r="22" fill="#607598"/>
        <circle cx="180" cy="68" r="15" fill="#fff9ad"/>
        <path d="M174 68q0-6 6-6" stroke="white" strokeWidth="5" fill="none"/>
      </g>
    </g>
  </g>;
}

function Board() {
  const checks=useId();
  return <>
    <defs><pattern id={checks} width="26" height="26" patternUnits="userSpaceOnUse">
      <path d="M0 0h13v13H0zm13 13h13v13H13z" fill="#fe9868" opacity=".38"/>
    </pattern></defs>
    <path d="M0 232h360v88H0" fill="#e58547" stroke={ink} strokeWidth="4"/>
    <path d="M0 244h360" stroke="#ffce74" strokeWidth="11"/>
    <path d="M13 308l9-62q1-6 9-6h298q8 0 9 6l9 62Z" fill={mint} stroke={ink} strokeWidth="12"/>
    <path d="M13 308l9-62q1-6 9-6h298q8 0 9 6l9 62Z" fill={cream} stroke={mint} strokeWidth="5"/>
    <path d="M22 304l9-60h298l9 60Z" fill={`url(#${checks})`}/>
    <path d="M15 312h330" stroke={ink} strokeWidth="6"/>
    {[70,180,290].map(x=><ellipse key={x} cx={x} cy="282" rx="43" ry="10" fill="#bb645d" opacity=".28"/>)}
  </>;
}

function Snack({food,bites}:{food:Food;bites:number}) {
  const cut=useId();
  return <svg viewBox="0 0 100 100" stroke={ink} strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <defs>
      <mask id={cut} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
        <rect width="100" height="100" fill="white" stroke="none"/>
        {bites>0 && food<2 && <g fill="black" stroke="none" transform={`translate(${food===0?bites===1?0:32:20} 0)`}>
          <path d="M-40 0h72v28q15 8 3 19q12 8 0 18q8 16-9 18v17h-66Z"/>
        </g>}
      </mask>
    </defs>
    <g mask={`url(#${cut})`}>
      {food===0?<g>
        <path d="M4 68Q7 20 42 21Q76 21 86 65L18 78Z" fill={gold}/>
        <path d="M7 69q-8-15 4-18q-5-15 10-15q-1-14 15-10q9-12 18 1q19-9 20 9q17-2 14 15l-5 15Z" fill="#72ce58"/>
        <path d="M12 68q0-15 11-14q-6-15 8-15q5-16 19-6q22-10 28 10v23Z" fill="#bc5438" stroke="#663331"/>
        <path d="m20 47 11-4 4 11-12 3zm38-18 11 2-2 10-11-3z" fill="#ff524b" stroke="#922e2a" strokeWidth="2"/>
        <path d="m20 33 8 2m10 9 5-6m25-9 1 1" stroke="white" strokeWidth="4"/>
        <path d="M5 67q12 6 15-4q2-28 34-28q35 0 42 35q1 7-8 7H18Q5 77 5 67Z" fill="#ffcc50"/>
        <path d="M30 57q7-16 25-16" fill="none" stroke="#fff1a5" strokeWidth="5"/>
        <path d="M25 71h62" stroke="#f69b32" strokeWidth="5"/>
        <path d="m44 59 2 2m16-11 2-1m9 11h2m-17 5h1m-29-1h1" stroke="#ce7a30"/>
      </g>:food===1?<g transform="rotate(-23 50 53)">
        <rect x="5" y="39" width="90" height="28" rx="10" fill="#e77028"/>
        <path d="M11 45H87M11 54H90M14 62H88" stroke="#ffbf4f" strokeWidth="5"/>
        <path d="M14 49H88M15 58H90" stroke="#b24a27" strokeWidth="2.5"/>
        <path d="M9 57h77m-72-13h76" stroke={cream} strokeDasharray="1 8 1 12" strokeWidth="2"/>
        <path d="M53 35h39q6 0 6 7v22q0 7-6 7H53l6-9-6-10 6-10Z" fill={cream}/>
        <path d="M69 37v32m14-32v32" stroke={red} strokeWidth="9" strokeLinecap="butt"/>
      </g>:<g>
        <path d="M23 30h55L69 88H32Z" fill="#d1fcff"/>
        <path d={bites?'M30 59h41l-5 26H35Z':'M27 39h47l-8 46H35Z'} fill="#ff5675" stroke="none"/>
        <path d="M56 68l4-49-21-9" strokeWidth="8" fill="none"/>
        <path d="M56 68l4-49-21-9" strokeWidth="4" stroke={mint} fill="none"/>
        <path d="M33 41l13 4-4 12-11-4zm20 19 12-4 3 11-12 3z" fill="white" opacity=".55" stroke="none"/>
        <rect x="19" y="27" width="63" height="9" rx="4.5" fill="white"/>
        <circle cx="30" cy="30" r="15" fill="#a6eb62"/>
        <path d="M30 20v20m-9-10h18m-16-7 14 14m0-14L23 37" stroke="#ffffbb" strokeWidth="2"/>
        <path d="M40 68v8" stroke="white" strokeWidth="4"/>
      </g>}
    </g>
  </svg>;
}

function Burst({won,sip}:{won:boolean;sip:boolean}) {
  const n=won?32:13;
  return <svg className={s.burst} viewBox="0 0 360 320" aria-hidden="true">
    {Array.from({length:n},(_,i)=>
      <g key={i} transform={`translate(180 162) rotate(${i*360/n}) scale(${(won?1.85:1)*(.7+i%4*.15)})`}>
        {sip&&!won?<circle className={s.crumb} cy="-43" r="4" stroke="white" strokeWidth="1.5" fill="#36caff"/>:
        <path className={s.crumb} d={won?'M-3-43l3-7 3 7 6 2-6 2-3 7-3-7-6-2z':'M-3-43l8-3-1 7-6 1Z'}
          fill={[mint,gold,cream,red][i%4]} stroke={ink} strokeWidth="1.5"/>}
      </g>)}
  </svg>;
}

type Drag={food:Food; x:number; y:number; startX:number; startY:number; pointer:number};
type Meal={food:Food; step:'lift'|'chew'};
const xHome=(i:Food)=>70+110*i;
const yHome=258;
const mouthDistance=(x:number,y:number)=>Math.hypot(x-180,(y-165)*1.1);

export default function Lunch(props:Props) {
  return <Break key={props.seed} {...props}/>;
}

function Break({seed,initial,onChange,onExit,onWin,onFeedback}:Props) {
  const [game,setGame]=useState(()=>restoreLunch(seed,initial));
  const [running,run]=useState(0);
  const [drag,setDrag]=useState<Drag|null>(null);
  const [meal,setMeal]=useState<Meal|null>(null);
  const [warning,warn]=useState(false);
  const latest=useRef(game), busy=useRef(false), sent=useRef(false), timer=useRef(0);
  const host=useRef<HTMLDivElement>(null), stage=useRef<HTMLDivElement>(null);
  const heading=useId();
  const {plan,served,eaten}=game;
  const solved=lunchSolved(game);
  const count=eaten.reduce((sum,n)=>sum+n,0);
  const energy=count+' / 7';
  const {griddle,blender,limit,watts,ready}=cartPower(seed,running||plan);
  const over=watts>limit;
  const distance=drag?mouthDistance(drag.x,drag.y):Infinity;
  const near=distance<58;
  // Keep the face visible under a fingertip. Slide the snack to the lips on release.
  const reach=Math.max(0,1-distance/70);
  const chewing=meal?.step==='chew';
  const held=drag?.food??meal?.food;
  const gaze=drag?Math.max(-5,Math.min(5,(drag.x-180)/18)):0;
  const text=solved?'Full energy!':chewing?cheers[meal.food][eaten[meal.food]-1]:
    near?'Let go!':served?'Drag a snack to the mouth, or tap it.':
    running?(running===1?'Grilling the taco…':'Blending agua fresca…'):
    over?`Over by ${watts-limit} W. Switch one off.`:
    ready?`${limit-watts} W left. Run them one at a time.`:'Pick a machine to run first.';
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  useEffect(()=>{
    const dialog=host.current;
    if (!dialog) return;
    if (solved) dialog.querySelector<HTMLButtonElement>('[data-continue]')?.focus();
    else if (served) dialog.querySelector<HTMLButtonElement>('[data-food]')?.focus({preventScroll:true});
    else dialog.focus({preventScroll:true});
  },[served,solved]);

  function commit(move:LunchMove) {
    const next=moveLunch(latest.current,move);
    if (next===latest.current) return;
    latest.current=next;
    setGame(next);
    try {onChange(JSON.stringify(next),lunchSolved(next));warn(false);}
    catch {warn(true);}
    onFeedback?.(lunchSolved(next)?'perfect':move.kind==='serve'?'boost':move.kind==='bite'&&move.food===2?'light':'chip');
  }

  function cook() {
    if (busy.current||!ready||served) return;
    host.current?.focus({preventScroll:true});
    busy.current=true;run(plan);
    onFeedback?.('start');
    timer.current=window.setTimeout(()=>{
      run(plan===1?2:1);onFeedback?.('light');
      timer.current=window.setTimeout(()=>{
        busy.current=false;run(0);commit({kind:'serve'});
      },720);
    },720);
  }

  function eat(food:Food) {
    if (!served || busy.current || eaten[food]===portions[food]) return;
    busy.current=true;
    setMeal({food,step:'lift'});
    timer.current=window.setTimeout(()=>{
      const refocus=document.activeElement===stage.current?.querySelector(`[data-food="${food}"]`) && eaten[food]+1===portions[food];
      commit({kind:'bite',food});
      setMeal({food,step:'chew'});
      timer.current=window.setTimeout(()=>{
        setMeal(null);
        busy.current=false;
        if (refocus && document.activeElement===document.body)
          stage.current?.querySelector<HTMLButtonElement>('[data-food]')?.focus({preventScroll:true});
      },460);
    },220);
  }
  function grab(e:PointerEvent<HTMLButtonElement>,food:Food) {
    if (e.button!==0||!e.isPrimary||busy.current||drag||!served) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({food,startX:e.clientX,startY:e.clientY,x:xHome(food),y:yHome,pointer:e.pointerId});
  }
  function carry(e:PointerEvent<HTMLButtonElement>,release=false) {
    if (!drag || drag.pointer!==e.pointerId || !stage.current) return;
    const rect=stage.current.getBoundingClientRect();
    const x=(e.clientX-rect.left)*360/rect.width, y=(e.clientY-rect.top)*320/rect.height;
    if (!release) {setDrag({...drag,x,y});return;}
    setDrag(null);
    if (mouthDistance(x,y)<58 || Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<10) eat(drag.food);
  }
  function keys(e:KeyboardEvent<HTMLDivElement>) {
    e.stopPropagation();
    if (e.ctrlKey||e.altKey||e.metaKey) return;
    if (e.key==='Escape') {e.preventDefault();onExit();return;}
    if (e.key==='Tab') {
      const items=e.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled');
      const first=items[0],last=items[items.length-1];
      if (e.shiftKey && (e.target===first||e.target===host.current)) {e.preventDefault();last.focus();}
      else if (!e.shiftKey && e.target===last) {e.preventDefault();first.focus();}
    }
    if (e.repeat||busy.current||drag||solved) return;
    if (served && /^[123]$/.test(e.key)) eat(foods[Number(e.key)-1]);
    else if (!served && /^[12]$/.test(e.key)) commit({kind:'toggle',machine:e.key==='1'?1:2});
    else if (e.target===host.current && e.key==='Enter') cook();
  }

  return <div ref={host} className={s.lunch} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={heading} onKeyDown={keys}>
    <div className={s.panel}>
      <div className={s.header}>
        <h2 id={heading}>Taco Break</h2>
        <button type="button" onClick={onExit} aria-label="Exit Taco Break"><X size={22}/></button>
      </div>
      <div className={s.stage} ref={stage}>
        <svg className={s.art} viewBox="0 0 360 320" aria-hidden="true">
          <Cart/>
          <Electrician open={!!near||meal?.step==='lift'} chewing={chewing} sipping={held===2} done={solved} gaze={gaze}/>
          <Board/>
        </svg>
        {foods.map(i=>{
          const lift=meal?.food===i && meal.step==='lift', held=drag?.food===i;
          const lip=i===2?190:211-eaten[i]*26;
          const x=held?drag.x+(lip-180)*reach:lift?lip:xHome(i);
          const y=held?drag.y+(i===2?44:26)*reach:lift?i===2?196:164:yHome;
          const left=portions[i]-eaten[i];
          return left?<button key={i} type="button" className={s.snack} data-food={i}
            data-active={held?'drag':lift?'lift':running===(i===0?1:i===2?2:-1)?'cook':'rest'}
            style={{left:(x-50)/3.6+'%',top:(y-50)/3.2+'%'}}
            aria-label={`${i===2?'Sip':'Eat'} ${names[i]}, ${left} ${i===2?'sip':'bite'}${left===1?'':'s'} left. Key ${i+1}`}
            disabled={!served} onPointerDown={e=>grab(e,i)} onPointerMove={e=>carry(e)}
            onPointerUp={e=>carry(e,true)} onLostPointerCapture={()=>setDrag(null)}
            onClick={e=>{if (e.detail===0 && !drag) eat(i);}}>
            <Snack food={i} bites={eaten[i]}/>
          </button>:null;
        })}
        {(chewing||solved)&&<Burst won={solved} sip={held===2}/>}
        {(chewing||near||solved)&&<b className={s.callout}>{solved?'¡Bravo!':text}</b>}
      </div>
      <div className={s.controls}>
        {served?<div className={s.fuel}>
          <div className={s.line}><b><Zap size={18} fill="currentColor"/> Energy</b><strong>{energy}</strong></div>
          <div className={s.meter} aria-hidden="true">{Array.from({length:7},(_,i)=><i key={i} data-full={i<count}/>)}</div>
          <p role="status">{text}</p>
          {solved?<button type="button" className={s.go} data-continue onClick={()=>{if(!sent.current){sent.current=true;onWin();}}}>
            Continue <ArrowRight size={19}/>
          </button>:<div className={s.labels}>
            {foods.map(i=><button key={i} type="button" disabled={eaten[i]===portions[i]} aria-keyshortcuts={String(i+1)} onClick={()=>eat(i)}>
              {eaten[i]===portions[i]?<Check size={18}/>:names[i]}
              <span>{eaten[i]===portions[i]?'Done':(i===2?'Sip':'Bite')+' · '+(i+1)}</span>
            </button>)}
          </div>}
        </div>:<>
          <div className={s.line}><b>{running?'Cart draw':'Cart simulator'}</b><strong>{watts} / {limit} W</strong></div>
          <div className={s.track} data-over={over}>
            <i style={{width:watts/(griddle+blender)*100+'%'}}/>
            <span style={{left:limit/(griddle+blender)*100+'%'}}/>
          </div>
          <p role="status">{text}</p>
          <div className={s.switches}>
            {([1,2] as const).map(machine=>{
              const active=!!((running||plan)&machine);
              return <button key={machine} type="button" aria-pressed={active} disabled={!!running}
                aria-keyshortcuts={String(machine)} onClick={()=>commit({kind:'toggle',machine})}>
                {machine===1?<Flame size={19}/>:<CupSoda size={19}/>}
                <span>{machine===1?'Griddle':'Blender'}<small>{machine===1?griddle:blender} W</small></span>
                <em>{active?'On':'Off'}</em>
              </button>;
            })}
          </div>
          <button type="button" className={s.go} onClick={cook} disabled={!ready||!!running}>
            {running?'Making lunch…':ready?plan===1?'Grill first, then blend':'Blend first, then grill':'Pick one to start'}
            {ready&&!running&&<ArrowRight size={19}/>}
          </button>
        </>}
        {warning&&<small role="alert">Couldn’t save progress.</small>}
      </div>
    </div>
  </div>;
}
