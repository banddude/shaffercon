// Planned loads in a fictional cart. Only one machine can run at a time.
export const portions = [3, 2, 2] as const;
export type Food = 0 | 1 | 2;
type LunchState = {
  seed:number;
  plan:number;
  served:boolean;
  eaten:number[];
};
export type LunchMove = {kind:'toggle'; machine:1|2} | {kind:'serve'} | {kind:'bite'; food:Food};

export function cartPower(seed:number, plan:number) {
  const n=Math.abs(Math.trunc(seed));
  const griddle=900+n%5*50, blender=400+Math.floor(n/5)%4*50;
  const limit=griddle+100+Math.floor(n/20)%4*50;
  const watts=(plan&1?griddle:0)+(plan&2?blender:0);
  return {griddle,blender,limit,watts,ready:watts>0 && watts<=limit};
}

export function lunchSolved(state:LunchState) {
  return state.served && portions.every((n,i)=>n===state.eaten[i]);
}

export function moveLunch(state:LunchState, move:LunchMove):LunchState {
  if (move.kind==='bite') {
    const i=move.food;
    if (!state.served || !(state.eaten[i]<portions[i])) return state;
    return {...state,eaten:state.eaten.map((n,j)=>j===i?n+1:n)};
  }
  if (state.served) return state;
  if (move.kind==='toggle') return {...state,plan:state.plan^move.machine};
  return cartPower(state.seed,state.plan).ready ? {...state,served:true} : state;
}

export function restoreLunch(seed:number, text?:string):LunchState {
  const fresh={seed,plan:3,served:false,eaten:[0,0,0]};
  if (!text || text.length>256) return fresh;
  try {
    const {seed:s,plan,served,eaten}=JSON.parse(text);
    if (s!==seed || ![0,1,2,3].includes(plan) || typeof served!=='boolean'
      || (served && !cartPower(seed,plan).ready)
      || !Array.isArray(eaten) || eaten.length!==portions.length
      || !portions.every((n,i)=>Number.isInteger(eaten[i]) && eaten[i]>=0 && eaten[i]<=(served?n:0))) return fresh;
    return {seed,plan,served,eaten};
  } catch { return fresh; }
}
