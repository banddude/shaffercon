// The hands-on work. Each step builds its objects on the bench, reads drags,
// taps and holds, and reports how well it went and what an inspector would say.
import * as T from 'three';
import {lettering,model,tone,Batch} from '../site/clay';
import {Rope} from './rope';
import {attic,fish} from './dark';
import {near,type Bench,type Cue,type Env,type Make,type Pt,type Result,type Run} from './bench';
import {breaker,bulb,connector,device,insulation,lock,meter,plugTester,probeTip,screw,stripper,threeWay,throwTo,v,Wire,type Hue,type Pole,type Screw} from './parts';
import type {Step} from '../company/jobs';

const half=Math.PI/2,{clamp,lerp}=T.MathUtils;
const pick=<X>(a:readonly X[],r=Math.random())=>a[Math.floor(r*a.length)%a.length];
const shuffle=<X>(a:X[])=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const glow=(c:number,o=1)=>{const m=new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,toneMapped:false,depthTest:false});return m;};
const blue=0x2b7fbd;
/** Pulsing ring that marks where something goes. */
function ring(b:Bench,r=.3,c=0xffffff){const m=new T.Mesh(new T.RingGeometry(r*.84,r,36),glow(c,.95));m.renderOrder=20;m.visible=false;b.root.add(m);return Object.assign(m,{put:(p:Pt|null,z=.45)=>{m.visible=!!p;if(p)m.position.set(p.x,p.y,z);},beat:(t:number)=>m.scale.setScalar(1+.12*Math.sin(t*6))});}
/** Hold to tighten, let go in the band. */
class Torque{
 private g=new T.Group();private needle:T.Mesh;k=0;on=false;private at:Pt|null=null;
 readonly band:[number,number];
 constructor(private b:Bench,wide:boolean,r=.46){
  this.band=wide?[.48,.91]:[.55,.85];
  const arc=(a:number,z:number,c:number,w:number)=>{const m=new T.Mesh(new T.RingGeometry(r-w,r,48,1,half-z*2*Math.PI,(z-a)*2*Math.PI),glow(c));m.renderOrder=21;this.g.add(m);};
  arc(0,1,0x1b1d21,.11);arc(this.band[0],this.band[1],blue,.11);
  this.needle=new T.Mesh(new T.PlaneGeometry(.07,.24),glow(0xffffff));this.needle.geometry.translate(0,r-.055,0);this.needle.renderOrder=22;this.g.add(this.needle);this.g.visible=false;b.root.add(this.g);
 }
 begin(at:Pt,k=0){this.at=at;this.k=k;this.on=true;this.g.position.set(at.x,at.y,.6);this.g.visible=true;}
 tick(dt:number){
  if(!this.on)return null;
  const old=Math.floor(this.k*14);this.k+=dt*(.42+this.k*.55);
  if(Math.floor(this.k*14)!==old)this.b.sfx('ratchet',.8+this.k*.5);
  this.needle.rotation.z=-this.k*2*Math.PI;
  if(this.at)this.b.reach(this.at.x,this.at.y,.22,0,this.k*16);
  if(this.k>=1){this.on=false;this.g.visible=false;return 'crushed' as const;}
  return null;
 }
 end(){if(!this.on)return null;this.on=false;this.g.visible=false;const [a,z]=this.band;return this.k<a?'loose' as const:this.k<=z?'good' as const:'crushed' as const;}
}
type End={wire:Wire;root:T.Vector3;at:T.Vector3;home:T.Vector3;hue:Hue;spot:string|null;vel:T.Vector3;rope:Rope;free:boolean};
/** One loose wire. Its tip waits at home, follows your finger and stays on whatever screw it lands on. */
function loose(b:Bench,hue:Hue,root:T.Vector3,home:T.Vector3,r=.06,slack=1.10):End{
 const wire=new Wire(hue,r),e:End={wire,root,at:home.clone(),home,hue,spot:null,vel:v(0,0,0),rope:new Rope(root,home,slack),free:true};b.root.add(wire.group);
 for(let i=0;i<40;i++)e.rope.step(1/60,root,home);wire.set(e.rope.pts);
 b.ropes.push(dt=>{if(e.free){e.rope.step(dt,e.root,e.at);wire.set(e.rope.pts);}});return e;
}
/** Let go of a tip and it bounces back to where it hangs. */
const spring=(e:End,to:T.Vector3,dt:number)=>{
 for(let n=Math.ceil(dt/.012),h=dt/n,i=0;i<n;i++){e.vel.x+=((to.x-e.at.x)*120-e.vel.x*6.2)*h;e.vel.y+=((to.y-e.at.y)*120-e.vel.y*6.2)*h;e.vel.z+=((to.z-e.at.z)*120-e.vel.z*9)*h;e.at.addScaledVector(e.vel,h);}
 if(e.at.z<.12){e.at.z=.12;e.vel.z=Math.abs(e.vel.z)*.4;}
};
const mid=(a:Pt,b:Pt)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const hueName:Record<Hue,string>={black:'black',white:'white',bare:'bare',red:'red',green:'green',blue:'blue'};

// ------------------------------------------------------------------ lock out the circuit
const decoys=['KITCHEN?','NOT KITCHEN','DO NOT TOUCH','???','OLD FRIDGE','TODD’S ROOM','JACUZZI (LOL)','PORCH','ASK DAD','AC','BEDROOM 2','BEDROOM 3-ISH','DOORBELL','SPARE','ALSO SPARE','GOOD LUCK'];
const oops=['“Hey! I was on a call!”','“The fish tank! FEED THEM LIGHT!”','“My show!”','“Who turned off the fridge?”','“I was about to beat that level!”','“...hello? Is it night?”'];
const lockout:Make=(b,s,e)=>{
 b.backdrop(true,-.52);b.frame(4.3,6.75,0,.05);
 const whole=s.circuit==='MAIN',name=s.circuit??'CIRCUIT',rows=5,poles:{p:Pole;x:number;y:number;label:string}[]=[];
 b.add(model(m=>{m.box(tone.steel,0,-.25,-.3,4.0,6.0,.4,{r:.08});m.box(0x9aa3ad,0,-.25,-.08,3.7,5.7,.04,{r:.05});m.box(tone.coal,0,-.65,-.04,3.1,3.0,.05,{r:.04});}));
 // The right breaker is not always the one with the right label.
 const target=whole?-1:Math.floor(Math.random()*10),lies=!whole&&Math.random()<.4;let decoy=target;while(decoy===target)decoy=Math.floor(Math.random()*10);
 const names=shuffle([...decoys]);
 for(let i=0;i<10;i++){
  const x=i%2?.78:-.78,y=.55-Math.floor(i/2)*.58,p=breaker(pick([15,20,20,15]),1);p.on=true;throwTo(p,1);
  b.add(p.group,x,y,.05);if(i%2){p.group.rotation.z=Math.PI;p.num.rotation.z=Math.PI;}p.group.scale.setScalar(.94);
  const label=whole?names[i]:i===target?(lies?names[i]:name):i===decoy&&lies?name+' (?)':names[i];
  const tag=lettering(label,.98,.27,{fg:'#1b1d21',bg:'#f7f5ef',weight:700,size:.6});b.add(tag,x+(i%2?.02:-.02),y-.0,.44);tag.position.y=y+.285;tag.scale.setScalar(.86);
  poles.push({p,x,y,label});
 }
 const main=breaker(100,2);main.on=true;main.group.scale.setScalar(1.12);main.group.rotation.z=half;main.num.rotation.z=-half;throwTo(main,1);b.add(main.group,0,1.72,.05);b.add(lettering('MAIN',.7,.24,{fg:'#fff',bg:'#1b1d21',radius:.2}),.95,1.72,.1);
 const lamp=bulb();b.add(lamp.group,-1.55,3.0,.4);lamp.group.scale.setScalar(.62);lamp.set(1);
 const m=meter();b.add(m.group,1.35,-3.0,.5);m.group.scale.setScalar(.5);m.group.visible=false;
 const tip=probeTip(tone.red);b.add(tip,1.2,-3.2,.8);tip.visible=false;tip.rotation.z=-.5;tip.scale.setScalar(.75);
 const live={x:-1.62,y:-2.62},pad=new T.Group();b.add(pad,live.x,live.y,.1);pad.add(model(k=>{k.box(tone.white,0,0,0,.74,.74,.16,{r:.1});k.rod(tone.brass,0,.02,.1,.13,.08,{rx:half,f:'metal'});}));const sign=lettering('KNOWN LIVE',1.2,.24,{fg:'#fff',bg:'#1b1d21',radius:.3});sign.position.set(.12,-.54,.1);pad.add(sign);pad.visible=false;
 const l=lock();l.scale.setScalar(.72);b.add(l,1.5,2.75,.6);l.visible=false;
 const mark=ring(b,.36,blue),hot:Pt=whole?{x:0,y:1.72}:{x:poles[target].x,y:poles[target].y};
 let phase:'find'|'lock'|'test'='find',wrong=0,drag=false,order='',reading=0,t0=0;
 const lug={x:hot.x+(hot.x>0?.52:-.52),y:hot.y};
 const flip=(p:Pole,on:boolean)=>{p.on=on;b.tween(.12,k=>throwTo(p,on?k:1-k));b.sfx('clunk',on?1.05:.9);};
 const over=(ok:boolean)=>{run.over={score:clamp(1-wrong*.10-(ok?0:.35),.2,1),faults:ok?[]:['untested']};};
 const probe=(what:'L'|'C')=>{
  if(order.endsWith(what))return;order+=what;const volts=what==='L'?120.4:0;reading=volts;
  b.sfx(what==='L'?'beep':'tick');m.read(volts?volts.toFixed(1)+' V':'0.0 V',!!volts);
  if(what==='L')b.pop(order==='L'?'Tester works. 120 volts.':'Still works. So that zero was real.',true,live);
  else b.pop(order==='C'?'Zero. But does the tester even work?':'Zero volts. Dead.',true,lug);
  if(order.endsWith('LCL')){run.button=null;b.sfx('great');b.after(.9,()=>over(true));}
  else if(what==='C'){run.button={label:'Good enough',press:()=>{b.pop('A dead tester reads zero too. Always check it again.',false);over(false);}};}
  run.hint=order.endsWith('LC')?'Now the live one again. Prove the tester still works.':order.endsWith('L')?'Now test the circuit you locked':'Start with something you know is live';
 };
 const run:Run={hint:whole?'Shut off the main breaker':'Find the breaker that turns off this light. Labels lie.',parts:[0,3],over:null,focus:{x:0,y:0},
  cue(){if(phase==='find')return {from:hot};if(phase==='lock')return {from:{x:l.position.x,y:l.position.y-.1},to:hot};return {from:{x:tip.position.x,y:tip.position.y},to:order.endsWith('L')?lug:live};},
  down(p){
   if(phase==='find'){
    if(near(p,{x:0,y:1.72},.62)&&Math.abs(p.x)<.6){
     if(whole){flip(main,false);success();}else{b.pop('That’s the whole house. Let’s keep the fridge happy.',false,p);b.sfx('bad');}
     return;
    }
    const i=poles.findIndex(q=>Math.abs(p.x-q.x)<.72&&Math.abs(p.y-q.y)<.29);if(i<0)return;const q=poles[i];
    b.reach(q.x+.1,q.y,.5);if(!q.p.on)return;flip(q.p,false);
    if(i===target)success();
    else{wrong++;b.pop(pick(oops),false,{x:0,y:q.y+.4});b.sfx('bad');b.after(.7,()=>flip(q.p,true));if(wrong>=2)mark.put(hot);}
   }else if(phase==='lock')drag=near(p,{x:l.position.x,y:l.position.y-.1},.8);
   else drag=near(p,{x:tip.position.x,y:tip.position.y+.3},.95);
  },
  move(p){if(!drag)return;if(phase==='lock'){l.position.set(p.x,p.y+.25,.8);b.reach(p.x,p.y+.2,1);}else{tip.position.set(p.x,p.y+.25,.8);b.reach(p.x+.35,p.y+.8,1);
    if(near(tip.position,live,.36))probe('L');else if(near(tip.position,lug,.34))probe('C');}},
  up(){if(!drag)return;drag=false;b.rest();
   if(phase==='lock'){if(near({x:l.position.x,y:l.position.y-.1},hot,.62)){l.position.set(hot.x+(whole?0:hot.x>0?-.12:.12),hot.y-.02,.42);b.sfx('snap');phase='test';run.parts=[2,3];mark.put(null);m.group.visible=tip.visible=pad.visible=true;m.read('---');run.hint='Live, dead, live. Start with something you know is live.';tip.position.set(.9,-2.9,.8);t0=1;}
    else b.tween(.25,k=>l.position.set(lerp(l.position.x,1.5,k),lerp(l.position.y,2.75,k),.6));}
  },
  tick(dt,t){mark.beat(t);if(t0&&reading)m.read((reading+Math.sin(t*9)*.15).toFixed(1)+' V',true);if(phase==='test')tip.rotation.z=-.5+.03*Math.sin(t*3);void dt;}};
 function success(){
  b.tween(.18,k=>lamp.set(1-k));b.power=0;b.sfx('good');b.pop(whole?'Everything’s off.':lies?'Found it. That label was a lie.':'Light’s out. That’s the one.',true,{x:0,y:2.3});phase='lock';run.parts=[1,3];run.hint='Hang your lock on it';l.visible=true;mark.put(hot);
 }
 if(e.tala&&!whole)b.after(1.2,()=>mark.put(hot));
 return run;
};

