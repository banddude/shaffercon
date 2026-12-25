// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-7f69b128',FILES=["/games/day-shift/app/boot-HSYAAOLL.js","/games/day-shift/app/game-a8abb523.css","/games/day-shift/app/chunk-PBUBOCW4.js","/games/day-shift/app/scene-4WICKI4O.js","/games/day-shift/app/shell-BXOMTYMY.js","/games/day-shift/app/chunk-7WFNBU5J.js","/games/day-shift/app/chunk-CAEN7JSL.js","/games/day-shift/app/chunk-TJY6OINY.js","/games/day-shift/app/chunk-Y6P74TKU.js","/games/day-shift/app/chunk-OLFZV36Z.js","/games/day-shift/app/chunk-GLBQR65O.js","/games/day-shift/app/chunk-4TQ2MSTT.js","/games/day-shift/app/chunk-4BZFTXDP.js","/games/day-shift/app/chunk-NUPAGOH3.js","/games/day-shift/app/chunk-IOM6KJN4.js","/games/day-shift/app/chunk-CC26QI24.js","/games/day-shift/app/chunk-TH2Z5ASG.js","/games/day-shift/app/chunk-HBGBTVMR.js","/games/day-shift/app/chunk-OMQYNEX7.js","/games/day-shift/app/chunk-KFWY5WW4.js","/games/day-shift/app/chunk-P7W2QO7T.js","/games/day-shift/app/chunk-K525XG7C.js","/games/day-shift/app/chunk-S4UPKB5I.js","/games/day-shift/app/chunk-7WYUF7QG.js","/games/day-shift/app/chunk-LWVG3W75.js","/games/day-shift/app/chunk-2OUGPSFI.js","/games/day-shift/app/chunk-W3P6NF7H.js","/games/day-shift/app/chunk-KW4RQSZW.js","/games/day-shift/app/chunk-O4XDDMVD.js","/games/day-shift/app/chunk-NJH7QINB.js","/games/day-shift/app/chunk-VIR5ZXPO.js","/games/day-shift/app/chunk-PT6UWBUR.js","/games/day-shift/crew-1.bin?v=d82e2ba7","/games/day-shift/app/story-f9d4c519.css","/games/day-shift/app/indoors-37JEDFN7.js","/games/day-shift/app/OpsView-DUA5YYBM.js","/games/day-shift/crew-2.bin?v=1d7b056e","/games/day-shift/app/later-4443fb2b.css","/games/day-shift/app/SideJobs-AGXGETYA.js","/games/day-shift/app/Lunch-4O4LMP4B.js","/games/day-shift/app/ChargeOps-ECOJJD6O.js","/games/day-shift/app/flat-4RG5CD5Y.js","/games/day-shift/app/GridLab-QTNRV7GY.js","/games/day-shift/app/FieldLab-LXXD4JBG.js","/games/day-shift/app/SwitchLab-NZCTM75A.js","/games/day-shift/app/tackle-PHILBU3U.js","/games/day-shift/app/TroubleCall-LLMDP2XX.js","/games/day-shift/app/Bender-IEGK2PVE.js","/games/day-shift/app/SaveDesk-XG4XIDIE.js","/games/day-shift/app/Bonus-WH2TB2QX.js","/games/day-shift/app/Postcard-2B7EBQB7.js","/games/day-shift/app/Kit-EJ7L5YBM.js","/games/day-shift/app/Bulbs-YRWQX4B4.js","/games/day-shift/app/Fish-6JETBCLO.js","/games/day-shift/app/Finale-ZRP7AS2N.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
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
