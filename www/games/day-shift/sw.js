// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-5f0aa0ec',FILES=["/games/day-shift/app/boot-HCQNGN7U.js","/games/day-shift/app/game-ff9178b9.css","/games/day-shift/app/chunk-WCDAR2AZ.js","/games/day-shift/app/scene-N5STLN3Z.js","/games/day-shift/app/shell-PERFNIBV.js","/games/day-shift/app/chunk-CAEN7JSL.js","/games/day-shift/app/chunk-3RA4WXYX.js","/games/day-shift/app/chunk-MUKR5IRS.js","/games/day-shift/app/chunk-YWFFILBQ.js","/games/day-shift/app/chunk-CAWX6YC4.js","/games/day-shift/app/chunk-XAMOPUFA.js","/games/day-shift/app/chunk-RJBTOYUJ.js","/games/day-shift/app/chunk-3SBKP5OL.js","/games/day-shift/app/boot-HCQNGN7U.js","/games/day-shift/app/chunk-PAW4GKWI.js","/games/day-shift/app/chunk-W7XBBE3N.js","/games/day-shift/app/chunk-64HDKXOD.js","/games/day-shift/app/chunk-7WYUF7QG.js","/games/day-shift/app/chunk-W3P6NF7H.js","/games/day-shift/app/chunk-7NP4U3CJ.js","/games/day-shift/app/chunk-NJH7QINB.js","/games/day-shift/app/chunk-4QUFHXK7.js","/games/day-shift/app/chunk-PT6UWBUR.js","/games/day-shift/crew-1.bin?v=d82e2ba7","/games/day-shift/app/indoors-NCV33FCJ.js","/games/day-shift/app/OpsView-INJRUB4X.js","/games/day-shift/crew-2.bin?v=1d7b056e","/games/day-shift/app/SideJobs-ZIX2PNLP.js","/games/day-shift/app/Lunch-SLUWSX6K.js","/games/day-shift/app/ChargeOps-XOGIORPJ.js","/games/day-shift/app/GridLab-UH44BNZA.js","/games/day-shift/app/flat-E7I2CAQJ.js","/games/day-shift/app/FieldLab-SRD5NNKK.js","/games/day-shift/app/SwitchLab-46YWCWMU.js","/games/day-shift/app/TroubleCall-MKPRLCCQ.js","/games/day-shift/app/Bender-RGZKPRL6.js","/games/day-shift/app/SaveDesk-KXO72ROF.js","/games/day-shift/app/Bonus-HGK5LA4Y.js","/games/day-shift/app/Finale-MJFZ6H5Z.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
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