// ------------------------------------------------------------------ meter readings
const probe:Make=(b,s,e)=>{
 b.frame(3.6,6.7,0,-.1);
 const big=s.volts===240,ev=s.spot==='wall'&&s.volts===240&&s.device==='ev';
 const d=device(big?(ev?'ev':'dryer'):'old');b.add(d.group,0,-.75,.1);d.group.scale.setScalar(big?.95:1.18);
 if(!big)b.add(model(k=>{k.box(0x4a5a6a,0,-.75,-.3,1.9,2.9,.5,{r:.08});}));
 const m=meter();b.add(m.group,0,2.45,.3);m.group.scale.setScalar(.82);
 const k=d.group.scale.x,at=(id:string)=>{const q=d.slots.find(x=>x.id===id)!;return {x:q.x*k,y:-.75+q.y*k};};
 const has=(id:string)=>d.slots.some(q=>q.id===id);
 const pairs:[string,string,number,string][]=big?[['x','y',240.6,'Hot to hot: 240'],...(has('neutral')?[['x','neutral',120.3,'One hot to neutral: 120'] as [string,string,number,string],['y','neutral',120.3,'Other hot to neutral: 120'] as [string,string,number,string]]:[['x','ground',120.3,'One hot to ground: 120'] as [string,string,number,string],['y','ground',120.3,'Other hot to ground: 120'] as [string,string,number,string]])]
  :[['hot','neutral',0,'Hot to neutral: nothing'],['hot','ground',0,'Hot to ground: nothing'],['neutral','ground',0,'Neutral to ground: nothing']];
 const red=probeTip(tone.red),black=probeTip(tone.black);b.add(red,.55,-3.1,.7);b.add(black,-.55,-3.1,.7);red.scale.setScalar(.8);black.scale.setScalar(.8);
 const leads:Rope[]=[],wires=[new Wire('red',.045,0),new Wire('black',.045,0)];wires.forEach(w=>b.root.add(w.group));
 const a=ring(b,.17,blue),z=ring(b,.17,blue);let i=0,drag=false,hold=0;const home={x:0,y:-3.15};let pos={...home};
 const goal=()=>{const q=pairs[i];return q?mid(at(q[0]),at(q[1])):home;};
 const run:Run={hint:'Drag the probes to the marked spots',parts:[0,pairs.length],over:null,focus:{x:0,y:0},cue(){return i<pairs.length?{from:pos,to:goal()}:null;},
  down(p){drag=near(p,{x:pos.x,y:pos.y+.35},1.15)&&i<pairs.length;},move(p){if(drag)pos={x:p.x,y:p.y+.12};},up(){drag=false;},
  tick(dt,t){
   const q=pairs[i];
   if(q&&drag&&near(pos,goal(),.42)){
    hold+=dt;const p=at(q[0]),r=at(q[1]);red.position.set(p.x,p.y,.5);black.position.set(r.x,r.y,.5);
    const flick=clamp(hold/.45,0,1);m.read((q[2]*flick+(q[2]?Math.sin(t*30)*.2:Math.max(0,.4-hold)*3)).toFixed(1)+' V',q[2]>0&&flick>=1);
    if(hold>.85&&big&&e.wiring==='reversed'){drag=false;i=9;m.read('120.3 V',true);b.sfx('buzz');b.pop('Hot to hot should read 240. A hot and the neutral are swapped.',false,{x:0,y:1.2});b.after(2,()=>{run.over={score:.6,faults:[],trip:true,wiring:'reversed'};});return;}
    if(hold>.85){b.sfx(q[2]?'beep':'tick');b.pop(q[3],true,{x:0,y:1.2});i++;hold=0;drag=false;run.parts=[i,pairs.length];pos={...home};
     if(i>=pairs.length){b.sfx('great');run.hint=big?'240 volts. Two hots, working together.':'Dead on every pair. Safe to work.';b.after(.9,()=>{run.over={score:1,faults:[]};});}}
   }else{
    hold=0;if(!drag)pos={x:lerp(pos.x,home.x,1-Math.exp(-dt*9)),y:lerp(pos.y,home.y,1-Math.exp(-dt*9))};
    const wide=q&&drag?Math.min(.55,Math.max(.2,Math.hypot(at(q[0]).x-at(q[1]).x,at(q[0]).y-at(q[1]).y)/2)):.5;red.position.set(pos.x+wide,pos.y,.7);black.position.set(pos.x-wide,pos.y,.7);
   }
   red.rotation.z=.32;black.rotation.z=-.32;red.rotation.x=black.rotation.x=.5;
   [red,black].forEach((o,n)=>{const top=v(0,1.1*.8,0).applyEuler(o.rotation).add(o.position),plug=v(n?-.31:.31,1.75,.62);const r=leads[n]??=new Rope(plug,top,1.12,13);r.step(dt,plug,top,4.75);wires[n].set(r.pts,.01);});
   if(q){a.put(at(q[0]));z.put(at(q[1]));a.beat(t);z.beat(t);}else{a.put(null);z.put(null);}
  }};
 return run;
};

// ------------------------------------------------------------------ cut in a box
const box:Make=(b,s,e)=>{
 b.frame(4.3,6.6,0,-.25);
 const W=1.5,H=2.3,frame=new T.Group();
 const tint=(c:number,o:number)=>{const m=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o}));m.position.z=.01;return m;};
 const plate=tint(blue,.20);frame.add(plate);for(const [w,h,x,y] of [[W,.05,0,H/2],[W,.05,0,-H/2],[.05,H,W/2,0],[.05,H,-W/2,0]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),glow(blue));m.position.set(x,y,.02);frame.add(m);}
 const vial=new T.Group();vial.add(model(k=>{k.box(tone.coal,0,0,0,1.5,.32,.12,{r:.06});k.box(0xcfe3a8,0,0,.05,.94,.2,.06,{r:.08});for(const x of [-.15,.15])k.box(tone.black,x,0,.085,.02,.2,.01,{r:0});}));const bub=new T.Mesh(new T.SphereGeometry(.085,14,10).scale(1.5,1,.5),new T.MeshBasicMaterial({color:0xf8ffe6}));bub.position.z=.1;vial.add(bub);vial.position.set(0,H/2+.45,.06);frame.add(vial);
 b.add(frame,-1.05,1.15,.03);
 const studs=[-1.75,.95],finder=new T.Mesh(new T.CircleGeometry(.12,20),glow(0xffffff));finder.position.set(0,-H/2-.34,.05);frame.add(finder);
 let phase:'place'|'level'|'cut'|'set'|'tight'='place',drag=false,off={x:0,y:0},tilt=0,score=1,cut=0,mess=0,said=false,sway=e.laser?.03:.16;const faults:string[]=[];
 const over=(x:number)=>studs.some(q=>Math.abs(x-q)<W/2+.30);
 const per=2*(W+H),point=(d:number):Pt=>{d=((d%per)+per)%per;const x=frame.position.x,y=frame.position.y;
  if(d<W)return {x:x-W/2+d,y:y+H/2};d-=W;if(d<H)return {x:x+W/2,y:y+H/2-d};d-=H;if(d<W)return {x:x+W/2-d,y:y-H/2};d-=W;return {x:x-W/2,y:y-H/2+d};};
 const trail=new T.InstancedMesh(new T.PlaneGeometry(.17,.17),new T.MeshBasicMaterial({color:0x2b2622}),90),o=new T.Object3D();trail.count=0;trail.frustumCulled=false;b.root.add(trail);
 // What the saw leaves: a hole with drywall edges, insulation at the back and shade under the top edge.
 const inside=new T.Group();inside.add(model(k=>{k.box(0x2c2520,0,0,-1.02,W+.5,H+.5,.05,{r:0});k.box(tone.pink,0,0,-.86,W+.4,H+.4,.24,{r:.12});for(let i=0;i<13;i++)k.ball(i%2?0xf4a9c1:tone.pink,((i*7)%5-2)*.33,1.15-i*.19,-.755,.30,{sx:1.9,sy:.62,sz:.2});
  for(const x of [-1,1])k.box(0xd9d2c4,x*(W/2+.03),0,-.22,.06,H+.12,.30,{r:0});for(const y of [-1,1])k.box(y>0?0xb9b1a2:0xf1ebdf,0,y*(H/2+.03),-.22,W+.12,.06,.30,{r:0});
  // Fresh gypsum shows white where the paper tore.
  for(let i=0;i<34;i++){const d=i/34*2*(W+H),q=d<W?[d-W/2,H/2]:d<W+H?[W/2,H/2-(d-W)]:d<2*W+H?[W/2-(d-W-H),-H/2]:[-W/2,-H/2+(d-2*W-H)],n=.05+.05*((i*37%11)/11);k.box(0xfbf8f1,clamp(q[0],-W/2,W/2),clamp(q[1],-H/2+(Math.abs(q[0])>W/2-.01?.12:0),H/2-(Math.abs(q[0])>W/2-.01?.12:0)),-.055,Math.abs(q[0])<W/2-.01?.26:n,Math.abs(q[0])<W/2-.01?n:.26,.014,{r:0});}}));
 for(const [w,h,x,y,o] of [[W,H,0,0,.14],[W,.66,0,H/2-.33,.30],[.30,H,-W/2+.15,0,.22],[W,.24,0,H/2-.12,.34]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0x1a1310,transparent:true,opacity:o,depthWrite:false}));m.position.set(x,y,-.36);inside.add(m);}
 inside.visible=false;b.root.add(inside);
 const old=new T.Group();old.add(model(k=>{k.box(0x4d86c2,0,0,-.32,W-.05,H-.05,.62,{r:.08});k.box(0x24486f,0,0,-.02,W-.28,H-.28,.1,{r:.05});for(const y of [1,-1]){k.box(0x4d86c2,0,y*(H/2+.10),.0,.5,.2,.06,{r:.04});k.rod(tone.silver,0,y*(H/2-.12),.03,.07,.08,{rx:half,f:'metal'});}}));b.add(old,1.45,-2.65,.9);old.visible=false;old.scale.setScalar(.7);
 const torque=new Torque(b,e.driver),mark=ring(b,.3,blue);
 const run:Run={hint:'Slide the box outline off the stud. The light turns white when it’s clear.',parts:[0,4],over:null,focus:{x:0,y:.2},
  cue(){const f=frame.position;if(phase==='place')return {from:{x:f.x,y:f.y},to:{x:-.40,y:.35}};if(phase==='level')return {from:{x:f.x,y:f.y}};if(phase==='cut')return {from:point(cut),via:Array.from({length:22},(_,i)=>point(cut+(per-cut+.1)*(i+1)/22)),slow:true};if(phase==='set')return {from:{x:old.position.x,y:old.position.y},to:{x:f.x,y:f.y}};return {from:{x:f.x,y:f.y+H/2-.12},hold:.70};},
  down(p){const f=frame.position;
   if(phase==='place'){drag=near(p,f,1.6);off={x:f.x-p.x,y:f.y-p.y};}
   else if(phase==='level'){
    const miss=Math.abs(tilt);frame.rotation.z=miss<.035?0:tilt;score-=miss<.035?0:miss*2.2;if(miss>.07)faults.push('crooked');
    b.pop(miss<.035?'Dead level.':miss<.07?'Close. Pell brings his own level, though.':'That’s a jaunty angle.',miss<.07);b.sfx(miss<.07?'good':'bad');phase='cut';run.parts=[1,4];run.hint='Trace the line with the saw';vial.visible=finder.visible=false;b.hold('saw');
   }else if(phase==='cut'){drag=near(p,point(cut),.7);if(!drag)b.pop('Start where the cut left off',false,point(cut));}
   else if(phase==='set')drag=near(p,old.position,1.2);
   else if(near(p,{x:f.x,y:f.y+H/2-.12},.7))torque.begin({x:f.x,y:f.y+H/2-.12});
  },
  move(p){const f=frame.position;
   if(!drag)return;
   if(phase==='place'){f.x=clamp(p.x+off.x,-1.15,1.15);f.y=clamp(p.y+off.y,-1.1,1.3);const bad=over(f.x);(finder.material as T.MeshBasicMaterial).color.setHex(bad?0xd8433b:0xffffff);if(bad!==said){said=bad;b.sfx('beep',bad?1.5:.8);}}
   else if(phase==='cut'){
    // Follow the perimeter forward from the last cut point.
    let best=cut,d0=9;for(let d=cut;d<cut+.75;d+=.03){const q=point(d),d1=Math.hypot(q.x-p.x,q.y-p.y);if(d1<d0){d0=d1;best=d;}}
    if(d0<.62&&best>cut){mess+=Math.max(0,d0-.16)*(best-cut);cut=Math.min(per,best);const q=point(cut);if(Math.random()<.45)b.burst(q.x,q.y,'dust',2);if(Math.random()<.22)b.sfx('saw',.9+Math.random()*.2);
     const n=Math.min(90,Math.floor(cut/per*90));for(let i=trail.count;i<n;i++){const r=point(i/90*per);o.position.set(r.x+(Math.random()-.5)*d0*.12,r.y+(Math.random()-.5)*d0*.12,.016);o.updateMatrix();trail.setMatrixAt(i,o.matrix);}trail.count=n;trail.instanceMatrix.needsUpdate=true;}
    if(cut>=per-.06)opened();
   }else if(phase==='set'){old.position.set(p.x,p.y+.2,.9);b.reach(p.x+.4,p.y-.4,1.2);}
  },
  up(){const f=frame.position;
   if(phase==='place'&&drag){if(over(f.x)){b.pop('There’s a stud behind that. Slide over.',false,f);b.sfx('bad');}else{phase='level';run.hint='Tap when the bubble is centered';b.sfx('click');}}
   else if(phase==='set'&&drag){b.rest();if(near(old.position,f,.8)){b.sfx('thud');b.tween(.2,k=>{old.position.lerp(v(f.x,f.y,.03),k);old.scale.setScalar(lerp(.7,1,k));});phase='tight';run.parts=[3,4];run.hint='Hold to tighten the wings. Let go in the blue.';b.hold('driver');mark.put({x:f.x,y:f.y+H/2-.12});}}
   else if(phase==='tight'){const r=torque.end();if(r)tight(r);}
   if(phase==='cut')b.rest();drag=false;
  },
  tick(dt,t){
   mark.beat(t);
   if(phase==='level'){tilt=sway*(Math.sin(t*2.1)+.35*Math.sin(t*3.3));frame.rotation.z=tilt;bub.position.x=clamp(-tilt*3.2,-.36,.36);}
   if(phase==='cut'){const q=point(cut);if(drag)b.reach(q.x,q.y+.02*Math.sin(t*60),.12);}
   if(phase==='tight'&&torque.tick(dt)==='crushed')tight('crushed');
  }};
 function opened(){
  drag=false;b.rest();b.hold('none');const f=frame.position;run.parts=[2,4];phase='set';score-=clamp(mess*.35,0,.4);if(mess>.55)faults.push('ragged');
  frame.visible=trail.visible=false;inside.position.set(f.x,f.y,0);inside.visible=true;b.cut(f.x,f.y,W,H);b.sfx('pop');b.burst(f.x,f.y,'dust',18);
  const chunk=b.add(model(k=>k.box(0xf3eee2,0,0,0,W,H,.1,{r:.02})),f.x,f.y,.1);b.tween(.7,k=>{chunk.position.y=f.y-k*k*6;chunk.position.z=.1+k*1.4;chunk.rotation.x=k*2;});
  b.pop(mess<.2?'Clean cut!':mess<.55?'Good. The cover plate forgives a lot.':'A raccoon could have done that.',mess<.55,{x:0,y:2.4});old.visible=true;run.hint='Push the new box in';
 }
 function tight(r:'loose'|'good'|'crushed'){
  if(r==='loose'){b.pop('Still loose. Hold a little longer.',false);return;}
  mark.put(null);phase='set';if(r==='crushed'){score-=.15;b.pop('Crunch. Easy, champ.',false);b.sfx('bad');}else{b.pop('Snug.',true);b.sfx('great');}
  run.parts=[4,4];b.rest();b.after(.7,()=>{run.over={score:clamp(score,.1,1),faults};});phase='done' as typeof phase;
 }
 return run;
};

