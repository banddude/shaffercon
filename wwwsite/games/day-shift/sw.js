// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-5cbf25a6',FILES=["/_next/static/day-shift/boot-EFV7KZPO.js","/_next/static/day-shift/game-bfdea11c.css","/_next/static/day-shift/chunk-DD5GC33M.js","/_next/static/day-shift/scene-ONSGLGHM.js","/_next/static/day-shift/shell-4MK34JIT.js","/_next/static/day-shift/chunk-CAEN7JSL.js","/_next/static/day-shift/chunk-HZ4DPK2H.js","/_next/static/day-shift/chunk-5BHTLFR7.js","/_next/static/day-shift/chunk-23U2S7JZ.js","/_next/static/day-shift/chunk-CRGVN4BD.js","/_next/static/day-shift/chunk-JGZRFEPR.js","/_next/static/day-shift/chunk-O2T7TWEZ.js","/_next/static/day-shift/chunk-TBBPQ3B7.js","/_next/static/day-shift/chunk-MM7HKIMJ.js","/_next/static/day-shift/chunk-B5PICFWB.js","/_next/static/day-shift/chunk-NGB4I3I7.js","/_next/static/day-shift/chunk-TH2Z5ASG.js","/_next/static/day-shift/chunk-HBGBTVMR.js","/_next/static/day-shift/chunk-TQ6UTO2N.js","/_next/static/day-shift/chunk-64HDKXOD.js","/_next/static/day-shift/chunk-7WYUF7QG.js","/_next/static/day-shift/chunk-XZWQAWMN.js","/_next/static/day-shift/chunk-W3P6NF7H.js","/_next/static/day-shift/chunk-KW4RQSZW.js","/_next/static/day-shift/chunk-QC3RQRF7.js","/_next/static/day-shift/chunk-NJH7QINB.js","/_next/static/day-shift/chunk-WSXAGZOR.js","/_next/static/day-shift/chunk-PT6UWBUR.js","/_next/static/day-shift/crew-1-d82e2ba7.bin","/_next/static/day-shift/story-7afc6abd.css","/_next/static/day-shift/indoors-AGB3SQXL.js","/_next/static/day-shift/OpsView-UXJZR6OJ.js","/_next/static/day-shift/crew-2-1d7b056e.bin","/_next/static/day-shift/later-4e8e2c1f.css","/_next/static/day-shift/SideJobs-Y6MLXZRX.js","/_next/static/day-shift/Lunch-G44MOJIT.js","/_next/static/day-shift/ChargeOps-PITKR2LU.js","/_next/static/day-shift/flat-77GDYNFF.js","/_next/static/day-shift/GridLab-QWQAS6KZ.js","/_next/static/day-shift/FieldLab-IIKNN5XX.js","/_next/static/day-shift/SwitchLab-L4DPTGJG.js","/_next/static/day-shift/tackle-VLEWRHG5.js","/_next/static/day-shift/TroubleCall-WJAZCF4S.js","/_next/static/day-shift/Bender-LMC5GOSD.js","/_next/static/day-shift/SaveDesk-ORKTEXBI.js","/_next/static/day-shift/Bonus-QT33E2PP.js","/_next/static/day-shift/Postcard-SQ7KE5OM.js","/_next/static/day-shift/Kit-76Q4UJJN.js","/_next/static/day-shift/Fish-RFEEPIOQ.js","/_next/static/day-shift/Finale-E4E36XER.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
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
