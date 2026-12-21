'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Bolt, ChevronLeft, Heart, Pause, Play, Volume2, VolumeX, X, Zap } from 'lucide-react';
import { clamp, getRecord, jobs, saveKey, Shift, type Sound, type RecordData } from './game';
import { NightAudio } from './audio';
import { planRoute } from './waypoints';
import GridLab from './GridLab';
import { gridTitles } from './gridLogic';
import { Dispatch, fresh, marks, progress, Radar, saveProgress, ShareRun, today } from './Dispatch';
import { ink, paint, mapView, type View } from './view';
import { trackShift } from '../../lib/analytics';
import s from './night.module.css';

// The HUD shares the canvas palette. The surrounding page keeps its site colors.
const palette={
  '--arc-ink':ink(paint.edge),'--arc-edge':ink(paint.steel),'--arc-white':ink(paint.white),
  '--arc-blue':ink(paint.blue),'--arc-gold':ink(paint.gold),'--arc-mint':ink(paint.mint),'--arc-hot':ink(paint.hot)
} as CSSProperties;
const seed=()=>Math.floor(Math.random()*1_000_000);
function clock(seconds:number) {
  const t=Math.floor(seconds);
  return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
}
function read(g:Shift) {
  return {phase:g.phase,score:g.score,hearts:g.hearts,stage:g.level,city:g.job.place,
    time:clock(g.elapsed),par:clock(g.job.par),stars:g.stars,total:g.boxes.length,done:g.done,
    energy:g.energy,combo:g.combo,overdrive:g.overdrive,perfects:g.perfects,warning:g.strike!==null,
    label:g.hold?g.alert:'',carrying:g.carrying,tuning:g.active>=0,band:g.band,wait:Math.ceil(g.cooldown*10)/10};
}