// ------------------------------------------------------------------ drill and pull
const pull:Make=(b,s)=>{
 const n=s.n??3,jacket={14:0xf1efe8,12:0xf2c230,10:0xef7f2d,8:0x2a2c31}[s.wire??12],gap=3.4/(n+.4),xs=Array.from({length:n},(_,i)=>-1.75+gap*(i+.55)),depth=3.1;
 b.backdrop(false);b.frame(4.4,5.6,0,.35);
 b.add(model(k=>{k.box(0x5b4a3c,0,0,-.5,60,30,.2,{r:0});k.box(tone.drywall,0,-depth/2-.28,-.1,60,.42,.5,{r:0});k.box(0xc6b08a,0,depth/2+.2,-.1,60,.3,.5,{r:0});k.box(tone.pink,0,.1,-.36,60,depth-.1,.14,{r:.06});
  for(const x of [...xs,...Array.from({length:8},(_,i)=>[xs[0]-gap*(i+1.4),xs[n-1]+gap*(i+1.4)]).flat()]){k.box(tone.stud,x,0,0,.62,depth,.5,{r:.03});for(let i=0;i<5;i++)k.box(0xc79a60,x-.22+i*.11,0,.252,.018,depth*.96,.004,{r:0});}}));
 b.add(lettering('ROOM SIDE',1.4,.26,{fg:'#1b1d21'}),0,-depth/2-.28,.2);
 const zone=new T.Mesh(new T.PlaneGeometry(.7,.86),glow(blue,.30));zone.renderOrder=6;zone.position.z=.27;b.root.add(zone);
 const bit=new T.Mesh(new T.CircleGeometry(.17,24),glow(0xffffff,.9));bit.renderOrder=7;b.root.add(bit);
 const holes:Pt[]=[],faults:string[]=[];let i=0,score=1,phase:'drill'|'plate'|'pull'='drill',scrape=0,t0=0,bore=-1,aim=0,pushing=false,whirr=0,pile:T.Group|null=null;b.hold('drill');
 // The cable is a rope. The end follows your finger, the rest follows the end.
 const N=26,rope=Array.from({length:N},()=>({x:-2.6,y:-.1,px:-2.6,py:-.1}));const cable=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color:jacket,roughness:.5}));cable.castShadow=true;b.root.add(cable);
 const tail=['black','white','bare'].map(h=>new Wire(h as Hue,.035,.05));tail.forEach(w=>b.root.add(w.group));
 let head:Pt={x:-2.15,y:-.1},drag=false,gate=0,last:Pt={x:0,y:0};const goal={x:1.92,y:0},ruler=new T.Group();ruler.add(model(k=>{k.box(tone.cream,0,0,0,.5,2.6,.06,{r:.02});for(let q=0;q<=9;q++)k.box(tone.black,-.14+(q%3?0:-.02),-1.15+q*.255,.035,q%3?.14:.22,.018,.01,{r:0});}));const six=lettering('6 in',.5,.24,{fg:'#fff',bg:'#2b7fbd',radius:.3});six.position.set(.02,-1.15+6*.255,.06);ruler.add(six);b.add(ruler,1.86,2.5,.4);ruler.visible=false;
 const mark=ring(b,.22,blue);
 const geo=()=>{const pts=rope.filter((_,k)=>k%2===0||k===N-1).map(p=>v(p.x,p.y,.30));cable.geometry.dispose();cable.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(pts),52,.085,8);
  const a=rope[N-1],c=rope[N-3],l=Math.hypot(a.x-c.x,a.y-c.y)||1,dx=(a.x-c.x)/l,dy=(a.y-c.y)/l;tail.forEach((w,q)=>w.set([v(a.x,a.y,.3),v(a.x+dx*.18-dy*(q-1)*.07,a.y+dy*.18+dx*(q-1)*.07,.34),v(a.x+dx*.4-dy*(q-1)*.17,a.y+dy*.4+dx*(q-1)*.17,.36)],.1));};
 const run:Run={hint:'Press when the drill lines up with the middle of the stud, and hold',parts:[0,n+1],over:null,focus:{x:0,y:0},
  cue(){if(phase==='drill')return {from:{x:xs[i],y:0},hold:1};if(phase==='plate')return {from:{x:xs[i],y:holes[i]?.y??0}};return {from:head,via:[...holes.slice(gate),goal,{x:1.62,y:1.0},{x:1.5,y:2.62}],slow:true};},
  down(p){
   if(phase==='drill'){
    // Where you press is where you drill. Then lean on it until it comes out the other side.
    if(bore<=0){bore=0;aim=bit.position.y;pile=b.add(model(k=>k.ball(0xe0b878,0,0,0,.5,{sy:.42,sz:.5})),xs[i],-depth/2-.02,.16);pile.scale.setScalar(.01);}
    pushing=true;whirr=0;
   }else if(phase==='plate'){
    if(!near(p,holes[i],1.1))return;const y=holes[i].y;b.add(model(k=>k.box(tone.steel,0,0,0,.66,.62,.05,{f:'metal',r:.02})),xs[i],y>0?depth/2+.02:-depth/2-.04,.28);b.sfx('hammer');b.shake=.5;b.pop('Nail plate. Problem solved.',true);phase='drill';run.hint='Press when it lines up, and hold';next();
   }else{drag=near(p,head,.75);last=p;}
  },
  move(p){if(phase==='pull'&&drag)last=p;},up(){if(pushing&&bore<1)run.hint='Keep holding until it breaks through';pushing=false;if(phase!=='pull')return;drag=false;b.rest();if(ruler.visible)trim();},
  tick(dt,t){
   mark.beat(t);t0+=dt;
   if(phase==='drill'){
    if(pushing&&bore>=0){
     // A spade bit chews, chatters and tries to wander off.
     bore+=dt/.92;aim+=(Math.sin(t*31)*.5+Math.sin(t*13)*.6)*dt*.55;whirr-=dt;b.shake=Math.max(b.shake,.16+.26*bore);
     if(whirr<=0){whirr=.24;b.sfx('drill',.92+.42*bore);}
     if(Math.random()<dt*38)b.burst(xs[i]+(Math.random()-.5)*.2,aim,'wood',2);
     if(pile)pile.scale.setScalar(.25+.75*bore);
     if(bore>=1)through();
    }else if(bore<=0)aim=1.18*Math.sin(t0*(1.7+i*.22));
    if(phase==='drill'){zone.position.x=bit.position.x=xs[i];bit.position.y=aim;bit.position.z=.29;bit.scale.setScalar(1+.18*Math.max(0,bore));zone.visible=bit.visible=true;b.reach(xs[i]+(pushing?.03*Math.sin(t*67):0),aim,pushing?.66-.42*Math.max(0,bore):.75);}
   }
   if(phase!=='drill')zone.visible=bit.visible=false;
   if(phase==='pull'){
    if(drag){
     const dx=last.x-head.x,dy=last.y-head.y,d=Math.hypot(dx,dy),max=dt*4.6;
     if(d>1.5){drag=false;b.pop('Whoa. Pull smooth, not fast.',false,head);b.sfx('zip',.7);scrape++;score-=.06;if(scrape>2&&!faults.includes('snag'))faults.push('snag');}
     else{
      let nx=head.x+(d>max?dx/d*max:dx),ny=head.y+(d>max?dy/d*max:dy);
      // Studs block the cable everywhere except at the drilled hole.
      for(let q=0;q<n;q++){const e=xs[q];if((head.x<e-.32)!==(nx<e-.32)||Math.abs(nx-e)<.33){if(Math.abs(ny-holes[q].y)>.15){if(Math.abs(head.x-e)>=.32)nx=head.x<e?Math.min(nx,e-.33):Math.max(nx,e+.33);else ny=clamp(ny,holes[q].y-.12,holes[q].y+.12);}else if(gate===q&&nx>e){gate++;run.parts=[n,n+1];b.sfx('slide',1+q*.08);}}}
      ny=clamp(ny,-depth/2+.1,nx>1.4?3.1:depth/2-.1);if(Math.hypot(nx-head.x,ny-head.y)>.02&&Math.random()<.06)b.sfx('slide');head={x:clamp(nx,-2.2,2.0),y:ny};b.reach(head.x+.1,head.y,.6);
     }
    }
    if(gate>=n&&head.x>1.35&&!ruler.visible){ruler.visible=true;run.hint='Pull out at least 6 inches, then let go';}
    mark.put(gate<n?holes[gate]:null);
    const a=rope[N-1];a.x=head.x;a.y=head.y;
    for(let k=1;k<N-1;k++){const p=rope[k],vx=(p.x-p.px)*.9,vy=(p.y-p.py)*.9;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy-dt*dt*3;}
    const seg=Math.max(.16,(Math.hypot(head.x+2.6,0)+Math.max(0,head.y-.8)*1.0+.25)/(N-1));
    for(let r=0;r<10;r++){for(let k=0;k<N-1;k++){const p=rope[k],q=rope[k+1],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1e-4,m=(d-seg)/d*.5;if(k){p.x+=dx*m;p.y+=dy*m;}if(k<N-2){q.x-=dx*m;q.y-=dy*m;}}
     for(let k=1;k<N-1;k++)for(let q=0;q<gate;q++)if(Math.abs(rope[k].x-xs[q])<.34)rope[k].y=clamp(rope[k].y,holes[q].y-.1,holes[q].y+.1);}
    geo();
   }
  }};
 function through(){
  const y=aim,d=Math.abs(y);holes[i]={x:xs[i],y};pushing=false;bore=-1;pile=null;b.sfx('pop');b.sfx('thud',1.3);b.burst(xs[i],y,'wood',16);b.shake=.75;
  b.add(new T.Mesh(new T.CircleGeometry(.19,24),new T.MeshBasicMaterial({color:0x2a1c12})),xs[i],y,.265);
  if(d>.43){score-=.05;phase='plate';run.hint='Too close to the edge. Tap to nail on a steel plate.';b.pop('A drywall screw would find that cable.',false,{x:xs[i],y:y+.6});}
  else{b.pop(d<.14?'Dead center!':'Good hole.',true,{x:xs[i],y:y+.55});next();}
 }
 const inches=()=>(head.y-(-1.15+2.5))/.255;
 function next(){i++;bore=-1;run.parts=[Math.min(i,n),n+1];if(phase==='drill'&&i<n)run.hint='Press when it lines up, and hold';if(i>=n){phase='pull';b.hold('none');run.hint='Drag the cable through the holes';geo();}}
 function trim(){
  const q=inches();if(q<.5)return;const ok=q>=5.6;phase='done' as typeof phase;b.sfx('snap');b.pop(ok?(q>9.4?'Generous. The next electrician thanks you.':'Six inches. The next electrician thanks you.'):'That’s '+Math.max(1,Math.round(q))+' inches. Somebody’s going to be sad later.',ok,{x:0,y:2.2});
  if(!ok){score-=.25;faults.push('short');}run.parts=[n+1,n+1];mark.put(null);b.after(1.0,()=>{run.over={score:clamp(score,.1,1),faults};});
 }
 cable.visible=true;geo();return run;
};

// ------------------------------------------------------------------ strip
const strip:Make=(b,s)=>{
 b.frame(4.3,5.9,.05,.05);
 const awg=s.wire===8?10:s.wire??12,tl=stripper();b.add(tl.group,.15,-.35,.35);tl.group.scale.setScalar(1.05);
 const hues:Hue[]=['black','white'];let n=0,phase:'pick'|'slide'|'pull'='pick',drag=false,score=1,at:Pt={x:-1.2,y:2.5},len=0,off=0;const faults:string[]=[];
 let w=new Wire(hues[0],.10,0);b.root.add(w.group);const slug=new T.Mesh(new T.CylinderGeometry(.105,.105,1,14).translate(0,-.5,0),new T.MeshStandardMaterial({color:insulation.black,roughness:.5}));b.root.add(slug);slug.visible=false;
 const gauge=new T.Group();gauge.add(model(k=>{k.box(tone.cream,0,-.6,0,.36,1.7,.05,{r:.03});for(let i=0;i<6;i++)k.box(tone.black,-.1,-i*.22-.05,.03,i%3?.1:.18,.018,.01,{r:0});k.box(blue,0,-.72,.03,.36,.26,.012,{r:0});}));gauge.visible=false;b.root.add(gauge);
 const tag=lettering(awg+' AWG',1.3,.42,{fg:'#fff',bg:'#1b1d21',radius:.25});b.add(tag,.35,2.35,.2);const mark=ring(b,.24,blue);
 const slot=()=>{const q=tl.notches.find(x=>x.awg===awg)!;return {x:.15+q.x*1.05,y:-.35};};
 const draw=(end:Pt,bare=0)=>w.set([v(-1.3,4.2,.3),v(-1.0+end.x*.3,3.0,.4),v(end.x,end.y+1.0,.4),v(end.x,end.y,.4)],bare);
 const open=(k:number)=>{tl.jaw.position.y=.34*k;tl.jaw.rotation.z=.12*k;};open(1);
 const good=.72;
 const run:Run={hint:'Put the wire in the notch that matches its size',parts:[0,2],over:null,focus:{x:0,y:0},
  cue(){if(phase==='pick')return {from:at,to:slot()};if(phase==='slide')return {from:{x:slot().x,y:slot().y-len},to:{x:slot().x,y:slot().y-good-.02},slow:true};return {from:{x:slot().x,y:slot().y-len},to:{x:slot().x,y:slot().y-len-1.6}};},
  down(p){if(phase==='pick')drag=near(p,{x:at.x,y:at.y+.3},.95);else drag=near(p,{x:slot().x,y:slot().y-len},1.2);off=p.y;},
  move(p){if(!drag)return;
   if(phase==='pick'){at={x:p.x,y:p.y+.1};b.reach(p.x+.1,p.y+.3,.7);}
   else if(phase==='slide'){len=clamp(slot().y-p.y,.12,1.5);b.reach(slot().x+.15,slot().y+1.1,.7);if(Math.random()<.1)b.sfx('slide');}
   else if(off-p.y>.42)yank();},
  up(){if(!drag)return;drag=false;b.rest();
   if(phase==='pick'){
    const q=tl.notches.map(x=>({...x,d:Math.hypot(at.x-(.15+x.x*1.05),at.y+.35)})).sort((x,y)=>x.d-y.d)[0];
    if(q.d>.55)return;
    if(q.awg===awg){phase='slide';len=.2;gauge.visible=true;gauge.position.set(slot().x+.42,slot().y,.55);run.hint='Slide it to the blue mark, then let go';b.sfx('click');}
    else{score-=.12;b.sfx('bad');b.pop(q.awg>awg?'Too tight. That nicks the copper.':'Too big. It just chews on it.',false,slot());if(q.awg>awg&&score<.75&&!faults.includes('nick'))faults.push('nick');at={x:-1.2,y:2.5};}
   }else if(phase==='slide'){
    const d=Math.abs(len-good);if(d>.26){b.pop(len<good?'Too short to reach the screw':'Too much bare copper',false,slot());b.sfx('bad');score-=.05;return;}
    if(d>.1)score-=.04;phase='pull';b.tween(.12,k=>open(1-k));b.sfx('snap');run.hint='Swipe down to pull it off';
   }},
  tick(dt,t){mark.beat(t);mark.put(phase==='pick'?slot():null);
   if(phase==='pick'){if(!drag)at={x:lerp(at.x,-1.2,dt),y:lerp(at.y,2.5,dt)};draw(at);}
   else draw({x:slot().x,y:slot().y-len});}};
 function yank(){
  drag=false;b.rest();b.sfx('zip');const x=slot().x,y=slot().y;(slug.material as T.MeshStandardMaterial).color.setHex(insulation[hues[n]]);slug.visible=true;slug.scale.y=len;const L=len;
  b.tween(.5,k=>{slug.position.set(x+k*1.2,y-k*3.4,.42+k);slug.rotation.z=k*4;});draw({x,y:y-L},L);phase='done' as typeof phase;gauge.visible=false;
  b.pop(pick(['Zip!','So satisfying.','Clean copper.','Like peeling a banana.']),true,{x,y:y-1.4});n++;run.parts=[n,2];
  const tk=run.tick;run.tick=()=>{};
  b.after(.55,()=>{open(1);slug.visible=false;if(n>=hues.length){run.over={score:clamp(score,.1,1),faults};return;}
   w.group.removeFromParent();w=new Wire(hues[n],.10,0);b.root.add(w.group);at={x:-1.2,y:2.5};len=0;phase='pick';run.hint='Now the '+hueName[hues[n]]+' one';run.tick=tk;});
 }
 return run;
};

