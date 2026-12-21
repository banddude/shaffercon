// A local equirectangular projection. North is -Z, east is +X and both axes
// use 32 game units per km. Keep the same origin for every layer.
export const HALF_W=180, HALF_H=150;
export type Pair=[number,number];
const latScale=111.195*32,lngScale=latScale*Math.cos(34.085*Math.PI/180);
export const fromLatLng=(lat:number,lng:number):Pair=>[(lng+118.28)*lngScale,(34.085-lat)*latScale];
const point=(lat:number,lng:number)=>{
 const [x,z]=fromLatLng(lat,lng);
 return {x,z};
};
export type Place={id:string;name:string;district:string;x:number;z:number};
const place=(id:string,name:string,district:string,lat:number,lng:number):Place=>({id,name,district,...point(lat,lng)});
// The fictional garage, cinema, café and taco stand occupy blocks by
// Micheltorena, Vine, the reservoir's southwest shore and East Hollywood.
// Swan boats are on the east bank. The skate stop is in the Marsh Park area.
export const places=[
 place('shop','Shaffer garage','Silver Lake',34.0924,-118.2747),
 place('griffith','Griffith Observatory','Griffith Park',34.11821,-118.30037),
 place('hollywood','Sunset Cinema','Hollywood',34.0953,-118.3318),
 place('lake','Reservoir Coffee','Silver Lake',34.0925,-118.269),
 place('tacos','Taco stand','East Hollywood',34.0939,-118.296),
 place('echo','Swan boats','Echo Park Lake',34.07332,-118.26004),
 place('river','River skate spot','Frogtown',34.102,-118.2475),
 place('stadium','Ballpark','Elysian Park',34.07378,-118.24004),
 place('downtown','City Hall','Civic Center',34.05378,-118.2429),
 place('market','Grand Central Market','Downtown LA',34.05086,-118.249),
 place('station','Union Station','El Pueblo',34.05515,-118.23525)
];
export const byId:Record<string,Place>=Object.fromEntries(places.map(p=>[p.id,p]));
const line=(points:Pair[])=>points.map(([lat,lng])=>fromLatLng(lat,lng));
export const river=line([
 [34.1272,-118.2692],[34.122,-118.2695],[34.116,-118.2679],[34.113,-118.266],
 [34.111,-118.2608],[34.10845,-118.25365],[34.107,-118.2473],[34.1035,-118.2406],
 [34.098,-118.2369],[34.0946,-118.2362],[34.089,-118.231],[34.086,-118.2256],
 [34.081,-118.2228],[34.076,-118.2226],[34.072,-118.224],[34.062,-118.2255],
 [34.055,-118.2263],[34.0479,-118.2299],[34.0428,-118.2316]
]);
const oval=(lat:number,lng:number,rx:number,rz:number)=>({...point(lat,lng),rx,rz});
export const parks=[
 oval(34.123,-118.302,78,37), // Griffith Park
 oval(34.0975,-118.2645,14,26), // Silver Lake recreation area
 oval(34.0727,-118.2627,10,13), // Echo Park
 oval(34.082,-118.238,29,39), // Elysian Park
 oval(34.074,-118.2401,24,19), // Chavez Ravine
 oval(34.102,-118.2475,12,9), // Marsh Park
 oval(34.099,-118.2947,10,7), // Barnsdall Art Park
 oval(34.0585,-118.2792,10,8), // MacArthur Park
 oval(34.0684,-118.2785,9,9) // Lafayette Park
];
export const lakes=[oval(34.09747,-118.26433,6.5,17.8),oval(34.0727,-118.2633,3.4,6.75)];
// Simplified arterial centerlines, using LA Metro stop locations as control
// points. Road widths and tight corners around landmarks allow for the van.
const road=(name:string,points:Pair[],width=7.6)=>({name,points:line(points),width});
export const roads=[
 road('Hollywood Blvd',[[34.1015,-118.341],[34.1015,-118.3266],[34.1015,-118.3092],[34.1013,-118.2917],[34.1011,-118.2875],[34.098,-118.2875]],7),
 road('Sunset Blvd',[[34.0982,-118.341],[34.0982,-118.3266],[34.0982,-118.3092],[34.0982,-118.2917],[34.098,-118.2875],
  [34.0959,-118.2844],[34.0921,-118.2798],[34.0876,-118.276],[34.08315,-118.2733],[34.0805,-118.2703],
  [34.0775,-118.2639],[34.0769,-118.2602],[34.0768,-118.2576],[34.0727,-118.2513],[34.067,-118.2485],[34.0627,-118.2465]],8.5),
 road('Los Feliz Blvd',[[34.111,-118.3092],[34.111,-118.296],[34.111,-118.2917],[34.1117,-118.2876],[34.1128,-118.2838],
  [34.114,-118.2792],[34.1166,-118.2716],[34.1184,-118.2654],[34.122,-118.2618],[34.1271,-118.2596]],8),
 road('Observatory Rd',[[34.111,-118.296],[34.1143,-118.2968],[34.116,-118.2959],[34.1185,-118.2954],[34.1212,-118.2984],
  [34.1213,-118.3019],[34.1199,-118.3045],[34.1166,-118.3054],[34.1139,-118.3104],[34.111,-118.3092]],6.3),
 road('Vermont Ave',[[34.111,-118.2917],[34.1013,-118.2917],[34.0982,-118.2917],[34.0908,-118.2917],[34.0764,-118.2917],[34.0618,-118.2917],[34.0429,-118.2917]],8),
 road('Western Ave',[[34.111,-118.3092],[34.1015,-118.3092],[34.0982,-118.3092],[34.0908,-118.3092],[34.0764,-118.3092],[34.0618,-118.3092],[34.0429,-118.3092]]),
 road('Vine St',[[34.105,-118.3266],[34.1015,-118.3266],[34.0982,-118.3266],[34.0908,-118.3266],[34.083,-118.3266]],6.8),
 road('Santa Monica Blvd',[[34.0908,-118.341],[34.0908,-118.3266],[34.0908,-118.3092],[34.0908,-118.2917],[34.0908,-118.2847],[34.0921,-118.2798]],7),
 road('Hyperion Ave',[[34.0921,-118.2798],[34.096,-118.2779],[34.1013,-118.2739],[34.1057,-118.2734],[34.1099,-118.2705],[34.113,-118.266],[34.117,-118.262]],7),
 road('Silver Lake Blvd',[[34.076,-118.2805],[34.0801,-118.2752],[34.08315,-118.2733],[34.0858,-118.2699],[34.0882,-118.265],
  [34.09,-118.2616],[34.0945,-118.2602],[34.1006,-118.2592]],6.5),
 road('Glendale Blvd',[[34.1271,-118.2534],[34.12253,-118.25384],[34.12,-118.2594],[34.113,-118.266],[34.1112,-118.2649],[34.108,-118.2639],[34.104,-118.2592],[34.1006,-118.2592],
  [34.0945,-118.257],[34.0895,-118.2581],[34.084,-118.2599],[34.08,-118.2603],[34.0769,-118.2602],[34.0763,-118.266],
  [34.0707,-118.2661],[34.068,-118.2606],[34.0634,-118.2601]],6.5),
 road('Fletcher Dr',[[34.104,-118.2592],[34.1059,-118.2567],[34.10845,-118.25365],[34.1151,-118.2459],[34.121,-118.2388]],7),
 road('Riverside Dr',[[34.1271,-118.2733],[34.1166,-118.2716],[34.1112,-118.2649],[34.1059,-118.2567],[34.101,-118.253],
  [34.097,-118.248],[34.094,-118.2448],[34.089,-118.2384],[34.084,-118.2309],[34.08,-118.2278],[34.074,-118.228]],7),
 road('Stadium Way',[[34.094,-118.2448],[34.09,-118.2463],[34.086,-118.2439],[34.084,-118.248],[34.079,-118.2487],[34.0746,-118.2464],
  [34.0702,-118.245],[34.0686,-118.24],[34.068,-118.234]],6.8),
 road('Alvarado St',[[34.084,-118.2599],[34.0775,-118.2639],[34.0702,-118.268],[34.0665,-118.2704],[34.063,-118.2727],[34.0575,-118.2762],[34.0429,-118.2849]],7),
 road('Beverly Blvd',[[34.0764,-118.341],[34.0764,-118.3092],[34.0764,-118.2917],[34.0755,-118.287],[34.07,-118.2775],
  [34.0665,-118.2704],[34.0634,-118.263],[34.0634,-118.2601],[34.06,-118.254]],7.5),
 road('Wilshire Blvd',[[34.0618,-118.341],[34.0618,-118.3092],[34.0618,-118.2917],[34.0617,-118.2825],[34.0575,-118.2762],[34.0554,-118.27],[34.0502,-118.2589],[34.048,-118.255]],8.5),
 road('Broadway',[[34.072,-118.219],[34.072,-118.224],[34.068,-118.234],[34.064,-118.2375],[34.0588,-118.2405],[34.0557,-118.246],
  [34.0517,-118.24595],[34.04865,-118.24595],[34.0475,-118.2494],[34.0452,-118.2532],[34.0429,-118.255]],5.6),
 road('Main St',[[34.0516,-118.2391],[34.049,-118.244],[34.0429,-118.25]],6.5),
 road('Cesar Chavez Ave',[[34.0627,-118.2465],[34.0588,-118.2405],[34.0587,-118.2389],[34.05865,-118.235],[34.0578,-118.2322],[34.054,-118.219]],8),
 road('First St',[[34.06,-118.254],[34.0557,-118.2488],[34.0543,-118.246],[34.0517,-118.24595],[34.0512,-118.2429],[34.0489,-118.2382],[34.0479,-118.2299],[34.0479,-118.219]],5.6),
 road('Alameda St',[[34.064,-118.235],[34.0587,-118.2389],[34.0549,-118.2392],[34.0516,-118.2391],[34.0489,-118.2382],[34.0429,-118.2377]],6.5),
 road('Figueroa St',[[34.074,-118.228],[34.068,-118.247],[34.0627,-118.2465],[34.057,-118.252],[34.0502,-118.2589],[34.0429,-118.266]],7.5),
 road('Temple St',[[34.076,-118.2805],[34.0702,-118.268],[34.068,-118.2606],[34.065,-118.255],[34.0575,-118.246],[34.0567,-118.242]],6.7),
 road('Virgil Ave',[[34.098,-118.2875],[34.0908,-118.2873],[34.0755,-118.287],[34.0618,-118.287]],6.6),
 road('Melrose Ave',[[34.083,-118.341],[34.083,-118.3266],[34.083,-118.3092],[34.083,-118.2917],[34.083,-118.2872],[34.076,-118.2805]],7),
 road('Normandie Ave',[[34.1015,-118.3003],[34.0982,-118.3003],[34.0908,-118.3003],[34.0764,-118.3003],[34.0618,-118.3003],[34.0429,-118.3003]],6.6),
 road('Rossmore Ave',[[34.083,-118.3266],[34.0764,-118.3278],[34.069,-118.3277],[34.0618,-118.3278]],6.7),
 road('Third St',[[34.069,-118.341],[34.069,-118.3277],[34.069,-118.3092],[34.069,-118.2917],[34.069,-118.284],[34.063,-118.2727],[34.059,-118.263],[34.0544,-118.2549]],7),
 road('N Main St',[[34.066,-118.219],[34.062,-118.23],[34.0587,-118.2389]],6.5),
 road('San Fernando Rd',[[34.1271,-118.2596],[34.12253,-118.25384],[34.1151,-118.2459],[34.10442,-118.23843],
  [34.0985,-118.23418],[34.093,-118.2285],[34.0889,-118.219]],7.4),
 road('Eagle Rock Blvd',[[34.10442,-118.23843],[34.113,-118.2344],[34.11832,-118.23216],[34.11989,-118.22897],[34.12431,-118.22081]],7),
 road('Franklin Ave',[[34.105,-118.341],[34.105,-118.3266],[34.105,-118.3092],[34.1054,-118.2917],[34.1054,-118.2875]],6.5),
 road('Rowena Ave',[[34.1099,-118.2705],[34.1077,-118.268],[34.108,-118.2639]],6.5)
];
export function segment(x:number,z:number,a:Pair,b:Pair){
 const dx=b[0]-a[0],dz=b[1]-a[1];
 const t=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
}
export function distanceTo(x:number,z:number,line:Pair[]){
 let minimum=Infinity;
 for(let i=1;i<line.length;i++)minimum=Math.min(minimum,segment(x,z,line[i-1],line[i]));
 return minimum;
}
export const streetAt=(x:number,z:number)=>roads.find(r=>distanceTo(x,z,r.points)<=r.width/2);
export type Lot={x:number;z:number;w:number;d:number;h:number;style:number};
export const lots:Lot[]=[];
let state=571;
function roll(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;}

