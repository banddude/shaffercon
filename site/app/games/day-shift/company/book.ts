// The code book. Each page is earned on a job and comes back on the exams.
// Wording follows the 2023 NEC as adopted in the 2025 California Electrical
// Code, simplified for a game. It teaches ideas, not installation steps.
export type Page={id:string;title:string;text:string;ask:string;right:string;wrong:[string,string];law?:boolean};
export const pages:Page[]=[
 {id:'test',title:'Live, dead, live',text:'Check your tester on something you know is live. Test the circuit you turned off. Then check the tester on the live source again. If the tester died halfway, the last step tells you.',
  ask:'You turned a breaker off. How do you prove the circuit is dead?',right:'Test a live source, the circuit, then the live source again',wrong:['Touch it quickly with the back of your hand','Trust the label on the panel']},
 {id:'lockout',title:'Lockout, tagout',text:'Switch it off, put your own lock on it and tag it with your name. A breaker that is only switched off can be switched back on by someone who wants to watch TV.',
  ask:'Why put a lock on a breaker you just turned off?',right:'So nobody can turn it on while you work',wrong:['It keeps the breaker cool','It is only for show']},
 {id:'gfci',title:'GFCI',text:'A GFCI compares the current going out with the current coming back. If a few thousandths of an amp go missing, maybe through a person, it shuts off. Look for them in kitchens, bathrooms, garages, laundry areas and outdoors.',
  ask:'What does a GFCI watch for?',right:'Current going out that does not come back',wrong:['Too many things plugged in','A loose cover plate']},
 {id:'line',title:'Line and load',text:'Power comes in on the LINE screws. The LOAD screws feed anything downstream you also want protected. Swap them and the receptacle will not protect you.',
  ask:'Where does incoming power land on a GFCI receptacle?',right:'On the LINE terminals',wrong:['On the LOAD terminals','On the green screw']},
 {id:'colors',title:'Which wire goes where',text:'At a receptacle: black (hot) to brass, white (neutral) to silver, bare or green (ground) to green. Swap black and white and it still runs, but the parts you can touch may be live.',
  ask:'Which screw takes the white neutral wire?',right:'Silver',wrong:['Brass','Green']},
 {id:'block',title:'Fire blocks',text:'The inside of a wall can act like a chimney. Fire blocks are boards across the bay that slow a fire from climbing. When you drill one to pass a cable, close the gap around it with an approved sealant.',
  ask:'You drilled through a fire block to run a cable. What’s left to do?',right:'Seal the gap around the cable with an approved material',wrong:['Nothing. Small holes don’t count','Stuff it with whatever tape is handy']},
 {id:'joist',title:'Attic rules',text:'Step on the framing, never on the insulation. Under it is about half an inch of drywall, and under that is somebody’s dinner. Bring a light, bring water, tell someone you’re up there and come down when it gets too hot.',
  ask:'What holds you up in an attic?',right:'The joists',wrong:['The insulation','The drywall, if you walk softly']},
 {id:'size',title:'Wire and breaker, a matched pair',text:'The breaker protects the wire. Common copper pairs in a house: 14 AWG with 15 amps, 12 with 20, 10 with 30. A bigger breaker on a small wire lets the wire cook first.',
  ask:'A circuit is wired in 12 AWG copper. What is the usual breaker?',right:'20 amps',wrong:['30 amps','40 amps']},
 {id:'box',title:'Every splice lives in a box',text:'Joined wires go inside a box you can get to later, with a cover on it. A box keeps a bad joint from lighting the wall on fire.',
  ask:'Where can you hide a wire splice?',right:'Nowhere. It stays in an accessible box',wrong:['Inside the wall, wrapped in tape','Behind the insulation']},
 {id:'six',title:'Leave six inches',text:'Leave at least 6 inches of free wire at each box. The next person has to work on it, and the next person is usually you.',
  ask:'How much free wire do you leave at a box?',right:'At least 6 inches',wrong:['About 1 inch','As little as you can']},
 {id:'stud',title:'Mind the edge',text:'Drill cable holes in the middle of the stud. Closer than 1 1/4 inches to the edge, add a steel plate so a drywall screw cannot find your cable.',
  ask:'Your hole ended up close to the edge of a stud. Now what?',right:'Cover it with a steel nail plate',wrong:['Nothing, drywall will hide it','Fill it with glue']},
 {id:'threeway',title:'Three-way switches',text:'Two switches, one light. The dark screw is the common. It takes the hot on one switch and the light on the other. The two travelers run between the brass screws.',
  ask:'What goes on the dark common screw of a three-way switch?',right:'The incoming hot, or the wire to the light',wrong:['The travelers','The ground']},
 {id:'two40',title:'240 volts',text:'Two hot legs at 120 volts, on opposite swings, make 240 between them. A two-pole breaker shuts both off together. Modern dryers use four wires: two hots, a neutral and a ground.',
  ask:'Why does a 240 volt circuit use a two-pole breaker?',right:'It turns off both hot wires together',wrong:['It is twice as fast','One pole is a spare']},
 {id:'kitchen',title:'Kitchens are hungry',text:'Counters get at least two 20 amp circuits. Receptacles are spaced so no spot along the counter is more than 24 inches from one.',
  ask:'What is the least you can run to a kitchen counter?',right:'Two 20 amp circuits',wrong:['One 15 amp circuit','One 50 amp circuit']},
 {id:'steady',title:'The 125 percent rule',text:'A load that runs three hours or more is continuous. Size the circuit for 125 percent of it. A 32 amp car charger needs a 40 amp circuit.',
  ask:'A charger pulls 32 amps all night. What size circuit?',right:'40 amps',wrong:['32 amps','20 amps']},
 {id:'torque',title:'Tight, not tighter',text:'Loose connections get hot. Crushed ones break. Manufacturers print a torque value, and code says to use a tool that measures it.',
  ask:'How tight is a breaker lug supposed to be?',right:'The torque printed by the manufacturer',wrong:['As tight as you can get it','Finger tight']},
 {id:'load',title:'Do the math first',text:'Before adding a big load, add up what the building already uses. Counting empty breaker slots tells you nothing about the power that is left.',
  ask:'How do you know a panel can take a new charger?',right:'A load calculation',wrong:['There are two empty slots','The neighbor has one']},
 {id:'study',title:'The 30-day load study',text:'No year of utility data? Record the demand for 30 days, averaged every 15 minutes. Take the highest reading, multiply by 125 percent, and see what is left. It can save a building a costly upgrade.',
  ask:'After a 30-day recording, what do you multiply the peak by?',right:'125 percent',wrong:['50 percent','200 percent']},
 {id:'ground',title:'Ground rods',text:'Rods are driven at least 8 feet into the soil. One rod is rarely proven good enough, so crews drive two, at least 6 feet apart, and tie them to the service.',
  ask:'How far into the soil does a standard ground rod go?',right:'8 feet',wrong:['2 feet','Until you get tired']},
 {id:'utility',title:'Whose wires are they?',text:'Everything ahead of your main belongs to the utility, and no breaker protects you from it. Schedule the shutoff. Never work it live.',
  ask:'Who shuts off the wires coming in from the pole?',right:'The utility, on a scheduled visit',wrong:['You, with thick gloves','The tenant']},
 {id:'cord',title:'Cords are not wiring',text:'Extension cords are for today, not for ten years. Never plug a power strip into a power strip. If you need power there for good, add a receptacle.',
  ask:'A garage has run on one extension cord for years. What is the fix?',right:'Install a receptacle',wrong:['A longer cord','A second power strip']},
 {id:'permit',law:true,title:'Permits',text:'A permit puts a second set of eyes on your work. Skip it and the owner can get stuck when they sell or file a claim, and you can lose your license.',
  ask:'A customer offers cash to skip the permit. You say:',right:'No. The job gets a permit',wrong:['Sure, for 20 percent off','Only if it is dark out']},
 {id:'deposit',law:true,title:'Down payments',text:'In California, a home improvement contractor can ask for 10 percent or $1,000 up front, whichever is less.',
  ask:'A home job is $6,000. What is the most you can take up front in California?',right:'$600',wrong:['$3,000','$1,000']},
 {id:'contract',law:true,title:'Get it in writing',text:'Scope, price, schedule and changes all go on paper and get signed. When the customer adds an outlet, write a change order before you do the work.',
  ask:'Halfway through, the customer wants two more lights. First you:',right:'Write a change order and get it signed',wrong:['Add them and send a surprise bill','Pretend you did not hear']},
 {id:'card',law:true,title:'Becoming certified',text:'In California, a general electrician needs 8,000 hours on the job and a passing score on the state exam. Until then you are a trainee, working under a certified electrician.',
  ask:'How many hours do you need for general electrician certification in California?',right:'8,000',wrong:['80','800']},
 {id:'c10',law:true,title:'The C-10 license',text:'To run an electrical contracting business in California: four years at journey level or above in the last ten, a trade exam, a law and business exam, and a $25,000 bond.',
  ask:'Which license lets you run an electrical contracting business in California?',right:'C-10',wrong:['C-note','A fishing license']},
 {id:'comp',law:true,title:'Take care of your crew',text:'If you have employees, you carry workers’ compensation insurance, pay them on time and send them home with all their fingers.',
  ask:'You hire your first employee. What do you need?',right:'Workers’ compensation insurance',wrong:['A bigger truck','A louder radio']},
];
export const page=(id:string)=>pages.find(p=>p.id===id)!;

