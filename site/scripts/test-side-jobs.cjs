// Run with node scripts/test-side-jobs.cjs from site/.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname,'../app/games/day-shift/jobLogic.ts'),'utf8');
const { outputText } = ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}});
const game = {};
new Function('exports', outputText)(game);
const {jobLayout, restore, neighbors, nextStar, totals}=game;
const variants=new Set();
for(let seed=-10;seed<990;seed++){
  const layout=jobLayout(seed);
  assert.deepEqual(layout,jobLayout(seed));
  variants.add(JSON.stringify(layout));
  for(const kind of Object.keys(totals)){
    const fresh=restore(kind,seed);
    const save=state=>restore(kind,seed,JSON.stringify(state));
    for(const bad of ['','bad','{','false','null','[]'])assert.deepEqual(restore(kind,seed,bad),fresh);
    for(const patch of [{seed:seed+1},{kind:'bad'},{step:-1},{step:totals[kind]+1},{misses:0.2},{tick:101},{trail:[42]}]){
      assert.deepEqual(save({...fresh,...patch}),fresh);
    }
    if(kind==='stars'){
      const trail=[layout.start];
      while(trail.length<9){
        const next=nextStar(layout,trail);
        assert.ok(neighbors(layout,trail).includes(next));
        assert.ok(!trail.includes(next));
        trail.push(next);
        const state={...fresh,step:trail.length-1,trail,help:true};
        assert.deepEqual(save(state),state);
      }
      assert.equal(trail.at(-1),layout.finish);
      assert.equal(nextStar(layout,trail),undefined);
      continue;
    }
    for(let step=0;step<=totals[kind];step++){
      const state={...fresh,step,help:kind!=='tacos',misses:1,tick:kind==='skate'?20:0};
      assert.deepEqual(save(state),state);
    }
    if(kind==='skate'){
      layout.skate.forEach((target,i)=>{
        const width=15-2*i;
        assert.ok(target-width>0 && target+width<100);
        assert.ok(Math.abs(Math.round(target/10)*10-target)<=width);
      });
    }else{
      const order=layout[kind];
      assert.equal(order.length,totals[kind]);
      assert.equal(new Set(order.slice(0,3)).size,3);
      assert.equal(new Set(order.slice(3)).size,4);
      assert.ok(order.every(n=>n>=0&&n<(kind==='marquee'?4:6)));
    }
  }
}
assert.ok(variants.size>900);
console.log('Passed 1,000 seeded sets of four side jobs, including restore and star routes.');
