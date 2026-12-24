// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-fdd25d6e',FILES=["/_next/static/day-shift/boot-3SS2TUYL.js","/_next/static/day-shift/game-08bba658.css","/_next/static/day-shift/chunk-WCDAR2AZ.js","/_next/static/day-shift/scene-6LLGDHLK.js","/_next/static/day-shift/shell-H76HFGJ7.js","/_next/static/day-shift/chunk-CAEN7JSL.js","/_next/static/day-shift/chunk-AXVKUKGU.js","/_next/static/day-shift/chunk-27W2XGU6.js","/_next/static/day-shift/chunk-EYZYBXWJ.js","/_next/static/day-shift/chunk-VMJB5VSX.js","/_next/static/day-shift/chunk-RLPG3E4M.js","/_next/static/day-shift/chunk-5FTU2CKU.js","/_next/static/day-shift/chunk-LPTCS65O.js","/_next/static/day-shift/boot-3SS2TUYL.js","/_next/static/day-shift/chunk-MUJQYWXN.js","/_next/static/day-shift/chunk-W7XBBE3N.js","/_next/static/day-shift/chunk-64HDKXOD.js","/_next/static/day-shift/chunk-7WYUF7QG.js","/_next/static/day-shift/chunk-W3P6NF7H.js","/_next/static/day-shift/chunk-ECUHHOJU.js","/_next/static/day-shift/chunk-NJH7QINB.js","/_next/static/day-shift/chunk-GUTQDSYW.js","/_next/static/day-shift/chunk-PT6UWBUR.js","/_next/static/day-shift/crew-1-d82e2ba7.bin","/_next/static/day-shift/indoors-JCUVQPMN.js","/_next/static/day-shift/OpsView-EYET3IKQ.js","/_next/static/day-shift/crew-2-1d7b056e.bin","/_next/static/day-shift/SideJobs-O742B7NR.js","/_next/static/day-shift/Lunch-5Y6322LX.js","/_next/static/day-shift/ChargeOps-GBPNBLV3.js","/_next/static/day-shift/GridLab-7Q3CKY4Q.js","/_next/static/day-shift/flat-ZJDF2FRZ.js","/_next/static/day-shift/FieldLab-LRTXDUNT.js","/_next/static/day-shift/SwitchLab-D7OLPU6E.js","/_next/static/day-shift/TroubleCall-X4DUAELP.js","/_next/static/day-shift/Bender-JCLAK2XH.js","/_next/static/day-shift/SaveDesk-Z4F5D7DW.js","/_next/static/day-shift/Bonus-NZRGIHD6.js","/_next/static/day-shift/Finale-SPZA7Q3F.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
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
