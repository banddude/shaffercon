// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-0a8069fd',FILES=["/games/day-shift/app/boot-M66R3ILK.js","/games/day-shift/app/game-98eef3aa.css","/games/day-shift/app/chunk-QFLLRY5O.js","/games/day-shift/app/scene-PRMHAOJ3.js","/games/day-shift/app/shell-YG7GB2E6.js","/games/day-shift/app/chunk-OIKHIKJ5.js","/games/day-shift/app/chunk-Y2ZFL3LI.js","/games/day-shift/app/chunk-UT6RGZRZ.js","/games/day-shift/app/chunk-42Y3YSY5.js","/games/day-shift/app/chunk-U4WKAH3M.js","/games/day-shift/app/chunk-W3TECXAZ.js","/games/day-shift/app/chunk-P4CBWHVE.js","/games/day-shift/app/chunk-AXF74LCT.js","/games/day-shift/app/chunk-KILGHTBU.js","/games/day-shift/app/chunk-VGMV726U.js","/games/day-shift/app/chunk-P75GN5BC.js","/games/day-shift/app/chunk-ZSNRDUFJ.js","/games/day-shift/app/chunk-UC6JDVA2.js","/games/day-shift/app/chunk-QXQ2ARJT.js","/games/day-shift/app/chunk-FXOGKCAM.js","/games/day-shift/app/chunk-UVILN4VM.js","/games/day-shift/app/chunk-GC3ATRJO.js","/games/day-shift/crew-1.bin?v=d82e2ba7","/games/day-shift/app/story-49071658.css","/games/day-shift/app/indoors-XREZ6O57.js","/games/day-shift/app/OpsView-WBLKAZ2T.js","/games/day-shift/crew-2.bin?v=1d7b056e","/games/day-shift/app/later-2d79fb06.css","/games/day-shift/app/SideJobs-L3OBC7P3.js","/games/day-shift/app/Lunch-5YPZ44L2.js","/games/day-shift/app/ChargeOps-IT56EP5F.js","/games/day-shift/app/GridLab-FXNXELX4.js","/games/day-shift/app/flat-SDRWVIHB.js","/games/day-shift/app/FieldLab-KY52QQCL.js","/games/day-shift/app/SwitchLab-THH3LDGU.js","/games/day-shift/app/TroubleCall-NJ6KRZ3P.js","/games/day-shift/app/Bender-IZPK3A5V.js","/games/day-shift/app/SaveDesk-AJNYYYA6.js","/games/day-shift/app/Bonus-63WCPMYT.js","/games/day-shift/app/Finale-67BIOURJ.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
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
