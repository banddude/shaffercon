// Milo's list. Small things to chase between jobs, from a first ollie to
// jumping the van. Each one pays once.
import type {StreetSkate} from './skate';

type Feat={skate:StreetSkate;spots:number};
export type Goal={id:string;text:string;tip:string;pay:number;done:(f:Feat)=>boolean};
const last=(f:Feat)=>f.skate.feat,rode=(kind:number,run=1)=>(f:Feat)=>last(f).kind===kind&&last(f).run>=run;
export const skateList:Goal[]=[
 {id:'ollie',text:'Land an ollie',tip:'Hold the board, then let go',pay:5,done:f=>last(f).kind<0},
 {id:'kickflip',text:'Land a kickflip',tip:'Flick the tail left',pay:10,done:f=>last(f).moves.includes(1)},
 {id:'grind',text:'Grind anything',tip:'Jump at a curb, a bench or a rail',pay:10,done:f=>last(f).kind>=0&&last(f).kind!==4&&last(f).kind!==5},
 {id:'turn',text:'Spin a 180',tip:'Hold the stick sideways in the air',pay:10,done:f=>last(f).turns>=1},
 {id:'line3',text:'Put 3 tricks in one line',tip:'Keep going before the bar runs out',pay:15,done:f=>f.skate.streak>=3},
 {id:'manual',text:'Hold a manual for 8 meters',tip:'Drag the board back slowly and hold',pay:15,done:f=>(last(f).kind===4||last(f).kind===5)&&last(f).run>=8},
 {id:'frogtown',text:'Ride the Frogtown rail',tip:'It’s right by the river',pay:20,done:f=>last(f).spot==='frogtown'},
 {id:'boardslide',text:'Boardslide a rail',tip:'In the air, swipe toward the rail and hold',pay:20,done:rode(3)},
 {id:'bench',text:'Clear a bench',tip:'Come at it from the side and pop',pay:20,done:f=>last(f).over.includes('bench')},
 {id:'full',text:'Spin a 360',tip:'Load the pop, then hold the stick',pay:25,done:f=>last(f).turns>=2},
 {id:'grab',text:'Grab your board',tip:'In the air, swipe and hold',pay:25,done:f=>!!last(f).grab},
 {id:'tail',text:'Tailslide a ledge',tip:'In the air, swipe away from the ledge and hold',pay:30,done:rode(12)},
 {id:'smith',text:'Smith grind',tip:'In the air, swipe down and away, and hold',pay:30,done:rode(7)},
 {id:'crook',text:'Crooked grind',tip:'In the air, swipe up and toward the rail, and hold',pay:30,done:rode(9)},
 {id:'line1k',text:'Score 1,500 in one line',tip:'Mix it up. Repeats pay less.',pay:30,done:f=>f.skate.line>=1500},
 {id:'learn',text:'Learn 20 tricks',tip:'Your trick book keeps count',pay:40,done:f=>f.skate.collection.length>=20},
 {id:'spots',text:'Ride 25 different edges',tip:'The whole city counts',pay:40,done:f=>f.spots>=25},
 {id:'van',text:'Jump over the van',tip:'Park it past a ramp and pop right at the lip',pay:60,done:f=>last(f).over.includes('van')},
 {id:'line8',text:'Put 8 tricks in one line',tip:'Manuals hold a line together',pay:60,done:f=>f.skate.streak>=8},
 {id:'blunt',text:'Bluntslide',tip:'Swipe away from a ledge, then down',pay:75,done:rode(13)},
 {id:'spin540',text:'Spin a 540',tip:'Find a ramp',pay:75,done:f=>last(f).turns>=3},
 {id:'late',text:'Land a late flip',tip:'Pop, wait, then flick',pay:30,done:f=>last(f).late>0},
 {id:'tweak',text:'Stretch a grab all the way out',tip:'Keep holding, or drag farther',pay:40,done:f=>last(f).more},
 {id:'flipgrab',text:'Flip, then grab, in one jump',tip:'Crouch first. You need the time.',pay:50,done:f=>last(f).flip&&!!last(f).grab},
 {id:'double',text:'Two flips in one jump',tip:'Flick, catch it, flick again',pay:60,done:f=>last(f).flips>1},
 {id:'line6k',text:'Score 10,000 in one line',tip:'Now you’re just showing off',pay:100,done:f=>f.skate.line>=10000},
];
export const reached=(have:string[],skate:StreetSkate,spots:number)=>skateList.filter(g=>!have.includes(g.id)&&g.done({skate,spots}));
/** Board graphics open up along the way. */
export const decks=[{at:0,name:'Shop deck',color:0x2b7fbd},{at:5,name:'Orange cone',color:0xef6f4d},{at:9,name:'High voltage',color:0xffc21c},{at:14,name:'Pink tape',color:0xff7bac},{at:18,name:'Blackout',color:0x1d1f24},{at:22,name:'Solid gold',color:0xe8a91c}];
export const deckFor=(n:number)=>decks.reduce((a,d)=>n>=d.at?d:a);
