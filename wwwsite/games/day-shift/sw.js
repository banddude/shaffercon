// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-27fc019b',FILES=["/_next/static/day-shift/boot-SUK7A2KX.js","/_next/static/day-shift/game-a4f6a565.css","/_next/static/day-shift/chunk-WCDAR2AZ.js","/_next/static/day-shift/scene-RCWTXQFJ.js","/_next/static/day-shift/shell-26O5KXPD.js","/_next/static/day-shift/chunk-CAEN7JSL.js","/_next/static/day-shift/chunk-3RA4WXYX.js","/_next/static/day-shift/chunk-V4SP7T56.js","/_next/static/day-shift/chunk-YWFFILBQ.js","/_next/static/day-shift/chunk-HDWLTDEY.js","/_next/static/day-shift/chunk-OZKVC7JV.js","/_next/static/day-shift/chunk-RPNCASX2.js","/_next/static/day-shift/chunk-3SBKP5OL.js","/_next/static/day-shift/boot-SUK7A2KX.js","/_next/static/day-shift/chunk-2XFWSSPB.js","/_next/static/day-shift/chunk-W7XBBE3N.js","/_next/static/day-shift/chunk-64HDKXOD.js","/_next/static/day-shift/chunk-7WYUF7QG.js","/_next/static/day-shift/chunk-W3P6NF7H.js","/_next/static/day-shift/chunk-LICWPFLV.js","/_next/static/day-shift/chunk-NJH7QINB.js","/_next/static/day-shift/chunk-4QUFHXK7.js","/_next/static/day-shift/chunk-PT6UWBUR.js","/_next/static/day-shift/crew-1-d82e2ba7.bin","/_next/static/day-shift/indoors-NCV33FCJ.js","/_next/static/day-shift/OpsView-T5L2O4CT.js","/_next/static/day-shift/crew-2-1d7b056e.bin","/_next/static/day-shift/SideJobs-ZIX2PNLP.js","/_next/static/day-shift/Lunch-SLUWSX6K.js","/_next/static/day-shift/ChargeOps-XOGIORPJ.js","/_next/static/day-shift/GridLab-UH44BNZA.js","/_next/static/day-shift/flat-77MCIYIQ.js","/_next/static/day-shift/FieldLab-SRD5NNKK.js","/_next/static/day-shift/SwitchLab-46YWCWMU.js","/_next/static/day-shift/TroubleCall-MKPRLCCQ.js","/_next/static/day-shift/Bender-RGZKPRL6.js","/_next/static/day-shift/SaveDesk-R53U74S6.js","/_next/static/day-shift/Bonus-BSV6VRTO.js","/_next/static/day-shift/Finale-MJFZ6H5Z.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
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