export type Quiz={title:string;ids:string[];need:number;at:number;right:number;pop?:boolean};
/** Exams lean on pages you have earned, then fill in from the rest of the book. */
export function exam(kind:'journey'|'c10',known:string[],seed:number):Quiz{
 let s=seed>>>0;const roll=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
 const pick=(from:Page[],n:number)=>{const list=[...from].sort((a,b)=>+known.includes(b.id)-+known.includes(a.id));
  const pool=list.slice(0,Math.max(n+2,Math.min(list.length,known.length)));const out:string[]=[];
  while(out.length<n&&pool.length)out.push(pool.splice(Math.floor(roll()*pool.length),1)[0].id);return out;};
 const trade=pages.filter(p=>!p.law),law=pages.filter(p=>p.law);
 return kind==='journey'?{title:'State certification exam',ids:[...pick(trade,5),'card'],need:5,at:0,right:0}
  :{title:'C-10 exams',ids:[...pick(trade,4),...pick(law.filter(p=>p.id!=='c10'),3),'c10'],need:6,at:0,right:0};
}
/** Same three answers every time, in an order that depends on the question. */
export function answers(id:string){
 const p=page(id),all=[{text:p.right,right:true},...p.wrong.map(text=>({text,right:false}))];
 let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))>>>0;
 return h%3===0?all:h%3===1?[all[1],all[0],all[2]]:[all[2],all[1],all[0]];
}
