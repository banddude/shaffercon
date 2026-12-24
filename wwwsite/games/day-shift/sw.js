// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-4a4e550f',FILES=["/_next/static/day-shift/boot-MRDE2MPI.js","/_next/static/day-shift/game-fa22e2e6.css","/_next/static/day-shift/chunk-GYUJRHBO.js","/_next/static/day-shift/scene-354JA7XN.js","/_next/static/day-shift/shell-4I2LCDJJ.js","/_next/static/day-shift/chunk-CAEN7JSL.js","/_next/static/day-shift/chunk-GVDY5D2Q.js","/_next/static/day-shift/chunk-D4ZL6JSN.js","/_next/static/day-shift/chunk-ERFHXQMD.js","/_next/static/day-shift/chunk-2F3BVPD2.js","/_next/static/day-shift/chunk-S7U26PML.js","/_next/static/day-shift/chunk-TBBPQ3B7.js","/_next/static/day-shift/chunk-MM7HKIMJ.js","/_next/static/day-shift/chunk-XMZ3FMIR.js","/_next/static/day-shift/chunk-TH2Z5ASG.js","/_next/static/day-shift/chunk-HBGBTVMR.js","/_next/static/day-shift/chunk-64HDKXOD.js","/_next/static/day-shift/chunk-7WYUF7QG.js","/_next/static/day-shift/chunk-PAEOHK3C.js","/_next/static/day-shift/chunk-W3P6NF7H.js","/_next/static/day-shift/chunk-KW4RQSZW.js","/_next/static/day-shift/chunk-DZ5WUPSS.js","/_next/static/day-shift/chunk-NJH7QINB.js","/_next/static/day-shift/chunk-EPLGGRDB.js","/_next/static/day-shift/chunk-PT6UWBUR.js","/_next/static/day-shift/crew-1-d82e2ba7.bin","/_next/static/day-shift/story-7afc6abd.css","/_next/static/day-shift/indoors-RT4NL5KH.js","/_next/static/day-shift/OpsView-KINOS2JO.js","/_next/static/day-shift/crew-2-1d7b056e.bin","/_next/static/day-shift/later-1b6bc01f.css","/_next/static/day-shift/SideJobs-V3NIBEG4.js","/_next/static/day-shift/Lunch-QEZ2OOBV.js","/_next/static/day-shift/ChargeOps-J7KMXYKZ.js","/_next/static/day-shift/flat-GFBFG3PO.js","/_next/static/day-shift/GridLab-BCZW7DNZ.js","/_next/static/day-shift/FieldLab-A2FXLG2I.js","/_next/static/day-shift/SwitchLab-TYUA2K2K.js","/_next/static/day-shift/TroubleCall-NJOKEANL.js","/_next/static/day-shift/Bender-U4XQWSMM.js","/_next/static/day-shift/SaveDesk-WNJGDMTO.js","/_next/static/day-shift/Bonus-BEEBZUFX.js","/_next/static/day-shift/Postcard-WXTQSEXO.js","/_next/static/day-shift/Kit-PLYUS4M7.js","/_next/static/day-shift/Finale-4DIBRTST.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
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
