'use client';
import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import {ArrowRight,BedDouble,BookOpen,Check,ChevronRight,DoorOpen,Eye,Hand,Hammer,Lock,MapPinned,MessageCircle,Navigation2,Package,Phone,Star,Store,Shirt,Users,X,Zap,Pause} from 'lucide-react';
import {Ops,nameOf,type Icon} from './ops';
import * as L from './logic';
import {jobOf,titleFor,twistOf} from './jobs';
import {answers,page,pages} from './book';
import {lootOf} from './loot';
import {skins,hairs,styles,outfits} from '../crew/looks';
import {LoadCalc,Demand} from './Sums';
import s from './ops.module.css';

const icons:Record<Icon,ReactNode>={lend:<Users/>,talk:<MessageCircle/>,look:<Eye/>,work:<Hammer/>,leave:<DoorOpen/>,carry:<Package/>,phone:<Phone/>,bed:<BedDouble/>,locker:<Shirt/>,shop:<Store/>,skate:<Zap/>,enter:<DoorOpen/>};
const css=(n:number)=>'#'+n.toString(16).padStart(6,'0');
const money=(n:number)=>(n<0?'-$':'$')+Math.abs(Math.round(n)).toLocaleString();
export const Stars=({n,size=16}:{n:number;size?:number})=><span className={s.stars} aria-label={n+' stars'}>{[1,2,3,4,5].map(i=><Star key={i} size={size} data-on={n>=i-.25} fill={n>=i-.25?'currentColor':'none'}/>)}</span>;

