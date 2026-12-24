import type {Look} from './body';
import type {Colors} from './kit';

const both=(...n:string[])=>n.flatMap(x=>[x+'L',x+'R']);
export const faceParts=['head',...both('eye','iris','pupil','glint','lid','brow'),'mouth','teeth','tongue','smile'];
export const skins=[0xf2c7a1,0xe0a878,0xc98557,0xa86a41,0x7d4a2d,0x563122];
export const hairs=[0x1c1614,0x3a2519,0x6b4125,0xa5662f,0xd9a94e,0x8d8b88,0xb8432c,0x2b7fbd];
export const styles=['crop','quiff','curls','bun','long','none'] as const;
export type Style=typeof styles[number];
export type Me={skin:number;hair:number;style:Style;face:'none'|'beard'|'tash'|'specs'|'shades';outfit:string};
export const me=():Me=>({skin:2,hair:1,style:'crop',face:'none',outfit:'work'});

export type Outfit={id:string;name:string;how:string;parts:string[];colors:Colors;hat?:string[];skate?:boolean};
const work=['shirt','collar',...both('sleeve','cuff','bare'),'vest','stripe','patch','pants','kneepads','belt','buckle','pouches','pouch_trim','handles','handles2',...both('glove','boot','sole')];
const lamp=['hat_hard','hat_strap','lamp_case','lamp_lens'];
export const outfits:Outfit[]=[
 {id:'work',name:'Hi-vis classic',how:'Yours from day one',parts:work,colors:{},hat:lamp},
 {id:'denim',name:'Denim and leather',how:'Finish 3 jobs',parts:['shirt','collar',...both('sleeve','cuff','bare'),'pants','belt','buckle','pouches','pouch_trim','handles','handles2',...both('glove','boot','sole')],
  colors:{shirt:0x4f6f94,pants:0x2a3547,trim:0xd9a45b,boot:0x5d3a24,glove:0xc99350},hat:lamp},
 {id:'skate',name:'Off the clock',how:'Finish the river session',parts:['shirt','hood',...both('long','hand','shoe','shoesole'),'pants','watch'],
  colors:{shirt:0x24262a,pants:0x8f8468,boot:0xe8472f,sole:0xf5f1e8,hat:0x2b7fbd},hat:['hat_beanie'],skate:true},
 {id:'night',name:'Night crew',how:'Reach Journey level',parts:work,colors:{shirt:0x2a2c31,vest:0xd9ee3a,pants:0x24262b,stripe:0xf4f6ea,glove:0x33363c,boot:0x33302e,belt:0x3a3532,hat:0xf3f4f5},hat:lamp},
 {id:'aloha',name:'Friday shirt',how:'Make a Friday payroll',parts:['shirt','collar',...both('short','barearm','hand','shoe','shoesole'),'shorts','legs','watch'],
  colors:{shirt:0xef6f4d,trim:0xffd9a0,pants:0xd8c6a0,boot:0xf3efe6,sole:0xd9d2c4,hat:0xe9cf97},hat:['hat_sun']},
 {id:'boss',name:'Contractor',how:'Pass the C-10 exam',parts:['shirt','collar',...both('sleeve','cuff','bare'),'tie','pants','belt','buckle',...both('hand','boot','sole'),'watch'],
  colors:{shirt:0xf4f4f2,pants:0x2a2d33,accent:0x2b7fbd,boot:0x2e2622,hat:0xffffff},hat:lamp},
 {id:'pink',name:'Half price, full power',how:'Peel all 20 pieces of pink tape in the city',parts:['shirt','collar',...both('short','barearm','hand','boot','sole'),'pants','belt','buckle','watch'],
  colors:{shirt:0xff7bac,trim:0xffe37a,pants:0xf3efe6,belt:0x6b4a2c,metal:0xffc62e,boot:0x7a4a2a,hat:0xff7bac},hat:lamp},
 {id:'block',name:'Block captain',how:'Help all 12 people on the street',parts:work,colors:{shirt:0x2b7fbd,vest:0xffffff,stripe:0x2b7fbd,pants:0x24262b,hat:0xffffff,glove:0x2b7fbd,boot:0x33302e,belt:0x3a3532},hat:lamp},
 {id:'legend',name:'Solid gold',how:'Become an LA Legend',parts:work,colors:{shirt:0xfff3d0,vest:0xe8a91c,stripe:0xfffbe6,pants:0x3b2f1c,hat:0xffc62e,glove:0xe8a91c,boot:0xb87d18,belt:0x6b4a18},hat:lamp}
];
export const outfitOf=(id:string)=>outfits.find(o=>o.id===id)??outfits[0];
/** Hard hat colors mark each rank, the way many crews do it. */
export const rankHats=[0xffc21c,0x2b7fbd,0xf5f6f7,0x23262b,0xffc62e];
export function dress(m:Me,rank=0,board=false):Look{
 const o=outfitOf(m.outfit),hat=board&&!o.skate?['hat_beanie']:o.hat??[];
 const colors:Colors={...o.colors,skin:skins[m.skin]??skins[2],hair:hairs[m.hair]??hairs[1]};
 if(hat.includes('hat_hard')&&(o.id==='work'||o.id==='denim'))colors.hat=rankHats[rank]??rankHats[0];
 if(board&&!o.skate)colors.hat=0x2b7fbd;
 // A curly or tall cut tucks under a hat. Only what sticks out is kept.
 const hair=m.style==='none'?[]:hat.length&&(m.style==='quiff'||m.style==='curls')?['hair_crop']:['hair_'+m.style];
 return {parts:[...faceParts,...hair,...(m.face==='none'?[]:[m.face]),...hat,...o.parts],colors,crew:!['skate','aloha','pink'].includes(o.id)};
}

