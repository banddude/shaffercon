// The close-up view. Holds the camera, light, hands, effects and pointer math.
// Each hands-on step lives in steps.ts and only describes its own objects.
import * as T from 'three';
import {prop} from '../crew/kit';
import {discard,finish,swatches} from '../site/clay';
import {tool,type Tool} from './parts';
import type {Step} from '../company/jobs';
import type {Look} from '../film';
import type {Look as Look2} from '../crew/body';

export type Pt={x:number;y:number};
export type Result={score:number;faults:string[];wiring?:'ok'|'reversed'|'load'|'short'|'open';trip?:boolean;loot?:string};
export type Sfx='click'|'clunk'|'snap'|'zip'|'pop'|'ratchet'|'drill'|'saw'|'hammer'|'buzz'|'boom'|'hum'|'tick'|'good'|'great'|'bad'|'slide'|'spark'|'coin'|'whoosh'|'thud'|'beep'|'squeak'|'cheer'|'splash';
export type Env={laser:boolean;driver:boolean;tala:boolean;dark:boolean;wall:number;wiring:Result['wiring'];glove:number;look:Look2;loot?:string;voice:(who:string,text:string)=>void};
export interface Run{
 hint:string;parts:[number,number];over:Result|null;
 button?:{label:string;press:()=>void}|null;
 /** Where the light points, if not at the pointer. */
 focus?:Pt|null;
 /** The next useful move. Drives the finger hint, Tala's tips and the tests. */
 cue():Cue|null;
 /** How far a hold has carried you, on the steps where that matters. */
 gauge?():number;
 down?(p:Pt):void;move?(p:Pt):void;up?(p:Pt):void;tick(dt:number,t:number):void;
}
export type Cue={from:Pt;to?:Pt;via?:Pt[];hold?:number;slow?:boolean};
export type Make=(b:Bench,s:Step,e:Env)=>Run;
const ease=(k:number)=>k*k*(3-2*k);