// ------------------------------------------------------------------ wire a device
const plans:Record<string,{ends:[Hue,Pt][];ok:Record<string,string[]>;say:string}>={
 gfci:{ends:[['black',{x:1.55,y:2.35}],['white',{x:-1.55,y:2.35}],['bare',{x:-.55,y:2.75}]],ok:{black:['line-hot'],white:['line-neutral'],bare:['ground']},say:'Black to brass. White to silver. Bare to green. Power comes in on LINE.'},
 dryer:{ends:[['black',{x:-1.45,y:2.75}],['red',{x:1.45,y:2.75}],['white',{x:-.5,y:3.0}],['bare',{x:.5,y:3.0}]],ok:{black:['x','y'],red:['x','y'],white:['neutral'],bare:['ground']},say:'Two hots on the sides. White on neutral. Bare on ground.'},
 ev:{ends:[['black',{x:-1.2,y:2.8}],['red',{x:0,y:2.95}],['green',{x:1.2,y:2.8}]],ok:{black:['L1','L2'],red:['L1','L2'],green:['G']},say:'Two hots on L1 and L2. Green on G. No neutral here.'}};
export function judge(kind:string,on:Record<string,string>):NonNullable<Result['wiring']>{
 const plan=plans[kind];if(Object.keys(plan.ok).every(h=>plan.ok[h].includes(on[h])))return 'ok';
 const hot=(id='')=>id.endsWith('hot')||id==='x'||id==='y'||id==='L1'||id==='L2',gnd=(id='')=>id==='ground'||id==='G';
 if(hot(on.bare)||hot(on.green)||gnd(on.black)||gnd(on.red))return 'short';
 if(kind==='gfci'&&on.black==='load-hot'&&on.white==='load-neutral'&&gnd(on.bare))return 'load';
 if(hot(on.white)||on.black?.endsWith('neutral')||on.red?.endsWith('neutral'))return 'reversed';
 return 'open';
}
const wiring:Make=(b,s,e)=>{
 const kind=s.device==='dryer'||s.device==='ev'?s.device:'gfci',plan=plans[kind],d=device(kind),Y=-.75,r=kind==='gfci'?.062:.085;b.frame(...(kind==='gfci'?[4.0,5.7,0,.35]:kind==='ev'?[4.0,5.9,0,.45]:[4.2,6.3,0,.2]) as [number,number,number,number]);
 b.add(model(k=>{k.box(0x24486f,0,Y,-.5,kind==='gfci'?1.9:3.6,kind==='gfci'?3.0:3.5,.5,{r:.08});}));b.add(d.group,0,Y,.12);
 const ends=plan.ends.map(([h,p],i)=>loose(b,h,v(-.3+i*.3,4.4,.1),v(p.x,p.y,.7),r)),torque=new Torque(b,e.driver),tight:Record<string,boolean>={};
 const pos=(q:Screw)=>({x:q.x,y:q.y+Y}),mark=ring(b,.27,blue);let held:End|null=null,busy:Screw|null=null,score=1,idle=0,lastK:Record<string,number>={};const faults:string[]=[];
 const goodScrew=(x:End)=>d.screws.find(q=>plan.ok[x.hue]?.includes(q.id)&&!ends.some(o=>o!==x&&o.spot===q.id));
 const done=()=>{const on=Object.fromEntries(ends.map(x=>[x.hue,x.spot??'']));const w=judge(kind,on);if(d.screws.some(q=>ends.some(x=>x.spot===q.id)&&!tight[q.id]))faults.push('loose');run.button=null;b.sfx('good');b.after(.45,()=>{run.over={score:clamp(score-(faults.length?.25:0),.1,1),faults,wiring:w};});phase='done';};
 let phase:'land'|'tight'|'done'='land';
 const run:Run={hint:plan.say,parts:[0,ends.length*2],over:null,focus:{x:0,y:0},
  cue(){const x=ends.find(q=>!q.spot);if(x){const q=goodScrew(x)!;return {from:{x:x.at.x,y:x.at.y},to:pos(q)};}const q=d.screws.find(z=>ends.some(k=>k.spot===z.id)&&!tight[z.id]);return q?{from:pos(q),hold:.70}:null;},
  down(p){
   if(phase==='done')return;idle=0;
   const x=[...ends].filter(q=>!q.spot||!tight[q.spot]&&phase==='land').sort((a,c)=>Math.hypot(a.at.x-p.x,a.at.y-p.y)-Math.hypot(c.at.x-p.x,c.at.y-p.y))[0];
   const q=d.screws.find(z=>near(p,pos(z),.42)&&ends.some(k=>k.spot===z.id));
   if(q&&!tight[q.id]&&!ends.some(k=>!k.spot&&near(k.at,p,.4))){busy=q;b.hold('driver');torque.begin(pos(q),lastK[q.id]??0);run.hint='Hold to tighten. Let go in the blue.';return;}
   if(x&&near(p,x.at,.62)){held=x;x.spot=null;b.hold('none');}
  },
  move(p){if(!held)return;held.at.set(p.x,p.y+.18,.75);b.reach(p.x+.05,p.y+.12,1.0);},
  up(p){
   if(busy){const k=torque.k,r=torque.end();lastK[busy.id]=k;if(r)seat(r);return;}
   if(!held)return;const x=held;held=null;b.rest();
   const q=d.screws.filter(z=>!ends.some(k=>k.spot===z.id)).map(z=>({z,d:Math.hypot(pos(z).x-x.at.x,pos(z).y-x.at.y)})).sort((a,c)=>a.d-c.d)[0];
   if(q&&q.d<.48){x.spot=q.z.id;b.sfx('click');x.at.set(pos(q.z).x,pos(q.z).y,.24);
    if(ends.every(k=>k.spot)){phase='tight';run.hint='Hold each screw to tighten. Let go in the blue.';run.button={label:'Done',press:done};}
    else if(ends.length>3||run.parts[0]<1)run.hint=plan.say;}
   run.parts=[ends.filter(k=>k.spot).length+Object.values(tight).filter(Boolean).length,ends.length*2];void p;
  },
  tick(dt,t){
   idle+=dt;mark.beat(t);ends.forEach(x=>{if(!x.spot&&x!==held)spring(x,x.home,dt);});
   if(busy){busy.mesh.rotation.z=-torque.k*14;if(torque.tick(dt)==='crushed')seat('crushed');}
   const x=ends.find(q=>!q.spot),show=e.tala||idle>5;mark.put(show&&!held&&!busy?(x?{x:x.at.x,y:x.at.y}:null):held&&show?pos(goodScrew(held)??d.screws[0]):null);
  }};
 function seat(r:'loose'|'good'|'crushed'){
  const q=busy!;busy=null;b.rest();if(r==='loose'){b.pop('Loose. Give it more.',false,pos(q));b.sfx('tick');return;}
  tight[q.id]=true;lastK[q.id]=0;if(r==='crushed'){score-=.12;b.pop('SNAP. New screw. Easy this time.',false,pos(q));b.sfx('snap');b.burst(pos(q).x,pos(q).y,'spark',8);}else{b.sfx('good');b.burst(pos(q).x,pos(q).y,'spark',4);b.pop(pick(['Tight.','Perfect.','Torqued.']),true,pos(q));}
  run.parts=[ends.filter(k=>k.spot).length+Object.values(tight).filter(Boolean).length,ends.length*2];
  if(ends.every(k=>k.spot&&tight[k.spot]))done();
 }
 return run;
};

