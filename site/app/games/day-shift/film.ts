// The camera. A scene is drawn into a picture with real highlights, then it gets what a camera and a colorist would add:
// soft shade where things touch, a lens that focuses, glow around anything bright, and film color.
import * as T from 'three';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
import {alike} from './town/look';

/** ao: how deep contact shade goes and how wide it reaches. focus: where blur starts, where it is full, how much. */
export type Look={ao:number;reach:number;focus?:[number,number,number];glow:number;warm:number;rich:number;edge:number};
const pass=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const depths=`
 uniform highp sampler2D tDepth;uniform mat4 uInv;uniform vec2 uNear;
 float far(float d){return uNear.x*uNear.y/(uNear.y-d*(uNear.y-uNear.x));}
 vec3 at(vec2 uv){float d=texture2D(tDepth,uv).r;vec4 p=uInv*vec4(vec3(uv,d)*2.-1.,1.);return p.xyz/p.w;}`;

const shadeCode=`precision highp float;varying vec2 vUv;${depths}
 uniform vec2 uTexel;uniform float uReach,uZoom;
 void main(){
  float d=texture2D(tDepth,vUv).r;
  if(d>.99999){gl_FragColor=vec4(1.,1000.,0.,1.);return;}
  vec3 p=at(vUv);
  vec3 r=at(vUv+vec2(uTexel.x,0.))-p,l=p-at(vUv-vec2(uTexel.x,0.)),u=at(vUv+vec2(0.,uTexel.y))-p,b=p-at(vUv-vec2(0.,uTexel.y));
  vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(b.z)?u:b));
  float size=min(.16,uZoom*uReach/-p.z),turn=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),shut=0.;
  for(int i=0;i<10;i++){
   float k=(float(i)+.5)/10.,a=turn+k*21.9911;
   vec3 q=at(vUv+vec2(cos(a)*uTexel.x/uTexel.y,sin(a))*size*k)-p;
   float s=dot(q,q),near=max(0.,1.-s/(uReach*uReach));
   shut+=max(0.,dot(q,n)/sqrt(s+1e-5)-.10)*near;
  }
  gl_FragColor=vec4(clamp(1.-shut*.34,0.,1.),-p.z,0.,1.);
 }`;
const smoothCode=`precision highp float;varying vec2 vUv;uniform sampler2D tMap;uniform vec2 uStep;
 void main(){
  vec4 c=texture2D(tMap,vUv);float sum=c.r,w=1.;
  for(int i=1;i<4;i++){float f=float(i);for(int s=-1;s<2;s+=2){
   vec4 q=texture2D(tMap,vUv+uStep*f*float(s));float k=exp(-f*f*.12)*max(0.,1.-abs(q.g-c.g)*(6./(1.+c.g*.25)));sum+=q.r*k;w+=k;}}
  gl_FragColor=vec4(sum/w,c.g,0.,1.);
 }`;
/** Shrink the picture. Out of focus parts are gathered on their own, so a sharp face leaves no halo. */
const softCode=`precision highp float;varying vec2 vUv;uniform sampler2D tMap;uniform vec2 uTexel;uniform vec3 uFocus;${depths}
 void main(){
  vec3 sum=vec3(0.);float w=0.;
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){
   vec2 uv=vUv+vec2(float(x),float(y))*uTexel*1.4;float k=.02+smoothstep(uFocus.x,uFocus.y,far(texture2D(tDepth,uv).r));
   sum+=min(texture2D(tMap,uv).rgb,vec3(6.))*k;w+=k;}
  gl_FragColor=vec4(sum/w,1.);
 }`;
const brightCode=`precision highp float;varying vec2 vUv;uniform sampler2D tMap;uniform vec2 uTexel;
 vec3 lit(vec2 o){vec3 c=min(texture2D(tMap,vUv+o*uTexel).rgb,vec3(9.));float l=max(c.r,max(c.g,c.b)),k=clamp(l-1.0,0.,.7);return c*max(k*k*.6,l-1.70)/max(l,1e-4);}
 void main(){gl_FragColor=vec4((lit(vec2(-1.,-1.))+lit(vec2(1.,-1.))+lit(vec2(-1.,1.))+lit(vec2(1.,1.)))*.25,1.);}`;
