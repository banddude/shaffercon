// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-02a89d6c',FILES=["/_next/static/day-shift/boot-3POBMTGJ.js","/_next/static/day-shift/game-9ded29ef.css","/_next/static/day-shift/chunk-WRS4VUJB.js","/_next/static/day-shift/scene-RE7X4DC6.js","/_next/static/day-shift/shell-KIMVE5N5.js","/_next/static/day-shift/chunk-KSZFF6UN.js","/_next/static/day-shift/chunk-CAEN7JSL.js","/_next/static/day-shift/chunk-K5OKPLUH.js","/_next/static/day-shift/chunk-NH7PLJFK.js","/_next/static/day-shift/chunk-ISZ7YWZV.js","/_next/static/day-shift/chunk-LKQPJLXA.js","/_next/static/day-shift/chunk-FQCHYOAE.js","/_next/static/day-shift/chunk-NQLHOYYX.js","/_next/static/day-shift/chunk-NUPAGOH3.js","/_next/static/day-shift/chunk-6NVIOK6W.js","/_next/static/day-shift/chunk-P6NTHCUZ.js","/_next/static/day-shift/chunk-TH2Z5ASG.js","/_next/static/day-shift/chunk-HBGBTVMR.js","/_next/static/day-shift/chunk-BFFFXYAC.js","/_next/static/day-shift/chunk-DWTASXTF.js","/_next/static/day-shift/chunk-6FDVF24R.js","/_next/static/day-shift/chunk-K525XG7C.js","/_next/static/day-shift/chunk-S4UPKB5I.js","/_next/static/day-shift/chunk-7WYUF7QG.js","/_next/static/day-shift/chunk-5OICTBBC.js","/_next/static/day-shift/chunk-2OUGPSFI.js","/_next/static/day-shift/chunk-W3P6NF7H.js","/_next/static/day-shift/chunk-KW4RQSZW.js","/_next/static/day-shift/chunk-NWDHPHAM.js","/_next/static/day-shift/chunk-NJH7QINB.js","/_next/static/day-shift/chunk-MJ6RFJWA.js","/_next/static/day-shift/chunk-PT6UWBUR.js","/_next/static/day-shift/crew-1-d82e2ba7.bin","/_next/static/day-shift/story-f9d4c519.css","/_next/static/day-shift/indoors-CLADXDJP.js","/_next/static/day-shift/OpsView-XG7CBMM2.js","/_next/static/day-shift/crew-2-1d7b056e.bin","/_next/static/day-shift/later-97a459e2.css","/_next/static/day-shift/SideJobs-6VDIGKA3.js","/_next/static/day-shift/Lunch-T3YUVZEW.js","/_next/static/day-shift/ChargeOps-SKRM4EJY.js","/_next/static/day-shift/flat-ZQENOBQY.js","/_next/static/day-shift/GridLab-XM2BAHCG.js","/_next/static/day-shift/FieldLab-NRXM2NYI.js","/_next/static/day-shift/SwitchLab-2ZJQU7BA.js","/_next/static/day-shift/tackle-O2EENGUZ.js","/_next/static/day-shift/TroubleCall-EARJLJXB.js","/_next/static/day-shift/Bender-6TE425UN.js","/_next/static/day-shift/SaveDesk-I23FPLUL.js","/_next/static/day-shift/Bonus-VP6PLNFB.js","/_next/static/day-shift/Postcard-NMKK42PJ.js","/_next/static/day-shift/Kit-MJRJHQMK.js","/_next/static/day-shift/Bulbs-O7YP7W6D.js","/_next/static/day-shift/Fish-LTQVQ53Y.js","/_next/static/day-shift/Finale-7ERWUPEU.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/',LIST=HOME+'app/manifest.json',YEAR='/_next/static/day-shift/';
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
