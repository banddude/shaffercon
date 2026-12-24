// The career: calls, days, money, crew, exams and ranks. Pure rules with no
// DOM, so the whole climb from apprentice to contractor can be tested.
import {jobs,jobOf,titleFor,twists,twistOf,regulars,spots,type Job,type Step} from './jobs';
import {exam,page,pages,type Quiz} from './book';
import {loot as lost,lootOf} from './loot';
import {favors,favorOf} from './favors';

export const ranks=[
 {name:'Apprentice',next:'8,000 hours and the state exam',hours:0},
 {name:'Journey electrician',next:'14,000 hours to make foreman',hours:8000},
 {name:'Foreman',next:'20,000 hours and the C-10 exams',hours:14000},
 {name:'C-10 contractor',next:'Finish every story call',hours:20000},
 {name:'LA Legend',next:'You did it. Now do it again.',hours:26000}] as const;
export type HelperId='bix'|'tala'|'larry';
export const helpers:Record<HelperId,{name:string;line:string;perk:string;skill:number;pay:number}>={
 bix:{name:'Bix',line:'Very strong. Very fast. Has never read a label.',perk:'Carries the materials and takes one step off your hands on every job',skill:.82,pay:260},
 tala:{name:'Tala',line:'Measures twice. Then measures you.',perk:'Catches one mistake and takes one step off your hands on every job',skill:.96,pay:320},
 larry:{name:'Larry',line:'Reformed. Mostly. We check his pockets for tape.',perk:'Spots every problem and takes one step off your hands on every job',skill:.88,pay:180}};
export type Upgrade={id:string;name:string;text:string;cost:number;rank:number};
export const upgrades:Upgrade[]=[
 {id:'meter',name:'Better meter',text:'Problems at a job site show up with a marker',cost:240,rank:0},
 {id:'coffee',name:'Espresso machine',text:'Run faster all day. Jo pretends she didn’t cry.',cost:320,rank:0},
 {id:'laser',name:'Laser level',text:'Boxes almost level themselves, and heavy fixtures are easier to hold straight',cost:480,rank:1},
 {id:'driver',name:'Torque driver',text:'A wider sweet spot on every screw',cost:560,rank:1},
 {id:'van',name:'Stocked van',text:'Materials cost 10 percent less and are loaded when you arrive',cost:900,rank:1},
 {id:'ramp',name:'Quarter pipe in the shop',text:'Not a business expense. Jo has concerns.',cost:750,rank:1},
 {id:'neon',name:'Neon shop sign',text:'Better calls. Every job pays 8 percent more.',cost:1400,rank:2},
 {id:'desk',name:'Second desk',text:'Room for two helpers. One of them hums.',cost:1800,rank:3},
];
export type Call={job:string;twist:string;client:string;at:number;story:boolean};
export type Beat='meet'|'find'|'quote'|'permit'|'load'|'work'|'inspect'|'pay';
export type Mark={kind:Step['kind'];score:number;faults:string[]};
export type Run={call:Call;beat:Beat;found:string[];step:number;marks:Mark[];redo:number;price:number;deposit:number;clock:number;caught:boolean;back?:number;lent?:HelperId[];extra?:number};
export type Review={day:number;who:string;text:string;stars:number};
/** A stranger with a small problem. `at` picks the stretch of sidewalk. */
export type Stop={id:string;at:number;done:boolean};
export type Me={skin:number;hair:number;style:'crop'|'quiff'|'curls'|'bun'|'long'|'none';face:'none'|'beard'|'tash'|'specs'|'shades';outfit:string};
export type Company={v:2;seed:number;day:number;hours:number;rank:number;cash:number;stars:number;rated:number;count:number;known:string[];best:Record<string,number>;calls:Call[];worked:boolean;trained:number;
 active:Run|null;reviews:Review[];crew:HelperId[];sent:string;upgrades:string[];outfits:string[];me:Me;seen:string[];quiz:Quiz|null;quizDay:number;owed:number;perfect:number;street:Stop[];helped:string[];loot:string[];popDay:number;ledger:{day:number;text:string;cash:number}[]};

