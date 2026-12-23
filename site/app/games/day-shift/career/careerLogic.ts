// Contractor career: pure rules, no DOM. Game teaching only, not installation instructions.
export type Stage='walk'|'estimate'|'permit'|'safety'|'install'|'inspect'|'invoice';
export const stages:Stage[]=['walk','estimate','permit','safety','install','inspect','invoice'];
export type Choice={label:string;right:boolean;why:string};
export type Question={ask:string;choices:Choice[]};
export type Job={id:string;title:string;client:string;area:string;rank:number;story:string;
 spots:{name:string;find:string;real:boolean}[];materials:number;hours:number;permit:number;budget:number;build:Question[];xp:number};

const q=(ask:string,right:[string,string],...wrong:[string,string][]):Question=>({ask,choices:[
 {label:right[0],right:true,why:right[1]},...wrong.map(([label,why])=>({label,why,right:false}))]});

export const ranks=[{name:'Apprentice',xp:0},{name:'Journeyman',xp:250},{name:'Foreman',xp:650},{name:'Contractor',xp:1200},{name:'LA Legend',xp:2200}];
export const rankOf=(xp:number)=>ranks.reduce((n,r,i)=>xp>=r.xp?i:n,0);
export const rate=95;

export const jobs:Job[]=[
 {id:'garage',title:'Garage outlet',client:'Jo',area:'Silver Lake',rank:0,xp:90,materials:85,hours:3,permit:90,budget:640,
  story:'“I need a new outlet by the workbench. The extension cord is getting old.”',
  spots:[{name:'Workbench wall',find:'No receptacle near the bench. This is where the new one goes.',real:true},
   {name:'Extension cord',find:'A cord run used as permanent wiring. It needs to go.',real:true},
   {name:'Paint shelf',find:'Just paint. Nothing electrical here.',real:false}],
  build:[q('Which protection does this garage receptacle need?',['GFCI','Garage receptacles need ground-fault protection to protect people from shock.'],['A bigger breaker','A bigger breaker protects nothing extra and can overheat the wire.'],['None, it is indoors','A garage counts as a damp, grounded-floor location.']),
   q('You are running a 20 amp circuit. Which copper wire?',['12 AWG','12 AWG copper is the usual match for 20 amps.'],['14 AWG','14 AWG is limited to a 15 amp breaker.'],['18 AWG','That is lamp cord size.'])]},
 {id:'bath',title:'Bathroom refresh',client:'Marisol',area:'Echo Park',rank:0,xp:100,materials:120,hours:4,permit:105,budget:820,
  story:'“The bathroom outlet is dead and the light flickers.”',
  spots:[{name:'Vanity outlet',find:'Old receptacle with no GFCI, next to the sink.',real:true},
   {name:'Light box',find:'A loose, scorched splice. That is your flicker.',real:true},
   {name:'Towel bar',find:'Solid towel bar. Not your problem.',real:false}],
  build:[q('What goes next to the sink?',['A GFCI protected receptacle','Water plus electricity calls for ground-fault protection.'],['A standard two-prong outlet','No ground and no shock protection.'],['A switch only','The customer still needs a safe receptacle.']),
   q('How do you fix the scorched splice?',['Cut back to clean copper and remake it in the box','Damaged conductor is removed, and splices stay inside an approved box.'],['Wrap more tape on it','Tape does not repair heat damage.'],['Push it into the wall','Splices must be in an accessible box.'])]},
 {id:'dryer',title:'Electric dryer circuit',client:'Dev',area:'Los Feliz',rank:1,xp:150,materials:210,hours:5,permit:130,budget:1180,
  story:'“We are swapping gas for an electric dryer this weekend.”',
  spots:[{name:'Panel',find:'Two open spaces. Load calculation says there is room.',real:true},
   {name:'Laundry wall',find:'No 240 volt receptacle. A new circuit is needed.',real:true},
   {name:'Washer hose',find:'A plumbing job. Not yours.',real:false}],
  build:[q('Pick the breaker for a typical 30 amp dryer.',['30 A, 2-pole','Dryers run on 240 volts, so both hot legs are switched together.'],['30 A, single pole','That only gives 120 volts.'],['50 A, 2-pole','Too large for 30 amp wire and receptacle.']),
   q('Which copper wire?',['10 AWG','10 AWG copper matches a 30 amp circuit.'],['12 AWG','12 AWG is for 20 amps.'],['14 AWG','14 AWG is for 15 amps.'])]},
 {id:'kitchen',title:'Kitchen remodel circuits',client:'The Nguyens',area:'Glendale',rank:1,xp:190,materials:390,hours:10,permit:190,budget:2350,
  story:'“The toaster and kettle trip the breaker every single morning.”',
  spots:[{name:'Counter run',find:'One 15 amp circuit feeds the whole counter.',real:true},
   {name:'Backsplash outlets',find:'No ground-fault protection at the counter.',real:true},
   {name:'Fridge magnets',find:'Lovely magnets.',real:false}],
  build:[q('What do the counter receptacles need at minimum?',['Two or more 20 A small-appliance circuits','Countertop loads are split over at least two 20 amp circuits.'],['One 30 A circuit','Ordinary receptacles are not wired to a 30 amp circuit.'],['One 15 A circuit','That is what keeps tripping.']),
   q('And protection at the counter?',['GFCI','Counter receptacles need ground-fault protection.'],['Nothing extra','They sit near water.'],['A fuse in the plug','That does not detect ground faults.'])]},
 {id:'ev',title:'Home EV charger',client:'Priya',area:'Atwater Village',rank:2,xp:260,materials:480,hours:8,permit:220,budget:2400,
  story:'“My car arrives Friday. The charger is set to 32 amps.”',
  spots:[{name:'Panel schedule',find:'Run a load calculation before promising anything. It passes.',real:true},
   {name:'Driveway wall',find:'Good mounting spot, short conduit run.',real:true},
   {name:'Tire rack',find:'Not electrical.',real:false}],
  build:[q('Charging is a continuous load. Breaker for 32 amps?',['40 A','Continuous loads are sized at 125 percent. 32 times 1.25 is 40.'],['32 A','No headroom for a continuous load.'],['60 A','Too large for this setting and wire.']),
   q('Which copper cable for that 40 A circuit?',['8 AWG','8 AWG copper covers 40 amps.'],['10 AWG','10 AWG is for 30 amps.'],['12 AWG','12 AWG is for 20 amps.'])]},
 {id:'panel',title:'200 amp service upgrade',client:'Landlord Sam',area:'Highland Park',rank:3,xp:420,materials:1650,hours:18,permit:420,budget:6400,
  story:'“The panel is warm, full, and the tenants want air conditioning.”',
  spots:[{name:'Old 100 A panel',find:'Full, with doubled-up wires on breakers.',real:true},
   {name:'Ground rod',find:'The grounding connection is corroded.',real:true},
   {name:'Meter and drop',find:'The utility must be scheduled for disconnect and reconnect.',real:true},
   {name:'Mailbox',find:'Mail.',real:false}],
  build:[q('What justifies the new service size?',['A load calculation','Size the service from the calculated load, not a guess.'],['Counting breakers','Breaker count is not load.'],['The neighbor has 200 A','Every building is different.']),
   q('Who de-energizes the service drop?',['The utility, on a scheduled visit','Conductors ahead of the main belong to the utility.'],['You, while it is live','Never. There is no upstream breaker protecting you.'],['The tenant','Not a tenant job.']),
   q('What about grounding?',['Install and bond a compliant grounding electrode system','A new service needs a sound path to earth and bonding.'],['Reuse the corroded clamp','It will fail inspection.'],['Skip it','This is a safety requirement.'])]},
];

