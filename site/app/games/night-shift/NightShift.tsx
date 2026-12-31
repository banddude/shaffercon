'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Bolt, ChevronLeft, Heart, Pause, Play, Volume2, VolumeX, X, Zap } from 'lucide-react';
import { clamp, jobs, Shift, type RecordData } from './game';
import { better, fresh, Saves, today, type Campaign, type Progress, type StorageMode } from './saves';
import type { BoardSave } from './puzzleSave';
import { NightAudio } from './audio';
import { planRoute } from './waypoints';
import GridLab from './GridLab';
import { gridTitles, inspectGrid, makeGrid } from './gridLogic';
import { Dispatch, marks, Radar, ShareRun } from './Dispatch';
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
  const [saves]=useState(()=>new Saves());
  const [campaign,setCampaign]=useState<Campaign|null>(null);
  const [mode,setMode]=useState<StorageMode|null>(null);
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
  const puzzleSeed=useRef(0),board=useRef<BoardSave|undefined>(undefined),prefs=useRef(fresh());
  const lastSave=useRef('');
  const best=useRef(record);
  const behind=useRef(false);
  const world=useRef<HTMLDivElement>(null),frame=useRef<HTMLDivElement>(null),knob=useRef<HTMLSpanElement>(null);
  const needle=useRef<HTMLSpanElement>(null), view=useRef<View|null>(null);
  const silent=useRef(true),stick=useRef<number|null>(null),keys=useRef(new Set<string>());
  const intro=ui.phase==='intro'&&!menu,playing=ui.phase==='run',busy=!intro;
  const puzzle=ui.phase==='lab';
  const current=campaign?.run;
  const canContinue=Boolean(current || (record.level>0&&!record.finished));
  const roof=current?.level??record.level;
  const solvedCount=stats.practice.filter(Boolean).length;
  const warning=mode==='tab'?'Saved in this tab only. Closing it clears progress.':
    mode==='memory'?'Storage unavailable. Leaving this page clears progress.':'';
  const draft=practice?(practice.daily?stats.daily:stats.pending[practice.level]):null;
  behind.current=Boolean(menu)||lab;
  function toggleAudio(){
    if(silent.current){
      if(!audio.enable())return;
      audio.update(game);audio.play('fuse');
    }else audio.mute();
    silent.current=!silent.current;mute(silent.current);
  }
  function updateProgress(next:Progress){
    prefs.current=next;
    saves.saveProfile(next);
    setStats(next);
  }
  function syncProfile(){
    best.current=saves.record();setRecord(best.current);
    prefs.current=saves.profile();setStats(prefs.current);
    setCampaign(saves.campaign());
  }
  function snapshot(){
    const run=game.snapshot();
    if(!run)return;
    const next={run,seed:puzzleSeed.current,board:run.phase==='lab'?board.current:undefined};
    // A hidden, paused tab should not overwrite a newer run on final unmount.
    const raw=JSON.stringify(next);
    if(lastSave.current===raw)return;
    saves.saveCampaign(next);
    lastSave.current=raw;
  }
  function checkpoint(level:number,points:number){
    const next=new Shift();
    next.begin(level,points);
    const run=next.snapshot();
    if(run)saves.saveCampaign({run,seed:seed()});
    lastSave.current='';
  }
  function openPuzzle(level:number,daily:boolean){
    note('');
    const pending=prefs.current.pending[level];
    playPractice(daily?today():{level,seed:pending?.seed??seed(),daily:false});
  }
  function confirmReplace(){
    return window.confirm('Replace your saved shift? Your best score, stars and unlocked roofs will stay.');
  }
  function select(level:number,daily:boolean){
    if(menu==='lab')openPuzzle(level,daily);
    else if(current&&current.level===level)continueGame();
    else if(!current||confirmReplace())start(level);
  }
  // GridLab publishes in the input event, before a tab can close. Committing
  // the result here keeps the victory visible without making Continue a save.
  function saveBoard(next:BoardSave,solved:boolean){
    if(practice){
      const old=prefs.current;
      const {level,seed}=practice;
      const active=solved?null:{level,seed,board:next};
      const result={moves:next.moves,hints:next.hints};
      if(practice.daily){
        const record=solved?better(old.day===seed?old:null,result):null;
        updateProgress({...old,daily:active,...(record?{day:seed,moves:record.moves,hints:record.hints}:{})});
      }else{
        const pending=old.pending.slice(),scores=old.practice.slice();
        pending[level]=active;
        if(solved)scores[level]=better(scores[level],result);
        updateProgress({...old,pending,practice:scores});
      }
      if(solved){
        note((practice.daily?'Daily challenge':gridTitles[level])+' solved!');
        audio.play('clear');
      }
    }else if(game.phase==='lab'){
      board.current=next;
      if(solved)game.completeLab(next.hints);
      else snapshot();
    }
  }
  function leavePuzzle(){
    if(practice){playPractice(null);return;}
    // A solved board has already advanced to clear/won in the simulation.
    if(game.phase==='lab'){game.phase='paused';snapshot();}
    setLab(false);show(read(game));
    frame.current?.focus({preventScroll:true});
  }
  function continueGame(){
    const saved=saves.campaign();
    if(!saved||!game.restore(saved.run)){
      if(!record.finished&&record.level>0){start(record.level);return;}
      syncProfile();selectMenu(null);return;
    }
    lastSave.current='';
    board.current=saved.board;
    puzzleSeed.current=saved.seed;
    resetControls();selectMenu(null);note('');playPractice(null);
    if(saved.board&&inspectGrid(makeGrid(game.level,saved.seed),saved.board.values).solved){
      game.completeLab(saved.board.hints);
    }
    setLab(game.phase==='lab');
    audio.update(game);show(read(game));
    frame.current?.focus({preventScroll:true});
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
    resetControls(); game.pause();snapshot();audio.update(game);show(read(game));
  }
  function start(level:number,points=0,retry=false){
    selectMenu(null);setLab(false);note('');puzzleSeed.current=seed();board.current=undefined;lastSave.current='';
    resetControls();game.begin(level,points);audio.update(game);show(read(game));
    trackShift(retry?'retry':'start',level);
    frame.current?.focus({preventScroll:true});
  }
  function exit(){
    selectMenu(null);note('');setLab(false);playPractice(null);
    snapshot();syncProfile();resetControls();game.phase='intro';game.level=0;
    const emit=game.emit;Object.assign(game,new Shift());game.emit=emit;
    show(read(game));
  }
  function resume(){
    resetControls();game.phase=game.labReady?'lab':'run';
    setLab(game.labReady);audio.update(game);show(read(game));frame.current?.focus({preventScroll:true});
  }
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
    if(stick.current===e.pointerId){resetControls();snapshot();}
  }

  useEffect(()=>{
    const holder=world.current!;
    let ended=false,raf=0,previous=0,time=0,lastHUD=0,lastWrite=0,level=-1;
    let web:typeof import('./scene')|undefined,light=false;
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    saves.connect(setMode);syncProfile();
    const refresh=()=>{if(game.phase==='intro'&&!behind.current)syncProfile();};
    window.addEventListener('pageshow',refresh);
    window.addEventListener('storage',refresh);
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
        best.current=saves.saveRecord(next);setRecord(best.current);
        if(event==='won')saves.saveCampaign(null);
        else if(event==='lost')checkpoint(game.level,game.checkpoint);
        else checkpoint(game.level+1,game.score);
        if(event!=='lost')trackShift(event==='won'?'win':'complete',game.level);
      }else snapshot();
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
        const lock=game.active;
        game.tick(dt);
        if(now-lastWrite>=1400||lock!==game.active){lastWrite=now;snapshot();}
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
    const keyup=(e:KeyboardEvent)=>{if(keys.current.delete(e.code))snapshot();};
    const blur=()=>{if(game.phase==='run')pause();else snapshot();};
    const visibility=()=>{if(document.hidden)blur();previous=0;};
    window.addEventListener('keydown',onKey);window.addEventListener('keyup',keyup);
    window.addEventListener('pagehide',blur);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',visibility);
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
      snapshot();
      window.removeEventListener('pagehide',blur);window.removeEventListener('pageshow',refresh);
      window.removeEventListener('storage',refresh);
      ended=true;window.clearTimeout(deadline);cancelAnimationFrame(raf);view.current?.close();view.current=null;
      window.removeEventListener('hashchange',openLink);
      holder.replaceChildren();audio.dispose();
      window.removeEventListener('keydown',onKey);window.removeEventListener('keyup',keyup);
      window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',visibility);
    };
  },[game,audio,saves]);

  useEffect(()=>{
    if(!puzzle||lab)return;
    resetControls();
    const id=setTimeout(()=>setLab(true),550);
    return ()=>clearTimeout(id);
  },[puzzle,lab]);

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
    {!ready&&<img alt="Night Shift LA 3D rooftop electrician game cover art" className={s.poster} fetchPriority="high" src="/games/covers/night-shift.webp?v=2" width="1248" height="736"/>}
    <div className={s.world} ref={world} onPointerDown={tap} />
    {intro && <div className={s.welcome}>
      <div className={s.title}>
        <p className={s.tag}><Zap size={17} fill="currentColor"/> Shaffer Arcade · {flat?'2D mode':'3D'}</p>
        <h1 className="sc-display">Night Shift <span>LA</span></h1>
        {canContinue?<p className={s.saved}>
          <strong>{jobs[roof].place}</strong> · {current?.done??0}/{jobs[roof].boxes.length} repairs · {(current?.score??0).toLocaleString()} points
          {current?.phase==='lab'?' · Grid puzzle':current?.carrying?' · Carrying a fuse':''}
        </p>:<p>Dash across five rooftops. Solve the grid puzzles. Take down the transformer that blacked out LA.</p>}
        <div className={s.buttons}>
          <button disabled={!ready} type="button" onClick={()=>canContinue?continueGame():start(0)}><Play size={18} fill="currentColor"/>{ready?canContinue?'Continue':'Start shift':'Loading the city…'}</button>
          <Link prefetch={false} className={s.explore} href="/games/day-shift/">Explore LA <ArrowRight size={18}/></Link>
        </div>
        <div className={s.shortcuts}>
          <button type="button" onClick={()=>selectMenu('lab')}>Puzzle lab</button>
          <button onClick={()=>{selectMenu('lab');openPuzzle(0,true);}}>Daily challenge <ArrowRight/></button>
          {(canContinue||record.level>0)&&<button onClick={()=>selectMenu('roofs')}>Choose roof</button>}
          {canContinue&&<button disabled={!ready} onClick={()=>{if(confirmReplace())start(0);}}>New shift</button>}
        </div>
        {(solvedCount>0||record.best>0)&&<small className={s.totals}>{[record.best?'Best '+record.best.toLocaleString():'',solvedCount?solvedCount+'/5 lab puzzles solved':''].filter(Boolean).join(' · ')}</small>}
        {warning&&<small className={s.storage} role="status">{warning}</small>}
      </div>
      <Link prefetch={false} className={s.back} href="/games/"><ChevronLeft size={15}/>Arcade</Link>
    </div>}
    {menu&&!practice&&<Dispatch lab={menu==='lab'} best={Math.max(record.level,roof)} stats={stats} run={current} notice={notice} onSelect={select} back={exit}/>}
    {(lab||practice)&&<GridLab key={practice?'practice-'+practice.seed:'repair-'+ui.stage}
      level={practice?.level??ui.stage} seed={practice?.seed??puzzleSeed.current} practice={!!practice} daily={!!practice?.daily} initial={practice?(draft?.seed===practice.seed?draft.board:undefined):board.current}
      onFeedback={event=>audio.play(event)} onBoard={saveBoard} onSolve={leavePuzzle} onExit={leavePuzzle}/>}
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
      {warning&&<small className={s.storage} role="status">{warning}</small>}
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
