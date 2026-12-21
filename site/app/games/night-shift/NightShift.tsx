'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Bolt, ChevronLeft, Heart, Pause, Play, Volume2, VolumeX, X, Zap } from 'lucide-react';
import { clamp, getRecord, jobs, saveKey, Shift, type Sound, type RecordData } from './game';
import { mapView, type View } from './view';
import { trackShift } from '../../lib/analytics';
import s from './night.module.css';

const notes:Record<Sound,number[]> = {
  start:[262,392,523],fuse:[698,1046],dash:[238,180],miss:[156,110],light:[523,659,784,1046],
  hit:[170,87],stun:[1050,523,784],clear:[392,523,659,784],lost:[350,233,147],won:[392,523,659,784,1046,1318],
};

function clock(seconds:number) {
  const t=Math.floor(seconds);
  return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
}
function read(g:Shift) {
  return {phase:g.phase,score:g.score,hearts:g.hearts,stage:g.level,city:g.job.place,
    time:clock(g.elapsed),par:clock(g.job.par),stars:g.stars,total:g.boxes.length,done:g.done,
    label:g.hold?g.alert:'',carrying:g.carrying,tuning:g.active>=0,band:g.band,wait:Math.ceil(g.cooldown*10)/10};
}

export default function NightShift(){
  const [game]=useState(()=>new Shift());
  const [ui,show]=useState(()=>read(game));
  const [record,setRecord]=useState<RecordData>({level:0,best:0,finished:false});
  const [ready,setReady]=useState(false);
  const [flat,setFlat]=useState(false);
  const [muted,mute]=useState(true);
  const world=useRef<HTMLDivElement>(null),frame=useRef<HTMLDivElement>(null),knob=useRef<HTMLSpanElement>(null);
  const needle=useRef<HTMLSpanElement>(null), view=useRef<View|null>(null),audio=useRef<AudioContext|null>(null);
  const silent=useRef(true),stick=useRef<number|null>(null),keys=useRef(new Set<string>());
  const intro=ui.phase==='intro',playing=ui.phase==='run',busy=!intro;
  function sound(sfx:Sound){
    const a=audio.current;
    if(!a||silent.current)return;
    try{
      notes[sfx].forEach((freq,i)=>{
        const n=a.createOscillator(),volume=a.createGain(),when=a.currentTime+i*.074;
        n.type=sfx==='hit'?'sawtooth':'triangle';n.frequency.value=freq;
        volume.gain.setValueAtTime(.0001,when);volume.gain.exponentialRampToValueAtTime(.13,when+.012);
        volume.gain.exponentialRampToValueAtTime(.0001,when+.22);
        n.connect(volume).connect(a.destination);n.start(when);n.stop(when+.24);
      });
    }catch{ /* Audio is optional. */ }
  }
  function toggleAudio(){
    if(silent.current){
      try{audio.current??=new AudioContext();void audio.current.resume().catch(()=>{});}
      catch{return;}
    }
    silent.current=!silent.current;mute(silent.current);sound('fuse');
  }
  function resetControls(){
    keys.current.clear();stick.current=null;game.release();
    if(knob.current)knob.current.style.transform='';
  }
  function pause(){
    resetControls(); game.pause();show(read(game));
  }
  function start(level:number,points=0,retry=false){
    resetControls();game.begin(level,points);show(read(game));
    trackShift(retry?'retry':'start',level);
    frame.current?.focus({preventScroll:true});
  }
  function exit(){
    resetControls();game.phase='intro';game.level=0;
    const emit=game.emit;Object.assign(game,new Shift());game.emit=emit;
    show(read(game));
  }
  function resume(){resetControls();game.phase='run';show(read(game));frame.current?.focus({preventScroll:true});}
  function press(){game.action();show(read(game));}
  function move(e:PointerEvent<HTMLDivElement>){
    if(stick.current!==e.pointerId)return;
    const rect=e.currentTarget.getBoundingClientRect(),radius=rect.width*.32;
    const x=e.clientX-rect.left-rect.width/2,z=e.clientY-rect.top-rect.height/2,d=Math.hypot(x,z);
    const k=1/Math.max(radius,d);
    game.axis=d<4?{x:0,z:0}:{x:x*k,z:z*k};
    if(knob.current)knob.current.style.transform='translate('+x*k*radius+'px,'+z*k*radius+'px)';
  }
  function stopStick(e:PointerEvent<HTMLDivElement>){
    if(stick.current===e.pointerId)resetControls();
  }

  useEffect(()=>{
    const holder=world.current!;
    let ended=false,raf=0,previous=0,time=0,lastHUD=0,level=-1;
    let web:typeof import('./scene')|undefined,light=false;
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setRecord(getRecord());
    game.emit=(event,pos)=>{
      if(!reduce)view.current?.burst(event,pos);
      sound(event);
      if(event==='clear'||event==='won'||event==='lost'){
        const old=getRecord();
        const next={best:Math.max(old.best,game.score),level:Math.max(old.level,Math.min(jobs.length-1,game.level+(event==='clear'?1:0))),finished:event==='won'||old.finished};
        setRecord(next);try{localStorage.setItem(saveKey,JSON.stringify(next));}catch{}
        if(event!=='lost')trackShift(event==='won'?'win':'complete',game.level);
      }
    };
    function setup(){
      if(ended)return;
      view.current?.close();view.current=null;
      const c=document.createElement('canvas');
      c.setAttribute('aria-label','Rooftop with fuses, cabinets and patrolling drones');
      holder.replaceChildren(c);
      if(!light&&web){
        try{
          view.current=web.render3d(c,game);
          c.addEventListener('webglcontextlost',e=>{
            e.preventDefault();
            if(ended||holder.firstChild!==c)return;
            if(game.phase==='run')pause();
            light=true;setup();
          },{once:true});
        }catch{light=true;setup();return;}
      }else{light=true;view.current=mapView(c,game);}
      setFlat(light);level=game.level;
    }
    function loop(now:number){
      if(ended)return;
      raf=requestAnimationFrame(loop);
      if(document.hidden)return;
      const idle=game.phase!=='run';
      if(idle && previous && now-previous<(reduce||game.phase==='paused'?300:48))return;
      const dt=previous?clamp((now-previous)/1000,0,.12):0;
      previous=now;
      if(level!==game.level)setup();
      const phase=game.phase;
      if(phase==='run'){
        if(stick.current===null){
          const held=(k:string)=>keys.current.has(k)?1:0;
          game.axis={x:held('ArrowRight')+held('KeyD')-held('ArrowLeft')-held('KeyA'),
            z:held('ArrowDown')+held('KeyS')-held('ArrowUp')-held('KeyW')};
        }
        game.tick(dt);
        if(needle.current)needle.current.style.left=(100*game.needle)+'%';
        if(now-lastHUD>70||game.phase!==phase){
          lastHUD=now;show(read(game));
        }
      }
      if(phase!=='paused')time+=dt;
      try{view.current?.draw(time,phase==='paused'?0:dt);}
      catch{if(!light){light=true;setup();}}
    }
    function onKey(e:KeyboardEvent){
      if(game.phase==='intro')return;
      if(e.code==='Escape'||e.code==='KeyP'){
        if(!e.repeat && (game.phase==='paused'||game.phase==='run')){e.preventDefault();if(game.phase==='paused')resume();else pause();}
        return;
      }
      if(game.phase!=='run'||e.ctrlKey||e.metaKey||e.altKey)return;
      if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowRight','ArrowLeft','ArrowDown'].includes(e.code)){
        keys.current.add(e.code);e.preventDefault();
      }else if(e.code==='Space'||e.code==='KeyE'){
        if((e.target as HTMLElement)?.tagName==='BUTTON' && e.code==='Space' && (e.target as HTMLElement)?.matches(':focus-visible'))return;
        e.preventDefault();if(!e.repeat)press();
      }
    }
    const keyup=(e:KeyboardEvent)=>{keys.current.delete(e.code);};
    const blur=()=>{if(game.phase==='run')pause();};
    const visibility=()=>{if(document.hidden)blur();previous=0;};
    window.addEventListener('keydown',onKey);window.addEventListener('keyup',keyup);
    window.addEventListener('blur',blur);document.addEventListener('visibilitychange',visibility);
    void import('./scene').then(module=>{web=module;}).catch(()=>{light=true;}).then(()=>{
      if(ended)return;setup();setReady(true);raf=requestAnimationFrame(loop);
    });
    return ()=>{
      ended=true;cancelAnimationFrame(raf);view.current?.close();view.current=null;
      holder.replaceChildren();void audio.current?.close().catch(()=>{});audio.current=null;
      window.removeEventListener('keydown',onKey);window.removeEventListener('keyup',keyup);
      window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',visibility);
    };
  },[game]);

  useEffect(()=>{
    if(!busy)return;
    const before=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const others=Array.from(document.querySelectorAll<HTMLElement>('body > header, body > footer, body > a, [data-shift-guide]'));
    const original=others.map(o=>o.inert);
    others.forEach(o=>o.inert=true);
    return ()=>{document.body.style.overflow=before;others.forEach((o,i)=>o.inert=original[i]);};
  },[busy]);

  return <div className={s.stage} ref={frame} data-playing={busy} tabIndex={-1} aria-label="Night Shift LA game" role={busy?'dialog':'region'} aria-modal={busy||undefined}>
    <div className={s.world} ref={world} />
    {intro && <div className={s.welcome}>
      <div className={s.title}>
        <p className={s.tag}><Zap size={17} fill="currentColor"/> Shaffer Arcade · {flat?'2D mode':'3D'}</p>
        <h1 className="sc-display">Night Shift <span>LA</span></h1>
        <p>Five rooftops. One blackout. Grab the glowing fuses, dodge drones and bring LA back to life.</p>
        <div className={s.buttons}>
          <button disabled={!ready} type="button" onClick={()=>start(0)}><Play size={18} fill="currentColor"/>{ready?'Start shift':'Loading the city…'}</button>
          {record.level>0&&<button className={s.outline} onClick={()=>start(record.level)}>Play roof {record.level+1}</button>}
        </div>
        <p className={s.best}>{record.best?'Personal best · '+record.best.toLocaleString()+' pts':'Play with touch or keyboard'}</p>
      </div>
      <Link prefetch={false} className={s.back} href="/games/"><ChevronLeft size={15}/>Arcade</Link>
    </div>}
    <div className={s.actions}>
      <button type="button" onClick={toggleAudio} aria-label={muted?'Turn sound on':'Mute sound'}>{muted?<VolumeX/>:<Volume2/>}</button>
      {playing&&<button onClick={pause} aria-label="Pause game"><Pause fill="currentColor"/></button>}
      {busy&&!playing&&<button onClick={exit} aria-label="Exit game"><X/></button>}
    </div>
    {playing&&<>
      <div className={s.info}>
        <div><strong>{ui.city}</strong><small>Roof {ui.stage+1} / 5 · {ui.time}</small></div>
        <div><strong><Bolt size={17} fill="currentColor"/> {ui.done}/{ui.total}</strong>
          <span aria-label={ui.hearts+' lives'}>{[1,2,3].map(n=><Heart key={n} size={14} fill={n<=ui.hearts?'currentColor':'none'}/>)}</span>
        </div>
        <div><strong>{ui.score}</strong><small>Points</small></div>
      </div>
      <div className={s.prompt} aria-live="polite">{ui.label||(ui.tuning?'Lock when the line is centered':ui.carrying?'Bring the fuse to an amber cabinet':'Follow the arrow to a blue fuse')}</div>
      {ui.tuning&&<div className={s.meter}><div>
        <i style={{left:(50-ui.band*100)+'%',width:(ui.band*200)+'%'}}/>
        <span ref={needle} /></div>
        <small>Tap LOCK or press Space in the blue zone</small>
      </div>}
      <div className={s.stick} aria-label="Drag to move" role="group" data-tuning={ui.tuning}
        onPointerDown={e=>{if(stick.current!==null)return;stick.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);move(e);}}
        onPointerMove={move} onPointerUp={stopStick} onLostPointerCapture={stopStick} onPointerCancel={stopStick}>
        <span ref={knob}/><small>MOVE</small>
      </div>
      <button className={s.power} type="button" aria-label={ui.tuning?'Lock':'Dash'} data-active={ui.tuning}
        onPointerDown={e=>{e.preventDefault();press();}} onClick={e=>{if(!e.detail)press();}}>
        <Zap size={25} fill="currentColor"/>{ui.tuning?'LOCK':ui.wait>0?ui.wait.toFixed(1)+'s':'DASH'}
      </button>
      <small className={s.keys}>WASD / arrows to move · Space for {ui.tuning?'lock':'dash'} · P to pause</small>
    </>}
    {busy&&!playing&&<div className={s.overlay}><div>
      <p className={s.tag}>Roof {ui.stage+1} / 5 · {ui.city}</p>
      <h2 className="sc-heading">{ui.phase==='paused'?'On break':ui.phase==='won'?'LA is lit!':ui.phase==='lost'?'Shift interrupted':'Block restored'}</h2>
      {(ui.phase==='won'||ui.phase==='clear')&&<strong className={s.stars} aria-label={ui.stars+' of 3 stars'}>{'★'.repeat(ui.stars)}{'☆'.repeat(3-ui.stars)}</strong>}
      <p>{ui.score.toLocaleString()} points · {ui.time} / {ui.par} target</p>
      <p>{ui.phase==='paused'?'Move to a blue fuse, then an amber cabinet. Tap Lock on the center stripe. Dash through drones to stun them.':
          ui.phase==='lost'?'Dash through drones or go around them. Retry from this rooftop with your earlier points.':
          'Earn a star for restoring the roof, one for beating the clock and one for a flawless run.'}</p>
      <div className={s.buttons}>
        {ui.phase==='paused'?<button onClick={resume}>Resume <Play size={16}/></button>:
          ui.phase==='clear'?<button onClick={()=>start(game.level+1,game.score)}>{jobs[ui.stage+1]?.place} <ArrowRight size={18}/></button>:
          ui.phase==='won'?<button onClick={()=>start(0)}>New run</button>:null}
        <button className={ui.phase==='lost'?'':s.outline} onClick={()=>start(game.level,game.checkpoint,true)}>Retry roof</button>
      </div>
      <button className={s.leave} onClick={exit}>Exit to title</button>
    </div></div>}
  </div>;
}
