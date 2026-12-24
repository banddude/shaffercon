// The LA list. Dumb things to do between jobs, or instead of them. Each one pays once.
export type Deed={id:string;title:string;how:string;line:string;pay:number;/** How many times, or how much. */need:number};
export const deeds:Deed[]=[
 {id:'ramp',title:'Take the van off a ramp',how:'Follow the blue arrows. Give it some gas.',line:'Shocks are tax deductible.',pay:40,need:1},
 {id:'slide',title:'Drift the van',how:'Hold Slide in a fast turn for two seconds',line:'Parallel parking, sort of.',pay:25,need:2},
 {id:'mess',title:'Knock over 15 things',how:'Cones, cans, boxes. You know.',line:'It was like that when you got here.',pay:30,need:15},
 {id:'hop',title:'Jump over a moving car',how:'On the board. Crouch all the way down, then go over the hood.',line:'It was moving. You were flying.',pay:75,need:1},
 {id:'stops',title:'Visit all 11 landmarks',how:'They’re on the map',line:'You live here now.',pay:100,need:11},
 {id:'scram',title:'Make 3 people jump',how:'Drive near them. Just near.',line:'They’re faster than they look.',pay:30,need:3},
 {id:'kick',title:'Kick a ball really far',how:'Run through it. Don’t stop.',line:'GOOOOAL.',pay:20,need:1},
 {id:'hydrant',title:'Pop a fire hydrant',how:'In the van. Hit one like you mean it.',line:'That’s a plumber’s problem.',pay:35,need:1},
 {id:'pigeons',title:'Break up 4 pigeon meetings',how:'Run at them. They know what they did.',line:'They’ll reschedule.',pay:20,need:4},
 {id:'red',title:'Get caught at a red light',how:'Run one in the van. Somebody has to see it.',line:'There’s a camera on that light.',pay:20,need:1},
 {id:'tape',title:'Peel 5 bits of pink tape',how:'Lamp posts. Larry was here.',line:'He’s going to wonder.',pay:30,need:5},
 {id:'jam',title:'Get honked at 5 times',how:'Stand in the street and think about your day',line:'Everybody’s a critic.',pay:25,need:5},
 {id:'rails',title:'Grind 8 different edges',how:'Curbs count',line:'The city is a skatepark with parking.',pay:40,need:8},
 {id:'dent',title:'Trade paint with 3 cars',how:'Traffic is a contact sport',line:'The phone number is right there on the van.',pay:25,need:3},
 {id:'swan',title:'Race a swan',how:'Talk to June at Echo Park Lake',line:'Undefeated. The swan, not you.',pay:40,need:1},
 {id:'midnight',title:'See the city at midnight',how:'A day takes about eighteen minutes',line:'All those lights. Somebody wired every one.',pay:25,need:1},
 {id:'patience',title:'Wait for the walk signal',how:'Stand at a light and hold still',line:'Nobody has ever done this in Los Angeles.',pay:15,need:14},
 {id:'help',title:'Help 3 neighbors',how:'Look for the white bubbles on the sidewalk',line:'They told their cousins. All of them.',pay:50,need:3},
 {id:'flamingo',title:'Tip 3 lawn flamingos',how:'Front yards. They had it coming.',line:'Harold had a family.',pay:30,need:3},
 {id:'photo',title:'Send a postcard',how:'Pause, then Camera. Strike a pose.',line:'Jo put it on the fridge. Next to the sandwich note.',pay:15,need:1},
 {id:'paint',title:'Paint the company van',how:'Tap your money, then Van shop',line:'Jo saw it. Jo needs a minute.',pay:25,need:1},
 {id:'blimp',title:'Catch the blimp on camera',how:'Look up. Then send a postcard with it in the back.',line:'Jo says the blimp was a write-off. Jo is right.',pay:30,need:1},
 {id:'rain',title:'Get rained on',how:'Wait for it. It does happen.',line:'Half the city called in sick.',pay:20,need:1},
 {id:'lift',title:'Give 5 people a lift',how:'In the van. Somebody will yell “Taxi!” Stop next to them.',line:'It says Shaffer on the side. Nobody reads.',pay:60,need:5},
 {id:'nana',title:'Get 5 stars from Nana Dot',how:'Give her a lift. She doesn’t like it slow.',line:'She told bingo. All of bingo wants a turn.',pay:50,need:1},
 {id:'fish',title:'Magnet fish 5 things',how:'Echo Park, the reservoir or the river. Look for the magnet sign.',line:'Everything you own is a little bit wet now.',pay:40,need:5},
 {id:'fishall',title:'Fish out all 20 things',how:'Some of it only comes up when you throw far',line:'The water looks taller. It’s empty.',pay:200,need:1},
 {id:'strings',title:'Fix 10 strings of lights',how:'Front porches. Look for the bubble with the bulb.',line:'You can see the block from space now.',pay:150,need:10},
 {id:'dog',title:'Find Pancake',how:'Ask Kai at Union Station',line:'Good dog. Best dog.',pay:40,need:1},
 {id:'pet',title:'Pet Pancake 10 times',how:'Find her first. Then stand still for a second.',line:'Still the best dog. We checked.',pay:25,need:10},
 {id:'ramps',title:'Jump all 6 ramps',how:'In the van. Shop, Frogtown, Echo Park, Elysian, Griffith, Market',line:'The ladder is still up there. Incredible.',pay:100,need:6},
 {id:'clean',title:'Drive half a mile clean',how:'Don’t hit anything. You can do it. Probably.',line:'Somebody tell the insurance company.',pay:50,need:800},
];
export const deedOf=(id:string)=>deeds.find(d=>d.id===id);
/** "3 of 15", or nothing when it only takes once. */
export const share=(d:Deed,have:number)=>d.need===800?Math.floor(Math.min(have,800)/1609*10)/10+' of 0.5 miles':d.need>1&&d.id!=='slide'&&d.id!=='patience'?Math.floor(Math.min(have,d.need))+' of '+d.need:'';
