// Little fixes on the street. One person, one problem, one step, a few
// dollars. The city has three of these going on every day.
import type {Step} from './jobs';
/** `look` is their entry in the cast. `kind` picks what they are standing next to. */
export type Favor={id:string;name:string;look:string;sign:string;kind:'cart'|'amp'|'film'|'shed'|'arcade'|'lights'|'porch'|'scooter';color:number;ask:string;thanks:string;pay:number;step:Step;wall:number};
export const favors:Favor[]=[
 {id:'coffee',name:'Marcus',look:'marcus',sign:'COFFEE',kind:'cart',color:0x6b4125,pay:55,wall:0xe7d8c2,step:{kind:'gfci',spot:'street',say:'Bring the coffee cart back'},
  ask:'The outlet quit and there’s a line. They’re starting to look at me.',thanks:'You pushed a BUTTON? That was it? Tell no one. Latte’s free.'},
 {id:'amp',name:'Theo',look:'theo',sign:'THEO',kind:'amp',color:0x2a2d33,pay:60,wall:0xcfc6d8,step:{kind:'splice',spot:'street',say:'Fix the amp cord',n:2},
  ask:'My amp went pop in the middle of my solo. People clapped. It wasn’t a compliment.',thanks:'Listen to that! No buzz! Now they’ll hear every mistake!'},
 {id:'tamales',name:'Doña Lupe',look:'lupe',sign:'TAMALES',kind:'cart',color:0xd8433b,pay:70,wall:0xf0dcae,step:{kind:'device',spot:'street',say:'Wire a new outlet for the cart',device:'gfci'},
  ask:'My grandson fixed my plug. With gum. The gum is winning.',thanks:'No gum! Take a tamale. Take six. You look like a six.'},
 {id:'flowers',name:'Bea',look:'bea',sign:'FLOWERS',kind:'cart',color:0x3a9a5b,pay:55,wall:0xdfe8d6,step:{kind:'mount',spot:'street',say:'Hang her light level',what:'light'},
  ask:'My new light’s crooked. Everybody who walks by tilts their head.',thanks:'Straight! Now they can look at the flowers!'},
 {id:'shed',name:'Gus',look:'gus',sign:'GUS’S SHED',kind:'shed',color:0x8a5f3f,pay:65,wall:0xcbb797,step:{kind:'breaker',spot:'street',say:'14 gauge wire. Pick the breaker.',amps:15,poles:1,wire:14},
  ask:'I’m wiring my shed. I said biggest breaker they sell. My wife said ask somebody.',thanks:'The LITTLE one? Oh, she’s going to be so happy.'},
 {id:'film',name:'Fitz',look:'fitz',sign:'FILM',kind:'film',color:0x1b1d21,pay:90,wall:0xb9c4cf,step:{kind:'splice',spot:'street',say:'Splice the set light',n:3},
  ask:'We’ve got nine minutes of good light and one dead lamp. No pressure. Some pressure.',thanks:'And... ACTION! You’re in the shot. Look natural. Less natural.'},
 {id:'boba',name:'Winnie',look:'winnie',sign:'BOBA',kind:'cart',color:0x7a4d86,pay:65,wall:0xe6d9ec,step:{kind:'breaker',spot:'street',say:'12 gauge wire. Pick the breaker.',amps:20,poles:1,wire:12},
  ask:'The blender trips the breaker. No blender, no boba. No boba, riots.',thanks:'It blends! Here’s a loyalty card. It’s already full.'},
 {id:'records',name:'Otis',look:'otis',sign:'RECORDS',kind:'cart',color:0xf07a2e,pay:50,wall:0xd9c2a8,step:{kind:'strip',spot:'street',say:'Strip a fresh cord',wire:14},
  ask:'This record player shocked me. It was playing jazz, so it might’ve been on purpose.',thanks:'Smooth. Like the trumpet in this next one. Shh. Here it comes.'},
 {id:'porch',name:'Harriet',look:'harriet',sign:'NO. 12',kind:'porch',color:0xf1e3c8,pay:60,wall:0xf1e3c8,step:{kind:'mount',spot:'street',say:'Level the porch light',what:'light'},
  ask:'I got a letter. It says my porch light is “emotionally crooked.” What does that even mean?',thanks:'Dead level. Let’s see them write a letter about THAT.'},
 {id:'arcade',name:'Pip',look:'pip',sign:'ARCADE',kind:'arcade',color:0x2b7fbd,pay:75,wall:0x8f86b8,step:{kind:'probe',spot:'street',say:'Prove it’s dead before you open it',volts:0},
  ask:'My arcade machine died. The high score’s still in there. It’s mine. Please be careful.',thanks:'You tested it first. Respect. Nobody touched the score, right?'},
 {id:'lights',name:'Luna',look:'luna',sign:'NIGHT MARKET',kind:'lights',color:0xf4c430,pay:85,wall:0x9fb0c9,step:{kind:'threeway',spot:'street',say:'Make both switches work'},
  ask:'Two switches. One string of lights. They hate each other.',thanks:'On! Off! On! Off! I’m never leaving this spot.'},
 {id:'scooter',name:'Zed',look:'zed',sign:'SCOOTERS',kind:'scooter',color:0x9ad14b,pay:80,wall:0xd3dccb,step:{kind:'device',spot:'street',say:'Land the charger terminals',device:'ev'},
  ask:'My scooter charger’s loose. It wiggles. Electricity shouldn’t wiggle.',thanks:'No wiggle! You’re the best wiggle-remover in Los Angeles.'}
];
/** One of today's favors, standing on the sidewalk. `yaw` faces the street. */
export type Folk={id:string;favor:Favor;x:number;z:number;yaw:number;cart:{x:number;z:number};done:boolean;mood:'ask'|'talk'|'cheer'};
export const favorOf=(id:string)=>favors.find(f=>f.id===id);
