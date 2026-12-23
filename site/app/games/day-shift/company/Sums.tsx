'use client';
// Two paper-and-pencil steps: the load calculation and the 30-day study.
import {useMemo,useState} from 'react';
import {Check,X} from 'lucide-react';
import type {Step} from './jobs';
import type {Result} from '../bench/bench';
import s from './ops.module.css';

type Load={name:string;va:number;note:string;skip?:boolean;full?:boolean};
const homes:Record<string,{panel:number;loads:Load[];choose?:number[]}>={
 dryer:{panel:100,loads:[{name:'Lights and outlets',va:4500,note:'1,500 square feet, 3 VA each'},{name:'Kitchen counter circuits',va:3000,note:'Two circuits, 1,500 VA each'},{name:'The cat',va:0,note:'Generates static. Uses none.',skip:true},{name:'Laundry circuit',va:1500,note:'One circuit'},{name:'Dishwasher',va:1200,note:'It’s on the nameplate'},{name:'New dryer',va:5000,note:'The reason we’re here'},{name:'Flashlight',va:0,note:'Runs on batteries. And hope.',skip:true},{name:'Air conditioner',va:3800,note:'Cooling counts in full',full:true}]},
 ev:{panel:200,loads:[{name:'Lights and outlets',va:6000,note:'2,000 square feet, 3 VA each'},{name:'Kitchen counter circuits',va:3000,note:'Two circuits'},{name:'Garden gnome',va:0,note:'Not on the grid',skip:true},{name:'Electric range',va:8000,note:'It’s on the nameplate'},{name:'Laundry and dryer',va:6500,note:'Washer circuit plus dryer'},{name:'Dishwasher',va:1200,note:'It’s on the nameplate'},{name:'Air conditioner',va:5000,note:'Cooling counts in full',full:true},{name:'Gas water heater',va:0,note:'It burns gas, not amps',skip:true},{name:'Car charger',va:7680,note:'32 amps at 240 volts, counted in full',full:true}]},
 service:{panel:0,choose:[100,125,200],loads:[{name:'Lights and outlets',va:6600,note:'2,200 square feet, 3 VA each'},{name:'Kitchen counter circuits',va:3000,note:'Two circuits'},{name:'Electric range',va:12000,note:'It’s a big one'},{name:'Water heater',va:4500,note:'Electric'},{name:'Lawn flamingo',va:0,note:'Decorative',skip:true},{name:'Laundry and dryer',va:6500,note:'Washer circuit plus dryer'},{name:'Dishwasher',va:1200,note:'It’s on the nameplate'},{name:'Heat pump',va:7200,note:'Heating counts in full',full:true},{name:'Future car charger',va:7680,note:'Dev says “someday.” Plan for someday.',full:true}]}};