// Segment bounds keep lot generation cheap even on long, winding streets.
// A circle around each footprint reserves room for the sidewalk on diagonals.
const blocks=roads.flatMap(({points,width})=>points.slice(1).map((b,i)=>{
 const a=points[i],r=width/2;
 return {a,b,r,x0:Math.min(a[0],b[0])-r,x1:Math.max(a[0],b[0])+r,
  z0:Math.min(a[1],b[1])-r,z1:Math.max(a[1],b[1])+r};
}));
const riverWest=Math.min(...river.map(([x])=>x));
function addLot(x:number,z:number,w:number,d:number){
 const margin=Math.hypot(w,d)/2+.8;
 if(parks.some(p=>((x-p.x)/(p.rx+2))**2+((z-p.z)/(p.rz+2))**2<1))return;
 // Keep the garage apron, doors and ticket hunt outside the generated lots.
 if(places.some(p=>{
  const setback=p.id==='stadium'?15:p.id==='shop'?12:9;
  return Math.abs(x-p.x)<setback+w/2&&Math.abs(z-p.z-2)<setback+1+d/2;
 }))return;
 if(blocks.some(b=>x>b.x0-margin&&x<b.x1+margin&&z>b.z0-margin&&z<b.z1+margin&&segment(x,z,b.a,b.b)<b.r+margin))return;
 if(x>riverWest-margin-5&&distanceTo(x,z,river)<margin+5)return;
 if(lots.some(b=>Math.abs(x-b.x)<(b.w+w)/2+1.8&&Math.abs(z-b.z)<(b.d+d)/2+1.8))return;
 const tower=x>36&&x<125&&z>92;
 const h=tower?7+roll()*20:2.8+roll()*(z>18?5:3.1);
 lots.push({x,z,w,d,h,style:Math.floor(roll()*6)});
}
for(let z=10-HALF_H;z<HALF_H-7;z+=12)for(let x=9-HALF_W;x<HALF_W-7;x+=12){
 if(roll()>.12)addLot(x,z,6+roll()*3,5+roll()*3);
}
for(let i=0;i<5600&&lots.length<270;i++){
 addLot((roll()*2-1)*(HALF_W-9),(roll()*2-1)*(HALF_H-9),4.7+roll()*1.8,4.1+roll()*1.8);
}