export default function NightShift(){
  const [game]=useState(()=>new Shift());
  const [ui,show]=useState(()=>read(game));
  const [record,setRecord]=useState<RecordData>({level:0,best:0,finished:false});
  const [ready,setReady]=useState(false);
  const [flat,setFlat]=useState(false);
  const [muted,mute]=useState(true);
  const [menu,selectMenu]=useState<null|'roofs'|'lab'>(null);
  const [practice,playPractice]=useState<ReturnType<typeof today>|null>(null);
  const [notice,note]=useState('');
  const [stats,setStats]=useState(fresh);
  const [audio]=useState(()=>new NightAudio());
  const [lab,setLab]=useState(false);
  const puzzleSeed=useRef(0),assisted=useRef(false),prefs=useRef(fresh());
  const best=useRef(record);
  const behind=useRef(false);
  const world=useRef<HTMLDivElement>(null),frame=useRef<HTMLDivElement>(null),knob=useRef<HTMLSpanElement>(null);
  const needle=useRef<HTMLSpanElement>(null), view=useRef<View|null>(null);
  const silent=useRef(true),stick=useRef<number|null>(null),keys=useRef(new Set<string>());
  const intro=ui.phase==='intro'&&!menu,playing=ui.phase==='run',busy=!intro;
  const puzzle=ui.phase==='lab';
  behind.current=Boolean(menu)||lab;
  function toggleAudio(){
    if(silent.current){
      if(!audio.enable())return;
      audio.update(game);audio.play('fuse');
    }else audio.mute();
    silent.current=!silent.current;mute(silent.current);
  }
  function updateProgress(next:ReturnType<typeof fresh>){
    prefs.current=next;setStats(next);saveProgress(next);
  }
  function openPuzzle(level:number,daily:boolean){
    note('');playPractice(daily?today():{level,seed:seed(),daily:false});
  }
  function select(level:number,daily:boolean){
    if(menu==='lab')openPuzzle(level,daily);
    else start(level);
  }
  function solve(mistakes:number,moves:number){
    if(practice){
      const old=prefs.current;
      if(practice.daily && (old.day!==practice.seed||!old.moves||mistakes<old.hints||(mistakes===old.hints&&moves<old.moves))){
        updateProgress({...old,day:practice.seed,moves,hints:mistakes});
      }
      note((practice.daily?'Daily challenge':gridTitles[practice.level])+' solved!');
      playPractice(null);
      audio.play('clear');
    }else{
      game.completeLab(mistakes+Number(assisted.current));
      setLab(false);show(read(game));
    }
  }
  function leavePuzzle(){
    if(practice)playPractice(null);
    else {
      assisted.current=true;
      setLab(false);game.phase='paused';show(read(game));
    }
  }
  function go(x:number,z:number){
    if(game.phase!=='run'||game.active>=0)return;
    resetControls();
    game.route=planRoute(game,{x,z});
  }
  function tap(e:PointerEvent<HTMLDivElement>){
    if(!playing||e.button!==0||stick.current!==null)return;
    if(game.active>=0){press();return;}
    const point=view.current?.pick(e.clientX,e.clientY);
    if(point)go(point.x,point.z);
  }
  function resetControls(){
    keys.current.clear();stick.current=null;game.release();
    if(knob.current)knob.current.style.transform='';
  }
  function pause(){
    resetControls(); game.pause();audio.update(game);show(read(game));
  }
  function start(level:number,points=0,retry=false){
    selectMenu(null);setLab(false);note('');puzzleSeed.current=seed();assisted.current=false;
    resetControls();game.begin(level,points);audio.update(game);show(read(game));
    trackShift(retry?'retry':'start',level);
    frame.current?.focus({preventScroll:true});
  }
  function exit(){
    selectMenu(null);note('');setLab(false);playPractice(null);
    resetControls();game.phase='intro';game.level=0;
    const emit=game.emit;Object.assign(game,new Shift());game.emit=emit;
    show(read(game));
  }
  function resume(){resetControls();game.phase=game.labReady?'lab':'run';audio.update(game);show(read(game));frame.current?.focus({preventScroll:true});}
  function press(){game.action();show(read(game));}
  function move(e:PointerEvent<HTMLDivElement>){
    if(stick.current!==e.pointerId)return;
    game.route=[];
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
    best.current=getRecord();setRecord(best.current);
    prefs.current=progress();setStats(prefs.current);
    const openLink=()=>{
      if(game.phase!=='intro')return;
      const hash=window.location.hash;
      if(hash==='#daily'||hash==='#puzzles'){
        selectMenu('lab');playPractice(hash==='#daily'?today():null);
      }
    };
    openLink();
    window.addEventListener('hashchange',openLink);
    game.emit=(event,pos)=>{
      if(!reduce||event==='blast')view.current?.burst(event,pos);
      audio.play(event);
      if(event==='clear'||event==='won'||event==='lost'){
        const old=best.current;
        if(event!=='lost'){
          const badges=[...prefs.current.badges];
          badges[game.level]=Math.max(badges[game.level],game.stars);
          updateProgress({...prefs.current,badges});
        }
        const next={best:Math.max(old.best,game.score),level:Math.max(old.level,Math.min(jobs.length-1,game.level+(event==='clear'?1:0))),finished:event==='won'||old.finished};
        best.current=next;setRecord(next);try{localStorage.setItem(saveKey,JSON.stringify(next));}catch{}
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
      if(behind.current){previous=now;return;}
      const idle=game.phase!=='run';
      if(idle && previous && now-previous<(reduce||game.phase==='paused'?300:48))return;
      const dt=previous?clamp((now-previous)/1000,0,.12):0;
      previous=now;
      if(level!==game.level)setup();
      const phase=game.phase;audio.update(game);
      if(phase==='run'){
        if(stick.current===null){
          const held=(k:string)=>keys.current.has(k)?1:0;
          if(keys.current.size)game.route=[];
          if(!game.route.length)game.axis={x:held('ArrowRight')+held('KeyD')-held('ArrowLeft')-held('KeyA'),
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
      if(game.phase==='intro'||game.phase==='lab')return;
      if(e.code==='Escape'||e.code==='KeyP'){
        if(!e.repeat && (game.phase==='paused'||game.phase==='run')){e.preventDefault();if(game.phase==='paused')resume();else pause();}
        return;
      }
      if(game.phase!=='run'||e.ctrlKey||e.metaKey||e.altKey)return;
      if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowRight','ArrowLeft','ArrowDown'].includes(e.code)){
        keys.current.add(e.code);e.preventDefault();
      }else if(e.code==='ShiftLeft'||e.code==='ShiftRight'||e.code==='KeyQ'){
        if(!e.repeat)game.surge();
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
    // A slow or unavailable graphics module should never block a run.
    let booted=false;
    const boot=(module?:typeof import('./scene'))=>{
      if(ended||booted)return;
      booted=true;
      window.clearTimeout(deadline);
      web=module;light=!web;
      setup();setReady(true);raf=requestAnimationFrame(loop);
    };
    const deadline=window.setTimeout(()=>boot(),8500);
    void import('./scene').then(boot,()=>boot());
    return ()=>{
      ended=true;window.clearTimeout(deadline);cancelAnimationFrame(raf);view.current?.close();view.current=null;
      window.removeEventListener('hashchange',openLink);
      holder.replaceChildren();audio.dispose();
      window.removeEventListener('keydown',onKey);window.removeEventListener('keyup',keyup);
      window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',visibility);
    };
  },[game,audio]);

  useEffect(()=>{
    if(!puzzle)return;
    resetControls();
    const id=setTimeout(()=>setLab(true),550);
    return ()=>clearTimeout(id);
  },[puzzle]);

  useEffect(()=>{
    if(menu&&!practice){
      frame.current?.focus({preventScroll:true});
      const back=(e:KeyboardEvent)=>{if(e.key==='Escape'){selectMenu(null);note('');}};
      window.addEventListener('keydown',back);
      return ()=>window.removeEventListener('keydown',back);
    }
  },[menu,practice]);

  useEffect(()=>{
    if(!busy)return;
    const before=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const others=Array.from(document.querySelectorAll<HTMLElement>('body > header, body > footer, body > a, [data-shift-guide]'));
    const original=others.map(o=>o.inert);
    others.forEach(o=>o.inert=true);
    return ()=>{document.body.style.overflow=before;others.forEach((o,i)=>o.inert=original[i]);};
  },[busy]);

  return <div style={palette} className={s.stage} ref={frame} data-sheet={!!menu||puzzle||busy&&!playing} data-playing={busy} tabIndex={-1} aria-label="Night Shift LA game" role={busy?'dialog':'region'} aria-modal={busy||undefined}>
    {!ready&&<img alt="" className={s.poster} fetchPriority="high" src="/games/covers/night-shift.webp?v=2" width="1248" height="736"/>}
    <div className={s.world} ref={world} onPointerDown={tap} />
    {intro && <div className={s.welcome}>
      <div className={s.title}>
        <p className={s.tag}><Zap size={17} fill="currentColor"/> Shaffer Arcade · {flat?'2D mode':'3D'}</p>
        <h1 className="sc-display">Night Shift <span>LA</span></h1>
        <p>Dash across five rooftops. Solve the grid puzzles. Take down the transformer that blacked out LA.</p>
        <div className={s.buttons}>
          <button disabled={!ready} type="button" onClick={()=>start(0)}><Play size={18} fill="currentColor"/>{ready?'Start shift':'Loading the city…'}</button>
          <button className={s.outline} type="button" onClick={()=>selectMenu('lab')}>Puzzle lab</button>
        </div>
        <div className={s.shortcuts}>
          {record.level>0&&<button onClick={()=>selectMenu('roofs')}>Choose roof</button>}
          <button onClick={()=>{selectMenu('lab');openPuzzle(0,true);}}>Daily challenge <ArrowRight/></button>
          {record.best>0&&<span>Best {record.best.toLocaleString()}</span>}
        </div>
      </div>
      <Link prefetch={false} className={s.back} href="/games/"><ChevronLeft size={15}/>Arcade</Link>
    </div>}
    {menu&&!practice&&<Dispatch lab={menu==='lab'} best={record.level} stats={stats} notice={notice} onSelect={select} back={exit}/>}
    {(lab||practice)&&<GridLab key={practice?'practice-'+practice.seed:'repair-'+ui.stage}
      level={practice?.level??ui.stage} seed={practice?.seed??puzzleSeed.current} practice={!!practice} onSolve={solve} onExit={leavePuzzle}/>}
    {!menu&&!puzzle&&<div className={s.actions}>
      <button type="button" onClick={toggleAudio} aria-label={muted?'Turn sound on':'Mute sound'}>{muted?<VolumeX/>:<Volume2/>}</button>
      {playing&&<button onClick={pause} aria-label="Pause game"><Pause fill="currentColor"/></button>}
      {busy&&!playing&&<button onClick={exit} aria-label="Exit game"><X/></button>}
    </div>}
    {playing&&<>
      <div className={s.info}>
        <div><strong>{ui.city}</strong><small>Roof {ui.stage+1} / 5 · {ui.time}</small></div>
        <div><strong><Bolt size={17} fill="currentColor"/> {ui.done}/{ui.total}</strong>
          <span aria-label={ui.hearts+' lives'}>{[1,2,3].map(n=><Heart key={n} size={14} fill={n<=ui.hearts?'currentColor':'none'}/>)}</span>
        </div>
        <div><strong>{ui.score}</strong><small>{ui.combo>1?'Chain ×'+ui.combo:'Points'}</small></div>
      </div>
      {ui.stage===4&&<div className={s.boss}><span>Transformer</span>
        {jobs[4].boxes.map((_,i)=><i key={i} data-lit={i<ui.total-ui.done}/>)}</div>}
      <div className={s.prompt} data-tuning={ui.tuning} data-danger={ui.warning&&!ui.tuning} data-boss={ui.stage===4} aria-live="polite">
        {ui.warning&&!ui.tuning?'Get out of the red circle!':ui.label||(ui.tuning?'Tap when the line is centered':ui.carrying?'Bring the fuse to an amber cabinet':ui.done?'Follow the arrow to a blue fuse':'Tap a blue fuse or dash toward it')}
      </div>
      {ui.overdrive>0&&!ui.tuning&&<div className={s.boost} data-boss={ui.stage===4}>Overdrive · {ui.overdrive.toFixed(1)}s</div>}
      {!ui.tuning&&<Radar game={game} go={go}/>}
      {ui.tuning&&<div className={s.meter}><div>
        <i style={{left:(50-ui.band*100)+'%',width:(ui.band*200)+'%'}}/>
        <b/>
        <span ref={needle} /></div>
        <small>Blue locks in · Gold gives overdrive</small>
      </div>}
      <div className={s.stick} aria-label="Drag to move" role="group" data-tuning={ui.tuning}
        onPointerDown={e=>{if(stick.current!==null)return;stick.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);move(e);}}
        onPointerMove={move} onPointerUp={stopStick} onLostPointerCapture={stopStick} onPointerCancel={stopStick}>
        <span ref={knob}/><small>MOVE</small>
      </div>
      {!ui.tuning&&<button className={s.surge} type="button" aria-label={'Surge '+ui.energy+'%'} aria-disabled={ui.energy<100} data-full={ui.energy===100}
        style={{'--charge':ui.energy+'%'} as CSSProperties}
        onClick={()=>{if(ui.energy<100)game.toast('Collect gold cells to charge Surge');else game.surge();show(read(game));}}>
        <span>{ui.energy===100?'READY':ui.energy+'%'}</span> SURGE
      </button>}
      <button className={s.power} type="button" aria-label={ui.tuning?'Lock':'Dash'} data-active={ui.tuning}
        onPointerDown={e=>{e.preventDefault();press();}} onClick={e=>{if(!e.detail)press();}}>
        <Zap size={25} fill="currentColor"/>{ui.tuning?'LOCK':ui.wait>0?ui.wait.toFixed(1)+'s':'DASH'}
      </button>
      <small className={s.keys}>Click to move · WASD · Space to {ui.tuning?'lock':'dash'} · Shift to surge · P to pause</small>
    </>}
    {!menu&&!puzzle&&busy&&!playing&&<div className={s.overlay}><div>
      <p className={s.tag}>Roof {ui.stage+1} / 5 · {ui.city}</p>
      <h2 className="sc-heading">{ui.phase==='paused'?'On break':ui.phase==='won'?'LA is lit!':ui.phase==='lost'?'Shift interrupted':'Block restored'}</h2>
      {(ui.phase==='won'||ui.phase==='clear')&&<strong className={s.stars} aria-label={ui.stars+' of 3 stars'}>{marks(ui.stars)}</strong>}
      <p>{ui.score.toLocaleString()} points · {ui.time} / {ui.par} target</p>
      <p>{ui.phase==='paused'?'Tap a fuse or use the stick. Bring it to an amber cabinet, then lock on the gold stripe for overdrive. Surge stuns all drones.':
          ui.phase==='lost'?'Dash through drones or go around them. Retry from this rooftop with your earlier points.':
          ui.perfects+' perfect locks · '+stats.badges.reduce((a,b)=>a+b,0)+' of 15 stars across LA'}</p>
      <div className={s.buttons}>
        {ui.phase==='paused'?<button onClick={resume}>Resume <Play size={16}/></button>:
          ui.phase==='clear'?<button onClick={()=>start(game.level+1,game.score)}>{jobs[ui.stage+1]?.place} <ArrowRight size={18}/></button>:
          ui.phase==='won'?<button onClick={()=>start(0)}>New run</button>:null}
        <button className={ui.phase==='lost'?'':s.outline} onClick={()=>start(game.level,game.checkpoint,true)}>Retry roof</button>
      </div>
      <div className={s.post}>
      {(ui.phase==='clear'||ui.phase==='won')&&<ShareRun text={'I scored '+ui.score.toLocaleString()+' points through '+ui.city+' in Night Shift LA. Can you beat it?'}/>}
      <button className={s.leave} onClick={exit}>Exit to title</button></div>
    </div></div>}
  </div>;
}
