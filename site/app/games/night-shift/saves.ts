import {Shift, jobs, saveKey, getRecord, type RecordData, type RunSave} from './game';
import {makeGrid, inspectGrid} from './gridLogic';
import {readBoard, type BoardSave} from './puzzleSave';

const starsKey='night-shift-stars-v2';
const runKey='night-shift-run-v1';
const boardKey='night-shift-boards-v1';
type Result={moves:number;hints:number};
type Draft={level:number;seed:number;board:BoardSave};
export type Campaign={run:RunSave;seed:number;board?:BoardSave};
export type Progress=Result & {
  badges:number[];day:number;practice:(Result|null)[];pending:(Draft|null)[];daily:Draft|null;
};
export const fresh=():Progress=>({badges:jobs.map(()=>0),day:0,moves:0,hints:0,
  practice:jobs.map(()=>null),pending:jobs.map(()=>null),daily:null});

export function today(){
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date());
  const val=(k:string)=>Number(parts.find(p=>p.type===k)?.value);
  const day=Math.floor(Date.UTC(val('year'),val('month')-1,val('day'))/86400000);
  return {level:day%jobs.length,seed:day,daily:true};
}

function count(n:unknown):number {
  return typeof n==='number'&&Number.isSafeInteger(n)&&n>=0?n:0;
}
function result(o:Partial<Result>|null|undefined):Result|null{
  return count(o?.moves)?{moves:count(o?.moves),hints:count(o?.hints)}:null;
}
export function better(a:Result|null,b:Result) {
  return !a||!a.moves||a.hints>b.hints||(a.hints===b.hints&&a.moves>b.moves)?b:a;
}
function draft(o:Draft|null|undefined,level:number):Draft|null{
  if(!o||o.level!==level||!jobs[level]||count(o.seed)!==o.seed)return null;
  const puzzle=makeGrid(level,o.seed);
  const board=readBoard(puzzle,o.board);
  return board&&!inspectGrid(puzzle,board.values).solved?{level,seed:o.seed,board}:null;
}

export type StorageMode='device'|'tab'|'memory';
// Keep saves on the player’s device. In restrictive browsers tell the player
// exactly how long progress is available, even when a write fails mid-run.
export class Saves {
  mode:StorageMode='memory';
  private storage:Storage|null=null;
  private data=new Map<string,string>();
  private onMode:(mode:StorageMode)=>void=()=>{};
  connect(notify:(mode:StorageMode)=>void=()=>{}){
    this.onMode=notify;
    for(const key of ['localStorage','sessionStorage'] as const){
      try{
        const storage=window[key];
        storage.setItem(runKey+'-test','1');
        storage.removeItem(runKey+'-test');
        this.storage=storage;
        this.mode=key==='localStorage'?'device':'tab';
        break;
      }catch{}
    }
    notify(this.mode);
  }
  private read(key:string){
    let raw=this.data.get(key);
    if(this.storage){
      try{raw=this.storage.getItem(key)??undefined;}
      catch{this.unavailable();}
    }
    if(!raw)return null;
    try{this.data.set(key,raw);return JSON.parse(raw);}
    catch{return null;}
  }
  private unavailable(){this.storage=null;this.mode='memory';this.onMode(this.mode);}
  private write(key:string,value:unknown){
    const raw=JSON.stringify(value);
    this.data.set(key,raw);
    try{this.storage?.setItem(key,raw);}catch{this.unavailable();}
  }
  record():RecordData{
    const stored=this.read(saveKey);
    if(this.mode==='device')return getRecord();
    return {best:Math.min(9999999,count(stored?.best)),level:Math.min(jobs.length-1,count(stored?.level)),finished:stored?.finished===true};
  }
  saveRecord(record:RecordData){
    const old=this.record();
    const next={best:Math.max(old.best,record.best),level:Math.max(old.level,record.level),finished:old.finished||record.finished};
    this.write(saveKey,next);
    return next;
  }
  profile():Progress{
    const s=this.read(starsKey);
    const labs=this.read(boardKey);
    const daily=labs?.daily;
    return {badges:jobs.map((_,i)=>Math.min(3,count(s?.badges?.[i]))),
      day:count(s?.day),moves:count(s?.moves),hints:count(s?.hints),
      practice:jobs.map((_,i)=>result(labs?.practice?.[i])),
      pending:jobs.map((_,i)=>draft(labs?.pending?.[i],i)),
      daily:daily&&Number.isInteger(daily.level)?draft(daily,daily.level):null};
  }
  saveProfile(s:Progress){
    const {badges,day,moves,hints,practice,pending,daily}=s;
    this.write(starsKey,{badges,day,moves,hints});
    this.write(boardKey,{practice,pending,daily});
  }
  campaign():Campaign|null{
    const c=this.read(runKey);
    if(!c||c.seed!==count(c.seed))return null;
    const probe=new Shift();
    if(!probe.restore(c.run))return null;
    const run=probe.snapshot();
    if(!run)return null;
    const board=run.phase==='lab'?readBoard(makeGrid(run.level,c.seed),c.board):null;
    return {run,seed:c.seed,board:board??undefined};
  }
  saveCampaign(c:Campaign|null){this.write(runKey,c);}
}