const base=['shirt','collar',...both('short','barearm','hand','shoe','shoesole'),'pants'];
type Cast={parts:string[];colors:Colors;height?:number};
/** Everyone with a name. The key is how story scenes and jobs refer to them. */
export const cast:Record<string,Cast>={
 jo:{parts:['hair_bun','hat_cap','shirt','collar',...both('sleeve','cuff','bare','hand','boot','sole'),'pants','belt','buckle','pouches','handles'],colors:{skin:0x8a5533,hair:0x221814,hat:0x2b7fbd,shirt:0xf2f0ea,pants:0x2b3950,trim:0x2b7fbd},height:.98},
 celeste:{parts:['hair_curls','specs',...base,'hood'],colors:{skin:0x6a3f28,hair:0x1d1513,shirt:0x5b4c9a,pants:0x2a2c3a,boot:0xf0c04c},height:.97},
 ray:{parts:['hair_quiff','tash',...base,'tie'],colors:{skin:0xe3ab7e,hair:0x2a1d18,shirt:0xb8323c,pants:0x26262c,accent:0xf0c04c},height:1.02},
 iris:{parts:['hair_long',...base,'apron'],colors:{skin:0xd99b6c,hair:0x5a3420,shirt:0xf3efe6,trim:0x2f7f6a,pants:0x4a4038},height:.96},
 nico:{parts:['hair_crop','beard',...base,'apron'],colors:{skin:0xb97a4c,hair:0x1c1412,shirt:0xef7a3a,trim:0xf7f3ea,pants:0x34363c},height:1.03},
 june:{parts:['hair_curls','shades','belly','collar',...both('short','barearm','hand','shoe','shoesole'),'shorts','legs','hat_sun'],colors:{skin:0x7d4a2d,hair:0x1d1513,shirt:0x2fae9d,pants:0xe8d9b4,hat:0xf0d9a0},height:.95},
 milo:{parts:['hair_long','hat_beanie','shirt','hood',...both('long','hand','shoe','shoesole'),'pants'],colors:{skin:0xe8b48a,hair:0x9a6a34,hat:0x3fae7c,shirt:0x8e5bb0,pants:0x3a4760},height:.98},
 lou:{parts:['hair_crop','hat_cap','beard','belly','collar',...both('short','barearm','hand','shoe','shoesole'),'pants'],colors:{skin:0xd99b6c,hair:0x8d8b88,hat:0x1f4fa0,shirt:0xf6f6f2,trim:0x1f4fa0,pants:0x3c4250},height:1.02},
 rosa:{parts:['hair_bun',...base,'apron'],colors:{skin:0xb97a4c,hair:0x2a1b16,shirt:0xe85d7c,trim:0xfff3dc,pants:0x5a4a46},height:.94},
 kai:{parts:['hair_quiff','specs',...base,'watch'],colors:{skin:0xe3b087,hair:0x18181c,shirt:0x2b7fbd,pants:0x2a2c33,boot:0xf5f1e8},height:1},
 sam:{parts:['hair_crop','shirt','collar',...both('long','hand','shoe','shoesole'),'tie','pants'],colors:{skin:0x563122,hair:0x14100f,shirt:0xf4f4f2,pants:0x31343c,accent:0x2b7fbd,boot:0x2c2320},height:1.05},
 larry:{parts:['hair_quiff','shades','tash','belly','collar',...both('short','barearm','hand','boot','sole'),'pants','belt','buckle','watch'],colors:{skin:0xe6ab80,hair:0xe0b04a,shirt:0xff7bac,trim:0xffe37a,pants:0xf3efe6,belt:0x6b4a2c,metal:0xffc62e,boot:0x7a4a2a},height:1.04},
 pell:{parts:['hair_crop','specs','tash','shirt','collar',...both('long','hand','shoe','shoesole'),'tie','pants','belt','hat_hard'],colors:{skin:0xf0c49c,hair:0x77736c,hat:0xffffff,shirt:0xdfe6ea,pants:0x5d5a50,accent:0x7a2430,boot:0x33291f},height:1.07},
 tala:{parts:['hair_long','hat_hard','shirt','collar',...both('sleeve','cuff','bare','glove','boot','sole'),'vest','stripe','pants','belt','buckle','pouches','handles'],colors:{skin:0xc78a5a,hair:0x1b1412,hat:0x2b7fbd,shirt:0x3a4150,pants:0x2d3440},height:.95},
 bix:{parts:['hair_curls','hat_hard','shirt','collar',...both('short','barearm','glove','boot','sole'),'vest','stripe','pants','belt','buckle','pouches','handles2'],colors:{skin:0xe8b890,hair:0xb8432c,hat:0xffc21c,shirt:0x3fae7c,pants:0x4a4f5c},height:1.06},
 marisol:{parts:['hair_long',...base.filter(p=>p!=='pants'),'skirt','legs'],colors:{skin:0xc78a5a,hair:0x2a1b16,shirt:0xf5c84c,pants:0x2f7f9a,boot:0xf3efe6},height:.95},
 dev:{parts:['hair_crop','beard','specs',...base,'watch'],colors:{skin:0x9a6238,hair:0x18120f,shirt:0x4c5a72,pants:0xc9b68c},height:1.01},
 nana:{parts:['hair_bun','specs','shirt','collar',...both('long','hand','shoe','shoesole'),'skirt','legs','apron'],colors:{skin:0xe0a878,hair:0xd8d5cf,shirt:0xb884c4,trim:0xf7f3ea,pants:0x6d5a86},height:.88},
 priya:{parts:['hair_long',...base,'watch'],colors:{skin:0xa86a41,hair:0x18110f,shirt:0xe85d4c,pants:0x26303f},height:.97},
 walt:{parts:['hair_crop','hat_cap','tash','belly','collar',...both('long','hand','boot','sole'),'pants','belt','buckle'],colors:{skin:0xe3ab7e,hair:0xb9b5ad,hat:0x7d2f2a,shirt:0x5d7a4c,pants:0x4a4238},height:1.0},
 gigi:{parts:['hair_curls','shades',...base.filter(p=>p!=='pants'),'skirt','legs'],colors:{skin:0x7d4a2d,hair:0xe0b04a,shirt:0xf3efe6,pants:0xd8365a,boot:0xd8365a},height:1.0},
 // The people behind the carts.
 marcus:{parts:['hair_crop','beard',...base,'apron'],colors:{skin:0x563122,hair:0x14100f,shirt:0xf4f4f2,trim:0x6b4125,pants:0x34363c},height:1.04},
 theo:{parts:['hair_long','shades','shirt','hood',...both('long','hand','shoe','shoesole'),'pants'],colors:{skin:0xc98557,hair:0x1c1614,shirt:0x24262a,pants:0x3a4760,boot:0xe8472f},height:1.01},
 lupe:{parts:['hair_bun','shirt','collar',...both('short','barearm','hand','shoe','shoesole'),'skirt','legs','apron'],colors:{skin:0xb97a4c,hair:0x8d8b88,shirt:0xd8433b,trim:0xfff3dc,pants:0x4a4f6c,boot:0x3a2519},height:.89},
 bea:{parts:['hair_long','hat_sun',...base,'apron'],colors:{skin:0xf2c7a1,hair:0xb8432c,hat:0xf0d9a0,shirt:0xf5c84c,trim:0x3a9a5b,pants:0x4f6f94},height:.95},
 gus:{parts:['hair_crop','hat_cap','tash','belly','collar',...both('short','barearm','hand','boot','sole'),'shorts','legs','belt','buckle'],colors:{skin:0xf2c7a1,hair:0x8d8b88,hat:0x3a9a5b,shirt:0x8fb0c0,pants:0xb59f74,boot:0x7a4a2a},height:1.03},
 fitz:{parts:['hair_quiff','shades','beard','shirt','collar',...both('long','hand','shoe','shoesole'),'pants','watch'],colors:{skin:0xe0a878,hair:0x3a2519,shirt:0x1b1d21,pants:0x8f8468,boot:0xf3efe6},height:1.03},
 winnie:{parts:['hair_bun','specs',...base,'apron'],colors:{skin:0xf2c7a1,hair:0x1c1614,shirt:0xc9b4e6,trim:0x7a4d86,pants:0x26303f},height:.94},
 otis:{parts:['hair_crop','specs','tash',...base,'watch'],colors:{skin:0x7d4a2d,hair:0xd8d5cf,shirt:0xf07a2e,pants:0x5a4a46,boot:0x3a2519},height:1},
 harriet:{parts:['hair_bun','specs','shirt','collar',...both('long','hand','shoe','shoesole'),'skirt','legs'],colors:{skin:0xe0a878,hair:0xd8d5cf,shirt:0xa9c4d8,pants:0x5b4c9a,boot:0x2c2320},height:.92},
 pip:{parts:['hair_curls','specs','shirt','hood',...both('long','hand','shoe','shoesole'),'pants'],colors:{skin:0xa86a41,hair:0x1c1614,shirt:0xffc21c,pants:0x34445f,boot:0xf3efe6},height:.93},
 luna:{parts:['hair_long',...base.filter(p=>p!=='pants'),'skirt','legs','watch'],colors:{skin:0xc98557,hair:0x2b7fbd,shirt:0x3a2f5c,pants:0xf4c430,boot:0x24262a},height:.97},
 zed:{parts:['hair_crop','hat_cap','shades','shirt','collar',...both('short','barearm','hand','shoe','shoesole'),'shorts','legs'],colors:{skin:0xe0a878,hair:0xd9a94e,hat:0x24262a,shirt:0x9ad14b,pants:0x34363c,boot:0xf3efe6},height:1},
};
export function castLook(id:string,far=false):Look{
 const c=cast[id],covered=c.parts.some(p=>p.startsWith('hat_'));
 return {parts:[...faceParts,...c.parts.map(p=>covered&&(p==='hair_curls'||p==='hair_quiff')?'hair_crop':p)],colors:c.colors,height:c.height,far,crew:['jo','tala','bix'].includes(id)};
}
/** Passers-by, repeatable from a number. */
export function stranger(n:number):Look{
 let s=(n*2654435761)>>>0;const r=(k:number)=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s/4294967296*k);};
 const tops=[0x2b7fbd,0xef6f4d,0xf5c84c,0x3fae7c,0xf4f4f2,0x24262a,0x8e5bb0,0xe85d7c,0x4f6f94,0xb8323c],legs=[0x34445f,0x26262c,0xc9b68c,0x5a4a46,0x4a4f5c,0x8f8468];
 let style=['crop','quiff','curls','bun','long'][r(5)];const bottom=r(4),long=r(3)===0,parts=[...faceParts,'hair_'+style,r(5)===0?'belly':'shirt','collar',...(long?both('long','hand'):both('short','barearm','hand')),...both('shoe','shoesole')];
 if(bottom===0)parts.push('skirt','legs');else if(bottom===1)parts.push('shorts','legs');else parts.push('pants');
 const extra=r(9);if((extra===3||extra===4)&&style!=='long'&&style!=='curls'){parts[parts.indexOf('hair_'+style)]='hair_crop';style='crop';}if(extra===0)parts.push('specs');if(extra===1)parts.push('shades');if(extra===2)parts.push('hood');if(extra===3&&style!=='curls')parts.push('hat_cap');if(extra===4&&style!=='curls')parts.push('hat_sun');if(extra===5&&(style==='crop'||style==='quiff'))parts.push('beard');
 return {parts,far:true,height:.92+r(14)/100,colors:{skin:skins[r(6)],hair:hairs[r(7)],shirt:tops[r(10)],pants:legs[r(6)],trim:[0xf3efe6,0x24262a,0xf0c04c][r(3)],boot:[0xf3efe6,0x24262a,0xe8472f,0x7a4a2a][r(4)],sole:[0xf3efe6,0x26282c][r(2)],hat:tops[r(10)]}};
}
