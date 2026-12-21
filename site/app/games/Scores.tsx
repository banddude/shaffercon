'use client';
import { useState, useEffect } from 'react';
import { Trophy } from 'lucide-react';
import { getRecord } from './night-shift/game';
import s from './arcade.module.css';

export default function Scores({game}:{game:string}){
  const [scores,setScores]=useState<{name:string;score:number}[]>([]);
  useEffect(()=>{
    function load(){
      try{
        if(game==='night-shift'){
          const best=getRecord().best;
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
  return scores.length>0?<details className={s.scores}>
    <summary><Trophy size={16}/> Best on this device · {scores[0].score.toLocaleString()}</summary>
    <ol>{scores.map((d,i)=><li key={i}>{i+1}. {d.name.slice(0,30)} <b>{d.score.toLocaleString()}</b></li>)}</ol>
  </details>:null;
}
