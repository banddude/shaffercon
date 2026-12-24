// The camera. A scene is drawn into a picture with real highlights, then it gets what a camera and a colorist would add:
// soft shade where things touch, a lens that focuses, glow around anything bright, and film color.
import * as T from 'three';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';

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
  if(this.ready)this.check(depth);
 }
 /** Some drivers accept all of this and then hand back black. Draw one known color at one known distance and look. */
 private check(depth:T.DepthTexture){
  const r=this.r,out=new T.WebGLRenderTarget(4,4,{depthBuffer:false}),px=new Uint8Array(64),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),s=new T.Scene();
  const card=new T.Mesh(new T.PlaneGeometry(4,4),new T.MeshBasicMaterial({color:new T.Color(.5,.25,.75)}));card.position.z=-.25;s.add(card);
  const m=new T.ShaderMaterial({vertexShader:pass,fragmentShader:'varying vec2 vUv;uniform sampler2D tMap;uniform highp sampler2D tDepth;void main(){gl_FragColor=vec4(texture2D(tMap,vUv).rgb,texture2D(tDepth,vUv).r);}',uniforms:{tMap:{value:this.main.texture},tDepth:{value:depth}},depthTest:false,depthWrite:false,toneMapped:false}),q=new FullScreenQuad(m);
  try{
   r.setRenderTarget(this.main);r.render(s,cam);r.setRenderTarget(out);q.render(r);r.readRenderTargetPixels(out,0,0,4,4,px);const near=(i:number,v:number)=>Math.abs(px[20+i]-v)<9;
   if(!near(0,128)||!near(1,64)||!near(2,191))this.ready=false;else if(!near(3,64))this.level=1;
  }catch{this.ready=false;}
  r.setRenderTarget(null);out.dispose();q.dispose();m.dispose();card.geometry.dispose();(card.material as T.Material).dispose();
 }
 private size(){
  const d=this.r.getDrawingBufferSize(new T.Vector2());if(d.x===this.w&&d.y===this.h)return;this.w=d.x;this.h=d.y;const f=(n:number,k:number)=>Math.max(2,Math.round(n/k));
  this.main.setSize(d.x,d.y);for(const t of this.half)t.setSize(f(d.x,2),f(d.y,2));for(const t of this.soft)t.setSize(f(d.x,4),f(d.y,4));this.glow.forEach((p,i)=>p.forEach(t=>t.setSize(f(d.x,4<<i),f(d.y,4<<i))));
 }
 private run(name:keyof Film['quads'],to:T.WebGLRenderTarget|null,set:Record<string,unknown>={}){
  const {q,m}=this.quads[name];for(const [k,x] of Object.entries(set))m.uniforms[k].value=x;this.r.setRenderTarget(to);q.render(this.r);
 }
 /** Have the graphics driver get every material ready off to the side, so the first frame does not freeze. */
 async warm(scene:T.Scene,camera:T.PerspectiveCamera){
  const r=this.r;try{if(this.ready){this.size();r.setRenderTarget(this.main);}r.compile(scene,camera);r.setRenderTarget(null);await this.mixed();}catch{r.setRenderTarget(null);}
  if(this.diet)return;try{this.lineUp(scene);await this.greet(scene,camera);}catch{this.waiting.length=0;}
 }
 /** Wait for the chip to finish mixing. three.js can wait forever here when something it was waiting for gets thrown away, so this asks what is left instead. */
 private async mixed(limit=45000){
  const began=performance.now();while(!this.over&&performance.now()-began<limit&&(this.r.info.programs??[]).some(p=>!(p as unknown as {isReady():boolean}).isReady()))await new Promise(done=>setTimeout(done,16));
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
 render(scene:T.Scene,camera:T.PerspectiveCamera,look:Look){
  const r=this.r;if(!this.ready){r.setRenderTarget(null);r.render(scene,camera);return;}
  this.size();
  // Always in the same breath as a real frame. Safari shows whatever was drawn last, and a stranger would be a black screen.
  if(this.waiting.length&&scene===this.city&&++this.beat%5===0)this.introduce(scene,camera,1);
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
  this.over=true;this.main.depthTexture?.dispose();for(const t of [this.main,...this.half,...this.soft,...this.glow.flat()])t.dispose();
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
 const g=new T.PMREMGenerator(r),t=g.fromScene(s,.035).texture;g.dispose();s.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();(o.material as T.Material).dispose();}});
 return t;
}
