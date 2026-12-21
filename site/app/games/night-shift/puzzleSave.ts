import { inspectGrid, playTile, turn, type GridPuzzle } from './gridLogic';

export type BoardSave={values:number[];moves:number;hints:number;assist:boolean};

// Both switch and battery games have at most 64 positions. Solving ends
// the round, so a path through an earlier winning position is invalid.
function distance(board:GridPuzzle,target:number[]){
  const goal=target.join(',');
  const queue=[{values:board.initial,depth:0}];
  const seen=new Set([board.initial.join(',')]);
  for(const {values,depth} of queue){
    if(values.join(',')===goal)return depth;
    if(inspectGrid(board,values).solved)continue;
    for(let i=0;i<values.length;i++){
      for(const step of board.kind==='solar'?[1,-1]:[1]){
        const next=playTile(board,values,i,step);
        const key=next.join(',');
        if(!seen.has(key)){
          seen.add(key);queue.push({values:next,depth:depth+1});
        }
      }
    }
  }
  return Infinity;
}

function reachable(board:GridPuzzle,values:number[],moves:number){
  if(board.kind!=='route'){
    const min=distance(board,values);
    return moves>=min && (moves-min)%2===0;
  }
  // A straight tile repeats in two taps and a corner in four.
  // A saved corner can never replace a straight tile, or vice versa.
  let min=0,period=4;
  for(let i=0;i<values.length;i++){
    let tile=board.initial[i];
    const cycle=turn(turn(tile))===tile?2:4;
    period=Math.min(period,cycle);
    let count=0;
    while(tile!==values[i] && count<cycle){tile=turn(tile);count++;}
    if(count===cycle)return false;
    min+=count;
  }
  return moves>=min && (moves-min)%period===0;
}

export function readBoard(board:GridPuzzle,save:unknown):BoardSave|null{
  if(!save || typeof save!=='object')return null;
  const {values,moves,hints,assist}=save as BoardSave;
  if(!Array.isArray(values) || values.length!==board.initial.length ||
    typeof assist!=='boolean' || ![moves,hints].every(n=>Number.isSafeInteger(n)&&n>=0&&n<Number.MAX_SAFE_INTEGER))return null;
  const tiles=Array.from(values);
  if(!tiles.every(Number.isInteger) || !reachable(board,tiles,moves))return null;
  // Reset keeps the hints already taken, so hints may exceed moves.
  if(assist && (!hints || inspectGrid(board,tiles).solved))return null;
  return {values:tiles,moves,hints,assist};
}
