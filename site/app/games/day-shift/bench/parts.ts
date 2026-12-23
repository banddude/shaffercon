// Electrical parts at bench scale: one unit is about an inch and a third.
import * as T from 'three';
import {Batch,lettering,model,tone,type Sign} from '../site/clay';

export const insulation={black:0x24262b,white:0xf1efe8,bare:0xd08a4a,red:0xd6362c,green:0x2f9a55,blue:0x2b62c4} as const;
export type Hue=keyof typeof insulation;
const half=Math.PI/2;

/** A bendy conductor. Set new points whenever an end moves. */
export class Wire{
 readonly group=new T.Group();
 private skin:T.Mesh;private core:T.Mesh;
 constructor(public hue:Hue,public r=.055,public bareEnd=.42){
  const m=new T.MeshStandardMaterial({color:insulation[hue],roughness:hue==='bare'?.35:.5,metalness:hue==='bare'?.6:0});
  this.skin=new T.Mesh(new T.BufferGeometry(),m);
  this.core=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color:insulation.bare,roughness:.3,metalness:.65}));
  this.skin.castShadow=this.core.castShadow=true;this.group.add(this.skin,this.core);
 }
 set(pts:T.Vector3[],bare=this.bareEnd){
  const c=new T.CatmullRomCurve3(pts,false,'centripetal'),len=Math.max(.01,c.getLength()),cut=this.hue==='bare'?1:Math.max(.05,1-bare/len);
  class Piece extends T.Curve<T.Vector3>{constructor(private a:number,private b:number){super();}override getPoint(t:number,o=new T.Vector3()){return c.getPointAt(Math.min(1,this.a+(this.b-this.a)*t),o);}}
  this.skin.geometry.dispose();this.core.geometry.dispose();
  this.skin.geometry=new T.TubeGeometry(new Piece(0,cut),Math.max(10,pts.length*6),this.r,9);
  this.core.geometry=cut<1?new T.TubeGeometry(new Piece(cut,1),7,this.r*.56,7):new T.BufferGeometry();
  return this;
 }
}
export const v=(x:number,y:number,z=0)=>new T.Vector3(x,y,z);
/** Droopy path between two ends that both point out of the wall. */
export const drape=(a:T.Vector3,b:T.Vector3,sag=.5,out=.5)=>[a,a.clone().lerp(b,.25).add(v(0,-sag*.6,out)),a.clone().lerp(b,.68).add(v(0,-sag*.5,out*.9)),b];