// ------------------------------------------------------------------ fold it back into the box
const fights=['It was in there a second ago.','This box was bigger at the store.','The wires have formed a union.','Every electrician knows this dance.','Say something nice to it.','Copper has a memory. It remembers being out here.','You’re negotiating with a spring.','Somebody designed this. On purpose.'];
const tuck:Make=(b,s,e)=>{
 b.frame(4.3,5.6,0,.1);const S=1.02,quips=shuffle([...fights]);
 b.add(model(k=>{for(const x of [-1,1])k.box(0x4d86c2,x*1.02,0,-.12,.13,3.5,.5,{r:.04});for(const y of [-1,1])k.box(0x4d86c2,0,y*1.70,-.12,2.17,.13,.5,{r:.04});k.box(0x1a2f45,0,0,-.34,2.0,3.4,.05,{r:0});for(const y of [-1,1])k.rod(0x24486f,0,y*1.58,.1,.12,.12,{rx:half});}));
 b.backdrop(true,-.10);
 const d=device('gfci'),body=new T.Group();d.group.scale.setScalar(S);body.add(d.group);b.add(body);d.screws.forEach(q=>{q.mesh.position.z=-.05;});
 // Four folds, and each of them would rather be outside.
 type Fold={w:Wire;x:number;y:number;out:number;vel:number;goal:number;wob:number};
 const folds:Fold[]=([['black',1,.92],['white',-1,.70],['bare',-1,-.95],['black',1,-.66]] as [Hue,number,number][]).map(([h,x,y],i)=>{const w=new Wire(h,.068,0);b.root.add(w.group);return {w,x,y,out:1,vel:0,goal:1,wob:i*1.7};});
 const knee=(f:Fold)=>({x:f.x*(.42+1.32*f.out),y:f.y*(1+.06*f.out)});
 const mark=ring(b,.34,blue),bolts=[1,-1].map(y=>{const m=screw('silver',.15);b.add(m,0,y*1.40*S,.9);return {y:y*1.40*S,m,turn:0};});
 let phase:'fold'|'push'|'screws'|'done'='fold',depth=0,pushing=false,pinch=0,score=1,said=0,grind=0,n=0,from:number|null=null;const faults:string[]=[],stops=[.26,.52,.78],turns=e.driver?1:1.75;
 const ruck=()=>folds.filter(f=>f.goal>.5),z=()=>.16+1.15*(1-depth);
 const run:Run={hint:'Tap each wire to fold it into the box',parts:[0,7],over:null,focus:{x:0,y:0},
  cue(){const f=folds.find(q=>q.goal>.5);if((phase==='fold'||phase==='push')&&f)return {from:knee(f)};if(phase==='push')return {from:{x:0,y:-.1},hold:.45};if(phase==='screws'){const q=bolts[n];return {from:{x:.5,y:q.y},via:Array.from({length:Math.ceil(turns*12)+3},(_,i)=>({x:.5*Math.cos((i+1)*Math.PI/6),y:q.y-.5*Math.sin((i+1)*Math.PI/6)})),slow:true};}return null;},
  down(p){
   if(phase==='fold'||phase==='push'){
    const f=ruck().sort((a,c)=>Math.hypot(knee(a).x-p.x,knee(a).y-p.y)-Math.hypot(knee(c).x-p.x,knee(c).y-p.y))[0];
    if(f&&near(p,knee(f),.80)){f.goal=0;f.vel-=9;b.sfx('zip',1+Math.random()*.25);b.sfx('squeak',1.25);b.reach(knee(f).x*.8,knee(f).y,1);b.burst(knee(f).x,knee(f).y,'dust',3);
     if(!ruck().length){if(phase==='fold'){phase='push';run.hint='Now lean on it. Hold to push it in.';b.pop('All in. Quick, before they notice.',true,{x:0,y:2.2});run.parts=[2,7];}else run.hint='Hold to push';}return;}
    if(phase==='push'&&near(p,{x:0,y:0},1.5)){pushing=true;grind=0;b.reach(.25,-.3,1.3);}
    else if(phase==='fold')b.pop('Fold the wires in first',false,p);
   }else if(phase==='screws')from=Math.atan2(p.y-bolts[n].y,p.x);
  },
  move(p){
   if(phase!=='screws'||from===null)return;const q=bolts[n],r=Math.hypot(p.x,p.y-q.y);if(r<.12)return;
   const a=Math.atan2(p.y-q.y,p.x),t=Math.atan2(Math.sin(from-a),Math.cos(from-a));from=a;if(Math.abs(t)>1.4)return;
   // Righty tighty.
   const old=Math.floor(q.turn*8);q.turn=Math.max(0,q.turn+t/(2*Math.PI));q.m.rotation.z=-q.turn*2*Math.PI;q.m.position.z=.9-.42*Math.min(1,q.turn/turns);b.reach(.1,q.y-.05,.7,0,q.turn*6);
   if(Math.floor(q.turn*8)!==old)b.sfx('ratchet',.8+.5*q.turn/turns);
   if(q.turn>=turns){b.sfx('good');b.burst(0,q.y,'spark',5);n++;from=null;run.parts=[5+n,7];if(n===2)cover();else run.hint='And the bottom one';}
  },
  up(){pushing=false;from=null;if(phase!=='done')b.rest();},
  tick(dt,t){
   const stuck=ruck().length>0;
   if(phase==='push'&&pushing){
    if(!stuck){
     depth+=dt*.62;pinch=0;grind-=dt;b.shake=Math.max(b.shake,.10+.10*depth);if(grind<=0){grind=.2;b.sfx('slide',.8+depth*.5);}
     if(stops.length&&depth>=stops[0]){
      // SPROING.
      stops.shift();const many=stops.length?1:2;shuffle([...folds]).slice(0,many).forEach(f=>{f.goal=1;f.vel=13;});depth-=.07;b.sfx('squeak',.62);b.sfx('pop',.8);b.shake=.7;run.parts=[5-stops.length-(stops.length?0:1)+0,7];run.hint=many>1?'Two at once! Tap them back in':'It popped out! Let go and tap it back in';
      b.pop(quips[said++%quips.length],false,{x:0,y:2.25});
     }
     if(depth>=1){depth=1;phase='screws';pushing=false;b.rest();b.sfx('clunk');b.sfx('thud');b.shake=1;b.pop(pick(['It’s in. Nobody breathe.','Flush! Take a photo.','In. You may cry a little.']),true,{x:0,y:2.25});b.hold('driver');run.parts=[5,7];run.hint='Draw circles to turn the screw. Righty tighty.';}
    }else{
     pinch+=dt*.95;b.shake=Math.max(b.shake,.35);
     if(pinch>1){pinch=0;score-=.2;if(!faults.includes('pinched'))faults.push('pinched');ruck().forEach(f=>{f.goal=0;});b.sfx('bad');b.sfx('snap');b.pop('CRUNCH. You pinched that one.',false);}
    }
   }else if(phase==='push'&&depth>0&&!stuck)depth=Math.max(0,depth-dt*.03);
   for(const f of folds){
    f.vel+=((f.goal-f.out)*210-f.vel*(f.goal?7:16))*dt;f.out=clamp(f.out+f.vel*dt,-.05,1.5);f.wob+=dt*(4+3*f.out);
    const k=knee(f),j=.05*f.out*Math.sin(f.wob*2.1),q=z();f.w.set([v(f.x*.62,f.y*1.15,-.28),v(k.x+j,k.y+.30*f.out*Math.sign(f.y)+j,.20+q*.35),v(k.x+j*1.5,k.y-.26*f.out*Math.sign(f.y),.12+q*.75),v(f.x*.46,f.y*.62,Math.max(-.2,q-.22))]);
   }
   body.position.z+=(z()-body.position.z)*(1-Math.exp(-dt*22));const w=(1-depth)*(phase==='push'?1:.6);body.rotation.set(.05*w*Math.sin(t*2.3)+(pushing?.03*Math.sin(t*41):0),.07*w*Math.sin(t*1.7),.045*w*Math.sin(t*1.3));
   bolts.forEach((q,i)=>{q.m.visible=phase==='screws'&&i<=n||phase==='done';});
   mark.beat(t);const f=ruck()[0];mark.put(phase==='screws'&&n<2?{x:0,y:bolts[n].y}:f&&f.out>.5?knee(f):null,1.7);
  }};
 function cover(){
  phase='done';b.rest();b.hold('none');mark.put(null);
  const plate=model(k=>{for(const x of [-1,1])k.box(tone.white,x*1.14,0,0,.44,4.0,.1,{r:.05,f:'gloss'});for(const y of [-1,1])k.box(tone.white,0,y*1.72,0,2.2,.56,.1,{r:.05,f:'gloss'});});b.add(plate,4,1.5,1.6);
  b.tween(.42,k=>{plate.position.set(4*(1-k),1.5*(1-k),1.6-1.05*k);plate.rotation.z=(1-k)*.9;},()=>{b.sfx('snap');b.sfx('great');b.shake=.5;for(const y of [-1.2,0,1.2])b.burst(0,y,'spark',7);b.pop(faults.length?'Looks great from here.':'Slots straight. Plate flush. Chef’s kiss.',true,{x:0,y:2.35});});
  run.parts=[7,7];run.hint='';b.after(1.5,()=>{run.over={score:clamp(score,.1,1),faults};});
 }
 void s;return run;
};

// ------------------------------------------------------------------ splices
const splice:Make=(b,s)=>{
 b.frame(4.3,4.7,0,.15);
 const hues:Hue[]=(['black','white','bare'] as Hue[]).slice(0,s.n??2),burnt=(s.n??2)===2;
 b.add(model(k=>{k.rod(0x55606c,0,0,-.42,2.05,.6,{rx:half});k.rod(0x3a424b,0,0,-.12,1.85,.05,{rx:half});}));
 const A=hues.map((h,i)=>loose(b,h,v(-2.4,1.1-i*1.1,.1),v(-.95,1.0-i*1.0,.55),.085,1.14)),order=shuffle(hues.map((_,i)=>i)),B=hues.map((h,i)=>loose(b,h,v(2.4,1.1-order[i]*1.1,.1),v(.95,1.0-order[i]*1.0,.55),.085,1.14));
 let phase:'cut'|'join'|'twist'='join',held:End|null=null,i=0,turns=0,cap:T.Group|null=null,start:Pt|null=null,score=1,cutK=0;const tape=new T.Group();
 if(burnt){phase='cut';tape.add(model(k=>{k.ball(tone.pink,0,0,0,.44,{sx:1.5,sy:.95});k.ball(0x3a2620,.42,.05,.12,.2);k.ball(0x2a1c18,-.3,-.12,.2,.16);for(const a of [-.3,0,.3])k.ring(0xe06d9f,a,0,0,.40,.045,{ry:half});}));b.add(tape,0,.5,.55);b.hold('snips');}
 const mark=ring(b,.32,blue);const line=new T.Mesh(new T.PlaneGeometry(.05,1.5),glow(0xffffff,.9));line.visible=burnt;line.position.set(-.95,.5,.9);b.root.add(line);
 const mate=()=>B.find(x=>x.hue===hues[i])!;
 const run:Run={hint:burnt?'Cut the burnt splice off at both lines':'Match the colors, then twist on a connector',parts:[0,hues.length+ +burnt],over:null,focus:{x:0,y:.2},
  cue(){if(phase==='cut')return {from:{x:cutK?.95:-.95,y:.5}};if(phase==='join')return {from:{x:A[i].at.x,y:A[i].at.y},to:{x:mate().at.x,y:mate().at.y}};return {from:{x:-.5,y:joint().y-.2},to:{x:.8,y:joint().y-.2}};},
  down(p){
   if(phase==='cut'){const x=cutK?.95:-.95;if(!near(p,{x,y:.5},.8))return;b.reach(x,.5,.7);b.sfx('snap');b.burst(x,.5,'spark',6);cutK++;
    if(cutK===1)line.position.x=.95;else{line.visible=false;b.tween(.8,k=>{tape.position.set(k*.6,.5-k*k*6,.55+k*1.6);tape.rotation.z=k*5;});b.pop('Goodbye, pink tape.',true,{x:0,y:1.6});b.after(.3,()=>{phase='join';b.hold('none');b.rest();run.parts=[1,hues.length+1];run.hint='Good copper only. Match the colors.';});}
   }else if(phase==='join'){const x=A.find(q=>!q.spot&&near(p,q.at,.6));if(x){held=x;i=hues.indexOf(x.hue);}}
   else start=p;
  },
  move(p){
   if(held){held.at.set(p.x,p.y+.12,.7);b.reach(p.x,p.y+.1,1);}
   if(phase==='twist'&&start&&p.x-start.x>.62){start={x:p.x,y:p.y};twist();}
   if(phase==='twist'&&start&&p.x<start.x)start.x=p.x;
  },
  up(){start=null;if(!held)return;const x=held;held=null;b.rest();const hit=B.find(q=>!q.spot&&near(q.at,x.at,.5));
   if(!hit)return;if(hit.hue!==x.hue){b.pop(hueName[x.hue]+' to '+hueName[hit.hue]+'? That’s how Larry got his nickname.',false,x.at);b.sfx('buzz');score-=.12;return;}
   x.spot=hit.spot='joined';const y=hit.home.y,mx=0;x.at.set(mx-.02,y+.02,.7);hit.at.set(mx+.02,y+.02,.7);for(const q of [x,hit]){q.free=false;q.wire.set([q.root,v(q.root.x*.45,y-.5,.5),v(q===x?-.09:.09,y-.35,.65),v(q===x?-.05:.05,y+.18,.7)],.45);}
   cap=connector(pick([tone.orange,tone.red,tone.blue]));b.add(cap,mx,y+.9,.7);b.tween(.25,k=>{cap!.position.y=y+.9-.86*k;});b.sfx('click');phase='twist';turns=0;run.hint='Swipe right to twist it on. Three good turns.';},
  tick(dt,t){mark.beat(t);for(const q of A)if(!q.spot&&q!==held)spring(q,q.home,dt);mark.put(phase==='cut'?{x:cutK?.95:-.95,y:.5}:null);}};
 const joint=()=>({x:0,y:mate().home.y+.3});
 function twist(){
  if(!cap)return;turns++;const from=cap.rotation.y,c=cap,y0=c.position.y;b.tween(.22,k=>{c.rotation.y=from+k*2.4;c.position.y=y0-.05*k;});b.sfx('ratchet',.9+turns*.12);b.reach(.25,joint().y+.1,1.3);
  if(turns<3)return;b.sfx('great');b.pop('Tug test. Solid.',true,joint());b.burst(0,joint().y,'spark',5);phase='join';cap=null;const n=A.filter(q=>q.spot).length;run.parts=[n+ +burnt,hues.length+ +burnt];b.after(.3,()=>b.rest());
  if(n>=hues.length){phase='done' as typeof phase;b.after(.8,()=>{run.over={score:clamp(score,.1,1),faults:[]};});}else{i=hues.findIndex((_,q)=>!A[q].spot);run.hint='Next pair';}
 }
 return run;
};