export function amps(list:{va:number;full?:boolean}[]){
 const part=list.filter(l=>!l.full).reduce((n,l)=>n+l.va,0),full=list.filter(l=>l.full).reduce((n,l)=>n+l.va,0),first=Math.min(10000,part),rest=(part-first)*.4;
 return {first,rest,full,total:first+rest+full,amps:Math.round((first+rest+full)/240)};
}
export function LoadCalc({step,done,sfx}:{step:Step;done:(r:Result)=>void;sfx:(ok:boolean)=>void}){
 const home=homes[step.what??'dryer'];const [i,setI]=useState(0),[miss,setMiss]=useState(0),[say,setSay]=useState(''),[pick,setPick]=useState<string|null>(null);
 const list=home.loads,l=list[i],counted=list.slice(0,i).filter(x=>!x.skip),r=amps(counted);
 const answer=(count:boolean)=>{const ok=count!==!!l.skip;sfx(ok);if(!ok)setMiss(miss+1);setSay(ok?(l.skip?'Right. That uses no power from the panel.':'Counted.'):l.skip?'That one doesn’t use power from the panel.':'That one counts. It’s in now.');setI(i+1);};
 const options=home.choose?home.choose.map(a=>({label:a+' amps',ok:a>=r.amps&&(home.choose!.find(b=>b>=r.amps)===a)})):[{label:'It fits',ok:r.amps<=home.panel},{label:'Not enough room',ok:r.amps>home.panel}];
 return <div className={s.sheet} role="dialog" aria-modal="true" aria-label="Load calculation">
  <h2 className="sc-display">Load calculation</h2>
  {l?<><p className={s.muted}>Does it draw power from this panel? {i+1} of {list.length}</p>
   <div className={s.loadcard} key={i}><b>{l.name}</b><span>{l.note}</span>{l.va>0&&<em>{l.va.toLocaleString()} VA</em>}</div>
   <div className={s.two}><button onClick={()=>answer(false)}><X size={18}/>Skip it</button><button className={s.primary} onClick={()=>answer(true)}><Check size={18}/>Count it</button></div>
   <p className={s.status} role="status">{say}</p></>:
  <><table className={s.sum}><tbody>
    <tr><td>First 10,000 VA, counted in full</td><td>{r.first.toLocaleString()}</td></tr><tr><td>The rest, at 40 percent</td><td>{Math.round(r.rest).toLocaleString()}</td></tr><tr><td>Heating, cooling and charging, in full</td><td>{r.full.toLocaleString()}</td></tr>
    <tr><th>Total ÷ 240 volts</th><th>{r.amps} amps</th></tr></tbody></table>
   <p className={s.muted}>Nobody runs everything at once. That’s why the rest counts at 40 percent.</p>
   {home.panel>0&&<div className={s.meterbar} aria-label={r.amps+' of '+home.panel+' amps'}><i style={{width:Math.min(100,100*r.amps/home.panel)+'%'}}/><span>{r.amps} of {home.panel} A</span></div>}
   <p><b>{home.choose?'What size service does this house need?':'So, does it fit?'}</b></p>
   <div className={s.two}>{options.map(o=><button key={o.label} disabled={pick!==null} data-pick={pick===o.label?(o.ok?'yes':'no'):undefined} onClick={()=>{sfx(o.ok);setPick(o.label);setTimeout(()=>{if(o.ok)done({score:Math.max(.4,1-miss*.12),faults:[]});else{setMiss(miss+1);setPick(null);}},1100);}}>{o.label}</button>)}</div>
   <p className={s.status} role="status">{pick?options.find(o=>o.label===pick)!.ok?'The math agrees with you.':'Look at the total again.':''}</p></>}
 </div>;
}
export function Demand({done,sfx}:{done:(r:Result)=>void;sfx:(ok:boolean)=>void}){
 const days=useMemo(()=>{const top=6+Math.floor(Math.random()*20),peak=164+Math.floor(Math.random()*9)*4;return Array.from({length:30},(_,i)=>i===top?peak:Math.round((i%7>4?70:112)+Math.random()*34));},[]);
 const peak=Math.max(...days),scaled=Math.round(peak*1.25),add=92;const [stage,setStage]=useState(0),[miss,setMiss]=useState(0),[say,setSay]=useState('Tap the highest 15-minute reading of the month.');
 const go=(ok:boolean,yes:string,no:string)=>{sfx(ok);setSay(ok?yes:no);if(ok)setStage(stage+1);else setMiss(miss+1);if(ok&&stage===2)setTimeout(()=>done({score:Math.max(.4,1-miss*.12),faults:[]}),1500);};
 return <div className={s.sheet} role="dialog" aria-modal="true" aria-label="Thirty day load study">
  <h2 className="sc-display">30 days later</h2><p className={s.muted}>Highest 15-minute demand, each day, in amps</p>
  <div className={s.chart} role="group" aria-label="Daily peaks">{days.map((d,i)=><button key={i} aria-label={'Day '+(i+1)+', '+d+' amps'} disabled={stage>0} data-top={stage>0&&d===peak} onClick={()=>go(d===peak,'Day '+(i+1)+': '+peak+' amps. That’s your peak.',d+' amps. There’s a taller one.')}><i style={{height:100*d/210+'%'}}/></button>)}</div>
  {stage>=1&&<p><b>{peak} amps, times…</b></p>}
  {stage===1&&<div className={s.two}>{[['50%',false],['125%',true],['200%',false]].map(([l,ok])=><button key={l as string} onClick={()=>go(ok as boolean,peak+' × 1.25 = '+scaled+' amps.','That’s not the rule. The code leaves a cushion of a quarter.')}>{l as string}</button>)}</div>}
  {stage>=2&&<><table className={s.sum}><tbody><tr><td>Peak × 125 percent</td><td>{scaled} A</td></tr><tr><td>Four car chargers, with their own 125 percent</td><td>{add} A</td></tr><tr><th>Together, on a 400 amp board</th><th>{scaled+add} A</th></tr></tbody></table>
   {stage===2&&<div className={s.two}><button onClick={()=>go(true,'Plenty of room. No $180,000 upgrade.','')}>There’s room</button><button onClick={()=>go(false,'','Compare it with 400 again.')}>It needs a new service</button></div>}</>}
  <p className={s.status} role="status">{say}</p>
 </div>;
}