export type Screw={x:number;y:number;id:string;mesh:T.Group;hue:'brass'|'silver'|'green'|'dark';turn:number};
export function screw(hue:Screw['hue'],r=.15){
 const c={brass:tone.brass,silver:tone.silver,green:tone.green,dark:0x4a3222}[hue];
 return model(b=>{b.rod(c,0,0,.05,r,.12,{rx:half,f:'metal'});b.rod(c,0,0,-.05,r*.55,.14,{rx:half,f:'metal'});b.box(tone.black,0,0,.112,r*1.5,.034,.02,{r:0});b.box(tone.black,0,0,.112,.034,r*1.5,.02,{r:0});});
}
export type Dev={group:T.Group;screws:Screw[];test?:T.Mesh;reset?:T.Mesh;slots:{x:number;y:number;id:string}[]};
const hole=(b:Batch,x:number,y:number,w:number,h:number)=>b.box(tone.black,x,y,.30,w,h,.03,{r:.01});
/** Receptacles and the charger terminal block, pulled forward so the screws show. */
export function device(kind:'gfci'|'dryer'|'ev'|'old'):Dev{
 const group=new T.Group(),screws:Screw[]=[],slots:Dev['slots']=[];
 const add=(id:string,x:number,y:number,hue:Screw['hue'],r?:number)=>{const mesh=screw(hue,r);mesh.position.set(x,y,.02);group.add(mesh);screws.push({id,x,y,mesh,hue,turn:0});};
 let test:T.Mesh|undefined,reset:T.Mesh|undefined;
 if(kind==='gfci'||kind==='old'){
  group.add(model(b=>{
   b.box(tone.silver,0,0,-.05,.86,3.15,.05,{f:'metal',r:.02});b.rod(tone.silver,0,1.42,-.02,.10,.06,{rx:half,f:'metal'});b.rod(tone.silver,0,-1.42,-.02,.10,.06,{rx:half,f:'metal'});
   b.box(kind==='gfci'?0x3a3d44:0x6b4a33,0,0,-.26,1.22,2.3,.5,{r:.06});b.box(kind==='gfci'?tone.white:0xd9c9a3,0,0,.14,1.06,2.2,.32,{r:.09});
   for(const y of [.66,-.66]){hole(b,.19,y+.06,.065,.25);hole(b,-.19,y+.06,.075,.31);if(kind==='gfci')b.rod(tone.black,0,y-.21,.30,.075,.03,{rx:half});}
  }));
  for(const y of [.66,-.66])slots.push({id:'hot',x:.19,y:y+.06},{id:'neutral',x:-.19,y:y+.06},{id:'ground',x:0,y:y-.21});
  if(kind==='gfci'){
   const btn=(y:number,c:number,t:string)=>{const m=model(b=>b.box(c,0,0,0,.52,.17,.12,{r:.04}));m.position.set(0,y,.32);const l=lettering(t,.46,.13,{fg:c===tone.white?'#1b1d21':'#fff'});l.position.z=.065;m.add(l);group.add(m);return m as unknown as T.Mesh;};
   test=btn(.105,tone.coal,'TEST');reset=btn(-.105,tone.white,'RESET');
   add('line-hot',.78,.62,'brass');add('line-neutral',-.78,.62,'silver');add('load-hot',.78,-.42,'brass');add('load-neutral',-.78,-.42,'silver');add('ground',-.62,-1.24,'green');
   for(const [t,y] of [['LINE',.98],['LOAD',-.06]] as const)for(const x of [.98,-.98]){const l=lettering(t,.46,.17,{fg:'#fff',bg:t==='LINE'?'#1b1d21':'#8b95a0',radius:.3});l.position.set(x,y,.05);group.add(l);}
  }
 }else if(kind==='dryer'){
  group.add(model(b=>{b.rod(tone.coal,0,0,-.16,1.28,.5,{rx:half});b.rod(tone.black,0,0,.13,1.12,.14,{rx:half});hole(b,-.42,.16,.09,.44);hole(b,.42,.16,.09,.44);hole(b,0,-.34,.09,.36);hole(b,-.045,-.47,.18,.09);b.rod(0x000000,0,.58,.21,.11,.03,{rx:half});}));
  slots.push({id:'x',x:-.42,y:.16},{id:'y',x:.42,y:.16},{id:'neutral',x:0,y:-.38},{id:'ground',x:0,y:.58});
  add('x',-1.55,.28,'brass',.19);add('y',1.55,.28,'brass',.19);add('neutral',0,-1.62,'silver',.19);add('ground',0,1.60,'green',.19);
  for(const [t,x,y] of [['X HOT',-1.55,.66],['Y HOT',1.55,.66],['NEUTRAL',0,-1.98],['GROUND',0,1.98]] as const){const l=lettering(t,.86,.22,{fg:'#fff',bg:'#1b1d21',radius:.3});l.position.set(x,y,.06);group.add(l);}
 }else{
  group.add(model(b=>{b.box(tone.white,0,0,-.2,3.5,3.4,.34,{r:.3});b.box(tone.coal,0,-.15,0,3.0,1.5,.2,{r:.08});for(const x of [-.95,0,.95])b.box(0x3c4048,x,-.15,.08,.74,1.1,.16,{r:.05});b.rod(tone.black,0,1.05,.0,.26,.12,{rx:half});}));
  add('L1',-.95,-.1,'brass',.2);add('L2',0,-.1,'brass',.2);add('G',.95,-.1,'green',.2);
  for(const s of screws){s.mesh.position.z=.2;}
  for(const [t,x] of [['L1',-.95],['L2',0],['G',.95]] as const){const l=lettering(t,.5,.28,{fg:'#fff'});l.position.set(x,.62,.12);group.add(l);}
  slots.push({id:'x',x:-.95,y:-.1},{id:'y',x:0,y:-.1},{id:'ground',x:.95,y:-.1});
 }
 return {group,screws,test,reset,slots};
}
export function threeWay(){
 const group=new T.Group(),toggle=model(b=>{b.box(tone.white,0,.13,.20,.17,.34,.17,{r:.05,rx:-.5});});
 group.add(model(b=>{b.box(tone.silver,0,0,-.04,.62,2.2,.05,{f:'metal'});b.box(tone.coal,0,0,-.22,.86,1.5,.36,{r:.05});b.box(tone.white,0,0,.04,.34,.62,.14,{r:.04});}),toggle);
 const screws:Screw[]=[];const add=(id:string,x:number,y:number,hue:Screw['hue'])=>{const mesh=screw(hue,.14);mesh.position.set(x,y,.0);group.add(mesh);screws.push({id,x,y,mesh,hue,turn:0});};
 add('common',.56,-.46,'dark');add('a',-.56,.42,'brass');add('b',.56,.42,'brass');
 return {group,screws,toggle};
}
export type Pole={group:T.Group;handle:T.Group;on:boolean;amps:number;poles:number;num:T.Object3D};
export function breaker(amps:number,poles:number,test=false):Pole{
 const h=.44*poles,group=new T.Group(),handle=new T.Group();
 group.add(model(b=>{b.box(tone.coal,0,0,0,1.38,h-.03,.42,{r:.04});b.box(0x3a3e46,-.1,0,.18,.62,h-.12,.12,{r:.04});if(test)b.box(tone.white,.36,0,.23,.14,.14,.06,{r:.03});b.rod(tone.silver,-.55,0,.20,.075,.05,{rx:half,f:'metal'});}));
 handle.add(model(b=>{b.box(0x17191d,.13,0,.12,.34,Math.min(.24,h*.5)*(poles>1?1.6:1),.2,{r:.05});}));handle.position.set(-.1,0,.2);
 const num=lettering(String(amps),.24,.2,{fg:'#fff'});num.position.set(.13,0,.225);handle.add(num);group.add(handle);
 return {group,handle,on:false,amps,poles,num};
}
export const throwTo=(p:Pole,k:number)=>{p.handle.rotation.y=-.42+.84*k;p.handle.position.x=-.1+(k-.5)*.10;};
/** A padlock with a tag that says to leave it alone. */
export function lock(){
 const g=new T.Group();g.add(model(b=>{b.box(tone.red,0,-.18,0,.5,.42,.2,{r:.06,f:'gloss'});b.add(new T.TorusGeometry(.16,.045,8,20,Math.PI),tone.silver,0,.03,0,{f:'metal'});b.rod(tone.black,0,-.17,.11,.045,.02,{rx:half});}));
 const tag=new T.Group();tag.add(model(b=>b.box(tone.white,0,-.36,.0,.62,.72,.02,{r:.05})));const l=lettering('DO NOT\nTURN ON',.56,.4,{fg:'#d8433b'});l.position.set(0,-.32,.015);tag.add(l);tag.position.set(.12,-.34,.13);tag.rotation.z=-.12;g.add(tag);
 return g;
}
export type Meter={group:T.Group;read:(t:string,bad?:boolean)=>void};
export function meter():Meter{
 const g=new T.Group();g.add(model(b=>{b.box(tone.blue,0,0,0,1.5,2.3,.42,{r:.22});b.box(tone.coal,0,0,.05,1.28,2.08,.42,{r:.16});b.box(0xb9c9b8,0,.55,.25,1.1,.66,.04,{r:.05});b.rod(tone.black,0,-.32,.3,.33,.1,{rx:half});b.box(tone.white,0,-.18,.37,.06,.24,.03,{r:.01});
  for(const [x,c] of [[-.38,tone.black],[.38,tone.red]] as const)b.rod(c,x,-.86,.29,.12,.08,{rx:half});}));
 const s=lettering('0.0 V',1.04,.52,{fg:'#1d2620',font:'"Barlow Condensed","Arial Narrow",Arial',size:.8});s.position.set(0,.55,.28);g.add(s);
 return {group:g,read:(t,bad)=>s.write(t,{fg:bad?'#b3261e':'#1d2620'})};
}
export function probeTip(c:number){return model(b=>{b.rod(c,0,.78,0,.12,1.1,{top:.14});b.rod(c,0,.24,0,.18,.08);b.rod(tone.silver,0,.08,0,.018,.3,{f:'metal',top:.035});});}
export function plugTester(){
 const g=new T.Group();g.add(model(b=>{b.rod(tone.white,0,0,.38,.46,.62,{rx:half,top:.42,f:'gloss'});b.rod(tone.blue,0,0,.62,.47,.12,{rx:half});}));
 const lamps=[-.2,0,.2].map((x,i)=>{const m=new T.Mesh(new T.SphereGeometry(.085,14,10),new T.MeshStandardMaterial({color:i?0xffa62b:0xff4433,emissive:i?0xff9a1a:0xff2a1a,emissiveIntensity:0,roughness:.3}));m.position.set(x,.1,.69);g.add(m);return m;});
 return {group:g,show:(p:[number,number,number])=>lamps.forEach((m,i)=>{(m.material as T.MeshStandardMaterial).emissiveIntensity=p[i]*2.2;})};
}
export function bulb(){
 const g=new T.Group(),glass=new T.MeshStandardMaterial({color:0xfff2d0,emissive:0xffd27a,emissiveIntensity:0,roughness:.25,transparent:true,opacity:.92});
 const ball=new T.Mesh(new T.SphereGeometry(.42,20,16),glass);ball.scale.y=1.1;ball.position.y=-.36;g.add(ball,model(b=>{b.rod(tone.silver,0,.12,0,.19,.3,{f:'metal'});b.rod(tone.black,0,.32,0,.24,.18);}));
 const light=new T.PointLight(0xffd9a0,0,9,1.6);light.position.set(0,-.4,.8);g.add(light);
 return {group:g,set:(k:number)=>{glass.emissiveIntensity=2.4*k;light.intensity=4*k;}};
}
export type Tool='none'|'driver'|'stripper'|'saw'|'drill'|'snips'|'hammer'|'key';
export function tool(kind:Tool){
 return model(b=>{
  if(kind==='driver'){b.rod(tone.silver,0,.55,0,.045,1.1,{f:'metal'});b.rod(tone.blue,0,1.5,0,.17,.9,{top:.2,f:'gloss'});b.rod(tone.black,0,1.12,0,.13,.18);b.ball(tone.blue,0,1.95,0,.2,{sy:.5,f:'gloss'});for(let i=0;i<6;i++)b.box(tone.deep,Math.sin(i*1.047)*.185,1.5,Math.cos(i*1.047)*.185,.04,.7,.04,{r:.015});}
  else if(kind==='saw'){b.box(tone.silver,0,.75,0,.13,1.5,.03,{f:'metal',r:.01});for(let i=0;i<13;i++)b.box(tone.silver,.075,.12+i*.105,0,.05,.05,.03,{f:'metal',rz:.78,r:0});b.rod(tone.orange,0,1.95,0,.16,.95,{f:'gloss'});}
  else if(kind==='drill'){b.rod(tone.silver,0,.5,0,.09,1,{f:'metal',top:.07});b.rod(tone.coal,0,1.12,0,.18,.3);b.rod(tone.blue,0,1.7,0,.32,.95,{f:'gloss'});b.box(tone.blue,0,1.95,-.52,.34,.38,.95,{r:.12,f:'gloss'});b.box(tone.black,0,1.95,-1.08,.44,.6,.36,{r:.08});}
  else if(kind==='snips'){for(const s of [-1,1]){b.box(tone.silver,s*.08,.28,0,.13,.6,.09,{f:'metal',rz:s*-.14,r:.03});b.pipe(tone.red,[[s*.05,.55,0],[s*.24,.95,0],[s*.26,1.5,0],[s*.16,2,0]],.09,{f:'gloss'});}b.rod(tone.black,0,.55,.05,.1,.08,{rx:half});}
  else if(kind==='hammer'){b.rod(tone.wood,0,1.1,0,.09,2.2);b.box(tone.steel,0,.1,0,.4,.42,1.05,{f:'metal',r:.06});}
  else if(kind==='key'){b.ring(tone.brass,0,.42,0,.13,.04,{f:'metal'});b.box(tone.brass,0,.14,0,.05,.4,.04,{f:'metal',r:.01});b.box(tone.brass,.06,.02,0,.1,.05,.04,{f:'metal',r:.01});}
 });
}
/** Wire stripper, seen from the side, with a labeled notch for each gauge. */
export function stripper(){
 const g=new T.Group(),jaw=new T.Group(),notches:{awg:number;x:number}[]=[{awg:14,x:-.62},{awg:12,x:0},{awg:10,x:.62}];
 g.add(model(b=>{b.box(tone.steel,0,-.36,0,2.3,.56,.12,{f:'metal',r:.1});b.pipe(tone.blue,[[.9,-.4,0],[1.5,-.75,0],[1.75,-1.6,0],[1.6,-2.4,0]],.15,{f:'gloss'});for(const n of notches)b.rod(tone.black,n.x,-.06,.02,.05+.018*(16-n.awg)/2,.16,{rx:half});}));
 jaw.add(model(b=>{b.box(tone.steel,0,.36,0,2.3,.56,.12,{f:'metal',r:.1});b.pipe(tone.blue,[[.9,.3,0],[1.4,.1,0],[2.1,-.7,0],[2.25,-1.9,0]],.15,{f:'gloss'});for(const n of notches)b.rod(tone.black,n.x,.06,.02,.05+.018*(16-n.awg)/2,.16,{rx:half});}));
 g.add(jaw);const tags:Sign[]=[];
 for(const n of notches){const l=lettering(String(n.awg),.42,.32,{fg:'#fff',bg:'#1b1d21',radius:.3});l.position.set(n.x,.42,.09);jaw.add(l);tags.push(l);}
 return {group:g,jaw,notches,tags};
}
export function connector(c:number=tone.orange){return model(b=>{b.lathe(c,0,0,0,[[.001,.62],[.09,.6],[.14,.45],[.2,.1],[.21,0]],{f:'gloss'});for(const s of [-1,1])b.box(c,s*.22,.2,0,.16,.34,.07,{f:'gloss',rz:s*.14,r:.03});});}