// ------------------------------------------------------------------ land a breaker
const land:Make=(b,s,e)=>{
 const amps=s.amps??20,poles=s.poles??1,wire=s.wire??12;b.backdrop(true,-.68);b.frame(4.3,6.75,0,.05);
 b.add(model(k=>{k.box(0x7d8791,0,.2,-.5,4.3,6.2,.3,{r:.06});k.box(tone.coal,0,.75,-.28,1.5,3.5,.12,{r:.04});for(const x of [-.22,.22])k.box(tone.silver,x,.75,-.18,.2,3.4,.06,{f:'metal',r:.02});
  k.box(tone.silver,-1.72,.75,-.2,.28,2.6,.24,{f:'metal',r:.04});k.box(0xc9863f,1.72,.75,-.2,.28,2.6,.24,{f:'metal',r:.04});for(let i=0;i<6;i++){k.rod(tone.black,-1.72,-.3+i*.42,-.06,.075,.06,{rx:half});k.rod(tone.black,1.72,-.3+i*.42,-.06,.075,.06,{rx:half});}
  k.box(tone.white,0,-2.55,-.2,4.0,1.35,.2,{r:.12});}));
 b.add(lettering('NEUTRAL',.95,.24,{fg:'#1b1d21',bg:'#f7f5ef',radius:.3}),-1.55,2.35,.1);b.add(lettering('GROUND',.95,.24,{fg:'#fff',bg:'#3a9a5b',radius:.3}),1.55,2.35,.1);
 for(const y of [2.05,-.55]){const p=breaker(pick([15,20]),1);p.group.rotation.z=0;throwTo(p,1);b.add(p.group,0,y,0);}
 const slot={x:0,y:.75},opts=shuffle([...new Set([[amps,poles],[amps===15?20:15,1],[amps===30?20:30,amps>=30?2:1],[amps>=40?60:40,2]].map(x=>x.join('/')))]).slice(0,4).map(x=>x.split('/').map(Number)).slice(0,4);
 if(!opts.some(o=>o[0]===amps&&o[1]===poles))opts[0]=[amps,poles];
 const tray=opts.map(([a,p],i)=>{const q=breaker(a,p);throwTo(q,0);const x=(i-(opts.length-1)/2)*1.0;b.add(q.group,x,-2.42,.25);q.group.scale.setScalar(.66);const l=lettering(a+'A'+(p>1?' 2-pole':''),.92,.24,{fg:'#1b1d21'});b.add(l,x,-3.02,.0);return {q,x,a,p,l};});
 const card=lettering((wire===8&&amps===50?'6':wire)+' AWG copper'+(amps===40?'\n32 A, all night':''),2.2,.5,{fg:'#fff',bg:'#1b1d21',radius:.2,size:.7});b.add(card,0,3.05,.2);
 const hot:[Hue,string][]=poles===2?[['black','hot'],['red','hot2']]:[['black','hot']],rest:[Hue,string][]=amps===40?[['green','ground']]:[...(poles===2&&amps!==30?[]:[['white','neutral'] as [Hue,string]]),['bare','ground']];
 let phase:'pick'|'wires'|'tight'='pick',drag:typeof tray[number]|null=null,score=1,set:Pole|null=null,ends:End[]=[],held:End|null=null,screwing=0;const faults:string[]=[],torque=new Torque(b,e.driver,.4),mark=ring(b,.27,blue);
 const spot:Record<string,Pt>={hot:{x:-.62,y:poles===2?1.0:.75},hot2:{x:-.62,y:.5},neutral:{x:-1.72,y:.54},ground:{x:1.72,y:.54}};
 const why=(a:number,p:number)=>p!==poles?(poles===2?'You need both hot legs. Two poles.':'That’s a two-pole. This circuit has one hot.'):a>amps?a+' amps on this wire? The wire would be the fuse.':'It would trip all day long.';
 const lugs=()=>[spot.hot,...(poles===2?[spot.hot2]:[])];
 const run:Run={hint:'Pick the breaker that matches the wire',parts:[0,3],over:null,focus:{x:0,y:.3},
  cue(){if(phase==='pick'){const q=tray.find(x=>x.a===amps&&x.p===poles)!;return {from:{x:q.x,y:-2.42},to:slot};}if(phase==='wires'){const x=ends.find(q=>!q.spot);return x?{from:{x:x.at.x,y:x.at.y},to:spot[(x as End&{want:string}).want]}:null;}return phase==='tight'?{from:lugs()[screwing],hold:.70}:null;},
  down(p){if(phase==='pick')drag=tray.find(x=>near(p,{x:x.x,y:-2.42},.55))??null;else if(phase==='wires')held=[...ends].filter(q=>!q.spot).sort((a,c)=>Math.hypot(a.at.x-p.x,a.at.y-p.y)-Math.hypot(c.at.x-p.x,c.at.y-p.y)).find(q=>near(p,q.at,.65))??null;else if(phase==='tight'&&near(p,lugs()[screwing],.6))torque.begin(lugs()[screwing]);},
  move(p){if(drag){drag.q.group.position.set(p.x,p.y+.25,.7);b.reach(p.x+.5,p.y,1.1);}if(held){held.at.set(p.x,p.y+.18,.75);b.reach(p.x+.05,p.y+.12,1);}},
  up(){
   if(drag){const q=drag;drag=null;b.rest();const g=q.q.group;
    if(near(g.position,slot,.8)){
     if(q.a===amps&&q.p===poles){b.sfx('clunk');b.tween(.16,k=>{g.position.lerp(v(slot.x,slot.y,0),k);g.scale.setScalar(lerp(.66,1,k));});set=q.q;b.pop('A matched pair.',true,{x:0,y:1.7});phase='wires';run.parts=[1,3];run.hint='Hot to the breaker. '+(rest.some(r=>r[0]==='white')?'White to neutral. ':'')+'Ground to ground.';tray.forEach(x=>{x.l.visible=false;if(x!==q)x.q.group.visible=false;});
      const all=[...hot,...rest];ends=all.map(([h,want],i)=>Object.assign(loose(b,h,v((i-(all.length-1)/2)*.35,-4.4,.0),v((i-(all.length-1)/2)*1.0,-2.0,.6),wire<=10?.085:.062,1.12),{want}));return;}
     score-=.18;b.sfx('buzz');b.pop(why(q.a,q.p),false,{x:0,y:1.9});
    }b.tween(.25,k=>g.position.lerp(v(q.x,-2.42,.25),k));}
   if(held){const x=held as End&{want:string};held=null;b.rest();const at=Object.entries(spot).filter(([id])=>id!=='hot2'||poles===2).map(([id,p])=>({id,d:Math.hypot(p.x-x.at.x,p.y-x.at.y)})).sort((a,c)=>a.d-c.d)[0];
    if(at.d<.6){const okay=x.want.startsWith('hot')?at.id.startsWith('hot')&&!ends.some(q=>q.spot===at.id):at.id===x.want;
     if(okay){x.spot=at.id;x.at.set(spot[at.id].x,spot[at.id].y,at.id.startsWith('hot')?.3:.05);b.sfx('click');if(ends.every(q=>q.spot)){phase='tight';run.parts=[2,3];b.hold('driver');run.hint='Torque it to the number on the label. Let go in the blue.';}}
     else{score-=.1;b.sfx('buzz');b.pop(at.id.startsWith('hot')?'That one doesn’t go on a breaker.':x.want.startsWith('hot')?'Hot wire on a metal bar? No thank you.':'Wrong bar.',false,spot[at.id]);}}}
   if(phase==='tight'){const r=torque.end();if(r)seat(r);}
  },
  tick(dt,t){mark.beat(t);for(const x of ends)if(!x.spot&&x!==held)spring(x,x.home,dt);if(phase==='tight'){mark.put(torque.on?null:lugs()[screwing]);if(torque.tick(dt)==='crushed')seat('crushed');}else mark.put(phase==='pick'&&!drag?null:drag?slot:null);}};
 function seat(r:'loose'|'good'|'crushed'){
  const p=lugs()[screwing];if(r==='loose'){b.pop('Not there yet.',false,p);return;}if(r==='crushed'){score-=.12;b.sfx('snap');b.pop('Too tight. Start over on that one.',false,p);return;}
  b.sfx('good');b.pop('Click. Right on the number.',true,p);screwing++;if(screwing<lugs().length)return;phase='done' as typeof phase;run.parts=[3,3];b.rest();mark.put(null);void set;b.after(.7,()=>{run.over={score:clamp(score,.1,1),faults};});
 }
 return run;
};

// ------------------------------------------------------------------ throw it
const energize:Make=(b,s,e)=>{
 b.backdrop(true,-.92);b.frame(3.8,5.4,0,.3);b.power=0;b.add(model(k=>{k.box(0x6d7680,0,0,-.7,4.6,7,.4,{r:.08});k.box(tone.coal,0,0,-.42,2.6,3.9,.2,{r:.1});}));
 const label=lettering(s.circuit??'ON',2.0,.5,{fg:'#1b1d21',bg:'#f7f5ef',radius:.15});b.add(label,0,2.45,.0);b.add(lettering('ON',.7,.36,{fg:'#fff'}),0,1.42,.0);b.add(lettering('OFF',.7,.36,{fg:'#8b95a0'}),0,-1.42,.0);
 const g=new T.Group();b.add(g,0,0,0);g.add(model(k=>{k.box(0x23262b,0,0,-.1,1.5,2.3,.6,{r:.12});k.box(0x34383f,0,0,.2,.9,1.7,.14,{r:.08});}));const handle=new T.Group();handle.add(model(k=>{k.box(tone.black,0,0,.3,.72,.5,.75,{r:.14,f:'gloss'});k.box(tone.white,0,0,.69,.36,.09,.02,{r:.02});}));g.add(handle);
 const L=lock();L.scale.setScalar(1.05);b.add(L,.0,-.62,1.0);const place=(k:number)=>{handle.position.y=lerp(-.5,.5,k);handle.rotation.x=lerp(.45,-.45,k);};place(0);
 let phase:'unlock'|'throw'='unlock',drag=false,from=0,k=0,tries=0;const mark=ring(b,.5,blue);
 const run:Run={hint:'Your lock, your key. Take it off.',parts:[0,2],over:null,focus:{x:0,y:0},cue(){return phase==='unlock'?{from:{x:0,y:-.8}}:{from:{x:0,y:-.5},to:{x:0,y:1.3}};},
  down(p){
   if(phase==='unlock'){if(!near(p,{x:0,y:-.8},1.1))return;b.hold('key');b.reach(0,-.8,1.2);b.sfx('click');b.after(.3,()=>{b.sfx('snap');b.tween(.7,q=>{L.position.set(q*1.0,-.62-q*q*5,1+q);L.rotation.z=-q*2;});b.rest();b.hold('none');phase='throw';run.parts=[1,2];run.hint='Say “clear!” Then push it up.';});phase='wait' as typeof phase;}
   else if(phase==='throw'){drag=near(p,{x:0,y:-.4},1.3);from=p.y;}
  },
  move(p){if(!drag||phase!=='throw')return;k=clamp((p.y-from)/1.5,0,1);place(k<.75?k*.42:k);b.reach(.1,handle.position.y-.2,1.4);if(k>.82)on();},
  up(){if(drag&&phase==='throw'){drag=false;b.rest();b.tween(.12,q=>place(lerp(handle.position.y+.5,0,q)));}},
  tick(dt,t){mark.beat(t);mark.put(phase==='unlock'?{x:0,y:-.8}:null);}};
 function on(){
  drag=false;phase='done' as typeof phase;b.rest();b.tween(.07,q=>place(lerp(.6,1,q)));b.sfx('clunk',.8);b.shake=.8;tries++;
  const bad=e.wiring==='short'||e.wiring==='open';
  if(e.wiring==='short'){b.after(.12,()=>{b.sfx('boom');b.shake=2.4;b.burst(0,.4,'spark',40);b.burst(0,.8,'smoke',14);b.tween(.1,q=>place(lerp(1,.45,q)));b.pop('BANG. It tripped. That’s the breaker saving your life.',false,{x:0,y:1.9});});}
  else if(bad)b.after(.2,()=>{b.sfx('bad');b.pop('Nothing. A wire’s in the wrong place.',false,{x:0,y:1.9});});
  else b.after(.1,()=>{b.power=1;b.sfx('hum');b.sfx('great');b.burst(0,1,'confetti',46);b.pop(pick(['Let there be light!','It’s alive!','Power to the people!']),true,{x:0,y:2.2});});
  run.parts=[2,2];b.after(bad?2.0:1.5,()=>{run.over={score:1,faults:[],trip:bad,wiring:e.wiring};});
 }
 return run;
};

// ------------------------------------------------------------------ plug in and test
const gfci:Make=(b,s,e)=>{
 b.frame(4.1,5.1,0,-.35);
 const d=device('gfci'),Y=-.1;b.add(model(k=>{k.box(tone.white,0,Y,-.02,1.95,3.2,.14,{r:.12,f:'gloss'});}));d.group.scale.setScalar(1.12);b.add(d.group,0,Y,-.02);d.screws.forEach(q=>{q.mesh.visible=false;});d.group.children.forEach(c=>{if((c as T.Mesh).material&&c!==d.test&&c!==d.reset&&Math.abs(c.position.x)>.8)c.visible=false;});
 const p=plugTester();b.add(p.group,1.42,-2.2,.5);p.group.scale.setScalar(.95);const wiringOf=e.wiring??'ok',seat={x:0,y:Y+.66*1.12-.06};
 const lamp=new T.Mesh(new T.CircleGeometry(.05,16),glow(0x6be08a));lamp.position.set(.42,.0,.20);d.group.add(lamp);
 let phase:'plug'|'test'|'reset'='plug',drag=false;const mark=ring(b,.34,blue);const T0={x:0,y:Y+.118},R0={x:0,y:Y-.118};
 const run:Run={hint:'Plug in the tester',parts:[0,3],over:null,focus:{x:0,y:0},cue(){return phase==='plug'?{from:{x:p.group.position.x,y:p.group.position.y},to:seat}:{from:phase==='test'?T0:R0};},
  down(q){
   if(phase==='plug'){drag=near(q,p.group.position,.9);return;}
   if(phase==='test'&&near(q,T0,.55)){b.reach(T0.x,T0.y-.1,.7);press(d.test!);b.sfx('click');b.after(.35,()=>b.rest());
    if(wiringOf==='load'){b.sfx('bad');b.pop('No click. LINE and LOAD are swapped. It isn’t protecting anybody.',false,{x:0,y:2.4});phase='done' as typeof phase;b.after(1.9,()=>{run.over={score:.6,faults:[],trip:true,wiring:'load'};});return;}
    p.show([0,0,0]);lamp.visible=false;b.sfx('snap');b.pop('Snap! It cut the power in a blink.',true,{x:0,y:2.4});phase='reset';run.parts=[2,3];run.hint='Press RESET to bring it back';}
   else if(phase==='reset'&&near(q,R0,.55)){b.reach(R0.x,R0.y-.1,.7);press(d.reset!);b.sfx('clunk',1.3);p.show([0,1,1]);lamp.visible=true;phase='done' as typeof phase;run.parts=[3,3];b.sfx('great');b.burst(0,1,'confetti',30);b.pop('Works exactly like it should.',true,{x:0,y:2.4});b.after(.4,()=>b.rest());b.after(1.4,()=>{run.over={score:1,faults:[]};});}
  },
  move(q){if(drag){p.group.position.set(q.x,q.y+.15,.7);b.reach(q.x+.5,q.y-.4,1.4);}},
  up(){if(!drag)return;drag=false;b.rest();if(!near(p.group.position,seat,.7))return;b.tween(.15,k=>p.group.position.lerp(v(seat.x,seat.y+.0,.12),k));b.sfx('thud');p.group.position.y=seat.y;
   b.after(.25,()=>{
    if(wiringOf==='reversed'){p.show([1,0,1]);b.sfx('buzz');b.pop('Red light. Hot and neutral are reversed.',false,{x:0,y:2.4});phase='done' as typeof phase;b.after(1.9,()=>{run.over={score:.6,faults:[],trip:true,wiring:'reversed'};});return;}
    p.show([0,1,1]);b.sfx('good');b.pop('Two ambers. Wired right.',true,{x:0,y:2.4});p.group.position.set(1.42,-2.0,.4);b.tween(.3,()=>{});p.group.scale.setScalar(.8);phase='test';run.parts=[1,3];run.hint='Press TEST. It should trip.';});},
  tick(dt,t){mark.beat(t);mark.put(phase==='plug'?(drag?seat:null):phase==='test'?T0:phase==='reset'?R0:null,.7);}};
 const press=(m:T.Mesh)=>{const z=m.position.z;b.tween(.16,k=>{m.position.z=z-.05*Math.sin(k*Math.PI);});};
 return run;
};

