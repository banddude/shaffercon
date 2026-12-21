// Each row is an independent parallel branch of the same ideal 12 V source.
// Four equal resistive lamps in series. A section can also contain a gap or
// extra series resistance. The virtual meter reads relative to the left rail.
export const lamps='ABCDEFGH';
type Fault='gap'|'drag'|'clear';
type Branch={fault:Fault; index:number; extra:number};
export function layoutSwitch(seed:number,stage:number):Branch[] {
  let n=(Math.imul(seed,2654435761)^Math.imul(stage+1,0x9e3779b9))>>>0;
  function pick(count:number) {
    n=(Math.imul(1664525,n)+1013904223)>>>0;
    return Math.floor(n*count/4294967296);
  }
  const gap:Branch={fault:'gap',index:pick(4),extra:0};
  const drag:Branch={fault:'drag',index:pick(4),extra:stage===1?2:8};
  const clear:Branch={fault:'clear',index:-1,extra:0};
  if(stage===0) return [gap];
  const rows=stage===1?[drag,clear]:[drag,gap];
  return pick(2)?rows:rows.reverse();
}

export type SwitchState={
  seed:number; stage:number; seen:number; fixed:number; ruledOut:number;
  hint:boolean; stars:number; log:string;
};
export type SwitchMove={kind:'probe'|'lamp';index:number}|{kind:'hint'|'next'};
const empty=(seed:number):SwitchState=>({seed,stage:0,seen:0,fixed:0,ruledOut:0,hint:false,stars:0,log:''});
const has=(mask:number,index:number)=>!!(mask&(1<<index));
export function inspectSwitch(state:SwitchState) {
  const {stage,seen,fixed,ruledOut,hint}=state;
  const rows=layoutSwitch(state.seed,stage).map((branch,row)=>{
    const repaired=has(fixed,row);
    const fault=repaired?'clear':branch.fault;
    const extra=fault==='drag'?branch.extra:0;
    // Set R_lamp to one unit. V_lamp = I * R_lamp, with zero current at a gap.
    const lampVolts=fault==='gap'?0:12/(4+extra);
    const volts=[0];
    for(let i=0;i<4;i++){
      const extraDrop=i!==branch.index?0:fault==='gap'?12:lampVolts*extra;
      volts.push(volts[i]+lampVolts+extraDrop);
    }
    const posts=volts.map((v,i)=>i===0||i===4||repaired||has(seen,row*3+i-1)?v:null);
    const drops=volts.slice(1).map((v,i)=>posts[i]===null||posts[i+1]===null?null:v-volts[i]);
    return {fault,repaired,posts,drops,lampVolts,index:branch.index};
  });
  const probes=Array.from({length:6},(_,i)=>has(seen,i)).filter(Boolean).length;
  const par=stage===2?4:2;
  const done=rows.every(row=>row.fault==='clear');
  const perfect=probes<=par&&!hint&&!ruledOut;
  return {rows,probes,par,done,perfect,stars:state.stars+Number(done&&perfect)};
}
export const switchSolved=(state:SwitchState)=>state.stage===2&&inspectSwitch(state).done;

export function moveSwitch(state:SwitchState,action:SwitchMove):SwitchState {
  const {rows,done,stars}=inspectSwitch(state);
  if(done){
    if(action.kind!=='next'||state.stage===2)return state;
    return {...empty(state.seed),stage:state.stage+1,stars,log:state.log+'>'};
  }
  if(action.kind==='hint')return state.hint?state:{...state,hint:true,log:state.log+'?'};
  if(!('index' in action)||!Number.isInteger(action.index)||action.index<0)return state;
  const {index}=action;
  if(action.kind==='probe'){
    const row=rows[Math.floor(index/3)];
    if(!row||row.posts[index%3+1]!==null)return state;
    return {...state,seen:state.seen|(1<<index),log:state.log+(index+1)};
  }
  const r=Math.floor(index/4),row=rows[r];
  if(!row||row.repaired||row.drops[index%4]===null||has(state.ruledOut,index))return state;
  const log=state.log+lamps[index];
  return row.index===index%4?{...state,fixed:state.fixed|(1<<r),log}:
    {...state,ruledOut:state.ruledOut|(1<<index),log};
}

// Each post, lamp and hint can appear only once per round. Replaying this
// bounded record also verifies that each repair had supporting measurements.
export function restoreSwitch(seed:number,initial?:string):SwitchState {
  const fresh=empty(seed);
  if(!initial||initial.length>512)return fresh;
  try{
    const saved=JSON.parse(initial);
    if(saved.seed!==seed||typeof saved.log!=='string'||saved.log.length>47)return fresh;
    let state=fresh;
    for(const token of saved.log){
      const next=moveSwitch(state,token==='>'?{kind:'next'}:token==='?'?{kind:'hint'}:
        /^[1-6]$/.test(token)?{kind:'probe',index:Number(token)-1}:{kind:'lamp',index:lamps.indexOf(token)});
      if(next===state)return fresh;
      state=next;
    }
    return state;
  }catch{return fresh;}
}
