'use client';

import {useEffect,useState} from 'react';
import {ArrowRight,Check,ChevronRight,Footprints,ListChecks,RotateCcw} from 'lucide-react';
import type {Adventure} from './adventure';
import {lineTime,softly,trickIndex,resolveTrick,grindNames,grinds,grabs,manuals,moveId,moveCount,tricks,perSetup,bookSize,type Direction} from './skate';
import {deckFor,decks,skateList} from './skateList';
import {rails,skateLines} from './rails';
import s from './skating.module.css';

type Props={game:Adventure};
export type Banner={id:number;title:string;sub?:string};

/** Teaches one thing at a time, by doing it. */
const lessons:{text:string;done:(g:Adventure)=>boolean}[]=[
 {text:'Tap Push. One push, then let it roll.',done:g=>g.speed>2.1},
 {text:'Hold the board to crouch. Let go to ollie.',done:g=>g.log.goals.includes('ollie')},
 {text:'Flick the tail left for a kickflip',done:g=>g.skate.feat.flip},
 {text:'Hold the stick sideways in the air to spin',done:g=>g.log.goals.includes('turn')},
 {text:'Jump at a curb or a bench. The board finds the edge.',done:g=>g.log.goals.includes('grind')},
 {text:'Keep the needle in the middle with the stick',done:g=>g.skate.feat.kind>=0&&g.skate.feat.run>4},
 {text:'Drag the board back slowly and hold it there for a manual',done:g=>g.skate.feat.kind===4||g.skate.feat.kind===5},
 {text:'In the air, swipe and hold to grab. Keep holding to stretch it.',done:g=>!!g.skate.feat.grab},
 {text:'Flip, catch it, then flick again. Late tricks count too.',done:g=>g.skate.feat.late>0},
 {text:'Next to an edge, swipe and hold to pick your grind',done:g=>g.skate.feat.kind>0&&g.skate.feat.kind!==4&&g.skate.feat.kind!==5},
];
export const coach=(game:Adventure)=>{const l=lessons[game.log.coach];if(l?.done(game)){game.log.coach++;return true;}return false;};

