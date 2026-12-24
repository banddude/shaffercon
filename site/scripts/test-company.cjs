// Plays the whole career with no browser: apprentice to LA Legend, plus the
// rules that must never break (deposit cap, fair exams, no dead ends, saves).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const dir=path.join(__dirname,'../app/games/day-shift/company'),cache={};
function load(name){
 if(cache[name])return cache[name];
 const m={exports:{}};cache[name]=m.exports;
 const js=ts.transpileModule(fs.readFileSync(path.join(dir,name+'.ts'),'utf8'),{compilerOptions:{module:1,target:9}}).outputText;
 new Function('module','exports','require',js)(m,m.exports,id=>load(id.replace('./','')));
 return cache[name]=m.exports;
}
const L=load('logic'),J=load('jobs'),B=load('book'),S=load('scenes'),F=load('favors');
for(const p of B.pages){assert.equal(p.wrong.length,2,p.id);assert.equal(B.answers(p.id).filter(a=>a.right).length,1);assert.equal(new Set(B.answers(p.id).map(a=>a.text)).size,3);}
const text=JSON.stringify([J.jobs,J.twists,B.pages,L.upgrades,L.helpers,L.faultText,S,F.favors]);
assert.ok(!/[\u2013\u2014]/.test(text),'no long dashes in game text');
for(const j of J.jobs){
 assert.ok(j.finds.some(f=>f.bad)&&j.finds.some(f=>!f.bad),j.id);assert.ok(j.meet.length&&j.done.length&&j.review.length);
 for(const f of j.finds)if(f.page)assert.ok(B.page(f.page),f.page);
 if(j.steps.some(s=>['device','breaker','splice','threeway'].includes(s.kind))&&j.id!=='panel')assert.ok(j.steps.findIndex(s=>s.kind==='lockout')>=0,j.id+' must lock out before wiring');
 const lock=j.steps.findIndex(s=>s.kind==='lockout'),live=j.steps.findIndex(s=>['device','breaker','splice','threeway','pull'].includes(s.kind));
 if(lock>=0&&live>=0)assert.ok(lock<live,j.id+' locks out first');
 for(const s of j.steps)if(s.kind==='breaker')assert.ok({14:[15],12:[15,20],10:[30],8:[40,50]}[s.wire].includes(s.amps),j.id+' breaker matches wire');
}
function work(c,score,faults=[]){
 let guard=0;const j=J.jobOf(c.active.call.job);
 c=L.met(c);for(const f of j.finds)c=L.find(c,f.id);assert.ok(L.allFound(c));c=L.surveyed(c);
 if(c.active.beat==='quote'){
  const k=L.costs(c,j).total,top=L.ceiling(c);assert.ok(top>k*1.12,j.id+' can be won at a profit: '+k+' / '+top);
  assert.equal(L.quote(c,top+50).reply,'high');assert.equal(L.quote(c,k-50).reply,'low');
  const r=L.quote(c,Math.round((k+top)/2));assert.equal(r.reply,'deal');c=r.c;assert.ok(c.active.deposit<=1000&&c.active.deposit<=c.active.price*.1);
 }
 if(c.active.beat==='permit')c=L.permit(c);
 if(c.active.beat==='load')c=L.loaded(c);
 while(c.active.beat==='work'&&guard++<40){assert.ok(L.stepNow(c));c=L.finish(c,{score,faults});}
 assert.equal(c.active.beat,'inspect');assert.ok(L.inspection(c).length);c=L.inspected(c);
 const s=L.settle(c);assert.ok(s&&Number.isFinite(s.bill.total));assert.equal(s.c.active,null);return s;
}
for(const seed of [1,77,4242,99991]){
 let c=L.fresh(seed),days=0,exams=0;
 while(c.rank<4&&days++<80){
  if(L.examReady(c)){
   c=L.sit(c);exams++;assert.ok(c.quiz.ids.length===new Set(c.quiz.ids).size);
   while(c.quiz)c=L.mark(c,true).c;
  }
  if(c.rank>=1&&L.canHire(c,'tala'))c=L.hire(c,'tala');
  assert.ok(c.calls.length,'there is always a call on day '+c.day);
  assert.ok(L.storyLeft(c).length===0||c.calls.some(x=>x.story)||L.storyLeft(c)[0].rank>c.rank);
  c=L.take(c,0);assert.ok(c.active);const r=work(c,.95);c=r.c;assert.ok(r.bill.total>0,'paid on day '+c.day);assert.equal(r.bill.stars,5);
  assert.equal(L.take(c,0).active,null,'one main call a day');
  c=L.load(JSON.stringify(c));assert.ok(c);
  if(c.rank>=3&&c.crew.length)c=L.send(c,'garage');
  c=L.sleep(c).c;assert.ok(c.cash>=0);
 }
 assert.equal(c.rank,4,'the career can be finished');assert.equal(exams,2);assert.equal(L.storyLeft(c).length,0);assert.ok(c.crew.includes('larry'));assert.ok(days<=22,'finished in '+days+' days');
 for(let i=0;i<30;i++){assert.equal(c.calls.length,3);c=L.take(c,i%3);c=work(c,i%2?.5:1,i%2?['loose']:[]).c;c=L.sleep(c).c;}
}
let c=L.fresh(5);c=L.take(c,0);c=L.met(c);c=L.find(c,'strips');c=L.find(c,'tape');c=L.surveyed(c);c=L.loaded(c);
const upTo=J.jobOf('garage').steps.findIndex(q=>q.kind==='energize');for(let i=0;i<upTo;i++)c=L.finish(c,{score:1,faults:[]});
assert.equal(L.stepNow(c).kind,'energize');const back=L.rework(c,'device');assert.equal(L.stepNow(back).kind,'device');assert.equal(back.active.redo,1);assert.equal(back.active.marks.length,upTo);const fixed=L.finish(back,{score:.5,faults:[]});assert.equal(L.stepNow(fixed).kind,'energize','a repair returns to the step that failed');assert.equal(fixed.active.marks.length,upTo);assert.equal(fixed.active.marks[4].score,.5);
// Perfect steps in a row pay a little more each time, and one slip starts the count over.
assert.equal(c.active.extra,5+10+15+20+25+(upTo-6)*25);{const slip=L.finish(L.finish(c,{score:.6,faults:[]}),{score:1,faults:[]});assert.equal(slip.active.extra,c.active.extra);assert.equal(L.streak(slip.active.marks),1);}
// A job saved before the box had to be folded shut picks up at the same work.
{const kinds=J.jobOf('garage').steps.map(q=>q.kind).filter(k=>k!=='tuck'),old={...c,active:{...c.active,step:6,marks:kinds.slice(0,6).map(kind=>({kind,score:1,faults:[]}))}},now=L.load(JSON.stringify(old));assert.equal(L.stepNow(now).kind,'energize');assert.equal(now.active.marks.length,now.active.step);}
assert.equal(L.cap(6000),600);assert.equal(L.cap(48000),1000);
for(const bad of ['','{','null','{"v":1}','{"v":2,"active":{"call":{"job":"nope"}}}','{"v":2,"day":"x","crew":5}'])assert.doesNotThrow(()=>L.load(bad));
assert.ok(L.load('{"v":2,"day":"x","crew":5}').calls.length);
// A failed exam costs a day, never the career.
c={...L.fresh(3),hours:9000};c=L.sit(c);while(c.quiz)c=L.mark(c,false).c;assert.equal(c.rank,0);assert.equal(L.examReady(c),null);c=L.sleep(c).c;assert.equal(L.examReady(c),'journey');
// A helper can take one step per job, but only a kind you have already done yourself.
{let h={...L.fresh(8),rank:1,crew:['tala'],seen:[],best:{garage:5}};h.calls=[{job:'dryer',twist:'none',client:'dev',at:-1,story:true}];h=L.take(h,0);h=L.met(h);for(const f of J.jobOf('dryer').finds)h=L.find(h,f.id);h=L.surveyed(h);h=L.loaded(h);
 while(L.stepNow(h).kind!=='pull')h=L.finish(h,{score:1,faults:[]});assert.equal(L.spare(h),null,'do it yourself first');h=L.saw(L.saw(h,'did:pull'),'did:strip');assert.equal(L.spare(h),'tala');
 h=L.lend(h,'tala');assert.equal(L.stepNow(h).kind,'strip');assert.equal(L.spare(h),null,'once per job');assert.equal(L.lend(h,'tala'),h);assert.ok(L.load(JSON.stringify(h)).active);}
