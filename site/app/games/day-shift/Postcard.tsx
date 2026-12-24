'use client';

import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {CloudRain,Download,Moon,Share2,Sun,X} from 'lucide-react';
import {drawLogo} from './brand';
import type {Act,Mood} from './crew/body';
import type {Shot} from './cityGame';
import s from './postcard.module.css';

/** Things to do with your arms while somebody takes your picture. */
export const poses:[string,Act,Mood][]=[['Thumbs up','thumbs','happy'],['The boss','arms','smug'],['Hi, Mom','wave','happy'],['Full send','cheer','wow'],['That one','point','talk'],['Oops','shrug','smug'],['Larry was here','facepalm','sad'],['Big thoughts','think','calm'],['Dance','dance','happy'],['Got zapped','zap','zap'],['Just stand there','none','calm']];
type Props={shot:Shot;place:string;stamps:string;hint:string;/** The time on the clock, for the caption. */time:(hour:number)=>string;hour:number;raining:boolean;still:()=>HTMLCanvasElement|null;/** Flat view: one angle, no poses. */plain:boolean;posing:boolean;onSnap:()=>string;done:()=>void};
type Print={url:string;file:File;tip:string};

/** A white border, the company logo and where you were. */
function develop(photo:HTMLCanvasElement,place:string,when:string,root:Element){
 const css=getComputedStyle(root),ink=(n:string)=>css.getPropertyValue(n).trim(),W=photo.width,H=photo.height,u=Math.min(W,H),m=Math.round(u*.042),foot=Math.round(u*.185),c=document.createElement('canvas');
 c.width=W+m*2;c.height=H+m+foot;const g=c.getContext('2d')!;g.fillStyle=ink('--background');g.fillRect(0,0,c.width,c.height);g.drawImage(photo,m,m);
 const y=H+m,logo=foot*.6;drawLogo(g,m*1.1,y+(foot-logo)/2,logo*3.23,logo,'full',{blue:ink('--primary'),dark:ink('--text')});
 const right=c.width-m*1.2,room=right-m*2-logo*3.23,line=(t:string,size:number,weight:number,at:number,col:string)=>{g.fillStyle=col;g.font=weight+' '+size+'px '+css.fontFamily;g.fillText(t,right,y+at,room);};
 g.textAlign='right';g.textBaseline='alphabetic';line(place,foot*.27,800,foot*.40,ink('--text'));g.globalAlpha=.66;line(when,foot*.145,650,foot*.60,ink('--text'));g.globalAlpha=1;line('shaffercon.com/games/day-shift',foot*.135,750,foot*.79,ink('--primary'));
 return c;
}
export default function Postcard({shot,place,stamps,hint,time,hour,raining,still,plain,posing,onSnap,done}:Props){
 const root=useRef<HTMLDivElement>(null),area=useRef<HTMLDivElement>(null),finder=useRef<HTMLDivElement>(null);
 const [box,setBox]=useState({w:0,h:0}),[pose,setPose]=useState(0),[sun,setSun]=useState(Math.max(5.5,Math.min(23,hour))),[flash,setFlash]=useState(0),[print,setPrint]=useState<Print|null>(null),[oops,setOops]=useState(false),[rain,setRain]=useState(raining);
 // The picture is exactly what is inside the white corners. The lens has to know where those are.
 useLayoutEffect(()=>{
  const el=area.current;if(!el)return;const fit=()=>{const W=el.clientWidth,H=el.clientHeight,k=window.innerWidth>window.innerHeight*1.1?3/2:4/5,w=Math.max(80,Math.min(W,H*k));setBox({w,h:w/k});};
  fit();const o=new ResizeObserver(fit);o.observe(el);return ()=>o.disconnect();
 },[]);
 useLayoutEffect(()=>{const f=finder.current?.getBoundingClientRect(),r=root.current?.getBoundingClientRect();if(f&&r&&f.width)shot.frame={x:(f.left+f.width/2-r.left)/r.width,y:(f.top+f.height/2-r.top)/r.height,w:f.width/r.width,h:f.height/r.height};},[box,shot]);
 useEffect(()=>{shot.pose=posing?[poses[pose][1],poses[pose][2]]:undefined;},[pose,posing,shot]);
 useEffect(()=>()=>{if(print)URL.revokeObjectURL(print.url);},[print]);
 const touch=typeof window!=='undefined'&&window.matchMedia('(pointer:coarse)').matches,share=!!print&&touch&&!!navigator.canShare?.({files:[print.file]});
 function snap(){
  try{
   const photo=still();if(!photo||!root.current)throw new Error('No picture');
   setFlash(n=>n+1);const tip=onSnap(),card=develop(photo,place,'Los Angeles, '+time(shot.hour??hour),root.current);
   card.toBlob(b=>{if(!b){setOops(true);return;}setPrint({url:URL.createObjectURL(b),file:new File([b],'day-shift-la.jpg',{type:'image/jpeg'}),tip});},'image/jpeg',.93);
  }catch{setOops(true);}
 }
 async function send(){
  if(!print)return;
  if(share)try{await navigator.share({files:[print.file]});return;}catch(e){if((e as Error).name==='AbortError')return;}
  const a=document.createElement('a');a.href=print.url;a.download=print.file.name;a.click();
 }
 return <div ref={root} className={s.cam} data-proof={!!print}>
  <header className={s.top}><button aria-label="Close camera" onClick={done}><X size={21}/></button><span><b>{place}</b><small>{stamps}<i> · {hint}</i></small></span></header>
  <div ref={area} className={s.area}><div ref={finder} className={s.finder} style={{width:box.w,height:box.h}}><i/><i/><i/><i/>{!plain&&!flash&&<p>Drag to move around. {touch?'Pinch':'Scroll'} to zoom.</p>}</div></div>
  <div className={s.kit}>
   {posing&&!plain&&<div className={s.chips} role="group" aria-label="Pose">{poses.map(([name],i)=><button key={name} aria-pressed={i===pose} onClick={()=>setPose(i)}>{name}</button>)}</div>}
   {!plain&&<div className={s.sky}><label className={s.sun}><Sun size={20}/><input type="range" aria-label="Time of day" min="5.5" max="23" step=".05" value={sun} onInput={e=>{const h=+(e.target as HTMLInputElement).value;shot.hour=h;setSun(h);}}/><Moon size={18}/></label><button aria-label="Make it rain" aria-pressed={rain} onClick={()=>{shot.rain=!rain;setRain(!rain);}}><CloudRain size={22}/></button></div>}
   <button autoFocus className={s.shutter} aria-label="Take the picture" onClick={snap}/>
   {oops&&<p role="status">That one didn’t come out. A screenshot works too.</p>}
  </div>
  {flash>0&&<div key={flash} className={s.flash} aria-hidden="true"/>}
  {print&&<div className={s.proof} role="dialog" aria-label="Your postcard">
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src={print.url} alt={'Postcard from '+place}/>{print.tip&&<strong role="status">{print.tip}</strong>}
   <div><button autoFocus className={s.main} onClick={()=>void send()}>{share?<Share2 size={20}/>:<Download size={20}/>}{share?'Share or save':'Save picture'}</button><button onClick={()=>setPrint(null)}>One more</button><button onClick={done}>Done</button></div>
  </div>}
 </div>;
}
