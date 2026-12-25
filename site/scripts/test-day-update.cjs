// The game gets an update while somebody is playing it. An open page must keep its files, and a page
// whose files are gone must get the new one. This used to end on the flat backup map.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const play=path.join(__dirname,'../app/games/day-shift/play'),origin='https://shaffercon.com',HOME='/games/day-shift/';
const wait=ms=>new Promise(d=>setTimeout(d,ms));

/** A browser's shelf of copies, as far as the worker uses it. */
function shelf(){
 const all=new Map(),key=q=>{const u=new URL(typeof q==='string'?q:q.url,origin);return u.pathname+u.search;};
 const box=m=>({match:async q=>m.get(key(q))?.clone(),put:async(q,r)=>{m.set(key(q),r);},keys:async()=>[...m.keys()]});
 return {open:async n=>{if(!all.has(n))all.set(n,new Map());return box(all.get(n));},keys:async()=>[...all.keys()],delete:async n=>all.delete(n),match:async q=>{for(const m of all.values()){const r=m.get(key(q));if(r)return r.clone();}},all};
}
/** A website that only has the files of the version that is live. */
const web={live:'A',down:false,slow:0,asked:[],/** Files somebody asked for too early. The network keeps saying no at the first address. */stuck:new Set()};
const year='/_next/static/day-shift/',files=v=>['boot-'+v+'.js','game-'+v+'.css','scene-'+v+'.js','flat-'+v+'.js','crew-1-abc123.bin'].map(f=>year+f);
const second=f=>f.includes('crew-')?'/games/day-shift/crew-1.bin?v=abc123':'/games/day-shift/app/'+f.slice(year.length);
const page=v=>'<html><script>window.__dayShift={"v":"'+v+'","boot":"'+files(v)[0]+'"}</script></html>';
async function fetchIt(q){
 const u=new URL(typeof q==='string'?q:q.url,origin);web.asked.push(u.pathname);if(web.slow)await wait(web.slow);if(web.down)throw new TypeError('Failed to fetch');
 const send=(body,status=200)=>{const r=new Response(body,{status});Object.defineProperty(r,'type',{value:'basic'});return r;};
 if(u.pathname===HOME)return send(page(web.live));if(u.pathname===HOME+'app/manifest.json')return send(JSON.stringify({v:web.live}));
 const here=u.pathname+u.search,f=files(web.live).find(f=>f===here&&!web.stuck.has(f)||second(f)===here);return f?send('file '+f):send('gone',404);
}
function worker(v,caches){
 const on={},self={addEventListener:(n,f)=>{on[n]=f;},skipWaiting:async()=>{},clients:{claim:async()=>{}}};
 const code=fs.readFileSync(path.join(play,'sw.js'),'utf8').replaceAll('__VERSION__',v).replace('__FILES__',JSON.stringify(files(v)));
 vm.runInNewContext(code,{self,caches,fetch:fetchIt,URL,Response,location:new URL(origin),setTimeout:(f,ms)=>setTimeout(f,ms/20),console,Promise});
 const run=async n=>{const jobs=[];on[n]({waitUntil:p=>jobs.push(p)});await Promise.all(jobs);};
 const ask=async(url,mode='no-cors')=>{let answer;const jobs=[];on.fetch({request:{url:new URL(url,origin).href,method:'GET',mode},respondWith:p=>{answer=p;},waitUntil:p=>jobs.push(p)});const r=answer?await answer:await fetchIt(url);await Promise.allSettled(jobs);return r;};
 return {install:()=>run('install'),activate:()=>run('activate'),ask,visit:async(q='')=>(await (await ask(HOME+q,'navigate')).text()).match(/"v":"(\w+)"/)[1]};
}
async function workers(){
 const c=shelf();let w=worker('A',c);web.live='A';await w.install();await w.activate();
 // The page and its files are on the device after the first visit, so a dead line is no problem.
 web.down=true;assert.equal(await w.visit(),'A');for(const f of files('A'))assert.equal((await w.ask(f)).status,200,f);web.down=false;
 // An update goes live. On a slow line the old copy goes up, and the new worker moves in while you read the title.
 web.live='B';web.slow=120;assert.equal(await w.visit(),'A','a slow line gets the copy');web.slow=0;
 const b=worker('B',c);await b.install();await b.activate();
 assert.equal((await fetchIt(files('A')[2])).status,404,'the website has no old files anymore');
 for(const f of files('A'))assert.equal((await b.ask(f)).status,200,'the open page still gets '+f);
 // The next visit is the new game, with or without a line.
 web.down=true;assert.equal(await b.visit(),'B');web.down=false;assert.equal(await b.visit(),'B');
 // A page that is not from this version is shown, but never kept with the wrong files.
 web.live='C';assert.equal(await b.visit(),'C');web.down=true;assert.equal(await b.visit(),'B','the copy still fits its own files');assert.equal(await b.visit('?r=abc'),'B');web.down=false;assert.equal(await b.visit('?r=abc'),'C');
 // Old versions do not pile up.
 for(const v of ['C','D','E']){web.live=v;w=worker(v,c);await w.install();await w.activate();}
 assert.deepEqual((await c.keys()).filter(k=>k.startsWith('day-shift-')),['day-shift-C','day-shift-D','day-shift-E']);
 // A file that is missing on the server stops the move. The old game stays.
 web.live='E';const f=worker('F',c);await assert.rejects(f.install(),/Missing/);assert.equal(await w.visit(),'E');
 // The network remembers a "not found" for a new file. The worker finds it at its other address and keeps it under its own name.
 web.live='G';web.stuck=new Set(files('G').slice(2));const g=worker('G',c);assert.equal((await fetchIt(files('G')[2])).status,404);await g.install();await g.activate();
 for(const q of files('G')){assert.equal(await (await g.ask(q)).text(),'file '+q);web.down=true;assert.equal(await (await g.ask(second(q))).text(),'file '+q,'one copy answers to both names');web.down=false;}web.stuck.clear();
 console.log('PASS: an update never takes the files away from an open game, and copies of 3 versions at most stay on the device.');
}
async function pages(){
 const store=new Map(),went=[],place=new URL(origin+HOME);
 const sessionStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 const load=(v,at='')=>{
  place.href=origin+HOME+at;const window={__dayShift:{v},addEventListener(){},removeEventListener(){}},api={};
  const location={get pathname(){return place.pathname;},get search(){return place.search;},get hash(){return place.hash;},get href(){return place.href;},replace:u=>went.push(u)};
  const {outputText}=ts.transpileModule(fs.readFileSync(path.join(play,'files.ts'),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}});
  new Function('exports','require','window','sessionStorage','location','history','fetch','navigator','document','setTimeout',outputText)(api,()=>({}),window,sessionStorage,location,{state:null,replaceState(_,__,u){place.href=origin+u;}},fetchIt,{},{},(f,ms)=>setTimeout(f,ms/50));return api;
 };
 const gone=()=>Promise.reject(new TypeError('Importing a module script failed.')),still=async p=>assert.equal(await Promise.race([p.then(()=>'done',()=>'failed'),wait(60).then(()=>'waiting')]),'waiting');
 web.live='B';web.down=false;let g=load('A');g.began('roam');
 // The file is gone because there is a new version: get the new page, once, by a name no cache knows.
 await still(g.piece(gone));assert.equal(went.length,1);assert.match(went[0],/^\/games\/day-shift\/\?r=\w+$/);
 // And carry on with the button that was pressed.
 g=load('B',went[0].slice(HOME.length));assert.equal(g.resume(),'roam');assert.equal(place.search,'','the address is clean again');assert.equal(g.resume(),'');
 // Still an old page after that? Do not go around in circles.
 g=load('A');await assert.rejects(g.piece(gone));assert.equal(went.length,1);store.clear();
 // No line at all: wait for it, and stay on this page.
 g=load('B');web.down=true;let tries=0;setTimeout(()=>{web.down=false;},120);
 assert.equal(await g.piece(()=>++tries<4?gone():Promise.resolve('scene'),true),'scene');
 // The right version, the line is fine, and it still does not load. A new page is the only way.
 went.length=0;store.clear();g=load('B');g.began('story');await still(g.piece(gone));await wait(60);assert.equal(went.length,1);
 // The network remembers a "not found". The whole game comes from the other address instead, and the next page starts out there.
 went.length=0;store.clear();web.asked.length=0;web.stuck=new Set(files('B'));g=load('B');const scene=files('B')[2];assert.equal(g.other(scene),second(scene));assert.equal(g.other(files('B')[4]),second(files('B')[4]));
 await g.grab({f:scene,b:9});assert.deepEqual(web.asked,[scene,HOME+'app/manifest.json',second(scene)]);web.asked.length=0;await g.grab({f:files('B')[3],b:9});assert.deepEqual(web.asked,[second(files('B')[3])]);
 web.asked.length=0;g=load('B');await g.grab({f:scene,b:9});assert.deepEqual(web.asked,[second(scene)]);assert.equal(went.length,0);web.stuck.clear();
 console.log('PASS: a page whose files are gone gets the new page and picks up where you were.');
}
workers().then(pages).catch(e=>{console.error(e);process.exit(1);});
