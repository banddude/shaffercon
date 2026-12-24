// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-d6a5c95a',FILES=["/games/day-shift/app/boot-VOWVBXVI.js","/games/day-shift/app/game-7832a00c.css","/games/day-shift/app/chunk-DD5GC33M.js","/games/day-shift/app/scene-ZCGORLW3.js","/games/day-shift/app/shell-E4EPW733.js","/games/day-shift/app/chunk-NE2XENPR.js","/games/day-shift/app/chunk-CAEN7JSL.js","/games/day-shift/app/chunk-K5OKPLUH.js","/games/day-shift/app/chunk-CRGVN4BD.js","/games/day-shift/app/chunk-2ELOFJO7.js","/games/day-shift/app/chunk-A2F56QYV.js","/games/day-shift/app/chunk-4TQ2MSTT.js","/games/day-shift/app/chunk-4BZFTXDP.js","/games/day-shift/app/chunk-NUPAGOH3.js","/games/day-shift/app/chunk-YQ4WRW5I.js","/games/day-shift/app/chunk-TP5MWFWF.js","/games/day-shift/app/chunk-TH2Z5ASG.js","/games/day-shift/app/chunk-HBGBTVMR.js","/games/day-shift/app/chunk-OMQYNEX7.js","/games/day-shift/app/chunk-KFWY5WW4.js","/games/day-shift/app/chunk-P7W2QO7T.js","/games/day-shift/app/chunk-K525XG7C.js","/games/day-shift/app/chunk-S4UPKB5I.js","/games/day-shift/app/chunk-7WYUF7QG.js","/games/day-shift/app/chunk-LWVG3W75.js","/games/day-shift/app/chunk-2OUGPSFI.js","/games/day-shift/app/chunk-W3P6NF7H.js","/games/day-shift/app/chunk-KW4RQSZW.js","/games/day-shift/app/chunk-O4XDDMVD.js","/games/day-shift/app/chunk-NJH7QINB.js","/games/day-shift/app/chunk-CEHLAGWI.js","/games/day-shift/app/chunk-PT6UWBUR.js","/games/day-shift/crew-1.bin?v=d82e2ba7","/games/day-shift/app/story-f9d4c519.css","/games/day-shift/app/indoors-V5WFT6BQ.js","/games/day-shift/app/OpsView-OK3YXDTM.js","/games/day-shift/crew-2.bin?v=1d7b056e","/games/day-shift/app/later-74d25ad7.css","/games/day-shift/app/SideJobs-6VDIGKA3.js","/games/day-shift/app/Lunch-T3YUVZEW.js","/games/day-shift/app/ChargeOps-SKRM4EJY.js","/games/day-shift/app/flat-IBTH72LO.js","/games/day-shift/app/GridLab-XM2BAHCG.js","/games/day-shift/app/FieldLab-NRXM2NYI.js","/games/day-shift/app/SwitchLab-2ZJQU7BA.js","/games/day-shift/app/tackle-7M6FEJHG.js","/games/day-shift/app/TroubleCall-EARJLJXB.js","/games/day-shift/app/Bender-6TE425UN.js","/games/day-shift/app/SaveDesk-TUPAIMN3.js","/games/day-shift/app/Bonus-HFDKV3LF.js","/games/day-shift/app/Postcard-NMKK42PJ.js","/games/day-shift/app/Kit-IYI6Z2B6.js","/games/day-shift/app/Bulbs-I4NVC2JP.js","/games/day-shift/app/Fish-AD7UTAAH.js","/games/day-shift/app/Finale-ZNHJOY63.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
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
