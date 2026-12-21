// Seeded arcade puzzles. Units and equipment sizes are fictional.
export const gridTitles = ['Light the Block', 'Split the Load', 'Solar Shift', 'Cross Town', 'Transformer Showdown'];
type Route = {
  kind:'route'; n:number; path:number[]; checkpoints:number[]; goal:number[]; initial:number[];
};
type Balance = {
  kind:'balance'; items:number[]; watts:number[]; capacity:number[]; fixed:number[];
  solutions:number[][]; initial:number[];
};
type Solar = {
  kind:'solar'; power:number[]; target:number; solutions:number[][]; initial:number[];
};
export type GridPuzzle = Route | Balance | Solar;
export const ports = [1,2,4,8]; // top, right, bottom, left
export const turn = (tile:number) => ((tile << 1) & 15) | (tile >> 3);
const opposite = (port:number) => turn(turn(port));
const sum = (xs:number[]) => xs.reduce((a,b)=>a+b,0);
const weighted = (values:number[],weights:number[])=>sum(values.map((v,i)=>v*weights[i]));
const distance = (a:number[],b:number[])=>sum(a.map((v,i)=>Math.abs(v-b[i])));
const direction = (a:number,b:number,n:number) => b===a+1?2:b===a-1?8:b>a?4:1;

