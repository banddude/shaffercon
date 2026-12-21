export type Rail={
 id:string;name:string;
 a:{x:number;z:number};b:{x:number;z:number};
 height:number;kind:'bar'|'ledge';
};

// World coordinates, measured at the two ends of the grind surface.
// The southbound line follows the river around the back of the shops.
export const rails:Rail[]=[
 {id:'frogtown',name:'Frogtown Flat',a:{x:97,z:-55.22},b:{x:108.75,z:-55.22},height:.60,kind:'bar'},
 {id:'marsh',name:'Marsh Park Bank',a:{x:117.75,z:-48},b:{x:121.75,z:-32},height:.54,kind:'ledge'},
 {id:'echo',name:'Echo Park Curb',a:{x:62,z:52},b:{x:72,z:52},height:.52,kind:'ledge'},
 {id:'elysian',name:'Ravine Rail',a:{x:111,z:30},b:{x:125,z:30},height:.65,kind:'bar'},
 {id:'griffith',name:'Griffith Vista',a:{x:-73,z:-102},b:{x:-63,z:-102},height:.57,kind:'ledge'},
 {id:'broadway',name:'Market Alley',a:{x:83,z:118},b:{x:83,z:126},height:.56,kind:'bar'},
];
export const dropIn={x:rails[0].a.x-9,z:rails[0].a.z,angle:Math.PI/2};