// Street favors: three a day, new faces first, paid once each.
c=L.fresh(12);assert.equal(c.street.length,0,'nobody asks a stranger on day one');c=L.take(c,0);c=work(c,1).c;assert.equal(c.street.length,3);
const met=new Set();
for(let d=0;d<4;d++){
 assert.equal(new Set(c.street.map(s=>s.id)).size,3);
 for(const s of c.street){assert.ok(!met.has(s.id),'new faces first');met.add(s.id);const cash=c.cash,hours=c.hours;c=L.help(c,s.id);assert.equal(c.cash,cash+F.favorOf(s.id).pay);assert.equal(c.hours,hours+100);assert.equal(L.help(c,s.id),c,'paid once');}
 c=L.load(JSON.stringify(c));assert.ok(c.street.every(s=>s.done));c=L.sleep(c).c;
}
assert.equal(met.size,F.favors.length);assert.ok(c.outfits.includes('block'));assert.equal(c.street.length,3);
for(const f of F.favors)if(f.step.kind==='breaker')assert.ok({14:[15],12:[20]}[f.step.wire].includes(f.step.amps),f.id);
for(const [job] of S.credits)if(job)assert.ok(J.jobOf(job));assert.equal(new Set(S.credits.map(q=>q[0]).filter(Boolean)).size,J.jobs.length,'everyone is in the credits');
// Jo's pop quiz: once a day, from pages you have, and it never promotes anyone.
assert.ok(L.popReady(c));let q=L.popQuiz(c);assert.ok(c.known.includes(q.quiz.ids[0]));let done=L.mark(q,true);assert.equal(done.c.cash,c.cash+25);assert.equal(done.c.hours,c.hours+150);assert.equal(done.c.rank,c.rank);assert.equal(done.c.quiz,null);assert.ok(!L.popReady(done.c));
done=L.mark(q,false);assert.equal(done.c.cash,c.cash);assert.ok(!L.popReady(done.c));assert.ok(L.popReady(L.sleep(done.c).c));
console.log('PASS: '+J.jobs.length+' jobs, '+B.pages.length+' code book pages, '+F.favors.length+' street favors, four full careers, exams, crew, payroll and saves.');
