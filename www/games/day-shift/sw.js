// Keeps a copy of Day Shift on the device. Files with a hash in the name never change, so
// the copy is used first. The page itself is asked for fresh, but a slow line does not get
// to hold up the game: after a moment the copy goes up instead.
const NAME='day-shift-37b40c21',FILES=["/games/day-shift/app/boot-Q5BUYCOF.js","/games/day-shift/app/game-187fe8a3.css","/games/day-shift/app/chunk-WHDKWJ5V.js","/games/day-shift/app/scene-FGP7YEZB.js","/games/day-shift/app/shell-GHWZGBER.js","/games/day-shift/app/chunk-CAEN7JSL.js","/games/day-shift/app/chunk-BFXVDGHL.js","/games/day-shift/app/chunk-27W2XGU6.js","/games/day-shift/app/chunk-MKJ7VOPR.js","/games/day-shift/app/chunk-RDZDZYKT.js","/games/day-shift/app/chunk-3A6UY6PD.js","/games/day-shift/app/chunk-YMBHVKZ7.js","/games/day-shift/app/chunk-LPTCS65O.js","/games/day-shift/app/boot-Q5BUYCOF.js","/games/day-shift/app/chunk-3NHSHLRW.js","/games/day-shift/app/chunk-W7XBBE3N.js","/games/day-shift/app/chunk-64HDKXOD.js","/games/day-shift/app/chunk-7WYUF7QG.js","/games/day-shift/app/chunk-W3P6NF7H.js","/games/day-shift/app/chunk-KTZCNI4N.js","/games/day-shift/app/chunk-NJH7QINB.js","/games/day-shift/app/chunk-GUTQDSYW.js","/games/day-shift/app/chunk-PT6UWBUR.js","/games/day-shift/crew-1.bin?v=d82e2ba7","/games/day-shift/app/indoors-TJAXEH5V.js","/games/day-shift/app/OpsView-B4QU73XS.js","/games/day-shift/crew-2.bin?v=1d7b056e","/games/day-shift/app/SideJobs-O742B7NR.js","/games/day-shift/app/Lunch-5Y6322LX.js","/games/day-shift/app/ChargeOps-GBPNBLV3.js","/games/day-shift/app/GridLab-7Q3CKY4Q.js","/games/day-shift/app/flat-P5KVNTJ6.js","/games/day-shift/app/FieldLab-LRTXDUNT.js","/games/day-shift/app/SwitchLab-D7OLPU6E.js","/games/day-shift/app/TroubleCall-X4DUAELP.js","/games/day-shift/app/Bender-JCLAK2XH.js","/games/day-shift/app/SaveDesk-U6I5R4TO.js","/games/day-shift/app/Bonus-OX7XPOND.js","/games/day-shift/app/Finale-SPZA7Q3F.js","/fonts/manrope-latin.woff2","/fonts/barlow-condensed-bold-latin.woff2"],HOME='/games/day-shift/';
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
