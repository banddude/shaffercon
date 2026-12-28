// Only photographs from the existing project archive. Never synthesize detail,
// extend frames or copy EXIF into the published derivatives.
const path=require('node:path');
const fs=require('node:fs');
const sharp=require('sharp');
const dir=path.join(__dirname,'../public/images');
const field=path.join(dir,'field');
const files={
  pour:'underground-for-utilities-1.jpeg',
  trench:'underground-utilitys-for-tesla-super-chargers-1.jpeg',
  conduit:'underground-conduits-for-ev-charging-1.jpeg',
  canopy:'tesla-super-chargres-2-1.jpg',
  stalls:'tesla-super-chargers-1-2.jpg',
  garage:'evgo-chargers-2-1.jpeg',
  rough:'evgo-super-chargers-1-1.jpeg',
  equipment:'tesla-super-chargers-3-1.jpeg',
  wall:'ev-charger-wall-mount-installation.jpg',
  panel:'electrical-panel-meter-installation.jpg',
  service:'electrical-panel-roof-installation.jpg',
  raceway:'electrical-panel-conduit-installation.jpg',
  cabinets:'tesla-renewable-energy.jpg',
  // Crew photos from finished jobs, cropped to keep addresses and serial labels out.
  outlet:'echo-park-burnt-ev-outlet-2026-08.jpg',
  metermain:'hollywood-200a-meter-main-2026-10.jpg',
  breakers:'hollywood-breaker-panel-2026-10.jpg',
  recorder:'load-study-recorder-switchboard-2026-03.jpg',
  livetest:'load-study-live-test-sign-2026-03.jpg',
};
// Require an explicit review of every new or replaced project photograph.
const reviewed = require('./reviewed-photos.json');
for (const file of Object.values(files)) {
  if (!Object.hasOwn(reviewed,'public/images/'+file)) throw Error('Review source photo before use: '+file);
}
for (const [file,expected] of Object.entries(reviewed)) {
  const actual = require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(__dirname,'..',file))).digest('hex');
  if (actual!==expected) throw Error('Recheck changed photo against the original project archive: '+file);
}
const photo=key=>sharp(path.join(dir,files[key])).rotate();
async function make(){
 fs.mkdirSync(field,{recursive:true});
 for(const key of Object.keys(files)){
   for(const w of [480,960]){
     await photo(key).resize({width:w,withoutEnlargement:true}).webp({quality:86}).toFile(path.join(field,key+'-'+w+'.webp'));
   }
 }
 for(const width of [760,1278]){
   await photo('pour').resize({width,withoutEnlargement:true}).webp({quality:89}).toFile(path.join(field,'crew-'+width+'.webp'));
 }
 for(const [out,key] of Object.entries({'crew':'pour','commercial':'cabinets','ev':'canopy','home':'wall'})){
   await photo(key).resize(1200,630,{fit:'cover',position:'center'}).jpeg({quality:88,mozjpeg:true}).toFile(path.join(field,out+'.jpg'));
 }
}
// Keep old external photo links usable without shipping retired photo artwork.
// This touches only the static build. Original sources stay in version control.
async function legacy(){
 const root=path.join(__dirname,'../out/images');
 const target=path.join(root,'services');
 const oldBrand=path.join(root,'../brand-assets');
 // The retired van artwork also had two old brand URLs.
 for (const format of ['jpg','webp']) {
   await photo('pour').resize(1280,800).toFormat(format).toFile(path.join(oldBrand,'img_2649.'+format));
 }
 await photo('wall').resize(1041,760).jpeg({quality:87}).toFile(path.join(oldBrand,'tesla-powerwall-residential-installation.jpg'));
 for(const [alias,key] of Object.entries({'los-angeles-electrical-contractor':'pour','commercial-power':'cabinets','shaffer-van':'canopy','home-power':'wall','ev-canopy':'stalls','metering':'equipment','stations':'canopy'})){
   for(const name of fs.readdirSync(target).filter(n=>n.startsWith(alias+'-')&&n.endsWith('.webp'))){
     const w=Number(name.match(/(\d+)\.webp$/)[1]);
     await photo(key).resize({width:w,withoutEnlargement:true}).webp({quality:85}).toFile(path.join(target,name));
   }
 }
 for(const [alias,key] of Object.entries({'shaffer-construction':'crew','commercial-electrical':'commercial','ev-charging':'ev','home-ev-charging':'home'})){
   fs.copyFileSync(path.join(field,key+'.jpg'),path.join(target,alias+'.jpg'));
 }
 fs.copyFileSync(path.join(field,'crew.jpg'),path.join(root,'../og-image.jpg'));
 // Prior article images included invented devices, people and vehicles.
 for(const name of fs.readdirSync(root).filter(n=>/^ev-.*2025\.jpg$|^ev-charging-infrastructure.*\.jpg$|^ev-megawatt-.*\.jpg$|^ev-wireless.*\.jpg$/.test(n))){
   fs.copyFileSync(path.join(field,'ev.jpg'),path.join(root,name));
 }
}
(process.argv.includes('--legacy') ? legacy() : make()).catch(e=>{console.error(e);process.exit(1)});