export function SkateControls({game,off,list}:Props&{off?:()=>void;list:()=>void}){
 const jam=game.jam;
 return <div className={s.side}>
  {off&&<button aria-label="Walk" title="Walk (B)" onClick={off}><Footprints size={20}/></button>}
  <button aria-label="Skate list and trick book" title="Skate list" onClick={list}><ListChecks size={20}/></button>
  {jam&&<button onClick={()=>game.resetLine(undefined,true)} aria-label="Line up again" title="Line up again (R)"><RotateCcw size={19}/></button>}
  {jam?.practice&&<button onClick={()=>game.resetLine((jam.mark+1)%rails.length,true)} aria-label="Next spot" title="Next spot (T)"><ChevronRight size={22}/></button>}
 </div>;
}
export function SkateMeter({game,banner}:Props&{banner:Banner|null}){
 const st=game.skate,tip=lessons[game.log.coach],line=st.names;
 const now=st.airborne?st.title:st.lock?st.railName:st.manual?manuals[st.manual===1?0:1]:'';
 const live=now||line[line.length-1]||'',mult=Math.max(1,st.streak);
 const [last,setLast]=useState<Banner|null>(null);
 useEffect(()=>{if(!banner)return;setLast(banner);const t=setTimeout(()=>setLast(null),2100);return ()=>clearTimeout(t);},[banner]);
 return <>
  {tip&&!last&&game.hold<=0&&!st.airborne&&!st.balancing&&line.length<2&&<div className={s.coach} role="status">{tip.text}</div>}
  <div className={s.combo} data-on={!!(now||st.chain>0)}>
   {(now||st.chain>0)&&<><strong key={st.beat+(st.airborne?'a':'')} className="sc-display">{live}</strong>
    {st.airborne&&st.aimed&&<em>{grindNames[st.mode]}</em>}
    {st.line>0&&<p><b>{st.line.toLocaleString()}</b><span key={mult}>×{mult}</span></p>}
    {line.length>1&&<small>{line.slice(-4).join(' + ')}</small>}
    <i style={{transform:'scaleX('+(st.airborne||st.balancing?1:st.chain/lineTime)+')'}}/></>}
  </div>
  {!now&&st.chain<=0&&st.show>0&&!last&&<div className={s.combo} data-on="true" data-bad={st.bailed}><strong key={st.beat} className="sc-display">{st.label.replace(/ \+\d+$/,'')}</strong></div>}
  {last&&<div key={last.id} className={s.banner} role="status"><strong className="sc-display">{last.title}</strong>{last.sub&&<span>{last.sub}</span>}</div>}
  {st.balancing&&<svg className={s.balance} data-tall={!!st.manual} viewBox="-100 -84 200 92" aria-hidden="true">
   <path d="M-78 0A78 78 0 0 1 78 0" pathLength="100"/><path data-safe="" d="M-39 -67.5A78 78 0 0 1 39 -67.5"/>
   <g style={{transform:'rotate('+st.balance*(st.manual?-st.manual:1)*84+'deg)'}} data-low={Math.abs(st.balance)>.62}><path d="M0 -92L10 -66H-10Z"/></g></svg>}
 </>;
}
// Diagonal Unicode arrows have missing glyphs on some phones.
const directions=['tap','left','right','down','up','down left','down right','up left','up right'];
const angles=[0,180,0,90,-90,135,45,-135,-45];
const Arrow=({i}:{i:number})=>i?<ArrowRight role="img" aria-label={'Swipe '+directions[i]} size={20} strokeWidth={3} style={{transform:'rotate('+angles[i]+'deg)'}}/>:<>Tap</>;
export function TrickBook({game}:Props){
 const st=game.skate,[tab,setTab]=useState(0),[setup,setSetup]=useState(st.switched?2:0);
 const nose=setup===1||setup===3,switched=setup>=2,got=game.log.goals,deck=deckFor(got.length),next=decks.find(d=>d.at>got.length);
 const moves:[number,Direction][]=[[0,0],[1,0],[2,0],[3,0],[5,0],[6,0],[7,0],[8,0],[4,0],[0,-1],[3,1],[1,1],[1,-1],[2,1],[2,-1]];
 return <div className={s.book}>
  <div className={s.tabs}>{['List','Flips','Grinds','Grabs'].map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>setTab(i)}>{name}</button>)}</div>
  {tab===0&&<><p>{got.length} of {skateList.length} done. You’re riding the {deck.name.toLowerCase()}{next?'. '+(next.at-got.length)+' more for '+next.name.toLowerCase()+'.':'.'}</p>
   {skateList.map(g=><div key={g.id} data-earned={got.includes(g.id)}><b>{got.includes(g.id)?<Check size={20}/>:'$'+g.pay}</b><span>{g.text}<small>{g.tip}</small></span></div>)}</>}
  {tab===1&&<><p>Flick the bottom half of the board to pop off the tail, the top half to pop off the nose. Hold first to crouch and you go higher. Hold the stick to the side in the air to spin. Still up there? Flick again for a late one.</p>
   <div className={s.tabs}>{['Regular','Nollie','Switch','Fakie'].map((name,i)=><button key={name} aria-pressed={setup===i} onClick={()=>setSetup(i)}>{name}</button>)}</div>
   {moves.map(([i,side])=>{const move=resolveTrick(trickIndex(i,nose,switched),switched,side),have=st.collection.includes(move.code);
    return <div key={move.code} data-earned={have}><b>{i===4?<>Stick</>:<Arrow i={i}/>}{side!==0&&<em>+ stick</em>}</b><span>{move.name}</span>{have&&<Check size={18}/>}</div>;})}
   <p>{st.collection.length} of {bookSize} landed. Ride away from a 180 and your stance flips. On a keyboard: W pushes, S stops, hold and release Space to ollie, and J, K, L, U, I, O, H and N flip, on the ground or in the air. Shift pops off the nose. Q and E spin. G grabs. F is a manual. C changes stance.</p></>}
  {tab===2&&<><p>Jump at any curb, bench, planter, ledge or rail. In the air, swipe and hold to pick how you land on it. Flick instead and you flip into it.</p>
   {grinds.map((g,k)=><div key={g.name} data-earned={st.railMoves.includes(moveId(k))}><b>{['None','Down','Up','Toward a rail','Away from a rail','Down, away','Down, toward','Up, toward','Up, away','Toward a ledge','Away from a ledge','Away, then down'][k]}</b><span>{g.name}<small>{g.how}</small></span>{st.railMoves.includes(moveId(k))&&<Check size={18}/>}</div>)}
   {manuals.map((m,i)=><div key={m} data-earned={st.railMoves.includes(4+i)}><b>Drag {i?'forward':'back'}, hold</b><span>{m}<small>{i?'Front wheels only':'Back wheels only'}</small></span></div>)}
   <p>{st.railMoves.length} of {moveCount} ridden this session. {game.log.spots.length} of {skateLines().length} edges in the city. Come in with the rail in front of your toes and it’s frontside. Behind your heels, backside.</p></>}
  {tab===3&&<><p>Get some air. Then swipe and keep your thumb down. Hold it, or drag farther, and it stretches into the second one.</p>
   {grabs.slice(1).map((g,i)=><div key={g.name}><b><Arrow i={i+1}/></b><span>{g.name}, then {softly(g.more)}<small>{g.how}</small></span></div>)}<p>Longer grabs score more. Let go and flick, and you can flip out of one. They let go on their own before you land.</p></>}
  <p className={s.record}>Best line {game.data.bestLine.toLocaleString()} · {perSetup*4===bookSize?st.collection.length:0} tricks · {tricks.length} ways off the ground</p>
 </div>;
}
