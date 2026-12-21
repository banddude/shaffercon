// A fictional signal tracer. Readings are pulse counts in Pip's toy data bus.
export const systems=['Door chime','Twin beacons','Roller drive'];
export const letters='ABCDEF';
const channels=[[0,1,2,5,4,3]];
const split=[[0,1,2],[3,4,5]];
export const buses=(stage:number)=>stage===1?split:channels;
export const contactPattern=(code:number)=>Array.from({length:6},(_,i)=>!!(code&(1<<i)));
const sockets=[7,11,13,14,21,22,25,26,28,35,37,38,41,42,44,49,50,52,56];
const has=(mask:number,i:number)=>(mask&(1<<i))!==0;
export type Trouble={
  seed:number; stage:number; fixed:number; seen:number; selected:number;
  probes:number; misses:number; hints:number; hint:boolean; wrong:number;
};
const fresh=(seed:number):Trouble=>({seed,stage:0,fixed:0,seen:0,selected:-1,probes:0,misses:0,hints:0,hint:false,wrong:-1});
export function configuration(seed:number,stage:number){
  let n=(seed^Math.imul(stage+73,0x9e3779b1))>>>0;
  function pick(limit:number){
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    return Math.floor(n/4294967296*limit);
  }
  // The final fault is masked by the earlier one until the first repair.
  const faulty=stage===2?[channels[0][pick(3)],channels[0][3+pick(3)]]:[pick(6)];
  const available=sockets.slice();
  const parts=Array.from({length:6},()=>available.splice(pick(available.length),1)[0]);
  const spares=parts.map(code=>{
    const choices=available.slice();
    const tray=[choices.splice(pick(choices.length),1)[0],choices.splice(pick(choices.length),1)[0]];
    tray.splice(pick(3),0,code);
    return tray;
  });
  return {faulty,parts,spares};
}
export function inspect(state:Trouble){
  const {stage,seed,fixed,selected,seen}=state;
  const {parts,faulty,spares}=configuration(seed,stage);
  const readings=Array.from({length:6},(_,i)=>({input:3,output:3,known:has(seen,i),repaired:has(fixed,i)}));
  let target=-1;
  const outputs=buses(stage).map(bus=>{
    let pulses=3;
    for(const i of bus){
      readings[i].input=pulses;
      if(faulty.includes(i)&&!has(fixed,i)){
        if(target===-1)target=i;
        pulses=(stage===2&&i===faulty[0])?1:0;
      }
      readings[i].output=pulses;
    }
    return pulses;
  });
  const done=target===-1;
  const chosen=readings[selected];
  const replace=!!chosen&&chosen.input===3&&chosen.output!==3;
  const choices=replace?spares[selected]:[];
  const answer=choices.indexOf(parts[selected]);
  return {readings,outputs,done,target,replace,choices,answer,parts,solved:done&&stage===2};
}
export function readTrouble(seed:number,initial?:string):Trouble{
  const empty=fresh(seed);
  if(!initial||initial.length>1024)return empty;
  try{
    const saved=JSON.parse(initial);
    if(!saved||saved.seed!==seed||typeof saved.hint!=='boolean')return empty;
    const {stage,fixed,seen,selected,probes,misses,hints,hint,wrong}=saved;
    const valid=(n:number,min=0,max=999999)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
    if(!valid(stage,0,2)||!valid(fixed,0,63)||!valid(seen,0,63)||!valid(selected,-1,5)||
      !valid(probes)||!valid(misses)||!valid(hints)||!valid(wrong,-1,2))return empty;
    const {faulty}=configuration(seed,stage);
    if(fixed!==0&&fixed!==(1<<faulty[0])&&fixed!==faulty.reduce((n,i)=>n|(1<<i),0))return empty;
    if(selected>=0&&!has(seen,selected))return empty;
    const state={seed,stage,fixed,seen,selected,probes,misses,hints,hint,wrong};
    const view=inspect(state);
    if(wrong!==-1&&(!view.replace||wrong===view.answer))return empty;
    if(view.done&&(hint||selected!==-1))return empty;
    return state;
  }catch{return empty;}
}
export type TroubleMove={kind:'test'|'fit';index:number}|{kind:'hint'}|{kind:'next'};
export function move(state:Trouble,action:TroubleMove):Trouble{
  const view=inspect(state);
  const add=(n:number)=>Math.min(999999,n+1);
  if(view.done){
    if(view.solved||action.kind!=='next')return state;
    return {...state,stage:state.stage+1,fixed:0,seen:0,selected:-1,wrong:-1,hint:false};
  }
  if(action.kind==='hint'){
    return state.hint?state:{...state,hint:true,hints:add(state.hints)};
  }
  if(action.kind==='next'||!Number.isInteger(action.index)||action.index<0)return state;
  const {index}=action;
  if(action.kind==='test'){
    if(index>5)return state;
    return {...state,selected:index,seen:state.seen|(1<<index),probes:add(state.probes),wrong:-1,hint:false};
  }
  if(!view.replace||index>2)return state;
  if(index!==view.answer)return {...state,wrong:index,misses:add(state.misses),hint:false};
  // Downstream measurements can become stale after a swap. Clear them all.
  return {...state,fixed:state.fixed|(1<<state.selected),selected:-1,wrong:-1,hint:false,seen:0};
}
