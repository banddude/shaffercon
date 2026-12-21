export type JobKind='marquee'|'tacos'|'skate'|'stars';
export const names={
 marquee:'Neon Encore', tacos:'Taco Rush', skate:'Sunset Session', stars:'Griffith Star Hunt'
};
export const totals={marquee:7,tacos:7,skate:3,stars:8};
export type JobState={
 kind:JobKind; seed:number; step:number; misses:number;
 trail:number[]; help:boolean; tick:number; score:number;
};

export const points=[[34,52],[114,28],[200,38],[64,111],[146,94],[216,116],[32,177],[111,174],[187,183]];
const baseEdges=[[0,1],[1,2],[3,4],[4,5],[6,7],[7,8],[0,3],[3,6],[1,4],[4,7],[2,5],[5,8]];
const diagonals=[[1,3],[1,5],[3,7],[5,7]];
const starts=[
 [0,1,2,5,8,7,4,3,6],
 [0,1,2,5,4,3,6,7,8],
 [4,1,0,3,6,7,8,5,2],
 [6,7,8,5,4,3,0,1,2],
 [8,5,2,1,0,3,6,7,4]
];

export function jobLayout(seed:number){
 let value=seed>>>0;
 const pick=(n:number)=>{
   value=(Math.imul(value,1664525)+1013904223)>>>0;
   return Math.floor(n*value/4294967296);
 };
 const chosen=starts[pick(starts.length)];
 const route=pick(2)?[...chosen].reverse():chosen;
 const edges=[...baseEdges,...diagonals.filter(()=>pick(3)!==0)];
 const order=(n:number,count:number)=>{
   const available=Array.from({length:n},(_,i)=>i);
   return Array.from({length:count},()=>available.splice(pick(available.length),1)[0]);
 };
 return {
   start:route[0],finish:route[8],edges,
   marquee:[...order(4,3),...order(4,4)],
   tacos:[...order(6,3),...order(6,4)],
   skate:[35+pick(25),63+pick(18),20+pick(30)]
 };
}
type Layout=ReturnType<typeof jobLayout>;
export function neighbors(layout:Layout,trail:number[]){
 const end=trail[trail.length-1];
 return layout.edges.filter(e=>e.includes(end)).flat()
   .filter(s=>!trail.includes(s)&&(s!==layout.finish || trail.length===8));
}
export function nextStar(layout:Layout,trail:number[]):number|undefined{
 for(const star of neighbors(layout,trail)){
   if(trail.length===8 || nextStar(layout,[...trail,star])!==undefined)return star;
 }
}

export function restore(kind:JobKind,seed:number,initial?:string):JobState{
 const layout=jobLayout(seed);
 const fresh={kind,seed,score:0,step:0,misses:0,help:false,trail:kind==='stars'?[layout.start]:[],tick:0};
 if(!initial || initial.length>600)return fresh;
 try{
   const {kind:k,seed:s,step,misses,help,trail,tick,score}=JSON.parse(initial);
   if(k!==kind || s!==seed || typeof help!=='boolean' || !Array.isArray(trail) ||
     ![step,misses,tick].every(n=>Number.isSafeInteger(n)&&n>=0) ||
     step>totals[kind] || tick>100 || (kind!=='skate'&&tick!==0))return fresh;
   if(kind==='stars'){
     if(trail.length!==step+1 || trail[0]!==layout.start)return fresh;
     for(let i=1;i<trail.length;i++){
       if(!neighbors(layout,trail.slice(0,i)).includes(trail[i]))return fresh;
     }
   }else if(trail.length)return fresh;
   // Older saves have no style score. Preserve their earned progress.
   const cap=scoreCap(kind,step);
   const earned=score===undefined?Math.round(cap*.8):Number.isSafeInteger(score)?Math.max(0,Math.min(score,cap)):0;
   return {kind,seed,step,misses,help,trail,tick,score:earned};
 }catch{return fresh;}
}


export const scoreCap=(kind:JobKind,step:number)=>Math.round(100*step/totals[kind]);
export function award(game:JobState,perfect:boolean){
 const {step,kind,score,misses}=game;
 if(step>=totals[kind])return score;
 const possible=scoreCap(kind,step+1)-scoreCap(kind,step);
 const factor=(perfect?1:.8)-Math.min(3,misses)*.1;
 return score+Math.round(possible*factor);
}
export function landingZone(target:number,step:number,misses:number){
 const width=15-Math.min(2,step)*2+Math.min(12,misses*3);
 const low=Math.max(0,target-width),high=Math.min(100,target+width);
 return {low,high,perfect:5};
}