export const safety=q('Before touching anything, what do you do?',
 ['Turn it off, lock it out, and test that it is dead','Test your tester, test the circuit, then test your tester again.'],
 ['Flip the breaker and start','Labels are often wrong.'],['Wear sneakers and be quick','Speed is not protection.']);
export const tools=[{id:'meter',name:'Better meter',cost:450,detail:'Reveals which site-walk spots matter'},
 {id:'bender',name:'Power bender',cost:900,detail:'Jobs take 15% fewer hours'},
 {id:'van',name:'Stocked van',cost:1500,detail:'Materials cost 10% less'}];

export type Active={job:string;stage:Stage;found:number[];price:number;step:number;mistakes:number;deposit:number};
export type Career={v:1;cash:number;xp:number;stars:number;day:number;done:string[];count:number;tools:string[];active:Active|null;note:string};
export const fresh=():Career=>({v:1,cash:2500,xp:0,stars:4,day:1,done:[],count:0,tools:[],active:null,note:'Pick your first call.'});

export const jobOf=(id:string)=>jobs.find(j=>j.id===id)!;
export const hoursOf=(c:Career,j:Job)=>Math.round(j.hours*(c.tools.includes('bender')?.85:1)*10)/10;
export const materialsOf=(c:Career,j:Job)=>Math.round(j.materials*(c.tools.includes('van')?.9:1));
export const costOf=(c:Career,j:Job)=>Math.round(materialsOf(c,j)+j.permit+hoursOf(c,j)*rate*.55);
/** California caps a home improvement down payment at $1,000 or 10%, whichever is less. */
export const depositCap=(price:number)=>Math.min(1000,Math.floor(price*.1));
export const unlocked=(c:Career)=>jobs.filter(j=>j.rank<=rankOf(c.xp));

