// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-e334d48f',FILES=["/_next/static/day-shift/boot-VOWVBXVI.js","/_next/static/day-shift/game-cda4c6e6.css","/_next/static/day-shift/chunk-DD5GC33M.js","/_next/static/day-shift/scene-ZCGORLW3.js","/_next/static/day-shift/shell-E4EPW733.js","/_next/static/day-shift/chunk-NE2XENPR.js","/_next/static/day-shift/chunk-CAEN7JSL.js","/_next/static/day-shift/chunk-K5OKPLUH.js","/_next/static/day-shift/chunk-CRGVN4BD.js","/_next/static/day-shift/chunk-2ELOFJO7.js","/_next/static/day-shift/chunk-A2F56QYV.js","/_next/static/day-shift/chunk-4TQ2MSTT.js","/_next/static/day-shift/chunk-4BZFTXDP.js","/_next/static/day-shift/chunk-NUPAGOH3.js","/_next/static/day-shift/chunk-YQ4WRW5I.js","/_next/static/day-shift/chunk-TP5MWFWF.js","/_next/static/day-shift/chunk-TH2Z5ASG.js","/_next/static/day-shift/chunk-HBGBTVMR.js","/_next/static/day-shift/chunk-OMQYNEX7.js","/_next/static/day-shift/chunk-KFWY5WW4.js","/_next/static/day-shift/chunk-P7W2QO7T.js","/_next/static/day-shift/chunk-K525XG7C.js","/_next/static/day-shift/chunk-S4UPKB5I.js","/_next/static/day-shift/chunk-7WYUF7QG.js","/_next/static/day-shift/chunk-LWVG3W75.js","/_next/static/day-shift/chunk-2OUGPSFI.js","/_next/static/day-shift/chunk-W3P6NF7H.js","/_next/static/day-shift/chunk-KW4RQSZW.js","/_next/static/day-shift/chunk-O4XDDMVD.js","/_next/static/day-shift/chunk-NJH7QINB.js","/_next/static/day-shift/chunk-CEHLAGWI.js","/_next/static/day-shift/chunk-PT6UWBUR.js","/_next/static/day-shift/crew-1-d82e2ba7.bin","/_next/static/day-shift/story-f9d4c519.css","/_next/static/day-shift/indoors-V5WFT6BQ.js","/_next/static/day-shift/OpsView-OK3YXDTM.js","/_next/static/day-shift/crew-2-1d7b056e.bin","/_next/static/day-shift/later-e42f06a6.css","/_next/static/day-shift/SideJobs-6VDIGKA3.js","/_next/static/day-shift/Lunch-T3YUVZEW.js","/_next/static/day-shift/ChargeOps-SKRM4EJY.js","/_next/static/day-shift/flat-IBTH72LO.js","/_next/static/day-shift/GridLab-XM2BAHCG.js","/_next/static/day-shift/FieldLab-NRXM2NYI.js","/_next/static/day-shift/SwitchLab-2ZJQU7BA.js","/_next/static/day-shift/tackle-7M6FEJHG.js","/_next/static/day-shift/TroubleCall-EARJLJXB.js","/_next/static/day-shift/Bender-6TE425UN.js","/_next/static/day-shift/SaveDesk-TUPAIMN3.js","/_next/static/day-shift/Bonus-HFDKV3LF.js","/_next/static/day-shift/Postcard-NMKK42PJ.js","/_next/static/day-shift/Kit-IYI6Z2B6.js","/_next/static/day-shift/Bulbs-I4NVC2JP.js","/_next/static/day-shift/Fish-AD7UTAAH.js","/_next/static/day-shift/Finale-ZNHJOY63.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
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