export class Bench{
 readonly scene=new T.Scene();
 readonly camera=new T.PerspectiveCamera(30,1,.1,60);
 root=new T.Group();run:Run|null=null;
 pointer={x:0,y:-1.4,down:false};
 /** 1 is a lit room, 0 is headlamp only. */
 power=1;private lit=1;
 shake=0;zoom=0;private zoomed=0;
 sfx:(s:Sfx,rate?:number)=>void=()=>{};
 pop:(text:string,good?:boolean,at?:Pt)=>void=()=>{};
 private key=new T.DirectionalLight(0xfff0d8,2.6);private sky=new T.HemisphereLight(0xe8f1ff,0xb79a82,1.5);
 private lamp=new T.SpotLight(0xfff1d0,0,18,.40,.95,1.1);
 private hand=new T.Group();private grip:Record<string,T.Mesh>={};private held:T.Group|null=null;private heldKind:Tool='none';
 private hx=1.4;private hy=-3;private hz=1.2;private want={x:2.6,y:-4.6,z:1.4,show:false,tilt:0,spin:0};
 /** Loose wires, each with its own mind. */
 ropes:((dt:number)=>void)[]=[];
 /** What to put away when the step is over. */
 tidy:(()=>void)[]=[];
 private jobs:{t:number;d:number;f:(k:number)=>void;end?:()=>void}[]=[];
 private bits:{p:T.Vector3;v:T.Vector3;life:number;max:number;size:number;g:number;c:number}[]=[];
 private dust:T.InstancedMesh;private dummy=new T.Object3D();private tint=new T.Color();
 private wallMat:T.MeshStandardMaterial;private wall:T.Mesh;
 constructor(glove=0xe9b04a){
  this.key.position.set(-3.4,5.2,7);this.key.castShadow=true;this.key.shadow.mapSize.set(1024,1024);this.key.shadow.radius=5;this.key.shadow.normalBias=.03;
  Object.assign(this.key.shadow.camera,{left:-4,right:4,top:5,bottom:-5,near:1,far:20});
  this.lamp.position.set(.4,.8,8);this.scene.add(this.key,this.sky,this.lamp,this.lamp.target,this.root,this.hand);
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;g.fillStyle='#f4f4f4';g.fillRect(0,0,256,256);
  for(let i=0;i<2600;i++){g.fillStyle=`rgba(${i%2?255:150},${i%2?255:150},${i%2?255:150},${i%2?.09:.035})`;g.beginPath();g.arc(Math.random()*256,Math.random()*256,1+Math.random()*3.4,0,7);g.fill();}
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(4,4);tex.colorSpace=T.SRGBColorSpace;
  this.wallMat=new T.MeshStandardMaterial({color:0xe9e3d7,map:tex,roughness:.92});
  // A saw takes a real piece out of the wall, so you can see what is in there.
  this.wallMat.onBeforeCompile=sh=>{sh.uniforms.uHole=this.hole;sh.vertexShader='varying vec2 vAt;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=position.xy;');
   sh.fragmentShader='varying vec2 vAt;uniform vec4 uHole;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nvec2 cut=abs(vAt-uHole.xy);if(cut.x<uHole.z&&cut.y<uHole.w)discard;');};
  this.wall=new T.Mesh(new T.PlaneGeometry(30,30),this.wallMat);this.wall.position.z=-.06;this.wall.receiveShadow=true;this.scene.add(this.wall);
  for(const n of ['grip','pinch','point']){const m=prop('close_'+n,{glove});m.scale.setScalar(8.2);m.visible=false;this.grip[n]=m;this.hand.add(m);}
  this.dust=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({toneMapped:false}),90);this.dust.frustumCulled=false;this.dust.count=0;this.scene.add(this.dust);
 }
 start(make:Make,s:Step,e:Env){
  this.clear();this.wallMat.color.setHex(e.wall);this.power=e.dark?0:1;this.lit=this.power;this.backdrop(true);this.frame(4.3,6.6);this.zoom=this.zoomed=0;
  this.run=make(this,s,e);
 }
 /** Every kind of paint the jobs use. */
 readonly kinds=swatches;
 /** Middle and half size of the opening in the wall. */
 private hole={value:new T.Vector4()};
 cut(x:number,y:number,w:number,h:number){this.hole.value.set(x,y,w/2,h/2);}
 clear(){this.cut(0,0,0,0);for(const f of this.tidy.splice(0))f();for(const c of [...this.root.children])discard(c);this.ropes=[];this.jobs=[];this.bits=[];this.run=null;this.pointer.down=false;this.hold('none');this.want.show=false;this.hx=2.6;this.hy=-4.6;}
 dispose(){this.clear();discard(this.scene);}
 get look():Look{return {ao:.9,reach:.55,glow:.50+.30*(1-this.lit),warm:.6,rich:.10,edge:.30};}
 backdrop(show:boolean,z=-.06){this.wall.visible=show;this.wall.position.z=z;}
 add<O extends T.Object3D>(o:O,x=0,y=0,z=0){o.position.set(x,y,z);this.root.add(o);return o;}
 tween(d:number,f:(k:number)=>void,end?:()=>void){this.jobs.push({t:0,d,f:k=>f(ease(k)),end});}
 after(d:number,end:()=>void){this.jobs.push({t:0,d,f:()=>{},end});}

 // ---------------------------------------------------------------- hands
 hold(kind:Tool,grip:'grip'|'pinch'|'point'=kind==='none'?'pinch':'grip'){
  if(this.held){discard(this.held);this.held=null;}
  this.heldKind=kind;
  if(kind!=='none'){this.held=tool(kind);this.held.scale.setScalar(.92);this.hand.add(this.held);}
  for(const n in this.grip)this.grip[n].visible=n===grip;
 }
 /** Reach to a spot on the work. The tool tip lands there. */
 reach(x:number,y:number,z=.2,tilt=0,spin=0){Object.assign(this.want,{x,y,z,show:true,tilt,spin});}
 rest(){this.want.show=false;}
 private moveHand(dt:number){
  const w=this.want,tx=w.show?w.x:2.9,ty=w.show?w.y:-4.9,k=1-Math.exp(-dt*(w.show?22:7));
  this.hx+=(tx-this.hx)*k;this.hy+=(ty-this.hy)*k;this.hz+=((w.show?w.z:1.6)-this.hz)*k;
  this.hand.position.set(this.hx,this.hy,this.hz);this.hand.visible=this.hy>-4.75||w.show;
  const g=this.grip;
  if(this.held){
   // Tool points into the wall. The glove wraps its handle.
   this.held.rotation.set(1.12,0,-.42+w.tilt,'ZXY');this.held.rotateY(w.spin);
   const at=this.heldKind==='hammer'?1.7:this.heldKind==='snips'?1.45:1.55;
   g.grip.position.set(0,at*.92,0).applyEuler(this.held.rotation);g.grip.rotation.set(1.12,0,-.42+w.tilt,'ZXY');g.grip.rotateX(-1.45);g.grip.rotateZ(.2);
  }else for(const n of ['pinch','point'] as const){
   const m=g[n];m.rotation.set(-.62,.30,.62+w.tilt,'ZYX');m.rotateX(3.02);
   m.position.set(0,n==='pinch'?.60:.80,.12).applyEuler(m.rotation);if(n==='pinch')m.position.x+=.1;
  }
 }

 // ---------------------------------------------------------------- effects
 burst(x:number,y:number,kind:'spark'|'dust'|'confetti'|'wood'|'smoke',n=16){
  const c={spark:[0xfff3b0,0xffc53a,0xff8a2a],dust:[0xf4efe4,0xe5ddcd],wood:[0xe0b67a,0xc99355],smoke:[0x55585f,0x777b84],confetti:[0x2b7fbd,0xffffff,0x1b1d21,0x9cc4e2]}[kind];
  for(let i=0;i<n&&this.bits.length<90;i++){
   const a=Math.random()*7,s=(kind==='smoke'?.5:kind==='dust'?1.2:kind==='confetti'?4.4:3.6)*(.35+Math.random());
   this.bits.push({p:new T.Vector3(x,y,.3),v:new T.Vector3(Math.cos(a)*s,Math.sin(a)*s+(kind==='confetti'?3.2:kind==='smoke'?1:.6),1+Math.random()*1.6),life:0,max:kind==='confetti'?1.7:kind==='smoke'?1.3:.55+Math.random()*.4,size:kind==='spark'?.05:kind==='smoke'?.16:.075,g:kind==='smoke'?-1:kind==='confetti'?5:8,c:c[i%c.length]});
  }
 }
 private particles(dt:number){
  let n=0;
  this.bits=this.bits.filter(b=>{
   b.life+=dt;if(b.life>b.max)return false;
   b.v.y-=b.g*dt;b.p.addScaledVector(b.v,dt);
   const k=1-b.life/b.max;this.dummy.position.copy(b.p);this.dummy.rotation.set(b.life*9+n,b.life*7,n);this.dummy.scale.set(b.size*(.4+k),b.size*(.4+k)*(b.g===5?1.7:1),b.size*.4);this.dummy.updateMatrix();
   this.dust.setMatrixAt(n,this.dummy.matrix);this.dust.setColorAt(n,this.tint.setHex(b.c));n++;return true;
  });
  this.dust.count=n;this.dust.instanceMatrix.needsUpdate=true;if(this.dust.instanceColor)this.dust.instanceColor.needsUpdate=true;
 }

 // ---------------------------------------------------------------- view
 /** Pixels taken by the title, the hint and, on a phone held sideways, the text column. */
 inset={top:86,bottom:92,left:0,right:0};
 private work={w:4.3,h:6.6,x:0,y:0};
 /** The part of the bench this step uses. The camera fills the free screen with it. */
 frame(w:number,h:number,x=0,y=0){this.work={w,h,x,y};}
 /** Fit the work into whatever screen the text leaves free. */
 size(w:number,h:number){
  const i=this.inset,k=this.work,fw=Math.max(120,w-i.left-i.right),fh=Math.max(120,h-i.top-i.bottom),px=Math.min(fw/k.w,fh/k.h),x=i.left+fw/2-k.x*px,y=i.top+fh/2+k.y*px;
  if(this.view.px===px&&this.view.w===w&&this.view.h===h&&this.view.x===x&&this.view.y===y)return;
  this.view={w,h,px,x,y};this.camera.aspect=w/h;this.camera.userData.d=h/2/px/Math.tan(this.camera.fov*Math.PI/360);
  this.camera.setViewOffset(w,h,w/2-x,h/2-y,w,h);
 }
 private view={w:0,h:0,px:0,x:0,y:0};
 at(nx:number,ny:number):Pt{const v=this.view;return {x:((nx+1)/2*v.w-v.x)/v.px,y:(v.y-(1-ny)/2*v.h)/v.px};}
 screen(p:Pt){const v=this.view;return {x:(v.x+p.x*v.px)/v.w,y:(v.y-p.y*v.px)/v.h};}
 /** Where words about a spot can go without covering it, the finger or the next thing to touch. */
 aside(p:Pt){
  const v=this.view,i=this.inset,s=this.screen(p),next=this.run?.over?null:this.run?.cue(),keep=[p,...(this.pointer.down?[this.pointer]:[]),...(next?[next.from]:[])].map(q=>this.screen(q).y);
  const top=(i.top+30)/v.h,low=1-(i.bottom+30)/v.h,gap=Math.max(78,v.px*.8)/v.h;let y=s.y,best=-9;
  for(let k=0;k<=48;k++){const at=top+(low-top)*k/48,score=Math.min(gap,...keep.map(q=>Math.abs(q-at)))*12-Math.abs(at-s.y);if(score>best){best=score;y=at;}}
  return {x:s.x,y};
 }
 press(p:Pt){this.pointer={...p,down:true};this.run?.down?.(p);}
 drag(p:Pt){this.pointer.x=p.x;this.pointer.y=p.y;this.run?.move?.(p);}
 release(p:Pt){this.pointer={...p,down:false};this.run?.up?.(p);}
 tick(dt:number,t:number){
  for(const j of [...this.jobs]){
   j.t+=dt;const k=Math.min(1,j.t/j.d);j.f(k);
   if(k>=1){this.jobs.splice(this.jobs.indexOf(j),1);j.end?.();}
  }
  this.run?.tick(dt,t);for(const f of this.ropes)f(dt);this.moveHand(dt);this.particles(dt);
  this.lit+=(this.power-this.lit)*(1-Math.exp(-dt*(this.power>this.lit?9:14)));this.shake=Math.max(0,this.shake-dt*2.6);this.zoomed+=(this.zoom-this.zoomed)*(1-Math.exp(-dt*6));
  const L=this.lit,f=this.run?.focus??this.pointer;
  this.key.intensity=.10+2.15*L;this.sky.intensity=.24+.42*L;this.scene.environmentIntensity=.10+.42*L;this.lamp.intensity=24*(1-L);
  const tg=this.lamp.target.position;tg.x+=(f.x*.8-tg.x)*.12;tg.y+=(f.y*.8-tg.y)*.12;
  this.scene.background=new T.Color(0x14161a).lerp(new T.Color(0x3a3d42),L);
  const d=(this.camera.userData.d??14)*(1-this.zoomed*.22),s=this.shake*.12;
  this.camera.position.set(Math.sin(t*61)*s,Math.cos(t*53)*s,d);this.camera.lookAt(0,0,0);
 }
}
export {finish};
export const near=(a:Pt,b:Pt,r:number)=>Math.hypot(a.x-b.x,a.y-b.y)<r;