export const fresh=(seed=Math.floor(Math.random()*1e9)):Company=>({v:2,seed,day:1,hours:0,rank:0,cash:0,stars:4,rated:0,count:0,known:['card'],best:{},calls:[{job:'garage',twist:'none',client:'jo',at:-1,story:true}],
 worked:false,trained:0,active:null,reviews:[],crew:[],sent:'',upgrades:[],outfits:['work'],me:{skin:2,hair:1,style:'crop',face:'none',outfit:'work'},seen:[],quiz:null,quizDay:0,owed:0,perfect:0,street:[],helped:[],loot:[],popDay:0,ledger:[]});
function dice(c:Company,salt:number){let s=(c.seed^Math.imul(c.day*31+salt,2654435761))>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
export const has=(c:Company,id:string)=>c.upgrades.includes(id);
export const firstTime=(c:Company,id:string)=>!(id in c.best);
export const storyLeft=(c:Company)=>jobs.filter(j=>firstTime(c,j.id));
export const boss=(c:Company)=>c.rank<2;
const book=(c:Company,text:string,cash:number):Company=>({...c,cash:Math.round(c.cash+cash),ledger:[{day:c.day,text,cash:Math.round(cash)},...c.ledger].slice(0,30)});
export const learn=(c:Company,id?:string):Company=>!id||c.known.includes(id)||!pages.some(p=>p.id===id)?c:{...c,known:[...c.known,id]};

// ------------------------------------------------------------------ the board
export function board(c:Company):Call[]{
 const r=dice(c,7),out:Call[]=[];
 const story=storyLeft(c).find(j=>j.rank<=c.rank);
 if(story)out.push({job:story.id,twist:'none',client:story.client,at:-1,story:true});
 const pool=jobs.filter(j=>!firstTime(c,j.id)&&j.id!=='larrys');
 const want=c.day<2?0:story?1+ +(c.count>2):3;
 for(let i=0;i<want&&pool.length;i++){
  const j=pool.splice(Math.floor(r()*pool.length),1)[0];
  const t=twists[1+Math.floor(r()*(twists.length-1))];
  const people=regulars.filter(p=>!out.some(o=>o.client===p));
  out.push({job:j.id,twist:t.id,client:people[Math.floor(r()*people.length)],at:Math.floor(r()*spots.length),story:false});
 }
 return out;
}
export const where=(call:Call):[number,number]=>call.at<0?jobOf(call.job).at:[spots[call.at][0],spots[call.at][1]];
export const areaOf=(call:Call)=>call.at<0?jobOf(call.job).area:spots[call.at][2];
export function take(c:Company,i:number):Company{
 const call=c.calls[i];if(!call||c.active||c.worked)return c;
 return {...c,active:{call,beat:'meet',found:[],step:0,marks:[],redo:0,price:0,deposit:0,clock:0,caught:false}};
}
export function drop(c:Company):Company{return c.active&&!c.active.call.story?{...c,active:null}:c;}

/** Three people around town who need a hand today. New faces come first. */
export function street(c:Company):Stop[]{
 const r=dice(c,91),fresh=favors.filter(f=>!c.helped.includes(f.id)),old=favors.filter(f=>c.helped.includes(f.id)),out:Stop[]=[];
 while(out.length<3&&fresh.length+old.length){const from=fresh.length?fresh:old;out.push({id:from.splice(Math.floor(r()*from.length),1)[0].id,at:Math.floor(r()*1e6),done:false});}
 return out;
}
export function help(c:Company,id:string):Company{
 const f=favorOf(id);if(!f||!c.street.some(s=>s.id===id&&!s.done))return c;
 let n:Company={...c,hours:c.hours+100,street:c.street.map(s=>s.id===id?{...s,done:true}:s),helped:c.helped.includes(id)?c.helped:[...c.helped,id]};
 n=learn(book(n,'Helped '+f.name,f.pay),teaches[f.step.kind]);
 return n.helped.length>=favors.length?earn(n,'block'):n;
}

// ------------------------------------------------------------------ on the job
const after=(c:Company,b:Beat):Beat=>{
 const order:Beat[]=['meet','find','quote','permit','load','work','inspect','pay'],j=jobOf(c.active!.call.job);
 let i=order.indexOf(b)+1;
 while((boss(c)&&(order[i]==='quote'||order[i]==='permit'))||(order[i]==='permit'&&!j.permit)||(order[i]==='load'&&(c.crew.includes('bix')||has(c,'van'))))i++;
 return order[i];
};
const step=(c:Company,patch:Partial<Run>):Company=>c.active?{...c,active:{...c.active,...patch}}:c;
export const met=(c:Company):Company=>c.active?.beat==='meet'?step(c,{beat:'find',found:c.crew.includes('larry')?jobOf(c.active.call.job).finds.filter(f=>f.bad).map(f=>f.id):[]}):c;
export function find(c:Company,id:string):Company{
 const a=c.active;if(!a||a.beat!=='find')return c;
 const j=jobOf(a.call.job),f=j.finds.find(x=>x.id===id);if(!f||a.found.includes(id))return c;
 let next=learn(step(c,{found:[...a.found,id]}),f.page);
 if(f.larry&&!c.seen.includes('tape:'+j.id))next={...next,seen:[...next.seen,'tape:'+j.id]};
 return next;
}
export const allFound=(c:Company)=>{const a=c.active;return !!a&&jobOf(a.call.job).finds.every(f=>!f.bad||a.found.includes(f.id));};
export const surveyed=(c:Company):Company=>c.active?.beat==='find'&&allFound(c)?step(c,{beat:after(c,'find')}):c;
export const rate=(rank:number)=>[0,0,68,78,84][rank]??84;
export function costs(c:Company,j:Job){
 const parts=Math.round(j.parts*(has(c,'van')?.9:1)),labor=Math.round(j.labor*rate(c.rank));
 return {parts,permit:j.permit,labor,total:parts+j.permit+labor};
}
export const cap=(price:number)=>Math.min(1000,Math.floor(price*.1));
export const mood=(c:Company)=>1+(c.stars-4)*.1+(has(c,'neon')?.08:0);
/** What the customer has in mind. They do not say so out loud. */
export const ceiling=(c:Company)=>{const a=c.active!;return Math.round(jobOf(a.call.job).budget*mood(c)*twistOf(a.call.twist).pay);};
export type Reply='deal'|'high'|'low';
export function quote(c:Company,price:number):{c:Company;reply:Reply}{
 const a=c.active;if(!a||a.beat!=='quote'||!Number.isFinite(price))return {c,reply:'high'};
 const j=jobOf(a.call.job);
 if(price>ceiling(c))return {c,reply:'high'};
 if(price<costs(c,j).total)return {c,reply:'low'};
 const deposit=cap(price);
 let n=learn(learn(step(c,{price:Math.round(price),deposit,beat:after(c,'quote')}),'deposit'),'contract');
 n=book(n,'Down payment, '+titleFor(a.call),deposit);
 return {c:n,reply:'deal'};
}
export function permit(c:Company):Company{
 const a=c.active;if(!a||a.beat!=='permit')return c;
 return book(learn(step(c,{beat:after(c,'permit')}),'permit'),'Permit',-jobOf(a.call.job).permit);
}
export const loaded=(c:Company):Company=>c.active?.beat==='load'?step(c,{beat:'work'}):c;
export const steps=(c:Company)=>c.active?jobOf(c.active.call.job).steps:[];
export const stepNow=(c:Company)=>c.active?.beat==='work'?steps(c)[c.active.step]:undefined;
/** Work a helper can take over, once you have done it yourself. */
const handy:Step['kind'][]=['box','pull','strip','device','splice','breaker','mount','hammer','clamp','spacing'];
export function spare(c:Company):HelperId|null{
 const a=c.active,s=stepNow(c);if(!a||!s||a.back!==undefined||!handy.includes(s.kind)||!c.seen.includes('did:'+s.kind))return null;
 return c.crew.find(id=>id!==a.call.client&&!a.lent?.includes(id))??null;
}
export const lend=(c:Company,id:HelperId):Company=>spare(c)?finish(step(c,{lent:[...(c.active!.lent??[]),id]}),{score:helpers[id].skill,faults:[]}):c;
const teaches:Partial<Record<Step['kind'],string>>={lockout:'lockout',probe:'test',pull:'stud',fish:'block',attic:'joist',strip:'six',breaker:'size',gfci:'gfci',threeway:'threeway',loadcalc:'load',hammer:'ground',clamp:'study',demand:'study',spacing:'kitchen',mount:'torque'};
const spotless=(m:Mark)=>m.score>.94&&!m.faults.length;
/** Something to find in the next wall. Nothing turns up twice. */
export const nextLoot=(c:Company)=>{const left=lost.filter(x=>!c.loot.includes(x.id));return left.length?left[Math.floor(Math.random()*left.length)].id:undefined;};
/** Perfect steps in a row, counting back from the last one. */
export const streak=(marks:readonly Mark[])=>{let n=0;for(let i=marks.length-1;i>=0&&spotless(marks[i]);i--)n++;return n;};
export function finish(c:Company,mark:{score:number;faults:string[];loot?:string}):Company{
 const a=c.active,s=stepNow(c);if(!a||!s)return c;
 let faults=mark.faults,score=Math.max(0,Math.min(1,mark.score)),caught=a.caught;
 // Tala catches the first real mistake before the inspector does.
 if(faults.length&&c.crew.includes('tala')&&!caught){faults=[];score=Math.max(score,.85);caught=true;}
 // After a repair, replace the old mark and pick up where the job stopped.
 const done:Mark={kind:s.kind,score,faults},redo=a.back!==undefined;
 let n=step(c,redo?{step:a.back,back:undefined,caught,marks:a.marks.map((m,i)=>i===a.step?done:m)}:{step:a.step+1,caught,marks:[...a.marks,done]});
 if(!redo){const k=streak(n.active!.marks);if(k>1)n=step(n,{extra:Math.min(400,(a.extra??0)+Math.min(25,5*(k-1)))});}
 if(mark.loot&&lootOf(mark.loot)&&!n.loot.includes(mark.loot))n={...n,loot:[...n.loot,mark.loot]};
 n=learn(n,teaches[s.kind]);
 if(s.kind==='device')n=learn(learn(n,'colors'),s.device==='gfci'?'line':'two40');
 if(s.kind==='breaker')n=learn(n,'torque');
 if(s.kind==='loadcalc'&&s.what==='ev')n=learn(n,'steady');
 if(s.kind==='splice')n=learn(n,'box');
 if(n.active!.step>=steps(n).length)n=step(n,{beat:'inspect'});
 return n;
}
/** Send the job back to fix one step, for example when the breaker trips. */
export function rework(c:Company,kind:Step['kind']):Company{
 const a=c.active;if(!a||a.beat!=='work')return c;
 const list=steps(c);let i=a.step;while(i>0&&list[i].kind!==kind)i--;
 return list[i].kind===kind&&i<a.step?step(c,{step:i,back:a.step,redo:a.redo+1}):c;
}
export const tick=(c:Company,dt:number):Company=>c.active&&c.active.beat==='work'?step(c,{clock:c.active.clock+dt}):c;

export const faultText:Record<string,string>={
 loose:'Loose screw. It gets warm, then it gets worse.',pinched:'There’s a wire pinched behind the device. It’s thinking about it.',crushed:'That screw was tightened by a bear.',nick:'The wire is nicked. It breaks right there, in about a year.',short:'Not enough free wire in the box. Six inches, please.',
 crooked:'The box is crooked. The house is straight.',ragged:'The hole looks chewed.',plate:'Cable too close to the stud edge, and no nail plate.',snag:'The cable jacket is scraped.',label:'The circuit isn’t labeled.',
 untested:'You didn’t prove it was dead. Live, dead, live.',tilt:'That’s leaning. I brought a level. I always bring a level.',shallow:'The rod isn’t driven all the way.',spacing:'There’s a dead zone on this counter.',phase:'One sensor was backward.'};
export type Check={text:string;ok:boolean};
export function inspection(c:Company):Check[]{
 const a=c.active;if(!a)return [];
 const names:Partial<Record<Step['kind'],string>>={lockout:'Circuit locked out and tested',box:'Box is flush, level and solid',pull:'Cable run and protected',strip:'Clean conductors, 6 inches free',device:'Terminals right and tight',tuck:'Wires folded, nothing pinched',fish:'New cable fished and secured',attic:'Attic run neat, ceiling intact',splice:'Splices in a covered box',breaker:'Breaker matches the wire',
  gfci:'GFCI trips and resets',threeway:'Both switches do their job',mount:'Mounted level and secure',hammer:'Ground rods all the way down',clamp:'Sensors on every phase',spacing:'Receptacles every 4 feet of counter',demand:'Peak demand worked out',loadcalc:'Load calculation on file',probe:'Voltage checks out'};
 return a.marks.filter(m=>m.kind!=='energize').map(m=>({ok:!m.faults.length,text:m.faults.length?faultText[m.faults[0]]??'Needs a second look.':names[m.kind]??m.kind})).slice(-7);
}
export function quality(c:Company){
 const a=c.active;if(!a||!a.marks.length)return 0;
 const avg=a.marks.reduce((n,m)=>n+m.score,0)/a.marks.length,faults=a.marks.reduce((n,m)=>n+m.faults.length,0);
 return Math.max(0,Math.min(1,avg-faults*.06-a.redo*.10));
}
export const starsFor=(q:number)=>q>=.93?5:q>=.8?4:q>=.62?3:q>=.4?2:1;
export type Bill={lines:[string,number][];total:number;stars:number;review:string;who:string;hours:number;promoted:boolean;unlocked:string[];rushed:boolean};
export const inspected=(c:Company):Company=>c.active?.beat==='inspect'?step(c,{beat:'pay'}):c;
export function settle(c:Company):{c:Company;bill:Bill}|null{
 const a=c.active;if(!a||a.beat!=='pay')return null;
 const j=jobOf(a.call.job),t=twistOf(a.call.twist),q=quality(c),stars=starsFor(q),lines:[string,number][]=[];
 const rushed=!!t.rush&&a.clock<=t.rush,vip=t.strict?(stars===5?2:.8):1;
 let n=c;
 if(boss(c)){
  const wage=Math.round(j.wage*(a.call.story?1:.8)*(t.rush&&!rushed?1:t.pay)*vip*(has(c,'neon')?1.08:1));lines.push(['Pay from Jo',wage]);
 }else{
  const k=costs(c,j);
  lines.push(['Contract price',a.price],['Already paid',-a.deposit],['Materials',-k.parts],['Labor',-k.labor]);
  if(vip!==1)lines.push([vip>1?'Perfect work bonus':'Punch list',Math.round(a.price*(vip>1?.15:-.05))]);
 }
 const tip=Math.round((boss(c)?j.wage:j.budget*.06)*(q>.6?q*.45:0)*(rushed?1.8:1)/5)*5;if(tip)lines.push([rushed?'Tip, for beating the clock':'Tip',tip]);
 if(a.extra)lines.push(['Perfect streak',a.extra]);
 if(a.marks.some(m=>m.faults.length)&&!boss(c))lines.push(['Reinspection',-75]);
 const total=lines.reduce((s,[,v])=>s+v,0),hours=Math.round(j.hours*(a.call.story&&firstTime(c,j.id)?1:.5)/50)*50;
 const story=a.call.story&&firstTime(c,j.id);
 const bad=['It works. I have follow-up questions.','The lights are on. So is the smell.','They tried. I could tell because of the noises.'],fine=['Good work. Left the place cleaner than they found it.','On time, explained everything, petted the dog.','My sparks are all indoors now, where they belong.','Would call again. Hope I never have to.'];
 const okay=['It works, and nobody got hurt. The good kind of boring.','Solid. A little crooked, like me.','Took a couple of tries. So did my marriage.'];
 const r=dice(c,c.count+31),pool=(stars<=2?bad:stars===3?okay:story?j.review:[...j.review.slice(1),...fine]).filter(t=>stars===5||!/five stars/i.test(t));
 const review=pool[Math.floor(r()*pool.length)]??fine[0];
 n=book(n,titleFor(a.call),total);
 const rated=n.rated+1;
 n={...n,active:null,worked:true,count:n.count+1,hours:n.hours+hours,rated,stars:Math.round((n.stars*Math.min(rated,12)+stars)/(Math.min(rated,12)+1)*100)/100,perfect:n.perfect+ +(stars===5),
  best:{...n.best,[j.id]:Math.max(n.best[j.id]??0,stars)},reviews:[{day:n.day,who:a.call.client,text:review,stars},...n.reviews].slice(0,20)};
 if(!n.street.length)n={...n,street:street(n)};
 const unlocked:string[]=[],open=(id:string)=>{if(!n.outfits.includes(id)){n={...n,outfits:[...n.outfits,id]};unlocked.push(id);}};
 if(n.count>=3)open('denim');
 let promoted=false;
 if(n.rank===1&&n.hours>=ranks[2].hours){n={...n,rank:2};promoted=true;}
 if(n.rank===3&&'larrys' in n.best&&'panel' in n.best){n={...n,rank:4};promoted=true;open('legend');}
 if(j.id==='larrys'&&!n.crew.includes('larry'))n={...n,crew:[...n.crew,'larry']};
 return {c:n,bill:{lines,total,stars,review,who:a.call.client,hours,promoted,unlocked,rushed}};
}
/** Side gigs double as classroom hours, up to two a day. */
export function train(c:Company):{c:Company;hours:number}{
 if(c.trained>=2)return {c,hours:0};
 return {c:{...c,trained:c.trained+1,hours:c.hours+300},hours:300};
}

// ------------------------------------------------------------------ exams, crew, shop
export const examReady=(c:Company):'journey'|'c10'|null=>c.day<=c.quizDay?null:c.rank===0&&c.hours>=ranks[1].hours?'journey':c.rank===2&&c.hours>=ranks[3].hours?'c10':null;
export const sit=(c:Company):Company=>{const k=examReady(c);return k?{...c,quiz:exam(k,c.known,c.seed+c.day*97)}:c;};
/** Jo asks one thing a day, from pages you already have. */
export const popReady=(c:Company)=>c.popDay!==c.day&&c.count>0&&c.known.length>3&&!examReady(c);
export const popQuiz=(c:Company):Company=>popReady(c)?{...c,quiz:{title:'Pop quiz',ids:[c.known[Math.floor(dice(c,77)()*c.known.length)]],need:1,at:0,right:0,pop:true}}:c;
export function mark(c:Company,right:boolean):{c:Company;passed:boolean|null}{
 const q=c.quiz;if(!q)return {c,passed:null};
 if(q.pop){const n={...c,quiz:null,popDay:c.day,hours:c.hours+(right?150:0)};return {c:right?book(n,'Pop quiz',25):n,passed:null};}
 const n={...q,at:q.at+1,right:q.right+ +right};
 let next:Company=learn({...c,quiz:n},q.ids[q.at]);
 if(n.at<n.ids.length)return {c:next,passed:null};
 const passed=n.right>=n.need;next={...next,quiz:null,quizDay:c.day};
 if(passed){next={...next,rank:c.rank+1};const o=next.rank===1?'night':'boss';if(!next.outfits.includes(o))next={...next,outfits:[...next.outfits,o]};if(next.rank===3)next=learn(next,'comp');if(!next.active&&!next.worked)next={...next,calls:board(next)};}
 return {c:next,passed};
}
export const desks=(c:Company)=>c.rank<1?0:c.rank<3?1:has(c,'desk')?2:1;
export const canHire=(c:Company,id:HelperId)=>!c.crew.includes(id)&&id!=='larry'&&c.crew.filter(x=>x!=='larry').length<desks(c);
export const hire=(c:Company,id:HelperId):Company=>canHire(c,id)?{...c,crew:[...c.crew,id]}:c;
export const letGo=(c:Company,id:HelperId):Company=>id==='larry'?c:{...c,crew:c.crew.filter(x=>x!==id)};
export const buy=(c:Company,id:string):Company=>{const u=upgrades.find(x=>x.id===id);return !u||has(c,id)||c.cash<u.cost||c.rank<u.rank?c:book({...c,upgrades:[...c.upgrades,id]},u.name,-u.cost);};
export const wear=(c:Company,me:Partial<Me>):Company=>me.outfit&&!c.outfits.includes(me.outfit)?c:{...c,me:{...c.me,...me}};
export const earn=(c:Company,id:string):Company=>c.outfits.includes(id)?c:{...c,outfits:[...c.outfits,id]};
export const saw=(c:Company,id:string):Company=>c.seen.includes(id)?c:{...c,seen:[...c.seen,id]};
/** A contractor can send a helper to a second call. */
export const send=(c:Company,job:string):Company=>c.rank>=3&&c.crew.length&&!c.sent&&!firstTime(c,job)?{...c,sent:job}:c;
export type Night={day:number;notes:string[];friday:boolean;cash:number};
export function sleep(c:Company):{c:Company;night:Night}{
 if(c.active)return {c,night:{day:c.day,notes:[],friday:false,cash:0}};
 const r=dice(c,53),notes:string[]=[];let n=c;const before=c.cash;
 if(c.sent){
  const j=jobOf(c.sent),who=helpers[c.crew[Math.floor(r()*c.crew.length)]],roll=r(),good=roll>.22;
  const earn=good?Math.round((j.budget-costs(c,j).total)*.55):-120;
  n=book({...n,sent:''},who.name+' ran '+j.again,earn);
  notes.push(good?who.name+' finished “'+j.again+'” and brought back $'+earn+'.':who.name+' wired it backward, then wired it forward. It cost you $120.');
 }
 const friday=c.day%5===0;
 if(friday&&c.rank>=3){
  const pay=c.crew.reduce((s,id)=>s+helpers[id].pay*2,0);
  n=book(n,'Shop rent',-450);notes.push('Rent is paid. $450.');
  if(pay){n=book(n,'Payroll',-pay);notes.push('Payroll went out. $'+pay+'. Everyone smiled at you.');}
  if(!n.outfits.includes('aloha'))n={...n,outfits:[...n.outfits,'aloha']};
 }
 if(n.cash<0){n={...n,owed:n.owed-n.cash,cash:0};notes.push('Jo covered you. She’ll mention it forever.');}
 else if(n.owed>0&&n.cash>300){const back=Math.min(n.owed,Math.floor(n.cash*.4));n=book({...n,owed:n.owed-back},'Paid Jo back',-back);notes.push('You paid Jo back $'+back+'.');}
 n={...n,day:n.day+1,worked:false,trained:0,calls:[]};n={...n,calls:board(n),street:street(n)};
 return {c:n,night:{day:n.day,notes,friday,cash:n.cash-before}};
}

// ------------------------------------------------------------------ saves
export function load(raw:string|null):Company|null{
 try{
  const s=JSON.parse(raw||'null') as Company|null;if(!s||s.v!==2)return null;
  const f=fresh(1),num=['seed','day','hours','rank','cash','stars','rated','count','trained','quizDay','popDay','owed','perfect'] as const;
  const c={...f,...s};for(const k of num)if(!Number.isFinite(c[k]))c[k]=f[k];
  for(const k of ['known','reviews','crew','upgrades','outfits','seen','calls','ledger','street','helped','loot'] as const)if(!Array.isArray(c[k]))(c as unknown as Record<string,unknown>)[k]=f[k];
  c.rank=Math.max(0,Math.min(4,Math.floor(c.rank)));c.day=Math.max(1,Math.floor(c.day));
  const ok=(x:Call)=>!!x&&jobs.some(j=>j.id===x.job)&&twists.some(t=>t.id===x.twist)&&x.at<spots.length;
  c.calls=c.calls.filter(ok);c.known=c.known.filter(id=>pages.some(p=>p.id===id));c.crew=c.crew.filter(id=>id in helpers);
  if(typeof c.best!=='object'||!c.best)c.best={};
  if(typeof c.me!=='object'||!c.me)c.me=f.me;
  const a=c.active;
  // A step added to a job after this save was made counts as done, so nobody has to land a breaker twice.
  if(a&&ok(a.call)&&Array.isArray(a.marks)){const list=jobOf(a.call.job).steps;for(let i=0;i<a.marks.length&&i<list.length;i++)if(['tuck','fish','attic'].includes(list[i].kind)&&a.marks[i]?.kind!==list[i].kind){a.marks=[...a.marks.slice(0,i),{kind:list[i].kind,score:1,faults:[]},...a.marks.slice(i)];a.step++;if(a.back!==undefined)a.back++;}}
  if(a&&(!ok(a.call)||!Array.isArray(a.found)||!Array.isArray(a.marks)||!Number.isInteger(a.step)||a.step<0||a.step>jobOf(a.call.job).steps.length))c.active=null;
  if(c.quiz&&(!Array.isArray(c.quiz.ids)||!c.quiz.ids.every(id=>!!page(id))))c.quiz=null;
  c.helped=c.helped.filter(id=>!!favorOf(id));c.loot=c.loot.filter(id=>!!lootOf(id));c.street=c.street.filter(s=>!!s&&!!favorOf(s.id)&&Number.isFinite(s.at));if(!c.street.length&&c.count)c.street=street(c);
  if(!c.calls.length&&!c.active&&!c.worked)c.calls=board(c);
  return c;
 }catch{return null;}
}
