// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-e77f80d6',FILES=["/games/day-shift/app/boot-4VGQ6AEC.js","/games/day-shift/app/game-881e39db.css","/games/day-shift/app/chunk-YLKUEIMC.js","/games/day-shift/app/scene-K6J2ZKPG.js","/games/day-shift/app/shell-KM2RCXOQ.js","/games/day-shift/app/chunk-CAEN7JSL.js","/games/day-shift/app/chunk-ALVMUW6F.js","/games/day-shift/app/chunk-3SUFS5ZD.js","/games/day-shift/app/chunk-AOAWTCW6.js","/games/day-shift/app/chunk-YESG63TR.js","/games/day-shift/app/chunk-XOREZVF3.js","/games/day-shift/app/chunk-LPTCS65O.js","/games/day-shift/app/chunk-FF6COZS2.js","/games/day-shift/app/chunk-64HDKXOD.js","/games/day-shift/app/chunk-7WYUF7QG.js","/games/day-shift/app/boot-4VGQ6AEC.js","/games/day-shift/app/chunk-W3P6NF7H.js","/games/day-shift/app/chunk-NJH7QINB.js","/games/day-shift/app/chunk-EEW5Y4YN.js","/games/day-shift/crew-1.bin?v=d82e2ba7","/games/day-shift/app/indoors-OFPPDN3K.js","/games/day-shift/app/SideJobs-VZ7ZUIRM.js","/games/day-shift/app/Lunch-STSNZ4X3.js","/games/day-shift/app/ChargeOps-M56IV32W.js","/games/day-shift/app/GridLab-QXKVBGX5.js","/games/day-shift/app/FieldLab-Y3LYXN4M.js","/games/day-shift/app/SwitchLab-HADLXSRI.js","/games/day-shift/app/TroubleCall-MKQOUYZ6.js","/games/day-shift/app/Bender-RSLTRGDW.js","/games/day-shift/app/SaveDesk-66RTYADE.js","/games/day-shift/app/Bonus-S3KDLCKZ.js","/games/day-shift/app/Finale-FJ6C66IO.js","/games/day-shift/crew-2.bin?v=1d7b056e","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(NAME),old=(await caches.keys()).filter(k=>k.startsWith('day-shift-')&&k!==NAME);
 // One at a time, and anything already saved by the last version is moved, not downloaded again.
 for(const f of FILES){let r=null;for(const k of old){r=await (await caches.open(k)).match(f);if(r)break;}
  if(!r)for(let n=0;n<4&&!r;n++)try{const q=await fetch(f);if(q.ok)r=q;}catch{await new Promise(d=>setTimeout(d,900*2**n));}
  if(!r)throw new Error('Missing '+f);await c.put(f,r);}
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('day-shift-')&&k!==NAME)await caches.delete(k);await self.clients.claim();})()));
const save=async(req,r)=>{if(r&&r.ok&&r.type==='basic'){const c=await caches.open(NAME);await c.put(req,r.clone());}return r;};
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'){
  if(u.pathname!==HOME)return;
  e.respondWith((async()=>{
   const copy=await caches.match(HOME),fresh=fetch(e.request).then(r=>save(HOME,r));if(!copy)return fresh;
   return Promise.race([fresh.catch(()=>copy),new Promise(d=>setTimeout(()=>d(copy),1200))]);
  })());return;
 }
 if(u.pathname.startsWith('/_next/static/')||u.pathname.startsWith('/games/day-shift/app/')||u.pathname.startsWith('/games/covers/')||u.pathname.startsWith('/fonts/')||u.pathname.startsWith('/games/day-shift/crew-'))
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(r=>save(e.request,r))));
});
