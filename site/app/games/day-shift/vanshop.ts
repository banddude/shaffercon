// Everything you can do to a work van that has nothing to do with work.
export type Slot='paint'|'roof'|'horn';
export type Trim={id:string;slot:Slot;name:string;line:string;cost:number;/** Body paint. */color?:number;/** The logo goes white on this one. */dark?:boolean;/** Earned, not bought. */prize?:'list'|'lifts';/** What it says once it is yours. */won?:string};
export const trims:Trim[]=[
 {id:'white',slot:'paint',name:'Shaffer white',line:'The one on the business card',cost:0,color:0xd3d6d9},
 {id:'blue',slot:'paint',name:'Shaffer blue',line:'It matches the logo. Obviously.',cost:250,color:0x1f69a6,dark:true},
 {id:'salsa',slot:'paint',name:'Hot salsa',line:'Looks faster. Isn’t.',cost:300,color:0xa32a1b,dark:true},
 {id:'avocado',slot:'paint',name:'Avocado',line:'Costs extra. It always does.',cost:300,color:0x66803a,dark:true},
 {id:'sunset',slot:'paint',name:'Six o’clock sun',line:'Every photographer in town wants it',cost:350,color:0xd9702a},
 {id:'flamingo',slot:'paint',name:'Flamingo',line:'Harold would have loved this',cost:350,color:0xe0719c},
 {id:'midnight',slot:'paint',name:'Midnight',line:'Try finding it in a parking garage',cost:500,color:0x1d2026,dark:true},
 {id:'purple',slot:'paint',name:'Sunday purple',line:'For cruising. Very slowly.',cost:750,color:0x55308f,dark:true},
 {id:'gold',slot:'paint',name:'Solid gold',line:'Finish the LA list and it’s yours',cost:0,color:0xc4922c,prize:'list',won:'It’s real. Don’t tell Jo what it cost.'},
 {id:'ladder',slot:'roof',name:'Ladder and pipe',line:'For work. How boring.',cost:0},
 {id:'surf',slot:'roof',name:'Surfboard',line:'Never been in the water',cost:180},
 {id:'bulb',slot:'roof',name:'Giant light bulb',line:'It works. Of course it works.',cost:400},
 {id:'disco',slot:'roof',name:'Disco ball',line:'Permit pending',cost:650},
 {id:'taxi',slot:'roof',name:'NOT A TAXI sign',line:'Give 10 people a lift and it’s yours',cost:0,prize:'lifts',won:'Nobody reads this one either'},
 {id:'two',slot:'horn',name:'Two polite notes',line:'Beep beep',cost:0},
 {id:'haircut',slot:'horn',name:'Shave and a haircut',line:'You’ll know when it’s done',cost:120},
 {id:'goose',slot:'horn',name:'Angry goose',line:'Recorded at Echo Park Lake',cost:150},
 {id:'train',slot:'horn',name:'Freight train',line:'Birds hate this one',cost:260},
];
/** Lifts it takes to earn the sign. */
export const signAt=10;
export type VanRig=Record<Slot,string>&{own:string[]};
export const stock:VanRig={paint:'white',roof:'ladder',horn:'two',own:[]};
export const trimOf=(id:string)=>trims.find(t=>t.id===id);
/** Whatever was saved, minus anything that makes no sense. */
export function readRig(v:unknown):VanRig{
 const s=(v&&typeof v==='object'?v:{}) as Partial<VanRig>,own=Array.isArray(s.own)?trims.filter(t=>t.cost>0&&s.own!.includes(t.id)).map(t=>t.id):[];
 const pick=(slot:Slot)=>{const t=trimOf(String(s[slot]));return t&&t.slot===slot&&(!t.cost||own.includes(t.id))?t.id:stock[slot];};
 return {paint:pick('paint'),roof:pick('roof'),horn:pick('horn'),own};
}
