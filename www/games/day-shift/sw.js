// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-2ee23132',FILES=["/games/day-shift/app/boot-CIPQBYMI.js","/games/day-shift/app/game-f64ff2c0.css","/games/day-shift/app/chunk-CAYHV4A7.js","/games/day-shift/app/scene-7REYZHNH.js","/games/day-shift/app/shell-3QIUV6P2.js","/games/day-shift/app/chunk-CAEN7JSL.js","/games/day-shift/app/chunk-YNQBTHUA.js","/games/day-shift/app/chunk-6FUVFFLU.js","/games/day-shift/app/chunk-PNCDT37N.js","/games/day-shift/app/chunk-5R4NGK3W.js","/games/day-shift/app/chunk-OWCDJHXT.js","/games/day-shift/app/chunk-OJTOWI25.js","/games/day-shift/app/chunk-MM7HKIMJ.js","/games/day-shift/app/chunk-PPSWEHJL.js","/games/day-shift/app/chunk-TH2Z5ASG.js","/games/day-shift/app/chunk-HBGBTVMR.js","/games/day-shift/app/chunk-64HDKXOD.js","/games/day-shift/app/chunk-7WYUF7QG.js","/games/day-shift/app/chunk-W3P6NF7H.js","/games/day-shift/app/chunk-MNBOBBOS.js","/games/day-shift/app/chunk-NJH7QINB.js","/games/day-shift/app/chunk-PIZJQRKR.js","/games/day-shift/app/chunk-PT6UWBUR.js","/games/day-shift/crew-1.bin?v=d82e2ba7","/games/day-shift/app/story-7afc6abd.css","/games/day-shift/app/indoors-2B6P2KA7.js","/games/day-shift/app/OpsView-NDOHDLJH.js","/games/day-shift/crew-2.bin?v=1d7b056e","/games/day-shift/app/later-956ba4a8.css","/games/day-shift/app/SideJobs-Z763FQMC.js","/games/day-shift/app/Lunch-EIPOHLQK.js","/games/day-shift/app/ChargeOps-S5NSITQ7.js","/games/day-shift/app/flat-7YYG7JGN.js","/games/day-shift/app/GridLab-ALAAVX2E.js","/games/day-shift/app/FieldLab-DM5YCDJI.js","/games/day-shift/app/SwitchLab-EE5ZP2LP.js","/games/day-shift/app/TroubleCall-5HX6WKEK.js","/games/day-shift/app/Bender-HVUCDKU2.js","/games/day-shift/app/SaveDesk-LAASOZ3G.js","/games/day-shift/app/Bonus-ZYDJROSR.js","/games/day-shift/app/Postcard-FQAXIRDB.js","/games/day-shift/app/Finale-3TIYMDBS.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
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
