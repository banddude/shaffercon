// The two jobs nobody else wants: fishing a cable down a dark wall and crossing an attic on the joists.
import * as T from 'three';
import {Batch,model,tone} from '../site/clay';
import {Person} from '../crew/body';
import {lootOf} from '../company/loot';
import type {Bench,Make,Pt,Run} from './bench';
import {near} from './bench';
import {v,Wire} from './parts';
import {Rope,Tube} from './rope';

const half=Math.PI/2,{clamp,lerp}=T.MathUtils,blue=0x2b7fbd;
const pick=<X>(a:readonly X[])=>a[Math.floor(Math.random()*a.length)%a.length],rand=(a:number,b:number)=>a+Math.random()*(b-a);
const glow=(c:number,o=1)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,toneMapped:false,depthTest:false,depthWrite:false});

/** Every lost thing, about as big as a hand. */
function relic(id:string){
 return model(k=>{switch(id){
  case 'news':k.rod(0xd9cba8,0,0,0,.13,.62,{rz:half});k.ring(0x8a4a34,0,0,0,.135,.02,{ry:half});for(const x of [-.2,.2])k.ring(0x8d8674,x,0,0,.131,.006,{ry:half});break;
  case 'taco':k.rod(0xc79a4a,0,0,0,.27,.13,{rx:half});k.rod(0x6f8a3f,0,.05,0,.25,.15,{rx:half});k.box(tone.red,.05,.2,0,.12,.06,.12);k.box(tone.red,-.1,.17,0,.1,.06,.12);break;
  case 'letter':k.box(0xf0e4c8,0,0,0,.56,.38,.04,{r:.01});k.box(0xcdbb95,-.13,.05,.024,.36,.02,.005,{rz:-.55,r:0});k.box(0xcdbb95,.13,.05,.024,.36,.02,.005,{rz:.55,r:0});k.ball(tone.red,0,-.02,.03,.05,{sz:.5});break;
  case 'cowboy':k.rod(0x7a4b2b,0,-.12,0,.07,.24);k.box(tone.blue,0,.08,0,.18,.2,.11,{r:.03});k.ball(0xe2b48c,0,.25,0,.08);k.rod(0x5a3a22,0,.31,0,.15,.02);k.rod(0x5a3a22,0,.36,0,.07,.1);break;
  case 'retainer':k.ring(0xf07a9b,0,0,0,.18,.06,{rx:.4});k.ring(tone.silver,0,0,.07,.2,.012,{f:'metal'});break;
  case 'tape':k.ring(tone.yellow,0,0,0,.2,.07);k.rod(tone.black,0,0,0,.08,.1,{rx:half});break;
  case 'card':k.box(0xfff3f8,0,0,0,.52,.3,.02,{r:.01});k.box(0xf58bb8,0,.1,.012,.54,.06,.012,{rz:.12,r:0});k.box(0x1b1d21,-.05,-.03,.012,.3,.03,.004,{r:0});k.box(0x1b1d21,-.08,-.09,.012,.22,.02,.004,{r:0});break;
  case 'spoon':k.rod(tone.silver,0,-.1,0,.025,.42,{f:'metal'});k.ball(tone.silver,0,.18,0,.1,{sz:.35,sy:1.35,f:'metal'});break;
  case 'mix':k.box(0x2a2d33,0,0,0,.5,.32,.07,{r:.02});k.box(tone.cream,0,.05,.04,.4,.14,.01,{r:0});for(const x of [-.1,.1])k.rod(tone.white,x,-.01,.045,.045,.02,{rx:half});break;
  case 'duck':k.ball(tone.yellow,0,-.06,0,.2,{sy:.8,sx:1.15});k.ball(tone.yellow,.1,.16,0,.12);k.box(tone.orange,.24,.14,0,.1,.04,.09,{r:.01});k.ball(tone.black,.15,.2,.09,.02);k.ball(tone.black,.15,.2,-.09,.02);break;
  case 'lunch':k.box(tone.red,0,-.04,0,.52,.34,.2,{r:.05});k.box(tone.silver,0,.05,.105,.1,.05,.02,{f:'metal'});k.ring(tone.coal,0,.16,0,.1,.02);break;
  default:k.rod(0xaab2ba,0,0,0,.2,.035,{rx:half,f:'metal'});k.ring(0x7d868f,0,0,.018,.17,.012);k.box(0x7d868f,0,0,.02,.08,.16,.01,{r:.02});
 }});
}
/** Something is in here with you. It only wants to watch. */
function eyes(){
 const g=new T.Group(),lids:T.Mesh[]=[];
 for(const x of [-.11,.11]){const w=new T.Mesh(new T.CircleGeometry(.085,20),new T.MeshBasicMaterial({color:0xfff6c8,toneMapped:false})),p=new T.Mesh(new T.CircleGeometry(.036,14),new T.MeshBasicMaterial({color:0x15110c}));w.position.x=x;p.position.set(x,0,.01);g.add(w,p);lids.push(w,p);}
 let next=1.5,shut=0;
 return {g,tick(dt:number,t:number,at:Pt){if(t>next){shut=.14;next=t+rand(1,4);}shut=Math.max(0,shut-dt);const dx=clamp((at.x-g.position.x)*.03,-.035,.035),dy=clamp((at.y-g.position.y)*.03,-.035,.035);lids.forEach((m,i)=>{m.scale.y=shut?.12:1;if(i%2){m.position.x=(i<2?-.11:.11)+dx;m.position.y=dy;}});}};
}