export type Progress=[string,number,number][];
export function OpsView({ops,progress,pause}:{ops:Ops;progress:Progress;pause:()=>void}){
 const c=ops.c,p=ops.panel,way=ops.mode==='site'?ops.stage?.way:null;
 const aim=<span><small>{ops.where==='hq'?'Day '+c.day+' · '+L.ranks[c.rank].name:c.active?titleFor(c.active.call):''}</small><b>{ops.objective||'Shaffer garage'}</b></span>;
 return <div className={s.ops} data-mode={ops.mode}>
  {ops.mode==='site'&&!ops.talk&&!ops.card&&!p&&<header className={s.top}>
   {way?<button className={s.goal} onClick={()=>ops.follow()}><Navigation2 fill="currentColor" style={{transform:'rotate('+way.turn+'rad)'}}/>{aim}<em>{ops.stage!.going?'Stop':'Go'}</em></button>:<div className={s.goal}>{aim}</div>}
   <Clock ops={ops}/><button aria-label="Pause" className={s.round} onClick={pause}><Pause size={19} fill="currentColor"/></button></header>}
  {ops.mode==='site'&&!p&&!ops.talk&&!ops.card&&!c.seen.includes('walked')&&<div className={s.walk} aria-hidden="true"><Hand size={30} fill="currentColor"/>Drag to walk, or tap a spot</div>}
  {ops.mode==='site'&&!p&&ops.actions.length>0&&<div className={s.actions}>{ops.actions.map((a,i)=><button key={a.label} data-main={i===0} onClick={a.run}>{icons[a.icon]}<span>{a.label}</span></button>)}</div>}
  {ops.mode==='bench'&&<BenchHud ops={ops} pause={pause}/>}
  {ops.pops.map(q=><div key={q.id} className={s.pop} data-good={q.good} role="status" style={{left:q.x*100+'%',top:q.y*100+'%'}}>{q.text}</div>)}
  {ops.toast&&!p&&!ops.talk&&!ops.card&&<div className={s.toast} role="status">{ops.toast}</div>}
  {ops.stamp&&!p&&!ops.talk&&!ops.card&&<div key={ops.stamp.id} className={s.stamp} data-good={ops.stamp.good} role="status"><b className="sc-display">{ops.stamp.text}</b>{ops.stamp.sub&&<span>{ops.stamp.sub}</span>}</div>}
  {ops.talk&&<Speech ops={ops}/>}
  {ops.card&&<button key={ops.card.title} ref={e=>{const box=e?.offsetParent;if(ops.stage)ops.stage.low=e&&box&&box.clientHeight>540?1-e.offsetTop/box.clientHeight:0;}} className={s.speech+' '+s.card} autoFocus onClick={()=>ops.next()}><span className={s.who} data-bad={ops.card.bad}>{ops.card.bad?'Problem':'Not a problem'}</span><b>{ops.card.title}</b><p>{ops.card.text}</p>
   {ops.card.page&&<span className={s.learn}><BookOpen size={17}/><span><b>{page(ops.card.page).title}.</b> {page(ops.card.page).text}</span></span>}<ChevronRight className={s.more}/></button>}
  {p&&<div className={s.shade} data-panel={p}>{p==='newme'?<Locker ops={ops} first/>:p==='locker'?<Locker ops={ops}/>:p==='phone'?<PhonePanel ops={ops} progress={progress}/>:p==='quote'?<Quote ops={ops}/>:p==='permit'?<Permit ops={ops}/>:p==='inspect'?<Inspect ops={ops}/>:p==='report'?<Report ops={ops}/>:p==='exam'?<Exam ops={ops}/>:p==='shop'?<Shop ops={ops}/>:p==='night'?<Night ops={ops}/>:p==='loadcalc'&&ops.step?<LoadCalc step={ops.step} done={r=>ops.result(r)} sfx={ok=>ops.sfx(ok?'good':'bad')}/>:p==='demand'?<Demand done={r=>ops.result(r)} sfx={ok=>ops.sfx(ok?'good':'bad')}/>:null}</div>}
  {ops.wipe>0&&<div className={s.wipe} style={{opacity:Math.min(1,ops.wipe*1.6)}}/>}
 </div>;
}
function Clock({ops}:{ops:Ops}){
 const a=ops.c.active;if(!a||a.beat!=='work')return null;const t=twistOf(a.call.twist);if(!t.rush)return null;const left=Math.max(0,Math.ceil(t.rush-a.clock));
 return <div className={s.clock} data-low={left<40}>{Math.floor(left/60)}:{String(left%60).padStart(2,'0')}</div>;
}
function Speech({ops}:{ops:Ops}){
 const t=ops.talk!,text=t.line[1],shown=text.slice(0,Math.floor(t.shown));
 return <button className={s.speech} autoFocus onClick={()=>ops.next()} aria-label={nameOf(t.line[0])+': '+text}><span className={s.who}>{nameOf(t.line[0])}{ops.wire&&t.line[0]==='jo'&&<><Phone size={14} fill="currentColor"/><span className={s.sr}>on the phone</span></>}</span><p>{shown}<span className={s.ghost}>{text.slice(shown.length)}</span></p>{t.shown>=text.length&&<ChevronRight className={s.more}/>}</button>;
}
// ------------------------------------------------------------------ workbench overlay
function BenchHud({ops,pause}:{ops:Ops;pause:()=>void}){
 const run=ops.bench?.run,dot=useRef<HTMLDivElement>(null),bar=useRef<HTMLElement>(null),foot=useRef<HTMLElement>(null),idle=useRef(0),kind=ops.step?.kind??'',teach=!ops.c.seen.includes('did:'+kind);
 useEffect(()=>{let id=0,t0=0,alive=true;idle.current=performance.now()-(teach?1900:0);
  const loop=(now:number)=>{if(!alive)return;id=requestAnimationFrame(loop);const b=ops.bench,d=dot.current;if(!b||!d)return;
   if(b.pointer.down)idle.current=now;const cue=now-idle.current>(teach?2600:6500)&&b.run&&!b.run.over?b.run.cue():null;
   if(!cue||b.pointer.down){d.style.opacity='0';t0=now;return;}
   const path=[cue.from,...(cue.via??[]),...(cue.to?[cue.to]:[])],k=((now-t0)/(cue.via?3600:1500))%1,q=Math.max(0,Math.min(path.length-1.001,k*(path.length-1)*1.15)),i=Math.floor(Math.min(q,path.length-1)),f=Math.min(1,q-i),a=path[i],z=path[Math.min(path.length-1,i+1)],p=b.screen({x:a.x+(z.x-a.x)*f,y:a.y+(z.y-a.y)*f});
   d.style.opacity=path.length>1?String(Math.min(1,k*8,(1-k)*5)):'1';d.style.left=p.x*100+'%';d.style.top=p.y*100+'%';d.dataset.hold=String(!!cue.hold);d.dataset.tap=String(path.length===1);};
  id=requestAnimationFrame(loop);return ()=>{alive=false;cancelAnimationFrame(id);if(!ops.c.seen.includes('did:'+kind)&&kind)ops.set(L.saw(ops.c,'did:'+kind),true);};
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[ops,kind]);
 // Tell the camera how much room the words take, so the work is never behind them.
 useLayoutEffect(()=>{const b=ops.bench,top=bar.current,low=foot.current,box=top?.offsetParent as HTMLElement|null;if(!b||!top||!low||!box)return;
  const fit=()=>{const w=box.clientWidth,h=box.clientHeight,side=h<=540&&w>h;b.inset=side?{top:10,bottom:10,left:Math.max(top.offsetLeft+top.offsetWidth,low.offsetLeft+low.offsetWidth)+10,right:10}:{top:top.offsetTop+top.offsetHeight+8,bottom:Math.max(h-low.offsetTop,h-(low.offsetTop+low.offsetHeight)+70)+8,left:0,right:0};};
  fit();const seen=new ResizeObserver(fit);seen.observe(box);seen.observe(top);return ()=>seen.disconnect();
 },[ops,kind]);
 if(!run)return null;const [a,n]=run.parts;
 return <><header ref={bar} className={s.benchtop}><div><b>{ops.step?.say}</b><div className={s.pips}>{Array.from({length:Math.min(12,n)},(_,i)=><i key={i} data-on={i<a*Math.min(12,n)/n}/>)}</div></div><Clock ops={ops}/><button aria-label="Pause" className={s.round} onClick={pause}><Pause size={19} fill="currentColor"/></button></header>
  <div ref={dot} className={s.finger} aria-hidden="true"><Hand size={34} fill="currentColor"/></div>
  <footer ref={foot} className={s.hint}><p role="status">{run.hint}</p>{run.button&&<button className={s.primary} onClick={()=>run.button?.press()}>{run.button.label}</button>}</footer></>;
}
// ------------------------------------------------------------------ panels
const Head=({title,sub,close}:{title:string;sub?:ReactNode;close?:()=>void})=><div className={s.head}><div><h2 className="sc-display">{title}</h2>{sub&&<p className={s.muted}>{sub}</p>}</div>{close&&<button className={s.round} aria-label="Close" onClick={close}><X size={20}/></button>}</div>;
function Locker({ops,first=false}:{ops:Ops;first?:boolean}){
 const m=ops.c.me,[tab,setTab]=useState(first?'skin':'outfit');
 return <div className={s.sheet+' '+s.low} role="dialog" aria-modal="true" aria-label={first?'Create your electrician':'Locker'}>
  <Head title={first?'Who’s showing up?':'Locker'} close={first?undefined:()=>ops.shut()}/>
  <div className={s.tabs}>{[...(first?[]:[['outfit','Outfits']]),['skin','Skin'],['hair','Hair'],['color','Color'],['face','Face']].map(([k,t])=><button key={k} aria-pressed={tab===k} onClick={()=>setTab(k)}>{t}</button>)}</div>
  {tab==='outfit'&&!first?<div className={s.list}>{outfits.map(o=>{const got=ops.c.outfits.includes(o.id);return <button key={o.id} disabled={!got} data-on={m.outfit===o.id} onClick={()=>ops.style({outfit:o.id})}><span><b>{o.name}</b><small>{got?m.outfit===o.id?'Wearing it':'Tap to wear':o.how}</small></span>{got?m.outfit===o.id&&<Check/>:<Lock size={18}/>}</button>;})}</div>:
  <div className={s.looks}>
   {tab==='skin'&&<Row label="Skin">{skins.map((k,i)=><button key={i} aria-label={'Skin tone '+(i+1)} aria-pressed={m.skin===i} className={s.swatch} style={{background:css(k)}} onClick={()=>ops.style({skin:i})}/>)}</Row>}
   {tab==='hair'&&<Row label="Hairstyle">{styles.map(k=><button key={k} aria-pressed={m.style===k} className={s.chip} onClick={()=>ops.style({style:k})}>{{crop:'Short',quiff:'Quiff',curls:'Curls',bun:'Bun',long:'Long',none:'None'}[k]}</button>)}</Row>}
   {tab==='color'&&<Row label="Hair color">{hairs.map((k,i)=><button key={i} aria-label={'Hair color '+(i+1)} aria-pressed={m.hair===i} className={s.swatch} style={{background:css(k)}} onClick={()=>ops.style({hair:i})}/>)}</Row>}
   {tab==='face'&&<Row label="Face">{(['none','beard','tash','specs','shades'] as const).map(k=><button key={k} aria-pressed={m.face===k} className={s.chip} onClick={()=>ops.style({face:k})}>{{none:'Clean',beard:'Beard',tash:'Mustache',specs:'Glasses',shades:'Shades'}[k]}</button>)}</Row>}
  </div>}
  {first&&<button className={s.primary+' '+s.wide} onClick={()=>ops.made()}>Clock in <ArrowRight size={20}/></button>}
 </div>;
}
const Row=({label,children}:{label:string;children:ReactNode})=><div className={s.row} role="group" aria-label={label}><small>{label}</small><div>{children}</div></div>;
function PhonePanel({ops,progress}:{ops:Ops;progress:Progress}){
 const c=ops.c,[tab,setTab]=useState('calls'),next=L.ranks[Math.min(4,c.rank+1)],from=L.ranks[c.rank].hours,pct=c.rank>=4?100:Math.min(100,100*(c.hours-from)/(next.hours-from));
 return <div className={s.sheet} role="dialog" aria-modal="true" aria-label="Phone">
  <Head title={'Day '+c.day} sub={<>{L.ranks[c.rank].name} · {money(c.cash)} · {c.stars.toFixed(1)} stars</>} close={()=>ops.shut()}/>
  <div className={s.hours}><i style={{width:pct+'%'}}/></div><p className={s.muted}>{c.hours.toLocaleString()} hours on the job. {L.examReady(c)?'You’re ready for the exam. Talk to Jo at the shop.':'Next: '+L.ranks[c.rank].next}</p>
  <div className={s.tabs}>{[['calls','Calls'],['crew','Crew'],['book','Book'],['fans','You']].map(([k,t])=><button key={k} aria-pressed={tab===k} onClick={()=>setTab(k)}>{t}</button>)}</div>
  {tab==='calls'&&<div className={s.list}>
   {L.examReady(c)&&!c.active&&<button className={s.exam} onClick={()=>ops.toExam()}><span><b>{c.rank?'C-10 exam day':'State exam day'}</b><small>Jo has your papers at the shop. Go see her before you take a call.</small></span><ArrowRight/></button>}
   {c.active?<div className={s.now}><b>{titleFor(c.active.call)}</b><small>{L.areaOf(c.active.call)} · in progress</small>{!c.active.call.story&&<button onClick={()=>{ops.set(L.drop(c));ops.shut();}}>Pass on this one</button>}</div>:c.worked?<p>You’re done for today. End the day on the shop couch, or from the button below.</p>:
    c.calls.map((x,i)=>{const j=jobOf(x.job),t=twistOf(x.twist);return <button key={i} onClick={()=>ops.take(i)}><span><b>{titleFor(x)}</b><small>{nameOf(x.client)} · {L.areaOf(x)}{L.boss(c)?' · '+money(j.wage*(x.story?1:.8)*t.pay):''}</small><em>{x.story?j.teaser:t.name+'. '+t.text}</em></span>{x.story?<span className={s.tag}>Story</span>:<ChevronRight/>}</button>;})}
   {c.worked&&!c.active&&<button className={s.primary+' '+s.wide} onClick={()=>ops.sleep()}><BedDouble size={19}/>End the day</button>}
   {c.rank>=3&&c.crew.length>0&&!c.sent&&<><h3>Send a helper on a second call</h3>{Object.keys(c.best).filter(id=>id!=='larrys').slice(0,4).map(id=><button key={id} onClick={()=>ops.set(L.send(c,id))}><span><b>{jobOf(id).again}</b><small>Results at the end of the day</small></span><ChevronRight/></button>)}</>}
   {c.sent&&<p className={s.muted}>A helper is out on “{jobOf(c.sent).again}.”</p>}
  </div>}
  {tab==='crew'&&<div className={s.list}>{c.rank<1&&<p>You can bring a helper once you’re a journey electrician.</p>}{(Object.keys(L.helpers) as L.HelperId[]).filter(h=>h!=='larry'||c.crew.includes('larry')).map(h=>{const x=L.helpers[h],on=c.crew.includes(h);return <div key={h} className={s.now}><b>{x.name}</b><small>{x.line}</small><em>{x.perk}</em>{on?h!=='larry'&&<button onClick={()=>ops.set(L.letGo(c,h))}>Let {x.name} go</button>:<button className={s.primary} disabled={!L.canHire(c,h)} onClick={()=>ops.set(L.hire(c,h))}>{L.canHire(c,h)?'Hire '+x.name:c.rank<1?'Locked':'No free desk'}</button>}</div>;})}{c.rank>=3&&<p className={s.muted}>Payroll goes out every fifth day.</p>}</div>}
  {tab==='book'&&<div className={s.pages}><p className={s.muted}>{c.known.length} of {pages.length} pages. They come back on the exams.</p>{pages.map(q=>c.known.includes(q.id)?<details key={q.id}><summary>{q.title}</summary><p>{q.text}</p></details>:<div key={q.id} className={s.locked}><Lock size={14}/>Learn this on a job</div>)}<p className={s.fine}>A game, simplified. Real electrical work takes a license, a permit and local code.</p></div>}
  {tab==='fans'&&<div className={s.pages}><p className={s.big}>{Math.round(100*progress.reduce((n,[,a,b])=>n+a/b,0)/progress.length)} percent legend</p>{progress.map(([name,a,b])=><div key={name} className={s.bar}><span>{name}</span><b>{a} of {b}</b><i><em style={{width:100*a/b+'%'}}/></i></div>)}{c.rank>=4&&<button className={s.again} onClick={()=>ops.replay()}><Star size={18}/>Watch the ending again</button>}<h3>Found in walls and attics</h3>{c.loot.length?<ul className={s.finds}>{c.loot.map(id=>lootOf(id)).map(x=>x&&<li key={x.id}><b>{x.name}</b><span>{x.text}</span></li>)}</ul>:<p>Nothing yet. Fish a wall or cross an attic and keep your eyes open.</p>}<h3>Reviews</h3>{c.reviews.length?c.reviews.map((r,i)=><blockquote key={i}><Stars n={r.stars}/><p>{r.text}</p><small>{nameOf(r.who)}, day {r.day}</small></blockquote>):<p>No reviews yet. Go earn one.</p>}</div>}
 </div>;
}
function Quote({ops}:{ops:Ops}){
 const c=ops.c,a=c.active!,j=jobOf(a.call.job),k=L.costs(c,j),[price,setPrice]=useState(()=>Math.round(k.total*1.35/10)*10);
 return <div className={s.sheet} role="dialog" aria-modal="true" aria-label="Estimate"><Head title="Estimate" sub={titleFor(a.call)+' · '+nameOf(a.call.client)}/>
  <table className={s.sum}><tbody><tr><td>Materials</td><td>{money(k.parts)}</td></tr>{k.permit>0&&<tr><td>Permit</td><td>{money(k.permit)}</td></tr>}<tr><td>Labor, {j.labor} hours</td><td>{money(k.labor)}</td></tr><tr><th>What it costs you</th><th>{money(k.total)}</th></tr></tbody></table>
  <label className={s.price}>Your price<b>{money(price)}</b><input type="range" min={Math.round(k.total*.9/10)*10} max={Math.round(j.budget*1.5/10)*10} step={10} value={price} onChange={e=>{setPrice(+e.target.value);ops.verdict='';}}/></label>
  <p className={s.muted}>{price>k.total?'You keep '+money(price-k.total)+', about '+Math.round(100*(price-k.total)/price)+' percent.':'You’d lose '+money(k.total-price)+'.'} Down payment: {money(L.cap(price))}. In California that’s 10 percent or $1,000, whichever is less.</p>
  <p className={s.status} role="status">{ops.verdict}</p><button className={s.primary+' '+s.wide} onClick={()=>ops.price(price)}>Send it</button></div>;
}
function Permit({ops}:{ops:Ops}){const j=ops.job!;return <div className={s.sheet} role="dialog" aria-modal="true" aria-label="Permit"><Head title="Pull the permit" sub={money(j.permit)+' to the city'}/><p>{page('permit').text}</p><button className={s.primary+' '+s.wide} onClick={()=>ops.permit()}>Pull the permit</button><button className={s.wide} onClick={()=>ops.pop('“Larry never pulls permits.” Exactly.',false,.5,.3)}>What if we skipped it?</button></div>;}
function Inspect({ops}:{ops:Ops}){
 // Made once. A new list on every redraw would restart the timer below and it would never get there.
 const [list]=useState(()=>L.inspection(ops.c)),[n,setN]=useState(0);
 useEffect(()=>{if(n>=list.length)return;const t=setTimeout(()=>{ops.sfx(list[n].ok?'tick':'bad');setN(n+1);},620);return ()=>clearTimeout(t);},[n,list,ops]);
 return <div className={s.sheet+' '+s.low} role="dialog" aria-modal="true" aria-label="Inspection"><Head title="Inspection" sub="Inspector Pell is looking. Loudly."/><ul className={s.checks}>{list.slice(0,n).map((x,i)=><li key={i} data-ok={x.ok}>{x.ok?<Check size={18}/>:<X size={18}/>}{x.text}</li>)}</ul>{n>=list.length&&<button className={s.primary+' '+s.wide} onClick={()=>ops.passed()}>{list.every(x=>x.ok)?'Get the signature':'Fix it and sign off'}</button>}</div>;
}
function Report({ops}:{ops:Ops}){
 const b=ops.bill!,fresh=[...new Set(ops.learned)];return <div className={s.sheet+' '+s.low} role="dialog" aria-modal="true" aria-label="Job complete"><div className={s.grade}><Stars n={b.stars} size={34}/></div><blockquote><p>“{b.review}”</p><small>{nameOf(b.who)}</small></blockquote>
  <table className={s.sum}><tbody>{b.lines.map(([k,v],i)=><tr key={i}><td>{k}</td><td>{money(v)}</td></tr>)}<tr><th>You take home</th><th>{money(b.total)}</th></tr></tbody></table><p className={s.muted}>+{b.hours.toLocaleString()} hours toward your license{b.unlocked.length?'. New outfit in your locker.':'.'}</p>{fresh.length>0&&<details className={s.fresh}><summary><BookOpen size={18}/>{fresh.length===1?'1 new code book page':fresh.length+' new code book pages'}<ChevronRight size={18}/></summary><p>{fresh.map(id=>page(id).title).join('. ')}. Read them in your phone.</p></details>}<button className={s.primary+' '+s.wide} onClick={()=>ops.collected()}>{b.promoted?'Jo wants a word':'Nice work'} <ArrowRight size={19}/></button></div>;
}
function Exam({ops}:{ops:Ops}){
 const q=ops.c.quiz,[pick,setPick]=useState<number|null>(null),id=q?.ids[q.at];if(!q||!id)return null;const p=page(id),list=answers(id);
 return <div className={s.sheet} role="dialog" aria-modal="true" aria-label={q.title} key={id}><Head title={q.title} sub={q.pop?'Get it right for $25 and 150 hours.':'Question '+(q.at+1)+' of '+q.ids.length+'. '+q.need+' right to pass.'}/><p className={s.ask}>{p.ask}</p>
  <div className={s.list}>{list.map((a,i)=><button key={a.text} disabled={pick!==null} data-pick={pick===null?undefined:a.right?'yes':pick===i?'no':undefined} onClick={()=>{setPick(i);ops.sfx(a.right?'good':'bad');}}><span>{a.text}</span>{pick!==null&&a.right&&<Check/>}</button>)}</div>
  {pick!==null&&<><p className={s.learn}><BookOpen size={17}/><span>{p.text}</span></p><button className={s.primary+' '+s.wide} onClick={()=>{const ok=list[pick].right;setPick(null);ops.answer(ok);}}>Next</button></>}</div>;
}
function Shop({ops}:{ops:Ops}){const c=ops.c;return <div className={s.sheet} role="dialog" aria-modal="true" aria-label="Upgrades"><Head title="Upgrades" sub={'You have '+money(c.cash)+'. They show up in the shop.'} close={()=>ops.shut()}/><div className={s.list}>{L.upgrades.map(u=>{const got=L.has(c,u.id),locked=c.rank<u.rank;return <button key={u.id} disabled={got||locked||c.cash<u.cost} onClick={()=>{ops.set(L.buy(c,u.id));ops.sfx('coin');ops.hq();ops.panel='shop';ops.change();}}><span><b>{u.name}</b><small>{u.text}</small></span><strong>{got?<Check/>:locked?L.ranks[u.rank].name.split(' ')[0]:money(u.cost)}</strong></button>;})}</div></div>;}
function Night({ops}:{ops:Ops}){const n=ops.night!,c=ops.c;return <div className={s.sheet} role="dialog" aria-modal="true" aria-label="End of the day"><Head title={'Good night, day '+(n.day-1)} sub={L.ranks[c.rank].name+' · '+c.hours.toLocaleString()+' hours · '+money(c.cash)}/>{n.notes.length>0&&<ul className={s.checks}>{n.notes.map((x,i)=><li key={i} data-ok="true"><Check size={18}/>{x}</li>)}</ul>}<p>{c.calls.length===1?'One call':c.calls.length+' calls'} on the board for tomorrow.{L.examReady(c)?' And Jo has exam papers with your name on them.':''}</p><button className={s.primary+' '+s.wide} onClick={()=>ops.wake()}>Start day {c.day} <ArrowRight size={19}/></button></div>;}
void MapPinned;
