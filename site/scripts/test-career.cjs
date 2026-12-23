const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const src=fs.readFileSync(path.join(__dirname,'../app/games/day-shift/career/careerLogic.ts'),'utf8');
const m={exports:{}};
new Function('module','exports',ts.transpileModule(src,{compilerOptions:{module:1,target:9}}).outputText)(m,m.exports);
const L=m.exports;
let c=L.fresh();
for(let round=0;round<6;round++)for(const job of L.jobs){
 if(job.rank>L.rankOf(c.xp))continue;
 c=L.take(c,job.id);
 job.spots.forEach((_,i)=>{c=L.inspectSpot(c,i);});
 assert.equal(c.active.stage,'estimate',job.id);
 const price=Math.round((L.costOf(c,job)+job.budget)/2);
 assert.ok(price>L.costOf(c,job)&&price<job.budget,job.id+' must be winnable at a profit');
 c=L.quote(c,price,true);assert.ok(c.active.deposit<=1000&&c.active.deposit<=price*.1);
 c=L.pullPermit(c);
 c=L.answer(c,0);
 job.build.forEach(()=>{c=L.answer(c,0);});
 c=L.collect(L.inspection(c));
 assert.equal(c.active,null,job.id);
}
assert.equal(L.rankOf(c.xp),L.ranks.length-1);
assert.ok(c.cash>2500);
assert.deepEqual(L.load(JSON.stringify(c)),c);
assert.equal(L.load('{bad').cash,2500);
console.log('PASS: career loop, all jobs profitable, ranks, deposit cap and saves.');