// ------------------------------------------------------------------ fish a cable through a wall
export const fish:Make=(b,s,e)=>{
 b.frame(4.0,6.5,0,.05);b.backdrop(false);b.power=0;
 const W=1.62,TOP=2.95,BLOCK=.55,gx=(Math.random()<.5?-1:1)*rand(.35,1.0),Z=-.35;
 b.add(model(k=>{
  k.box(0x4c3d30,0,0,-1.35,60,30,.2,{r:0});
  for(let i=-8;i<=8;i++){k.box(i%2?0xa98a63:0x957753,0,i*.44,-1.12,3.5,.32,.07,{r:.01});for(let q=0;q<3;q++)k.ball(0xd3cabb,rand(-1.5,1.5),i*.44+.22,-1.08,rand(.07,.17),{sy:.5,sx:rand(1,2)});}
  for(const x of [-1,1]){k.box(tone.stud,x*(W+.36),0,-.6,.62,16,1.2,{r:.03});for(let q=0;q<4;q++)k.box(0xc09355,x*(W+.36)-.2+q*.13,0,.004,.016,16,.004,{r:0});k.box(tone.drywall,x*(W+7.0),0,-.35,12.2,30,.7,{r:0});}
  for(const x of [-1,1])k.box(tone.oak,x*(.26+1.0),TOP+.42,-.6,2.0,.46,1.2,{r:.02});
  // One block across the bay to slow a fire down, and one hole to make up for it.
  const L=gx-.27+W,R=W-gx-.27;k.box(0xc79d62,-W+L/2,BLOCK,-.6,L,.42,1.15,{r:.02});k.box(0xc79d62,W-R/2,BLOCK,-.6,R,.42,1.15,{r:.02});k.ring(0x8a6335,gx,BLOCK+.21,-.35,.27,.03,{rx:half});
  k.box(0x4d86c2,0,-2.95,-.45,1.5,.8,.8,{r:.06});k.box(0x17273a,0,-2.6,-.4,1.2,.14,.6,{r:.02});
  // Old insulation, a pipe and the nails that missed.
  k.ball(tone.pink,-W+.25,-2.35,-.75,.42,{sy:.8});k.ball(tone.pink,W-.2,-2.5,-.8,.5,{sy:.7});k.rod(0x9a6a43,W-.24,0,-.95,.11,14);for(let q=0;q<5;q++)k.rod(0x9098a0,rand(-1.3,1.3),pick([1.2,-.6,1.9,-1.4]),-.9,.018,.4,{rx:half,f:'metal'});
 }));
 // Spider webs in the top corners.
 b.add(model(k=>{for(const x of [-1,1])for(let q=0;q<4;q++)k.pipe(0xd9dde0,[[x*(W+.02),TOP-.1-q*.2,-.3],[x*(W-.12-q*.09),TOP-.02-q*.09,-.3],[x*(W-.2-q*.2),TOP+.18,-.3]],.007,{n:4});}));
 const jacket=new Wire('white',.075,0),jacket2=new Wire('white',.075,0),loop=new T.Mesh(new T.TorusGeometry(.21,.075,10,24),new T.MeshStandardMaterial({color:0xf2c230,roughness:.5}));
 for(const w of [jacket,jacket2]){((w.group.children[0] as T.Mesh).material as T.MeshStandardMaterial).color.setHex(0xf2c230);b.root.add(w.group);}b.root.add(loop);
 const steel=new T.MeshStandardMaterial({color:0xcfd6dc,roughness:.28,metalness:.8}),tapes=[new Tube(26,7),new Tube(26,7)],tapeMesh=tapes.map(t=>{const m=new T.Mesh(t.geo,steel);m.castShadow=true;b.root.add(m);return m;});
 const hook=new T.Mesh(new T.TorusGeometry(.13,.034,8,20,4.3),steel);hook.castShadow=true;b.root.add(hook);
 const tip=v(0,TOP-.5,Z),vel=v(0,0,0),root=v(0,TOP+.35,Z),hole=v(gx,BLOCK,Z),foot=v(0,-2.7,Z);
 const upper=new Rope(root,tip,1.03,9,-9),lower=new Rope(hole,tip,1.03,9,-9),cordA=new Rope(foot,v(0,-1.9,Z),1.18,9,-9),cordB=new Rope(hole,v(gx,1,Z),1.1,9,-9);
 const prize=e.loot?{id:e.loot,m:relic(e.loot),home:v(-Math.sign(gx)*rand(.75,1.2),Math.random()<.5?rand(1.35,2.0):rand(-1.2,-.5),Z),got:false}:null;if(prize){prize.m.position.copy(prize.home);b.root.add(prize.m);}
 const watcher=eyes();watcher.g.position.set(Math.sign(gx)*1.2,-2.05,-.6);b.root.add(watcher.g);
 const ring=new T.Mesh(new T.RingGeometry(.30,.36,36),glow(blue,.9));ring.renderOrder=20;b.root.add(ring);
 let phase:'down'|'up'|'done'='down',off:Pt|null=null,want:Pt={x:0,y:TOP-.5},score=1,slips=0,scraped=0,found:string|undefined,carrying=false,t0=0;
 const loopAt=()=>({x:.72*Math.sin(t0*.85)+.22*Math.sin(t0*1.9),y:-1.72+.10*Math.sin(t0*1.4)}),below=()=>tip.y<BLOCK;
 const run:Run={hint:'Lower the hook through the hole in the block',parts:[0,3],over:null,focus:{x:0,y:TOP-.5},
  cue(){
   const from={x:tip.x,y:tip.y},l=loopAt();if(phase==='done')return null;
   if(phase==='up'||carrying)return {from,via:[...(below()?[{x:gx,y:BLOCK-.75},{x:gx,y:BLOCK+.75}]:[]),{x:gx*.4,y:1.9},{x:0,y:TOP-.25}],slow:true};
   return {from,via:[...(below()?[]:[{x:gx,y:BLOCK+.75},{x:gx,y:BLOCK-.75}]),l],slow:true};
  },
  down(p){off={x:tip.x-p.x,y:tip.y-p.y};want={x:tip.x,y:tip.y};if(near(p,watcher.g.position,.4)){b.sfx('squeak',1.6);b.pop('It blinked first.',true,p);}},
  move(p){if(off)want={x:p.x+off.x,y:p.y+off.y};},up(){off=null;b.rest();},
  tick(dt,t){
   t0+=dt;const tgt=off?want:{x:tip.x*.4,y:tip.y},l=loopAt();
   for(let q=Math.ceil(dt/.008),h=dt/q,i=0;i<q&&phase!=='done';i++){
    // The hook has weight. It trails your hand and swings past where you stop.
    vel.x+=((tgt.x-tip.x)*(off?95:9)-vel.x*(off?8.5:1.3))*h;vel.y+=((tgt.y-tip.y)*95-vel.y*13)*h;
    const was=tip.y;tip.x+=vel.x*h;tip.y+=vel.y*h;
    if(Math.abs(tip.x)>W-.12){tip.x=clamp(tip.x,-W+.12,W-.12);vel.x*=-.35;}
    if(tip.y>TOP-.12){tip.y=TOP-.12;vel.y=0;}if(tip.y<-2.45){tip.y=-2.45;vel.y=0;}
    const lo=BLOCK-.33,hi=BLOCK+.33;
    if(Math.abs(tip.x-gx)>.19){if(was>=hi&&tip.y<hi){tip.y=hi;if(vel.y<-1.2){b.sfx('tick',.8);scraped++;}vel.y*=-.25;}else if(was<=lo&&tip.y>lo){tip.y=lo;if(vel.y>1.2)b.sfx('tick',.8);vel.y*=-.25;}}
    if(tip.y>lo&&tip.y<hi){tip.x=clamp(tip.x,gx-.18,gx+.18);}
   }
   const under=below(),at={x:tip.x,y:tip.y};run.focus=at;
   upper.step(dt,root,under?hole:tip);if(under)lower.step(dt,hole,tip);else for(const p of lower.pts)p.copy(hole);
   tapes[0].lay(new T.CatmullRomCurve3(upper.pts),0,1,.032);tapeMesh[1].visible=under;if(under)tapes[1].lay(new T.CatmullRomCurve3(lower.pts),0,1,.032);
   hook.position.set(tip.x,tip.y-.12,Z);hook.rotation.set(0,0,2.5+clamp(-vel.x*.12,-.7,.7));
   if(phase==='down'&&under&&run.parts[0]===0){run.parts=[1,3];b.sfx('good');run.hint='Now hook the loop';}
   if(prize&&!prize.got){
    if(!carrying&&phase==='down'){prize.m.position.set(prize.home.x,prize.home.y+.04*Math.sin(t*2),Z);prize.m.rotation.set(0,.5*Math.sin(t*.9),.15*Math.sin(t*1.3));
     if(near(at,prize.home,.30)){carrying=true;b.sfx('snap');b.pop('You snagged something. Pull it up!',true,at);run.hint='Pull it up and see';}}
    if(carrying){prize.m.position.set(tip.x,tip.y-.30,Z+.1);prize.m.rotation.z=clamp(-vel.x*.2,-.8,.8);if(tip.y>TOP-.45){const it=lootOf(prize.id)!;carrying=false;prize.got=true;found=prize.id;b.sfx('coin');b.sfx('great');b.burst(tip.x,tip.y-.3,'confetti',22);b.pop(it.name+'. '+it.text,true,{x:0,y:1.1});run.hint='Keeper! Now go get that cable';
      const m=prize.m,x=m.position.x;b.tween(.8,k=>{m.position.set(lerp(x,0,k),TOP-.75-.2*k,Z+1.4*k);m.scale.setScalar(1+1.1*k);m.rotation.y=k*5;},()=>b.after(1.1,()=>{m.visible=false;}));}}
   }
   if(phase==='down'&&!carrying&&near({x:tip.x,y:tip.y-.15},l,.27)){phase='up';b.sfx('click');b.sfx('good');b.shake=.4;b.pop('Fish on!',true,at);run.hint='Pull it up. Gently, or it slips.';run.parts=[2,3];}
   if(phase==='up'){
    const pull=off?Math.hypot(want.x-tip.x,want.y-tip.y):0;
    if(pull>1.45+.3*slips){phase='down';slips++;score-=.08;off=null;b.sfx('zip',.7);b.pop(pick(['It slipped off. Gently this time.','And it’s gone. Easy on the pull.','You felt that one in your soul.']),false,at);run.hint='Hook the loop again';run.parts=[1,3];}
    else if(tip.y>TOP-.42){phase='done';run.parts=[3,3];b.rest();b.sfx('great');b.shake=.4;b.burst(0,TOP-.4,'confetti',26);b.pop(slips?'Got it. Tell nobody how long that took.':'First try. Tell everybody.',true,{x:0,y:1.6});b.after(1.25,()=>{run.over={score:clamp(score-Math.min(.1,Math.max(0,scraped-3)*.02),.2,1),faults:[],loot:found};});}
   }
   const held=phase!=='down',end=held?v(tip.x,tip.y-.3,Z):v(l.x,l.y,Z),over=end.y>BLOCK;
   loop.position.set(end.x,end.y-(held?.12:0),Z+.02);loop.rotation.z=held?0:.2*Math.sin(t0*1.7);
   cordA.step(dt,foot,over?hole:v(end.x,end.y-.24,Z));jacket.set(cordA.pts);jacket2.group.visible=over;if(over){cordB.step(dt,hole,v(end.x,end.y-.3,Z));jacket2.set(cordB.pts);}else for(const p of cordB.pts)p.copy(hole);
   const g:Pt|null=phase==='done'?null:phase==='up'||carrying?(under?{x:gx,y:BLOCK}:{x:0,y:TOP-.2}):under?l:{x:gx,y:BLOCK+.1};ring.visible=!!g;if(g){ring.position.set(g.x,g.y,.3);ring.scale.setScalar((phase==='down'&&under?.95:1)*(1+.1*Math.sin(t*6)));}
   watcher.tick(dt,t,at);if(off)b.reach(tip.x*.3+.2,TOP+.25,.4);
  }};
 return run;
};

