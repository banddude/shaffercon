// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-02a89d6c',FILES=["/games/day-shift/app/boot-3POBMTGJ.js","/games/day-shift/app/game-9ded29ef.css","/games/day-shift/app/chunk-WRS4VUJB.js","/games/day-shift/app/scene-RE7X4DC6.js","/games/day-shift/app/shell-KIMVE5N5.js","/games/day-shift/app/chunk-KSZFF6UN.js","/games/day-shift/app/chunk-CAEN7JSL.js","/games/day-shift/app/chunk-K5OKPLUH.js","/games/day-shift/app/chunk-NH7PLJFK.js","/games/day-shift/app/chunk-ISZ7YWZV.js","/games/day-shift/app/chunk-LKQPJLXA.js","/games/day-shift/app/chunk-FQCHYOAE.js","/games/day-shift/app/chunk-NQLHOYYX.js","/games/day-shift/app/chunk-NUPAGOH3.js","/games/day-shift/app/chunk-6NVIOK6W.js","/games/day-shift/app/chunk-P6NTHCUZ.js","/games/day-shift/app/chunk-TH2Z5ASG.js","/games/day-shift/app/chunk-HBGBTVMR.js","/games/day-shift/app/chunk-BFFFXYAC.js","/games/day-shift/app/chunk-DWTASXTF.js","/games/day-shift/app/chunk-6FDVF24R.js","/games/day-shift/app/chunk-K525XG7C.js","/games/day-shift/app/chunk-S4UPKB5I.js","/games/day-shift/app/chunk-7WYUF7QG.js","/games/day-shift/app/chunk-5OICTBBC.js","/games/day-shift/app/chunk-2OUGPSFI.js","/games/day-shift/app/chunk-W3P6NF7H.js","/games/day-shift/app/chunk-KW4RQSZW.js","/games/day-shift/app/chunk-NWDHPHAM.js","/games/day-shift/app/chunk-NJH7QINB.js","/games/day-shift/app/chunk-MJ6RFJWA.js","/games/day-shift/app/chunk-PT6UWBUR.js","/games/day-shift/crew-1.bin?v=d82e2ba7","/games/day-shift/app/story-f9d4c519.css","/games/day-shift/app/indoors-CLADXDJP.js","/games/day-shift/app/OpsView-XG7CBMM2.js","/games/day-shift/crew-2.bin?v=1d7b056e","/games/day-shift/app/later-97a459e2.css","/games/day-shift/app/SideJobs-6VDIGKA3.js","/games/day-shift/app/Lunch-T3YUVZEW.js","/games/day-shift/app/ChargeOps-SKRM4EJY.js","/games/day-shift/app/flat-ZQENOBQY.js","/games/day-shift/app/GridLab-XM2BAHCG.js","/games/day-shift/app/FieldLab-NRXM2NYI.js","/games/day-shift/app/SwitchLab-2ZJQU7BA.js","/games/day-shift/app/tackle-O2EENGUZ.js","/games/day-shift/app/TroubleCall-EARJLJXB.js","/games/day-shift/app/Bender-6TE425UN.js","/games/day-shift/app/SaveDesk-I23FPLUL.js","/games/day-shift/app/Bonus-VP6PLNFB.js","/games/day-shift/app/Postcard-NMKK42PJ.js","/games/day-shift/app/Kit-MJRJHQMK.js","/games/day-shift/app/Bulbs-O7YP7W6D.js","/games/day-shift/app/Fish-LTQVQ53Y.js","/games/day-shift/app/Finale-7ERWUPEU.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/',LIST=HOME+'app/manifest.json',YEAR='/_next/static/day-shift/';
/** Every file has a second address, for when the network remembers a "not found" at the first one. */
const other=f=>!f.startsWith(YEAR)?'':/^crew-\d-/.test(f.slice(YEAR.length))?f.slice(YEAR.length).replace(/^(crew-\d)-(\w+)\.bin$/,HOME+'$1.bin?v=$2'):HOME+'app/'+f.slice(YEAR.length);
/** And back: what a file at the second address is called at the first one, where the copies are kept. */
const first=u=>u.pathname.startsWith(HOME+'app/')?YEAR+u.pathname.slice((HOME+'app/').length):u.searchParams.has('v')&&/\/crew-\d\.bin$/.test(u.pathname)?YEAR+u.pathname.split('/').pop().replace('.bin','-'+u.searchParams.get('v')+'.bin'):'';
const get=async(q,f)=>{const r=await fetch(q);if(r.status!==404||!other(f))return r;const s=await fetch(other(f));return s.ok?s:r;};
/** The copies of older versions, the oldest one first. */
const older=async()=>(await caches.keys()).filter(k=>k.startsWith('day-shift-')&&k!==NAME);
/** A page only goes with its own files. Keep the page that belongs to this version, never one that is newer or older. */
const file=async r=>{const c=await caches.open(NAME),t=await r.clone().text();if(t.includes('"v":"02a89d6c"'))await c.put(HOME,r);};
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(NAME),old=(await older()).reverse();
 // One at a time, and anything already saved by the last version is moved, not downloaded again.
 for(const f of FILES){let r=null;for(const k of old){r=await (await caches.open(k)).match(f);if(r)break;}
  if(!r)for(let n=0;n<4&&!r;n++)try{const q=await get(f,f);if(q.ok)r=q;else throw 0;}catch{await new Promise(d=>setTimeout(d,900*2**n));}
  if(!r)throw new Error('Missing '+f);await c.put(f,r);}
 try{const r=await fetch(HOME,{cache:'no-cache'});if(r.ok)await file(r);}catch{}
 await self.skipWaiting();
})()));
// Somebody can still have the last version open, and it will ask for its files. They stay until the updates after this one.
self.addEventListener('activate',e=>e.waitUntil((async()=>{const old=(await older()).filter(k=>k!=='day-shift-unpacked');for(const k of old.slice(0,-2))await caches.delete(k);await caches.delete('day-shift-unpacked');await self.clients.claim();})()));
const save=async(req,r)=>{if(r&&r.ok&&r.type==='basic'){const c=await caches.open(NAME);await c.put(req,r.clone());}return r;};
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'){
  if(u.pathname!==HOME)return;
  const fresh=fetch(e.request);e.waitUntil(fresh.then(r=>r.ok&&file(r.clone())).catch(()=>{}));
  e.respondWith((async()=>{
   const copy=await (await caches.open(NAME)).match(HOME)||await caches.match(HOME);
   if(!copy)return fresh;
   // Somebody who asks for the new page by name gets the new page.
   if(u.searchParams.has('r'))return fresh.catch(()=>copy);
   return Promise.race([fresh.catch(()=>copy),new Promise(d=>setTimeout(()=>d(copy),1200))]);
  })());return;
 }
 if(u.pathname===LIST)return;
 if(u.pathname.startsWith('/_next/static/')||u.pathname.startsWith('/games/day-shift/app/')||u.pathname.startsWith('/games/covers/')||u.pathname.startsWith('/fonts/')||u.pathname.startsWith('/games/day-shift/crew-'))
  e.respondWith(caches.match(e.request).then(r=>r||first(u)&&caches.match(first(u))).then(r=>r||get(e.request,u.pathname).then(r=>save(e.request,r))));
});