// ------------------------------------------------------------------ three-way switches
/** Does the light get power? Works out the circuit from where each wire landed. */
export function lit(on:Record<string,string>,s1:boolean,s2:boolean){
 const link=new Map<string,string[]>(),join=(a:string,b:string)=>{if(!a||!b)return;(link.get(a)??link.set(a,[]).get(a)!).push(b);(link.get(b)??link.set(b,[]).get(b)!).push(a);};
 join('hot',on.feed);join('lamp',on.leg);join(on.t1a,on.t1b);join(on.t2a,on.t2b);join('1common',s1?'1a':'1b');join('2common',s2?'2a':'2b');
 const seen=new Set(['hot']),q=['hot'];while(q.length){const n=q.shift()!;if(n==='lamp')return true;for(const m of link.get(n)??[])if(!seen.has(m)){seen.add(m);q.push(m);}}return false;
}
const threeway:Make=(b,s,e)=>{
 b.frame(4.5,6.8,0,.15);
 const A=threeWay(),B=threeWay(),X=1.12,Y=-.15;b.add(model(k=>{for(const x of [-X,X])k.box(0x4a5a6a,x,Y,-.45,1.75,2.7,.5,{r:.08});k.rod(0x4a5a6a,0,3.0,-.3,.55,.4,{rx:half});}));b.add(A.group,-X,Y,.1);b.add(B.group,X,Y,.1);b.add(lettering('DOWNSTAIRS',1.5,.26,{fg:'#1b1d21'}),-X,-1.75,.1);b.add(lettering('UPSTAIRS',1.5,.26,{fg:'#1b1d21'}),X,-1.75,.1);
 const lamp=bulb();b.add(lamp.group,0,3.0,.4);lamp.group.scale.setScalar(.72);
 type Lead=End&{id:string;side:number};
 const mk=(id:string,h:Hue,side:number,root:T.Vector3,x:number,y:number):Lead=>Object.assign(loose(b,h,root,v(x,y,.65),.055,1.12),{id,side});
 const leads:Lead[]=[mk('feed','black',1,v(-2.4,-2.2,0),-1.9,-2.5),mk('t1a','red',1,v(0,1.55,-.2),-.35,1.75),mk('t2a','white',1,v(-.1,1.75,-.2),-1.0,1.95),mk('leg','black',2,v(.5,3.0,0),1.8,2.2),mk('t1b','red',2,v(0,1.55,-.2),.35,1.55),mk('t2b','white',2,v(.1,1.75,-.2),1.05,1.85)];
 const spots=[...A.screws.map(q=>({id:'1'+q.id,x:-X+q.x,y:Y+q.y,side:1})),...B.screws.map(q=>({id:'2'+q.id,x:X+q.x,y:Y+q.y,side:2}))];
 const note=(t:string,p:Pt)=>b.add(lettering(t,1.0,.24,{fg:'#fff',bg:'#1b1d21',radius:.3}),p.x,p.y,.9);note('HOT IN',{x:-1.5,y:-2.95});note('TO LIGHT',{x:1.45,y:2.62});
 let held:Lead|null=null,s1=true,s2=true,phase:'wire'|'test'='wire',tried=new Set<string>(),score=1,seenOn=false,seenOff=false,flips=0;const mark=ring(b,.24,blue);
 const map=()=>Object.fromEntries(leads.map(x=>[x.id,x.spot??''])) as Record<string,string>;
 const good=(x:Lead)=>x.id==='feed'?'1common':x.id==='leg'?'2common':spots.find(q=>q.side===x.side&&!q.id.endsWith('common')&&!leads.some(o=>o!==x&&o.spot===q.id))!.id;
 const right=()=>{const m=map();return m.feed==='1common'&&m.leg==='2common'&&['1a','1b'].includes(m.t1a)&&['1a','1b'].includes(m.t2a)&&['2a','2b'].includes(m.t1b)&&['2a','2b'].includes(m.t2b);};
 const pose=()=>{A.toggle.rotation.x=s1?0:.95;B.toggle.rotation.x=s2?0:.95;A.toggle.position.y=s1?0:-.24;B.toggle.position.y=s2?0:-.24;const on=phase==='test'&&lit(map(),s1,s2);lamp.set(on?1:0);if(phase==='test'){if(on)seenOn=true;else seenOff=true;}return on;};
 const run:Run={hint:'Hot goes on one dark screw. The light goes on the other. Travelers on brass.',parts:[0,3],over:null,focus:{x:0,y:0},
  cue(){const wrong=leads.find(x=>x.spot&&(x.id==='feed'?x.spot!=='1common':x.id==='leg'?x.spot!=='2common':x.spot.endsWith('common')));const x=wrong??leads.find(q=>!q.spot);if(x&&phase==='wire'){const id=good(x),q=spots.find(z=>z.id===id)!;return {from:{x:x.at.x,y:x.at.y},to:q};}const n=flips%2;return {from:{x:n?X:-X,y:Y}};},
  down(p){
   if(phase==='test'){const one=near(p,{x:-X,y:Y},.6),two=near(p,{x:X,y:Y},.6);if(one||two){if(one)s1=!s1;else s2=!s2;flips++;b.sfx('click');b.reach(one?-X:X,Y,.6);const on=pose();tried.add(+s1+''+ +s2);
      if(on)b.sfx('hum');if(flips>=4){b.rest();if(right()&&tried.size===4)win();else fail();}}return;}
   held=[...leads].sort((a,c)=>Math.hypot(a.at.x-p.x,a.at.y-p.y)-Math.hypot(c.at.x-p.x,c.at.y-p.y)).find(q=>near(p,q.at,.45))??null;if(held)held.spot=null;},
  move(p){if(held){held.at.set(p.x,p.y+.18,.8);b.reach(p.x,p.y+.12,1);}},
  up(){if(!held)return;const x=held;held=null;b.rest();const q=spots.filter(z=>z.side===x.side&&!leads.some(o=>o.spot===z.id)).map(z=>({z,d:Math.hypot(z.x-x.at.x,z.y-x.at.y)})).sort((a,c)=>a.d-c.d)[0];
   if(q&&q.d<.42){x.spot=q.z.id;x.at.set(q.z.x,q.z.y,.2);b.sfx('click');}const n=leads.filter(k=>k.spot).length;run.parts=[n===6?1:0,3];if(n===6){phase='test';flips=0;tried=new Set();b.power=.6;run.parts=[1,3];run.hint='Flip both switches. Each flip should change the light.';b.pop('Moment of truth. Temporary power on.',true,{x:0,y:.95});pose();}},
  tick(dt,t){mark.beat(t);for(const x of leads)if(!x.spot&&x!==held)spring(x,x.home,dt);const x=held??leads.find(q=>!q.spot);mark.put(e.tala&&x&&phase==='wire'?spots.find(q=>q.id===good(x))!:null);}};
 function win(){phase='done' as typeof phase;run.parts=[3,3];b.sfx('great');b.burst(0,2.6,'confetti',36);b.pop('Every flip works. Rest easy, Harold.',true,{x:0,y:.95});lamp.set(1);b.after(1.4,()=>{b.power=0;run.over={score:clamp(score,.1,1),faults:[]};});}
 function fail(){score-=.14;b.sfx('bad');b.power=0;b.pop(seenOn?'It only works sometimes. A traveler and a common are swapped.':'No light at all. Check the dark screws.',false,{x:0,y:.95});phase='wire';seenOn=seenOff=false;lamp.set(0);run.parts=[1,3];run.hint='Move a wire. Dark screw: hot on one, light on the other.';void seenOff;}
 pose();return run;
};

// ------------------------------------------------------------------ hang it level
const mount:Make=(b,s,e)=>{
 const what=s.what??'light';b.frame(...(what==='light'?[4.5,3.8,0,-.35]:what==='panel'?[4.2,5.6,0,-.3]:[3.9,4.8,0,-.3]) as [number,number,number,number]);
 const g=new T.Group(),W=what==='light'?3.7:what==='panel'?2.6:2.2,H=what==='light'?.95:what==='panel'?3.9:2.9;
 if(what==='light')g.add(model(k=>{k.box(tone.white,0,0,.05,W,H,.3,{r:.1,f:'gloss'});k.box(0xfdf6df,0,0,.22,W-.3,H-.24,.06,{r:.1});}));
 else if(what==='panel')g.add(model(k=>{k.box(0x8d97a2,0,0,0,W,H,.4,{r:.06});k.box(tone.coal,0,0,.2,W-.5,H-.6,.06,{r:.04});for(let i=0;i<8;i++)for(const x of [-.5,.5])k.box(0x2f333a,x,1.25-i*.34,.25,.86,.3,.08,{r:.03});k.box(tone.white,0,1.68,.24,1.0,.2,.02,{r:.02});}));
 else g.add(model(k=>{k.box(tone.white,0,0,.1,W,H,.42,{r:.34,f:'gloss'});k.box(tone.black,0,.35,.32,W-.5,1.1,.05,{r:.2,f:'gloss'});k.rod(tone.coal,0,-1.02,.32,.3,.2,{rx:half});}));
 const screwsAt:Pt[]=what==='light'?[{x:-1.5,y:0},{x:1.5,y:0}]:[{x:-W/2+.24,y:H/2-.24},{x:W/2-.24,y:H/2-.24},{x:W/2-.24,y:-H/2+.24},{x:-W/2+.24,y:-H/2+.24}];
 const caps=screwsAt.map(p=>{const m=screw('silver',.11);m.position.set(p.x,p.y,.42);g.add(m);m.visible=false;return m;});b.add(g,0,-.55,.1);
 const vial=new T.Group();vial.add(model(k=>{k.box(tone.coal,0,0,0,2.6,.44,.24,{r:.08});k.box(blue,0,0,0,2.7,.18,.2,{r:.05});k.box(0xcfe3a8,0,0,.12,1.3,.26,.06,{r:.1});for(const x of [-.18,.18])k.box(tone.black,x,0,.155,.025,.26,.01,{r:0});}));const bub=new T.Mesh(new T.SphereGeometry(.11,14,10).scale(1.5,1,.5),new T.MeshBasicMaterial({color:0xf8ffe6}));bub.position.z=.17;vial.add(bub);vial.position.set(0,H/2+.26,.2);g.add(vial);
 // It's heavy, it's awkward and it would like to be on the floor. Lift whichever side is low.
 const band=e.laser?.095:.070,need=e.driver?.62:.85,shocks=shuffle(['ACHOO!','A bee. An actual bee.','Your phone buzzes. It’s your mom.','Somebody slams a door.','Your nose itches. Of course it does.','“Need any help?” says someone, not helping.']);
 let ang=(Math.random()<.5?-1:1)*.17,spin=0,grab:Pt|null=null,lift=0,i=0,drive=0,out=0,drops=0,sore=0,next=2.4+Math.random()*1.4,clock=0,tick0=0,done=false,score=1;const faults:string[]=[],mark=ring(b,.3,blue);
 const at=(p:Pt)=>({x:p.x*Math.cos(ang)-p.y*Math.sin(ang),y:p.x*Math.sin(ang)+p.y*Math.cos(ang)-.55});
 const bar=new T.Mesh(new T.RingGeometry(.34,.44,40,1,half,.001),glow(blue));bar.renderOrder=21;b.root.add(bar);let shown=-1;
 const run:Run={hint:'It’s heavy. Drag the low side up and keep the bubble centered.',parts:[0,screwsAt.length],over:null,focus:{x:0,y:-.2},
  cue(){if(done)return null;const u=clamp(-(ang*7+spin*2.1)/3.4,-.75,.75);return {from:{x:1.3,y:-.75},to:{x:1.3,y:-.75+u}};},
  down(p){grab=p;lift=0;b.sfx('tick');},
  move(p){if(grab)lift=clamp((p.y-grab.y)*(grab.x>=0?1:-1),-1.1,1.1);},
  up(){grab=null;lift=0;},
  tick(dt,t){
   // The longer it takes, the more your arms get the hang of it.
   clock+=dt;sore=Math.max(0,sore-dt);const calm=clamp((clock-16)/22,0,1),left=(1-i/screwsAt.length)*(1-.55*calm);
   if(!done)for(let q=Math.ceil(dt/.01),h=dt/q,n=0;n<q;n++){
    // Top heavy. Every screw takes some of the fight out of it.
    spin+=(2.3*Math.sin(ang)*(.25+.75*left)+lift*3.6-spin*1.7+(Math.sin(t*2.3)+Math.sin(t*3.7))*.10*left)*h;ang+=spin*h;
    if(Math.abs(ang)>.30){ang=Math.sign(ang)*.30;if(Math.abs(spin)>.35&&!sore){sore=1.4;drops++;b.sfx('thud');b.sfx('bad');b.shake=.9;b.pop(pick(['Whoa! Whoa. Okay.','That was almost a toe.','It’s heavier on that side. It’s heavier on both sides.']),false,{x:0,y:1.5});}spin*=-.25;}
   }
   if(!done&&clock>next&&left>.2&&shocks.length&&i<screwsAt.length){next=clock+3.4+Math.random()*2;spin+=(ang>=0?1:-1)*(.55+.35*Math.random());b.sfx('squeak',.8);b.shake=.6;b.pop(shocks.pop()!,false,{x:0,y:1.75});}
   const level=Math.abs(ang)<band*(1+.8*calm);
   if(!done){
    if(level){
     drive+=dt/need;tick0-=dt;if(tick0<=0){tick0=.075;b.sfx('ratchet',.85+.5*drive);}const p=at(screwsAt[i]);b.hold('driver');b.reach(p.x,p.y,.35,0,drive*16);caps[i].visible=true;caps[i].rotation.z=-drive*11;caps[i].position.z=.62-.20*Math.min(1,drive);
     if(drive>=1){drive=0;b.sfx('good');b.burst(p.x,p.y,'dust',6);i++;run.parts=[i,screwsAt.length];if(i<screwsAt.length)b.pop(['One.','Two.','Three.'][i-1],true,p);else finish2();}
    }else{out+=dt;b.rest();}
   }
   g.rotation.z=ang;g.position.y=-.55-.05*left*Math.abs(Math.sin(t*1.4))*(done?0:1);bub.position.x=clamp(-ang*3.4,-.5,.5);(bub.material as T.MeshBasicMaterial).color.setHex(level||done?0xf8ffe6:0xffb0a4);
   const n=Math.round(drive*40);if(n!==shown){shown=n;bar.geometry.dispose();bar.geometry=new T.RingGeometry(.34,.44,40,1,half-n/40*2*Math.PI,Math.max(.001,n/40*2*Math.PI));}
   bar.visible=!done&&n>0;if(!done){const p=at(screwsAt[i]);bar.position.set(p.x,p.y,.95);}
   mark.beat(t);mark.put(done||level?null:{x:ang<0?W*.36:-W*.36,y:-.55+(ang<0?-1:1)*Math.sin(ang)*W*.36},.95);
  }};
 function finish2(){
  done=true;spin=0;const a0=ang;b.rest();b.tween(.25,k=>{ang=a0*(1-k);});score=clamp(1-Math.max(0,out-3.2)*.035-drops*.05,.3,1);if(score<.66)faults.push('tilt');
  b.sfx('great');b.sfx('clunk');b.shake=.5;b.pop(score>.94?'Level, solid and nobody got hurt.':'Solid as a rock. A slightly tired rock.',true,{x:0,y:1.6});b.after(1.0,()=>{run.over={score,faults};});
 }
 return run;
};