const blurCode=`precision highp float;varying vec2 vUv;uniform sampler2D tMap;uniform vec2 uStep;
 void main(){
  vec3 c=texture2D(tMap,vUv).rgb*.2270270;
  c+=(texture2D(tMap,vUv+uStep*1.3846154).rgb+texture2D(tMap,vUv-uStep*1.3846154).rgb)*.3162162;
  c+=(texture2D(tMap,vUv+uStep*3.2307692).rgb+texture2D(tMap,vUv-uStep*3.2307692).rgb)*.0702703;
  gl_FragColor=vec4(c,1.);
 }`;
const finalCode=`varying vec2 vUv;${depths}
 uniform sampler2D tMap,tShade,tSoft,tGlowA,tGlowB,tGlowC;uniform vec3 uFocus;uniform float uAo,uGlow,uWarm,uRich,uEdge,uAspect,uSeed;
 void main(){
  vec3 c=texture2D(tMap,vUv).rgb;
  #if LEVEL>1
   float z=far(texture2D(tDepth,vUv).r);
  #endif
  #if LEVEL>2
   float s=mix(1.,texture2D(tShade,vUv).r,uAo*(1.-smoothstep(28.,70.,z)));c*=mix(vec3(.30,.17,.15),vec3(1.),s);
  #endif
  #if LEVEL>1
   c=mix(c,texture2D(tSoft,vUv).rgb,uFocus.z*smoothstep(uFocus.x,uFocus.y,z));
   c+=(texture2D(tGlowA,vUv).rgb*.50+texture2D(tGlowB,vUv).rgb*.42+texture2D(tGlowC,vUv).rgb*.40)*uGlow;
  #endif
  vec2 q=(vUv-.5)*vec2(min(1.,uAspect),min(1.,1./uAspect))*2.;c*=1.-uEdge*smoothstep(.35,1.5,dot(q,q));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec3 g=gl_FragColor.rgb;float l=dot(g,vec3(.2126,.7152,.0722));
  g=mix(vec3(l),g,1.+uRich);g=mix(g,g*g*(3.-2.*g),.16);
  g+=uWarm*(vec3(.050,.018,-.034)*smoothstep(.42,1.,l)+vec3(-.016,-.002,.030)*(1.-smoothstep(0.,.42,l)));
  gl_FragColor=vec4(g+(fract(sin(dot(gl_FragCoord.xy+uSeed,vec2(12.9898,78.233)))*43758.5453)-.5)/200.,1.);
 }`;

