// Things people lose in walls and attics. Finders keepers.
export type Loot={id:string;name:string;text:string};
export const loot:Loot[]=[
 {id:'news',name:'Newspaper, 1962',text:'The headline says a new freeway will finally fix traffic.'},
 {id:'taco',name:'Petrified taco',text:'Carbon dating says Tuesday.'},
 {id:'letter',name:'Love letter',text:'“Dear Harold, please stop touching the lights.”'},
 {id:'cowboy',name:'Tiny cowboy',text:'He’s been on watch for fifty years. At ease, sheriff.'},
 {id:'retainer',name:'Retainer',text:'Somebody got in so much trouble.'},
 {id:'tape',name:'Another fish tape',text:'The last electrician lost his in here. The circle of life.'},
 {id:'card',name:'Larry’s business card',text:'“If it sparks, it works.” It’s laminated in pink tape.'},
 {id:'spoon',name:'Very old spoon',text:'Somebody was trying to dig out.'},
 {id:'mix',name:'Mixtape',text:'Side A is “Songs to Wire By.” Side B is just humming, at 60 cycles.'},
 {id:'duck',name:'A second duck',text:'They’ve been communicating.'},
 {id:'lunch',name:'Lunchbox',text:'Still packed. You don’t open it. You’re brave, not stupid.'},
 {id:'penny',name:'Steel penny, 1943',text:'It conducts. You checked.'}];
export const lootOf=(id:string)=>loot.find(x=>x.id===id);