function random(seed:number){
  let state=seed>>>0;
  return (limit:number)=>{
    state=(state+0x6D2B79F5)>>>0;
    let x=Math.imul(state^(state>>>15),1|state);
    x^=x+Math.imul(x^(x>>>7),61|x);
    return Math.floor((((x^(x>>>14))>>>0) / 4294967296)*limit);
  };
}
type Pick = ReturnType<typeof random>;
function shuffled(xs:number[],pick:Pick){
  const a=[...xs];
  for(let i=a.length-1;i>0;i--){
    const j=pick(i+1);
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function combos(size:number,base:number){
  return Array.from({length:base**size},(_,i)=>
    Array.from({length:size},(_,j)=>Math.floor(i/base**j)%base));
}
function makeRoute(big:boolean,pick:Pick):Route {
  const n=big?4:3;
  // Mirror and reverse hand-tested traversals. Optional tiles are decoys.
  const paths=big ? [
    [0,1,5,4,8,12,13,9,10,6,2,3,7,11],
    [4,0,1,5,9,8,12,13,14,10,6,7],
    [8,9,5,4,0,1,2,6,10,14,15,11,7],
    [0,4,8,9,5,1,2,6,10,14,15],
  ] : [
    [0,1,4,3,6,7,8],
    [3,0,1,4,7,8],
    [0,3,4,7,8],
    [3,4,1,2],
  ];
  let path=[...paths[pick(paths.length)]];
  if(pick(2))path=path.reverse().map(i=>i+n-1-2*(i%n));
  if(pick(2))path=path.map(i=>(n-1-Math.floor(i/n))*n+i%n);
  const checkpoints=big?[path[Math.floor(path.length*.33)],path[Math.floor(path.length*.68)]]:[];
  const goal=Array.from({length:n*n},()=>[3,5,6,9,10,12][pick(6)]);
  path.forEach((cell,i)=>{
    const incoming=i ? direction(cell,path[i-1],n) : 8;
    const outgoing=i===path.length-1 ? 2 : direction(cell,path[i+1],n);
    goal[cell]=incoming|outgoing;
  });
  const initial=goal.slice();
  path.slice(1).forEach((cell,i)=>{
    let count=i<2 || pick(4)!==0 ? (goal[cell]%5===0 ? 1 : 1+pick(3)) : 0;
    while(count-->0)initial[cell]=turn(initial[cell]);
    if(i===0)while(initial[cell]&direction(cell,path[0],n))initial[cell]=turn(initial[cell]);
  });
  return {kind:'route',n,path,checkpoints,initial,goal};
}

function makeBalance(hard:boolean,pick:Pick):Balance{
  const items=shuffled([0,1,2,3,4,5],pick).slice(0,hard?6:4);
  const watts=shuffled(hard?[2,3,4,5,6,7,8,9]:[1,2,3,4,5,6],pick).slice(0,items.length);
  const fixed=hard?[1+pick(4),1+pick(4)]:[0,0];
  const states=combos(items.length,2);
  const split=items.length/2;
  // Select a target requiring at least two moves from the cold start.
  const options=states.filter(a=>sum(a)===split && !watts.includes(weighted(a,watts)));
  const loadB=weighted(options[pick(options.length)],watts);
  const capacity=[fixed[0]+sum(watts)-loadB,fixed[1]+loadB];
  const solutions=states.filter(a=>weighted(a,watts)===loadB);
  // Start well away from every valid allocation, including alternative solutions.
  const candidates=states.filter(a=>solutions.every(b=>distance(a,b)>=split));
  const initial=candidates.length ? candidates[pick(candidates.length)] : Array(items.length).fill(0);
  return {kind:'balance',items,watts,fixed,capacity,initial,solutions};
}
function makeSolar(pick:Pick):Solar{
  const power=shuffled([2,3,4,5,6],pick).slice(0,3);
  const states=combos(3,4);
  const target=weighted([1+pick(2),1+pick(2),1+pick(2)],power);
  const solutions=states.filter(a=>weighted(a,power)===target);
  return {kind:'solar',power,target,solutions,initial:[0,0,0]};
}
export function makeGrid(level:number,seed:number):GridPuzzle{
  const pick=random(seed+level*7703);
  if(level===2)return makeSolar(pick);
  if(level===0 || level===3)return makeRoute(level===3,pick);
  return makeBalance(level===4,pick);
}

function trace(board:Route,values:number[]){
  const {n,path,checkpoints}=board;
  const live:number[]=[];
  // Retain actual direction of travel, including when the player builds a
  // different valid route. The animated trace must stop at the first gap.
  const flow:{cell:number;entry:number;out:number}[]=[];
  let cell=path[0],entry=8,arrived=false;
  while(cell>=0 && cell<n*n && !live.includes(cell) && (values[cell]&entry)){
    live.push(cell);
    const out=values[cell]^entry;
    flow.push({cell,entry,out});
    if(out===2 && cell%n===n-1){arrived=cell===path[path.length-1];break;}
    if(out===8 && cell%n===0)break;
    cell+=[-n,1,n,-1][ports.indexOf(out)];
    entry=opposite(out);
  }
  const lit=checkpoints.filter(i=>live.includes(i)).length;
  const solved=arrived && lit===checkpoints.length;
  const hintIndex=path.find(i=>values[i]!==board.goal[i])??-1;
  return {kind:'route' as const,live,flow,arrived,lit,solved,hintIndex,hintStep:1};
}

export function inspectGrid(board:GridPuzzle,values:number[]){
  if(board.kind==='route')return trace(board,values);
  const next=board.solutions.reduce((a,b)=>distance(a,values)<=distance(b,values)?a:b);
  const hintIndex=next.findIndex((v,i)=>v!==values[i]);
  const hintStep=next[hintIndex]>values[hintIndex]?1:-1;
  if(board.kind==='solar'){
    const stored=weighted(values,board.power);
    return {kind:'solar' as const,stored,solved:stored===board.target,hintIndex,hintStep};
  }
  const b=weighted(values,board.watts);
  const loads=[sum(board.watts)-b+board.fixed[0],b+board.fixed[1]];
  const solved=loads.every((amount,i)=>amount<=board.capacity[i]);
  return {kind:'balance' as const,loads,solved,hintIndex,hintStep};
}
export function playTile(board:GridPuzzle,values:number[],index:number,step=1) {
  if(index<0 || index>=values.length)return values;
  const copy=values.slice();
  const v=values[index];
  copy[index]=board.kind==='route'?turn(v):
    board.kind==='balance'?1-v:Math.min(3,Math.max(0,v+step));
  return copy;
}
