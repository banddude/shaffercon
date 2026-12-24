// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-22713369',FILES=["/_next/static/day-shift/boot-OGMXVEFN.js","/_next/static/day-shift/game-846a6401.css","/_next/static/day-shift/chunk-NQ32AAPH.js","/_next/static/day-shift/scene-IUIKEZC6.js","/_next/static/day-shift/shell-6AR2JXXT.js","/_next/static/day-shift/chunk-CAEN7JSL.js","/_next/static/day-shift/chunk-YVIWEXJY.js","/_next/static/day-shift/chunk-HHPKEOXW.js","/_next/static/day-shift/chunk-BKLWSYLE.js","/_next/static/day-shift/chunk-5R4NGK3W.js","/_next/static/day-shift/chunk-XLRHBAMX.js","/_next/static/day-shift/chunk-OJTOWI25.js","/_next/static/day-shift/chunk-MM7HKIMJ.js","/_next/static/day-shift/chunk-QNQAQSNW.js","/_next/static/day-shift/chunk-TH2Z5ASG.js","/_next/static/day-shift/chunk-HBGBTVMR.js","/_next/static/day-shift/chunk-64HDKXOD.js","/_next/static/day-shift/chunk-7WYUF7QG.js","/_next/static/day-shift/chunk-ZBARQVHU.js","/_next/static/day-shift/chunk-W3P6NF7H.js","/_next/static/day-shift/chunk-CX2EH3FH.js","/_next/static/day-shift/chunk-F4LTLPDO.js","/_next/static/day-shift/chunk-NJH7QINB.js","/_next/static/day-shift/chunk-7BIVRDNW.js","/_next/static/day-shift/chunk-PT6UWBUR.js","/_next/static/day-shift/crew-1-d82e2ba7.bin","/_next/static/day-shift/story-7afc6abd.css","/_next/static/day-shift/indoors-RDUCDTLK.js","/_next/static/day-shift/OpsView-ATWSNDB5.js","/_next/static/day-shift/crew-2-1d7b056e.bin","/_next/static/day-shift/later-4fcb6edf.css","/_next/static/day-shift/SideJobs-FNIZXOKL.js","/_next/static/day-shift/Lunch-NIWNN3IY.js","/_next/static/day-shift/ChargeOps-OQKON5L3.js","/_next/static/day-shift/flat-TO2GHSZG.js","/_next/static/day-shift/GridLab-4LQN63II.js","/_next/static/day-shift/FieldLab-AB4C7BUR.js","/_next/static/day-shift/SwitchLab-47ES43W7.js","/_next/static/day-shift/TroubleCall-XLWOWMBG.js","/_next/static/day-shift/Bender-SJ65BJHS.js","/_next/static/day-shift/SaveDesk-4MGVHIZM.js","/_next/static/day-shift/Bonus-ZLFAX5JS.js","/_next/static/day-shift/Postcard-R2AII6WS.js","/_next/static/day-shift/Kit-GS4YQOPJ.js","/_next/static/day-shift/Finale-GMGHL47K.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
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
