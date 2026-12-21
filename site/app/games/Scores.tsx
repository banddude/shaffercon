'use client';
import { useState, useEffect } from 'react';
import { Trophy } from 'lucide-react';
import Link from 'next/link';
import { jobs } from './night-shift/game';
import { Saves, today } from './night-shift/saves';
import s from './arcade.module.css';

export default function Scores({game}:{game:string}){
  const [scores,setScores]=useState<{name:string;score:number}[]>([]);
  const [progress,setProgress]=useState('');
  const [solved,setSolved]=useState('');
  const [pending,setPending]=useState({daily:false,lab:false});
  useEffect(()=>{
    // The storage probe itself emits storage events in other tabs. Run it
    // once so that two open arcades cannot keep triggering each other.
    const saves=game==='night-shift'?new Saves():null;
    saves?.connect();
    function load(){
      try{
        if(saves){
          const {best,level,finished}=saves.record();
          const run=saves.campaign()?.run;
          const stats=saves.profile();
          const count=stats.practice.filter(Boolean).length;
          const stars=stats.badges.reduce((a,b)=>a+b,0);
          const roof=run?.level??level;
          const day=today().seed;
          setPending({daily:stats.daily?.seed===day,lab:stats.pending.some(Boolean)});
          setProgress(run||(!finished&&level>0)?'Continue '+jobs[roof].place+(run?' · '+run.done+'/'+jobs[roof].boxes.length+' repairs · '+run.score.toLocaleString()+' points':''):'');
          setSolved([finished?'All roofs cleared':'',stars?stars+'/15 stars':'',count?count+'/5 lab puzzles solved':'',stats.moves&&stats.day===day?'Daily solved in '+stats.moves+(stats.moves===1?' move':' moves'):''].filter(Boolean).join(' · '));
          setScores(best?[{name:'Your best',score:best}]:[]);return;
        }
        const data=JSON.parse(localStorage.getItem(game+'-leaderboard')||'[]');
        setScores(Array.isArray(data)?data.filter(d=>typeof d?.name==='string'&&Number.isFinite(d?.score)).sort((a,b)=>b.score-a.score).slice(0,5):[]);
      }catch{setScores([]);}
    }
    load();
    window.addEventListener('pageshow',load);window.addEventListener('storage',load);
    return ()=>{window.removeEventListener('pageshow',load);window.removeEventListener('storage',load);};
  },[game]);
  return <>
    {game==='night-shift'&&(progress||solved||pending.lab||pending.daily)&&<div className={s.scores}>
      {progress&&<Link href="/games/night-shift/" prefetch={false} className="sc-link">{progress}</Link>}
      {pending.lab&&<div><Link href="/games/night-shift/#puzzles" prefetch={false} className="sc-link">Resume in the puzzle lab</Link></div>}
      {pending.daily&&<div><Link href="/games/night-shift/#daily" prefetch={false} className="sc-link">Resume daily challenge</Link></div>}
      {solved&&<div><small>{solved}</small></div>}
    </div>}
    {scores.length>0&&<details className={s.scores}>
    <summary><Trophy size={16}/> Best on this device · {scores[0].score.toLocaleString()}</summary>
    <ol>{scores.map((d,i)=><li key={i}>{i+1}. {d.name.slice(0,30)} <b>{d.score.toLocaleString()}</b></li>)}</ol>
  </details>}</>;
}

export function DayShiftLabel(){
  const [resume,setResume]=useState('');
  useEffect(()=>{
    function refresh(){
      try{
        const key='shaffer-day-shift-v1';
        const save=JSON.parse(sessionStorage.getItem(key)||localStorage.getItem(key)||'null');
        if(save?.version===1&&Array.isArray(save.completed)&&Number.isFinite(save.position?.x)){
          setResume('Continue · '+Math.min(11,save.completed.length)+'/11 jobs');return;
        }
      }catch{}
      setResume('');
    }
    refresh();
    window.addEventListener('pageshow',refresh);window.addEventListener('storage',refresh);
    return ()=>{window.removeEventListener('pageshow',refresh);window.removeEventListener('storage',refresh);};
  },[]);
  return resume||'Play Day Shift';
}
