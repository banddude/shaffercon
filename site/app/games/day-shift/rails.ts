import {byId} from './cityMap';
import {layout,type StreetSolid} from './streetLayout';

export type Rail={
 id:string;name:string;
 a:{x:number;z:number};b:{x:number;z:number};
 height:number;width?:number;kind:'bar'|'ledge'|'curb'|'bridge'|'bench'|'planter';
};

// World coordinates, measured at the two ends of the grind surface.
// The southbound line follows the river around the back of the shops.
export const rails:Rail[]=[
 {id:'frogtown',name:'Frogtown Flat',a:{x:97,z:-55.22},b:{x:108.75,z:-55.22},height:.60,kind:'bar',width:.16},
 {id:'marsh',name:'Marsh Park Bank',a:{x:117.75,z:-48},b:{x:121.75,z:-32},height:.54,kind:'ledge',width:.76},
 {id:'echo',name:'Echo Park Curb',a:{x:62,z:52},b:{x:72,z:52},height:.52,kind:'ledge',width:.76},
 {id:'elysian',name:'Ravine Rail',a:{x:111,z:30},b:{x:125,z:30},height:.65,kind:'bar',width:.16},
 {id:'griffith',name:'Griffith Vista',a:{x:-73,z:-102},b:{x:-63,z:-102},height:.57,kind:'ledge',width:.76},
 {id:'broadway',name:'Market Alley',a:{x:83,z:118},b:{x:83,z:126},height:.56,kind:'bar',width:.16},
];
export const dropIn={x:rails[0].a.x-9,z:rails[0].a.z,angle:Math.PI/2};

const city=layout(rails);
const {x,z}=byId.river;
export const riverBar:Rail={id:'river-apron',kind:'bar',name:'River flat bar',
 a:{x:x-2.87,z:z+3.257},b:{x:x+2.87,z:z+3.257},height:.87,width:.13};
city.lines.push(riverBar);
export const skateLines=():readonly Rail[]=>city.lines;
export const skateSolids=():readonly StreetSolid[]=>city.solids;
export const flowerBeds=city.flowers;
export const crosswalks=city.crosswalks;