type Drawn=T.Mesh&Partial<{isMesh:boolean;isPoints:boolean;isLine:boolean;isSprite:boolean;isInstancedMesh:boolean;isSkinnedMesh:boolean;instanceColor:unknown;count:number}>;
/** A finished shader, as three.js keeps it. */
type Mix={id:number;usedTimes:number;isReady():boolean;getUniforms():unknown};
const meshOf=(q:FullScreenQuad)=>(q as unknown as {_mesh:T.Mesh})._mesh;
/** The layer for things nobody is supposed to see yet. */
const own=9;
export class Film{
 /** 3 has everything. 2 drops contact shade, 1 keeps only the color. A slow phone steps down by itself. */
 level=3;ready:boolean;
 private main:T.WebGLRenderTarget;private half:T.WebGLRenderTarget[];private soft:T.WebGLRenderTarget[];private glow:T.WebGLRenderTarget[][];
 private quads:Record<'shade'|'smooth'|'soft'|'bright'|'blur'|'final',{q:FullScreenQuad;m:T.ShaderMaterial}>;
 private w=0;private h=0;private seed=0;private last=0;
 /** `diet` is for a phone that already lost its graphics: 1 skips the expensive extras, 2 draws straight to the screen. */
 constructor(private r:T.WebGLRenderer,private diet=0){
  this.level=diet?2:3;this.ready=diet<2&&(r.extensions.has('EXT_color_buffer_float')||r.extensions.has('EXT_color_buffer_half_float'));
  const rt=(o:T.RenderTargetOptions={})=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,...o});
  const depth=new T.DepthTexture(4,4,T.UnsignedIntType);
  this.main=rt({depthBuffer:true,samples:diet?0:4,depthTexture:depth});this.half=[rt(),rt()];this.soft=[rt(),rt()];this.glow=[0,1,2].map(()=>[rt(),rt()]);
  const make=(code:string,uniforms:Record<string,unknown>,defines:Record<string,number>={},toneMapped=false)=>{
   const m=new T.ShaderMaterial({vertexShader:pass,fragmentShader:code,uniforms:Object.fromEntries(Object.entries(uniforms).map(([k,value])=>[k,{value}])),defines,depthTest:false,depthWrite:false,toneMapped});
   return {q:new FullScreenQuad(m),m};
  };
  const eye=()=>({tDepth:depth,uInv:new T.Matrix4(),uNear:new T.Vector2()}),v=()=>new T.Vector2();
  this.quads={
   shade:make(shadeCode,{...eye(),uTexel:v(),uReach:.4,uZoom:1}),smooth:make(smoothCode,{tMap:null,uStep:v()}),
   soft:make(softCode,{...eye(),tMap:null,uTexel:v(),uFocus:new T.Vector3()}),bright:make(brightCode,{tMap:null,uTexel:v()}),blur:make(blurCode,{tMap:null,uStep:v()}),
   final:make(finalCode,{...eye(),tMap:this.main.texture,tShade:this.half[0].texture,tSoft:this.soft[0].texture,tGlowA:this.glow[0][0].texture,tGlowB:this.glow[1][0].texture,tGlowC:this.glow[2][0].texture,
    uFocus:new T.Vector3(),uAo:1,uGlow:1,uWarm:1,uRich:.1,uEdge:.3,uAspect:1,uSeed:0},{LEVEL:3},true)
  };
  if(this.ready)this.book(depth);
 }
 /** Some drivers accept all of this and then hand back black. Draw one known color at one known distance and look. The chip hears about it now and gets looked at later. */
 private check:(()=>void)|null=null;
 private book(depth:T.DepthTexture){
  const r=this.r,out=new T.WebGLRenderTarget(4,4,{depthBuffer:false}),px=new Uint8Array(64),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),s=new T.Scene();
  const card=new T.Mesh(new T.PlaneGeometry(4,4),new T.MeshBasicMaterial({color:new T.Color(.5,.25,.75)}));card.position.z=-.25;s.add(card);
  const m=new T.ShaderMaterial({vertexShader:pass,fragmentShader:'varying vec2 vUv;uniform sampler2D tMap;uniform highp sampler2D tDepth;void main(){gl_FragColor=vec4(texture2D(tMap,vUv).rgb,texture2D(tDepth,vUv).r);}',uniforms:{tMap:{value:this.main.texture},tDepth:{value:depth}},depthTest:false,depthWrite:false,toneMapped:false}),q=new FullScreenQuad(m);
  r.setRenderTarget(out);r.compile(s,cam);r.compile(meshOf(q),cam);r.setRenderTarget(null);
  this.check=()=>{this.check=null;
   try{
    r.setRenderTarget(this.main);r.render(s,cam);r.setRenderTarget(out);q.render(r);r.readRenderTargetPixels(out,0,0,4,4,px);const near=(i:number,v:number)=>Math.abs(px[20+i]-v)<9;
    if(!near(0,128)||!near(1,64)||!near(2,191))this.ready=false;else if(!near(3,64))this.level=1;
   }catch{this.ready=false;}
   r.setRenderTarget(null);out.dispose();q.dispose();m.dispose();card.geometry.dispose();(card.material as T.Material).dispose();
  };
 }
 private size(){
  const d=this.r.getDrawingBufferSize(new T.Vector2());if(d.x===this.w&&d.y===this.h)return;this.w=d.x;this.h=d.y;const f=(n:number,k:number)=>Math.max(2,Math.round(n/k));
  this.main.setSize(d.x,d.y);for(const t of this.half)t.setSize(f(d.x,2),f(d.y,2));for(const t of this.soft)t.setSize(f(d.x,4),f(d.y,4));this.glow.forEach((p,i)=>p.forEach(t=>t.setSize(f(d.x,4<<i),f(d.y,4<<i))));
 }
 private run(name:keyof Film['quads'],to:T.WebGLRenderTarget|null,set:Record<string,unknown>={}){
  const {q,m}=this.quads[name];for(const [k,x] of Object.entries(set))m.uniforms[k].value=x;this.r.setRenderTarget(to);q.render(this.r);
 }
 /** Everything in the scene that gets drawn. */
 private things(scene:T.Object3D){const all:Drawn[]=[];scene.traverse(q=>{const o=q as Drawn;if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&o.geometry&&o.material)all.push(o);});alike(all);return all;}
 /** compile() only needs something it can walk over. */
 private ask(list:readonly Drawn[],scene:object,camera:T.Camera){this.r.compile({traverse:(f:(o:Drawn)=>void)=>list.forEach(f),traverseVisible(){}} as unknown as T.Object3D,camera,scene as T.Scene);}
 /** Shadows have paint of their own. One pot for every kind of thing, so the chip can mix those early too. */
 private pots=new Map<string,T.MeshDepthMaterial>();private readonly tiny=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
 private pot(o:Drawn,fresh:Drawn[]){
  const m=o.material as T.Material&{map?:T.Texture|null;alphaMap?:T.Texture|null};if(!o.castShadow||o.customDepthMaterial||Array.isArray(m)||!o.isMesh||m.alphaTest>0||m.alphaMap)return;
  const side=m.shadowSide??(m.side===T.DoubleSide?T.DoubleSide:m.side===T.FrontSide?T.BackSide:T.FrontSide),key=[side,!!m.map,!!o.isInstancedMesh,!!o.instanceColor,!!o.isSkinnedMesh].join();
  let pot=this.pots.get(key);if(!pot){pot=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side});pot.map=m.map??null;this.pots.set(key,pot);fresh.push(Object.create(o,{material:{value:pot}}) as Drawn);}
  o.customDepthMaterial=pot;
 }
 /** What the chip has been told about. The same paint can still need another mix for a crowd of things drawn in one go. */
 private readonly heard=new WeakSet<Drawn>();
 private order(list:readonly Drawn[],scene:T.Scene,camera:T.Camera){
  const r=this.r,fresh:Drawn[]=[];if(!list.length)return;for(const o of list)this.heard.add(o);
  try{r.setRenderTarget(this.ready?this.main:null);this.ask(list,scene,camera);for(const o of list)this.pot(o,fresh);
   if(fresh.length){r.setRenderTarget(this.tiny);this.ask(fresh,{isScene:true,fog:null,environment:null,background:null,traverseVisible:(f:(o:T.Object3D)=>void)=>scene.traverseVisible(f)},camera);}
  }finally{r.setRenderTarget(null);}
 }
 /** The finishing passes at the end of every frame. */
 private passes(){
  const r=this.r,L=this.level,cam=new T.OrthographicCamera(-1,1,1,-1,0,1);if(!this.ready)return;this.quads.final.m.defines.LEVEL=this.last=L;
  for(const k of [...(L>2?['shade','smooth'] as const:[]),...(L>1?['bright','blur'] as const:[]),'final',...(L>1?['soft'] as const:[])] as const){r.setRenderTarget(k==='final'?null:this.tiny);r.compile(meshOf(this.quads[k].q),cam);}
  r.setRenderTarget(null);
 }
 /** Rooms and streets share people, and people share paint. */
 same(scene:T.Scene){this.things(scene);}
 /** What the very first picture needs wherever it is: the finishing passes, a look at how the driver behaves, and something for shiny things to reflect. */
 async settle(paint:()=>void){
  if(this.ready)this.size();this.passes();await this.mixed([...this.r.info.programs??[]]);if(this.over)return;this.check?.();paint();
 }
 /** Let the chip start on the streets while the people are still on their way. */
 early(scene:T.Scene,camera:T.Camera,close:(o:T.Object3D)=>boolean){if(this.ready)this.size();this.order(this.things(scene).filter(close),scene,camera);this.passes();}
 /** First only what the opening picture needs, because the chip does not care who was in line first. If that went quickly it has seen the
  * game before, and the rest gets ready too before the door opens. If not, the city opens now and the rest shows up over the next few seconds. */
 async warm(scene:T.Scene,camera:T.PerspectiveCamera,close:(o:T.Object3D)=>boolean,paint:()=>Promise<void>,/** Nobody is looking at the streets yet, so there is no hurry. */quiet=false){
  const all=this.things(scene),first=all.filter(close),near=new Set(first),rest=all.filter(o=>!near.has(o)),go=()=>{this.order(first,scene,camera);this.passes();return this.mixed([...this.r.info.programs??[]],45000,quiet);},began=performance.now();
  if(this.ready)this.size();await go();if(this.over)return;
  const was=this.ready;this.check?.();if(was!==this.ready){await go();if(this.over)return;}
  if(performance.now()-began<900){this.order(rest,scene,camera);await this.mixed([...this.r.info.programs??[]],900,quiet);if(this.over)return;}
  await paint();if(this.over)return;
  this.city=scene;this.held=rest.filter(o=>!this.done(o));for(const o of this.held)o.layers.disable(0);
  if(!this.held.length){if(!this.diet)try{this.lineUp(scene);if(!quiet)await this.greet(scene,camera);}catch{this.waiting.length=0;}return;}
  // Everything that is painted alike waits together. Signs over people come first, things on the ground next.
  const lots=new Map<string,Drawn[]>(),rank=(o:Drawn)=>o.isSprite?0:o.isSkinnedMesh?1:o.isInstancedMesh?2:o.isMesh?3:4;
  for(const o of this.held)if(!this.heard.has(o)){const k=(Array.isArray(o.material)?o.material:[o.material]).map(m=>m.uuid).join()+[!!o.isInstancedMesh,!!o.instanceColor,!!o.isSkinnedMesh,o.castShadow].join();const l=lots.get(k);if(l)l.push(o);else lots.set(k,[o]);}
  this.later=[...lots.values()].sort((a,b)=>rank(a[0])-rank(b[0]));
 }
 /** Rooms get furnished while you are at the door. Whatever the chip has not seen before gets mixed first, and the door stays shut until most of it is.
  * Says whether there is something to look at yet. Small things that turn up later just appear when they are ready. */
 /** Ask for the paint of a room, or of the workbench, long before the first time it is on the screen. */
 hint(scene:T.Scene,camera:T.Camera,more:readonly T.Object3D[]){
  const all:Drawn[]=[];for(const root of [scene,...more])root.traverse(q=>{const o=q as Drawn;if((o.isMesh||o.isPoints)&&o.geometry&&o.material)all.push(o);});this.order(all,scene,camera);this.keep();
 }
 private rooms=new WeakMap<T.Scene,{film:boolean;seen:WeakSet<Drawn>;wait:Drawn[];since:number;shut:boolean}>();
 prepare(scene:T.Scene,camera:T.Camera){
  let q=this.rooms.get(scene);
  if(!q||q.film!==this.ready){for(const o of q?.wait??[])o.layers.enable(0);this.rooms.set(scene,q={film:this.ready,seen:new WeakSet(),wait:[],since:0,shut:false});}
  const s=q,fresh:Drawn[]=[];
  scene.traverse(x=>{const o=x as Drawn;if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&o.geometry&&o.material&&!s.seen.has(o)){s.seen.add(o);fresh.push(o);}});
  if(fresh.length){
   this.order(fresh,scene,camera);const known=new Map<Mix,boolean>(),not=fresh.filter(o=>!this.done(o,known));
   if(not.length){if(!s.wait.length)s.since=performance.now();for(const o of not)o.layers.disable(0);s.wait.push(...not);
    // One new thing can pop up whenever it is ready. A whole room, or somebody's face, cannot.
    if(fresh.length>3)s.shut=true;}
  }
  if(!s.wait.length&&!s.shut)return true;
  const known=new Map<Mix,boolean>();s.wait=s.wait.filter(o=>{if(!this.done(o,known))return true;o.layers.enable(0);return false;});
  if(s.shut){const more=this.look((this.r.info.programs??[]) as unknown as Mix[]);if(!s.wait.length&&!more||performance.now()-s.since>20000)s.shut=false;}
  return !s.shut;
 }
 /** Nobody is riding anywhere right now, so a hiccup would not be noticed. */
 calm=true;
 /** Things whose paint is still being mixed. Drawing them now would freeze the picture, so they wait out of sight. */
 private held:Drawn[]=[];
 /** Things the chip has not even heard about. */
 private later:Drawn[][]=[];
 private paint(o:Drawn){return (Array.isArray(o.material)?o.material:[o.material]).flatMap(m=>[...((this.r.properties.get(m) as {programs?:Map<string,Mix>}).programs?.values()??[])]);}
 private done(o:Drawn,known=new Map<Mix,boolean>()){return this.heard.has(o)&&this.paint(o).every(p=>{let k=known.get(p);if(k===undefined)known.set(p,k=p.isReady());return k;});}
 private release(scene:T.Scene,camera:T.Camera){
  // Two or three at a time, or the picture has to wait in line behind them.
  if(this.later.length){let busy=0;for(const p of (this.r.info.programs??[]) as unknown as Mix[])if(!p.isReady())busy++;if(busy<3){const n=this.r.info.programs?.length??0;for(let i=0;i<6&&this.later.length&&(this.r.info.programs?.length??0)<n+2;i++)this.order(this.later.shift()!,scene,camera);}}
  const known=new Map<Mix,boolean>(),next=this.held.find(o=>this.done(o,known));if(!next)return;
  const key=(o:Drawn)=>this.paint(o).map(p=>p.id).join(),k=key(next);this.held=this.held.filter(o=>{if(key(o)!==k)return true;o.layers.enable(0);return false;});
  if(!this.held.length&&!this.diet)this.lineUp(scene);
 }
 /** Somebody or something shows up for the first time, long after the doors opened. If the paint is not ready, they step in when it is. Nothing new ever holds up the picture. */
 private meet(town:T.Scene,camera:T.Camera){
  const fresh:Drawn[]=[],known=new Map<Mix,boolean>();town.traverseVisible(q=>{const o=q as Drawn;if(o.material&&o.geometry&&o.layers.isEnabled(0)&&!this.heard.has(o))fresh.push(o);});
  if(!fresh.length)return;alike(fresh);this.order(fresh,town,camera);
  for(const o of fresh)if(!this.done(o,known)){o.layers.disable(0);this.held.push(o);}
 }
 private readonly looked=new WeakSet<Mix>();
 /** Looking a finished one over takes a moment too. Better now, while the others are still being mixed, than all in a row in the first picture. Says whether there are more. */
 private look(list:readonly Mix[]){
  const began=performance.now();for(const p of list)if(p.usedTimes>0&&!this.looked.has(p)&&p.isReady()){if(performance.now()-began>8)return true;this.looked.add(p);try{p.getUniforms();}catch{}}
  return false;
 }
 /** Wait for the chip to finish mixing. three.js can wait forever here when something it was waiting for gets thrown away, so this only asks about what is still wanted. */
 private async mixed(list:readonly unknown[],limit=45000,quiet=false){
  const began=performance.now(),want=list as readonly Mix[];
  while(!this.over&&performance.now()-began<limit&&want.some(p=>p.usedTimes>0&&!this.looked.has(p))){const more=this.look(want);await new Promise(done=>setTimeout(done,more?quiet?90:0:12));}
 }
 /** Compiling is only half of it. The chip finishes the job the first time it really draws something, and that can take half a second, right in the middle of a kickflip.
  * So one of everything gets drawn where nobody can see it, before the city opens. */
 private met=new Set<string>();private waiting:Drawn[]=[];private city:T.Scene|null=null;private beat=0;private over=false;
 private lineUp(scene:T.Scene){
  const r=this.r,fresh=new Map<string,{o:Drawn;n:number}>();this.city=scene;
  scene.traverse(q=>{
   if((q as T.Light).isLight)q.layers.enable(own);
   const o=q as Drawn,g=o.geometry;if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite)||!g||!o.material)return;
   const shape=(o.isInstancedMesh?o.instanceColor?'ic':'i':o.isSkinnedMesh?'s':o.isSprite?'p':'')+(o.castShadow?'h':'')+Object.entries(g.attributes).map(([k,a])=>k+a.itemSize+a.array.BYTES_PER_ELEMENT+a.normalized).join();
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
    const made=(r.properties.get(m) as {programs?:Map<string,{id:number}>}).programs,key=(made?[...made.values()].map(x=>x.id).join('.'):m.type)+'|'+m.blending+m.transparent+m.side+'|'+shape;if(this.met.has(key))continue;
    const n=g.attributes.position?.count??0,had=fresh.get(key);if(!had||n<had.n)fresh.set(key,{o,n});
   }
  });
  for(const [key,{o}] of fresh){this.met.add(key);this.waiting.push(o);}
 }
 /** While the loading screen is up, a handful at a time. If it takes too long the city opens anyway and the rest go by one at a time in render(). */
 private greet(scene:T.Scene,camera:T.PerspectiveCamera,patience=700){
  const began=performance.now();
  return new Promise<void>(open=>{
   const next=()=>{
    if(this.over||!this.waiting.length||performance.now()-began>patience){if(!this.ready)this.waiting.length=0;open();return;}
    this.introduce(scene,camera,6);
    // Nobody paints a page you are not looking at, so do not count on being asked to.
    let gone=false;const once=()=>{if(!gone){gone=true;next();}};requestAnimationFrame(once);setTimeout(once,70);
   };
   next();
  });
 }
 private introduce(scene:T.Scene,camera:T.PerspectiveCamera,some:number){
  const r=this.r,eye=camera.clone(),undo:(()=>void)[]=[];eye.layers.set(own);
  for(const o of this.waiting.splice(0,some)){
   const culled=o.frustumCulled;o.frustumCulled=false;o.layers.enable(own);undo.push(()=>{o.frustumCulled=culled;o.layers.disable(own);});
   // Dust, sparks and rain wait at zero. One of each is enough.
   const g=o.geometry as T.InstancedBufferGeometry;if(o.isInstancedMesh&&!o.count){o.count=1;undo.push(()=>{o.count=0;});}else if(g.isInstancedBufferGeometry&&!g.instanceCount){g.instanceCount=1;undo.push(()=>{g.instanceCount=0;});}
   for(let q:T.Object3D|null=o;q;q=q.parent)if(!q.visible){const hidden=q;hidden.visible=true;undo.push(()=>{hidden.visible=false;});}
  }
  try{r.setRenderTarget(this.ready?this.main:null);r.render(scene,eye);}catch{this.waiting.length=0;}
  r.setRenderTarget(null);for(const f of undo)f();
 }
 /** A shader that nobody wears anymore gets thrown out, and mixing the same one again takes just as long. So every one of them stays. */
 private readonly kept=new WeakSet<Mix>();private count=0;
 private keep(){const all=(this.r.info.programs??[]) as unknown as Mix[];if(all.length===this.count)return;this.count=all.length;for(const p of all)if(!this.kept.has(p)){this.kept.add(p);p.usedTimes++;}}
 private readonly chores:(()=>void)[]=[];
 /** Painting that goes somewhere else than the screen, while somebody is looking at the screen. It happens right before a real frame, one at a time. */
 chore(job:()=>void){return new Promise<void>(done=>{this.chores.push(()=>{try{job();}finally{done();}});});}
 render(scene:T.Scene,camera:T.PerspectiveCamera,look:Look){
  const r=this.r,town=this.city;this.keep();this.chores.shift()?.();
  if(town){
   // The streets keep getting ready while you are in a room, too.
   if(scene===town)this.meet(town,camera);if(this.held.length&&++this.beat%4===0)this.release(town,camera);
   // Always in the same breath as a real frame. Safari shows whatever was drawn last, and a stranger would be a black screen.
   if(this.waiting.length&&++this.beat%(this.calm||scene!==town?4:40)===0)this.introduce(town,camera,1);
  }
  if(!this.ready){r.setRenderTarget(null);r.render(scene,camera);return;}
  this.size();
  r.setRenderTarget(this.main);r.render(scene,camera);
  const px=(t:T.WebGLRenderTarget)=>new T.Vector2(1/t.width,1/t.height),near=new T.Vector2(camera.near,camera.far),inv=camera.projectionMatrixInverse,L=this.level,focus=new T.Vector3(...(look.focus??[90,170,.0]));
  if(L>2&&look.ao>0){
   const [a,b]=this.half;this.run('shade',a,{uInv:inv,uNear:near,uTexel:px(a),uReach:look.reach,uZoom:camera.projectionMatrix.elements[5]*.5});
   this.run('smooth',b,{tMap:a.texture,uStep:new T.Vector2(1/a.width,0)});this.run('smooth',a,{tMap:b.texture,uStep:new T.Vector2(0,1/a.height)});
  }
  if(L>1){
   if(focus.z>0){const [a,b]=this.soft;this.run('soft',a,{tMap:this.main.texture,uTexel:px(a),uFocus:focus,uInv:inv,uNear:near});
    for(const k of [1,1.9]){this.run('blur',b,{tMap:a.texture,uStep:new T.Vector2(k/a.width,0)});this.run('blur',a,{tMap:b.texture,uStep:new T.Vector2(0,k/a.height)});}}
   let from:T.Texture=this.main.texture;
   this.glow.forEach(([a,b],i)=>{
    if(!i)this.run('bright',a,{tMap:from,uTexel:px(a).multiplyScalar(.5)});else this.run('blur',a,{tMap:from,uStep:new T.Vector2(0,0)});
    this.run('blur',b,{tMap:a.texture,uStep:new T.Vector2(1/a.width,0)});this.run('blur',a,{tMap:b.texture,uStep:new T.Vector2(0,1/a.height)});from=a.texture;
   });
  }
  if(this.last!==L){this.last=L;const m=this.quads.final.m;m.defines.LEVEL=L;m.needsUpdate=true;}
  this.run('final',null,{uInv:inv,uNear:near,uFocus:focus,uAo:look.ao,uGlow:look.glow,uWarm:look.warm,uRich:look.rich,uEdge:look.edge,uAspect:this.w/this.h,uSeed:this.seed=(this.seed+1)%61});
 }
 dispose(){
  this.over=true;this.held.length=this.later.length=0;for(const p of this.pots.values())p.dispose();this.tiny.dispose();this.main.depthTexture?.dispose();for(const t of [this.main,...this.half,...this.soft,...this.glow.flat()])t.dispose();
  for(const {q,m} of Object.values(this.quads)){q.dispose();m.dispose();}
 }
}
/** Something for metal and gloss to reflect: a bright shop with a warm window and a pale floor. */
export function surroundings(r:T.WebGLRenderer){
 const s=new T.Scene(),wall=(c:number,k:number,w:number,h:number,x:number,y:number,z:number,rx=0,ry=0)=>{
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.set(rx,ry,0);s.add(m);
 },half=Math.PI/2;
 wall(0x8f8a84,.55,10,10,0,-2.5,0,half);wall(0xcfd8e2,.55,10,10,0,4,0,half);
 for(const [x,z,ry] of [[-5,0,half],[5,0,half],[0,-5,0],[0,5,0]])wall(0xb4a99c,.42,10,6.5,x,.75,z,0,ry);
 wall(0xffffff,9,2.6,1.1,-1.2,3.9,1.2,half);wall(0xffffff,7,1.2,2.6,2.4,3.9,-.6,half);wall(0xffd9a0,7,.1,3,-4.9,1.2,1.4);wall(0xffdcab,6,2.6,2.6,-4.9,1.3,1.4,0,half);wall(0xbfe0ff,2.6,2.2,1.6,4.9,1.4,-1.6,0,half);
 // Blurring it takes shaders of its own. The chip gets those early, and until they are done a blank card of the same size keeps the place.
 const g=new T.PMREMGenerator(r) as T.PMREMGenerator&{_setSize?:(n:number)=>void;_allocateTargets?:()=>T.WebGLRenderTarget;_blurMaterial?:T.Material;_compileMaterial?:(m:T.Material)=>void},blank=new T.Texture();
 blank.image={width:768,height:1024};blank.mapping=T.CubeUVReflectionMapping;
 try{
  g._setSize!(256);const spare=g._allocateTargets!(),back=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({side:T.BackSide,depthWrite:false,depthTest:false})),eye=new T.PerspectiveCamera();
  r.setRenderTarget(spare);g._compileMaterial!(g._blurMaterial!);r.compile(s,eye);r.compile(back,eye);r.setRenderTarget(null);spare.dispose();back.geometry.dispose();
 }catch{r.setRenderTarget(null);}
 return {blank,paint(){const t=g.fromScene(s,.035).texture;g.dispose();s.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();(o.material as T.Material).dispose();}});return t;}};
}
