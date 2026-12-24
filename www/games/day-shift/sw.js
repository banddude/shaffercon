// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-8f1771ab',FILES=["/games/day-shift/app/boot-VU7RDJL6.js","/games/day-shift/app/game-1c82ae1b.css","/games/day-shift/app/chunk-NQ32AAPH.js","/games/day-shift/app/scene-IUIKEZC6.js","/games/day-shift/app/shell-Z36SZ273.js","/games/day-shift/app/chunk-CAEN7JSL.js","/games/day-shift/app/chunk-YVIWEXJY.js","/games/day-shift/app/chunk-HHPKEOXW.js","/games/day-shift/app/chunk-5CZARXYG.js","/games/day-shift/app/chunk-5R4NGK3W.js","/games/day-shift/app/chunk-XLRHBAMX.js","/games/day-shift/app/chunk-OJTOWI25.js","/games/day-shift/app/chunk-MM7HKIMJ.js","/games/day-shift/app/chunk-YRYDRCGN.js","/games/day-shift/app/chunk-TH2Z5ASG.js","/games/day-shift/app/chunk-HBGBTVMR.js","/games/day-shift/app/chunk-64HDKXOD.js","/games/day-shift/app/chunk-7WYUF7QG.js","/games/day-shift/app/chunk-ZBARQVHU.js","/games/day-shift/app/chunk-W3P6NF7H.js","/games/day-shift/app/chunk-CX2EH3FH.js","/games/day-shift/app/chunk-F4LTLPDO.js","/games/day-shift/app/chunk-NJH7QINB.js","/games/day-shift/app/chunk-VCSEEVEH.js","/games/day-shift/app/chunk-PT6UWBUR.js","/games/day-shift/crew-1.bin?v=d82e2ba7","/games/day-shift/app/story-7afc6abd.css","/games/day-shift/app/indoors-RDUCDTLK.js","/games/day-shift/app/OpsView-ZEHPEPW7.js","/games/day-shift/crew-2.bin?v=1d7b056e","/games/day-shift/app/later-a254bec4.css","/games/day-shift/app/SideJobs-E4MGSQ2B.js","/games/day-shift/app/Lunch-N5ZSQ5KB.js","/games/day-shift/app/ChargeOps-H4D6Z4L2.js","/games/day-shift/app/flat-TO2GHSZG.js","/games/day-shift/app/GridLab-C5JXABXR.js","/games/day-shift/app/FieldLab-O6YQT3NZ.js","/games/day-shift/app/SwitchLab-EYA2UZBO.js","/games/day-shift/app/TroubleCall-PXYIBWQP.js","/games/day-shift/app/Bender-AYDWXYXR.js","/games/day-shift/app/SaveDesk-EKBWZBW5.js","/games/day-shift/app/Bonus-YUX4MDKQ.js","/games/day-shift/app/Postcard-A5H4NEDJ.js","/games/day-shift/app/Kit-6QONEQSY.js","/games/day-shift/app/Finale-4CE6EBNY.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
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
