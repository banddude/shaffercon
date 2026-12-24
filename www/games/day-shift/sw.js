// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-5cbf25a6',FILES=["/games/day-shift/app/boot-EFV7KZPO.js","/games/day-shift/app/game-bfdea11c.css","/games/day-shift/app/chunk-DD5GC33M.js","/games/day-shift/app/scene-ONSGLGHM.js","/games/day-shift/app/shell-4MK34JIT.js","/games/day-shift/app/chunk-CAEN7JSL.js","/games/day-shift/app/chunk-HZ4DPK2H.js","/games/day-shift/app/chunk-5BHTLFR7.js","/games/day-shift/app/chunk-23U2S7JZ.js","/games/day-shift/app/chunk-CRGVN4BD.js","/games/day-shift/app/chunk-JGZRFEPR.js","/games/day-shift/app/chunk-O2T7TWEZ.js","/games/day-shift/app/chunk-TBBPQ3B7.js","/games/day-shift/app/chunk-MM7HKIMJ.js","/games/day-shift/app/chunk-B5PICFWB.js","/games/day-shift/app/chunk-NGB4I3I7.js","/games/day-shift/app/chunk-TH2Z5ASG.js","/games/day-shift/app/chunk-HBGBTVMR.js","/games/day-shift/app/chunk-TQ6UTO2N.js","/games/day-shift/app/chunk-64HDKXOD.js","/games/day-shift/app/chunk-7WYUF7QG.js","/games/day-shift/app/chunk-XZWQAWMN.js","/games/day-shift/app/chunk-W3P6NF7H.js","/games/day-shift/app/chunk-KW4RQSZW.js","/games/day-shift/app/chunk-QC3RQRF7.js","/games/day-shift/app/chunk-NJH7QINB.js","/games/day-shift/app/chunk-WSXAGZOR.js","/games/day-shift/app/chunk-PT6UWBUR.js","/games/day-shift/crew-1.bin?v=d82e2ba7","/games/day-shift/app/story-7afc6abd.css","/games/day-shift/app/indoors-AGB3SQXL.js","/games/day-shift/app/OpsView-UXJZR6OJ.js","/games/day-shift/crew-2.bin?v=1d7b056e","/games/day-shift/app/later-4e8e2c1f.css","/games/day-shift/app/SideJobs-Y6MLXZRX.js","/games/day-shift/app/Lunch-G44MOJIT.js","/games/day-shift/app/ChargeOps-PITKR2LU.js","/games/day-shift/app/flat-77GDYNFF.js","/games/day-shift/app/GridLab-QWQAS6KZ.js","/games/day-shift/app/FieldLab-IIKNN5XX.js","/games/day-shift/app/SwitchLab-L4DPTGJG.js","/games/day-shift/app/tackle-VLEWRHG5.js","/games/day-shift/app/TroubleCall-WJAZCF4S.js","/games/day-shift/app/Bender-LMC5GOSD.js","/games/day-shift/app/SaveDesk-ORKTEXBI.js","/games/day-shift/app/Bonus-QT33E2PP.js","/games/day-shift/app/Postcard-SQ7KE5OM.js","/games/day-shift/app/Kit-76Q4UJJN.js","/games/day-shift/app/Fish-RFEEPIOQ.js","/games/day-shift/app/Finale-E4E36XER.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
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
