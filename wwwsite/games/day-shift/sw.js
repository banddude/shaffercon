// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-f5062537',FILES=["/_next/static/day-shift/boot-F5XQQQPE.js","/_next/static/day-shift/game-fe5190bf.css","/_next/static/day-shift/chunk-WRS4VUJB.js","/_next/static/day-shift/scene-SA2TSJNQ.js","/_next/static/day-shift/shell-ALUEKON4.js","/_next/static/day-shift/chunk-HZWH7QEK.js","/_next/static/day-shift/chunk-CAEN7JSL.js","/_next/static/day-shift/chunk-K5OKPLUH.js","/_next/static/day-shift/chunk-NH7PLJFK.js","/_next/static/day-shift/chunk-OLFZV36Z.js","/_next/static/day-shift/chunk-GLBQR65O.js","/_next/static/day-shift/chunk-4TQ2MSTT.js","/_next/static/day-shift/chunk-4BZFTXDP.js","/_next/static/day-shift/chunk-NUPAGOH3.js","/_next/static/day-shift/chunk-EROBQD4B.js","/_next/static/day-shift/chunk-P6NTHCUZ.js","/_next/static/day-shift/chunk-TH2Z5ASG.js","/_next/static/day-shift/chunk-HBGBTVMR.js","/_next/static/day-shift/chunk-OMQYNEX7.js","/_next/static/day-shift/chunk-KFWY5WW4.js","/_next/static/day-shift/chunk-P7W2QO7T.js","/_next/static/day-shift/chunk-K525XG7C.js","/_next/static/day-shift/chunk-S4UPKB5I.js","/_next/static/day-shift/chunk-7WYUF7QG.js","/_next/static/day-shift/chunk-LWVG3W75.js","/_next/static/day-shift/chunk-2OUGPSFI.js","/_next/static/day-shift/chunk-W3P6NF7H.js","/_next/static/day-shift/chunk-KW4RQSZW.js","/_next/static/day-shift/chunk-O4XDDMVD.js","/_next/static/day-shift/chunk-NJH7QINB.js","/_next/static/day-shift/chunk-MJ6RFJWA.js","/_next/static/day-shift/chunk-PT6UWBUR.js","/_next/static/day-shift/crew-1-d82e2ba7.bin","/_next/static/day-shift/story-f9d4c519.css","/_next/static/day-shift/indoors-UMUMP5A5.js","/_next/static/day-shift/OpsView-OK3YXDTM.js","/_next/static/day-shift/crew-2-1d7b056e.bin","/_next/static/day-shift/later-cb22a617.css","/_next/static/day-shift/SideJobs-6VDIGKA3.js","/_next/static/day-shift/Lunch-T3YUVZEW.js","/_next/static/day-shift/ChargeOps-SKRM4EJY.js","/_next/static/day-shift/flat-4RG5CD5Y.js","/_next/static/day-shift/GridLab-XM2BAHCG.js","/_next/static/day-shift/FieldLab-NRXM2NYI.js","/_next/static/day-shift/SwitchLab-2ZJQU7BA.js","/_next/static/day-shift/tackle-VPH4MOTF.js","/_next/static/day-shift/TroubleCall-EARJLJXB.js","/_next/static/day-shift/Bender-6TE425UN.js","/_next/static/day-shift/SaveDesk-JWJQWIDZ.js","/_next/static/day-shift/Bonus-VBZCYEW6.js","/_next/static/day-shift/Postcard-NMKK42PJ.js","/_next/static/day-shift/Kit-C42N7CVG.js","/_next/static/day-shift/Bulbs-I4NVC2JP.js","/_next/static/day-shift/Fish-AD7UTAAH.js","/_next/static/day-shift/Finale-7ERWUPEU.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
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
