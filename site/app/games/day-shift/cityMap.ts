// A compressed, north-up game map of central Los Angeles. Distances, lots,
// addresses and junctions are fictional, not a street navigation dataset.
export type Pair=[number,number];
export type Place={id:string;name:string;district:string;x:number;z:number};
const place=(id:string,name:string,district:string,x:number,z:number):Place=>({id,name,district,x,z});
export const places=[
  place('shop','Shaffer garage','Silver Lake',0,9),
  place('griffith','Griffith Observatory','Griffith Park',-41,-76),
  place('hollywood','Sunset Cinema','Hollywood',-92,-14),
  place('lake','Reservoir Coffee','Silver Lake',14,-25),
  place('tacos','Taco stand','East Hollywood',-41,-14),
  place('echo','Swan boats','Echo Park Lake',33,26),
  place('river','River skate spot','Frogtown',63,-46),
  place('stadium','Ballpark','Elysian Park',66,8),
  place('downtown','City Hall','Civic Center',77,61),
  place('market','Grand Central Market','Downtown LA',53,78),
  place('station','Union Station','Chinatown',102,48)
];
export const byId:Record<string,Place>=Object.fromEntries(places.map(p=>[p.id,p]));
export const river:Pair[]=[[33,-105],[40,-87],[52,-72],[76,-57],[86,-36],[86,-13],[99,0],[112,14],[115,39],[120,66],[111,104]];
export const parks=[
 {x:-40,z:-79,rx:51,rz:22},{x:30,z:-31,rx:18,rz:24},{x:23,z:32,rx:17,rz:21},
 {x:66,z:3,rx:23,rz:18},{x:65,z:-41,rx:16,rz:15},{x:-77,z:48,rx:15,rz:11},
];
export const lakes=[{x:30,z:-33,rx:9.5,rz:16},{x:19,z:34,rx:7,rz:13}];
const road=(name:string,points:Pair[],width=7.6)=>({name,points,width});
export const roads=[
 road('Hollywood Blvd',[[-120,-4],[-65,-4],[-25,-4]],9),
 road('Sunset Blvd',[[-120,18],[-51,18],[-27,18],[-12,18],[9,18],[33,36],[48,43],[67,47],[77,49]],9),
 road('Los Feliz Blvd',[[-90,-42],[-62,-42],[-26,-42],[0,-52],[15,-61],[38,-65],[48,-70],[60,-66]],8),
 road('Observatory Rd',[[-64,-42],[-69,-53],[-58,-65],[-41,-65],[-28,-60],[-26,-42]],6),
 road('Vermont Ave',[[-26,-42],[-26,78]],8),
 road('Western Ave',[[-64,-42],[-64,80]]),
 road('Vine St',[[-80,-26],[-80,36]],6.6),
 road('Santa Monica Blvd',[[-120,36],[-26,36],[-12,18],[0,-4]],7),
 road('Hyperion Ave',[[0,-4],[0,-28],[14,-54],[15,-61]]),
 road('Silver Lake Blvd',[[-12,18],[0,-4],[14,-15],[27,-12],[41,-20],[42,-46],[38,-65]]),
 road('Glendale Blvd',[[41,-20],[41,3],[41,26],[33,36],[33,52],[36,73]],7),
 road('Fletcher Dr',[[42,-46],[48,-52],[63,-36],[96,-36]]),
 road('Riverside Dr',[[63,-36],[73,-21],[73,-12],[56,0],[54,18],[54,44]]),
 road('Stadium Way',[[41,3],[54,18],[66,18],[78,24],[89,24],[106,14]]),
 road('Alvarado St',[[9,18],[5,39],[5,76]],7.2),
 road('Beverly Blvd',[[-120,58],[-26,58],[5,58],[33,58],[48,58],[63,62]]),
 road('Wilshire Blvd',[[-120,78],[-19,78],[5,76],[36,73],[53,87],[67,99]],8.5),
 road('Broadway',[[78,24],[77,49],[65,60],[53,70],[43,78],[28,99]]),
 road('Main St',[[89,24],[88,43],[90,57],[77,70],[53,87],[46,100]]),
 road('Cesar Chavez Ave',[[48,43],[63,54],[90,57],[104,57],[120,53]]),
 road('First St',[[53,70],[77,70],[98,70],[120,76]]),
 road('Alameda St',[[90,57],[98,70],[102,82],[102,100]],7.2),
];
export function segment(x:number,z:number,a:Pair,b:Pair){
 const dx=b[0]-a[0],dz=b[1]-a[1];
 const t=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
}
export const distanceTo=(x:number,z:number,line:Pair[])=>line.slice(1).reduce((d,b,i)=>Math.min(d,segment(x,z,line[i],b)),Infinity);
export const streetAt=(x:number,z:number)=>roads.find(r=>distanceTo(x,z,r.points)<=r.width/2);
export type Lot={x:number;z:number;w:number;d:number;h:number;style:number};
export const lots:Lot[]=[];
let state=571;
function roll(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;}
for(let z=-89;z<=92;z+=11.8)for(let x=-112;x<=114;x+=12.1){
 if(parks.some(p=>Math.hypot((x-p.x)/p.rx,(z-p.z)/p.rz)<1.02)||distanceTo(x,z,river)<11)continue;
 if(places.some(p=>Math.abs(x-p.x)<15&&Math.abs(z-p.z-2)<15)||Math.hypot(x,z-17)<22)continue;
 const clearance=Math.min(...roads.map(r=>distanceTo(x,z,r.points)-r.width/2));
 if(clearance<5.25||roll()<.1)continue;
 const max=Math.min(10,clearance*1.32);
 const tower=x>22&&z>54;
 lots.push({x,z,w:max*(.77+.22*roll()),d:max*(.75+.23*roll()),h:tower?6+roll()*19:2.8+roll()*(z>33?5:3.1),style:Math.floor(roll()*6)});
}
// Irregular corner storefronts, with room around the main landmarks.
for(let i=0;i<1250 && lots.length<150;i++){
 const x=roll()*228-114,z=roll()*178-84,w=5.4+roll()*1.7,d=4.4+roll()*1.8;
 if(parks.some(p=>Math.hypot((x-p.x)/p.rx,(z-p.z)/p.rz)<1.02)||distanceTo(x,z,river)<9)continue;
 if(places.some(p=>Math.abs(x-p.x)<12&&Math.abs(z-p.z-2)<12)||Math.hypot(x,z-17)<17)continue;
 if(lots.some(b=>Math.abs(x-b.x)<(b.w+w)/2+1.65&&Math.abs(z-b.z)<(b.d+d)/2+1.65))continue;
 const clearance=Math.min(...roads.map(r=>distanceTo(x,z,r.points)-r.width/2));
 if(clearance<Math.hypot(w,d)/2+.65||clearance>16)continue;
 lots.push({x,z,w,d,h:x>20&&z>55?6+roll()*14:3+roll()*2.5,style:Math.floor(roll()*6)});
}
