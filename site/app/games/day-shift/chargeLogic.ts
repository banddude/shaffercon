// Each tick is one simulated minute. A block draws 30 kW, exactly 0.5 kWh
// per minute at the meter. A vehicle disconnects upon reaching its request.
export type Bay = {
  name:string; target:number; due:number; limit:number;
  kw:number; kwh:number; leftAt:number|null;
};
export type Charge = {
  seed:number; wave:number; fleet:Bay[]; points:number; history:string[];
  minute:number; fast:boolean;
};
export type Dispatch = {kind:'raise'|'lower'; index:number} |
  {kind:'tick'|'step'|'speed'|'retry'|'next'};
export const districts = ['Echo Park','Venice','Downtown'];
export const load = (s:Charge) => s.fleet.reduce((n,b)=>n+b.kw,0);
export const capacity = (s:Charge) => s.wave===2 && s.minute>=8 && s.minute<14 ? 60 : 90;
export const missed = (s:Charge) => s.fleet.find(b=>b.leftAt===null && s.minute>=b.due);
export const cleared = (s:Charge) => s.fleet.every(b=>b.leftAt!==null);
export const chargeSolved = (s:Charge) => s.wave===2 && cleared(s);
export const headroom = (s:Charge,b:Bay) => b.due-s.minute-(b.target-b.kwh)*60/b.limit;
export const bonus = (b:Bay) => b.leftAt===null?0:100+10*(b.due-b.leftAt);

function lineup(seed:number,wave:number) {
  let x=Math.imul(seed ^ 0x1ac72,2654435761) + wave*18771;
  function pick(n:number) {
    x=(Math.imul(x,1664525)+1013904223)>>>0;
    return Math.floor(x*n/4294967296);
  }
  const first=10+(wave?2:0)+pick(3), second=10+wave*2+pick(3), third=10+wave*2+pick(2);
  // In wave 3 the depot uses one block during minutes 8–14. A full-speed
  // first car and four kWh to the second before that dip leave a feasible
  // handoff at minute 14, with two or more minutes to spare on every car.
  const targets=[first,second,third];
  const deadlines=[
    [first+6,second+15,third+22],
    [first+4,first+second+3,2*third+8],
    [first+2,14+second-4+2,Math.ceil(14+(second-4)/2+third)+2],
  ][wave];
  const names=['Cab','Van','Sport'];
  return targets.map((target,i):Bay=>({
    name:names.splice(pick(names.length),1)[0], target, due:deadlines[i],
    limit:wave===1 && i===2?30:60, kw:30, kwh:0, leftAt:null,
  })).sort((a,b)=>['Cab','Van','Sport'].indexOf(a.name)-['Cab','Van','Sport'].indexOf(b.name));
}

function start(seed:number,wave=0,points=0,history=[''],fast=false):Charge {
  return {seed,wave,points,history,fast,fleet:lineup(seed,wave),minute:0};
}

// When the depot is full, take one block from the other vehicle with the
// most time to spare at its maximum rate. The same rule handles the peak.
export function donor(s:Charge,except=-1) {
  const others=s.fleet.filter((b,i)=>b.kw>0 && i!==except);
  return others.sort((a,b)=>headroom(s,b)-headroom(s,a) || b.due-a.due)[0];
}
function assign(s:Charge,kw:number[]) {
  return {...s,fleet:s.fleet.map((b,i)=>({...b,kw:kw[i]}))};
}
const encode = (s:Charge) => s.fleet.reduce((v,b)=>v*3+b.kw/30,0).toString(27);
function tick(s:Charge):Charge {
  if(cleared(s)||missed(s)) return s;
  const minute=s.minute+1;
  let points=s.points;
  const fleet=s.fleet.map(b=>{
    if(!b.kw) return {...b};
    const kwh=Math.min(b.target,b.kwh+b.kw/60);
    if(kwh<b.target) return {...b,kwh};
    const done={...b,kwh,kw:0,leftAt:minute};
    points+=bonus(done);
    return done;
  });
  const history=s.history.slice();
  history[s.wave]+=encode(s);
  const next={...s,fleet,minute,history,points};
  if(load(next)>capacity(next)) donor(next).kw-=30;
  return next;
}
export function dispatch(s:Charge,action:Dispatch):Charge {
  if(action.kind==='next' && cleared(s) && !chargeSolved(s))
    return start(s.seed,s.wave+1,s.points,[...s.history,''],s.fast);
  if(action.kind==='retry' && !cleared(s))
    return start(s.seed,s.wave,s.points-s.fleet.reduce((v,b)=>v+bonus(b),0),[...s.history.slice(0,s.wave),''],s.fast);
  if(cleared(s)||missed(s)) return s;
  if(action.kind==='speed') return {...s,fast:!s.fast};
  if(action.kind==='tick') return tick(s);
  if(action.kind==='step') return tick(tick(s));
  if(action.kind!=='raise' && action.kind!=='lower') return s;
  const i=action.index,b=s.fleet[i];
  if(!Number.isInteger(i)||!b||b.leftAt!==null) return s;
  const kw=s.fleet.map(b=>b.kw);
  kw[i]+=action.kind==='raise'?30:-30;
  if(kw[i]<0||kw[i]>b.limit) return s;
  if(action.kind==='raise' && load(s)===capacity(s)) kw[s.fleet.indexOf(donor(s,i))]-=30;
  return assign(s,kw);
}

// Replay a compact, validated record of actual power settings. A save cannot
// supply its own score, stage number, time, connections, or completed jobs.
export const saveCharge = (s:Charge) => JSON.stringify({seed:s.seed,history:s.history,kw:encode(s),fast:s.fast});
export function restoreCharge(seed:number,text?:string) {
  const fresh=start(seed);
  if(!text || text.length>512) return fresh;
  try {
    const {seed:id,history,kw,fast}=JSON.parse(text);
    if(seed!==id || !Array.isArray(history) || history.length<1 || history.length>3 ||
      typeof fast!=='boolean' || typeof kw!=='string' || kw.length!==1) return fresh;
    let s=fresh;
    function apply(code:string) {
      if(!/^[0-9a-q]$/.test(code)) return false;
      const v=parseInt(code,27);
      const next=assign(s,[Math.floor(v/9)*30,Math.floor(v/3)%3*30,v%3*30]);
      if(load(next)>capacity(s) || next.fleet.some(b=>b.kw>b.limit || b.leftAt!==null && b.kw)) return false;
      s=next;
      return true;
    }
    for(const [i,row] of history.entries()) {
      if(typeof row!=='string' || row.length>40) return fresh;
      if(i>0) {
        if(!cleared(s)) return fresh;
        s=dispatch(s,{kind:'next'});
      }
      for(const char of row) {
        if(cleared(s)||missed(s)||!apply(char)) return fresh;
        s=tick(s);
      }
    }
    if(!apply(kw)) return fresh;
    return {...s,fast};
  } catch {return fresh;}
}