export function take(c:Career,id:string):Career{
 if(c.active||!unlocked(c).some(j=>j.id===id))return c;
 return {...c,active:{job:id,stage:'walk',found:[],price:0,step:0,mistakes:0,deposit:0},note:'Walk the site. Tap what you want to inspect.'};
}
export function inspectSpot(c:Career,i:number):Career{
 const a=c.active;if(!a||a.stage!=='walk')return c;
 const j=jobOf(a.job),spot=j.spots[i];if(!spot||a.found.includes(i))return c;
 const found=[...a.found,i];
 const done=j.spots.every((s,n)=>!s.real||found.includes(n));
 return {...c,active:{...a,found,stage:done?'estimate':'walk'},note:spot.find};
}
export function quote(c:Career,price:number,takeDeposit:boolean):Career{
 const a=c.active;if(!a||a.stage!=='estimate'||!Number.isFinite(price))return c;
 const j=jobOf(a.job),limit=Math.round(j.budget*(1+(c.stars-4)*.08));
 if(price>limit)return {...c,day:c.day+1,note:'“That is more than I can do. Can you sharpen it?”'};
 if(price<=costOf(c,j))return {...c,note:'That price is below your cost. You would pay to do this job.'};
 const deposit=takeDeposit?depositCap(price):0;
 return {...c,cash:c.cash+deposit,active:{...a,price:Math.round(price),deposit,stage:'permit'},note:'Signed! Pull the permit before any work starts.'};
}
export function pullPermit(c:Career):Career{
 const a=c.active;if(!a||a.stage!=='permit')return c;
 const j=jobOf(a.job);
 return {...c,cash:c.cash-j.permit,day:c.day+1,active:{...a,stage:'safety'},note:'Permit issued. Materials are on the way.'};
}
export function answer(c:Career,i:number):Career{
 const a=c.active;if(!a||(a.stage!=='safety'&&a.stage!=='install'))return c;
 const j=jobOf(a.job),question=a.stage==='safety'?safety:j.build[a.step],pick=question?.choices[i];
 if(!pick)return c;
 if(!pick.right)return {...c,active:{...a,mistakes:a.mistakes+1},note:pick.why};
 if(a.stage==='safety')return {...c,cash:c.cash-materialsOf(c,j),active:{...a,stage:'install',step:0},note:pick.why};
 const step=a.step+1;
 return {...c,active:{...a,step,stage:step>=j.build.length?'inspect':'install'},note:pick.why};
}
export function inspection(c:Career):Career{
 const a=c.active;if(!a||a.stage!=='inspect')return c;
 const callback=a.mistakes>1;
 return {...c,day:c.day+(callback?2:1),cash:c.cash-(callback?75:0),active:{...a,stage:'invoice'},
  note:callback?'Correction notice. You fixed it, paid a $75 reinspection and lost a day.':'Passed inspection. Send the invoice.'};
}
export function collect(c:Career):Career{
 const a=c.active;if(!a||a.stage!=='invoice')return c;
 const j=jobOf(a.job),labor=Math.round(hoursOf(c,j)*rate*.55);
 const stars=Math.max(1,Math.min(5,c.stars+(a.mistakes===0?.25:a.mistakes>1?-.4:0)));
 const profit=a.price-materialsOf(c,j)-j.permit-labor-(a.mistakes>1?75:0);
 const xp=c.xp+Math.max(30,j.xp-a.mistakes*20);
 const up=rankOf(xp)>rankOf(c.xp)?' You are now a '+ranks[rankOf(xp)].name+'!':'';
 return {...c,cash:c.cash+a.price-a.deposit-labor,xp,stars,day:c.day+1,count:c.count+1,
  done:c.done.includes(j.id)?c.done:[...c.done,j.id],active:null,note:'Paid. Profit on this job: $'+profit+'.'+up};
}
export function buyTool(c:Career,id:string):Career{
 const t=tools.find(x=>x.id===id);
 if(!t||c.tools.includes(id)||c.cash<t.cost)return c;
 return {...c,cash:c.cash-t.cost,tools:[...c.tools,id],note:t.name+' added to the truck.'};
}
export function load(raw:string|null):Career{
 try{
  const c=JSON.parse(raw||'') as Career;
  if(c.v!==1||![c.cash,c.xp,c.stars,c.day,c.count].every(Number.isFinite)||!Array.isArray(c.done)||!Array.isArray(c.tools))return fresh();
  if(c.active&&(!jobs.some(j=>j.id===c.active!.job)||!stages.includes(c.active.stage)||!Array.isArray(c.active.found)))c.active=null;
  return c;
 }catch{return fresh();}
}