// ------------------------------------------------------------------ ground rods
const hammer:Make=(b,s)=>{
 b.backdrop(false);b.frame(4.3,7.4,0,-.6);const G=-1.3,rods=s.n??2;
 const land=model(k=>{k.box(0x8fc3e6,0,8,-1.4,60,30,.1,{r:0,f:'glow'});k.box(0x7fb35c,0,G-.02,-.4,60,.35,1.6,{r:.06});k.box(0x8a5f3f,0,G-8.1,-.5,60,16,1.2,{r:0});for(let i=0;i<90;i++)k.ball([0x70492d,0xa67a55,0x9a9187][i%3],(i%3?-3+Math.random()*6:-14+Math.random()*28),G-.6-Math.random()*(i%3?3:8),.12,.05+Math.random()*.12,{sz:.4});});land.traverse(o=>{o.castShadow=false;});b.add(land);
 const depth=new T.Group();depth.add(model(k=>{for(let i=0;i<=8;i++)k.box(tone.white,0,-i*.33,0,i%4?.2:.34,.03,.02,{r:0});}));b.add(depth,1.85,G,.4);b.add(lettering('8 ft',.6,.28,{fg:'#fff',bg:'#1b1d21',radius:.3}),1.62,G-8*.33-.28,.45);
 let rod:T.Group,ft=0,n=0,score=1,x=-.4,swing=0,phase:'hit'|'place'='hit',misses=0,t0=0;const aim=new T.Mesh(new T.RingGeometry(.92,1,48),glow(0xffffff)),goal=new T.Mesh(new T.RingGeometry(.40,.56,48),glow(blue,.9));aim.renderOrder=goal.renderOrder=20;b.root.add(aim,goal);b.hold('hammer');
 const put=()=>{rod=b.add(model(k=>{k.rod(0xc07a45,0,-1.32,0,.075,2.64,{f:'metal'});k.rod(0xa86434,0,-2.72,0,.07,.2,{top:.075,f:'metal'});k.rod(0xd29a63,0,.0,0,.11,.08,{f:'metal'});}),x,G+2.64,.35);ft=0;};put();
 const top=()=>G+2.64-ft*.33;
 const run:Run={hint:'Tap when the white ring meets the blue one',parts:[0,rods],over:null,focus:{x:0,y:0},cue(){return {from:{x,y:top()}};},
  down(){
   if(phase!=='hit'||swing>0)return;const r=ringAt();swing=.28;const good=r>.36&&r<.62,great=r>.42&&r<.53;b.reach(x,top()+.05,.4,.0);
   if(good){const add=great?1.7:1.1;const from=ft;ft=Math.min(8,ft+add);b.tween(.09,k=>{rod.position.y=G+2.64-lerp(from,ft,k)*.33;});b.sfx('hammer',great?.85:1);b.shake=great?1.2:.7;b.burst(x,top()+.1,'spark',great?12:5);if(great)b.pop(pick(['CLANG!','Beautiful!','The neighbors felt that.']),true,{x,y:top()+1.1});}
   else{misses++;score-=.03;b.sfx('squeak');b.shake=.6;b.pop(pick(['Thumb. That was a thumb.','OW. Who put that there?','You hit... mostly air.']),false,{x,y:top()+1.1});}
   if(ft>=8){phase='wait' as typeof phase;n++;run.parts=[n,rods];b.sfx('great');b.pop('Eight feet. All the way down.',true,{x:0,y:1.6});
    if(n>=rods){b.rest();b.after(1.1,()=>{run.over={score:clamp(score,.3,1),faults:[]};});}
    else b.after(.9,()=>{b.pop('Second rod, at least 6 feet away.',true,{x:0,y:1.6});x=1.0;put();phase='hit';});}
  },
  tick(dt,t){t0+=dt;swing=Math.max(0,swing-dt);const y=top(),show=phase==='hit';aim.visible=goal.visible=show;aim.position.set(x,y,.9);goal.position.set(x,y,.9);aim.scale.setScalar(ringAt());if(show&&!swing){const r=ringAt();b.reach(x+.25+.7*Math.max(0,r-.5),y+.1+1.5*Math.max(0,r-.45),.9,-.5*Math.max(0,r-.4));}void t;}};
 const ringAt=()=>1.5-((t0*1.05)%1.25);
 return run;
};

// ------------------------------------------------------------------ load study clamps
const clamps:Make=(b)=>{
 b.backdrop(false);b.frame(4.3,7.0,0,-.15);const X=[-1.25,0,1.25],hues:[Hue,string][]=[['black','A'],['red','B'],['blue','C']];
 b.add(model(k=>{k.box(0x7d8791,0,0,-.6,60,30,.3,{r:0});for(const x of [-7.2,-2.6,2.6,7.2])k.box(0x5f6973,x,0,-.44,.05,30,.03,{r:0});k.box(tone.coal,0,2.7,-.3,3.9,1.1,.4,{r:.06});k.box(tone.coal,0,-3.1,-.3,3.9,.9,.4,{r:.06});X.forEach((x,i)=>{k.rod(insulation[hues[i][0]],x,-.2,0,.23,5.4);k.rod(tone.silver,x,2.15,0,.26,.35,{f:'metal'});});}));
 b.add(lettering('FROM THE UTILITY',2.6,.32,{fg:'#fff'}),0,2.75,.0);b.add(lettering('TO THE BUILDING',2.6,.32,{fg:'#fff'}),0,-3.1,.0);hues.forEach(([,n],i)=>b.add(lettering('Phase '+n,.9,.3,{fg:'#1b1d21',bg:'#f7f5ef',radius:.3}),X[i],1.72,.32));
 const bad=Math.floor(Math.random()*3),cts=X.map((_,i)=>{const g=new T.Group(),flip=new T.Group();flip.add(model(k=>{k.ring(tone.coal,0,0,0,.42,.15,{rx:half});k.box(tone.coal,0,0,.44,.52,.44,.2,{r:.06});}));const l=new T.Mesh(new T.CircleGeometry(.19,3,-half),new T.MeshBasicMaterial({color:0xffffff}));l.position.set(0,0,.56);flip.add(l);flip.children[0].add(model(k=>k.box(blue,0,0,.54,.46,.4,.02,{r:.05})));g.add(flip);if(i===bad)flip.rotation.z=Math.PI;b.add(g,(i-1)*1.2,-2.2,.75);return {g,flip,up:i===bad,on:-1};});
 let held=-1,moved=0,score=1,nudged=false,from:Pt={x:0,y:0};const mark=ring(b,.4,blue);
 const done=()=>{const wrong=cts.some(c=>c.up);run.button=null;if(wrong){score-=.3;b.pop('One’s reading backward. Phase power would come out wrong.',false,{x:0,y:1.0});b.sfx('bad');}else{b.sfx('great');b.pop('All three, arrows toward the load.',true,{x:0,y:1.0});}b.after(1.2,()=>{run.over={score:clamp(score,.1,1),faults:wrong?['phase']:[]};});};
 const run:Run={hint:'Clamp a sensor around each phase. Arrows point to the building. Tap one to flip it.',parts:[0,3],over:null,focus:{x:0,y:0},
  cue(){const w=cts.findIndex(c=>c.up);if(w>=0)return {from:{x:cts[w].g.position.x,y:cts[w].g.position.y}};const i=cts.findIndex(c=>c.on<0),f=[0,1,2].find(p=>!cts.some(c=>c.on===p));return i>=0&&f!==undefined?{from:{x:cts[i].g.position.x,y:cts[i].g.position.y},to:{x:X[f],y:.35}}:null;},
  down(p){held=cts.findIndex(c=>near(p,c.g.position,.62));moved=0;from=p;},
  move(p){if(held<0)return;moved=Math.max(moved,Math.hypot(p.x-from.x,p.y-from.y));if(moved<.16)return;cts[held].on=-1;cts[held].g.position.set(p.x,p.y+.2,1.1);b.reach(p.x+.4,p.y-.2,1.5);},
  up(){if(held<0)return;const c=cts[held],at=held;held=-1;b.rest();
   if(moved<.16){c.up=!c.up;const a=c.flip.rotation.z;b.tween(.2,k=>{c.flip.rotation.z=lerp(a,c.up?Math.PI:0,k);});b.sfx('click');}
   else{const i=X.findIndex((x,n)=>Math.abs(c.g.position.x-x)<.5&&c.g.position.y>-1.6&&!cts.some(q=>q.on===n));if(i>=0){c.on=i;b.tween(.14,k=>c.g.position.lerp(v(X[i],.35,.0),k));b.sfx('snap');}else b.tween(.25,k=>c.g.position.lerp(v((at-1)*1.2,-2.2,.75),k));}
   const n=cts.filter(q=>q.on>=0).length;run.parts=[n,3];run.button=n===3?{label:'Start recording',press:done}:null;if(n===3&&cts.some(q=>q.up)&&!nudged){nudged=true;run.hint='Check every arrow before you start recording';}},
  tick(dt,t){mark.beat(t);const f=[0,1,2].find(p=>!cts.some(c=>c.on===p));mark.put(held>=0&&f!==undefined?{x:X[f],y:.35}:null,1.2);}};
 return run;
};

// ------------------------------------------------------------------ counter layout
export const COUNTER={from:-2.0,to:2.0,inches:144,sink:[-.35,.45] as [number,number]};
export function covered(xs:number[]){
 const {from,to,inches,sink}=COUNTER,k=(to-from)/inches;let miss=0,all=0;
 for(let i=0;i<=inches;i++){const x=from+i*k;if(x>sink[0]&&x<sink[1])continue;all++;const wall=x<=sink[0]?-1:1;if(!xs.some(q=>(q<=(sink[0]+sink[1])/2?-1:1)===wall&&Math.abs(q-x)<=24*k+1e-6))miss++;}
 return 1-miss/all;
}
const spacing:Make=(b)=>{
 b.frame(4.7,5.9,0,-.35);
 const k=(COUNTER.to-COUNTER.from)/COUNTER.inches,top=-.7;b.add(model(m=>{m.box(0xdfe6e8,0,.35,-.02,4.6,2.1,.04,{r:0});for(let i=0;i<9;i++)for(let j=0;j<4;j++)m.box((i+j)%2?0xf4f8f9:0xe9f0f2,-2.05+i*.51,-.42+j*.5,.01,.48,.47,.03,{r:.02});m.box(tone.oak,0,top-.12,.35,4.6,.2,.9,{r:.05});m.box(tone.sage,0,top-1.35,.2,4.6,2.2,.6,{r:.04});for(let i=0;i<4;i++){m.box(0xb8ccb0,-1.62+i*1.08,top-1.3,.52,.98,1.8,.05,{r:.05});m.box(tone.brass,-1.62+i*1.08+(i%2?-.36:.36),top-.65,.58,.05,.3,.05,{f:'metal'});}
  m.box(tone.silver,.05,top-.01,.4,.78,.06,.6,{f:'metal',r:.05});m.pipe(tone.chrome,[[.05,top,.12],[.05,top+.7,.12],[.05,top+.85,.3],[.05,top+.7,.45]],.05,{f:'metal'});m.box(tone.red,-1.5,top+.22,.4,.55,.42,.36,{r:.1,f:'gloss'});m.rod(tone.blue,1.55,top+.25,.4,.22,.46,{top:.16,f:'gloss'});}));
 const cover=new T.Group();b.root.add(cover);const items:{g:T.Group;bar:T.Mesh}[]=[];const need=4;let held=-1;
 const add=(x:number)=>{const g=new T.Group();g.add(model(m=>{m.box(tone.white,0,0,.06,.34,.52,.07,{r:.04,f:'gloss'});for(const y of [.12,-.12]){m.box(tone.black,-.05,y,.1,.025,.09,.01,{r:0});m.box(tone.black,.05,y,.1,.025,.09,.01,{r:0});}}));b.add(g,x,.55,.05);const bar=new T.Mesh(new T.PlaneGeometry(48*k,.12),glow(blue,.55));bar.position.set(0,-1.06,.8);bar.renderOrder=8;g.add(bar);items.push({g,bar});};
 const gap=new T.Group();b.root.add(gap);
 const redraw=()=>{for(const c of [...gap.children]){(c as T.Mesh).geometry.dispose();gap.remove(c);}const xs=items.map(i=>i.g.position.x),s=COUNTER.sink;
  for(let i=0;i<48;i++){const x=COUNTER.from+(i+.5)*(4/48);if(x>s[0]&&x<s[1])continue;const wall=x<=s[0]?-1:1;if(xs.some(q=>(q<=(s[0]+s[1])/2?-1:1)===wall&&Math.abs(q-x)<=24*k))continue;const m=new T.Mesh(new T.PlaneGeometry(.07,.13),glow(0xd8433b));m.position.set(x,-.51,.82);m.renderOrder=9;gap.add(m);}
  const pct=Math.round(covered(xs)*100);run.parts=[Math.floor(pct/10),10];run.hint=pct>=100?'Every inch is covered':'Tap to add. Drag to move. No spot more than 24 inches from a receptacle.';run.button=items.length?{label:pct>=100?'Looks right':'Done at '+pct+'%',press:()=>{const ok=pct>=100,extra=Math.max(0,items.length-need);run.button=null;b.sfx(ok?'great':'bad');b.pop(ok?extra?'Covered. With a few spares.':'Covered, with nothing wasted.':'The blender lives in a dead zone.',ok);b.after(1,()=>{run.over={score:clamp((ok?1:.35+pct/250)-extra*.08,.1,1),faults:ok?[]:['spacing']};});}}:null;};
 const ideal=[-1.62,-.72,.95,1.62];
 const run:Run={hint:'Tap to add. Drag to move. No spot more than 24 inches from a receptacle.',parts:[0,10],over:null,focus:{x:0,y:0},cue(){return items.length<4?{from:{x:ideal[items.length],y:.55}}:null;},
  down(p){held=items.findIndex(i=>Math.abs(i.g.position.x-p.x)<.32&&Math.abs(p.y-.3)<1.4);if(held<0&&items.length<6&&p.y>-1.4&&p.y<1.8&&(p.x<COUNTER.sink[0]||p.x>COUNTER.sink[1])){add(clamp(p.x,-1.95,1.95));held=items.length-1;b.sfx('click');redraw();}},
  move(p){if(held<0)return;let x=clamp(p.x,-1.95,1.95);const s=COUNTER.sink;if(x>s[0]&&x<s[1])x=x<(s[0]+s[1])/2?s[0]:s[1];items[held].g.position.x=x;b.reach(x+.2,.3,.8);redraw();},
  up(){held=-1;b.rest();},tick(){}};
 b.add(lettering('12 feet of counter',2.4,.34,{fg:'#1b1d21'}),0,2.3,.1);redraw();return run;
};
void Batch;
export const bench:Partial<Record<Step['kind'],Make>>={lockout,probe,box,pull,strip,device:wiring,tuck,fish,attic,splice,breaker:land,energize,gfci,threeway,mount,hammer,clamp:clamps,spacing};
export type {Cue,Env};