// ------------------------------------------------------------------ cross the attic
const yelps=['“Is that... a LEG?”','“The ceiling just grew a foot!”','“Nice boots!”','“That wasn’t on the estimate!”','“Should I get a broom?”','“Wave if you’re okay!”'];
export const attic:Make=(b,s,e)=>{
 b.frame(4.5,6.1,0,.2);b.backdrop(false);b.power=.30;const N=s.n??8,K=1.28,yard=new T.Group();yard.scale.setScalar(K);yard.rotation.x=.36;b.root.add(yard);
 const xs=[0];while(xs.length<N)xs.push(xs[xs.length-1]+(xs.length<3?rand(.95,1.25):rand(.92,1.92)));const last=xs[N-1],wide=.19;
 yard.add(model(k=>{
  // What the ceiling is made of, from above: wood you can stand on, and pink clouds you can't.
  const beam=(x:number)=>{k.box(tone.stud,x,-.21,-.4,wide*2,.42,5.4,{r:.03});for(let q=0;q<3;q++)k.box(0xbd9054,x-.1+q*.1,.002,-.4,.014,.004,5.3,{r:0});};
  for(const x of [-2.4,-1.2,...xs,last+1.1,last+2.3,last+3.5])beam(x);
  const all=[-2.4,-1.2,...xs,last+1.1,last+2.3,last+3.5];for(let i=1;i<all.length;i++){const a=all[i-1]+wide,z=all[i]-wide,w=z-a,m=(a+z)/2;for(let q=0;q<4;q++)k.ball(q%2?0xf29dc0:tone.pink,m+rand(-.05,.05),-.30,-2.4+q*1.3+rand(-.2,.2),.5,{sx:w*1.04,sy:.34+rand(0,.12),sz:1.5});}
  // The roof, going up into the dark.
  for(let x=-3;x<last+5;x+=1.3)k.box(0x7a5836,x,1.5,-2.9,.2,5.2,.3,{rx:-.32,r:.02});for(let i=0;i<9;i++)k.box(i%2?0x5b4129:0x513a25,last/2,-.6+i*.62,-3.5+i*.0,last+14,.58,.1,{rx:-.32,r:.01});
  // Everything the family couldn't throw away.
  const boxAt=(x:number,c:number)=>{k.box(c,x,.22,-2.0,.8,.5,.6,{r:.02});k.box(0xe9d6ad,x,.475,-2.0,.12,.006,.61,{r:0});};boxAt(xs[1]+.2,0xc79a63);boxAt(xs[3],0xb98a55);k.box(0xc79a63,xs[1]+.3,.68,-2.05,.55,.4,.5,{r:.02,ry:.3});
  k.rod(tone.green,xs[4]+.1,.55,-2.1,.5,1.3,{top:.03});k.ball(tone.red,xs[4]-.12,.45,-1.7,.06);k.ball(tone.yellow,xs[4]+.3,.3,-1.72,.06);k.ball(tone.blue,xs[4]+.12,.75,-1.85,.06);
  k.ring(0x8b6a4a,xs[Math.min(5,N-2)],.55,-2.1,.34,.03,{});for(let q=0;q<6;q++)k.rod(0x8b6a4a,xs[Math.min(5,N-2)],.55,-2.1,.012,.66,{rz:q*Math.PI/6});
 }));
 // Where you're going: one old junction box with Larry's fingerprints on it.
 yard.add(model(k=>{k.box(tone.steel,last+.42,.32,-1.0,.5,.5,.2,{r:.03,f:'metal'});k.ball(tone.pink,last+.42,.62,-.95,.2,{sx:1.3});k.ring(0xe06d9f,last+.42,.62,-.95,.2,.02,{rx:half});k.pipe(tone.yellow,[[last+.42,.55,-1.0],[last+.9,.9,-1.4],[last+1.6,.5,-2.2]],.035);k.pipe(tone.white,[[last+.3,.55,-1.0],[last-.1,1.1,-1.6],[last-.6,.7,-2.4]],.035);}));
 const who=new Person(e.look),R=who.root;R.rotation.y=half;yard.add(R);b.tidy.push(()=>who.dispose());
 const pal=new T.Group();pal.add(model(k=>{k.ball(0x8d8a88,0,.24,0,.24,{sx:1.15});k.ball(0x9a9795,-.22,.46,0,.17);k.ball(0x2a2829,-.33,.47,.0,.13,{sx:.5,sy:.55,sz:1.25});k.ball(tone.white,-.36,.42,0,.07,{sx:1.1});k.ball(0x1b1b1d,-.43,.43,0,.03);for(const z of [-.1,.1])k.ball(0x7d7a78,-.18,.61,z,.05);for(let q=0;q<5;q++)k.ball(q%2?0x2a2829:0x9a9795,.28+q*.11,.24+q*.07,0,.12-.008*q);}));
 const stare=eyes();stare.g.position.set(-.40,.51,.0);stare.g.rotation.y=-half+.5;stare.g.scale.setScalar(.42);pal.add(stare.g);pal.position.set(last+.05,0,-.2);yard.add(pal);
 const gem=e.loot?{id:e.loot,i:2+Math.floor(Math.random()*Math.max(1,N-4)),m:relic(e.loot),got:false}:null;if(gem){gem.m.position.set(xs[gem.i],.42,.0);yard.add(gem.m);}
 const spot=new T.Mesh(new T.RingGeometry(.15,.21,30).rotateX(-half),glow(0xffffff,.95));spot.renderOrder=20;const dots=Array.from({length:9},()=>{const m=new T.Mesh(new T.SphereGeometry(.035,8,6),glow(0xffffff,.9));m.renderOrder=20;yard.add(m);return m;});yard.add(spot);
 // The view from the living room.
 const below=new T.Group();b.add(below,-.98,1.92,2.2);below.scale.setScalar(.001);
 {const disc=(r:number,c:number,z:number)=>{const m=new T.Mesh(new T.CircleGeometry(r,48),new T.MeshBasicMaterial({color:c}));m.position.z=z;below.add(m);};disc(.86,0xffffff,0);disc(.80,0xbcd6e0,.01);}
 const leg=new T.Group();below.add(model(k=>{k.box(0xf4f1ea,0,.46,.05,1.30,.34,.06,{r:0,f:'glow'});for(let q=0;q<7;q++)k.box(0xcfc8ba,-.3+q*.1,.26+.05*(q%2),.09,.1,.12,.03,{rz:q,r:0,f:'glow'});}),leg);leg.add(model(k=>{k.rod(0x34445f,0,-.16,.16,.10,.42,{f:'glow'});k.box(0x8f5a34,.05,-.44,.18,.30,.16,.17,{r:.05,f:'glow'});k.box(0x26282c,.05,-.53,.18,.32,.04,.18,{r:.01,f:'glow'});}));leg.position.y=.34;
 let phase:'stand'|'charge'|'air'|'through'|'done'='stand',i=0,x=0,y=0,k=0,rate=1,from=0,to=0,T0=0,dur=.5,high=.5,combo=0,falls=0,score=1,seen=0,look=0,found:string|undefined;const faults:string[]=[],REACH=2.35;
 const dist=(q:number)=>{const c=(q*1.5)%(2*(REACH-.3));return .3+(c>REACH-.3?2*(REACH-.3)-c:c);};
 const run:Run={hint:'Hold to aim, let go to hop. Only step on wood.',parts:[0,N-1],over:null,focus:{x:0,y:0},
  gauge:()=>phase==='charge'?dist(k):0,
  cue(){return phase==='stand'||phase==='charge'?{from:{x:0,y:-1.9},hold:Math.max(.01,(xs[Math.min(N-1,i+1)]-x-.3)/1.5)}:null;},
  down(){if(phase!=='stand')return;phase='charge';k=0;},move(){},
  up(){
   if(phase!=='charge')return;const d=dist(k);from=x;to=x+d;T0=0;dur=.40+.10*d;high=.42+.20*d;phase='air';b.sfx('whoosh',1.3);who.squat=0;
  },
  tick(dt,t){
   let air=-1;
   if(phase==='charge'){k+=dt;who.squat=Math.min(1,.35+k*.9);if(Math.floor(k*9)!==Math.floor((k-dt)*9))b.sfx('tick',.8+dist(k)*.35);}
   else if(phase!=='air')who.squat*=Math.exp(-dt*12);
   if(phase==='air'){T0+=dt;const q=Math.min(1,T0/dur);x=lerp(from,to,q);y=high*4*q*(1-q);air=q;if(q>=1)touch();}
   R.position.set(x,y,0);who.update(t,dt,0,air);
   const aim=phase==='charge'?x+dist(k):null;spot.visible=aim!==null;dots.forEach((m,q)=>{m.visible=aim!==null;if(aim!==null){const u=(q+1)/10,d=aim-x;m.position.set(x+d*u,.05+(.42+.2*d)*4*u*(1-u),0);}});
   if(aim!==null){const wood=xs.some(q=>Math.abs(q-aim)<wide+(falls>2?.12:.06));spot.position.set(aim,.03,0);(spot.material as T.MeshBasicMaterial).color.setHex(wood?0x5fc3ff:0xffffff);spot.scale.setScalar(wood?1.25:1);}
   look+=((x+.72)-look)*(1-Math.exp(-dt*5));yard.position.set(-look*K,-1.45,0);run.focus={x:(x-look)*K+.5,y:-.3};
   if(gem&&!gem.got){gem.m.position.y=.44+.06*Math.sin(t*2.4);gem.m.rotation.y=t*1.4;}
   // The locals keep an eye on you until you get too close.
   if(seen<1&&i>=N-3&&phase!=='air'){seen=1;b.sfx('squeak',.8);b.pop('You have been noticed.',true,{x:.9,y:1.6});}
   if(seen===1&&i>=N-2&&phase!=='air'){seen=2;const px=pal.position.x;b.sfx('squeak',1.4);b.tween(.9,q=>{pal.position.set(px+q*3.2,.32*Math.abs(Math.sin(q*14)),-.2-q*1.6);pal.rotation.y=Math.PI*Math.min(1,q*5);});}
   stare.tick(dt,t,{x:-3,y:0});leg.rotation.z=.22*Math.sin(t*9);
  }};
 function touch(){
  y=0;let j=0;xs.forEach((q,n)=>{if(Math.abs(q-x)<Math.abs(xs[j]-x))j=n;});const d=Math.abs(xs[j]-x);
  // After a few falls the boots get a little smarter.
  if(d<wide+(falls>2?.17:.10)){
   x=lerp(x,xs[j],.55);b.burst((x-look)*K,-1.3,'wood',6);
   if(j>i){
    i=j;run.parts=[i,N-1];if(d<.085){combo++;b.sfx('good',Math.min(1.6,1+combo*.08));b.pop(combo>2?combo+' dead centers!':'Dead center!',true,{x:(x-look)*K,y:1.0});}else{combo=0;b.sfx('thud',1.2);}
    if(gem&&!gem.got&&gem.i===i){gem.got=true;found=gem.id;const it=lootOf(gem.id)!,m=gem.m;b.sfx('coin');b.sfx('great');b.pop(it.name+'. '+it.text,true,{x:0,y:2.1});b.tween(.7,q=>{m.position.y=.44+q*1.5;m.rotation.y=q*9;m.scale.setScalar(1-.7*q);},()=>{m.visible=false;});}
   }else b.sfx('thud',1.3);
   if(i>=N-1){phase='done';who.play('cheer','happy');b.sfx('great');b.pop(falls?'Made it. The ceiling almost did too.':'Not one hole in the ceiling. A legend.',true,{x:0,y:2.0});b.burst(.4,.4,'confetti',26);b.after(1.6,()=>{run.over={score:clamp(score,.15,1),faults,loot:found};});}
   else{phase='stand';if(run.parts[0]===1)run.hint='Longer hold, longer hop';}
   return;
  }
  // CRUNCH.
  phase='through';combo=0;falls++;score-=.14;if(falls>1&&!faults.includes('ceiling'))faults.push('ceiling');
  who.play('zap','wow');b.shake=1.5;b.sfx('snap',.7);b.sfx('thud',.7);b.sfx('bad');b.burst((x-look)*K,-1.4,'dust',26);const x0=x;b.tween(.12,q=>{y=-.62*q;});b.pop(pick(yelps),false,{x:-.35,y:.92});
  b.tween(.22,q=>below.scale.setScalar(Math.max(.001,q)));b.after(.55,()=>{who.play('none','sad');});
  b.after(1.7,()=>{b.tween(.2,q=>below.scale.setScalar(Math.max(.001,1-q)));b.tween(.45,q=>{x=lerp(x0,xs[i],q);y=lerp(-.62,0,q)+.5*Math.sin(Math.PI*q);},()=>{y=0;x=xs[i];who.play('none','calm');phase='stand';run.hint='Wood holds you. Pink does not.';});});
 }
 return run;
};
void Batch;
